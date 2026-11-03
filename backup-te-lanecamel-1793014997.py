"""BoWSys Tariff Engine.
Handles time-based and game-based billing logic.
"""
import logging
from typing import Dict, Any, Optional
from .state_manager import StateManager
from .udp_sender import UDPSender
from .registry_manager import RegistryManager

logger = logging.getLogger("BoWSys.TariffEngine")

class TariffEngine:
    def __init__(self, state_mgr: StateManager, udp_sender: UDPSender, registry_mgr: RegistryManager,
                 broadcast_callback=None, settings_mgr=None):
        self.state_mgr = state_mgr
        self.udp_sender = udp_sender
        self.registry_mgr = registry_mgr
        self.broadcast_callback = broadcast_callback
        self.settings_mgr = settings_mgr

    def _game_settings(self) -> dict:
        if not self.settings_mgr:
            return {}
        try:
            return (self.settings_mgr.get() or {}).get("gameSettings") or {}
        except Exception:
            return {}

    async def check_lane_limits(self, lane_id: int):
        """Called periodically (60s). Handles expiry, grace, and auto-stop."""
        import time as _t
        lane = self.state_mgr.lanes.get(lane_id)
        if not lane or lane["status"] not in ["busy", "time_expired", "finished"]:
            return

        # Finished → already powered off, just ensure it's off
        if lane["status"] == "finished":
            await self.stop_lane_power(lane_id)
            return

        gs = self._game_settings()
        auto_stop = bool(gs.get("autoStopOnTimeout", True))
        grace_sec = int(gs.get("postExpireGraceSec", 90))
        max_owed = int(gs.get("maxOwedMinutes", 0))

        if lane["mode"] == "time":
            # ---- PREPAID: expire + grace + auto-stop ----
            if lane["payment_type"] == "prepaid":
                if lane["time_left_min"] > 0 and lane["status"] == "busy":
                    return  # still has time

                # First time we see zero: enter grace
                if lane["status"] != "time_expired":
                    lane["status"] = "time_expired"
                    lane["allow_current_frame"] = True
                    lane["expired_at"] = _t.time()
                    logger.info("Lane %d: TIME_EXPIRED (grace %ds)", lane_id, grace_sec)
                    if self.broadcast_callback:
                        await self.broadcast_callback("STATUS", {"lane_id": lane_id, "lane": lane})
                    return

                # We're in grace: check exit conditions
                if not auto_stop:
                    # Admin disabled auto-stop: keep playing, no further action
                    return

                expired_at = float(lane.get("expired_at", 0) or 0)
                elapsed = _t.time() - expired_at if expired_at > 0 else 0
                frame_done = self._is_frame_completed(lane)
                grace_elapsed = elapsed >= grace_sec

                if frame_done or grace_elapsed:
                    lane["status"] = "finished"
                    lane["allow_current_frame"] = False
                    reason = "frame complete" if frame_done else f"grace {grace_sec}s exceeded"
                    logger.info("Lane %d: FINISHED (%s)", lane_id, reason)
                    await self.stop_lane_power(lane_id)
                    if self.broadcast_callback:
                        await self.broadcast_callback("STATUS", {"lane_id": lane_id, "lane": lane})
                return

            # ---- POSTPAID: accumulate owed, alert if over threshold ----
            else:
                lane["owed_minutes"] = int(lane.get("owed_minutes", 0)) + 1
                if lane.get("is_paid"):
                    lane["is_paid"] = False  # owe = unpaid
                if max_owed > 0 and lane["owed_minutes"] >= max_owed:
                    if lane.get("_owed_alerted") != lane["owed_minutes"]:
                        lane["_owed_alerted"] = lane["owed_minutes"]
                        logger.warning("Lane %d: OWED %d min >= max %d (alert)",
                                       lane_id, lane["owed_minutes"], max_owed)
                        if self.broadcast_callback:
                            await self.broadcast_callback("ALERT", {
                                "lane_id": lane_id,
                                "type": "owed_exceeded",
                                "owed_minutes": lane["owed_minutes"],
                                "message": f"Лимит долга {max_owed} мин превышен",
                            })
                if self.broadcast_callback:
                    await self.broadcast_callback("STATUS", {"lane_id": lane_id, "lane": lane})
                return

        elif lane["mode"] == "game":
            if lane.get("game_count_left", 0) <= 0 and lane.get("game_count_played", 0) > 0:
                lane["status"] = "finished"
                await self.stop_lane_power(lane_id)
                if self.broadcast_callback:
                    await self.broadcast_callback("STATUS", {"lane_id": lane_id, "lane": lane})

    def _is_frame_completed(self, lane: Dict[str, Any]) -> bool:
        """Checks if the current player finished their turn/frame."""
        players = lane.get("players", [])
        if not players:
            return True
        
        curr_idx = lane.get("current_player_idx", 0)
        player = players[curr_idx]
        frames = player.get("frames", [])
        
        # If no frames yet or current frame is completed
        if not frames:
            return True
            
        # Check if the last frame in the list is completed
        last_frame = frames[-1]
        return last_frame.get("completed", False)

    async def stop_lane_power(self, lane_id: int):
        """Sends POWER_OFF command to the lane's FBox."""
        ip = self.registry_mgr.get_fbox_ip_for_lane(lane_id)
        if ip:
            self.udp_sender.power_off(ip)
            logger.info("Sent POWER_OFF to lane %d (%s)", lane_id, ip)
        else:
            logger.warning("POWER_OFF skipped: no FBox bound to lane %d", lane_id)

    async def extend_session(self, lane_id: int, add_minutes: int = 0, add_games: int = 0):
        """Extends the current session."""
        lane = self.state_mgr.lanes.get(lane_id)
        if not lane:
            return

        if add_minutes > 0:
            lane["time_left_min"] = int(lane.get("time_left_min", 0)) + add_minutes
            lane["allow_current_frame"] = False
            lane.pop("expired_at", None)
            lane.pop("_owed_alerted", None)
            # v6.0.8: reset per-lane timer so next decrement is 60s from NOW
            import time as _t
            lane["_last_time_tick"] = _t.time()
            if lane["status"] in ["time_expired", "finished"]:
                lane["status"] = "busy"
                await self.start_lane_power(lane_id)
                logger.info("Lane %d: REACTIVATED by +%d min", lane_id, add_minutes)
                
        if add_games > 0:
            lane["game_count_left"] += add_games
            if lane["status"] == "finished":
                lane["status"] = "busy"
                await self.start_lane_power(lane_id)

        if self.broadcast_callback:
            await self.broadcast_callback("STATUS", {"lane_id": lane_id, "lane": lane})

    async def start_lane_power(self, lane_id: int):
        """Sends POWER_ON command to the lane's FBox."""
        ip = self.registry_mgr.get_fbox_ip_for_lane(lane_id)
        if ip:
            self.udp_sender.power_on(ip)
            logger.info("Sent POWER_ON to lane %d (%s)", lane_id, ip)

    def rebalance_tariff(self, lane_id: int, new_tariff: Dict[str, Any]):
        """Recalculates remaining time/games based on new tariff price ratio."""
        lane = self.state_mgr.lanes.get(lane_id)
        if not lane:
            return
            
        old_price = lane["tariff"].get("price", 800)
        new_price = new_tariff.get("price", 800)
        
        if old_price > 0 and new_price > 0 and old_price != new_price:
            ratio = old_price / new_price
            if lane["mode"] == "time":
                lane["time_left_min"] = int(lane["time_left_min"] * ratio)
            elif lane["mode"] == "game":
                lane["game_count_left"] = int(lane["game_count_left"] * ratio)
                
        lane["tariff"] = new_tariff
        logger.info("Lane %d: Tariff changed to %s, rebalanced by ratio %.2f", 
                    lane_id, new_tariff.get("name"), (old_price/new_price if new_price else 1))
