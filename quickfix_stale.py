#!/usr/bin/env python3
"""quickfix_stale.py — fix F-Box1 firing on wrong lanes.

3 patches:
  1. registry_manager.process_heartbeat: evict stale same-IP entries
  2. registry_manager.get_fbox_ip_for_lane: heartbeat timeout check
  3. udp_listener: resolve lane by source_ip, no default lane=1

Usage:
  python3 quickfix_stale.py            # dry-run
  python3 quickfix_stale.py --apply
"""
import re, shutil, subprocess, sys, time
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "quickfix_stale_backups"
BDIR.mkdir(parents=True, exist_ok=True)

def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)
def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b
def py_ok(p):
    r = subprocess.run([sys.executable, "-m", "py_compile", str(p)], capture_output=True, text=True)
    return r.returncode == 0, r.stderr

# ══════════════════════════════════════════════════════════════════════════
# Patch 1: evict stale same-IP entries
# ══════════════════════════════════════════════════════════════════════════
def patch_evict(dry):
    h("PATCH 1: evict stale same-IP on HB")
    p = ROOT / "server/modules/registry_manager.py"
    c = p.read_text()
    if "v7: evict stale" in c:
        print("  · already patched"); return True
    anchor = "self.devices[device_key] = {"
    idx = c.find(anchor)
    if idx < 0:
        print("  ✗ anchor not found"); return False
    evict = '''        # v7: evict stale entries with same IP (F-Box reuse)
        for _k, _v in list(self.devices.items()):
            if _k != device_key and _v.get("ip") == source_ip:
                try:
                    logger.info("[Registry] evicting stale %s (same ip=%s)", _k, source_ip)
                    del self.devices[_k]
                except Exception:
                    pass
'''
    c = c[:idx] + evict + c[idx:]
    if dry:
        print("  → dry-run: will insert 8 lines before 'self.devices[device_key] = {'")
        return True
    b = backup(p); p.write_text(c)
    ok, err = py_ok(p)
    if not ok:
        shutil.copy2(b, p)
        print(f"  ✗ syntax error: {err[:200]}"); return False
    print(f"  ✓ patched (backup: {b.name})")
    return True

# ══════════════════════════════════════════════════════════════════════════
# Patch 2: get_fbox_ip_for_lane respects heartbeat timeout
# ══════════════════════════════════════════════════════════════════════════
def patch_timeout(dry):
    h("PATCH 2: get_fbox_ip_for_lane with HB timeout")
    p = ROOT / "server/modules/registry_manager.py"
    c = p.read_text()
    if "heartbeat timeout check" in c:
        print("  · already patched"); return True
    m = re.search(
        r'(    def get_fbox_ip_for_lane\(self,\s*lane_id[^)]*\)\s*:\s*\n(?:[ \t]+[^\n]*\n)+)',
        c
    )
    if not m:
        print("  ✗ method not found"); return False
    new_method = '''    def get_fbox_ip_for_lane(self, lane_id):
        """v7: return IP only if HB fresh (<timeout). Stale F-Box = None."""
        key = str(lane_id)
        if not key.startswith("fbox_"):
            key = f"fbox_{_normalize_lane_id(lane_id)}"
        dev = self.devices.get(key)
        if not dev: return None
        ip = dev.get("ip")
        if not ip: return None
        # heartbeat timeout check
        try:
            import time as _t, yaml as _y
            timeout = 90
            try:
                with open("server/config.yaml") as _f:
                    cfg = _y.safe_load(_f) or {}
                timeout = int(cfg.get("registry", {}).get("heartbeat_timeout_s", 90))
            except Exception: pass
            age = int(_t.time()) - int(dev.get("last_seen", 0))
            if age > timeout: return None
        except Exception: pass
        return ip
'''
    c = c[:m.start()] + new_method + c[m.end():]
    if dry:
        print("  → dry-run: will replace get_fbox_ip_for_lane (adds ~14 lines)")
        return True
    b = backup(p); p.write_text(c)
    ok, err = py_ok(p)
    if not ok:
        shutil.copy2(b, p)
        print(f"  ✗ syntax error: {err[:200]}"); return False
    print(f"  ✓ patched (backup: {b.name})")
    return True

