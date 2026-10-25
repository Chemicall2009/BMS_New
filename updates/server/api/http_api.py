"""BoWSys REST HTTP API.
Provides endpoints for FrontDesk operations.
"""
import json
import logging
from typing import Dict, Any, Optional
from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
from ..modules.state_manager import StateManager
from ..modules.registry_manager import RegistryManager
from ..modules.udp_sender import UDPSender

logger = logging.getLogger("BoWSys.HTTP")

def handle_rest_request(
    method: str,
    path: str,
    body: Optional[Dict[str, Any]],
    state_mgr: StateManager,
    registry_mgr: RegistryManager,
    udp_sender: UDPSender
) -> tuple[int, Dict[str, Any]]:
    """Route REST API requests and return (status_code, json_dict)."""
    clean_path = path.split("?")[0].rstrip("/")

    # GET /api/lanes
    if method == "GET" and clean_path == "/api/lanes":
        return 200, {"lanes": list(state_mgr.lanes.values())}

    # GET /api/lanes/{lane_id}
    if method == "GET" and clean_path.startswith("/api/lanes/"):
        parts = clean_path.split("/")
        if len(parts) == 4 and parts[3].isdigit():
            lane_id = int(parts[3])
            lane = state_mgr.lanes.get(lane_id)
            if lane:
                return 200, {"lane": lane}
            return 404, {"error": f"Lane {lane_id} not found"}

    # POST /api/lanes/{lane_id}/start
    if method == "POST" and clean_path.startswith("/api/lanes/") and clean_path.endswith("/start"):
        parts = clean_path.split("/")
        if len(parts) == 5 and parts[3].isdigit():
            lane_id = int(parts[3])
            payload = body or {}
            players = payload.get("players", ["Игрок 1"])
            duration = payload.get("duration", 60)
            tariff = payload.get("tariff")
            payment_type = payload.get("payment_type", "prepaid")

            state_mgr.start_game(lane_id, players, duration, tariff, payment_type)
            fbox_ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
            if fbox_ip:
                udp_sender.power_on(fbox_ip)
            return 200, {"success": True, "lane": state_mgr.lanes[lane_id]}

    # POST /api/lanes/{lane_id}/stop
    if method == "POST" and clean_path.startswith("/api/lanes/") and clean_path.endswith("/stop"):
        parts = clean_path.split("/")
        if len(parts) == 5 and parts[3].isdigit():
            lane_id = int(parts[3])
            state_mgr.stop_game(lane_id)
            fbox_ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
            if fbox_ip:
                udp_sender.power_off(fbox_ip)
            return 200, {"success": True, "lane_id": lane_id}

    # POST /api/lanes/{lane_id}/manual_shot
    if method == "POST" and clean_path.startswith("/api/lanes/") and clean_path.endswith("/manual_shot"):
        parts = clean_path.split("/")
        if len(parts) == 5 and parts[3].isdigit():
            lane_id = int(parts[3])
            payload = body or {}
            pins_hit = int(payload.get("pins_hit", 10))
            is_foul = bool(payload.get("is_foul", False))

            state_mgr.record_roll(lane_id, pins_hit, is_foul=is_foul)
            fbox_ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
            if fbox_ip:
                if pins_hit == 10:
                    udp_sender.cycle(fbox_ip, 500)
                else:
                    udp_sender.half_cycle(fbox_ip, 1000)

            return 200, {"success": True, "lane": state_mgr.lanes.get(lane_id)}

    # GET /api/registry
    if method == "GET" and clean_path == "/api/registry":
        return 200, {
            "updated": registry_mgr.last_updated,
            "devices": registry_mgr.devices
        }

    return 404, {"error": "Not Found", "path": path}
