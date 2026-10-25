import unittest
import sys
import os
from unittest.mock import MagicMock, AsyncMock

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from server.modules.protocol import FBoxEvent, EVT_BD1_TRIP, EVT_PWR_TIMEOUT
from server.modules.state_manager import StateManager
from server.modules.udp_sender import UDPSender
from server.modules.registry_manager import RegistryManager
from server.modules.shot_controller import ShotController

class TestPWRWakeup(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.tmp_reg_path = "runtime/test_pwr_registry.json"
        self.state_mgr = StateManager()
        self.udp_sender = MagicMock(spec=UDPSender)
        self.registry_mgr = RegistryManager(
            lanes_path="registry/lanes.json",
            registry_path=self.tmp_reg_path
        )
        self.camera_client = MagicMock()
        self.shot_controller = ShotController(
            state_mgr=self.state_mgr,
            udp_sender=self.udp_sender,
            registry_mgr=self.registry_mgr,
            camera_client=self.camera_client
        )
        # Configure lane 1 in static registry or dynamic registry
        self.registry_mgr.update_device("fbox_lane1", ip_address="192.168.2.91")

    def tearDown(self):
        if os.path.exists(self.tmp_reg_path):
            try:
                os.remove(self.tmp_reg_path)
            except Exception:
                pass

    async def test_bd1_on_busy_lane_with_pwr_off_sends_power_on(self):
        # Lane is busy
        lane = self.state_mgr.lanes[1]
        lane["status"] = "busy"

        # Device PWR relay is off (0)
        self.registry_mgr.devices["fbox_lane1"]["relays"] = {"PWR": 0, "CYC": 0, "1_2": 0}

        event = FBoxEvent(name=EVT_BD1_TRIP, raw="BD1_TRIP", lane_id="1", params={}, source_ip="192.168.2.91")
        await self.shot_controller.handle_event(event, lane_id=1)

        # power_on should be called
        self.udp_sender.power_on.assert_called_once_with("192.168.2.91")

    async def test_pwr_timeout_on_busy_lane_re_enables_pwr(self):
        lane = self.state_mgr.lanes[1]
        lane["status"] = "busy"

        event = FBoxEvent(name=EVT_PWR_TIMEOUT, raw="PWR_TIMEOUT", lane_id="1", params={}, source_ip="192.168.2.91")
        await self.shot_controller.handle_event(event, lane_id=1)

        self.udp_sender.power_on.assert_called_once_with("192.168.2.91")

    async def test_pwr_timeout_on_idle_lane_does_nothing(self):
        lane = self.state_mgr.lanes[1]
        lane["status"] = "free"

        event = FBoxEvent(name=EVT_PWR_TIMEOUT, raw="PWR_TIMEOUT", lane_id="1", params={}, source_ip="192.168.2.91")
        await self.shot_controller.handle_event(event, lane_id=1)

        self.udp_sender.power_on.assert_not_called()
        self.udp_sender.power_off.assert_called_once_with("192.168.2.91")

if __name__ == "__main__":
    unittest.main()
