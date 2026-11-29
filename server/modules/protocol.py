"""BoWSys Protocol Constants & Event Parser.
Source of truth: docs/protocol.json
"""
import re
from dataclasses import dataclass, field
from typing import Optional, Dict, Any

# Ports
UDP_EVENTS_PORT = 8888
UDP_COMMANDS_PORT = 8890
WS_DEBUG_PORT = 81
HTTP_CONFIG_PORT = 80

# Geometry & Timing Constants
BD1_TO_BD2_CM = 30.0
BD2_TO_PINDECK_CM = 260.0  # SYNC_FW: == DIST_BD2_PINS_CM в config.h
POST_IMPACT_MS = 2600

# Event Names
EVT_BD1_TRIP = "BD1_TRIP"
EVT_BD2_TRIP = "BD2_TRIP"
EVT_SHOT_NOW = "SHOT_NOW"
EVT_FOL_DETECTED = "FOL_DETECTED"
EVT_2ND_PULSE = "2ND_PULSE"
EVT_SENSOR_FAULT = "SENSOR_FAULT"
EVT_SENSOR_OK = "SENSOR_OK"
EVT_GUARD_SAFETY = "GUARD_SAFETY_FIRED"
EVT_PWR_ON = "PWR_ON"
EVT_PWR_OFF = "PWR_OFF"
EVT_PWR_TIMEOUT = "PWR_TIMEOUT"
EVT_CYC_PULSE = "CYC_PULSE"
EVT_HALF_CYCLE_PULSE = "HALF_CYCLE_PULSE"
EVT_SHOT_ACKED = "SHOT_ACKED"
EVT_BD2_TIMEOUT = "BD2_TIMEOUT"
EVT_SHOT_TIMEOUT = "SHOT_TIMEOUT"
EVT_PONG = "PONG"
EVT_SERVER_SET = "SERVER_SET"
EVT_HB = "HB"
EVT_LANE_SET = "LANE_SET"

# Command Names
CMD_POWER_ON = "POWER_ON"
CMD_POWER_OFF = "POWER_OFF"
CMD_CYCLE = "CYCLE"
CMD_HALF_CYCLE = "HALF_CYCLE"
CMD_SHOT_ACK = "SHOT_ACK"
CMD_PING = "PING"
CMD_SET_SERVER = "SET_SERVER"
CMD_SET_LANE = "SET_LANE"

@dataclass
class FBoxEvent:
    name: str
    raw: str
    params: Dict[str, Any] = field(default_factory=dict)
    lane_id: Optional[str] = None
    source_ip: Optional[str] = None

def parse_udp_event(data: str, source_ip: Optional[str] = None) -> Optional[FBoxEvent]:
    """Parse ASCII packet: <NAME>[:key=val]...
    Special case for Heartbeat: HB:<lane_id>:up=<sec>:r=<4bits>:ver=<fw>[:mac=<hex12>]
    """
    clean_data = data.strip("\r\n").strip()
    if not clean_data:
        return None

    parts = [p.strip() for p in clean_data.split(":")]
    if not parts:
        return None
        
    # Extract name using regex to be robust against junk
    import re
    name_match = re.search(r"([A-Z0-9_]+)", parts[0].upper())
    if not name_match:
        return None
    name = name_match.group(1)
    
    # Import logging here to avoid circular dependencies
    import logging
    _p_logger = logging.getLogger("BoWSys.Protocol")
    _p_logger.debug("Parsing UDP packet: raw_name=%s, extracted_name=%s, parts=%d", parts[0], name, len(parts))
    
    params: Dict[str, Any] = {}
    lane_id = None

    if name == "HB":
        if len(parts) > 1:
            lane_id = parts[1]
        for part in parts[2:]:
            if "=" in part:
                k, v = part.split("=", 1)
                k = k.lower().strip()
                v = v.strip()
                if k == "up":
                    params["up"] = int(v) if v.isdigit() else 0
                elif k == "r":
                    params["r"] = v
                elif k == "ver":
                    params["ver"] = v
                elif k == "mac":
                    params["mac"] = v
                else:
                    params[k] = v
        return FBoxEvent(name=name, raw=clean_data, params=params, lane_id=lane_id, source_ip=source_ip)

    for part in parts[1:]:
        if "=" in part:
            k, v = part.split("=", 1)
            k = k.lower().strip()
            v = v.strip()
            if v.isdigit():
                params[k] = int(v)
            elif v.replace(".", "", 1).isdigit():
                params[k] = float(v)
            else:
                params[k] = v
        elif part.lower().startswith("lane") or name == "LANE_SET":  # LANE_SET_ROUTING_V1
            lane_id = part

    return FBoxEvent(name=name, raw=clean_data, params=params, lane_id=lane_id, source_ip=source_ip)

def format_command(command: str, duration_ms: Optional[int] = None) -> str:
    """Format command packet: <COMMAND>[:<ms>]"""
    cmd = command.upper().strip()
    if duration_ms is not None and duration_ms > 0:
        return f"{cmd}:{duration_ms}"
    return cmd
