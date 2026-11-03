#!/usr/bin/env python3
"""fix_lifecycle_v1.py — stuck banner + start reset + last_game recursion + favicon."""
import argparse, re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "lifecycle_v1_backups"
BDIR.mkdir(parents=True, exist_ok=True)

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b
def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)

# ─── B1: shot_controller — clear event_banner before classify ───────────
def fix_banner(dry):
    h("B1: shot_controller — clear stuck event_banner")
    p = ROOT / "server/modules/shot_controller.py"
    c = p.read_text()
    if "v5: clear banner before classify" in c:
        print("  · already fixed"); return True

    # Find the pattern with event_banner update
    old = '''            # Event banner
            if result_type:
                lane["event_banner"] = {
                    "type": result_type,
                    "triggered_at": time.time(),
                    "payload": {"pins_knocked": knocked_down, "standing": standing_pins},
                }'''

    new = '''            # v5: clear banner before classify — предотвращает stuck banner
            lane["event_banner"] = None
            # Event banner
            if result_type:
                lane["event_banner"] = {
                    "type": result_type,
                    "triggered_at": time.time(),
                    "payload": {"pins_knocked": knocked_down, "standing": standing_pins},
                }'''

    if old not in c:
        print("  ✗ anchor not found")
        print("  Ищу: 'Event banner' + 'if result_type:'")
        # Diagnostic
        for i, ln in enumerate(c.splitlines(), 1):
            if "event_banner" in ln and "if result_type" not in ln:
                print(f"    L{i}: {ln.strip()[:90]}")
        return False

    if dry:
        print("  → dry-run: add 'lane[\"event_banner\"] = None' before if result_type")
        return True
    b = backup(p); p.write_text(c.replace(old, new, 1))
    print(f"  ✓ fixed (backup: {b.name})")
    return True

# ─── B2: state_manager.start_game — reset standing_pins ─────────────────
def fix_start_reset(dry):
    h("B2: state_manager — reset standing_pins on start_game")
    p = ROOT / "server/modules/state_manager.py"
    c = p.read_text()
    if "v5: reset standing_pins on start" in c:
        print("  · already fixed"); return True

    # Find start_game method
    m = re.search(r'(    def start_game\(self[^)]*\):[^{]*\{?)', c)
    # Python uses : not {
    m = re.search(r'(    def start_game\(self[^)]*\):\n)', c)
    if not m:
        print("  ✗ start_game not found"); return False

    # Find first non-docstring line after signature
    rest = c[m.end():]
    # Skip docstring if present
    ds = re.match(r'\s*"""[\s\S]*?"""\n', rest)
    insert_at = m.end() + (ds.end() if ds else 0)

    inject = '''        # v5: reset standing_pins on start — новая игра начинается с полного сета
        if lane_id in self.lanes:
            self.lanes[lane_id]["standing_pins"] = list(range(1, 11))
            self.lanes[lane_id].pop("pins", None)
            self.lanes[lane_id].pop("event_banner", None)
            self.lanes[lane_id].pop("last_shot", None)
'''

    new_c = c[:insert_at] + inject + c[insert_at:]
    if dry:
        print("  → dry-run: reset standing_pins/pins/event_banner/last_shot")
        return True
    b = backup(p); p.write_text(new_c)
    print(f"  ✓ fixed (backup: {b.name})")
    return True

# ─── B3: state_manager.stop_game — flatten last_game ────────────────────
def fix_lastgame_recursion(dry):
    h("B3: state_manager.stop_game — flatten last_game (no recursion)")
    p = ROOT / "server/modules/state_manager.py"
    c = p.read_text()
    if "v5: flatten last_game snapshot" in c:
        print("  · already fixed"); return True

    old = '''            lane["last_game"] = dict(lane)
            lane["status"] = "free"'''

    new = '''            # v5: flatten last_game snapshot — не копировать nested last_game
            snapshot = {k: v for k, v in lane.items() if k != "last_game"}
            lane["last_game"] = snapshot
            lane["status"] = "free"'''

    if old not in c:
        print("  ⚠ exact pattern not found — trying looser")
        # Try alternative — just dict(lane)
        m = re.search(r'(lane\["last_game"\] = dict\(lane\))', c)
        if not m:
            print("  ✗ last_game pattern not found")
            print("  grep:")
            import subprocess as sp
            r = sp.run(["grep", "-n", "last_game", str(p)], capture_output=True, text=True)
            print(r.stdout[:400])
            return False
        print("  · applying alternate (replace dict(lane))")
        if dry:
            print("  → dry-run: flatten"); return True
        new_c = c.replace("lane[\"last_game\"] = dict(lane)",
                         '# v5: flatten last_game snapshot\n            lane["last_game"] = {k: v for k, v in lane.items() if k != "last_game"}', 1)
    else:
        if dry:
            print("  → dry-run: flatten last_game"); return True
        new_c = c.replace(old, new, 1)

    b = backup(p); p.write_text(new_c)
    print(f"  ✓ fixed (backup: {b.name})")
    return True

# ─── B4: favicon endpoint ───────────────────────────────────────────────
def fix_favicon(dry):
    h("B4: favicon.ico route")
    p = ROOT / "server/api/fastapi_app.py"
    c = p.read_text()
    if "/favicon.ico" in c:
        print("  · already fixed"); return True

    # Find SPA route registration block
    m = re.search(r'(    for _route in \("/", "/admin"[^)]+\):)', c)
    if not m:
        print("  ⚠ SPA route block not found — manual add")
        return False

    insert = '''    # v5: favicon route (fix 404 noise)
    @app.get("/favicon.ico", include_in_schema=False)
    async def favicon():
        from fastapi.responses import Response
        # Tiny 1x1 transparent ICO
        import base64
        ico = base64.b64decode(
            "AAABAAEAAQEAAAEAIAAwAAAAFgAAACgAAAABAAAAAgAAAAEAIAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAD///8AAAAAAA=="
        )
        return Response(content=ico, media_type="image/x-icon")

'''

    if dry:
        print("  → dry-run: add /favicon.ico route"); return True
    b = backup(p); p.write_text(c[:m.start()] + insert + c[m.start():])
    print(f"  ✓ fixed (backup: {b.name})")
    return True

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    dry = not args.apply

    h(f"FIX LIFECYCLE v1 ({'DRY-RUN' if dry else 'APPLY'})")

    results = []
    results.append(("B1 banner clear",    fix_banner(dry)))
    results.append(("B2 start reset",     fix_start_reset(dry)))
    results.append(("B3 lastgame flat",   fix_lastgame_recursion(dry)))
    results.append(("B4 favicon",         fix_favicon(dry)))

    h("SUMMARY")
    for name, ok in results:
        print(f"  {'✓' if ok else '✗'} {name}")

    if not dry:
        h("SYNTAX CHECK")
        for f in ("server/modules/shot_controller.py",
                  "server/modules/state_manager.py",
                  "server/api/fastapi_app.py"):
            p = ROOT / f
            r = subprocess.run([sys.executable, "-m", "py_compile", str(p)],
                               capture_output=True, text=True)
            print(f"  {'✓' if r.returncode == 0 else '✗'} {f}")
            if r.returncode != 0:
                print(f"    {r.stderr[:200]}")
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
