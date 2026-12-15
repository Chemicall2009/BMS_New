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
        self.blacklist: Dict[str, float] = {}  # ip/mac -> until unix time
        self.desired_lanes: Dict[str, str] = {}  # ip -> laneN (на время переназначения)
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
                    self.dedupe_devices()
                    logger.info("Loaded registry with %d devices", len(self.devices))
            except Exception as e:
                logger.warning("Could not load registry.json from %s: %s", self.registry_path, e)

    def dedupe_devices(self) -> int:
        """Убрать дубли одного FBox (одинаковые IP или MAC), оставив актуальную запись."""
        removed = 0
        seen: Dict[str, str] = {}
        # сначала устройства, чья дорожка совпадает со static lanes.fbox_ip
        ordered = list((self.devices or {}).items())
        ordered.sort(key=lambda kv: (
            0 if isinstance(kv[1], dict) and self.static_lanes.get(str(self.lane_number(kv[1].get("lane_id"))), {}).get("fbox_ip") == kv[1].get("ip") else 1,
            0 if isinstance(kv[1], dict) and str(kv[1].get("lane_id")) not in ("lane1", "none", "unbound", "") else 1,
            -int(kv[1].get("last_seen", 0) or 0) if isinstance(kv[1], dict) else 0,
        ))
        for key, dev in ordered:
            if not isinstance(dev, dict):
                continue
            identity = str(dev.get("mac") or dev.get("ip") or "").lower()
            if not identity:
                continue
            if identity in seen:
                self.devices.pop(key, None)
                removed += 1
                logger.info("[Registry] duplicate %s removed (same %s as %s)", key, identity, seen[identity])
            else:
                seen[identity] = key
        if removed:
            self.save_registry()
        return removed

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

    def unblacklist(self, ip: str = '', mac: str = ''):
        bl = getattr(self, 'blacklist', None)
        if isinstance(bl, (list, set)):
            clean_mac = (mac or '').replace(':', '').upper()
            new_bl = [x for x in bl if (not ip or ip not in str(x)) and (not clean_mac or clean_mac not in str(x).replace(':', '').upper())]
            if isinstance(bl, set):
                bl.clear(); bl.update(new_bl)
            else:
                self.blacklist[:] = new_bl

    def update_device(self, device_key: str, **kwargs):
        self.unblacklist(str(kwargs.get('ip') or kwargs.get('ip_address') or ''), str(kwargs.get('mac') or ''))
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
                "version": "5.5.0",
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
        if self.blacklisted(source_ip, mac):
            logger.info("[Registry] HB from blacklisted device %s / %s ignored", source_ip, mac)
            return
        normalized_lane = _normalize_lane_id(lane_id_str)
        # После bind ждём HB с новым lane_id. Если старая прошивка ещё шлёт lane1,
        # не откатываем привязку обратно, пока не придёт подтверждение/новый HB.
        _desired = self.desired_lanes.get(source_ip)
        if not _desired:
            # После рестарта desired_lanes пуст. Если static lanes.json уже
            # указывает этот IP на laneN, не откатываем HB обратно на lane1.
            for _lnum, _linfo in (self.static_lanes or {}).items():
                if isinstance(_linfo, dict) and _linfo.get("fbox_ip") == source_ip:
                    _want = _normalize_lane_id(_lnum)
                    if _want != normalized_lane:
                        logger.info("[Registry] %s HB lane=%s, static=%s — keeping static", source_ip, normalized_lane, _want)
                        _desired = _want
                    break
        if _desired:
            if _normalize_lane_id(_desired) == normalized_lane:
                self.desired_lanes.pop(source_ip, None)
            else:
                logger.info("[Registry] %s HB lane=%s, desired=%s — keeping desired", source_ip, normalized_lane, _desired)
                normalized_lane = _normalize_lane_id(_desired)
        device_key = f"fbox_{normalized_lane}"
        now = time.time()

        # Один FBox = одна запись: если тот же IP/MAC пришёл с новым lane_id,
        # удаляем старый ключ (fbox_lane1), иначе остаются две привязки.
        mac_norm = _normalize_mac(mac)
        for _old_key, _old_dev in list((self.devices or {}).items()):
            if _old_key == device_key or not isinstance(_old_dev, dict):
                continue
            _same_ip = bool(source_ip) and _old_dev.get("ip") == source_ip
            _same_mac = bool(mac_norm) and _normalize_mac(_old_dev.get("mac") or "") == mac_norm
            if _same_ip or _same_mac:
                logger.info("[Registry] moving %s -> %s (IP=%s)", _old_key, device_key, source_ip)
                self.devices.pop(_old_key, None)
                self.clear_static_fbox_by_ip(_old_dev.get("ip"))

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

    def handle_pong(self, ip: str, meta: Optional[dict] = None):
        """Handle PONG from a device (shows in discovery list even if previously registered)."""
        if self.blacklisted(ip, None):
            logger.info("[Discovery] PONG from blacklisted %s ignored", ip)
            return
        meta = meta or {}
        existing = next((d for d in self.devices.values() if isinstance(d, dict) and d.get("ip") == ip), None)
        entry = self.pending_devices.get(ip) or {
            "ip": ip,
            "discovered_at": int(time.time()),
            "state": "pong_received",
            "error": None,
        }
        entry["ip"] = ip
        entry["discovered_at"] = int(time.time())
        if meta.get("mac"):
            entry["mac"] = meta["mac"]
        elif existing and existing.get("mac"):
            entry["mac"] = existing["mac"]
        if meta.get("ver"):
            entry["version"] = meta["ver"]
            if existing is not None:
                existing["version"] = meta["ver"]
        elif existing and (existing.get("version") or existing.get("ver")):
            entry["version"] = existing.get("version") or existing.get("ver")
        if meta.get("mac") and existing is not None:
            existing["mac"] = meta["mac"]
        if existing is not None:
            existing["last_seen"] = int(time.time())
            existing["status"] = "ok"
            self.save_registry()
        if existing and existing.get("lane_id"):
            entry["bound_lane"] = existing["lane_id"]
            entry["state"] = "already_bound"
        else:
            entry["state"] = "pong_received"
        self.pending_devices[ip] = entry
        logger.info("[Discovery] PONG from %s recorded (mac=%s ver=%s state=%s)",
                    ip, entry.get("mac"), entry.get("version"), entry.get("state"))

    def handle_server_set(self, ip: str):
        """Handle SERVER_SET ack from a device."""
        if ip in self.pending_devices:
            logger.info("[Discovery] SERVER_SET from %s — board rebooting, waiting for HB", ip)
            self.pending_devices[ip]["state"] = "server_set_acked"

    def mark_pending_error(self, ip: str, error_msg: str):
        if ip in self.pending_devices:
            self.pending_devices[ip]["state"] = "error"
            self.pending_devices[ip]["error"] = error_msg

    def lane_number(self, raw: Any) -> Optional[int]:
        """Извлечь номер дорожки из 4 / '4' / 'lane4' / 'LANE4'."""
        if raw is None:
            return None
        if isinstance(raw, (int, float)):
            return int(raw) if int(raw) > 0 else None
        m = re.search(r"(\d+)", str(raw))
        return int(m.group(1)) if m else None

    def resolve_device_key(self, identifier: Any) -> Optional[str]:
        """Найти device key по fbox_lane4 / lane4 / 4 / IP / MAC."""
        if identifier is None:
            return None
        ident = str(identifier).strip()
        if ident in self.devices:
            return ident
        norm = _normalize_lane_id(ident)
        for cand in (f"fbox_{norm}", f"fbox_{ident}"):
            if cand in self.devices:
                return cand
        low = ident.lower()
        for key, dev in (self.devices or {}).items():
            if not isinstance(dev, dict):
                continue
            if low in (str(dev.get("ip", "")).lower(), str(dev.get("mac", "")).lower()):
                return key
        return None

    def save_static_lanes(self) -> None:
        try:
            os.makedirs(os.path.dirname(os.path.abspath(self.lanes_path)), exist_ok=True)
            with open(self.lanes_path, "w", encoding="utf-8") as f:
                json.dump({"lanes": self.static_lanes}, f, indent=2, ensure_ascii=False)
        except Exception as e:
            logger.warning("save_static_lanes failed: %s", e)

    def set_static_lane_fbox(self, lane_num: int, ip: Optional[str]) -> None:
        key = str(int(lane_num))
        self.static_lanes.setdefault(key, {})
        self.static_lanes[key]["fbox_ip"] = ip
        self.save_static_lanes()

    def clear_static_fbox_by_ip(self, ip: Optional[str]) -> None:
        if not ip:
            return
        changed = False
        for info in self.static_lanes.values():
            if isinstance(info, dict) and info.get("fbox_ip") == ip:
                info["fbox_ip"] = None
                changed = True
        if changed:
            self.save_static_lanes()

    def remove_device_by_key(self, key: str) -> Optional[Dict[str, Any]]:
        dev = self.devices.pop(key, None) if isinstance(self.devices, dict) else None
        if dev:
            self.clear_static_fbox_by_ip(dev.get("ip"))
            self.save_registry()
        return dev

    def blacklisted(self, ip: Optional[str], mac: Optional[str]) -> bool:
        now = time.time()
        for raw in (ip, _normalize_mac(mac or "")):
            if not raw:
                continue
            until = self.blacklist.get(str(raw).lower(), 0)
            if until > now:
                return True
        return False

    def blacklist_device(self, ip: Optional[str], mac: Optional[str], seconds: int = 300) -> None:
        until = time.time() + seconds
        if ip:
            self.blacklist[str(ip).lower()] = until
        if mac:
            self.blacklist[_normalize_mac(mac).lower()] = until

    def handle_lane_set_ack(self, ip: str, lane_id: Any) -> None:
        """Фирма подтвердила SET_LANE — сразу обновляем запись, не ждём HB."""
        num = self.lane_number(lane_id)
        if not num:
            return
        target = f"lane{num}"
        self.desired_lanes.pop(ip, None)
        target_key = f"fbox_{target}"
        for key, dev in list((self.devices or {}).items()):
            if isinstance(dev, dict) and dev.get("ip") == ip:
                if key != target_key:
                    self.devices.pop(key, None)
                self.devices[target_key] = {**dev, "lane_id": target, "ip": ip}
                self.set_static_lane_fbox(num, ip)
                self.save_registry()
                logger.info("[LANE_SET] %s -> %s", ip, target)
                return

    def get_fbox_ip_for_lane(self, lane_id: int) -> Optional[str]:
        num = self.lane_number(lane_id)
        if not num:
            return None
        # Dynamic registry: key may be fbox_laneN, but also search by lane_id field
        key = f"fbox_lane{num}"
        if key in self.devices and self.devices[key].get("ip"):
            return self.devices[key]["ip"]
        for dev in (self.devices or {}).values():
            if isinstance(dev, dict) and self.lane_number(dev.get("lane_id")) == num and dev.get("ip"):
                return dev["ip"]
        # Fallback to static mapping
        lane_str = str(num)
        if lane_str in self.static_lanes:
            return self.static_lanes[lane_str].get("fbox_ip")
        return None
