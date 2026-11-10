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


def _safe_int(v, default=0):
    try:
        return int(v)
    except Exception:
        return default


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

    # ────────────────────────────────────────────────────────────
    # Heartbeat
    # ────────────────────────────────────────────────────────────
    if event.name == EVT_HB:
        lane_str = event.lane_id or "1"
        up = _safe_int(event.params.get("up", 0))
        r = event.params.get("r", "0000")
        ver = event.params.get("ver", "5.1.0")
        mac = event.params.get("mac", "")
        did = event.params.get("did", "")
        drops = _safe_int(event.params.get("drops", 0))
        inputs = {
            "BD1":  _safe_int(event.params.get("bd1", 0)),
            "BD2":  _safe_int(event.params.get("bd2", 0)),
            "FOL":  _safe_int(event.params.get("fol", 0)),
            "2ND":  _safe_int(event.params.get("2nd", event.params.get("2ND", 0))),
            "LAMP": _safe_int(event.params.get("lamp", 0)),
        }
        rssi = event.params.get("rssi")
        try:
            rssi = int(rssi) if rssi is not None else None
        except Exception:
            rssi = None

        logger.info(
            "[UDP←] HB from %s: lane=%s, mac=%s, did=%s, ver=%s, drops=%s",
            source_ip, lane_str, mac, did or "-", ver, drops,
        )
        try:
            try:
                registry_mgr.process_heartbeat(
                    lane_str, source_ip, up, r, ver,
                    mac=mac, inputs=inputs, rssi=rssi,
                    did=did, drops=drops,
                )
            except TypeError:
                # Старая сигнатура process_heartbeat (без did/drops)
                registry_mgr.process_heartbeat(
                    lane_str, source_ip, up, r, ver,
                    mac=mac, inputs=inputs, rssi=rssi,
                )
            # Синхронизация флага 2ND в lane state
            try:
                _ln = int(str(lane_str).replace("lane", ""))
                _lane = shot_controller.state_mgr.lanes.get(_ln)
                if _lane is not None:
                    import time as _t
                    _lane["pinsetter_2nd"] = bool(inputs.get("2ND"))
                    _lane["pinsetter_2nd_updated_at"] = _t.time()
            except Exception:
                pass
        except Exception as e:
            logger.error("Error processing Heartbeat from %s: %s", source_ip, e, exc_info=True)

        # BoWSys 5.5.0: broadcast INPUT_STATE_CHANGED to debug WS (FBox Monitor)
        try:
            _prev = getattr(registry_mgr, "_prev_inputs", {}) or {}
            _ln = str(lane_str)
            if _prev.get(_ln) != inputs:
                _prev[_ln] = dict(inputs)
                registry_mgr._prev_inputs = _prev
                _cb = getattr(registry_mgr, "_ws_broadcast", None)
                if _cb:
                    loop.create_task(_cb("INPUT_STATE_CHANGED", {
                        "lane": _ln, "inputs": inputs, "source": "HB",
                    }))
        except Exception as _eb:
            logger.debug("INPUT_STATE_CHANGED broadcast failed: %s", _eb)
        return

    # ────────────────────────────────────────────────────────────
    # Lane Set Ack
    # ────────────────────────────────────────────────────────────
    if event.name == EVT_LANE_SET:
        logger.info("[UDP] LANE_SET ack from %s for lane %s", source_ip, event.lane_id)
        return

    # ────────────────────────────────────────────────────────────
    # Determine lane_id for game events
    # ────────────────────────────────────────────────────────────
    lane_id = 1
    if event.lane_id:
        num = "".join([c for c in event.lane_id if c.isdigit()])
        if num:
            lane_id = int(num)

    loop.create_task(shot_controller.handle_event(event, lane_id))


class BoWSysUDPProtocol(asyncio.DatagramProtocol):
    def __init__(self, registry_mgr: RegistryManager, shot_controller: ShotController,
                 loop: asyncio.AbstractEventLoop):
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
                loop=self.loop,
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
    loop = asyncio.get_running_loop()
    transport, protocol = await loop.create_datagram_endpoint(
        lambda: BoWSysUDPProtocol(registry_mgr, shot_controller, loop),
        local_addr=(host, port),
    )
    return transport, protocol