"""BoWSys WebSocket Hub.
Broadcasts game updates, shot events, and registry changes to FrontDesk and Display clients.
Compatible with FastAPI WebSocket and standard WebSocket implementations.
"""
import asyncio
import json
import logging
from typing import Set, Dict, Any, Optional

logger = logging.getLogger("BoWSys.WS")

class WebSocketHub:
    def __init__(self):
        self.subscribers: Dict[Any, Dict[str, Any]] = {}

    def register(self, client, lane_id: Optional[Any] = None, role: str = "front"):
        self.subscribers[client] = {
            "lane_id": int(lane_id) if lane_id is not None and str(lane_id).isdigit() else lane_id,
            "role": role
        }
        logger.info("WS client connected. Total subscribers: %d", len(self.subscribers))

    def subscribe(self, client, lane_id: Optional[Any] = None, role: str = "front"):
        parsed_lane = int(lane_id) if lane_id is not None and str(lane_id).isdigit() else lane_id
        if client in self.subscribers:
            self.subscribers[client]["lane_id"] = parsed_lane
            self.subscribers[client]["role"] = role
        else:
            self.register(client, lane_id=parsed_lane, role=role)
        logger.info("WS client subscribed: lane_id=%s, role=%s", parsed_lane, role)

    def unregister(self, client):
        self.subscribers.pop(client, None)
        logger.info("WS client disconnected. Total subscribers: %d", len(self.subscribers))

    async def broadcast_to_lane(self, lane_id: int, event_type: str, data: Dict[str, Any]):
        """Broadcast payload to clients subscribed to specific lane_id or global frontdesk role."""
        payload = json.dumps({
            "type": event_type,
            "data": data
        }, ensure_ascii=False)

        dead_clients = []
        for client, info in list(self.subscribers.items()):
            sub_lane = info.get("lane_id")
            role = info.get("role", "front")

            # Deliver if subscriber is on this lane, or role is global front, or sub_lane is None
            if sub_lane is None or sub_lane == lane_id or role == "front":
                try:
                    if hasattr(client, "send_text"):
                        await client.send_text(payload)
                    elif hasattr(client, "send"):
                        await client.send(payload)
                    elif hasattr(client, "write_message"):
                        client.write_message(payload)
                except Exception as e:
                    logger.debug("Failed to send to client: %s", e)
                    dead_clients.append(client)

        for dead in dead_clients:
            self.unregister(dead)

    async def broadcast(self, event_type: str, data: Dict[str, Any]):
        """Broadcast payload to all connected FrontDesk / Display clients."""
        payload = json.dumps({
            "type": event_type,
            "data": data
        }, ensure_ascii=False)

        dead_clients = []
        for client in list(self.subscribers.keys()):
            try:
                if hasattr(client, "send_text"):
                    await client.send_text(payload)
                elif hasattr(client, "send"):
                    await client.send(payload)
                elif hasattr(client, "write_message"):
                    client.write_message(payload)
            except Exception as e:
                logger.debug("Failed to send to client: %s", e)
                dead_clients.append(client)

        for dead in dead_clients:
            self.unregister(dead)
