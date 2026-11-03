"""BoWSys Shot Controller — state machine + camera + scoring."""
import asyncio
import logging
import time
from typing import Optional, Dict, Any, Callable, Awaitable

from .protocol import (
    FBoxEvent,
    EVT_BD1_TRIP, EVT_BD2_TRIP, EVT_SHOT_NOW, EVT_FOL_DETECTED,
    EVT_2ND_PULSE, EVT_BD2_TIMEOUT, EVT_SHOT_TIMEOUT, EVT_PWR_TIMEOUT,
    EVT_CYC_PULSE, EVT_HALF_CYCLE_PULSE, EVT_PONG, EVT_SERVER_SET,
    EVT_PWR_WAKEUP_LOCAL, EVT_IDLE_TIMEOUT_SET,
)
from .state_manager import StateManager, ShotStatus
from .udp_sender import UDPSender
from .registry_manager import RegistryManager
from .camera_client import CameraClient
from .game_rules import BowlingScorer, tournament_tracker

logger = logging.getLogger("BoWSys.ShotController")

# Split detection pairs
_ADJACENT_PAIRS = [(2,3),(4,5),(5,6),(7,8),(8,9),(9,10)]

# Showcase pattern (for testing without camera)
_SHOWCASE_MATCH = {
    (1, 1): [2, 4, 5, 7, 8],
    (1, 2): [],
    (2, 1): [],
    (3, 1): [1, 3, 5, 7, 10],
    (3, 2): [1, 3],
    (4, 1): [1, 3, 5, 7, 10],
    (4, 2): [5],
    (5, 1): [],
}

def _is_split(standing):
    if not standing or len(standing) < 2: return False
    s = set(standing)
    if 1 in s: return False
    for a, b in _ADJACENT_PAIRS:
        if a in s and b in s: return False
    return True

def _has_frame_completed(frames, frame_num):
    if not frames: return False
    for f in frames:
        if not isinstance(f, dict): continue
        if f.get("frame") == frame_num and f.get("completed"):
            return True
    return False