# ══════════════════════════════════════════════════════════════════════════
# Patch 3: udp_listener resolve lane by source_ip, no default=1
# ══════════════════════════════════════════════════════════════════════════
def patch_listener(dry):
    h("PATCH 3: udp_listener resolve lane by source_ip")
    p = ROOT / "server/modules/udp_listener.py"
    c = p.read_text()
    if "get_lane_by_ip" in c:
        print("  · already patched"); return True
    old = '''    # Determine lane_id for game events
    lane_id = 1
    if event.lane_id:
        num = "".join([c for c in event.lane_id if c.isdigit()])
        if num:
            lane_id = int(num)
'''
    new = '''    # v7: resolve lane_id — never default to 1 (would fire wrong F-Box)
    lane_id = None
    if event.lane_id:
        num = "".join([ch for ch in event.lane_id if ch.isdigit()])
        if num: lane_id = int(num)
    if lane_id is None:
        try:
            lane_id = registry_mgr.get_lane_by_ip(source_ip)
        except Exception:
            lane_id = None
        if lane_id is None:
            logger.warning("[UDP←] %s from %s: unknown lane — ignored", event.name, source_ip)
            return
'''
    if old not in c:
        print("  ✗ anchor not found"); return False
    c = c.replace(old, new, 1)
    if dry:
        print("  → dry-run: will replace default-lane=1 block")
        return True
    b = backup(p); p.write_text(c)
    ok, err = py_ok(p)
    if not ok:
        shutil.copy2(b, p)
        print(f"  ✗ syntax error: {err[:200]}"); return False
    print(f"  ✓ patched (backup: {b.name})")
    return True

# ══════════════════════════════════════════════════════════════════════════
# Add get_lane_by_ip if missing
# ══════════════════════════════════════════════════════════════════════════
def ensure_get_lane_by_ip(dry):
    h("PATCH 4: ensure get_lane_by_ip() exists")
    p = ROOT / "server/modules/registry_manager.py"
    c = p.read_text()
    if "def get_lane_by_ip" in c:
        print("  · already present"); return True
    idx = c.find("    def get_fbox_ip_for_lane")
    if idx < 0:
        print("  ✗ anchor not found"); return False
    nxt = c.find("\n    def ", idx + 10)
    if nxt < 0: nxt = len(c)
    method = '''

    def get_lane_by_ip(self, ip: str):
        """v7: resolve lane_id from source IP."""
        for dev in self.devices.values():
            if dev.get("ip") == ip:
                try:
                    lane = int(dev.get("lane_id", 0))
                    if lane > 0: return lane
                except (ValueError, TypeError):
                    pass
        return None
'''
    c = c[:nxt] + method + c[nxt:]
    if dry:
        print("  → dry-run: will add get_lane_by_ip() method")
        return True
    b = backup(p); p.write_text(c)
    ok, err = py_ok(p)
    if not ok:
        shutil.copy2(b, p)
        print(f"  ✗ syntax error: {err[:200]}"); return False
    print(f"  ✓ added (backup: {b.name})")
    return True

# ══════════════════════════════════════════════════════════════════════════
def main():
    dry = "--apply" not in sys.argv
    h(f"QUICK-FIX STALE  ({'DRY-RUN' if dry else 'APPLY'})")

    results = []
    results.append(("evict stale", patch_evict(dry)))
    results.append(("hb timeout", patch_timeout(dry)))
    results.append(("get_lane_by_ip", ensure_get_lane_by_ip(dry)))
    results.append(("udp_listener", patch_listener(dry)))

    print()
    for name, ok in results:
        print(f"  {'✓' if ok else '✗'} {name}")

    if dry:
        print("\n→ Для применения: python3 quickfix_stale.py --apply")
        return 0

    if not all(r[1] for r in results):
        print("\n✗ some patches failed — no restart")
        return 1

    h("RESTART + VERIFY")
    print("→ sudo systemctl restart bowsys.service")
    r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"],
                       capture_output=True, text=True)
    if r.returncode != 0:
        print("  ⚠ restart manually: sudo systemctl restart bowsys.service")
    else:
        time.sleep(3); print("  ✓ restarted")

    print("\n→ ждём 35 сек пока F-Box пришлёт новый HB...")
    time.sleep(35)

    print("\n→ registry после:")
    r = subprocess.run(["curl", "-s", "http://localhost:3000/api/registry"],
                       capture_output=True, text=True)
    try:
        import json as _j
        data = _j.loads(r.stdout).get("devices", {})
        ip_to_keys = {}
        for k, v in data.items():
            ip = v.get("ip")
            if ip: ip_to_keys.setdefault(ip, []).append(k)
        for ip, keys in ip_to_keys.items():
            status = "✓ clean" if len(keys) == 1 else f"⚠ STALE: {keys}"
            print(f"  {ip:16s} {keys}  {status}")
        if not ip_to_keys:
            print("  (registry пуст — HB не приходят?)")
    except Exception as e:
        print(f"  ✗ parse: {e}")

    h("ГОТОВО")
    print("Проверка F-Box1 не срабатывает на lane2:")
    print("  1. Админка → запусти игру на lane 2")
    print("  2. Сделай CYCLE / manual shot")
    print("  3. Serial F-Box1: НЕ должно быть [UDP<-] CYCLE")
    print("  4. Backend лог: journalctl -u bowsys.service -f | grep CYCLE")
    return 0

if __name__ == "__main__":
    sys.exit(main())
