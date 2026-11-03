#!/usr/bin/env python3
"""fix_lanes_v1.py — починить 'F-Box1 работает на всех дорожках'.

Root cause:
  - All F-Boxes are lane_id="lane1" (default; SET_LANE never called)
  - All events (BD1_TRIP, BD2_TRIP, SHOT_NOW) lack lane_id
  - udp_listener.py defaults such events to lane_id=1
  - shot_controller sends CYCLE to get_fbox_ip_for_lane(1) = one F-Box
  - That F-Box fires for ALL lanes

Fix:
  1. Send SET_LANE:laneN to each F-Box (persistent, no reboot)
  2. Create data/fbox_lane_map.json: {ip: lane}
  3. Patch udp_listener.py: resolve lane from source_ip
  4. Patch registry_manager.py: add get_lane_by_ip()

Usage:
  python3 fix_lanes_v1.py                                    # diagnose only
  python3 fix_lanes_v1.py --apply --lane-map '1=192.168.2.95,2=192.168.2.96,3=192.168.2.97,4=192.168.2.98'
"""
import argparse, json, re, shutil, socket, subprocess, sys, time
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "fix_lanes_v1_backups"
BDIR.mkdir(parents=True, exist_ok=True)

def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)
def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b

def get_fbox_ips_from_logs(minutes=30):
    r = subprocess.run(["journalctl", "-u", "bowsys.service",
                        "--since", f"{minutes} min ago", "--no-pager"],
                       capture_output=True, text=True)
    hbs = {}
    for ln in r.stdout.splitlines():
        if "HB:" not in ln: continue
        ip = (re.search(r'from (\d+\.\d+\.\d+\.\d+)', ln) or [None,None])[1]
        lane = (re.search(r'HB:(\S+?):', ln) or [None,None])[1]
        mac = (re.search(r'mac=([0-9A-Fa-f]{6,})', ln) or [None,"?"])[1]
        ver = (re.search(r'ver=(\S+)', ln) or [None,"?"])[1]
        if ip and lane:
            if ip not in hbs:
                hbs[ip] = {"lane": lane, "mac": mac, "ver": ver, "count": 0}
            hbs[ip]["count"] += 1
    return hbs

def get_registry():
    r = subprocess.run(["curl", "-s", "http://localhost:3000/api/registry"],
                       capture_output=True, text=True)
    try: return json.loads(r.stdout).get("devices", {})
    except: return {}

def diagnose():
    h("DIAGNOSE")
    hbs = get_fbox_ips_from_logs()
    print("F-Boxes (from HB logs, last 30 min):")
    if not hbs: print("  (пусто — F-Boxes не шлют HB?)")
    for ip, info in hbs.items():
        print(f"  {ip:16s}  lane_id={info['lane']:8s}  mac={info['mac']:14s}  ver={info['ver']:8s}  hb×{info['count']}")

    print("\nBackend registry:")
    reg = get_registry()
    if not reg: print("  (пусто)")
    for key, dev in reg.items():
        print(f"  {key:16s}  ip={dev.get('ip','?'):16s}  lane={dev.get('lane_id','?')}")

    print("\nAnalysis:")
    if len(hbs) > 1:
        lane_ids = set(info["lane"] for info in hbs.values())
        if len(lane_ids) == 1:
            print(f"  ⚠ PROBLEM: {len(hbs)} F-Boxes all report '{list(lane_ids)[0]}'")
            print(f"  ⚠ They fight for one registry slot 'fbox_lane1'")
            print(f"  ⚠ Backend sends CYCLE to ONE of them for ALL lanes")
            print(f"\n  FIX: send SET_LANE per F-Box + backend IP→lane map")
        else:
            print(f"  · F-Boxes report lanes: {lane_ids}")
            print(f"  ⚠ But BD1/BD2/SHOT_NOW events lack lane_id → backend defaults to lane 1")
            print(f"\n  FIX: backend IP→lane resolution (F-Box SET_LANE optional but good)")
    else:
        print(f"  · Только 1 F-Box в сети — multi-lane issue отсутствует")
    return hbs

def parse_lane_map(s):
    out = {}
    for part in s.split(","):
        if "=" not in part: continue
        lane_str, ip = part.split("=", 1)
        out[int(lane_str.strip())] = ip.strip()
    return out

def send_set_lane(ip, lane):
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        sock.sendto(f"SET_LANE:lane{lane}".encode(), (ip, 8890))
        sock.close()
        return True
    except Exception as e:
        print(f"  ✗ {ip}: {e}"); return False

