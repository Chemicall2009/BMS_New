import unittest
from unittest.mock import AsyncMock, MagicMock
import asyncio
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from server.modules.udp_listener import handle_udp_packet
from server.modules.shot_controller import ShotController
from server.modules.protocol import EVT_PONG, FBoxEvent

class TestDiscovery(unittest.IsolatedAsyncioTestCase):
    async def test_pong_triggers_set_server(self):
        """PONG от свежей платы должен триггерить SET_SERVER на тот же IP (FBox32 v5.2.0 logic)."""
        
        # Setup mocks
        registry_mgr = MagicMock()
        pending = {}
        registry_mgr.pending_devices = pending
        registry_mgr.devices = {}
        
        def mock_handle_pong(ip):
            pending[ip] = {"ip": ip, "state": "pong_received"}
        registry_mgr.handle_pong.side_effect = mock_handle_pong
        
        udp_sender = MagicMock()
        state_mgr = MagicMock()
        state_mgr.lanes = {}
        
        # Initialize real ShotController with mocks
        config = {
            "discovery": {
                "auto_send_set_server": True,
                "server_ip": "192.168.2.20"
            }
        }
        
        shot_controller = ShotController(
            state_mgr=state_mgr,
            udp_sender=udp_sender,
            registry_mgr=registry_mgr,
            config=config
        )
        
        # Simulate receiving a PONG packet via the listener's entry point
        data = b"PONG"
        addr = ("192.168.2.99", 8888)
        loop = asyncio.get_running_loop()
        
        handle_udp_packet(
            data=data,
            addr=addr,
            registry_mgr=registry_mgr,
            shot_controller=shot_controller,
            loop=loop
        )
        
        # Wait for the async task spawned by handle_udp_packet to complete
        await asyncio.sleep(0.1)
        
        # 1. Verify handle_pong was called on registry
        registry_mgr.handle_pong.assert_called_with("192.168.2.99")
        
        # 2. Verify SET_SERVER was sent to the board
        udp_sender.send_command.assert_called_once_with(
            "192.168.2.99", 
            "SET_SERVER:192.168.2.20", 
            port=8890
        )
        
        # 3. Verify state update in registry_mgr
        self.assertEqual(pending["192.168.2.99"]["state"], "set_server_sent")

if __name__ == "__main__":
    unittest.main()
