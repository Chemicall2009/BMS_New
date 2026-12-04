#!/usr/bin/env python3
"""Fix: убрать helper _require_shot_controller, заменить на прямой app.state доступ."""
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
    applied = 0

    # 1. Заменить `await _require_shot_controller().handle_event(...)` 
    #    на прямой `await _sc.handle_event(...)` с локальной проверкой в начале endpoint'а.
    #    Но проще — оставить как expression через lambda-получение:
    #    `await (getattr(app.state, 'shot_controller', None) or _raise_sc_missing()).handle_event(...)`
    #    Ещё проще — сделать helper НЕ через `def`, а через `_get_sc = lambda: ...`
    #    Или — вставить `_require_shot_controller` В НАЧАЛО create_app.

    # Найдём все использования
    uses = re.findall(r'_require_shot_controller\(\)', text)
    if not uses:
        print(f"  = no _require_shot_controller usages")
        return 0, 1, 0
    print(f"  i found {len(uses)} usages of _require_shot_controller()")

    # Найти create_app и его начало
    ca_m = re.search(r'def create_app\([\s\S]*?\)\s*->\s*FastAPI:\s*\n', text)
    if not ca_m:
        print(f"  x create_app signature not found"); return 0, 0, 1
    ca_start = ca_m.end()

    # Проверим, что helper УЖЕ определён внутри create_app
    helper_def = re.search(r'\n(    )def _require_shot_controller\(\):', text)
    if helper_def:
        # Определён. Проверим — внутри ли create_app (отступ 4) и до первого использования
        first_use = text.find('_require_shot_controller()', ca_start)
        if helper_def.start() > first_use:
            print(f"  ! helper определён ПОСЛЕ использования — перемещаем в начало create_app")
            # Вырежем helper блок
            # Найти конец: до "\n\n    def " или "\n\n    # " на том же уровне (4 пробела)
            helper_end_m = re.search(r'\n\n(?=    (?:def |# |@))', text[helper_def.start()+1:])
            if helper_end_m:
                helper_end = helper_def.start() + 1 + helper_end_m.start()
            else:
                # до конца следующего def
                nm = re.search(r'\n    def ', text[helper_def.end():])
                helper_end = helper_def.end() + (nm.start() if nm else 500)
            helper_block = text[helper_def.start():helper_end]
            text = text[:helper_def.start()] + text[helper_end:]
            # Вставить в начало create_app
            insert_at = ca_start
            text = text[:insert_at] + helper_block + "\n" + text[insert_at:]
            print(f"  v helper moved to top of create_app")
            applied += 1
        else:
            print(f"  = helper already before first use (line {helper_def.start()}, first use {first_use})")
    else:
        # Не определён — определим в начале create_app
        print(f"  ! helper not defined — inserting at top of create_app")
        helper_block = (
            "\n    # v5.5.0-fix: shot_controller access helper\n"
            "    def _require_shot_controller():\n"
            "        _sc = getattr(app.state, 'shot_controller', None)\n"
            "        if _sc is None:\n"
            "            raise HTTPException(500, 'shot_controller not initialized')\n"
            "        return _sc\n"
        )
        text = text[:ca_start] + helper_block + text[ca_start:]
        print(f"  v helper inserted at start of create_app")
        applied += 1

    # Проверим итоговый порядок
    hd = text.find("def _require_shot_controller")
    fu = text.find("_require_shot_controller()", hd + 30 if hd >= 0 else 0)
    if hd < 0 or fu < 0:
        print(f"  x after fix: helper or use missing")
        return 0, 0, 1
    if hd > fu:
        print(f"  x STILL: def at {hd} > use at {fu}")
        return 0, 0, 1
    print(f"  v order OK: def {hd} < use {fu}")

    # Синтаксис
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        print(f"  x syntax: {e}")
        return 0, 0, 1

    if not dry:
        _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


def cmd_apply(dry):
    print("Fix _require_shot_controller order")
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
