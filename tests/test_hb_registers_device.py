import unittest
from unittest.mock import MagicMock
import sys
import os
import time

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from server.modules.registry_manager import RegistryManager

class TestHBRegistration(unittest.TestCase):
    def setUp(self):
        self.registry_mgr = RegistryManager(lanes_path="registry/lanes.json", registry_path="/tmp/registry.json")
        self.registry_mgr.devices = {}

    def test_hb_registers_device(self):
        # HB from a new device (192.168.2.99) for lane 1
        self.registry_mgr.process_heartbeat("lane1", "192.168.2.99", 100, "0000", "5.3.0", mac="AABBCCDDEEFF")
        
        # Verify device is in registry
        self.assertIn("fbox_lane1", self.registry_mgr.devices)
        dev = self.registry_mgr.devices["fbox_lane1"]
        self.assertEqual(dev["status"], "ok")
        self.assertEqual(dev["ip"], "192.168.2.99")
        self.assertEqual(dev["mac"], "AABBCCDDEEFF")
        self.assertEqual(dev["version"], "5.3.0")

if __name__ == "__main__":
    unittest.main()
