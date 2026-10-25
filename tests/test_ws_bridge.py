import unittest
import sys
import os
import json
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from server.modules.state_manager import StateManager
from server.modules.registry_manager import RegistryManager
from server.modules.udp_sender import UDPSender
from server.modules.tariff_engine import TariffEngine
from server.modules.session_manager import SessionManager
from server.api.ws_api import WebSocketHub
from server.api.fastapi_app import create_app

class TestWebSocketBridge(unittest.TestCase):
    def setUp(self):
        self.state_mgr = StateManager(lane_count=4)
        self.registry_mgr = RegistryManager(
            lanes_path="registry/lanes.json",
            registry_path="registry/registry.json"
        )
        self.udp_sender = UDPSender()
        self.ws_hub = WebSocketHub()
        self.tariff_engine = TariffEngine(self.state_mgr, self.udp_sender, self.registry_mgr)
        self.session_mgr = SessionManager(self.state_mgr, self.udp_sender, self.registry_mgr)
        self.app = create_app(self.state_mgr, self.registry_mgr, self.udp_sender, self.ws_hub, self.tariff_engine, self.session_mgr)
        self.client = TestClient(self.app)

    def test_ws_connection_and_broadcast(self):
        with self.client.websocket_connect("/ws") as websocket:
            # 1. First message is INIT_STATE
            data = websocket.receive_text()
            msg = json.loads(data)
            self.assertEqual(msg["type"], "INIT_STATE")
            self.assertIn("lanes", msg["data"])

            # 2. Trigger a manual shot through REST, which broadcasts GAME_UPDATE
            self.state_mgr.start_game(1, ["ТестИгрок"], duration_min=60)
            res = self.client.post("/api/lanes/1/manual_shot", json={"pins_hit": 10, "is_foul": False})
            self.assertEqual(res.status_code, 200)

            # 3. Read broadcast from WebSocket
            broadcast_data = websocket.receive_text()
            broadcast_msg = json.loads(broadcast_data)
            self.assertEqual(broadcast_msg["type"], "GAME_UPDATE")
            self.assertEqual(broadcast_msg["data"]["lane_id"], 1)
            self.assertEqual(broadcast_msg["data"]["lane"]["players"][0]["total_score"], 10)

if __name__ == "__main__":
    unittest.main()
