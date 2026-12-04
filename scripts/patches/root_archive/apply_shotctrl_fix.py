#!/usr/bin/env python3
"""Fix: shot_ctrl → shot_controller в /api/debug endpoints."""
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
    rel = "server/api/fastapi_app.py"
    if not (ROOT / rel).is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = _r(rel)

    # Проверим, как называется параметр в create_app
    m = re.search(r'def create_app\s*\([^)]*\)', text)
    if not m:
        print(f"  x create_app not found"); return 0, 0, 1
    sig = m.group(0)
    # Ищем имя аргумента
    if "shot_controller:" in sig or "shot_controller=" in sig or "shot_controller," in sig:
        param_name = "shot_controller"
    elif "shot_ctrl:" in sig or "shot_ctrl=" in sig or "shot_ctrl," in sig:
        param_name = "shot_ctrl"
    else:
        # Ищем любое имя с "shot"
        sm = re.search(r'\b(shot_\w+)\b', sig)
        param_name = sm.group(1) if sm else None
    if not param_name:
        print(f"  x cannot determine shot param name in create_app")
        print(f"    signature: {sig[:200]}")
        return 0, 0, 1
    print(f"  i create_app param: {param_name}")

    # Заменим неверные ссылки на правильное имя
    # Ищем "shot_ctrl" только там, где оно встречается как переменная (не как часть другого имени)
    bad_name = None
    if param_name == "shot_controller" and "shot_ctrl" in text:
        bad_name = "shot_ctrl"
    elif param_name == "shot_ctrl" and "shot_controller" in text:
        bad_name = "shot_controller"

    if not bad_name:
        print(f"  = no mismatch detected")
        return 0, 1, 0

    # Точечные замены внутри endpoint'ов (всё после "async def debug_" блоков)
    # Заменяем только bare "shot_ctrl." / "shot_ctrl[" / "shot_ctrl)"
    # (не "shot_controller" — если он в тексте как часть)
    patterns = [
        (rf'\b{bad_name}\.handle_event\b', f'{param_name}.handle_event'),
        (rf'\b{bad_name}\.state_mgr\b', f'{param_name}.state_mgr'),
        (rf'\b{bad_name}\.camera_client\b', f'{param_name}.camera_client'),
        (rf'\b{bad_name}\.udp_sender\b', f'{param_name}.udp_sender'),
        (rf'\b{bad_name}\.registry_mgr\b', f'{param_name}.registry_mgr'),
        (rf'\b{bad_name}\.config\b', f'{param_name}.config'),
    ]
    n = 0
    for pat, repl in patterns:
        text, c = re.subn(pat, repl, text)
        if c: n += c

    if n == 0:
        print(f"  x no matches for {bad_name} replacements (still broken?)")
        return 0, 0, 1

    print(f"  v replaced {n} occurrences: {bad_name} → {param_name}")

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        print(f"  x syntax after replace: {e}")
        return 0, 0, 1

    if not dry:
        _backup(rel); _w(rel, text)
    return 1, 0, 0


def cmd_apply(dry):
    print("Fix shot_ctrl → shot_controller")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = fix(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a:
        print("\nДальше:")
        print("  sudo systemctl restart bowsys")
        print("  sleep 3")
        print("  curl -s -X POST http://127.0.0.1:3000/api/debug/lanes/1/inject -H 'Content-Type: application/json' -d '{\"event\":\"FOL_DETECTED\",\"params\":{\"_sim\":1},\"dry_run\":true}'")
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
