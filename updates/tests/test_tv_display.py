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

class TestTVDisplay(unittest.TestCase):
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

    def test_tv_whoami_endpoint(self):
        res = self.client.get("/api/tv/whoami")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("lane_id", data)
        self.assertIn("ip", data)

    def test_display_lane_endpoint(self):
        # Start game on lane 1
        self.client.post("/api/lanes/1/start", json={"players": ["Игрок 1", "Игрок 2"]})

        res = self.client.get("/api/display/lane/1")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["lane_id"], 1)
        self.assertEqual(data["status"], "busy")
        self.assertIn("game", data)
        self.assertIn("players", data)
        self.assertIn("pins", data)
        self.assertIn("theme", data)
        self.assertEqual(len(data["players"]), 2)

    def test_display_theme_endpoints(self):
        # Get theme
        res_get = self.client.get("/api/display/lane/1/theme")
        self.assertEqual(res_get.status_code, 200)
        self.assertIn("theme", res_get.json())

        # Set theme
        res_post = self.client.post("/api/display/lane/1/theme", json={"theme": "retro"})
        self.assertEqual(res_post.status_code, 200)
        self.assertTrue(res_post.json()["success"])
        self.assertEqual(res_post.json()["theme"], "retro")

        # Verify updated theme
        res_get_2 = self.client.get("/api/display/lane/1/theme")
        self.assertEqual(res_get_2.json()["theme"], "retro")

    def test_tv_static_files(self):
        # Check index.html
        res_html = self.client.get("/tv/index.html")
        self.assertEqual(res_html.status_code, 200)
        self.assertIn("BoWSys TV Display", res_html.text)

        # Check tv.css
        res_css = self.client.get("/tv/tv.css")
        self.assertEqual(res_css.status_code, 200)

        # Check tv.js
        res_js = self.client.get("/tv/tv.js")
        self.assertEqual(res_js.status_code, 200)

if __name__ == "__main__":
    unittest.main()
