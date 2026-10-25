"""BoWSys UDP Command Sender.
Sends commands to FBox32 on port 8890.
"""
import logging
from typing import Optional, Any
from .protocol import (
    UDP_COMMANDS_PORT,
    format_command,
    CMD_POWER_ON,
    CMD_POWER_OFF,
    CMD_CYCLE,
    CMD_HALF_CYCLE,
    CMD_SHOT_ACK,
    CMD_PING
)

logger = logging.getLogger("BoWSys.UDPSender")

class UDPSender:
    def __init__(self, port: int = UDP_COMMANDS_PORT, transport: Optional[Any] = None):
        self.port = port
        self.transport = transport
        self._sock = transport  # Compatibility alias for older tests mocking _sock

    def set_transport(self, transport: Any):
        """Set or update the transport used for sending."""
        self.transport = transport
        self._sock = transport

    def send_raw(self, ip: str, command_str: str, port: Optional[int] = None) -> bool:
        target_port = port or self.port
        if not ip:
            logger.warning("Cannot send UDP command '%s': IP address is empty", command_str)
            return False
        try:
            payload = command_str.encode("ascii")
            if len(payload) > 64:
                logger.warning("UDP command too long (%d bytes), may be truncated by hardware", len(payload))
            
            if self.transport:
                self.transport.sendto(payload, (ip, target_port))
                logger.info("[UDP→] %s → %s:%d", command_str, ip, target_port)
                return True
            else:
                logger.error("No transport available to send UDP command")
                return False
        except Exception as e:
            logger.error("Error sending UDP command to %s:%d: %s", ip, target_port, e)
            return False

    def send_command(self, ip: str, command: str, port: Optional[int] = None) -> bool:
        """Generic command sender as requested for discovery and manual commands."""
        return self.send_raw(ip, command, port=port)

    def power_on(self, ip: str) -> bool:
        return self.send_raw(ip, CMD_POWER_ON)

    def power_off(self, ip: str) -> bool:
        return self.send_raw(ip, CMD_POWER_OFF)

    def cycle(self, ip: str, duration_ms: Optional[int] = None) -> bool:
        cmd = format_command(CMD_CYCLE, duration_ms)
        return self.send_raw(ip, cmd)

    def half_cycle(self, ip: str, duration_ms: Optional[int] = None) -> bool:
        cmd = format_command(CMD_HALF_CYCLE, duration_ms)
        return self.send_raw(ip, cmd)

    def shot_ack(self, ip: str) -> bool:
        return self.send_raw(ip, CMD_SHOT_ACK)

    def ping(self, ip: str) -> bool:
        return self.send_raw(ip, CMD_PING)

    def close(self):
        """No longer closes any socket since we use a shared transport."""
        pass
