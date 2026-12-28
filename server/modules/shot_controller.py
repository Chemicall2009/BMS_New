"""BoWSys Shot Controller.
Implements the core shot lifecycle:
BD1_TRIP -> BD2_TRIP -> SHOT_NOW -> Camera/Score -> CYCLE / HALF_CYCLE / STRIKE_PULSE -> IDLE.
Fixed logic (per design spec):
Pulse durations are configurable via data/settings.json:
gameSettings.pulseCycleMs     (default 700)
gameSettings.pulseHalfCycleMs (default 700)
gameSettings.pulseStrikeMs    (default 700)
Foul: standing=10 -> HALF_CYCLE; otherwise standard cycle.
Strike (ball=1 or ball=3, all pins down) -> STRIKE_PULSE, including 10th frame.
ball=3 explicitly handled (bonus throws in 10th frame).
Anti-bounce BD2->BD1: if BD2_TRIP arrives with spd=0 shortly after a scored
SHOT_NOW, the subsequent SHOT_NOW is treated as a bounce (not counted) and a
message is shown on the TV panel.
Foul countdown: remaining ms broadcast to TV every `foulCountdownTickMs`
while `foul_pending` is active.
"""
import asyncio
import logging
import time
from typing import Optional, Dict, Any, Callable, Awaitable
from .protocol import (
    FBoxEvent,
    EVT_BD1_TRIP,
    EVT_BD2_TRIP,
    EVT_SHOT_NOW,
    EVT_FOL_DETECTED,
    EVT_2ND_PULSE,
    EVT_SENSOR_FAULT,
    EVT_SENSOR_OK,
    EVT_GUARD_SAFETY,
    EVT_BD2_TIMEOUT,
    EVT_SHOT_TIMEOUT,
    EVT_PWR_TIMEOUT,
    EVT_CYC_PULSE,
    EVT_HALF_CYCLE_PULSE,
    EVT_PONG,
    EVT_SERVER_SET,
    CMD_SET_SERVER,  # noqa: F401
)
from .state_manager import StateManager, ShotStatus
from .udp_sender import UDPSender
from .registry_manager import RegistryManager
from .camera_client import CameraClient
from .game_rules import BowlingScorer, tournament_tracker
from .lane_utils import lane_to_camel
from .club_records import ClubRecords

_SHOWCASE_MATCH = {
    (1, 1): [2, 4, 5, 7, 8],
    (1, 2): [],
    (2, 1): [],
    (3, 1): list(range(1, 6)),
    (3, 2): [],
    (4, 1): list(range(1, 11)),
    (4, 2): list(range(1, 11)),
    (5, 1): [],
    (6, 1): [],
    (7, 1): [],
    (8, 1): [7, 10],
    (8, 2): [10],
    (9, 1): [],
    (10, 1): [],
    (10, 2): [],
    (10, 3): [],
}

# Дефолтные длительности импульсов (перекрываются настройками)
_DEF_PULSE_MS = {"cycle": 700, "half": 700, "strike": 700}

# Окно анти-отскока: если BD2_TRIP:spd=0 приходит в этом окне после
# засчитанного SHOT_NOW, следующий SHOT_NOW считается отскоком.
_DEF_BOUNCE_WINDOW_MS = 5000

logger = logging.getLogger("BoWSys.ShotController")


def _is_split(standing) -> bool:
    """USBC/IBF split detection по графу соседства (расстояние 12 дюймов).
    3 условия одновременно:
       1. Кегля 1 сбита (иначе — washout, не сплит)
       2. Минимум 2 стоящих кегли (одиночная — не сплит)
       3. Между стоящими кеглями нет связного пути по графу соседства
          (кластеров >= 2)
     Граф — треугольник 4-4-2:
       ряд 1: 1
       ряд 2: 2 3
       ряд 3: 4 5 6
       ряд 4: 7 8 9 10
     Соседи — расстояние ровно 1 шаг (12 дюймов) по горизонтали/диагонали/вертикали.
     """
    s = set(standing)
    # Правило 1: головная кегля (1) должна быть сбита
    if 1 in s:
        return False
    # Правило 2: минимум 2 кегли
    if len(s) < 2:
        return False
    # Правило 3: граф соседства (12 дюймов)
    NEIGHBORS = {
        1: {2, 3},
        2: {1, 3, 4, 5},
        3: {1, 2, 5, 6},
        4: {2, 5, 7, 8},
        5: {2, 3, 4, 6, 8, 9},
        6: {3, 5, 9, 10},
        7: {4, 8},
        8: {4, 5, 7, 9},
        9: {5, 6, 8, 10},
        10: {6, 9},
    }
    # Найти компоненты связности через DFS
    visited = set()
    components = 0
    for pin in s:
        if pin in visited:
            continue
        components += 1
        if components >= 2:
            return True  # >= 2 кластеров = split
        stack = [pin]
        while stack:
            p = stack.pop()
            if p in visited:
                continue
            visited.add(p)
            for nb in NEIGHBORS.get(p, set()):
                if nb in s and nb not in visited:
                    stack.append(nb)
    return False


