"""BoWSys Registry Manager.
Maintains registry of devices based on static lanes.json and dynamic heartbeats.
"""
import json
import os
import time
import logging
from typing import Dict, Any, Optional

import re

logger = logging.getLogger("BoWSys.Registry")

def _normalize_lane_id(raw) -> str:
    """Normalize lane_id to canonical 'lane<N>' format.
    '2' -> 'lane2', 'lane2' -> 'lane2', 'LANE2' -> 'lane2', ' 2 ' -> 'lane2'.
    """
    if raw is None:
        return ""
    s = str(raw).strip().lower()
    if not s:
        return ""
    # numeric -> prefix
    if s.isdigit():
        return f"lane{s}"
    # already 'laneN' — normalize case
    if re.match(r"^lane\d+$", s):
        return s
    return s

def _normalize_mac(raw) -> str:
    """Normalize MAC to AABBCC... format (Upper Hex12)."""
    if not raw:
        return ""
    s = str(raw).upper().replace(":", "").replace("-", "").strip()
    return s if len(s) == 12 else s

class RegistryManager:
    def __init__(self, lanes_path: str = "registry/lanes.json", registry_path: str = "registry/registry.json"):
        self.lanes_path = lanes_path
        self.registry_path = registry_path
        self.static_lanes: Dict[str, Any] = {}
        self.devices: Dict[str, Any] = {}
        self.pending_devices: Dict[str, Dict[str, Any]] = {}  # In-memory session tracking
        self.last_updated: float = time.time()
        self.load_static_lanes()
        self.load_registry()

    def apply_sensor_polarity(self, udp_sender, settings_mgr) -> int:
        """Применить полярность датчиков на все FBox (FW 6.5.0+).

        Возвращает количество устройств, куда успешно отправлено.
        """
        try:
            gs = settings_mgr.get().get("gameSettings", {}) or {}
            pol = gs.get("sensorPolarity") or {}
        except Exception:
            return 0
        if not isinstance(pol, dict) or not pol:
            return 0
        count = 0
        for key, dev in list(getattr(self, "devices", {}).items()):
            ip = dev.get("ip") if isinstance(dev, dict) else None
            if not ip:
                continue
            try:
                ok = udp_sender.set_polarity(
                    ip,
                    bd1=pol.get("bd1"), bd2=pol.get("bd2"),
                    fol=pol.get("fol"), nd2=pol.get("2nd"),
                )
                if ok:
                    count += 1
                    _log = getattr(self, "logger", None)
                    if _log is None:
                        import logging
                        _log = logging.getLogger("BoWSys.RegistryManager")
                    _log.info("[POLARITY] %s (%s): bd1=%s bd2=%s fol=%s 2nd=%s",
                              key, ip, pol.get("bd1"), pol.get("bd2"),
                              pol.get("fol"), pol.get("2nd"))
            except Exception as e:
                import logging
                logging.getLogger("BoWSys.RegistryManager").warning(
                    "[POLARITY] %s (%s) failed: %s", key, ip, e)
        return count

    def load_static_lanes(self):
        if os.path.exists(self.lanes_path):
            try:
                with open(self.lanes_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    self.static_lanes = data.get("lanes", {})
                    logger.info("Loaded static lanes mapping for %d lanes", len(self.static_lanes))
            except Exception as e:
                logger.error("Failed to load %s: %s", self.lanes_path, e)

    def load_registry(self):
        logger.info("Loading registry from %s", os.path.abspath(self.registry_path))
        if os.path.exists(self.registry_path):
            try:
                with open(self.registry_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    raw_devices = data.get("devices", {})
                    # Filter out mock data or extremely old data
                    now = time.time()
                    for k, v in raw_devices.items():
                        last_seen = v.get("last_seen", 0)
                        if last_seen == 1700000000 or last_seen < (now - 86400 * 30): # older than 30 days
                            v["status"] = "unknown"
                        
                        # Normalize existing records
                        if "lane_id" in v:
                            v["lane_id"] = _normalize_lane_id(v["lane_id"])
                        if "mac" in v:
                            v["mac"] = _normalize_mac(v["mac"])
                            
                        self.devices[k] = v
                    self.last_updated = data.get("updated", time.time())
                    logger.info("Loaded registry with %d devices", len(self.devices))
            except Exception as e:
                logger.warning("Could not load registry.json from %s: %s", self.registry_path, e)

    def save_registry(self):
        path = os.path.abspath(self.registry_path)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        try:
            with open(path, "w", encoding="utf-8") as f:
                json.dump({
                    "updated": int(time.time()),
                    "devices": self.devices
                }, f, indent=2, ensure_ascii=False)
            logger.debug("Saved registry to %s (%d devices)", path, len(self.devices))
        except Exception as e:
            logger.error("Failed to save registry.json to %s: %s", path, e)

    def update_device(self, device_key: str, **kwargs):
        """Manually update or create a device entry (e.g. for binding)."""
        normalized_key = device_key
        if not device_key.startswith("fbox_"):
             normalized_key = f"fbox_{_normalize_lane_id(device_key)}"
        
        if normalized_key not in self.devices:
            lane_id = normalized_key.replace("fbox_", "")
            self.devices[normalized_key] = {
                "type": "fbox",
                "lane_id": lane_id,
                "ip": "",
                "mac": "",
                "version": "5.1.0",
                "uptime_s": 0,
                "last_seen": 0,
                "status": "unknown",
                "relays": {"PWR": 0, "CYC": 0, "1_2": 0}
            }
        else:
            # Ensure existing record lane_id is normalized
            self.devices[normalized_key]["lane_id"] = _normalize_lane_id(self.devices[normalized_key]["lane_id"])
        
        # Map some common keys if needed
        if "ip_address" in kwargs:
            self.devices[normalized_key]["ip"] = kwargs["ip_address"]
        if "mac" in kwargs:
            self.devices[normalized_key]["mac"] = _normalize_mac(kwargs["mac"])
        if "macAddress" in kwargs:
            self.devices[normalized_key]["mac"] = _normalize_mac(kwargs["macAddress"])
        
        for k, v in kwargs.items():
            if k in self.devices[normalized_key]:
                if k == "mac":
                    self.devices[normalized_key][k] = _normalize_mac(v)
                else:
                    self.devices[normalized_key][k] = v
            elif k == "ip_address": # alias
                self.devices[normalized_key]["ip"] = v

        self.save_registry()

    def get_device(self, device_key: str) -> Optional[Dict[str, Any]]:
        """Get device entry from registry by key (e.g. 'fbox_lane1' or 'lane1' or '1')."""
        normalized_key = device_key
        if not device_key.startswith("fbox_"):
            normalized_key = f"fbox_{_normalize_lane_id(device_key)}"
        return self.devices.get(normalized_key)

    def process_heartbeat(self, lane_id_str: str, source_ip: str, uptime_s: int, relays_str: str, version: str, mac: str = "",
                          inputs: Optional[Dict[str, Any]] = None, rssi: Optional[int] = None):
        """Update device info from HB:<lane_id>:up=<sec>:r=<4bits>:ver=<fw>[:mac=<hex12>]."""
        logger.debug("Processing HB: lane=%s, ip=%s, mac=%s", lane_id_str, source_ip, mac)
        normalized_lane = _normalize_lane_id(lane_id_str)
        device_key = f"fbox_{normalized_lane}"
        now = time.time()

        # Parse relays: [spare][PWR][CYC][1/2]
        r_pwr = 1 if len(relays_str) > 1 and relays_str[1] == '1' else 0
        r_cyc = 1 if len(relays_str) > 2 and relays_str[2] == '1' else 0
        r_half = 1 if len(relays_str) > 3 and relays_str[3] == '1' else 0

        self.devices[device_key] = {
            "type": "fbox",
            "lane_id": normalized_lane,
            "ip": source_ip,
            "mac": _normalize_mac(mac),
            "version": version or "5.1.0",
            "uptime_s": uptime_s,
            "last_seen": int(now),
            "status": "ok",
            "relays": {
                "PWR": r_pwr,
                "CYC": r_cyc,
                "1_2": r_half
            },
            "inputs": inputs or {},
            "rssi": rssi
        }

        
        # If this device was in pending (discovery), it's now registered
        if source_ip in self.pending_devices:
            logger.info("[Discovery] HB from %s — board registered to lane %s", source_ip, normalized_lane)
            del self.pending_devices[source_ip]
            
        self.save_registry()

    def check_timeouts(self, timeout_sec: int = 90):
        """Mark devices offline if last_seen > 90 seconds, and cleanup pending devices."""
        now = time.time()
        changed = False
        for dev in self.devices.values():
            last_seen = dev.get("last_seen", 0)
            if last_seen <= 0 or last_seen == 1700000000:
                if dev.get("status") != "unknown":
                    dev["status"] = "unknown"
                    changed = True
            elif now - last_seen > timeout_sec:
                if dev.get("status") != "offline":
                    dev["status"] = "offline"
                    changed = True
        
        # Cleanup pending devices
        to_delete = []
        for ip, info in self.pending_devices.items():
            discovered_at = info["discovered_at"]
            state = info["state"]
            
            # If we sent SET_SERVER and no HB after 60s -> error
            if state == "set_server_sent" and now - discovered_at > 60:
                info["state"] = "error"
                info["error"] = "no HB after SET_SERVER (60s timeout)"
                logger.warning("[Discovery] Timeout: %s no HB after 60s", ip)
            
            # Remove from pending if error persists for 5 min
            if state == "error" and now - discovered_at > 300:
                to_delete.append(ip)
                
        for ip in to_delete:
            del self.pending_devices[ip]

        if changed:
            self.save_registry()

    def handle_pong(self, ip: str):
        """Handle PONG from a device (potentially new/unconfigured)."""
        # Check if already in registry
        in_registry = any(d.get("ip") == ip for d in self.devices.values())
        if in_registry:
            return # Already registered

        if ip not in self.pending_devices:
            logger.info("[Discovery] PONG from %s — new board detected", ip)
            self.pending_devices[ip] = {
                "ip": ip,
                "discovered_at": int(time.time()),
                "state": "pong_received",
                "error": None
            }

    def handle_server_set(self, ip: str):
        """Handle SERVER_SET ack from a device."""
        if ip in self.pending_devices:
            logger.info("[Discovery] SERVER_SET from %s — board rebooting, waiting for HB", ip)
            self.pending_devices[ip]["state"] = "server_set_acked"

    def mark_pending_error(self, ip: str, error_msg: str):
        if ip in self.pending_devices:
            self.pending_devices[ip]["state"] = "error"
            self.pending_devices[ip]["error"] = error_msg

    def get_fbox_ip_for_lane(self, lane_id: int) -> Optional[str]:
        # First check dynamic registry
        key = f"fbox_lane{lane_id}"
        if key in self.devices and self.devices[key].get("ip"):
            return self.devices[key]["ip"]
        # Fallback to static mapping
        lane_str = str(lane_id)
        if lane_str in self.static_lanes:
            return self.static_lanes[lane_str].get("fbox_ip")
        return None
