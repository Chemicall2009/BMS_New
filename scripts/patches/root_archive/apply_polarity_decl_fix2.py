#!/usr/bin/env python3
"""Fix v2: forward declarations для prefs и ISR перед блоком полярности."""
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
    rel = "fbox32/Fbox7/Fbox7.ino"
    if not (ROOT / rel).is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = _r(rel)

    # Проверим, не вставлены ли уже forward declarations
    if "// v6.5.0: forward declarations для polarity блока" in text:
        print(f"  = forward declarations уже есть"); return 0, 1, 0

    # Найти начало polarity блока ("// ─── v6.5.0: runtime polarity (NVS) ───")
    m = re.search(r'\n(// ─── v6\.5\.0: runtime polarity \(NVS\) ───\n)', text)
    if not m:
        print(f"  x polarity block not found"); return 0, 0, 1

    # Вставить forward declarations ПЕРЕД блоком
    fwd = (
        '\n// v6.5.0: forward declarations для polarity блока\n'
        'extern Preferences prefs;\n'
        'void isrBD1(); void isrBD2(); void isrFOL(); void isr2ND();\n'
    )
    text = text[:m.start()] + fwd + text[m.start():]

    # Brace sanity
    if text.count("{") != text.count("}"):
        print(f"  x brace mismatch: {{={text.count('{')} }}={text.count('}')}")
        return 0, 0, 1

    print(f"  v inserted forward declarations before polarity block")

    # Дополнительно: проверим, объявлен ли prefs где-то в файле
    # (если нет — extern не поможет, но это будет уже другая ошибка)
    if "Preferences prefs" not in text and "Preferences  prefs" not in text:
        print(f"  ! 'Preferences prefs' definition not found — может понадобиться отдельный fix")
        # Попробуем добавить определение prefs тоже
        # Ищем где-нибудь глобал prefs — может, он в namespace или в другом файле
        # Тогда extern не сработает. Но сначала попробуем.
        if "Preferences" in text:
            print(f"  i 'Preferences' упоминается в файле, но без объявления prefs")
        else:
            print(f"  i 'Preferences' вообще нет в файле — возможно, надо добавить #include <Preferences.h> (уже есть) + Preferences prefs;")

    if not dry:
        _backup(rel); _w(rel, text)
    return 1, 0, 0


def cmd_apply(dry):
    print("Fix v2: forward decl prefs + ISR")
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
