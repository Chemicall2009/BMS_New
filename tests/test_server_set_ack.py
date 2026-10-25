import unittest
import asyncio
from unittest.mock import MagicMock
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from server.modules.shot_controller import ShotController
from server.modules.protocol import FBoxEvent, EVT_SERVER_SET

class TestServerSetAck(unittest.IsolatedAsyncioTestCase):
    async def test_server_set_ack(self):
        state_mgr = MagicMock()
        registry_mgr = MagicMock()
        registry_mgr.pending_devices = {"192.168.2.99": {"state": "set_server_sent"}}
        udp_sender = MagicMock()
        
        controller = ShotController(
            state_mgr=state_mgr,
            registry_mgr=registry_mgr,
            udp_sender=udp_sender
        )
        
        # Simulate SERVER_SET event
        event = FBoxEvent(name=EVT_SERVER_SET, raw="SERVER_SET", source_ip="192.168.2.99")
        
        await controller.handle_event(event, lane_id=1)
        
        # Verify handle_server_set was called
        registry_mgr.handle_server_set.assert_called_with("192.168.2.99")

if __name__ == "__main__":
    unittest.main()