def save_lane_map(lane_map):
    mapping = {ip: lane for lane, ip in lane_map.items()}
    p = ROOT / "data/fbox_lane_map.json"
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(mapping, indent=2))
    print(f"  ✓ data/fbox_lane_map.json: {mapping}")

def patch_udp_listener():
    h("PATCH udp_listener.py — resolve lane by source_ip")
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
    new = '''    # Determine lane_id for game events
    lane_id = None
    if event.lane_id:
        num = "".join([c for c in event.lane_id if c.isdigit()])
        if num:
            lane_id = int(num)
    # v7 fix: resolve from source_ip when event has no lane_id
    if lane_id is None:
        try:
            lane_from_ip = registry_mgr.get_lane_by_ip(source_ip)
        except Exception:
            lane_from_ip = None
        if lane_from_ip is not None:
            lane_id = lane_from_ip
        else:
            logger.warning("Lane unknown for %s from %s — ignoring", event.name, source_ip)
            return
'''
    if old not in c:
        print("  ✗ anchor not found — patch manually"); return False
    c = c.replace(old, new, 1)
    b = backup(p); p.write_text(c)
    print(f"  ✓ patched (backup: {b.name})")
    return True

def patch_registry_manager():
    h("PATCH registry_manager.py — add get_lane_by_ip()")
    p = ROOT / "server/modules/registry_manager.py"
    c = p.read_text()
    if "def get_lane_by_ip" in c:
        print("  · already patched"); return True

    idx = c.find("    def get_fbox_ip_for_lane")
    if idx < 0:
        print("  ✗ get_fbox_ip_for_lane not found"); return False
    end = c.find("\n    def ", idx + 10)
    if end < 0: end = len(c)

    method = '''

    def get_lane_by_ip(self, ip: str):
        """v7: resolve lane_id from F-Box source IP.
        1) data/fbox_lane_map.json (manual)
        2) registry devices by ip
        """
        import json as _json, os as _os
        try:
            mp = _os.path.join("data", "fbox_lane_map.json")
            if _os.path.exists(mp):
                with open(mp) as f:
                    m = _json.load(f)
                if ip in m:
                    return int(m[ip])
        except Exception:
            pass
        for dev in self.devices.values():
            if dev.get("ip") == ip:
                try:
                    lane = int(dev.get("lane_id", 0))
                    if lane > 0:
                        return lane
                except (ValueError, TypeError):
                    pass
        return None
'''
    c = c[:end] + method + c[end:]
    b = backup(p); p.write_text(c)
    print(f"  ✓ added (backup: {b.name})")
    return True

def apply_fix(lane_map):
    h("APPLY")
    hbs = get_fbox_ips_from_logs()
    known_ips = set(hbs.keys())
    print(f"Known F-Box IPs (last 30 min): {known_ips}")

    print("\nSending SET_LANE per F-Box:")
    for lane, ip in sorted(lane_map.items()):
        if ip not in known_ips:
            print(f"  ⚠ {ip} (lane{lane}) not seen in HB — still trying")
        if send_set_lane(ip, lane):
            print(f"  ✓ SET_LANE:lane{lane} → {ip}")

    print("\nSaving lane map:")
    save_lane_map(lane_map)

    print()
    ok1 = patch_udp_listener()
    ok2 = patch_registry_manager()
    if not (ok1 and ok2): return False

    print("\n→ sudo systemctl restart bowsys.service")
    r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"],
                       capture_output=True, text=True)
    if r.returncode != 0:
        print("  ⚠ restart manually: sudo systemctl restart bowsys.service")
    else:
        time.sleep(2); print("  ✓ restarted")

    print("\nWaiting 10s for new HBs...")
    time.sleep(10)
    diagnose()
    return True

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lane-map", help="'1=IP1,2=IP2,3=IP3,4=IP4'")
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()

    diagnose()

    if args.apply:
        if not args.lane_map:
            print("\n✗ --apply requires --lane-map")
            print("  Example: --lane-map '1=192.168.2.95,2=192.168.2.96,3=192.168.2.97,4=192.168.2.98'")
            print("\nОпредели, какой IP к какой дорожке физически подключён.")
            print("Помогут: MAC в HB-логе, наклейки на F-Box, физическая трассировка кабеля.")
            return 1
        apply_fix(parse_lane_map(args.lane_map))
    else:
        print("\n→ Запусти с --apply --lane-map когда готов")
    return 0

if __name__ == "__main__":
    sys.exit(main())