class ShotController:
    def __init__(
        self,
        state_mgr: StateManager,
        udp_sender: UDPSender,
        registry_mgr: RegistryManager,
        camera_client: Optional[CameraClient] = None,
        broadcast_callback: Optional[Callable[[str, Any], Awaitable[None]]] = None,
        config: Optional[Dict[str, Any]] = None
    ):
        self.state_mgr = state_mgr
        self.udp_sender = udp_sender
        self.registry_mgr = registry_mgr
        self.config = config or {}
        self.camera_client = camera_client or CameraClient(config=self.config.get("camera", {}))
        self.broadcast_callback = broadcast_callback
        self.club_records = ClubRecords()
        self._settings_mgr = None
        self._rake_tasks: Dict[int, asyncio.Task] = {}
        self._early_guard_tasks: Dict[int, asyncio.Task] = {}
        self._foul_countdown_tasks: Dict[int, asyncio.Task] = {}
        self._single_beam_tasks: Dict[int, asyncio.Task] = {}  # SINGLE_BEAM_V2


    # ---------- Single-Beam & Wake-from-Sleep Fallback Helpers ----------
    def _blocked_sensor(self, lane: dict) -> Optional[str]:
        bb = lane.get("beam_blocked")
        if isinstance(bb, dict):
            s = str(bb.get("sensor") or "").upper()
            if s in ("BD1", "BD2"):
                return s
        sf = lane.get("sensor_fault")
        if isinstance(sf, dict):
            s = str(sf.get("sensor") or "").upper()
            if s in ("BD1", "BD2"):
                return s
        return None

    def _single_beam_delay_ms(self, lane: dict, blocked_sensor: str, packet_to_ms: int = 0) -> int:
        if packet_to_ms and packet_to_ms > 0:
            return max(350, min(6000, int(packet_to_ms)))
        is_kids = (lane.get("tone") == "kids")
        if blocked_sensor == "BD2":
            return 4300 if is_kids else 3800
        return 3900 if is_kids else 3400

    def _cancel_single_beam_timer(self, lane_id: int) -> None:
        t = self._single_beam_tasks.pop(lane_id, None)
        if t and not t.done():
            t.cancel()

    def _schedule_single_beam_shot(self, lane_id: int, delay_ms: int, reason: str = "single_beam", spd_cms: int = 800) -> None:
        self._cancel_single_beam_timer(lane_id)
        delay_s = max(0.3, float(delay_ms) / 1000.0)

        async def _timer_task():
            try:
                await asyncio.sleep(delay_s)
                lane = self.state_mgr.lanes.get(lane_id)
                if not lane or lane.get("status") not in ("busy", "paused"):
                    return
                if lane.get("_shot_now_processing"):
                    return
                if lane.get("shot_state") not in (ShotStatus.BD1_WAIT, ShotStatus.BD2_WAIT, ShotStatus.GUARD_DOWN):
                    return
                fbox_ip = self.registry_mgr.get_fbox_ip_for_lane(lane_id)
                logger.warning("Lane %d: firing fallback SHOT_NOW after %dms (%s)", lane_id, delay_ms, reason)
                syn_evt = FBoxEvent(
                    name=EVT_SHOT_NOW,
                    params={"spd": int(spd_cms or 800), "_fallback": reason},
                    lane_id=f"lane{lane_id}",
                    source_ip=fbox_ip or "fallback",
                    raw=f"[FALLBACK:{reason}] SHOT_NOW",
                )
                await self._handle_shot_now(lane, lane_id, syn_evt, fbox_ip)
            except asyncio.CancelledError:
                pass
            except Exception as e:
                logger.warning("Lane %d: single-beam fallback failed: %s", lane_id, e)
            finally:
                self._single_beam_tasks.pop(lane_id, None)

        self._single_beam_tasks[lane_id] = asyncio.create_task(_timer_task())


    # ---------- Settings helpers ----------
    def _ensure_settings(self):
        if self._settings_mgr is None:
            from .settings_manager import SettingsManager
            self._settings_mgr = SettingsManager("data/settings.json")

    def _get_gs(self) -> Dict[str, Any]:
        try:
            self._ensure_settings()
            return (self._settings_mgr.get().get("gameSettings") or {})
        except Exception:
            return {}

    def _pulse_ms(self, kind: str) -> int:
        """Длительность импульса из настроек (default 700 мс)."""
        key_map = {
            "cycle": "pulseCycleMs",
            "half": "pulseHalfCycleMs",
            "strike": "pulseStrikeMs",
        }
        key = key_map.get(kind)
        default = _DEF_PULSE_MS.get(kind, 700)
        if not key:
            return default
        try:
            return max(50, int(self._get_gs().get(key, default)))
        except Exception:
            return default

    def _bounce_window_ms(self) -> int:
        try:
            return max(500, int(self._get_gs().get("bounceWindowMs", _DEF_BOUNCE_WINDOW_MS)))
        except Exception:
            return _DEF_BOUNCE_WINDOW_MS

    def _foul_countdown_enabled(self) -> bool:
        try:
            return bool(self._get_gs().get("foulCountdownEnabled", True))
        except Exception:
            return True

    def _foul_countdown_tick_ms(self) -> int:
        try:
            v = int(self._get_gs().get("foulCountdownTickMs", 100) or 100)
            return max(50, min(1000, v))
        except Exception:
            return 100

    # ---------- UDP senders with configurable pulse durations ----------
    def _send_cycle(self, fbox_ip: str) -> None:
        self.udp_sender.cycle(fbox_ip, self._pulse_ms("cycle"))

    def _send_half_cycle(self, fbox_ip: str) -> None:
        self.udp_sender.half_cycle(fbox_ip, self._pulse_ms("half"))

    def _send_strike(self, fbox_ip: str) -> None:
        ms = self._pulse_ms("strike")
        try:
            self.udp_sender.strike_pulse(fbox_ip, ms)
        except TypeError:
            logger.warning("UDPSender.strike_pulse() signature mismatch — fallback to old API")
            self.udp_sender.strike_pulse(fbox_ip)

    def _send_mod_12(self, fbox_ip: str) -> None:
        """BoWSys: only 1/2 pulse (no CYC). Modifier for CYC already in flight."""
        ms = self._pulse_ms("half")
        try:
            self.udp_sender.mod_1_2(fbox_ip, ms)
        except TypeError:
            logger.warning("UDPSender.mod_1_2() signature mismatch — fallback to old API")
            self.udp_sender.mod_1_2(fbox_ip)

    def _cancel_early_guard(self, lane_id: int) -> None:
        t = self._early_guard_tasks.pop(lane_id, None)
        if t and not t.done():
            t.cancel()

    def _schedule_early_guard(self, lane_id: int, to_pins_ms: int) -> None:
        """v5.9.2: DISABLED. CYCLE отправляется только на SHOT_NOW."""
        return
        # ─── отключено в v5.9.2 (дублировало CYCLE) ───
        if not self._rake_control_enabled():
            return
        self._cancel_early_guard(lane_id)
        lead_ms = 150
        try:
            lead_ms = int(self._get_gs().get("guardLeadMs", 150) or 150)
        except Exception:
            pass
        delay_s = max(0.0, float(to_pins_ms or 0) / 1000.0 + lead_ms / 1000.0)
        self._early_guard_tasks[lane_id] = asyncio.create_task(self._early_guard(lane_id, delay_s))

    async def _early_guard(self, lane_id: int, delay_s: float) -> None:
        try:
            await asyncio.sleep(delay_s)
            lane = self.state_mgr.lanes.get(lane_id)
            if not lane or lane.get("status") not in ("busy", "time_expired"):
                return
            if lane.get("_suspected_reverse"):
                logger.info("Lane %d: early guard skipped — suspected reverse bounce", lane_id)
                return
            if lane.get("_guard_early_sent") or lane.get("shot_state") in (
                    ShotStatus.SHOT_READY, ShotStatus.AWAIT_MANUAL):
                return
            game_cfg = self.config.get("game", {}) or {}
            _gs = self._get_gs()
            if not self._rake_control_enabled():
                return
            guard_cmd = str(_gs.get("guardDownCommand") or game_cfg.get("guard_down_command", "CYCLE")).upper()
            if guard_cmd == "NONE":
                return
            fbox_ip = self.registry_mgr.get_fbox_ip_for_lane(lane_id)
            if not fbox_ip:
                return
            if guard_cmd == "CYCLE":
                self._send_cycle(fbox_ip)
            else:
                self._send_half_cycle(fbox_ip)
            lane["_guard_early_sent"] = True
            lane["_guard_sent_at"] = time.time()
            lane["shot_state"] = ShotStatus.GUARD_DOWN
            lane["rake_busy"] = True
            logger.info("Lane %d: EARLY guard down (%s, %dms) after %.2fs — before SHOT_NOW",
                        lane_id, guard_cmd, self._pulse_ms("cycle" if guard_cmd == "CYCLE" else "half"), delay_s)
            await self._notify("SHOT_EVENT", {"lane_id": lane_id, "state": "GUARD_DOWN", "early": True})
            await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})
        except asyncio.CancelledError:
            pass
        except Exception as e:
            logger.warning("Lane %d: early guard failed: %s", lane_id, e)

    # ---------- Feature toggles ----------
    def _rake_control_enabled(self) -> bool:
        """Учитывать грабли: если выключено — сервер не шлёт CYCLE/HALF/STRIKE."""
        try:
            return bool(self._get_gs().get("rakeControlEnabled", True))
        except Exception:
            return True

    def _fouls_enabled(self) -> bool:
        try:
            return bool(self._get_gs().get("foulsEnabled", False))
        except Exception:
            return False

    # ---------- Rake return watcher ----------
    def _start_rake_watch(self, lane_id: int, timeout_s: float = 15.0):
        old = self._rake_tasks.pop(lane_id, None)
        if old and not old.done():
            old.cancel()
        self._rake_tasks[lane_id] = asyncio.create_task(self._watch_rake_return(lane_id, timeout_s))

    async def _watch_rake_return(self, lane_id: int, timeout_s: float):
        lane = self.state_mgr.lanes.get(lane_id)
        if not lane:
            return
        try:
            # Ограничиваем максимальное время индикации цикла пинспоттера 9.5 секундами
            eff_timeout = min(max(6.0, float(timeout_s or 9.5)), 9.5)
            deadline = time.time() + eff_timeout
            # Даём граблям 3.0 сек на опускание и сгребание перед первой проверкой возврата
            await asyncio.sleep(3.0)
            while time.time() < deadline:
                if lane.get("status") not in ("busy", "paused", "time_expired"):
                    break
                try:
                    _thr = 95.0
                    try:
                        _thr = max(95.0, float(self._get_gs().get("rakeThreshold", 95) or 95))
                    except Exception:
                        pass
                    st = await self.camera_client.get_rake_state(lane_id, threshold=_thr)
                except Exception:
                    st = {}
                if not st.get("configured") or st.get("in_place"):
                    logger.info("Lane %d: rake returned home", lane_id)
                    break
                await asyncio.sleep(1.0)
            else:
                logger.info("Lane %d: rake cycle window elapsed (%.1fs) -> clearing rake_busy", lane_id, eff_timeout)
        finally:
            lane["rake_busy"] = False
            lane.pop("_force_rake_indicator", None)
            self._rake_tasks.pop(lane_id, None)
            await self._notify("RAKE_STATE", {"lane_id": lane_id, "busy": False})
            await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})

    def _sleep_while_busy(self) -> bool:
        try:
            return bool(self._get_gs().get("pwrSleepWhileBusy", False))
        except Exception:
            return False

    # ---------- Foul ----------
    def _foul_window_sec(self) -> int:
        try:
            v = int(self._get_gs().get("foulConfirmWindowSec", 5))
            return max(1, min(30, v))
        except Exception:
            return 5

    async def _confirm_foul(self, lane, lane_id: int, reason: str = "ball_passed"):
        lane["foul"] = True
        lane["foul_pending"] = None
        lane["foul_confirmed_at"] = time.time()

        standing_pins = lane.get("standing_pins") or []
        event_type = "FOUL"

        lane["event_banner"] = {
            "type": event_type,
            "triggered_at": time.time(),
            "payload": {
                "reason": reason,
                "pins_knocked": 0,
                "standing": list(standing_pins),
                "tone": lane.get("tone", "standard"),
            },
        }
        self._cancel_foul_countdown(lane_id)
        logger.warning("Lane %d: FOUL CONFIRMED (%s) — бросок обнуляется", lane_id, reason)
        await self._notify("FOUL_CONFIRMED", {"lane_id": lane_id, "reason": reason, "at": time.time()})
        await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})

    async def _cancel_foul(self, lane, lane_id: int, token: str):
        pending = lane.get("foul_pending")
        if not pending or pending.get("token") != token:
            return
        lane["foul_pending"] = None
        lane["foul"] = False
        self._cancel_foul_countdown(lane_id)
        logger.info("Lane %d: foul signal cancelled — ball did not pass in time", lane_id)
        await self._notify("FOUL_CANCELLED", {"lane_id": lane_id})
        await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})

    async def _foul_pending_timer(self, lane_id: int, token: str, deadline: float):
        delay = max(0.0, deadline - time.time())
        await asyncio.sleep(delay)
        lane = self.state_mgr.lanes.get(lane_id)
        if lane:
            await self._cancel_foul(lane, lane_id, token)

    def _cancel_foul_countdown(self, lane_id: int) -> None:
        t = self._foul_countdown_tasks.pop(lane_id, None)
        if t and not t.done():
            t.cancel()

    async def _foul_countdown_tick(self, lane_id: int, token: str, deadline: float):
        """Периодически шлёт FOUL_COUNTDOWN на ТВ-панель, пока окно фола активно."""
        if not self._foul_countdown_enabled():
            return
        tick_ms = self._foul_countdown_tick_ms()
        try:
            while True:
                lane = self.state_mgr.lanes.get(lane_id)
                if not lane:
                    return
                pending = lane.get("foul_pending")
                if not pending or pending.get("token") != token:
                    return
                remaining_ms = max(0, int((deadline - time.time()) * 1000))
                pending["remaining_ms"] = remaining_ms
                await self._notify("FOUL_COUNTDOWN", {
                    "lane_id": lane_id,
                    "token": token,
                    "remaining_ms": remaining_ms,
                    "remaining_sec": round(remaining_ms / 1000.0, 1),
                    "window_sec": pending.get("window_sec"),
                })
                if remaining_ms <= 0:
                    return
                await asyncio.sleep(tick_ms / 1000.0)
        except asyncio.CancelledError:
            pass
        except Exception as e:
            logger.debug("foul countdown tick error: %s", e)

    # ---------- Classification (PER_PLAYER_STRIKE_STREAK_V1) ----------
    @staticmethod
    def _count_player_strike_streak(player: dict) -> int:
        """Считает серию страйков подряд ИСКЛЮЧИТЕЛЬНО для переданного игрока
        (после record_roll), включая 2-й и 3-й броски 10-го фрейма."""
        if not isinstance(player, dict):
            return 1
        frames = player.get("frames") or []
        if not frames:
            return 1
        streak = 0
        for fr in reversed(frames):
            if isinstance(fr, dict):
                rolls = fr.get("rolls") or []
                is_st = bool(fr.get("is_strike"))
            elif isinstance(fr, list):
                rolls = fr
                is_st = (len(fr) == 1 and fr[0] == 10)
            else:
                continue

            if not rolls:
                continue

            # Для 10-го фрейма (где может быть 2 или 3 страйка подряд в одном фрейме)
            if len(rolls) > 1 and rolls[0] == 10:
                f_streak = 0
                for r in reversed(rolls):
                    if r == 10:
                        f_streak += 1
                    else:
                        break
                streak += f_streak
                # Если весь 10-й фрейм из страйков — продолжаем проверять 9-й, 8-й и т.д.
                if f_streak < len(rolls):
                    break
            elif is_st or (len(rolls) == 1 and rolls[0] == 10):
                streak += 1
            else:
                break
        return max(1, streak)

    def _classify_result(self, knocked_down: int, standing_pins: list, ball_in_frame: int,
                         foul: bool, frame_data: list, was_split: bool = False,
                         player: Optional[dict] = None, current_frame: int = 1) -> Optional[str]:
        if foul:
            return "FOUL"

        # === СТРАЙК ===
        # Страйк бывает только:
        #   1) 1-й бросок фрейма — все 10 сбиты;
        #   2) 2-й/3-й бросок 10-го фрейма ПО СВЕЖЕЙ ПИРАМИДЕ (после страйка
        #      на предыдущем броске этого же фрейма), когда сбиты все 10.
        #
        # ВАЖНО: спэр "0 + 10" (1-й бросок — 0, 2-й — 10) НЕ является страйком —
        # это спэр, т.к. пирамида не переустанавливалась. Поэтому проверяем,
        # что 1-й бросок текущего фрейма был страйком (только тогда была переустановка).
        is_bonus_strike = False
        if current_frame >= 10 and ball_in_frame >= 2 and knocked_down >= 10 and len(standing_pins) == 0:
            current_rolls: list = []
            if frame_data:
                last_frame = frame_data[-1]
                if isinstance(last_frame, dict):
                    current_rolls = last_frame.get("rolls") or []
                elif isinstance(last_frame, list):
                    current_rolls = last_frame
            # Пирамида переустановлена только если 1-й бросок фрейма был страйком
            # (в 1-9 фреймах после страйка новых бросков нет → это 10-й фрейм).
            if current_rolls and current_rolls[0] == 10:
                is_bonus_strike = True

        is_strike_throw = (
            len(standing_pins) == 0
            and (ball_in_frame == 1 or is_bonus_strike)
        )

        if is_strike_throw:
            if isinstance(player, dict) and player.get("frames"):
                strikes = self._count_player_strike_streak(player)
            else:
                strikes = 1
                if frame_data:
                    for fr in reversed(frame_data):
                        is_st = fr.get("is_strike") if isinstance(fr, dict) else (len(fr) == 1 and fr[0] == 10)
                        if is_st:
                            strikes += 1
                        else:
                            break
            if strikes >= 12:
                return "PERFECT_GAME"
            if strikes >= 5:
                return "FIVE_PLUS"
            if strikes == 4:
                return "QUAD"
            if strikes == 3:
                return "TURKEY"
            if strikes == 2:
                return "DOUBLE"
            return "STRIKE"

        # === СПЭР ===
        # 2-й бросок фрейма: все оставшиеся кегли сбиты (0 стоящих), но это НЕ
        # страйк (пирамида не переустанавливалась). Сюда попадает и спэр "0 + 10".
        if ball_in_frame == 2 and len(standing_pins) == 0 and knocked_down > 0:
            if was_split:
                return "SPLIT_PICKUP"
            return "SPARE"

        # === ГУТТЕР ===
        if ball_in_frame == 1 and knocked_down == 0:
            return "GUTTER"

        # === СПЛИТ (баннер сразу после 1-го броска) ===
        if ball_in_frame == 1 and _is_split(standing_pins):
            return "SPLIT"

        return None

    # ---------- Main event handler ----------
    async def handle_event(self, event: FBoxEvent, lane_id: int):
        self._watchdog_tick()
        _is_sim = bool(event.params.get("_sim"))
        if _is_sim:
            logger.info("[SIM] lane %d: %s params=%s", lane_id, event.name, event.params)
        if event.name in (EVT_PONG, EVT_SERVER_SET):
            await self.handle_discovery_event(event)
            return
        lane = self.state_mgr.lanes.get(lane_id)
        if not lane:
            logger.warning("Event for unknown lane %d: %s", lane_id, event.name)
            return
        lane["last_event_time"] = time.time()
        fbox_ip = self.registry_mgr.get_fbox_ip_for_lane(lane_id) or event.source_ip
        if event.name == EVT_BD1_TRIP:
            await self._handle_bd1_trip(lane, lane_id, event, fbox_ip)
        elif event.name == EVT_BD2_TRIP:
            await self._handle_bd2_trip(lane, lane_id, event, fbox_ip)
        elif event.name == EVT_FOL_DETECTED:
            await self._handle_fol(lane, lane_id)
        elif event.name == "BEAM_BLOCKED":  # PIN_FLYOUT_V2
            sensor = str(event.params.get("sensor", "BD1"))
            lane["beam_blocked"] = {
                "sensor": sensor,
                "at": time.time(),
                "message": f"Кегля или предмет перекрывает датчик {sensor} — уберите с дорожки",
            }
            logger.warning("Lane %d: BEAM_BLOCKED (%s)", lane_id, sensor)
            await self._notify("BEAM_BLOCKED", {"lane_id": lane_id, **lane["beam_blocked"]})
            await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})
            # SINGLE_BEAM_V2: arm fallback
            if lane.get("shot_state") in (ShotStatus.BD1_WAIT, ShotStatus.BD2_WAIT) and not lane.get("_shot_now_processing"):
                to_ms = self._single_beam_delay_ms(lane, sensor)
                self._schedule_single_beam_shot(lane_id, to_ms, reason=f"beam_blocked_{sensor}")
            return
        elif event.name == "BEAM_CLEAR":
            self._cancel_single_beam_timer(lane_id)
            if lane.pop("beam_blocked", None):
                logger.info("Lane %d: BEAM_CLEAR", lane_id)
                await self._notify("BEAM_CLEAR", {"lane_id": lane_id})
                await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})
            return
        elif event.name == EVT_SENSOR_FAULT:
            # PIN_FLYOUT_V2: ложный fault сразу после броска = вылет кегли
            _pf_sensor = str(event.params.get("sensor", "?"))
            _pf_since = time.time() - float(lane.get("_last_shot_at") or lane.get("_shot_now_started_at") or 0)
            if _pf_sensor == "BD1" and ((0 <= _pf_since < 8.5) or lane.get("rake_busy")):
                logger.warning("Lane %d: pin flyout %.1fs after shot — ignored as throw", lane_id, _pf_since)
                lane["event_banner"] = {"type": "PIN_FLYOUT", "triggered_at": time.time(),
                                        "payload": {"message": "Кегля вылетела на дорожку — подождите"}}
                await self._notify("PIN_FLYOUT", {"lane_id": lane_id, "sensor": "BD2"})
                await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})
                return
            sensor = str(event.params.get("sensor", "?"))
            lane["sensor_fault"] = {
                "sensor": sensor,
                "at": time.time(),
                "message": f"Датчик {sensor} не отвечает — дорожка работает по защитному таймеру",
            }
            logger.error("Lane %d: SENSOR FAULT %s — safety timer mode", lane_id, sensor)
            await self._notify("SENSOR_FAULT", {"lane_id": lane_id, **lane["sensor_fault"]})
            await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})
        elif event.name == EVT_SENSOR_OK:
            self._cancel_single_beam_timer(lane_id)
            if lane.get("sensor_fault"):
                logger.info("Lane %d: sensors OK — fault cleared", lane_id)
                lane["sensor_fault"] = None
                await self._notify("SENSOR_FAULT_CLEARED", {"lane_id": lane_id})
                await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})
        elif event.name == EVT_GUARD_SAFETY:
            logger.warning("Lane %d: GUARD SAFETY fired — server did not send guard, firmware pulsed CYC", lane_id)
            await self._notify("ERROR_EVENT", {"lane_id": lane_id, "message": "Guard safety timer fired (server silent)"})
        elif event.name == EVT_2ND_PULSE:
            lane["pinsetter_2nd_at"] = time.time()
            lane["pinsetter_2nd"] = True
            logger.info("Lane %d: pinsetter 2ND_PULSE — machine ready for 2nd ball", lane_id)
            await self._notify("SHOT_EVENT", {"lane_id": lane_id, "state": "2ND_BALL", "pinsetter": "2ND"})
        elif event.name == EVT_SHOT_NOW:
            await self._handle_shot_now(lane, lane_id, event, fbox_ip)
        elif event.name == EVT_BD2_TIMEOUT:
            # SINGLE_BEAM_V2: если игра активна — засчитываем по BD1
            if lane.get("status") in ("busy", "paused") and lane.get("shot_state") == ShotStatus.BD1_WAIT and not lane.get("_shot_now_processing"):
                logger.warning("Lane %d: BD2 Timeout while busy -> SINGLE-BEAM SHOT_NOW!", lane_id)
                lane["beam_blocked"] = {"sensor": "BD2", "at": time.time(), "fallback": True, "message": "BD2 перекрыт — резервный режим по BD1"}
                syn_evt = FBoxEvent(name=EVT_SHOT_NOW, params={"spd": 800, "_fallback": "bd2_timeout"}, lane_id=f"lane{lane_id}", source_ip=fbox_ip or "fallback", raw="[FALLBACK] SHOT_NOW")
                await self._handle_shot_now(lane, lane_id, syn_evt, fbox_ip)
                return
            logger.warning("Lane %d: BD2 Timeout (ball stuck or false BD1)", lane_id)
            lane["_shot_processing"] = False
            lane["shot_state"] = ShotStatus.IDLE
            await self._notify("ERROR_EVENT", {"lane_id": lane_id, "message": "BD2 Timeout"})
        elif event.name == EVT_SHOT_TIMEOUT:
            logger.warning("Lane %d: Shot Timeout in SHOT_READY", lane_id)
            lane["_shot_processing"] = False
            lane["_shot_now_processing"] = False
            lane["shot_state"] = ShotStatus.IDLE
            await self._notify("ERROR_EVENT", {"lane_id": lane_id, "message": "Shot Timeout"})
        elif event.name == EVT_PWR_TIMEOUT:
            await self._handle_pwr_timeout(lane, lane_id, event, fbox_ip)
        elif event.name in (EVT_CYC_PULSE, EVT_HALF_CYCLE_PULSE):
            lane["_cycle_acked_at"] = time.time()
            logger.info("Lane %d: Relay pulse acknowledged: %s", lane_id, event.name)

    # ---------- Handlers ----------
    async def _handle_bd1_trip(self, lane, lane_id: int, event: FBoxEvent, fbox_ip):
        # Если партия завершена (game_over), но у заказа ещё есть оплаченное время или партии — разрешаем старт новой партии по броску
        _can_auto_next = (
            bool(lane.get("game_over"))
            and lane.get("status") in ("busy", "finished")
            and (
                (lane.get("mode") == "time" and int(lane.get("time_left_min") or 0) > 0)
                or (lane.get("mode") == "game" and int(lane.get("game_count_left") or 0) > 0)
            )
        )
        if _can_auto_next:
            await self._start_new_game(lane, lane_id)

        # SHOT_OUTSIDE_GAME_V1: бросок вне игры — только POWER_ON
        if lane.get("status") not in ("busy", "paused"):
            logger.info("Lane %d: BD1 outside game (status=%s) — POWER_ON only",
                        lane_id, lane.get("status"))
            if fbox_ip:
                try: self.udp_sender.power_on(fbox_ip)
                except Exception: pass
            return

        # === 2ND_SYNC_V1 ===
        # Reconcile ball_in_frame with chassis pinsetter_2nd before processing shot.
        try:
            _sync_chassis_2nd = bool(lane.get("pinsetter_2nd", False))
            _sync_ball = lane.get("ball_in_frame", 1)
            _sync_standing = lane.get("standing_pins") or []
            _sync_srv_2nd = _sync_ball > 1
            if _sync_chassis_2nd == _sync_srv_2nd:
                pass  # in sync
            elif _sync_chassis_2nd and not _sync_srv_2nd:
                if len(_sync_standing) < 10:
                    lane["ball_in_frame"] = 2
                    lane["_sync_corrected"] = "missed_2nd_pulse"
                    logger.info("[SYNC] lane=%s: chassis=2nd + standing=%d → server_ball=2 (missed 2ND_PULSE)",
                                lane_id, len(_sync_standing))
                    try:
                        await self._notify("SYNC_CORRECTED", {"lane_id": lane_id, "action": "missed_2nd_pulse"})
                    except Exception:
                        pass
                else:
                    logger.warning("[SYNC] lane=%s: chassis=2nd but 10 pins — trusting server ball=1",
                                   lane_id)
            elif not _sync_chassis_2nd and _sync_srv_2nd:
                logger.debug("[SYNC] lane=%s: chassis=1st + server_ball=%d + standing=%d — no auto-correct",
                             lane_id, _sync_ball, len(_sync_standing))
        except Exception as _sync_e:
            logger.warning("[SYNC] 2nd reconcile failed: %s", _sync_e)
        # === /2ND_SYNC_V1 ===

        # Anti-bounce v2 fallback: BD1 в пределах 3 сек после SHOT_NOW — откат
        _lsa = (
            lane.get("_last_shot_at")
            or lane.get("_shot_now_started_at")
            or lane.get("_last_bd1_at")
            or 0
        )
        if _lsa > 0 and (time.time() - _lsa) < 3.0 and not lane.get("_suspected_reverse"):
            logger.warning(
                "Lane %d: BD1 %.2fs after SHOT_NOW — bounce by time (too fast)",
                lane_id, time.time() - _lsa)
            lane["_suspected_reverse"] = False
            lane["shot_state"] = ShotStatus.IDLE
            lane["event_banner"] = {"type": "BOUNCE", "key": f"bounce_time_{int(time.time()*1000)}"}
            try:
                await self._notify("BOUNCE_DETECTED", {"lane_id": lane_id, "reason": "too_fast"})
            except Exception:
                pass
            return

        # Anti-bounce: BD1 во время ожидания после подозрительного BD2
        if lane.get("_suspected_reverse"):
            logger.warning("Lane %d: BD1 confirms reverse bounce (BD2→BD1) — бросок не засчитан", lane_id)
            lane["_suspected_reverse"] = False
            lane["shot_state"] = ShotStatus.IDLE
            self._cancel_early_guard(lane_id)
            await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})
            return

        if lane.get("_shot_processing") or lane.get("shot_state") in (
                ShotStatus.BD1_WAIT, ShotStatus.BD2_WAIT,
                ShotStatus.GUARD_DOWN, ShotStatus.SHOT_READY, ShotStatus.AWAIT_MANUAL):
            _now_ts = time.time()
            _started = lane.get("_shot_now_started_at") or lane.get("_last_bd1_at") or 0
            if _started and (_now_ts - _started) > 20:
                logger.warning("Lane %d: state STUCK for %.0fs — FORCE RESET",
                               lane_id, _now_ts - _started)
                lane["_shot_processing"] = False
                lane["_shot_now_processing"] = False
                lane["shot_state"] = ShotStatus.IDLE
                lane.pop("_shot_now_started_at", None)
            else:
                logger.warning("Lane %d: BD1 ignored — previous shot still processing (state=%s)",
                               lane_id, lane.get("shot_state"))
                return

        # FIX: проверка game_over ДО проверки статуса
        if lane.get("game_over"):
            await self._start_new_game(lane, lane_id)

        if lane.get("status") in ("time_expired", "finished", "free"):
            logger.warning("Lane %d: BD1 ignored — lane status=%s (expired/no game)", lane_id, lane.get("status"))
            return

        self._cancel_early_guard(lane_id)
        lane.pop("_guard_early_sent", None)
        lane.pop("_guard_sent_at", None)
        lane["_shot_processing"] = True
        lane["shot_state"] = ShotStatus.BD1_WAIT
        lane["_last_bd1_at"] = time.time()
        lane["_suspected_reverse"] = False

        if lane.get("foul_pending"):
            await self._confirm_foul(lane, lane_id, reason="ball_passed_after_fol")
        else:
            lane["foul"] = False
            logger.info("Lane %d: BD1 tripped -> BD1_WAIT (pinsetter_2nd=%s ball_in_frame=%s)",
                        lane_id, lane.get("pinsetter_2nd"), lane.get("ball_in_frame"))
            _ps2 = lane.get("pinsetter_2nd")
            _bif = lane.get("ball_in_frame", 1)
            if _ps2 is not None and bool(_ps2) != (_bif > 1):
                logger.warning("Lane %d: MISMATCH pinsetter_2nd=%s ball_in_frame=%s",
                               lane_id, _ps2, _bif)

        if lane.get("status") == "busy":
            device = self.registry_mgr.get_device(f"fbox_lane{lane_id}")
            pwr_on = device.get("relays", {}).get("PWR", 0) if device else 0
            if not pwr_on:
                logger.info(
                    "Lane %d: BD1 woke machine from sleep (frame %s, ball %s) — arming wake fallback snapshot",
                    lane_id, lane.get("current_frame"), lane.get("ball_in_frame"))
                if device and isinstance(device.get("relays"), dict):
                    device["relays"]["PWR"] = 1
                # Если FBox при пробуждении проглотит BD2 из-за blanking реле PWR — через 2.2с гарантированно сделаем снимок и цикл
                self._schedule_single_beam_shot(lane_id, 2200, reason="wake_from_sleep_bd1", spd_cms=780)

        _blk = self._blocked_sensor(lane)
        if _blk == "BD2":
            to_ms = self._single_beam_delay_ms(lane, "BD2")
            self._schedule_single_beam_shot(lane_id, to_ms, reason="bd2_blocked_single_bd1")
        await self._notify("SHOT_EVENT", {"lane_id": lane_id, "state": "BD1_WAIT"})

    async def _handle_bd2_trip(self, lane, lane_id: int, event: FBoxEvent, fbox_ip):
        # SHOT_OUTSIDE_GAME_V1: BD2 вне игры — игнорируем
        if lane.get("status") not in ("busy", "paused"):
            logger.info("Lane %d: BD2 outside game (status=%s) — ignore", lane_id, lane.get("status"))
            return

        _sf = lane.get("sensor_fault") or {}
        spd = int(event.params.get("spd", 0) or 0)
        dt = int(event.params.get("dt", 0) or 0)
        if spd == 0 and 10 <= dt <= 6000:
            spd = int(round((30.0 * 1000.0) / float(dt)))
            logger.info("Lane %d: recalculated speed from dt=%dms -> spd=%d cm/s", lane_id, dt, spd)
        if _sf and _sf.get("sensor") != "FOL" and spd > 0:
            logger.info("Lane %d: sensors recovered — fault cleared on healthy BD2", lane_id)
            lane["sensor_fault"] = None
            await self._notify("SENSOR_FAULT_CLEARED", {"lane_id": lane_id})

        # --- Anti-bounce v2: расширенные эвристики отката BD2→BD1 ---
        last_shot_at = (
            lane.get("_last_shot_at")
            or lane.get("_shot_now_started_at")
            or lane.get("_last_bd1_at")
            or 0
        )
        # SINGLE_BEAM_V2: BD1 blocked → accept solo BD2_TRIP
        _blk_bd2 = self._blocked_sensor(lane)
        if lane.get("shot_state") == ShotStatus.IDLE and _blk_bd2 == "BD1" and (spd > 0 or dt > 0):
            _bb_at = float((lane.get("beam_blocked") or {}).get("at") or 0)
            if (time.time() - _bb_at) > 0.8 and not lane.get("_shot_processing"):
                if lane.get("game_over"):
                    await self._start_new_game(lane, lane_id)
                lane["_shot_processing"] = True
                lane["shot_state"] = ShotStatus.BD2_WAIT
                lane["spd_cms"] = spd if spd > 0 else 800
                raw_to = int(event.params.get("to", 0) or 0)
                to_ms = self._single_beam_delay_ms(lane, "BD1", packet_to_ms=raw_to)
                lane["to_pins_ms"] = to_ms
                logger.warning("Lane %d: SINGLE-BEAM BD2_TRIP (BD1 blocked) -> SHOT_NOW in %dms", lane_id, to_ms)
                self._schedule_single_beam_shot(lane_id, to_ms, reason="bd1_blocked_single_bd2", spd_cms=lane["spd_cms"])
                await self._notify("SHOT_EVENT", {"lane_id": lane_id, "state": "BD2_WAIT", "single_beam": True})
                await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})
                return
        # PIN_FLYOUT_V2
        if lane.get("shot_state") == ShotStatus.IDLE and (
            (float(last_shot_at) > 0 and 0 <= (time.time() - float(last_shot_at)) < 8.5) or lane.get("rake_busy")
        ):
            logger.warning("Lane %d: BD2 without BD1 — PIN FLYOUT ignored", lane_id)
            lane["event_banner"] = {"type": "PIN_FLYOUT", "triggered_at": time.time(),
                                    "payload": {"message": "Кегля вылетела из пин-дека"}}
            await self._notify("PIN_FLYOUT", {"lane_id": lane_id, "sensor": "BD2"})
            await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})
            return
        bounce_win_s = self._bounce_window_ms() / 1000.0
        in_bounce_window = last_shot_at > 0 and (time.time() - last_shot_at) < bounce_win_s
        _reverse_reason = None
        if in_bounce_window:
            if spd == 0:
                _reverse_reason = "bd2_spd_0"
            elif spd < 200:
                _reverse_reason = "bd2_slow"
            elif dt > 3000:
                _reverse_reason = "bd2_dt_long"

        if _reverse_reason:
            logger.warning(
                "Lane %d: BD2_TRIP bounce (%s) %.2fs after SHOT_NOW (spd=%d dt=%d) — suspected REVERSE",
                lane_id, _reverse_reason, time.time() - last_shot_at, spd, dt)
            lane["_suspected_reverse"] = True
            lane["_reverse_reason"] = _reverse_reason
            lane["event_banner"] = {
                "type": "BOUNCE",
                "triggered_at": time.time(),
                "payload": {"message": "Шар вернулся от граблей — бросок не засчитан"},
            }
            self._cancel_early_guard(lane_id)
            await self._notify("BOUNCE_DETECTED", {
                "lane_id": lane_id,
                "message": "Шар вернулся от граблей — бросок не засчитан",
                "at": time.time(),
            })
            await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})
            return

        # Отменяем жесткий таймер wake_from_sleep_bd1 (2200ms), т.к. BD2 успешно сработал
        self._cancel_single_beam_timer(lane_id)
        lane["shot_state"] = ShotStatus.BD2_WAIT
        lane["t12_ms"] = dt
        lane["spd_cms"] = spd
        lane["to_pins_ms"] = int(event.params.get("to", 0) or 0)
        logger.info("Lane %d: BD2 tripped (spd: %d cm/s, to_pins: %d ms) -> BD2_WAIT",
                    lane_id, lane["spd_cms"], lane["to_pins_ms"])

        if lane.get("status") == "busy" and not lane.get("_suspected_reverse"):
            self._schedule_early_guard(lane_id, int(lane.get("to_pins_ms") or 0))

        await self._notify("SHOT_EVENT", {
            "lane_id": lane_id,
            "state": "BD2_WAIT",
            "speed_cms": lane["spd_cms"],
            "to_pins_ms": lane["to_pins_ms"],
        })
        await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})

    async def _handle_fol(self, lane, lane_id: int):
        if lane.get("tone") == "kids":
            logger.info("Lane %d: FOL ignored (kids mode)", lane_id)
            return
        if not self._fouls_enabled():
            logger.info("Lane %d: FOL ignored (foul tracking disabled in admin)", lane_id)
            return
        in_flight = lane.get("shot_state") in (
            ShotStatus.BD1_WAIT, ShotStatus.BD2_WAIT,
            ShotStatus.GUARD_DOWN, ShotStatus.SHOT_READY)
        if in_flight:
            await self._confirm_foul(lane, lane_id, reason="fol_during_ball")
            return
        if lane.get("foul_pending"):
            logger.info("Lane %d: FOL already pending — ignore duplicate", lane_id)
            return
        window = self._foul_window_sec()
        token = f"{time.time():.3f}"
        deadline = time.time() + window
        lane["foul_pending"] = {
            "token": token,
            "at": time.time(),
            "deadline": deadline,
            "window_sec": window,
            "remaining_ms": window * 1000,
        }
        logger.warning("Lane %d: FOL detected — wait %ds for ball to pass", lane_id, window)
        asyncio.create_task(self._foul_pending_timer(lane_id, token, deadline))
        self._cancel_foul_countdown(lane_id)
        if self._foul_countdown_enabled():
            self._foul_countdown_tasks[lane_id] = asyncio.create_task(
                self._foul_countdown_tick(lane_id, token, deadline))
        await self._notify("FOUL_WARNING", {
            "lane_id": lane_id,
            "window_sec": window,
            "deadline": deadline,
            "token": token,
            "countdown": self._foul_countdown_enabled(),
        })
        await self._notify("SHOT_EVENT", {"lane_id": lane_id, "foul": True, "pending": True})
        await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})

    async def _handle_pwr_timeout(self, lane, lane_id: int, event: FBoxEvent, fbox_ip):
        timeout_s = event.params.get("timeout_s", "?")
        logger.info("Lane %d: Machine idle power timeout (%ss) — PWR already off", lane_id, timeout_s)
        if lane.get("status") == "busy":
            if self._sleep_while_busy():
                logger.info("Lane %d: sleep during game allowed — staying asleep until next ball", lane_id)
            else:
                logger.info("Lane %d: PWR_TIMEOUT while busy — re-enabling PWR and extending idle timeout", lane_id)
                if fbox_ip:
                    self.udp_sender.power_on(fbox_ip)
                    try:
                        idle_s = int(self._get_gs().get("pwrIdleTimeoutSec", 70) or 70)
                        self.udp_sender.set_idle_timeout(fbox_ip, idle_s)
                    except Exception:
                        pass
        else:
            logger.info("Lane %d: PWR_TIMEOUT while idle — sleep confirmed", lane_id)
            if fbox_ip:
                self.udp_sender.power_off(fbox_ip)

    # ---------- SHOT_NOW ----------
    async def _handle_shot_now(self, lane, lane_id: int, event: FBoxEvent, fbox_ip):
        if lane.get("_shot_now_processing"):
            _started = lane.get("_shot_now_started_at") or 0
            if _started and (time.time() - _started) > 15:
                logger.warning("Lane %d: SHOT_NOW STUCK for %.0fs — force reset",
                               lane_id, time.time() - _started)
                lane["_shot_now_processing"] = False
                lane["_shot_processing"] = False
                lane["shot_state"] = ShotStatus.IDLE
                lane.pop("_shot_now_started_at", None)
            else:
                logger.warning("Lane %d: duplicate SHOT_NOW ignored", lane_id)
                return

        if lane.pop("_suspected_reverse", False):
            logger.warning("Lane %d: SHOT_NOW ignored — previous BD2 was suspected reverse bounce", lane_id)
            lane["_shot_now_processing"] = False
            lane["_shot_processing"] = False
            lane["shot_state"] = ShotStatus.IDLE
            self._cancel_early_guard(lane_id)
            await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})
            return

        self._cancel_single_beam_timer(lane_id)
        if not event.params.get("_fallback") and lane.pop("beam_blocked", None):
            logger.info("Lane %d: healthy SHOT_NOW -> auto-cleared beam_blocked", lane_id)
            await self._notify("BEAM_CLEAR", {"lane_id": lane_id})
        lane["_shot_now_processing"] = True
        lane["_shot_now_started_at"] = time.time()

        if lane.get("status") not in ("busy", "paused"):
            logger.info("Lane %d: SHOT_NOW outside game (status=%s) — POWER_ON only",
                        lane_id, lane.get("status"))
            if fbox_ip:
                try: self.udp_sender.power_on(fbox_ip)
                except Exception: pass
            lane["_shot_now_processing"] = False
            lane["_shot_processing"] = False
            lane["shot_state"] = ShotStatus.IDLE
            return

        if lane.get("status") in ("time_expired", "finished", "free") and lane.get("shot_state") not in (
                ShotStatus.BD1_WAIT, ShotStatus.BD2_WAIT):
            logger.warning("Lane %d: SHOT_NOW ignored — lane status=%s", lane_id, lane.get("status"))
            lane["_shot_now_processing"] = False
            return

        speed = int(event.params.get("spd", lane.get("spd_cms", 0)) or 0)
        logger.info("Lane %d: SHOT_NOW arrived (spd=%d) -> guard down, then camera snapshot", lane_id, speed)

        # --- 1. Пауза + грабли вниз (гард) ---
        game_cfg = self.config.get("game", {}) or {}
        _gs = self._get_gs()
        guard_cmd = str(_gs.get("guardDownCommand") or game_cfg.get("guard_down_command", "CYCLE")).upper()
        guard_delay_ms = int(_gs.get("guardDownDelayMs") or game_cfg.get("guard_down_delay_ms", 1800) or 0)
        guard_sent = False
        early = bool(lane.get("_guard_early_sent"))
        if not early:
            self._cancel_early_guard(lane_id)

        # ═══ v5.5.1 HYBRID: пре-снимок ДО CYCLE ═══
        _hybrid_pre_snapshot = None
        _hybrid_pre_error = None
        _hybrid_enabled = bool(_gs.get("hybridSnapshotEnabled", False))
        _sim_override_pre = lane.get("_sim_override")
        _hybrid_can = (_hybrid_enabled and fbox_ip and not early
                       and guard_cmd != "NONE" and self._rake_control_enabled()
                       and _sim_override_pre is None)
        if _hybrid_can:
            _lat_ms = int(_gs.get("cameraLatencyMs", 0) or 0)
            _to_ms = max(1800, int(_gs.get("cameraSnapshotTimeoutMs", 1800) or 1800))
            if _lat_ms > 0:
                _to_ms = max(_to_ms, int(_lat_ms * 1.5))
            _t0h = time.time()
            try:
                _hybrid_pre_snapshot = await asyncio.wait_for(
                    self.camera_client.get_standing_pins(lane_id),
                    timeout=max(0.3, _to_ms / 1000.0))
                lane["_snapshot_latency_ms"] = (time.time() - _t0h) * 1000
                logger.info("[HYBRID] pre-snapshot OK %.0fms (timeout %dms) standing=%s",
                            lane["_snapshot_latency_ms"], _to_ms, _hybrid_pre_snapshot)
            except asyncio.TimeoutError:
                _hybrid_pre_error = "timeout"
                logger.warning("[HYBRID] pre-snapshot TIMEOUT %dms — fallback to legacy", _to_ms)
            except Exception as _e:
                _hybrid_pre_error = str(_e)
                logger.error("[HYBRID] pre-snapshot error: %s — fallback to legacy", _e)

        if early:
            elapsed_ms = int((time.time() - float(lane.get("_guard_sent_at") or time.time())) * 1000)
            guard_delay_ms = max(0, guard_delay_ms - elapsed_ms)
            guard_sent = True
            self._cancel_early_guard(lane_id)
            lane.pop("_guard_early_sent", None)
            lane.pop("_guard_sent_at", None)
            logger.info("Lane %d: guard already down early; remaining settle %d ms", lane_id, guard_delay_ms)
        elif fbox_ip and guard_cmd != "NONE" and self._rake_control_enabled():
            if guard_cmd == "CYCLE":
                self._send_cycle(fbox_ip)
            else:
                self._send_half_cycle(fbox_ip)
            guard_sent = True
            lane["_cycle_sent_at"] = time.time()
            lane["_cycle_acked_at"] = None
            lane["_cycle_seq"] = int(lane.get("_cycle_seq", 0)) + 1
            lane["_modifier_sent_for_cycle"] = None
            logger.info("Lane %d: guard down sent (%s), wait %d ms before snapshot",
                        lane_id, guard_cmd, guard_delay_ms)

        lane["shot_state"] = ShotStatus.GUARD_DOWN
        lane["rake_busy"] = True
        await self._notify("SHOT_EVENT", {"lane_id": lane_id, "state": "GUARD_DOWN"})
        await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})

        if guard_delay_ms > 0 and _hybrid_pre_snapshot is None:
            await asyncio.sleep(guard_delay_ms / 1000.0)

        # --- 2. Снимок камеры ---
        if lane.get("foul_pending"):
            await self._confirm_foul(lane, lane_id, reason="shot_now_after_fol")

        lane["shot_state"] = ShotStatus.SHOT_READY
        ball_in_frame_before = lane.get("ball_in_frame", 1)
        frame_before = int(lane.get("current_frame", 1) or 1)
        player_idx_before = int(lane.get("current_player_idx", 0) or 0)
        prev_standing = list(lane.get("standing_pins", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]))
        camera_cfg = self.config.get("camera", {})
        lane["_last_snapshot_at"] = time.time()
        _sim_override = lane.pop("_sim_override", None)

        if _hybrid_pre_snapshot is not None:
            standing_pins = _hybrid_pre_snapshot
            logger.info("[HYBRID] using pre-snapshot standing=%s", standing_pins)
        elif _sim_override is not None:
            standing_pins = _sim_override.get("standing")
            logger.info("[SIM] using override standing=%s", standing_pins)
        elif camera_cfg.get("mock_showcase", False):
            key = (lane.get("current_frame", 1), ball_in_frame_before)
            standing_pins = _SHOWCASE_MATCH.get(key, [])
        else:
            standing_pins = await self.camera_client.get_standing_pins(lane_id)

        if standing_pins is None:
            logger.warning("Lane %d: Camera detection returned None — releasing guard safely to protect AMF chassis", lane_id)
            await self._notify("CAMERA_FAILED", {"lane_id": lane_id, "message": "Camera detection failed, enter pins manually"})
            lane["_shot_now_processing"] = False
            lane["_shot_processing"] = False
            lane["shot_state"] = ShotStatus.AWAIT_MANUAL
            self._start_rake_watch(lane_id)
            await self._notify("SHOT_EVENT", {"lane_id": lane_id, "state": "AWAIT_MANUAL", "reason": "detection_uncertain"})
            await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})
            return

        # ═══ STAGE 2: Дополнительная проверка стоящих кеглей после 2-го броска ═══
        # Отключено по умолчанию на 2-м броске, т.к. пинсеттер уже начинает сгребать/выставлять новую пирамиду
        if (
            False and ball_in_frame_before == 2
            and _sim_override is None
            and not camera_cfg.get("mock_showcase", False)
            and (len(standing_pins) == 10 or len(standing_pins) > len(prev_standing))
        ):
            try:
                await asyncio.sleep(0.35)
                _verify_pins = await asyncio.wait_for(
                    self.camera_client.get_standing_pins(lane_id),
                    timeout=2.5
                )
                if isinstance(_verify_pins, list):
                    standing_pins = sorted(set(int(x) for x in _verify_pins))
                    logger.info(
                        "[2ND-PIN-CHECK] lane=%d: verify after 2nd ball -> standing=%s (prev=%s)",
                        lane_id, standing_pins, prev_standing
                    )
            except Exception as _ve:
                logger.warning("[2ND-PIN-CHECK] lane=%d: verify snapshot failed: %s", lane_id, _ve)

        if ball_in_frame_before >= 2 and 0 < len(prev_standing) < 10 and 0 < len(standing_pins) < 10:
            filtered = [p for p in standing_pins if p in prev_standing]
            if len(filtered) != len(standing_pins):
                logger.info("Lane %d: 2nd ball filtered ghost pins %s -> %s (prev=%s)",
                            lane_id, standing_pins, filtered, prev_standing)
                standing_pins = filtered

        if ball_in_frame_before == 2 and len(standing_pins) == 10 and len(prev_standing) < 10:
            logger.info(
                "[2ND-PIN-CHECK] lane=%d: all 10 pins standing after 2nd ball (1st ball was false %d) -> no pin reset needed",
                lane_id, len(prev_standing)
            )
            lane["_skip_pin_reset_2nd"] = True
        else:
            lane.pop("_skip_pin_reset_2nd", None)

        lane["standing_pins"] = standing_pins
        if ball_in_frame_before == 1:
            knocked_down = max(0, 10 - len(standing_pins))
        else:
            knocked_down = max(0, len(prev_standing) - len(standing_pins))
            knocked_down = min(knocked_down, len(prev_standing))

        is_foul = lane.get("foul", False)
        _dry = bool(lane.pop("_dry_run", False))
        if _dry:
            logger.info("[SIM] dry_run — skipping record_roll (would-be knocked=%d)", knocked_down)
        else:
            self.state_mgr.record_roll(lane_id, knocked_down, is_foul=is_foul)
            try:
                _ls = dict(lane.get("last_shot") or {})
                _ls["standing_after"] = list(standing_pins)
                _ls["pins_after"] = list(standing_pins)
                _ls["at"] = time.time()
                lane["last_shot"] = _ls
            except Exception:
                pass

        try:
            await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})
        except Exception:
            pass

        _players = lane.get("players") or []
        player = _players[player_idx_before] if (0 <= player_idx_before < len(_players)) else {}
        was_split = (ball_in_frame_before == 2 and _is_split(prev_standing))
        result_type = self._classify_result(
            knocked_down, standing_pins, ball_in_frame_before, is_foul,
            player.get("frames", []), was_split=was_split, player=player, current_frame=frame_before)

        if result_type:
            lane["event_banner"] = {
                "type": result_type,
                "triggered_at": time.time(),
                "payload": {"pins_knocked": knocked_down, "standing": standing_pins,
                            "tone": lane.get("tone", "standard")}
            }

        _completed = lane.pop("game_completed_results", None)
        if _completed:
            await self._finalize_game(lane, lane_id, _completed)

        # === Решение по реле (зафиксированная таблица) ===
        if lane.pop("_skip_pin_reset_2nd", False) and len(standing_pins) == 10:
            action = "mod_1_2"
        else:
            _f_rolls = (player.get("frames")[-1].get("rolls") or []) if (isinstance(player, dict) and player.get("frames")) else []
            _first_was_strike = (len(_f_rolls) >= 2 and int(_f_rolls[0]) == 10)
            action = self._decide_action(
                ball_in_frame_before, standing_pins, prev_standing, is_foul,
                current_frame=frame_before, first_was_strike=_first_was_strike)
        logger.info(
            "Lane %d: shot decision — ball=%d frame=%d standing=%s knocked=%d foul=%s action=%s",
            lane_id, ball_in_frame_before, frame_before, standing_pins, knocked_down, is_foul, action)

        if not self._rake_control_enabled():
            logger.info("Lane %d: rake control OFF - no modifier", lane_id)
            fbox_ip = None
        elif lane.get("status") in ("time_expired", "finished"):
            logger.info("Lane %d: time expired - no modifier", lane_id)
            fbox_ip = None

        # BoWSys v2: wait to modifier window (2500-3000ms after CYCLE), then send STR or MOD_1_2
        # AMF GUARD PROTECTION: строго максимум 1 модификатор за 1 цикл и не чаще 1 раза в 7.5 сек
        if action in ("strike_pulse", "mod_1_2", "half_cycle") and fbox_ip:
            _cur_seq = lane.get("_cycle_seq")
            _last_mod_at = float(lane.get("_last_modifier_sent_at") or 0)
            if (_cur_seq is not None and lane.get("_modifier_sent_for_cycle") == _cur_seq) or (_cur_seq is None and (time.time() - _last_mod_at) < 7.5):
                logger.warning(
                    "Lane %d: BLOCKED duplicate modifier (%s) in cycle #%s (dt=%.2fs) to prevent AMF rake lock",
                    lane_id, action, _cur_seq, time.time() - _last_mod_at
                )
                action = "standard"

        if action in ("strike_pulse", "mod_1_2", "half_cycle") and fbox_ip:
            lane["_modifier_sent_for_cycle"] = lane.get("_cycle_seq")
            lane["_last_modifier_sent_at"] = time.time()
            window_ms = max(2400, min(3200, int(_gs.get("strikeModifierWindowMs") or 2750)))
            sent_ts = float(lane.get("_cycle_sent_at") or time.time())

            # Ждём подтверждения CYC_PULSE от FBox (до 350 мс), чтобы считать T=0 строго от замыкания реле CYL
            ack_deadline = time.time() + 0.35
            while time.time() < ack_deadline:
                ack_ts = float(lane.get("_cycle_acked_at") or 0)
                if ack_ts >= (sent_ts - 0.05):
                    break
                await asyncio.sleep(0.015)

            ack_ts = float(lane.get("_cycle_acked_at") or 0)
            # Используем _cycle_acked_at ТОЛЬКО если он относится к текущему циклу (>= sent_ts - 0.05)
            cycle_t0 = ack_ts if ack_ts >= (sent_ts - 0.05) else sent_ts
            elapsed_ms = max(0.0, (time.time() - cycle_t0) * 1000.0)
            wait_ms = max(0.0, window_ms - elapsed_ms)
            if wait_ms > 0:
                logger.info("Lane %d: waiting %.0f ms from CYL pulse (elapsed %.0f, target %d ms)",
                            lane_id, wait_ms, elapsed_ms, window_ms)
                await asyncio.sleep(wait_ms / 1000.0)
            actual_ms = (time.time() - cycle_t0) * 1000.0
            if not (2200.0 <= actual_ms <= 3600.0):
                logger.error(
                    "Lane %d: ABORTED modifier (%s) outside safe AMF window (T=%.0f ms) to prevent rake lock",
                    lane_id, action, actual_ms
                )
                action = "standard"

        if action in ("strike_pulse", "mod_1_2", "half_cycle") and fbox_ip:
            if action == "strike_pulse":
                logger.info("Lane %d: STRIKE_PULSE (LAMP only) at T=%.0f ms (window 2500-3000)",
                            lane_id, actual_ms)
                self._send_strike(fbox_ip)
            elif action == "mod_1_2":
                logger.info("Lane %d: MOD_1_2 (1/2 pulse only, no CYC) at T=%.0f ms",
                            lane_id, actual_ms)
                self._send_mod_12(fbox_ip)
            elif action == "half_cycle":
                logger.info("Lane %d: MOD_1_2 legacy (1/2 pulse only) at T=%.0f ms",
                            lane_id, actual_ms)
                self._send_mod_12(fbox_ip)
        elif action == "standard":
            logger.info("Lane %d: standard - pinsetter completes cycle (no modifier)", lane_id)

        _timeout = 15.0
        try:
            _timeout = float(_gs.get("rakeReturnTimeoutSec", 15) or 15)
        except Exception:
            pass
        self._start_rake_watch(lane_id, timeout_s=_timeout)

        lane["_shot_now_processing"] = False
        lane["_shot_processing"] = False
        lane["_last_shot_at"] = time.time()
        lane["_last_bd2_spd"] = speed
        lane["shot_state"] = ShotStatus.IDLE
        await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})

    def _decide_action(self, ball: int, standing_pins: list, prev_standing: list, is_foul: bool, current_frame: int = 1, first_was_strike: bool = False) -> str:
        """Возвращает 'strike_pulse' | 'half_cycle' | 'standard'.
        Таблица (зафиксирована):
          ball=1, standing=0                        -> strike_pulse
          ball=1, standing=9, сбита только 7 или 10  -> half_cycle (gutter-like, corner pin only)
          ball=1, standing=10                       -> half_cycle
          ball=1, прочее                            -> standard
          ball=2, standing=0                        -> standard  (спэр)
          ball=2, standing=10                       -> half_cycle (гуттер)
          ball=2, прочее                            -> standard
          ball=3, standing=0                        -> strike_pulse
          ball=3, standing=10                       -> half_cycle (гуттер в бонусе)
          ball=3, прочее                            -> standard
          foul=True, standing=10                    -> half_cycle
          foul=True, прочее                         -> standard
        """
        standing = len(standing_pins)
        if is_foul:
            return "mod_1_2" if standing == 10 else "standard"
        if ball == 1:
            if standing == 0:
                return "strike_pulse"
            if standing == 10:
                return "mod_1_2"
            if standing == 9:
                removed = sorted(set(prev_standing) - set(standing_pins))
                if removed and set(removed).issubset({7, 10}):
                    return "mod_1_2"
            return "standard"
        if ball == 2:
            if standing == 0 and current_frame >= 10 and first_was_strike:
                return "strike_pulse"
            if standing == 10:
                return "mod_1_2"
            return "standard"
        if ball == 3:
            if standing < 10:
                return "strike_pulse"
            return "mod_1_2"
        return "standard"

    # ---------- Game lifecycle ----------
    async def _start_new_game(self, lane, lane_id: int):
        if lane.get("pinsetter_2nd"):
            logger.info("Lane %d: clearing stale pinsetter_2nd flag at new game start", lane_id)
            lane["pinsetter_2nd"] = False
        if lane.get("status") == "finished":
            lane["status"] = "busy"
        lane["game_over"] = False
        lane["game_results"] = None
        lane["tournament_ranking"] = None
        lane["club_records"] = None
        lane["intermission_started_at"] = None
        lane["event_banner"] = None
        lane["current_frame"] = 1
        lane["ball_in_frame"] = 1
        lane["current_player_idx"] = 0
        lane["standing_pins"] = list(range(1, 11))
        lane.pop("last_shot", None)
        lane["_suspected_reverse"] = False
        for p in lane.get("players", []):
            p["rolls"] = []
            p["frames"] = []
            p["total_score"] = 0
            p["stickers"] = []
            p.pop("foul_rolls", None)
        logger.info("Lane %d: GAME_OVER cleared — new game starts on first ball", lane_id)
        await self._notify("STATUS", {"lane_id": lane_id, "lane": lane})

    async def _finalize_game(self, lane, lane_id: int, results):
        sid = lane.get("order_id") or f"lane{lane_id}"
        ranking = []
        try:
            tournament_tracker.record_game(sid, results)
            ranking = tournament_tracker.get_ranking(sid)
        except Exception as e:
            logger.error("Tournament update failed: %s", e)
        try:
            records = self.club_records.update(lane_id, results)
        except Exception as e:
            logger.error("Club records update failed: %s", e)
            records = {}
        lane["game_over"] = True
        lane["pinsetter_2nd"] = False
        lane["intermission_started_at"] = time.time()
        lane["game_results"] = results
        lane["tournament_ranking"] = ranking
        lane["club_records"] = records

        # SET_COMPLETE_BANNER_V1: промежуточная партия турнира — короткий баннер
        _setc_played = int(lane.get("game_count_played", 0))
        _setc_left = int(lane.get("game_count_left", 0))
        if lane.get("mode") == "game" and _setc_played > 0 and _setc_left > 0:
            try:
                await self._notify("TV_MESSAGE", {
                    "lane_id": lane_id,
                    "kind": "text",
                    "content": f"Партия {_setc_played}/{_setc_played + _setc_left} · Следующая...",
                    "duration_ms": 5000,
                    "style": "celebration",
                    "ts": time.time(),
                })
            except Exception:
                pass
            await self._notify("STATUS", {"lane_id": lane_id, "lane": lane})
            logger.info("Lane %d: intermediate set %d/%d — short banner",
                        lane_id, _setc_played, _setc_played + _setc_left)
            return
        winner = results[0]["name"] if results else None
        invite = None
        if lane.get("players"):
            invite = lane["players"][0].get("name")
        await self._notify("GAME_OVER", {
            "lane_id": lane_id,
            "game_results": results,
            "winner": winner,
            "tournament_ranking": ranking,
            "club_records": records,
            "invite_player": invite,
        })
        await self._notify("STATUS", {"lane_id": lane_id, "lane": lane})
        best = (records.get("best") or [{}])[0]
        logger.info("Lane %d: GAME_OVER winner=%s club_best=%s (%s)",
                    lane_id, winner, best.get("score"), best.get("name"))


    def _watchdog_tick(self) -> None:
        """Сбрасывает зависший shot_state, если с начала броска прошло >12с."""
        now = time.time()
        for lid, lane in list(self.state_mgr.lanes.items()):
            st = lane.get("shot_state")
            if st in (ShotStatus.BD1_WAIT, ShotStatus.BD2_WAIT, ShotStatus.GUARD_DOWN):
                started = float(lane.get("_last_bd1_at") or lane.get("_shot_now_started_at") or 0)
                if started > 0 and (now - started) > 15.0:
                    logger.warning("Lane %d: watchdog reset stuck shot_state=%s after %.1fs", lid, st, now - started)
                    self._cancel_single_beam_timer(lid)
                    lane["shot_state"] = ShotStatus.IDLE
                    lane["_shot_processing"] = False

    # ---------- Discovery ----------
    async def handle_discovery_event(self, event: FBoxEvent):
        """Обработка discovery-событий от FBox (PONG/SERVER_SET)."""
        ip = event.source_ip
        if not ip:
            return
        if event.name == EVT_PONG:
            self.registry_mgr.handle_pong(ip)
            discovery_cfg = self.config.get("discovery", {}) or {}
            if discovery_cfg.get("auto_send_set_server", True):
                server_ip = None
                try:
                    import socket as _dsock
                    _s = _dsock.socket(_dsock.AF_INET, _dsock.SOCK_DGRAM)
                    _s.connect((ip, 8890))
                    server_ip = _s.getsockname()[0]
                    _s.close()
                except Exception:
                    server_ip = discovery_cfg.get("server_ip", "192.168.2.99")
                if server_ip:
                    logger.info("[Discovery] Sending SET_SERVER:%s to %s", server_ip, ip)
                    self.udp_sender.send_command(ip, f"SET_SERVER:{server_ip}", port=8890)
                    if ip in self.registry_mgr.pending_devices:
                        self.registry_mgr.pending_devices[ip]["state"] = "set_server_sent"
            await self._notify("DISCOVERY_UPDATE", {
                "pending": list(self.registry_mgr.pending_devices.values()),
                "registered": [d for d in self.registry_mgr.devices.values() if d.get("status") == "ok"]
            })
        elif event.name == EVT_SERVER_SET:
            self.registry_mgr.handle_server_set(ip)
            await self._notify("DISCOVERY_UPDATE", {
                "pending": list(self.registry_mgr.pending_devices.values())
            })

    async def _notify(self, event_type: str, data: Any):
        if isinstance(data, dict) and isinstance(data.get("lane"), dict):
            _lane = data["lane"]
            _out = lane_to_camel(_lane)
            if "theme" not in _out:
                _th = None
                if isinstance(_lane, dict) and "theme" in _lane:
                    _th = _lane.get("theme")
                if _th is None:
                    try:
                        _lid = _out.get("id")
                        if _lid is None and isinstance(_lane, dict):
                            _lid = _lane.get("id")
                        if _lid is None:
                            for _k, _v in self.state_mgr.lanes.items():
                                if _v is _lane:
                                    _lid = _k
                                    break
                        if _lid is not None:
                            _st = self.state_mgr.lanes.get(int(_lid), {})
                            if isinstance(_st, dict):
                                _th = _st.get("theme")
                            if _th is None:
                                _th = (self.registry_mgr.static_lanes or {}).get(str(_lid), {}).get("theme")
                    except Exception:
                        _th = None
                if _th is not None:
                    _out["theme"] = _th
            data = {**data, "lane": _out}
        if self.broadcast_callback:
            try:
                await self.broadcast_callback(event_type, data)
            except Exception as e:
                logger.error("Error in broadcast callback: %s", e)
