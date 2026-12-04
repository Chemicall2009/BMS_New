#!/usr/bin/env python3
"""Fix: apply_sensor_polarity в PUT /api/settings (после SET_TIMERS, перед broadcast)."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _r(rel): return (ROOT / rel).read_text(encoding="utf-8")
def _w(rel, t): (ROOT / rel).write_text(t, encoding="utf-8")
def _ok(m, dry): print(f"  {'~' if dry else 'v'} {m}"); return 1, 0, 0
def _skip(m): print(f"  = {m}"); return 0, 1, 0
def _fail(m): print(f"  x {m}"); return 0, 0, 1


def fix(dry):
    rel = "server/api/fastapi_app.py"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)

    if "re-applied to" in text and "apply_sensor_polarity" in text:
        return _skip("hook уже есть")

    # Anchor: "await ws_hub.broadcast(\"SETTINGS_UPDATE\", {\"settings\": updated})" в put_settings
    anchor = '        await ws_hub.broadcast("SETTINGS_UPDATE", {"settings": updated})\n        return {"success": True, "settings": updated}'
    if anchor not in text:
        return _fail("anchor 'broadcast SETTINGS_UPDATE + return' not found")

    hook = (
        '        # SET_POLARITY — только при изменении sensorPolarity\n'
        '        try:\n'
        '            old_pol = (old_gs.get("sensorPolarity") or {})\n'
        '            new_pol = (new_gs.get("sensorPolarity") or {})\n'
        '            if old_pol != new_pol and hasattr(registry_mgr, "apply_sensor_polarity"):\n'
        '                _n = registry_mgr.apply_sensor_polarity(udp_sender, settings_mgr)\n'
        '                logger.info("[POLARITY] re-applied to %d device(s) after settings change", _n)\n'
        '        except Exception as e:\n'
        '            logger.warning("put_settings: apply_sensor_polarity failed: %s", e)\n'
        '        await ws_hub.broadcast("SETTINGS_UPDATE", {"settings": updated})\n'
        '        return {"success": True, "settings": updated}'
    )
    text = text.replace(anchor, hook, 1)

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")

    if not dry:
        _backup(rel); _w(rel, text)
    return _ok("put_settings: +apply_sensor_polarity hook (after SET_TIMERS)", dry)


def cmd_apply(dry):
    print("Fix: apply_sensor_polarity в PUT /api/settings")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = fix(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a:
        import subprocess
        r = subprocess.run([sys.executable, "-c", "import ast; ast.parse(open('server/api/fastapi_app.py').read())"],
                          cwd=str(ROOT), capture_output=True, text=True)
        print(f"  {'v' if r.returncode == 0 else 'x'} fastapi_app.py: syntax")
        if r.returncode != 0: print(f"    {r.stderr[:300]}")
        print("\nДальше:")
        print("  sudo systemctl restart bowsys")
        print("  # В админке переключи FOL → Serial FBox должен показать [UDP<-] SET_POLARITY")
    return 1 if e else 0


def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov"); return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands: print("x Net bekapov"); return 1
    latest = cands[-1]
    for fp in latest.rglob("*"):
        if not fp.is_file(): continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  <- {rel}")
    return 0


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
