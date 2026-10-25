import unittest
import json
import sys
import os
import time

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from server.modules.protocol import parse_udp_event, EVT_HB
from server.modules.registry_manager import RegistryManager

class TestRegistryHeartbeat(unittest.TestCase):
    def setUp(self):
        self.tmp_reg_path = "runtime/test_registry.json"
        self.registry_mgr = RegistryManager(
            lanes_path="registry/lanes.json",
            registry_path=self.tmp_reg_path
        )

    def tearDown(self):
        if os.path.exists(self.tmp_reg_path):
            try:
                os.remove(self.tmp_reg_path)
            except Exception:
                pass

    def test_parse_and_process_hb(self):
        raw_hb = "HB:lane1:up=1200:r=0100:mac=AABBCCDDEEFF:ver=5.3.0\n"
        event = parse_udp_event(raw_hb, source_ip="192.168.2.91")
        self.assertEqual(event.name, EVT_HB)
        self.assertEqual(event.lane_id, "lane1")
        self.assertEqual(event.params["up"], 1200)
        self.assertEqual(event.params["r"], "0100")
        self.assertEqual(event.params["ver"], "5.3.0")
        self.assertEqual(event.params["mac"], "AABBCCDDEEFF")

        # Process into registry
        self.registry_mgr.process_heartbeat(
            lane_id_str=event.lane_id,
            source_ip=event.source_ip,
            uptime_s=event.params["up"],
            relays_str=event.params["r"],
            version=event.params["ver"],
            mac=event.params["mac"]
        )

        dev = self.registry_mgr.devices.get("fbox_lane1")
        self.assertIsNotNone(dev)
        self.assertEqual(dev["ip"], "192.168.2.91")
        self.assertEqual(dev["mac"], "AABBCCDDEEFF")
        self.assertEqual(dev["version"], "5.3.0")
        self.assertEqual(dev["uptime_s"], 1200)
        self.assertEqual(dev["status"], "ok")
        self.assertEqual(dev["relays"]["PWR"], 1)
        self.assertEqual(dev["relays"]["CYC"], 0)
        self.assertEqual(dev["relays"]["1_2"], 0)

    def test_hb_timeouts(self):
        # Register a device with old timestamp
        self.registry_mgr.devices["fbox_lane1"] = {
            "type": "fbox",
            "lane_id": "1",
            "ip": "192.168.2.91",
            "last_seen": time.time() - 120,
            "status": "ok"
        }
        self.registry_mgr.check_timeouts(timeout_sec=90)
        self.assertEqual(self.registry_mgr.devices["fbox_lane1"]["status"], "offline")

        # Device with 0 or default last_seen
        self.registry_mgr.devices["fbox_lane2"] = {
            "type": "fbox",
            "lane_id": "2",
            "ip": "192.168.2.92",
            "last_seen": 0,
            "status": "ok"
        }
        self.registry_mgr.check_timeouts(timeout_sec=90)
        self.assertEqual(self.registry_mgr.devices["fbox_lane2"]["status"], "unknown")

    def test_load_registry_filters_mock_data(self):
        # Create a file with mock data
        os.makedirs(os.path.dirname(self.tmp_reg_path), exist_ok=True)
        with open(self.tmp_reg_path, "w", encoding="utf-8") as f:
            json.dump({
                "updated": 0,
                "devices": {
                    "fbox_lane1": {
                        "type": "fbox",
                        "lane_id": "1",
                        "last_seen": 1700000000,
                        "status": "ok"
                    }
                }
            }, f)
        
        # Load it
        self.registry_mgr.load_registry()
        self.assertEqual(self.registry_mgr.devices["fbox_lane1"]["status"], "unknown")

    def test_update_device(self):
        self.registry_mgr.update_device("fbox_lane3", ip_address="192.168.2.93")
        dev = self.registry_mgr.devices.get("fbox_lane3")
        self.assertIsNotNone(dev)
        self.assertEqual(dev["ip"], "192.168.2.93")
        self.assertEqual(dev["lane_id"], "lane3")
        
        # Test with raw lane_id
        self.registry_mgr.update_device("4", ip_address="192.168.2.94", mac="aabbccddeeff")
        dev4 = self.registry_mgr.devices.get("fbox_lane4")
        self.assertIsNotNone(dev4)
        self.assertEqual(dev4["ip"], "192.168.2.94")
        self.assertEqual(dev4["mac"], "AABBCCDDEEFF")

if __name__ == "__main__":
    unittest.main()
