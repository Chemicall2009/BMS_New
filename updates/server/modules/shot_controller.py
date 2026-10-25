"""BoWSys Shot Controller.
Implements the core shot lifecycle:
BD1_TRIP -> BD2_TRIP -> SHOT_NOW -> Camera/Score -> CYCLE / HALF_CYCLE -> IDLE.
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
    EVT_BD2_TIMEOUT,
    EVT_SHOT_TIMEOUT,
    EVT_PWR_TIMEOUT,
    EVT_CYC_PULSE,
    EVT_HALF_CYCLE_PULSE,
    EVT_PONG,
    EVT_SERVER_SET,
    CMD_SET_SERVER
)
from .state_manager import StateManager, ShotStatus
from .udp_sender import UDPSender
from .registry_manager import RegistryManager
from .camera_client import CameraClient

_SHOWCASE_MATCH = {
    # (frame, ball): standing_pins
    (1, 1): [2, 4, 5, 7, 8],    # 5 сбито, 5 стоят → ждём 2-й бросок
    (1, 2): [],                 # 2-й бросок сбивает оставшиеся → SPARE
    (2, 1): [],                 # 1-й бросок страйк → STRIKE
    (3, 1): list(range(1, 6)),  # 5 сбито, 5 стоят
    (3, 2): [],                 # SPARE
    (4, 1): list(range(1, 11)), # GUTTER (все стоят)
    (4, 2): list(range(1, 11)), # GUTTER (все стоят)
    (5, 1): [],                 # STRIKE
    (6, 1): [],                 # STRIKE
    (7, 1): [],                 # TURKEY!
    (8, 1): [7, 10],            # SPLIT
    (8, 2): [10],               # 1 сбита
    (9, 1): [],                 # STRIKE
    (10, 1): [],                # STRIKE
    (10, 2): [],                # STRIKE
    (10, 3): [],                # 300 PERFECT GAME!
}

logger = logging.getLogger("BoWSys.ShotController")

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

    def _classify_result(self, knocked_down: int, standing_pins: list, ball_in_frame: int, foul: bool, frame_data: list, was_split: bool = False) -> Optional[str]:
        if foul:
            return "FOUL"
        if ball_in_frame == 1 and len(standing_pins) == 0:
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
            if strikes >= 3:
                return "TURKEY"
            if strikes == 2:
                return "DOUBLE"
            return "STRIKE"
        if ball_in_frame == 2 and len(standing_pins) == 0 and knocked_down > 0:
            if was_split:
                return "SPLIT_PICKUP"
            return "SPARE"
        if ball_in_frame == 1 and knocked_down == 0:
            return "GUTTER"
        if ball_in_frame == 1 and 1 not in standing_pins and len(standing_pins) >= 2:
            return "SPLIT"
        return None

    async def handle_event(self, event: FBoxEvent, lane_id: int):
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
            lane["shot_state"] = ShotStatus.BD1_WAIT
            lane["foul"] = False
            logger.info("Lane %d: BD1 tripped -> BD1_WAIT", lane_id)
            if lane.get("status") == "busy":
                device = self.registry_mgr.get_device(f"fbox_lane{lane_id}")
                pwr_on = device.get("relays", {}).get("PWR", 0) if device else 0
                if not pwr_on:
                    logger.warning("Lane %d: BD1 on sleeping machine (PWR=0) — waking up", lane_id)
                    if fbox_ip:
                        self.udp_sender.power_on(fbox_ip)
            await self._notify("SHOT_EVENT", {"lane_id": lane_id, "state": "BD1_WAIT"})

        elif event.name == EVT_BD2_TRIP:
            lane["shot_state"] = ShotStatus.BD2_WAIT
            lane["t12_ms"] = event.params.get("dt", 0)
            lane["spd_cms"] = event.params.get("spd", 0)
            lane["to_pins_ms"] = event.params.get("to", 0)
            logger.info(
                "Lane %d: BD2 tripped (spd: %d cm/s, to_pins: %d ms) -> BD2_WAIT",
                lane_id, lane["spd_cms"], lane["to_pins_ms"]
            )
            await self._notify("SHOT_EVENT", {
                "lane_id": lane_id,
                "state": "BD2_WAIT",
                "speed_cms": lane["spd_cms"],
                "to_pins_ms": lane["to_pins_ms"]
            })

        elif event.name == EVT_FOL_DETECTED:
            lane["foul"] = True
            logger.warning("Lane %d: Foul line tripped!", lane_id)
            await self._notify("SHOT_EVENT", {"lane_id": lane_id, "foul": True})

        elif event.name == EVT_SHOT_NOW:
            lane["shot_state"] = ShotStatus.SHOT_READY
            speed = event.params.get("spd", lane.get("spd_cms", 0))
            logger.info("Lane %d: SHOT_NOW arrived -> taking camera snapshot", lane_id)

            ball_in_frame_before = lane.get("ball_in_frame", 1)
            prev_standing = list(lane.get("standing_pins", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]))

            # Check if mock_showcase mode is enabled in config
            camera_cfg = self.config.get("camera", {})
            if camera_cfg.get("mock_showcase", False):
                key = (lane.get("current_frame", 1), ball_in_frame_before)
                standing_pins = _SHOWCASE_MATCH.get(key, [])
            else:
                standing_pins = await self.camera_client.get_standing_pins(lane_id)

            if standing_pins is None:
                logger.warning("Lane %d: Camera detection returned None (offline or uncertain) -> sending HALF_CYCLE:1000 (fallback)", lane_id)
                if fbox_ip:
                    self.udp_sender.half_cycle(fbox_ip, 1000)
                await self._notify("CAMERA_FAILED", {"lane_id": lane_id, "message": "Camera detection failed, enter pins manually"})
                lane["shot_state"] = ShotStatus.AWAIT_MANUAL
                await self._notify("SHOT_EVENT", {"lane_id": lane_id, "state": "AWAIT_MANUAL", "reason": "detection_uncertain"})
                await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})
                return

            lane["standing_pins"] = standing_pins

            # Calculate knockdown
            if ball_in_frame_before == 1:
                knocked_down = max(0, 10 - len(standing_pins))
            else:
                knocked_down = max(0, len(prev_standing) - len(standing_pins))
                # Protect against impossible roll: cannot knock down more than were standing
                knocked_down = min(knocked_down, len(prev_standing))

            # Apply score
            is_foul = lane.get("foul", False)
            self.state_mgr.record_roll(lane_id, knocked_down, is_foul=is_foul)

            player = lane["players"][lane["current_player_idx"]] if lane.get("players") else {}
            was_split = (ball_in_frame_before == 2 and 1 not in prev_standing and len(prev_standing) >= 2)
            result_type = self._classify_result(knocked_down, standing_pins, ball_in_frame_before, is_foul, player.get("frames", []), was_split=was_split)
            if result_type:
                lane["event_banner"] = {
                    "type": result_type,
                    "triggered_at": time.time(),
                    "payload": {"pins_knocked": knocked_down, "standing": standing_pins}
                }

            # Decision: full cycle (strike / frame over) or half cycle (pins left on roll 1)
            is_strike = (len(standing_pins) == 0 and lane["ball_in_frame"] == 1)
            is_frame_end = (len(standing_pins) == 0 or lane["ball_in_frame"] == 1) # after record_roll updated ball_in_frame

            if fbox_ip:
                if len(standing_pins) == 0:
                    # Strike or Spare: full cycle
                    logger.info("Lane %d: Strike/All Down -> sending CYCLE:500", lane_id)
                    self.udp_sender.cycle(fbox_ip, 500)
                elif lane["ball_in_frame"] == 2:
                    # Remaining pins on roll 1 -> half cycle (guard down)
                    logger.info("Lane %d: Pins remaining on roll 1 -> sending HALF_CYCLE:1000", lane_id)
                    self.udp_sender.half_cycle(fbox_ip, 1000)
                else:
                    # Second roll completed -> full cycle to reset rack for next player
                    logger.info("Lane %d: Second roll ended -> sending CYCLE:500", lane_id)
                    self.udp_sender.cycle(fbox_ip, 500)

            lane["shot_state"] = ShotStatus.IDLE
            await self._notify("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})

        elif event.name == EVT_BD2_TIMEOUT:
            logger.warning("Lane %d: BD2 Timeout (ball stuck or false BD1)", lane_id)
            lane["shot_state"] = ShotStatus.IDLE
            await self._notify("ERROR_EVENT", {"lane_id": lane_id, "message": "BD2 Timeout"})

        elif event.name == EVT_SHOT_TIMEOUT:
            logger.warning("Lane %d: Shot Timeout in SHOT_READY", lane_id)
            lane["shot_state"] = ShotStatus.IDLE
            await self._notify("ERROR_EVENT", {"lane_id": lane_id, "message": "Shot Timeout"})

        elif event.name == EVT_PWR_TIMEOUT:
            logger.info("Lane %d: Machine idle power timeout (45s)", lane_id)
            if lane.get("status") == "busy":
                logger.info("Lane %d: PWR_TIMEOUT while busy — re-enabling PWR", lane_id)
                if fbox_ip:
                    self.udp_sender.power_on(fbox_ip)
            else:
                logger.info("Lane %d: PWR_TIMEOUT while idle — OK", lane_id)
                if fbox_ip:
                    self.udp_sender.power_off(fbox_ip)

        elif event.name in (EVT_CYC_PULSE, EVT_HALF_CYCLE_PULSE):
            logger.info("Lane %d: Relay pulse acknowledged: %s", lane_id, event.name)


    async def handle_discovery_event(self, event: FBoxEvent):
        ip = event.source_ip
        if not ip:
            return

        if event.name == EVT_PONG:
            self.registry_mgr.handle_pong(ip)
            
            # Auto-discovery logic v5.2.0
            discovery_cfg = self.config.get("discovery", {})
            if discovery_cfg.get("auto_send_set_server", True):
                server_ip = discovery_cfg.get("server_ip", "192.168.2.20")
                logger.info("[Discovery] Sending SET_SERVER:%s to %s", server_ip, ip)
                self.udp_sender.send_command(ip, f"SET_SERVER:{server_ip}", port=8890)
                
                # Update pending state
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
        if self.broadcast_callback:
            try:
                await self.broadcast_callback(event_type, data)
            except Exception as e:
                logger.error("Error in broadcast callback: %s", e)
