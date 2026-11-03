#!/usr/bin/env python3
"""patch_fbox_timeout.py — get_fbox_ip_for_lane() respects heartbeat timeout.

Если F-Box offline > HEARTBEAT_TIMEOUT (90s из config.yaml), вернуть None
(команда не уйдёт — лучше чем на мёртвый IP / другой F-Box).
"""
import re, shutil, subprocess, sys, time
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "fbox_timeout_backups"
BDIR.mkdir(parents=True, exist_ok=True)

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b

p = ROOT / "server/modules/registry_manager.py"
c = p.read_text()

if "heartbeat timeout check" in c:
    print("· already patched"); sys.exit(0)

# Find current get_fbox_ip_for_lane method
m = re.search(
    r'(def get_fbox_ip_for_lane\(self,\s*lane_id[^)]*\)\s*:\s*\n(?:[ \t]+[^\n]*\n)+)',
    c
)
if not m:
    print("✗ get_fbox_ip_for_lane not found"); sys.exit(1)

print("Current method:")
for ln in m.group(1).splitlines():
    print(f"  {ln}")

new_method = '''    def get_fbox_ip_for_lane(self, lane_id):
        """v7: return IP only if heartbeat fresh (<timeout).
        Offline F-Boxes return None — commands don't go to a dead/mismatched IP.
        """
        key = f"fbox_{_normalize_lane_id(lane_id)}" if not str(lane_id).startswith("fbox_") else str(lane_id)
        dev = self.devices.get(key)
        if not dev:
            return None
        ip = dev.get("ip")
        if not ip:
            return None
        # heartbeat timeout check
        try:
            import time as _t
            import yaml as _yaml
            timeout = 90
            try:
                with open("server/config.yaml") as _f:
                    cfg = _yaml.safe_load(_f) or {}
                timeout = int(cfg.get("registry", {}).get("heartbeat_timeout_s", 90))
            except Exception:
                pass
            last_seen = int(dev.get("last_seen", 0))
            age = int(_t.time()) - last_seen
            if age > timeout:
                return None  # stale — do not send commands here
        except Exception:
            pass
        return ip
'''

c = c[:m.start()] + new_method + c[m.end():]

b = backup(p)
p.write_text(c)
print(f"\n✓ patched get_fbox_ip_for_lane (backup: {b.name})")

# py_compile
r = subprocess.run([sys.executable, "-m", "py_compile", str(p)],
                   capture_output=True, text=True)
if r.returncode != 0:
    print(f"✗ SYNTAX ERROR: {r.stderr[:300]}")
    shutil.copy2(b, p)
    print("  → rolled back"); sys.exit(1)
print("✓ py_compile OK")

print("\n→ sudo systemctl restart bowsys.service")
r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"],
                   capture_output=True, text=True)
if r.returncode != 0:
    print("  ⚠ restart manually")
else:
    time.sleep(2); print("  ✓ restarted")
