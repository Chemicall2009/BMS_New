"""BoWSys UDP Event Listener.
Asynchronously listens for FBox32 events on UDP port 8888.
"""
import asyncio
import logging
from typing import Optional, Callable, Dict, Any
from .protocol import UDP_EVENTS_PORT, parse_udp_event, EVT_HB, EVT_PONG, EVT_SERVER_SET, EVT_LANE_SET
from .registry_manager import RegistryManager
from .shot_controller import ShotController

logger = logging.getLogger("BoWSys.UDPListener")

def handle_udp_packet(
    data: bytes,
    addr: tuple,
    registry_mgr: RegistryManager,
    shot_controller: ShotController,
    loop: asyncio.AbstractEventLoop
):
    """Core logic for processing a UDP packet, decoupled for testing."""
    source_ip, source_port = addr
    try:
        text = data.decode("ascii", errors="replace")
    except Exception as e:
        logger.warning("Non-ASCII packet from %s:%d: %s", source_ip, source_port, e)
        return

    event = parse_udp_event(text, source_ip=source_ip)
    if not event:
        return

    logger.info("UDP RECV from %s:%d: %s", source_ip, source_port, event.raw)

    # Handle Heartbeat
    if event.name == EVT_HB:
        lane_str = event.lane_id or "1"
        up = event.params.get("up", 0)
        r = event.params.get("r", "0000")
        ver = event.params.get("ver", "5.1.0")
        mac = event.params.get("mac", "")
        logger.info("[UDP←] HB from %s: lane=%s, mac=%s, ver=%s", source_ip, lane_str, mac, ver)
        try:
            registry_mgr.process_heartbeat(lane_str, source_ip, up, r, ver, mac=mac)
        except Exception as e:
            logger.error("Error processing Heartbeat from %s: %s", source_ip, e, exc_info=True)
        return

    # Handle Lane Set Ack
    if event.name == EVT_LANE_SET:
        logger.info("[UDP] LANE_SET ack from %s for lane %s", source_ip, event.lane_id)
        return

    # Determine lane_id for game events
    lane_id = 1
    if event.lane_id:
        num = "".join([c for c in event.lane_id if c.isdigit()])
        if num:
            lane_id = int(num)

    # Process all events (including discovery) in asyncio task
    loop.create_task(shot_controller.handle_event(event, lane_id))

class BoWSysUDPProtocol(asyncio.DatagramProtocol):
    def __init__(self, registry_mgr: RegistryManager, shot_controller: ShotController, loop: asyncio.AbstractEventLoop):
        self.registry_mgr = registry_mgr
        self.shot_controller = shot_controller
        self.loop = loop
        self.transport: Optional[asyncio.DatagramTransport] = None

    def connection_made(self, transport: asyncio.DatagramTransport):
        self.transport = transport
        logger.info("UDP Listener active on port %d", UDP_EVENTS_PORT)

    def datagram_received(self, data: bytes, addr: tuple):
        try:
            raw_text = data.decode("ascii", errors="replace").strip()
            logger.info("[UDP← RAW] %s: %s", addr[0], raw_text)
        except Exception:
            pass
            
        try:
            handle_udp_packet(
                data=data,
                addr=addr,
                registry_mgr=self.registry_mgr,
                shot_controller=self.shot_controller,
                loop=self.loop
            )
        except Exception as e:
            logger.error("Unexpected error in datagram_received from %s: %s", addr[0], e, exc_info=True)

    def error_received(self, exc: Exception):
        logger.error("UDP Listener error: %s", exc)

async def start_udp_listener(
    registry_mgr: RegistryManager,
    shot_controller: ShotController,
    host: str = "0.0.0.0",
    port: int = UDP_EVENTS_PORT
):
    """Start UDP listener with SO_BROADCAST for discovery PING."""
    loop = asyncio.get_running_loop()
    
    # v7: socket with SO_BROADCAST (required for broadcast PING to .255)
    import socket as _socket
    _s = _socket.socket(_socket.AF_INET, _socket.SOCK_DGRAM)
    _s.setsockopt(_socket.SOL_SOCKET, _socket.SO_REUSEADDR, 1)
    _s.setsockopt(_socket.SOL_SOCKET, _socket.SO_BROADCAST, 1)
    _s.bind((host, port))
    _s.setblocking(False)
    
    transport, protocol = await loop.create_datagram_endpoint(
        lambda: BoWSysUDPProtocol(registry_mgr, shot_controller, loop),
        sock=_s
    )
    
    logger.info("UDP Listener bound to %s:%d (SO_BROADCAST enabled)", host, port)
    return transport, protocol

