#!/usr/bin/env python3
"""verify_v613.py v2 — F-Box v6.1.3 verification.

Fixes v1 bugs:
  - Direct-reply commands (PING/SET_LANE/SET_DEVICE_ID/GET_PINS)
    → send+recv on SAME ephemeral socket (was listening :8888)
  - Event commands (POWER_ON/CYCLE/...)
    → confirm via backend log (F-Box sends to server_ip:8888)
  - HB logging check reads runtime/logs/server.log too
"""
import argparse, json, re, socket, subprocess, sys, time
from datetime import datetime
from pathlib import Path

BACKEND = "http://localhost:3000"
FB_PORT = 8890
HB_WAIT = 35
TEST_DID = "vtest"
TEST_LANE = "lane1"
LOG_FILE = Path("/home/rog/BoWSys/runtime/logs/server.log")

USE_COLOR = sys.stdout.isatty()
def _c(c, s): return f"\033[{c}m{s}\033[0m" if USE_COLOR else s
def ok(s):    return _c("32", s)
def warn(s):  return _c("33", s)
def err(s):   return _c("31", s)
def dim(s):   return _c("2", s)
def bold(s):  return _c("1", s)
def h(t):     print(); print(bold("═" * 72)); print(bold(f"  {t}")); print(bold("═" * 72))

RESULTS = []
def record(phase, name, ok_flag, msg=""):
    RESULTS.append((phase, name, ok_flag, msg))
    mark = "✓" if ok_flag else "✗"
    line = f"  {mark} {name}"
    if msg: line += f" — {msg}"
    print(ok(line) if ok_flag else err(line))

# ─── HTTP ─────────────────────────────────────────────────────────────────
def http_get(path, timeout=5):
    try:
        r = subprocess.run(["curl", "-s", "-m", str(timeout), BACKEND + path],
                           capture_output=True, text=True, timeout=timeout + 1)
        return json.loads(r.stdout) if r.returncode == 0 and r.stdout.strip() else None
    except Exception:
        return None

def http_post(path, body, timeout=10):
    try:
        r = subprocess.run(["curl", "-s", "-m", str(timeout), "-X", "POST",
                            "-H", "Content-Type: application/json",
                            "-d", json.dumps(body), BACKEND + path],
                           capture_output=True, text=True, timeout=timeout + 1)
        return json.loads(r.stdout) if r.returncode == 0 and r.stdout.strip() else None
    except Exception:
        return None

# ─── UDP: DIRECT REPLY (PING, SET_LANE, SET_DEVICE_ID, GET_PINS) ─────────
def udp_direct(ip, cmd, wait_s=2.0):
    """Send cmd, expect reply on SAME ephemeral socket (F-Box: sendPongTo,
    SET_LANE direct, SET_DEVICE_ID direct). NOT via :8888."""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.settimeout(wait_s)
        t0 = time.time()
        s.sendto(cmd.encode(), (ip, FB_PORT))
        try:
            data, addr = s.recvfrom(2048)
            elapsed = (time.time() - t0) * 1000
            return data.decode("utf-8", errors="replace").strip(), elapsed
        except socket.timeout:
            return None, (time.time() - t0) * 1000
        finally:
            s.close()
    except Exception:
        return None, 0

# ─── UDP: EVENT TO :8888 (POWER_ON, CYCLE, ...) ─────────────────────────
def udp_event(ip, cmd, expected_event, wait_s=2.5):
    """Send cmd; F-Box replies to hardcoded server_ip:8888.
    We can't listen :8888 (backend owns it). Confirm via log."""
    t0 = time.time()
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.sendto(cmd.encode(), (ip, FB_PORT))
        s.close()
    except Exception:
        return None, 0
    time.sleep(wait_s)
    elapsed = (time.time() - t0) * 1000
    # Check journalctl first
    r = subprocess.run(["journalctl", "-u", "bowsys.service",
                        "--since", f"{int(wait_s)+2} sec ago", "--no-pager"],
                       capture_output=True, text=True)
    out = r.stdout
    if LOG_FILE.exists():
        try: out += LOG_FILE.read_text()[-30000:]
        except Exception: pass
    if expected_event in out:
        return expected_event, elapsed
    return None, elapsed

# ─── Backend log helper ──────────────────────────────────────────────────
def get_recent_log(seconds=300):
    """Combined journalctl + log file."""
    out = ""
    try:
        r = subprocess.run(["journalctl", "-u", "bowsys.service",
                            "--since", f"{seconds} sec ago", "--no-pager"],
                           capture_output=True, text=True)
        out = r.stdout
    except Exception:
        pass
    if LOG_FILE.exists():
        try: out += "\n" + LOG_FILE.read_text()[-100000:]
        except Exception: pass
    return out

