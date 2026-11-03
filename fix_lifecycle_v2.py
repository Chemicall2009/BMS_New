#!/usr/bin/env python3
"""fix_lifecycle_v2.py — точные anchors по фактическому коду."""
import shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "lifecycle_v2_backups"
BDIR.mkdir(parents=True, exist_ok=True)

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b
def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)

# ─── B1: shot_controller.py — clear event_banner before if ─────────────
def fix_b1():
    h("B1: shot_controller.py — clear event_banner")
    p = ROOT / "server/modules/shot_controller.py"
    c = p.read_text()

    if 'v5: clear stuck banner' in c:
        print("  · already applied"); return True

    # Anchor: 12 spaces + "# Event banner" + 12 spaces + "if result_type:"
    old = '''            # Event banner
            if result_type:
                lane["event_banner"] = {'''

    new = '''            # v5: clear stuck banner
            lane["event_banner"] = None
            # Event banner
            if result_type:
                lane["event_banner"] = {'''

    if old not in c:
        print("  ✗ anchor not found (exact)")
        return False

    b = backup(p); p.write_text(c.replace(old, new, 1))
    print(f"  ✓ applied (backup: {b.name})")
    return True

# ─── B2: state_manager.py — reset after lane = ... ─────────────────────
def fix_b2():
    h("B2: state_manager.py — reset standing_pins on start")
    p = ROOT / "server/modules/state_manager.py"
    c = p.read_text()

    if 'v5: reset standing pins' in c:
        print("  · already applied"); return True

    # Anchor: exact lines from start_game
    old = '''        lane = self.lanes[lane_id]
        lane["status"] = "busy"
        lane["mode"] = mode'''

    new = '''        lane = self.lanes[lane_id]
        # v5: reset standing pins & overlays for new game
        lane["standing_pins"] = list(range(1, 11))
        lane.pop("pins", None)
        lane.pop("event_banner", None)
        lane.pop("last_shot", None)
        lane["status"] = "busy"
        lane["mode"] = mode'''

    if old not in c:
        print("  ✗ anchor not found (exact)")
        return False

    b = backup(p); p.write_text(c.replace(old, new, 1))
    print(f"  ✓ applied (backup: {b.name})")
    return True

# ─── B4: fastapi_app.py — favicon route before SPA loop ────────────────
def fix_b4():
    h("B4: fastapi_app.py — /favicon.ico route")
    p = ROOT / "server/api/fastapi_app.py"
    c = p.read_text()

    if 'v5: favicon' in c or '/favicon.ico' in c:
        print("  · already applied"); return True

    # Anchor: exact SPA loop line
    old = '''    for _route in ("/", "/admin", "/operator", "/tv", "/tv/{lane_id:int}", "/server", "/equipment"):'''

    new = '''    # v5: favicon (fix 404)
    @app.get("/favicon.ico", include_in_schema=False)
    async def _favicon():
        from fastapi.responses import Response
        _ico = bytes([
            0,0,1,0,1,0,1,1,0,0,1,0,24,0,48,0,0,0,22,0,0,0,40,0,0,0,
            1,0,0,0,2,0,0,0,1,0,24,0,0,0,0,0,4,0,0,0,0,0,0,0,0,0,0,0,
            0,0,0,0,0,0,255,255,255,0,0,0
        ])
        return Response(content=_ico, media_type="image/x-icon")

    for _route in ("/", "/admin", "/operator", "/tv", "/tv/{lane_id:int}", "/server", "/equipment"):'''

    if old not in c:
        print("  ✗ anchor not found (exact)")
        return False

    b = backup(p); p.write_text(c.replace(old, new, 1))
    print(f"  ✓ applied (backup: {b.name})")
    return True

# ─── Main ──────────────────────────────────────────────────────────────
def main():
    h("FIX LIFECYCLE v2")

    results = []
    results.append(("B1 banner", fix_b1()))
    results.append(("B2 start", fix_b2()))
    results.append(("B4 favicon", fix_b4()))

    h("SUMMARY")
    for name, ok in results:
        print(f"  {'✓' if ok else '✗'} {name}")

    h("SYNTAX CHECK")
    all_ok = True
    for f in ("server/modules/shot_controller.py",
              "server/modules/state_manager.py",
              "server/api/fastapi_app.py"):
        p = ROOT / f
        r = subprocess.run([sys.executable, "-m", "py_compile", str(p)],
                           capture_output=True, text=True)
        if r.returncode == 0:
            print(f"  ✓ {f}")
        else:
            print(f"  ✗ {f}: {r.stderr[:200]}")
            all_ok = False

    if not all_ok:
        print("\n  ⚠ syntax error — не делаю restart")
        return 1

    h("RESTART")
    r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"],
                       capture_output=True, text=True)
    if r.returncode != 0:
        print("  ⚠ restart manually: sudo systemctl restart bowsys.service")
    else:
        import time; time.sleep(2)
        print("  ✓ restarted")

if __name__ == "__main__":
    sys.exit(main())