class ShotController:
    @staticmethod
    def _lane_to_camel(lane: dict) -> dict:
        """Convert state_mgr.lanes[id] snake_case → camelCase for TV/FrontDesk."""
        if not isinstance(lane, dict):
            return lane
        m = {
            "id": "id",
            "status": "status",
            "mode": "mode",
            "tariff": "tariff",
            "players": "players",
            "time_left_min": "timeLeft",
            "duration_min": "duration",
            "current_frame": "currentFrame",
            "current_player_idx": "currentPlayerIndex",
            "ball_in_frame": "ballInFrame",
            "standing_pins": "standingPins",
            "spd_cms": "spd_cms",
            "spd_valid": "spdValid",
            "is_paid": "isPaid",
            "payment_type": "paymentType",
            "foul": "foul",
            "last_shot": "last_shot",
            "shot_state": "shotState",
            "game_over": "gameOver",
            "game_count_left": "gameCountLeft",
            "game_count_played": "gameCountPlayed",
            "owed_minutes": "owedMinutes",
            "event_banner": "event_banner",
            "last_game": "lastGame",
            "intermission_started_at": "intermissionStartedAt",
            "linked_lane_id": "linkedLaneId",
        }
        out = {}
        for k, v in lane.items():
            out[m.get(k, k)] = v
        return out

    def __init__(self, state_mgr, udp_sender, registry_mgr,
                 camera_client=None, broadcast_callback=None, config=None,
                 settings_mgr=None):
        self.state_mgr = state_mgr
        self.settings_mgr = settings_mgr
        self.udp_sender = udp_sender
        self.registry_mgr = registry_mgr
        self.config = config or {}
        self.camera_client = camera_client or CameraClient(config=self.config.get("camera", {}))
        self.broadcast_callback = broadcast_callback
        self._strike_streak = {}  # lane_id -> consecutive strikes

    # ---------------- CLASSIFY ----------------
    def _classify_result(self, knocked_down, standing_pins, ball_in_frame, foul, frames):
        """Determine event type for banner."""
        if foul: return "FOUL"
        standing = standing_pins or []
        # Perfect game
        if frames and len(frames) >= 10:
            all_strikes = True
            for f in frames:
                if not (isinstance(f, dict) and f.get("is_strike")):
                    all_strikes = False
                    break
            if all_strikes and len(frames) >= 10:
                return "PERFECT"
        # Strike
        if ball_in_frame == 1 and len(standing) == 0 and knocked_down >= 10:
            return "STRIKE"
        # Spare
        if ball_in_frame == 2 and len(standing) == 0 and knocked_down > 0:
            return "SPARE"
        # Split (leave on ball 1)
        if ball_in_frame == 1 and knocked_down < 10 and _is_split(standing):
            return "SPLIT"
        # Gutter
        if knocked_down == 0 and ball_in_frame == 1 and len(standing) == 10:
            return "GUTTER"
        # Miss
        if knocked_down == 0:
            return "MISS"
        return None

    # ---------------- HELPERS ----------------
    def _fbox_ip(self, lane_id, event):
        return self.registry_mgr.get_fbox_ip_for_lane(lane_id) or event.source_ip

    def _update_last_shot(self, lane, event, standing_pins, knocked_down, result_type):
        """CRITICAL: update lane['last_shot'] so format_display_state reflects real data."""
        try:
            spd = int(event.params.get("spd", lane.get("spd_cms", 0)) or 0)
        except (TypeError, ValueError):
            spd = 0
        lane["last_shot"] = {
            "speed_cms": spd,
            "speed_kmh": round(spd * 0.036, 1) if spd > 0 else 0.0,
            "is_valid": spd > 0,
            "pins_knocked": int(knocked_down or 0),
            "result": (result_type or "open").lower() if result_type else "open",
        }

    def _update_pins(self, lane, standing_pins, prev_standing):
        standing = sorted(int(x) for x in (standing_pins or []))
        prev = set(int(x) for x in (prev_standing or []))
        cur = set(standing)
        knocked = sorted(list(prev - cur))
        lane["pins"] = {
            "standing": standing,
            "last_knocked": knocked,
        }
        # Keep top-level standing_pins in sync (used as prev_standing on next roll)
        lane["standing_pins"] = standing

    def _fouls_enabled(self) -> bool:
        """v6.0.5: admin toggle. Default OFF (True = отслеживать фолы)."""
        if not self.settings_mgr:
            return False
        try:
            s = self.settings_mgr.get()
            gs = (s or {}).get("gameSettings") or {}
            return bool(gs.get("foulsEnabled", False))
        except Exception:
            return False

    async def _notify(self, event_type, data):
        if self.broadcast_callback:
            try:
                await self.broadcast_callback(event_type, data)
            except Exception as e:
                logger.error("broadcast_callback error: %s", e)

    # ---------------- MAIN HANDLER ----------------
    async def handle_event(self, event, lane_id):
        if event.name in (EVT_PONG, EVT_SERVER_SET):
            await self.handle_discovery_event(event)
            return
        lane = self.state_mgr.lanes.get(lane_id)
        if not lane:
            logger.warning("Unknown lane %d for event %s", lane_id, event.name)
            return

        # v6.0.6: ignore shot events on finished/free lanes.
        # Player can still throw physically, but FBox stays in IDLE and no CYC
        # is sent — machine won't cycle. Prevents "free play" after auto-stop.
        if lane.get("status") in ("finished", "free"):
            logger.info("Lane %d: %s ignored (status=%s)",
                        lane_id, event.name, lane.get("status"))
            # Still ACK to keep FBox in IDLE (avoid 30s stuck if SHOT_READY)
            fbox_ip_stop = self.registry_mgr.get_fbox_ip_for_lane(lane_id)
            if fbox_ip_stop and event.name == EVT_SHOT_NOW:
                try:
                    self.udp_sender.send_command(fbox_ip_stop, "SHOT_ACK")
                except Exception:
                    pass
            return

        lane["last_event_time"] = time.time()
        fbox_ip = self._fbox_ip(lane_id, event)

        # -------- BD1 --------
        if event.name == EVT_BD1_TRIP:
            # v6.0.12: if lane was asleep, waking up
            if lane.get("pwr_asleep"):
                lane["pwr_asleep"] = False
                logger.info("Lane %d: BD1 → pwr_asleep=False", lane_id)

            if lane.get("shot_state") != ShotStatus.IDLE:
                # Auto-recovery from AWAIT_MANUAL: allow new attempt
                if lane.get("shot_state") == ShotStatus.AWAIT_MANUAL:
                    logger.info("Lane %d: BD1 recovers from AWAIT_MANUAL → BD1_WAIT", lane_id)
                else:
                    logger.info("Lane %d: BD1 ignored (state=%s)", lane_id, lane.get("shot_state"))
                    return
            lane["shot_state"] = ShotStatus.BD1_WAIT
            # foul is reset after record_roll (SHOT_NOW), not here —
            # FOL_DETECTED may arrive BEFORE BD1_TRIP
            logger.info("Lane %d: BD1 → BD1_WAIT (foul=%s)", lane_id, lane.get("foul", False))
            await self._notify("SHOT_EVENT", {"lane_id": lane_id, "state": "BD1_WAIT"})

        # -------- BD2 --------
        elif event.name == EVT_BD2_TRIP:
            if lane.get("shot_state") == ShotStatus.IDLE:
                logger.warning("Lane %d: BD2 without BD1 → fallback", lane_id)
            lane["shot_state"] = ShotStatus.BD2_WAIT
            lane["t12_ms"] = int(event.params.get("dt", 0) or 0)
            lane["spd_cms"] = int(event.params.get("spd", 0) or 0)
            lane["to_pins_ms"] = int(event.params.get("to", 0) or 0)
            logger.info("Lane %d: BD2 → BD2_WAIT (spd=%d, to=%d)",
                        lane_id, lane["spd_cms"], lane["to_pins_ms"])
            await self._notify("SHOT_EVENT", {
                "lane_id": lane_id, "state": "BD2_WAIT",
                "speed_cms": lane["spd_cms"], "to_pins_ms": lane["to_pins_ms"],
            })

        # -------- FOUL --------
        elif event.name == EVT_FOL_DETECTED:
            if not self._fouls_enabled():
                logger.info("Lane %d: FOL ignored (fouls disabled in admin)", lane_id)
                return
            lane["foul"] = True
            logger.warning("Lane %d: FOUL", lane_id)
            await self._notify("SHOT_EVENT", {"lane_id": lane_id, "foul": True})

        # -------- 2ND --------
        elif event.name == EVT_2ND_PULSE:
            logger.info("Lane %d: 2ND pulse", lane_id)
            await self._notify("SHOT_EVENT", {"lane_id": lane_id, "state": "2ND_PULSE"})

        # -------- SHOT_NOW --------
        elif event.name == EVT_SHOT_NOW:
            lane["shot_state"] = ShotStatus.SHOT_READY
            logger.info("Lane %d: SHOT_NOW → camera snapshot", lane_id)

            ball_before = lane.get("ball_in_frame", 1)
            prev_standing = list(lane.get("standing_pins", list(range(1, 11))))

            # Camera detection
            cam_cfg = self.config.get("camera", {})
            if cam_cfg.get("mock_showcase", False):
                key = (lane.get("current_frame", 1), ball_before)
                standing_pins = _SHOWCASE_MATCH.get(key, [])
            else:
                standing_pins = await self.camera_client.get_standing_pins(lane_id)

            if standing_pins is None:
                logger.warning("Lane %d: camera None → fallback (record 0 pins, recover)", lane_id)
                # Fallback: record 0-knocked shot so score/rolls/queue advance
                try:
                    self.state_mgr.record_roll(lane_id, 0, is_foul=lane.get("foul", False))
                except Exception as e:
                    logger.error("Fallback record_roll failed: %s", e)
                # Reset state so next BD1 works
                lane["shot_state"] = ShotStatus.IDLE
                if fbox_ip:
                    self.udp_sender.half_cycle(fbox_ip, 1000)
                    # HALF_CYCLE already resets shotState in FBox, but SHOT_ACK for safety
                    try:
                        self.udp_sender.send_command(fbox_ip, "SHOT_ACK")
                    except Exception:
                        pass
                await self._notify("CAMERA_FAILED", {"lane_id": lane_id,
                    "message": "Camera detection failed, recorded 0 pins"})
                await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": self._lane_to_camel(lane)})
                return

            # Count knocked
            if ball_before == 1:
                knocked_down = max(0, 10 - len(standing_pins))
            else:
                knocked_down = max(0, len(prev_standing) - len(standing_pins))
                knocked_down = min(knocked_down, len(prev_standing))

            # Update pins FIRST (so pins reflect actual camera result)
            self._update_pins(lane, standing_pins, prev_standing)

            # Record roll (updates player frames, ball_in_frame)
            is_foul = lane.get("foul", False)
            self.state_mgr.record_roll(lane_id, knocked_down, is_foul=is_foul)

            # === v6.0.3: FOUL rule — reset pins to full rack ===
            # При фоле на ЛЮБОМ броске фрейма: очки = 0, автомат перевыставляет 10 кеглей.
            # Второй бросок идёт по полному комплекту (правила AMF/WBC).
            if is_foul:
                full_rack = list(range(1, 11))
                lane["standing_pins"] = full_rack
                if isinstance(lane.get("pins"), dict):
                    lane["pins"]["standing"] = full_rack
                    lane["pins"]["last_knocked"] = []
                logger.info("Lane %d: FOUL → pins reset to full rack [1..10]", lane_id)

            # === v6.0.3: reset foul AFTER recording (per-roll flag) ===
            lane["foul"] = False
            # Reset foul AFTER recording (next roll = fresh FOL check)
            lane["foul"] = False

            # Re-sync standing_pins after record_roll:
            # - same frame (ball_in_frame > 1 means second roll pending) → keep camera state
            # - new frame/player → reset to full rack
            try:
                # v6.0.4: FOUL → full rack (pinsetter re-racks; next roll on 10 pins)
                # Otherwise: ball 1 → full rack; ball 2 → keep camera state
                if is_foul or lane.get("ball_in_frame", 1) == 1:
                    lane["standing_pins"] = list(range(1, 11))
                else:
                    lane["standing_pins"] = sorted(int(x) for x in (standing_pins or []))
            except Exception:
                pass

            # Classify result
            player = lane["players"][lane["current_player_idx"]] if lane.get("players") else {}
            result_type = self._classify_result(knocked_down, standing_pins,
                                                 ball_before, is_foul,
                                                 player.get("frames", []))

            # CRITICAL: update last_shot (this was missing → speed shown but pins=0)
            self._update_last_shot(lane, event, standing_pins, knocked_down, result_type)

            # === GAME OVER DETECTION ===
            try:
                _max_frames = 10
                if str(lane.get("mode", "")).startswith("mad_"):
                    try: _max_frames = int(lane["mode"].split("_")[1])
                    except Exception: _max_frames = 10
                _all_done = bool(lane.get("players")) and all(
                    BowlingScorer.is_game_complete(pl.get("rolls", []), max_frames=_max_frames)
                    for pl in lane["players"]
                )
                if _all_done and not lane.get("game_over"):
                    _results = BowlingScorer.get_game_results(lane["players"], max_frames=_max_frames)
                    _sid = f"lane{lane_id}"
                    tournament_tracker.record_game(_sid, _results)
                    _ranking = tournament_tracker.get_ranking(_sid)
                    lane["game_over"] = True
                    lane["intermission_started_at"] = time.time()
                    lane["game_results"] = _results
                    lane["tournament_ranking"] = _ranking
                    await self._notify("GAME_OVER", {
                        "lane_id": lane_id,
                        "game_results": _results,
                        "winner": _results[0]["name"] if _results else None,
                        "tournament_ranking": _ranking,
                        "next_game_in_sec": 30,
                    })
                    logger.info("Lane %d: GAME_OVER (winner=%s, players=%d)",
                                lane_id, _results[0]["name"] if _results else "?", len(_results))
            except Exception as _e:
                logger.error("GAME_OVER detection error: %s", _e)
            # === END GAME OVER DETECTION ===

            # Event banner
            if result_type:
                lane["event_banner"] = {
                    "type": result_type,
                    "triggered_at": time.time(),
                    "payload": {"pins_knocked": knocked_down, "standing": standing_pins},
                }
                # Update strike streak for DOUBLE/TRIPLE detection
                if result_type == "STRIKE":
                    streak = self._strike_streak.get(lane_id, 0) + 1
                    self._strike_streak[lane_id] = streak
                    if streak == 2:
                        lane["event_banner"]["type"] = "DOUBLE"
                    elif streak == 3:
                        lane["event_banner"]["type"] = "TRIPLE"
                    elif streak >= 4:
                        lane["event_banner"]["type"] = "TURKEY"
                else:
                    self._strike_streak[lane_id] = 0

            # Relay decision
            if fbox_ip:
                if is_foul:
                    # Foul: always FULL CYC (re-rack 10 pins for next ball/player).
                    # Ball has already hit pins at this point (SHOT_NOW). Safe to cycle.
                    logger.info("Lane %d: FOUL → CYCLE:500 (full re-rack)", lane_id)
                    self.udp_sender.cycle(fbox_ip, 500)
                elif len(standing_pins) == 0:
                    logger.info("Lane %d: strike/all down → CYCLE:500", lane_id)
                    self.udp_sender.cycle(fbox_ip, 500)
                elif lane.get("ball_in_frame") == 2:
                    logger.info("Lane %d: pins on roll 1 → HALF_CYCLE:1000", lane_id)
                    self.udp_sender.half_cycle(fbox_ip, 1000)
                else:
                    logger.info("Lane %d: second roll ended → CYCLE:500", lane_id)
                    self.udp_sender.cycle(fbox_ip, 500)

            lane["shot_state"] = ShotStatus.IDLE

            # === v6.0.2: SHOT_ACK to FBox — always ===
            # FBox stays in SHOT_READY after SHOT_NOW and needs one of:
            # CYCLE / HALF_CYCLE / SHOT_ACK to return to SHOT_IDLE.
            # On FOUL we skip CYCLE (FBox did local auto-CYC), so without
            # SHOT_ACK the next BD1 is silently ignored for 30s.
            if fbox_ip:
                try:
                    self.udp_sender.send_command(fbox_ip, "SHOT_ACK")
                    logger.info("Lane %d: SHOT_ACK → %s", lane_id, fbox_ip)
                except Exception as e:
                    logger.warning("Lane %d: SHOT_ACK failed: %s", lane_id, e)

            await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": self._lane_to_camel(lane)})

        # -------- TIMEOUTS --------
        elif event.name == EVT_BD2_TIMEOUT:
            logger.warning("Lane %d: BD2 timeout", lane_id)
            lane["shot_state"] = ShotStatus.IDLE
            await self._notify("ERROR_EVENT", {"lane_id": lane_id, "message": "BD2 Timeout"})

        elif event.name == EVT_SHOT_TIMEOUT:
            logger.warning("Lane %d: SHOT_READY timeout", lane_id)
            lane["shot_state"] = ShotStatus.IDLE
            await self._notify("ERROR_EVENT", {"lane_id": lane_id, "message": "Shot Timeout"})

        elif event.name == EVT_PWR_TIMEOUT:
            # v6.0.12: FBox went to sleep on idle. DO NOT send POWER_ON —
            # FBox manages its own sleep/wake cycle. Local BD1 wake is handled
            # in firmware (auto-PWR_ON on first shot). Just record the state.
            try:
                timeout_s = int(event.params.get("timeout_s", 0)) if event.params else 0
            except (TypeError, ValueError):
                timeout_s = 0
            logger.info("Lane %d: FBox PWR sleep (idle%s)",
                        lane_id, f" {timeout_s}s" if timeout_s else "")
            lane["pwr_asleep"] = True
            await self._notify("STATUS", {"lane_id": lane_id, "lane": self._lane_to_camel(lane)})

        elif event.name == EVT_PWR_WAKEUP_LOCAL:
            # v6.0.12: FBox woke itself on BD1 during sleep. Update state.
            logger.info("Lane %d: FBox local wake (BD1 during sleep)", lane_id)
            lane["pwr_asleep"] = False
            await self._notify("STATUS", {"lane_id": lane_id, "lane": self._lane_to_camel(lane)})

        elif event.name == EVT_IDLE_TIMEOUT_SET:
            logger.info("Lane %d: idle_timeout set ack", lane_id)

        elif event.name in (EVT_CYC_PULSE, EVT_HALF_CYCLE_PULSE):
            logger.info("Lane %d: relay ack %s", lane_id, event.name)

    async def handle_discovery_event(self, event):
        ip = event.source_ip
        if not ip: return

        if event.name == EVT_PONG:
            self.registry_mgr.handle_pong(ip)
            discovery_cfg = self.config.get("discovery", {})
            if discovery_cfg.get("auto_send_set_server", True):
                server_ip = discovery_cfg.get("server_ip", "192.168.2.20")
                self.udp_sender.send_command(ip, "SET_SERVER:" + server_ip, port=8890)
            await self._notify("DISCOVERY_UPDATE", {
                "pending": list(self.registry_mgr.pending_devices.values()) if hasattr(self.registry_mgr, 'pending_devices') else [],
                "registered": [d for d in self.registry_mgr.devices.values() if d.get("status") == "ok"],
            })
        elif event.name == EVT_SERVER_SET:
            self.registry_mgr.handle_server_set(ip)
            await self._notify("DISCOVERY_UPDATE", {"pending": []})
