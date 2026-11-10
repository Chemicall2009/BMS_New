#!/usr/bin/env python3
"""Fix: заменить em-dash — на - в config.h (ошибка компиляции ESP32)."""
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
    rel = "fbox32/Fbox7/config.h"
    if not (ROOT / rel).is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = _r(rel)

    # 1. Проверим строку 56 (или любую с "ESP32_Relay_X4 —")
    m = re.search(r'(ESP32_Relay_X4\s*)—(\s*4 реле)', text)
    if not m:
        print(f"  = 'ESP32_Relay_X4 —' not found (уже исправлено?)")
        return 0, 1, 0

    # 2. Проверим, есть ли // перед строкой
    line_start = text.rfind('\n', 0, m.start()) + 1
    line = text[line_start:text.find('\n', m.start())]
    if not line.lstrip().startswith('//'):
        print(f"  ! строка {line[:60]}… — НЕ начинается с //")
        # Добавим // в начало
        indent = len(line) - len(line.lstrip())
        text = text[:line_start + indent] + '// ' + text[line_start + indent:]
        print(f"  v + '// ' перед строкой")
    else:
        print(f"  i строка начинается с // — эм-даш в комментарии")

    # 3. Заменим em-dash на обычный дефис
    n = 0
    for dash, name in [
        ('—', 'em-dash U+2014'),
        ('–', 'en-dash U+2013'),
        ('−', 'minus U+2212'),
    ]:
        cnt = text.count(dash)
        if cnt:
            text = text.replace(dash, '-')
            print(f"  v заменено {cnt} × {name}")
            n += cnt

    if n == 0:
        print(f"  ! ни em-dash, ни en-dash не найдено")

    if not dry:
        _backup(rel); _w(rel, text)
    return 1, 0, 0


def cmd_apply(dry):
    print("Fix em-dash в config.h")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = fix(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a:
        print("\nДальше:")
        print("  arduino-cli compile --fqbn esp32:esp32:esp32 --build-path /tmp/fboxbuild fbox32/Fbox7")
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
