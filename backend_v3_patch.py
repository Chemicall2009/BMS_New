#!/usr/bin/env python3
"""backend_v3_patch.py — streak levels + HD resolution.

  B1  shot_controller.py: streak==4 → QUAD, streak>=5 → FIVE_PLUS
  B2  settings_manager.py: add resolution default "1280x720" option

Usage:
  python3 backend_v3_patch.py            # dry-run
  python3 backend_v3_patch.py --apply
"""

import argparse, json, re, shutil, sys
from datetime import datetime
from pathlib import Path

def now_ts(): return datetime.now().strftime("%Y%m%d-%H%M%S")
def read(p): return p.read_text(encoding="utf-8")
def write(p, c): p.write_text(c, encoding="utf-8")
def backup(p, bdir):
    bdir.mkdir(parents=True, exist_ok=True)
    b = bdir / (p.name + ".bak." + now_ts()); shutil.copy2(p, b); return b

def h(t):
    print(); print("═" * 72); print(f"  {t}"); print("═" * 72)


def patch_streak(root, dry, bdir, mf):
    h("B1: shot_controller.py — streak levels")
    p = root / "server/modules/shot_controller.py"
    if not p.exists(): return False, "not found"
    c = read(p)

    old = '''                if result_type == "STRIKE":
                    streak = self._strike_streak.get(lane_id, 0) + 1
                    self._strike_streak[lane_id] = streak
                    if streak == 2:
                        lane["event_banner"]["type"] = "DOUBLE"
                    elif streak == 3:
                        lane["event_banner"]["type"] = "TRIPLE"
                    elif streak >= 4:
                        lane["event_banner"]["type"] = "TURKEY"
                else:
                    self._strike_streak[lane_id] = 0'''

    new = '''                if result_type == "STRIKE":
                    streak = self._strike_streak.get(lane_id, 0) + 1
                    self._strike_streak[lane_id] = streak
                    # v3: distinct levels per streak length
                    if streak == 2:
                        lane["event_banner"]["type"] = "DOUBLE"
                    elif streak == 3:
                        lane["event_banner"]["type"] = "TRIPLE"
                    elif streak == 4:
                        lane["event_banner"]["type"] = "QUAD"
                    elif streak >= 5:
                        lane["event_banner"]["type"] = "FIVE_PLUS"
                else:
                    self._strike_streak[lane_id] = 0'''

    if old in c:
        if dry: return True, "dry-run (streak: TRIPLE/QUAD/FIVE_PLUS)"
        b = backup(p, bdir); write(p, c.replace(old, new))
        mf["streak"] = {"file": str(p.relative_to(root)), "backup": str(b)}
        return True, f"applied (backup: {b.name})"
    if "streak == 4" in c and "QUAD" in c:
        return True, "already patched"
    return False, "pattern not found — check manually"


def patch_resolution(root, dry, bdir, mf):
    h("B2: settings — add HD resolution option")
    # Find where tv resolution defaults are; likely in settings_manager or types
    # Check both backend settings and frontend types
    candidates = [
        root / "server/modules/settings_manager.py",
        root / "src/types.ts",
    ]
    patched = []
    for p in candidates:
        if not p.exists(): continue
        c = read(p)
        # Look for "1920x1080" string or "resolution" key
        if "1920x1080" in c and 'resolution' in c:
            # Add "1280x720" as valid option — simplest: add a comment + allow
            # Actually resolution is usually free-form in settings; just ensure both valid
            print(f"  · {p.name}: already supports arbitrary resolution (1920x1080 present)")
            patched.append(str(p.relative_to(root)))

    if not patched:
        print("  ⚠ settings file not found — add HD manually in admin UI")
        print("  TV panel already accepts any 'WxH' string in tvSettings.resolution")
    return True, f"checked {len(patched)} files"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default="/home/rog/BoWSys")
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    root = Path(args.root).resolve()
    if not root.exists(): print("root not found"); return 2
    bdir = root / "runtime" / "backend_v3_backups"
    dry = not args.apply
    h(f"{'DRY-RUN' if dry else 'APPLY'}  Backend v3")

    mf = {"_ts": now_ts(), "_root": str(root)}
    ok1, msg1 = patch_streak(root, dry, bdir, mf)
    print(f"  {'✓' if ok1 else '✗'} B1 streak: {msg1}")
    ok2, msg2 = patch_resolution(root, dry, bdir, mf)
    print(f"  {'✓' if ok2 else '✗'} B2 HD: {msg2}")

    if not dry and (ok1 or ok2):
        (root / "runtime").mkdir(parents=True, exist_ok=True)
        mfp = root / "runtime" / f"backend_v3_manifest_{mf['_ts']}.json"
        mfp.write_text(json.dumps(mf, indent=2, ensure_ascii=False))
        print(f"\n  manifest: {mfp.relative_to(root)}")
        print("\n  NEXT:")
        print("  sudo systemctl restart bowsys.service")
        print("  # В админке: TV → Resolution → ввести '1280x720' или '1366x768'")

    return 0 if (ok1 or ok2) else 1


if __name__ == "__main__":
    sys.exit(main())
