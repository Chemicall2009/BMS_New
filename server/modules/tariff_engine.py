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
    def __init__(self, state_mgr: StateManager, udp_sender: UDPSender, registry_mgr: RegistryManager, broadcast_callback=None):
        self.state_mgr = state_mgr
        self.udp_sender = udp_sender
        self.registry_mgr = registry_mgr
        self.broadcast_callback = broadcast_callback

    async def check_lane_limits(self, lane_id: int):
        """Called periodically to check if lane time/games have expired."""
        lane = self.state_mgr.lanes.get(lane_id)
        if not lane or lane["status"] not in ["busy", "time_expired", "finished"]:
            return

        if lane["status"] == "finished":
            await self.stop_lane_power(lane_id)
            if self.broadcast_callback:
                await self.broadcast_callback("STATUS", {"lane_id": lane_id, "lane": lane})
            return

        if lane["mode"] == "time":
            if lane.get("time_left_min", 0) <= 0 or lane.get("status") == "time_expired":
                if lane.get("payment_type", "prepaid") == "prepaid":
                    # Сначала проверяем: фрейм завершён? → сразу POWER_OFF
                    if self._is_frame_completed(lane):
                        await self.stop_lane_power(lane_id)
                        lane["status"] = "finished"
                        lane["allow_current_frame"] = False
                        logger.info("Lane %d: Time expired + frame complete → FBox POWER_OFF", lane_id)
                        if self.broadcast_callback:
                            await self.broadcast_callback("STATUS", {"lane_id": lane_id, "lane": lane})
                    elif not lane.get("allow_current_frame"):
                        lane["allow_current_frame"] = True
                        lane["status"] = "time_expired"
                        lane["time_expired_message"] = "Время игры окончено. Для продления игры обратитесь к администратору"
                        logger.info("Lane %d: Time expired, allowing current frame (FBox hw sleep armed)", lane_id)
                        if self.broadcast_callback:
                            await self.broadcast_callback("STATUS", {"lane_id": lane_id, "lane": lane})
                else:
                    lane["owed_minutes"] += 1
        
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

    async def extend_session(self, lane_id: int, add_minutes: int = 0, add_games: int = 0):
        """Extends the current session."""
        lane = self.state_mgr.lanes.get(lane_id)
        if not lane:
            return
            
        if add_minutes > 0:
            lane["time_left_min"] += add_minutes
            lane.pop("time_expired_message", None)
            lane.pop("expired_at", None)
            if lane["status"] in ["time_expired", "finished"]:
                lane["status"] = "busy"
                lane["allow_current_frame"] = False
                await self.start_lane_power(lane_id)
                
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
