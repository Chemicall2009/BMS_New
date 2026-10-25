"""BoWSys Session Manager.
Handles lane transfers and roster splitting.
"""
import logging
import asyncio
import copy
from typing import Dict, Any, List, Optional
from .state_manager import StateManager
from .udp_sender import UDPSender
from .registry_manager import RegistryManager

logger = logging.getLogger("BoWSys.SessionManager")

class SessionManager:
    def __init__(self, state_mgr: StateManager, udp_sender: UDPSender, registry_mgr: RegistryManager, broadcast_callback=None):
        self.state_mgr = state_mgr
        self.udp_sender = udp_sender
        self.registry_mgr = registry_mgr
        self.broadcast_callback = broadcast_callback

    async def transfer_lane(self, from_id: int, to_id: int) -> bool:
        """Transfers session from one lane to another."""
        from_lane = self.state_mgr.lanes.get(from_id)
        to_lane = self.state_mgr.lanes.get(to_id)

        if not from_lane or from_lane["status"] != "busy":
            logger.warning("Transfer failed: source lane %d not busy", from_id)
            return False
        
        if not to_lane or to_lane["status"] != "free":
            logger.warning("Transfer failed: destination lane %d not free", to_id)
            return False

        # 1. Power on new lane
        to_ip = self.registry_mgr.get_fbox_ip_for_lane(to_id)
        if to_ip:
            self.udp_sender.power_on(to_ip)
            # Wait for PWR_ON (simulated or real event would be better but we follow protocol)
            # In real system we'd wait for the HB to show power on.
            # For now we proceed with a small delay.
            await asyncio.sleep(0.5)

        # 2. Transfer state
        # Fields to copy
        fields = ["mode", "players", "current_player_idx", "current_frame", "ball_in_frame", 
                  "time_left_min", "duration_min", "game_count_left", "game_count_played", 
                  "owed_minutes", "tariff", "payment_type", "is_paid"]
        
        for field in fields:
            to_lane[field] = copy.deepcopy(from_lane[field])
        
        to_lane["status"] = "busy"
        
        # 3. Power off old lane
        from_ip = self.registry_mgr.get_fbox_ip_for_lane(from_id)
        if from_ip:
            self.udp_sender.power_off(from_ip)

        # 4. Reset old lane
        self.state_mgr.init_lane(from_id)

        if self.broadcast_callback:
            await self.broadcast_callback("LANE_TRANSFERRED", {"from": from_id, "to": to_id})
            await self.broadcast_callback("STATUS", {"lane_id": from_id, "lane": from_lane})
            await self.broadcast_callback("STATUS", {"lane_id": to_id, "lane": to_lane})

        logger.info("Transferred lane %d -> %d", from_id, to_id)
        return True

    async def split_roster(self, from_id: int, to_id: int, player_indices: List[int]) -> bool:
        """Splits players from one lane to another."""
        from_lane = self.state_mgr.lanes.get(from_id)
        to_lane = self.state_mgr.lanes.get(to_id)

        if not from_lane or from_lane["status"] != "busy":
            return False
        if not to_lane or to_lane["status"] != "free":
            return False

        # 1. Power on new lane
        to_ip = self.registry_mgr.get_fbox_ip_for_lane(to_id)
        if to_ip:
            self.udp_sender.power_on(to_ip)
            await asyncio.sleep(0.5)

        # 2. Setup destination lane state (copy session info)
        fields = ["mode", "time_left_min", "duration_min", "game_count_left", "game_count_played", 
                  "tariff", "payment_type", "is_paid"]
        for field in fields:
            to_lane[field] = copy.deepcopy(from_lane[field])
        
        # 3. Move players
        all_players = from_lane["players"]
        to_players = []
        remaining_players = []
        
        for i, p in enumerate(all_players):
            if i in player_indices:
                to_players.append(p)
            else:
                remaining_players.append(p)
        
        if not to_players or not remaining_players:
            logger.warning("Split failed: cannot leave a lane empty")
            return False

        from_lane["players"] = remaining_players
        to_lane["players"] = to_players
        
        # 4. Fix current player indices
        from_lane["current_player_idx"] = 0
        to_lane["current_player_idx"] = 0
        from_lane["current_frame"] = remaining_players[0].get("frames", [{}])[-1].get("frame", 1) if remaining_players[0].get("frames") else 1
        to_lane["current_frame"] = to_players[0].get("frames", [{}])[-1].get("frame", 1) if to_players[0].get("frames") else 1
        
        to_lane["status"] = "busy"

        if self.broadcast_callback:
            await self.broadcast_callback("ROSTER_SPLIT", {"from": from_id, "to": to_id})
            await self.broadcast_callback("STATUS", {"lane_id": from_id, "lane": from_lane})
            await self.broadcast_callback("STATUS", {"lane_id": to_id, "lane": to_lane})

        logger.info("Split roster: lane %d -> lane %d (moved %d players)", from_id, to_id, len(to_players))
        return True
