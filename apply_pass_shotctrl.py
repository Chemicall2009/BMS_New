#!/usr/bin/env python3
"""Fix: добавить shot_controller= в вызов create_app в main.py."""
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


def fix(dry):
    rel = "server/main.py"
    if not (ROOT / rel).is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = _r(rel)

    # Уже есть?
    if re.search(r'create_app\([\s\S]{0,500}?shot_controller\s*=\s*shot_controller', text):
        print(f"  = already passed")
        return 0, 1, 0

    # Найдём вызов create_app( ... )
    m = re.search(r'(app\s*=\s*create_app\(\s*\n)([\s\S]*?)(\n\s*\))', text)
    if not m:
        # Более либеральный
        m = re.search(r'(create_app\(\s*\n)([\s\S]*?)(\n\s*\))', text)
    if not m:
        print(f"  x create_app call not found"); return 0, 0, 1

    args_block = m.group(2)
    # Вставим "shot_controller=shot_controller," после "session_mgr=session_mgr,"
    # или после "camera_client=camera_client," в конце
    inserted = False
    for anchor in ("session_mgr=session_mgr,", "camera_client=camera_client,", "camera_client=camera_client"):
        if anchor in args_block:
            if not anchor.endswith(","):
                replacement = anchor + ",\n        shot_controller=shot_controller,"
            else:
                replacement = anchor + "\n        shot_controller=shot_controller,"
            args_block = args_block.replace(anchor, replacement, 1)
            inserted = True
            break

    if not inserted:
        print(f"  x no anchor in create_app args (session_mgr / camera_client)")
        return 0, 0, 1

    text = text[:m.start(2)] + args_block + text[m.end(2):]

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        print(f"  x syntax: {e}"); return 0, 0, 1

    if not dry:
        _backup(rel); _w(rel, text)
    print(f"  v added shot_controller=shot_controller in create_app call")
    return 1, 0, 0


def cmd_apply(dry):
    print("Fix: pass shot_controller to create_app")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = fix(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a:
        print("\nДальше:")
        print("  sudo systemctl restart bowsys")
        print("  sleep 3")
        print("  curl -s -X POST http://127.0.0.1:3000/api/debug/lanes/1/inject \\")
        print("    -H 'Content-Type: application/json' \\")
        print("    -d '{\"event\":\"FOL_DETECTED\",\"params\":{\"_sim\":1},\"dry_run\":true}' | python3 -m json.tool")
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
