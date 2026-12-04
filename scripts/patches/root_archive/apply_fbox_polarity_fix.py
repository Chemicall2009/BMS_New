#!/usr/bin/env python3
"""Fix: config.h missing PIN_BD_ACTIVE_LEVEL / PIN_FOL_ACTIVE_LEVEL defines."""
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


def patch_config_h(dry):
    rel = "fbox32/Fbox7/config.h"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)

    # 0. Что уже есть?
    have_bd = bool(re.search(r'#define\s+PIN_BD_ACTIVE_LEVEL', text))
    have_fol = bool(re.search(r'#define\s+PIN_FOL_ACTIVE_LEVEL', text))
    if have_bd and have_fol:
        return _skip("config.h already has both polarity defines")

    # 1. Найти PIN_2ND (гибко по whitespace)
    m = re.search(r'#define\s+PIN_2ND\s+\d+', text)
    if not m:
        return _fail("PIN_2ND define not found")
    print(f"  i PIN_2ND found: {m.group(0)!r}")
    nl = text.find("\n", m.end())
    insert_at = (nl + 1) if nl != -1 else len(text)

    # 2. Вставить блок (каждого define — отдельно, если какого-то нет)
    block_lines = [
        "",
        "// ─── ПОЛЯРНОСТЬ ВХОДОВ (FW 6.4.0) ───",
        "// NPN-оптомодуль: LED ON = фототранзистор ON = выход шунтирован на GND = LOW",
        "//   BD1/BD2 (NPN, idle LED горит)   → idle=LOW,  при шаре → HIGH, RISING",
        "//   FOL/2ND (NPN, idle LED не горит) → idle=HIGH, при + сигнале → LOW,  FALLING",
    ]
    if not have_bd:
        block_lines.append("#define PIN_BD_ACTIVE_LEVEL    HIGH   // BD1, BD2: активный = HIGH")
    if not have_fol:
        block_lines.append("#define PIN_FOL_ACTIVE_LEVEL   LOW    // FOL, 2ND: активный = LOW")
    block = "\n".join(block_lines) + "\n"
    text = text[:insert_at] + block + text[insert_at:]

    if not dry:
        _backup(rel); _w(rel, text)

    # 3. Верификация (после записи читаем с диска)
    check = _r(rel) if not dry else text
    for name in ("PIN_BD_ACTIVE_LEVEL", "PIN_FOL_ACTIVE_LEVEL"):
        if not re.search(rf'#define\s+{name}\s+(HIGH|LOW)', check):
            return _fail(f"{name} still missing")
    print(f"  v +PIN_BD_ACTIVE_LEVEL=HIGH, +PIN_FOL_ACTIVE_LEVEL=LOW")
    return 1, 0, 0


def cmd_apply(dry):
    print("BoWSys fix — config.h polarity defines")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = patch_config_h(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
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