def find_fbox_ip():
    reg = http_get("/api/registry")
    if not reg: return None, None
    for key, dev in reg.get("devices", {}).items():
        if key.startswith("fbox_") and dev.get("ip"):
            return dev["ip"], dev
    return None, None

# ══════════════════════════════════════════════════════════════════════════
def phase1():
    h("PHASE 1: Backend Health")
    health = http_get("/api/health")
    record("P1", "Backend /api/health", health is not None, "OK" if health else "down")
    if not health: return False
    reg = http_get("/api/registry")
    if not reg:
        record("P1", "Registry accessible", False); return False
    fboxes = {k: v for k, v in reg.get("devices", {}).items() if k.startswith("fbox_")}
    record("P1", "F-Box in registry", len(fboxes) > 0, f"{list(fboxes.keys())}")
    return len(fboxes) > 0

def phase2(fbox_ip):
    h("PHASE 2: UDP Direct-Reply")
    print(dim(f"  F-Box: {fbox_ip}  (direct reply on ephemeral socket)"))
    resp, ms = udp_direct(fbox_ip, "PING", wait_s=2.0)
    record("P2", "PING → PONG (direct)", resp == "PONG", f"{ms:.0f}ms {resp!r}")

    resp, ms = udp_direct(fbox_ip, "GET_PINS", wait_s=2.0)
    ok_flag = resp is not None and resp.startswith("PINS:")
    ver = (re.search(r'ver=(\S+)', resp).group(1) if ok_flag and re.search(r'ver=(\S+)', resp) else "?")
    record("P2", "GET_PINS → PINS (direct)", ok_flag, f"ver={ver}")

def phase3(fbox_ip):
    h("PHASE 3: Device ID (NVS)")
    reg = http_get("/api/registry")
    cur_did = ""
    for k, v in (reg or {}).get("devices", {}).items():
        if v.get("ip") == fbox_ip:
            cur_did = v.get("did", ""); break
    print(dim(f"  current did: {cur_did!r}"))

    resp, ms = udp_direct(fbox_ip, f"SET_DEVICE_ID:{TEST_DID}", wait_s=2.0)
    ok_flag = resp == f"DEVICE_ID_SET:{TEST_DID}"
    record("P3", f"SET_DEVICE_ID:{TEST_DID} (direct)", ok_flag, f"ACK={resp!r}")

    if ok_flag:
        print(dim(f"  waiting {HB_WAIT}s for HB with did={TEST_DID}..."))
        found = False
        for _ in range(HB_WAIT):
            time.sleep(1)
            if f"did={TEST_DID}" in get_recent_log(60):
                found = True; break
        record("P3", f"HB contains did={TEST_DID}", found,
               "found in log" if found else f"not in log within {HB_WAIT}s")

    restore_to = cur_did if cur_did else "f0001"
    print(dim(f"  restoring did → {restore_to!r}"))
    resp, _ = udp_direct(fbox_ip, f"SET_DEVICE_ID:{restore_to}", wait_s=2.0)
    record("P3", f"Restored did={restore_to}", resp == f"DEVICE_ID_SET:{restore_to}")

def phase4(fbox_ip):
    h("PHASE 4: Lane Binding (direct)")
    resp, ms = udp_direct(fbox_ip, f"SET_LANE:{TEST_LANE}", wait_s=2.0)
    record("P4", f"SET_LANE:{TEST_LANE} (direct)", resp == f"LANE_SET:{TEST_LANE}",
           f"ACK={resp!r}")
    time.sleep(2)
    reg = http_get("/api/registry")
    dev = (reg or {}).get("devices", {}).get(f"fbox_{TEST_LANE}")
    record("P4", f"registry fbox_{TEST_LANE}", dev is not None and dev.get("ip") == fbox_ip,
           f"ip={dev.get('ip') if dev else None}")

def phase5(fbox_ip, skip=False):
    h("PHASE 5: Relay Commands (event → :8888)")
    if skip:
        print(warn("  --skip-relays")); return
    cmds = [
        ("POWER_ON",     "PWR_ON"),
        ("POWER_OFF",    "PWR_OFF"),
        ("CYCLE:300",    "CYC_PULSE"),
        ("HALF_CYCLE",   "HALF_CYCLE_PULSE"),
        ("STRIKE_PULSE", "STRIKE_PULSE_SENT"),
        ("RESET",        "RESET_DONE"),
    ]
    for cmd, expected in cmds:
        resp, ms = udp_event(fbox_ip, cmd, expected, wait_s=2.5)
        record("P5", f"{cmd} → {expected}", resp == expected, f"{ms:.0f}ms")
        time.sleep(0.3)
    udp_event(fbox_ip, "POWER_ON", "PWR_ON", wait_s=1.0)

