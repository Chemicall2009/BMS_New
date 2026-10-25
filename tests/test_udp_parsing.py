import unittest
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from server.modules.protocol import (
    parse_udp_event,
    format_command,
    EVT_BD1_TRIP,
    EVT_BD2_TRIP,
    EVT_SHOT_NOW,
    EVT_HB,
    CMD_CYCLE,
    CMD_POWER_ON
)

class TestUDPProtocol(unittest.TestCase):
    def test_parse_bd1(self):
        evt = parse_udp_event("BD1_TRIP\r\n", source_ip="192.168.2.92")
        self.assertIsNotNone(evt)
        self.assertEqual(evt.name, EVT_BD1_TRIP)
        self.assertEqual(evt.source_ip, "192.168.2.92")

    def test_parse_bd2(self):
        raw = "BD2_TRIP:dt=32:spd=937:to=213"
        evt = parse_udp_event(raw, source_ip="192.168.2.92")
        self.assertIsNotNone(evt)
        self.assertEqual(evt.name, EVT_BD2_TRIP)
        self.assertEqual(evt.params.get("dt"), 32)
        self.assertEqual(evt.params.get("spd"), 937)
        self.assertEqual(evt.params.get("to"), 213)

    def test_parse_shot_now(self):
        raw = "SHOT_NOW:spd=850:to=235"
        evt = parse_udp_event(raw)
        self.assertIsNotNone(evt)
        self.assertEqual(evt.name, EVT_SHOT_NOW)
        self.assertEqual(evt.params.get("spd"), 850)
        self.assertEqual(evt.params.get("to"), 235)

    def test_parse_heartbeat(self):
        # Updated for v5.3.0 with mac
        raw = "HB:lane1:up=3600:r=0100:mac=AABBCCDDEEFF:ver=5.3.0\n"
        evt = parse_udp_event(raw, source_ip="192.168.2.91")
        self.assertIsNotNone(evt)
        self.assertEqual(evt.name, EVT_HB)
        self.assertEqual(evt.lane_id, "lane1")
        self.assertEqual(evt.params.get("up"), 3600)
        self.assertEqual(evt.params.get("r"), "0100")
        self.assertEqual(evt.params.get("ver"), "5.3.0")
        self.assertEqual(evt.params.get("mac"), "AABBCCDDEEFF")

    def test_format_commands(self):
        self.assertEqual(format_command("POWER_ON"), "POWER_ON")
        self.assertEqual(format_command("CYCLE", 800), "CYCLE:800")
        self.assertEqual(format_command("HALF_CYCLE"), "HALF_CYCLE")

if __name__ == "__main__":
    unittest.main()
