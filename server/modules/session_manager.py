"""BoWSys Session Manager.
Handles lane transfers and roster splitting.
"""
import logging
import asyncio
import copy
from typing import Dict, Any, List, Optional
from .state_manager import StateManager
from .game_rules import BowlingScorer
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
        fields = ["mode", "tone", "players", "current_player_idx", "current_frame", "ball_in_frame",
                  "standing_pins", "time_left_min", "duration_min", "game_count_left", "game_count_played",
                  "owed_minutes", "tariff", "payment_type", "is_paid", "started_at", "order_id", "order_history"]
        
        for field in fields:
            to_lane[field] = copy.deepcopy(from_lane[field])
        
        to_lane["status"] = "busy"
        
        # 3. Power off old lane
        from_ip = self.registry_mgr.get_fbox_ip_for_lane(from_id)
        if from_ip:
            self.udp_sender.power_off(from_ip)

        # 4. Reset old lane & persist
        self.state_mgr.init_lane(from_id)
        self.state_mgr._persist()

        if self.broadcast_callback:
            await self.broadcast_callback("LANE_TRANSFERRED", {"from": from_id, "to": to_id})
            await self.broadcast_callback("STATUS", {"lane_id": from_id, "lane": from_lane})
            await self.broadcast_callback("STATUS", {"lane_id": to_id, "lane": to_lane})

        logger.info("Transferred lane %d -> %d", from_id, to_id)
        return True

    async def split_roster(self, from_id: int, to_id: int, player_indices: List[int]) -> bool:
        """ROSTER_SPLIT_V2: перенос выбранных игроков на свободную ИЛИ занятую дорожку."""
        from_lane = self.state_mgr.lanes.get(from_id)
        to_lane = self.state_mgr.lanes.get(to_id)

        if not from_lane or from_lane.get("status") not in ("busy", "paused") or from_id == to_id:
            logger.warning("Split failed: source lane %s not busy/paused or same lane", from_id)
            return False
        if not to_lane or to_lane.get("status") not in ("free", "busy", "paused"):
            logger.warning("Split failed: target lane %s invalid status", to_id)
            return False

        all_players = from_lane.get("players") or []
        idx_set = {int(i) for i in player_indices if 0 <= int(i) < len(all_players)}
        if not idx_set:
            return False

        # Все игроки + свободная цель → полный перенос сессии
        if len(idx_set) == len(all_players) and to_lane.get("status") == "free":
            if hasattr(self, "transfer_lane"):
                return await self.transfer_lane(from_id, to_id)

        moved = [copy.deepcopy(pl) for i, pl in enumerate(all_players) if i in idx_set]
        remaining = [pl for i, pl in enumerate(all_players) if i not in idx_set]

        if not remaining:
            logger.warning("Split failed: cannot empty source lane onto busy target")
            return False

        cur_idx = int(from_lane.get("current_player_idx", 0) or 0)
        cur_obj = all_players[cur_idx] if 0 <= cur_idx < len(all_players) else None
        active_moved = cur_idx in idx_set

        from_lane["players"] = remaining
        if active_moved:
            next_orig = [i for i in range(len(all_players)) if i not in idx_set and i > cur_idx]
            if next_orig:
                from_lane["current_player_idx"] = remaining.index(all_players[next_orig[0]])
            else:
                from_lane["current_player_idx"] = 0
                from_lane["current_frame"] = min(10, int(from_lane.get("current_frame", 1) or 1) + 1)
            from_lane["ball_in_frame"] = 1
            from_lane["standing_pins"] = list(range(1, 11))
        elif cur_obj is not None and cur_obj in remaining:
            from_lane["current_player_idx"] = remaining.index(cur_obj)
        else:
            from_lane["current_player_idx"] = 0

        if to_lane.get("status") == "free":
            to_ip = self.registry_mgr.get_fbox_ip_for_lane(to_id)
            if to_ip:
                try:
                    self.udp_sender.power_on(to_ip)
                    await asyncio.sleep(0.35)
                except Exception as e:
                    logger.warning("Split: power_on failed: %s", e)
            for f in ("mode", "tone", "time_left_min", "duration_min", "game_count_left",
                      "game_count_played", "tariff", "payment_type", "is_paid", "started_at"):
                if f in from_lane:
                    to_lane[f] = copy.deepcopy(from_lane[f])
            to_lane["status"] = "busy"
            to_lane["players"] = moved
            to_lane["current_player_idx"] = 0
            to_lane["current_frame"] = int(from_lane.get("current_frame", 1) or 1)
            to_lane["ball_in_frame"] = 1
            to_lane["standing_pins"] = list(range(1, 11))
        else:
            # Занятая цель: добавляем в очередь, выравниваем фреймы
            target_frame = max(1, int(to_lane.get("current_frame", 1) or 1))
            for mp in moved:
                rolls = mp.get("rolls") or []
                need = (target_frame - 1) * 2
                if len(rolls) < need:
                    mp["rolls"] = rolls + [0, 0] * ((need - len(rolls) + 1) // 2)
                    mp["rolls"] = mp["rolls"][:need]
                    try:
                        BowlingScorer.recalculate_player(mp, max_frames=10)
                    except Exception:
                        pass
            to_lane.setdefault("players", []).extend(moved)

        try:
            self.state_mgr._persist()
        except Exception:
            pass

        cb = getattr(self, "broadcast_callback", None)
        if cb:
            try:
                await cb("STATUS", {"lane_id": from_id, "lane": from_lane})
                await cb("STATUS", {"lane_id": to_id, "lane": to_lane})
            except Exception as e:
                logger.debug("Split broadcast failed: %s", e)

        logger.info("Split: moved %d player(s) lane %d -> %d", len(moved), from_id, to_id)
        return True

