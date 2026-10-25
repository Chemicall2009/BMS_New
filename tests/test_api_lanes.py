import unittest
import sys
import os
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from server.modules.state_manager import StateManager
from server.modules.registry_manager import RegistryManager
from server.modules.udp_sender import UDPSender
from server.modules.tariff_engine import TariffEngine
from server.modules.session_manager import SessionManager
from server.api.ws_api import WebSocketHub
from server.api.fastapi_app import create_app

class TestAPILanes(unittest.TestCase):
    def setUp(self):
        # Create temporary files for isolation
        import tempfile
        self.lanes_file = tempfile.NamedTemporaryFile(delete=False, suffix=".json")
        self.reg_file = tempfile.NamedTemporaryFile(delete=False, suffix=".json")
        self.lanes_file.write(b'{"lanes": {}}')
        self.lanes_file.close()
        self.reg_file.write(b'{"devices": {}}')
        self.reg_file.close()

        self.state_mgr = StateManager(lane_count=4)
        self.registry_mgr = RegistryManager(
            lanes_path=self.lanes_file.name,
            registry_path=self.reg_file.name
        )
        self.udp_sender = UDPSender()
        self.ws_hub = WebSocketHub()
        self.tariff_engine = TariffEngine(self.state_mgr, self.udp_sender, self.registry_mgr)
        self.session_mgr = SessionManager(self.state_mgr, self.udp_sender, self.registry_mgr)
        self.app = create_app(self.state_mgr, self.registry_mgr, self.udp_sender, self.ws_hub, self.tariff_engine, self.session_mgr)
        self.client = TestClient(self.app)

    def tearDown(self):
        import os
        os.remove(self.lanes_file.name)
        os.remove(self.reg_file.name)

    def test_get_all_lanes(self):
        response = self.client.get("/api/lanes")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("lanes", data)
        self.assertEqual(len(data["lanes"]), 4)

    def test_get_single_lane(self):
        response = self.client.get("/api/lanes/1")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("lane", data)
        self.assertEqual(data["lane"]["id"], 1)

    def test_start_and_stop_game(self):
        # Start game on lane 2
        start_payload = {
            "players": ["Алексей", "Дмитрий"],
            "duration": 60,
            "payment_type": "prepaid"
        }
        res_start = self.client.post("/api/lanes/2/start", json=start_payload)
        self.assertEqual(res_start.status_code, 200)
        start_data = res_start.json()
        self.assertTrue(start_data["success"])
        self.assertEqual(start_data["lane"]["status"], "busy")
        self.assertEqual(len(start_data["lane"]["players"]), 2)

        # Stop game on lane 2
        res_stop = self.client.post("/api/lanes/2/stop")
        self.assertEqual(res_stop.status_code, 200)
        stop_data = res_stop.json()
        self.assertTrue(stop_data["success"])

        # Check lane is now free
        res_check = self.client.get("/api/lanes/2")
        self.assertEqual(res_check.json()["lane"]["status"], "free")

    def test_manual_shot(self):
        # Start game
        self.client.post("/api/lanes/1/start", json={"players": ["Тестер"]})
        
        # Post manual shot: 7 pins
        res_shot = self.client.post("/api/lanes/1/manual_shot", json={"pins_hit": 7, "is_foul": False})
        self.assertEqual(res_shot.status_code, 200)
        data = res_shot.json()
        self.assertTrue(data["success"])
        self.assertEqual(data["lane"]["players"][0]["total_score"], 7)

if __name__ == "__main__":
    unittest.main()
