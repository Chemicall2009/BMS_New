import unittest
from unittest.mock import MagicMock, patch
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from server.modules.udp_sender import UDPSender

class TestUDPSender(unittest.TestCase):
    def test_send_command(self):
        mock_transport = MagicMock()
        sender = UDPSender(port=8890, transport=mock_transport)
        
        # Test generic send_command
        sender.send_command("192.168.2.11", "POWER_ON")
        mock_transport.sendto.assert_called_with(b"POWER_ON", ("192.168.2.11", 8890))
        
        # Test long command warning (doesn't crash)
        long_cmd = "A" * 70
        sender.send_command("192.168.2.11", long_cmd)
        mock_transport.sendto.assert_called_with(long_cmd.encode("ascii"), ("192.168.2.11", 8890))

    def test_specialized_commands(self):
        mock_transport = MagicMock()
        sender = UDPSender(port=8890, transport=mock_transport)
        
        sender.power_on("192.168.2.91")
        mock_transport.sendto.assert_called_with(b"POWER_ON", ("192.168.2.91", 8890))
        
        sender.cycle("192.168.2.91", 500)
        # format_command should be used, check result
        # protocol.json says format is CYCLE[:<ms>]
        args, _ = mock_transport.sendto.call_args
        self.assertEqual(args[0], b"CYCLE:500")

    def test_no_transport(self):
        sender = UDPSender(port=8890)
        # Should return False and not crash
        result = sender.send_command("192.168.2.11", "POWER_ON")
        self.assertFalse(result)

if __name__ == "__main__":
    unittest.main()
