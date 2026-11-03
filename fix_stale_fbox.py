#!/usr/bin/env python3
"""fix_stale_fbox.py — убрать stale-fbox записи (same IP, разные lane-ключи).

Root cause:
  registry_manager.process_heartbeat() создаёт ключ fbox_<lane> из HB.
  Если F-Box когда-то был lane2, потом lane1 — оба ключа остаются с одним IP.
  Backend для lane2 команд берёт .95 → F-Box1 дёргается на чужой дорожке.

Fix:
  1. Clean registry: удалить stale IP-дубли, оставить только тот, что HB сейчас
  2. Patch process_heartbeat: при HB автоматически вычищать IP-дубли
  3. Patch get_lane_by_ip (fallback для событий без lane_id)
  4. Restart + verify

Usage:
  python3 fix_stale_fbox.py            # diagnose only
  python3 fix_stale_fbox.py --apply    # fix + restart
"""
import argparse, json, re, shutil, socket, subprocess, sys, time
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "fix_stale_fbox_backups"
BDIR.mkdir(parents=True, exist_ok=True)

def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)
def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b

def curl_json(url):
    try:
        r = subprocess.run(["curl", "-s", "-m", "3", url], capture_output=True, text=True, timeout=5)
        return json.loads(r.stdout)
    except Exception: return None

def get_latest_hb_per_ip(minutes=10):
    """Parse journalctl for HB lines, return {ip: {lane, mac, ver}}."""
    r = subprocess.run(["journalctl", "-u", "bowsys.service",
                        "--since", f"{minutes} min ago", "--no-pager"],
                       capture_output=True, text=True)
    latest = {}
    for ln in r.stdout.splitlines():
        if "HB:" not in ln: continue
        ip_m = re.search(r'(\d+\.\d+\.\d+\.\d+)', ln)
        lane_m = re.search(r'HB:(\w+?):', ln)
        mac_m = re.search(r'mac=([0-9A-Fa-f]{6,})', ln)
        ver_m = re.search(r'ver=(\S+)', ln)
        if ip_m and lane_m:
            latest[ip_m.group(1)] = {
                "lane": lane_m.group(1),
                "mac": mac_m.group(1) if mac_m else "?",
                "ver": ver_m.group(1) if ver_m else "?",
            }
    return latest

def diagnose():
    h("DIAGNOSE")
    reg = curl_json("http://localhost:3000/api/registry")
    devices = reg.get("devices", {}) if reg else {}
    print(f"Registry: {len(devices)} entries")
    print()
    print(f"  {'key':16s} {'ip':16s} {'lane':10s} {'mac':14s} {'last_seen'}")
    print("  " + "-" * 76)
    for k, v in sorted(devices.items()):
        ls = v.get("last_seen", 0)
        ago = f"{(int(time.time()) - ls)}s ago" if ls else "?"
        print(f"  {k:16s} {v.get('ip','?'):16s} {v.get('lane_id','?'):10s} "
              f"{v.get('mac','?'):14s} {ago}")

    # Find IP dups
    ip_to_keys = {}
    for k, v in devices.items():
        ip = v.get("ip")
        if ip: ip_to_keys.setdefault(ip, []).append(k)

    print("\nAnalysis:")
    dups_found = False
    for ip, keys in ip_to_keys.items():
        if len(keys) > 1:
            dups_found = True
            print(f"  ⚠ STALE: {ip} appears in {len(keys)} keys: {keys}")
            print(f"     → backend sends lane-N commands to one F-Box under multiple keys")

    if not dups_found:
        print("  · no duplicate IPs in registry")
    else:
        print(f"\n  Latest HB per IP:")
        hbs = get_latest_hb_per_ip(minutes=10)
        for ip, info in hbs.items():
            print(f"    {ip:16s}  → lane_id={info['lane']}  mac={info['mac']}  ver={info['ver']}")
        print(f"\n  FIX: keep only the entry that matches the current HB lane for each IP")

    return devices, ip_to_keys, get_latest_hb_per_ip(minutes=10)

def clean_registry_via_patch():
    """Patch process_heartbeat to evict stale IP-dups."""
    h("PATCH process_heartbeat — evict stale IP duplicates")
    p = ROOT / "server/modules/registry_manager.py"
    c = p.read_text()
    if "evict stale" in c:
        print("  · already patched"); return True

    # Find the assignment of self.devices[device_key] = { ... }
    anchor = "self.devices[device_key] = {"
    idx = c.find(anchor)
    if idx < 0:
        print("  ✗ anchor 'self.devices[device_key] = {' not found"); return False

    evict_code = '''        # v7: evict stale entries with same IP but different key
        # (F-Box reused: was lane2, now lane1 — backend must not keep both)
        stale_keys = [
            k for k, v in self.devices.items()
            if k != device_key and v.get("ip") == source_ip
        ]
        for k in stale_keys:
            try:
                logger.info("[Registry] evicting stale %s (same ip=%s)", k, source_ip)
                del self.devices[k]
            except Exception:
                pass
'''
    c = c[:idx] + evict_code + c[idx:]
    b = backup(p)
    p.write_text(c)
    print(f"  ✓ patched (backup: {b.name})")
    return True