def phase6(fbox_ip):
    h("PHASE 6: Routing")
    sys.path.insert(0, "/home/rog/BoWSys")
    try:
        from server.modules.registry_manager import RegistryManager
        r = RegistryManager()
    except Exception as e:
        record("P6", "RegistryManager load", False, str(e)); return
    lookup = {lane: r.get_fbox_ip_for_lane(lane) for lane in (1,2,3,4)}
    for lane, ip in lookup.items():
        print(f"  lane{lane} → {ip}")
    record("P6", f"lane1 → {fbox_ip}", lookup[1] == fbox_ip)
    for lane in (2,3,4):
        record("P6", f"lane{lane} → None", lookup[lane] is None, f"got {lookup[lane]}")

def phase7(fbox_ip):
    h("PHASE 7: v7 Quick-fix Regression")
    reg = http_get("/api/registry")
    ip_to_keys = {}
    for k, v in (reg or {}).get("devices", {}).items():
        ip = v.get("ip")
        if ip: ip_to_keys.setdefault(ip, []).append(k)
    stale = [k for keys in ip_to_keys.values() if len(keys) > 1 for k in keys]
    record("P7", "No stale same-IP entries", len(stale) == 0, f"stale={stale}" if stale else "")

    sys.path.insert(0, "/home/rog/BoWSys")
    try:
        from server.modules.registry_manager import RegistryManager
        r = RegistryManager()
        lane = r.get_lane_by_ip(fbox_ip)
        record("P7", f"get_lane_by_ip({fbox_ip})", lane == 1, f"got {lane}")
    except Exception as e:
        record("P7", "get_lane_by_ip", False, str(e))

    for k, v in (reg or {}).get("devices", {}).items():
        age = int(time.time()) - int(v.get("last_seen", 0))
        record("P7", f"{k} HB fresh (<90s)", age < 90, f"age={age}s")

def phase8():
    h("PHASE 8: Backend Log (last 5 min, journalctl + file)")
    out = get_recent_log(300)
    record("P8", "No Traceback", "Traceback" not in out)
    unknown = [l for l in out.splitlines() if "unknown lane" in l]
    record("P8", "No 'unknown lane'", len(unknown) == 0, f"{len(unknown)}" if unknown else "")
    hb_count = out.count("HB:")
    record("P8", "HB logging active", hb_count > 0,
           f"{hb_count} HB events" if hb_count else
           "no HB in log — check runtime/logs/server.log")

def manual():
    h("MANUAL TESTS (физически)")
    print("""
  Serial F-Box (115200):
    [ ] Boot: [WIFI] TX power: 44 (=11.00 dBm)
    [ ] Boot: [NVS] device_id = f0001
    [ ] Boot: [BOOT] === AMF F-Box v6.1.3 ===
    [ ] Physical shot → exactly ONE [UDP→] BD2_TRIP
    [ ] If 2nd BD2 → [BD2] ignored — state=TIMING
    [ ] 10-15 shots → NO "E BOD: Brownout"

  TV Panel (http://localhost:3000/tv/?lane=1):
    [ ] Shot → speed (correct), score, ball, pins update
    [ ] Banner on strike/spare

  Backend log:
    [ ] BD1_TRIP → lane 1 (not "unknown lane")
    [ ] SHOT_NOW → CYCLE/HALF_CYCLE/STRIKE_PULSE routed correctly
""")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--skip-relays", action="store_true")
    args = ap.parse_args()

    h("v6.1.3 VERIFICATION (v2)")
    print(f"  time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")

    if not phase1():
        h("ABORT"); print(err("  Backend/F-Box not available")); return 1
    fbox_ip, fbox_dev = find_fbox_ip()
    if not fbox_ip:
        h("ABORT"); print(err("  No F-Box IP in registry")); return 1
    print(dim(f"  F-Box: {fbox_ip} ({fbox_dev.get('mac','?')})"))

    phase2(fbox_ip)
    phase3(fbox_ip)
    phase4(fbox_ip)
    phase5(fbox_ip, skip=args.skip_relays)
    phase6(fbox_ip)
    phase7(fbox_ip)
    phase8()

    h("RESULTS")
    passed = sum(1 for _,_,f,_ in RESULTS if f)
    failed = len(RESULTS) - passed
    print(f"  passed: {ok(passed)}  |  failed: {err(failed) if failed else '0'}")
    if failed:
        print(); print(warn("  Failed:"))
        for phase, name, f, msg in RESULTS:
            if not f: print(err(f"    [{phase}] {name} {('— '+msg) if msg else ''}"))
    manual()
    h("SUMMARY")
    if failed == 0:
        print(ok("  ✅ All automated checks PASSED"))
        print(dim("  → Run manual checklist"))
    else:
        print(err(f"  ❌ {failed} failed"))
    return 0 if failed == 0 else 1

if __name__ == "__main__":
    sys.exit(main())
