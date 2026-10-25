import unittest
import sys
import os
import time
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from server.modules.state_manager import StateManager
from server.modules.registry_manager import RegistryManager
from server.modules.udp_sender import UDPSender
from server.modules.tariff_engine import TariffEngine
from server.modules.session_manager import SessionManager
from server.modules.shot_controller import ShotController
from server.api.ws_api import WebSocketHub
from server.api.fastapi_app import create_app

class TestTVBannersAndMessages(unittest.TestCase):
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
        self.shot_controller = ShotController(
            state_mgr=self.state_mgr,
            udp_sender=self.udp_sender,
            registry_mgr=self.registry_mgr,
            broadcast_callback=self.ws_hub.broadcast
        )
        self.app = create_app(
            self.state_mgr, self.registry_mgr, self.udp_sender, 
            self.ws_hub, self.tariff_engine, self.session_mgr
        )
        self.client = TestClient(self.app)

    def test_event_banner_strike(self):
        self.state_mgr.start_game(1, ["Игрок 1"])
        lane = self.state_mgr.lanes[1]
        lane["ball_in_frame"] = 1
        lane["standing_pins"] = []

        result_type = self.shot_controller._classify_result(10, [], 1, False, lane["players"][0]["frames"])
        self.assertEqual(result_type, "STRIKE")

        lane["event_banner"] = {
            "type": result_type,
            "triggered_at": time.time(),
            "payload": {"pins_knocked": 10, "standing": []}
        }

        res = self.client.get("/api/display/lane/1")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIsNotNone(data["event_banner"])
        self.assertEqual(data["event_banner"]["type"], "STRIKE")

    def test_event_banner_spare(self):
        self.state_mgr.start_game(1, ["Игрок 1"])
        lane = self.state_mgr.lanes[1]
        lane["ball_in_frame"] = 2
        lane["standing_pins"] = []

        result_type = self.shot_controller._classify_result(10, [], 2, False, lane["players"][0]["frames"])
        self.assertEqual(result_type, "SPARE")

    def test_event_banner_expires(self):
        self.state_mgr.start_game(1, ["Игрок 1"])
        lane = self.state_mgr.lanes[1]
        lane["event_banner"] = {
            "type": "STRIKE",
            "triggered_at": time.time() - 10, # 10 seconds ago (> 5s)
            "payload": {"pins_knocked": 10, "standing": []}
        }

        res = self.client.get("/api/display/lane/1")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIsNone(data["event_banner"])

    def test_message_create_broadcast(self):
        res = self.client.post("/api/messages", json={
            "text": "Тестовое объявление",
            "lanes": ["1"],
            "severity": "info",
            "ttl_minutes": 30
        })
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data["success"])
        msg_id = data["message"]["id"]

        # List messages
        res_list = self.client.get("/api/messages")
        self.assertEqual(res_list.status_code, 200)
        msgs = res_list.json()["messages"]
        self.assertTrue(any(m["id"] == msg_id for m in msgs))

        # Delete message
        res_del = self.client.delete(f"/api/messages/{msg_id}")
        self.assertEqual(res_del.status_code, 200)

    def test_message_lanes_filter(self):
        self.client.post("/api/messages", json={
            "text": "Только для первой дорожки",
            "lanes": ["1"],
            "severity": "warning",
            "ttl_minutes": 30
        })
        self.state_mgr.start_game(1, ["П1"])
        self.state_mgr.start_game(2, ["П2"])

        res1 = self.client.get("/api/display/lane/1")
        res2 = self.client.get("/api/display/lane/2")

        self.assertTrue(any(m["text"] == "Только для первой дорожки" for m in res1.json()["messages"]))
        self.assertFalse(any(m["text"] == "Только для первой дорожки" for m in res2.json()["messages"]))

if __name__ == "__main__":
    unittest.main()