def patch_get_lane_by_ip():
    """Ensure registry has get_lane_by_ip for udp_listener fallback."""
    h("PATCH registry_manager.get_lane_by_ip()")
    p = ROOT / "server/modules/registry_manager.py"
    c = p.read_text()
    if "def get_lane_by_ip" in c:
        print("  · already present"); return True

    # Find end of get_fbox_ip_for_lane method (or end of class if not found)
    idx = c.find("    def get_fbox_ip_for_lane")
    if idx < 0:
        print("  ✗ get_fbox_ip_for_lane not found"); return False
    nxt = c.find("\n    def ", idx + 10)
    if nxt < 0: nxt = len(c)

    method = '''

    def get_lane_by_ip(self, ip: str):
        """v7: resolve lane_id from F-Box source IP.
        Lookup order: registry devices by ip (authoritative for HB-driven state).
        """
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
    c = c[:nxt] + method + c[nxt:]
    b = backup(p); p.write_text(c)
    print(f"  ✓ added (backup: {b.name})")
    return True

def patch_udp_listener():
    """Resolve lane_id from source_ip when event lacks lane_id."""
    h("PATCH udp_listener — resolve lane by source_ip")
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
        if num:
            lane_id = int(num)
    if lane_id is None:
        try:
            lane_id = registry_mgr.get_lane_by_ip(source_ip)
        except Exception:
            lane_id = None
        if lane_id is None:
            logger.warning("[UDP←] %s from %s: unknown lane (not in registry) — ignoring",
                           event.name, source_ip)
            return
'''
    if old not in c:
        print("  ✗ anchor not found"); return False
    c = c.replace(old, new, 1)
    b = backup(p); p.write_text(c)
    print(f"  ✓ patched (backup: {b.name})")
    return True

def reload_via_restart():
    print("\n→ sudo systemctl restart bowsys.service")
    r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"],
                       capture_output=True, text=True)
    if r.returncode != 0:
        print("  ⚠ restart manually: sudo systemctl restart bowsys.service")
        return False
    time.sleep(3)
    print("  ✓ restarted")
    return True

def cleanup_now():
    """Trigger registry cleanup — restart triggers new HBs, evict logic cleans on next HB."""
    print("\nTriggering new HBs (wait 35s for HB interval)...")
    time.sleep(35)
    # New HB arrives → process_heartbeat evicts stale entries for same IP
    reg = curl_json("http://localhost:3000/api/registry")
    devices = reg.get("devices", {}) if reg else {}
    ip_to_keys = {}
    for k, v in devices.items():
        ip = v.get("ip")
        if ip: ip_to_keys.setdefault(ip, []).append(k)
    print(f"\nRegistry after HB refresh: {len(devices)} entries")
    for ip, keys in ip_to_keys.items():
        status = "✓ clean" if len(keys) == 1 else f"⚠ STALE: {keys}"
        print(f"  {ip:16s}  keys={keys}  {status}")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()

    devices, ip_to_keys, hbs = diagnose()

    if not args.apply:
        print("\n→ Запусти с --apply для фикса")
        print("  Патч:")
        print("    · process_heartbeat evicts stale same-IP entries")
        print("    · get_lane_by_ip() для fallback")
        print("    · udp_listener без default lane=1")
        return 0

    print()
    ok1 = clean_registry_via_patch()
    ok2 = patch_get_lane_by_ip()
    ok3 = patch_udp_listener()
    if not (ok1 and ok2 and ok3):
        print("\n✗ some patches failed — not restarting")
        return 1

    print("\n→ py_compile check")
    for f in ("registry_manager.py", "udp_listener.py"):
        p = ROOT / f"server/modules/{f}"
        r = subprocess.run([sys.executable, "-m", "py_compile", str(p)],
                           capture_output=True, text=True)
        if r.returncode != 0:
            print(f"  ✗ {f}: {r.stderr[:200]}")
            return 1
        print(f"  ✓ {f}")

    if not reload_via_restart(): return 1
    cleanup_now()

    h("ГОТОВО")
    print("Проверь:")
    print("  1. Registry: один IP = одна запись (fbox_laneN)")
    print("  2. Тест: играй на lane2 → F-Box1 (lane1) НЕ должен дёргаться")
    print("  3. curl http://localhost:3000/api/registry | python3 -m json.tool")
    return 0

if __name__ == "__main__":
    sys.exit(main())
