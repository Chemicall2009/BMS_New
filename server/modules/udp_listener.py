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
            # Синхронизация флага 2ND в lane state (только когда питание PWR включено!)
            try:
                _pwr_on = len(str(r)) >= 1 and str(r)[0] == "1"
                _ln = int(str(lane_str).replace("lane", ""))
                _lane = shot_controller.state_mgr.lanes.get(_ln)
                if _lane is not None and _pwr_on:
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
    # PINS response (ответ на GET_PINS — актуальное состояние входов)
    # ────────────────────────────────────────────────────────────
    if event.name == "PINS":  # PINS_EVENT_SYNC_V1
        import time as _t
        inputs_pins = {
            "BD1":  _safe_int(event.params.get("bd1", 0)),
            "BD2":  _safe_int(event.params.get("bd2", 0)),
            "FOL":  _safe_int(event.params.get("fol", 0)),
            "2ND":  _safe_int(event.params.get("2nd", event.params.get("2ND", 0))),
            "LAMP": _safe_int(event.params.get("lamp", 0)),
        }
        dev_key = registry_mgr.resolve_device_key(source_ip)
        lid_num = None
        if dev_key and dev_key in registry_mgr.devices:
            dev = registry_mgr.devices[dev_key]
            dev["inputs"] = inputs_pins
            dev["last_seen"] = int(_t.time())
            lid_num = registry_mgr.lane_number(dev.get("lane_id"))
        if lid_num is None:
            for lnum_str, linfo in (registry_mgr.static_lanes or {}).items():
                if isinstance(linfo, dict) and linfo.get("fbox_ip") == source_ip:
                    lid_num = registry_mgr.lane_number(lnum_str)
                    break
        if lid_num is not None:
            _lane = shot_controller.state_mgr.lanes.get(lid_num)
            if isinstance(_lane, dict):
                _lane["pinsetter_2nd"] = bool(inputs_pins.get("2ND"))
                _lane["pinsetter_2nd_updated_at"] = _t.time()
                _lane["_pins_last_ack_at"] = _t.time()
        logger.info("[UDP←] PINS from %s (lane=%s): 2ND=%s inputs=%s",
                    source_ip, lid_num, inputs_pins.get("2ND"), inputs_pins)
        return

    # ────────────────────────────────────────────────────────────
    # Lane Set Ack
    # ────────────────────────────────────────────────────────────
    if event.name == EVT_LANE_SET:
        logger.info("[UDP] LANE_SET ack from %s for lane %s", source_ip, event.lane_id)
        try:
            registry_mgr.handle_lane_set_ack(source_ip, event.lane_id)
        except Exception as _e:
            logger.debug("LANE_SET ack update failed: %s", _e)
        return

    # ────────────────────────────────────────────────────────────
    # Discovery events (PONG / SERVER_SET / FBOX_HELLO) не имеют lane_id
    # ────────────────────────────────────────────────────────────
    if event.name in ("PONG", "SERVER_SET", "FBOX_HELLO"):  # DISCOVERY_BYPASS_LANE_CHECK_V1
        if event.name == "FBOX_HELLO":
            registry_mgr.handle_pong(source_ip)
        loop.create_task(shot_controller.handle_event(event, 0))
        return

    # ────────────────────────────────────────────────────────────
    # Determine lane_id for game events (IP_LANE_ROUTING_V1)
    # ────────────────────────────────────────────────────────────
    lane_id: Optional[int] = None

    # 1. Если lane_id явно пришёл в пакете
    if event.lane_id:
        lane_id = registry_mgr.lane_number(event.lane_id)

    # 2. Иначе определяем дорожку по source_ip в RegistryManager
    if lane_id is None:
        dev_key = registry_mgr.resolve_device_key(source_ip)
        if dev_key:
            dev = registry_mgr.devices.get(dev_key) or {}
            lane_id = registry_mgr.lane_number(dev.get("lane_id"))
        if lane_id is None:
            for lnum_str, linfo in (registry_mgr.static_lanes or {}).items():
                if isinstance(linfo, dict) and linfo.get("fbox_ip") == source_ip:
                    lane_id = registry_mgr.lane_number(lnum_str)
                    break

    # 3. Непривязанный FBox (unbound) не должен управлять 1-й дорожкой
    if lane_id is None:
        logger.warning(
            "Ignoring '%s' from unbound/unknown IP %s (no lane assigned)",
            event.name, source_ip
        )
        return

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
        allow_broadcast=True,
    )
    return transport, protocol