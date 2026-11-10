#!/usr/bin/env python3
"""BoWSys - soft memes (pog, headshot, noscope) во все режимы. fatality - только adult."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS
REL = "src/modules/TvPanel/TvPanel.tsx"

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


# ─── Старые / новые строки EFFECT_VARIANTS ────────────────────────────
# Добавляем pog в FOUL/GUTTER/MISS/SPLIT, headshot+noscope в STRIKE
EV_OLD_STRIKE = 'STRIKE:    ["shockwave", "rays", "lightning", "confetti", "starburst", "supernova", "prism", "aurora", "bullet", "crossbow", "sniper-scope", "shuriken"],'
EV_NEW_STRIKE = 'STRIKE:    ["shockwave", "rays", "lightning", "confetti", "starburst", "supernova", "prism", "aurora", "bullet", "crossbow", "sniper-scope", "shuriken", "headshot", "noscope"],'

EV_OLD_FOUL = 'FOUL:      ["shake", "glitch", "vignette", "flash-red", "crack", "freeze", "spotlight", "earthquake", "lava-pour", "boxing-glove", "fist-punch", "skull-rain", "boo-rain", "crying"],'
EV_NEW_FOUL = 'FOUL:      ["shake", "glitch", "vignette", "flash-red", "crack", "freeze", "spotlight", "earthquake", "lava-pour", "boxing-glove", "fist-punch", "skull-rain", "boo-rain", "crying", "pog"],'

EV_OLD_GUTTER = 'GUTTER:    ["slowmo", "crack", "glitch", "vignette", "flash-red", "freeze", "spotlight", "boo-rain", "crying", "fist-punch", "tsunami"],'
EV_NEW_GUTTER = 'GUTTER:    ["slowmo", "crack", "glitch", "vignette", "flash-red", "freeze", "spotlight", "boo-rain", "crying", "fist-punch", "tsunami", "pog"],'

EV_OLD_MISS = 'MISS:      ["vignette", "glitch", "slowmo", "crack", "flash-red", "freeze", "spotlight", "boo-rain", "crying", "earthquake"],'
EV_NEW_MISS = 'MISS:      ["vignette", "glitch", "slowmo", "crack", "flash-red", "freeze", "spotlight", "boo-rain", "crying", "earthquake", "pog"],'

EV_OLD_SPLIT = 'SPLIT:     ["crack", "slashes", "glitch", "rings", "vignette", "freeze", "electric", "shuriken", "axe"],'
EV_NEW_SPLIT = 'SPLIT:     ["crack", "slashes", "glitch", "rings", "vignette", "freeze", "electric", "shuriken", "axe", "pog"],'

# ADULT: убираем soft memes, оставляем только fatality
ADULT_OLD = '''const ADULT_EFFECT_VARIANTS: Partial<Record<string, string[]>> = {
  STRIKE:  ["headshot", "noscope"],
  TURKEY:  ["fatality"],
  QUAD:    ["fatality"],
  PERFECT: ["fatality"],
  FOUL:    ["pog"],
  GUTTER:  ["pog"],
  MISS:    ["pog"],
  SPLIT:   ["pog"],
};'''

ADULT_NEW = '''// Только "жёсткие" мемы (кровь/жестокость) — остаются под защитой 18+.
// Soft memes (headshot, noscope, pog) перенесены в обычные EFFECT_VARIANTS.
const ADULT_EFFECT_VARIANTS: Partial<Record<string, string[]>> = {
  TURKEY:  ["fatality"],
  QUAD:    ["fatality"],
  PERFECT: ["fatality"],
};'''


def patch_soft_memes(dry):
    text = _r(REL)
    applied = 0

    # STRIKE + headshot + noscope
    if "headshot" in text.split("const EFFECT_VARIANTS")[1].split("};")[0]:
        print("  = STRIKE уже содержит headshot")
    elif EV_OLD_STRIKE in text:
        text = text.replace(EV_OLD_STRIKE, EV_NEW_STRIKE, 1)
        print(f"  {'~' if dry else 'v'} STRIKE: +headshot +noscope")
        applied += 1
    else:
        print("  x STRIKE line не найдена (изменилась?)")

    # FOUL + pog
    if EV_OLD_FOUL in text:
        text = text.replace(EV_OLD_FOUL, EV_NEW_FOUL, 1)
        print(f"  {'~' if dry else 'v'} FOUL: +pog")
        applied += 1

    # GUTTER + pog
    if EV_OLD_GUTTER in text:
        text = text.replace(EV_OLD_GUTTER, EV_NEW_GUTTER, 1)
        print(f"  {'~' if dry else 'v'} GUTTER: +pog")
        applied += 1

    # MISS + pog
    if EV_OLD_MISS in text:
        text = text.replace(EV_OLD_MISS, EV_NEW_MISS, 1)
        print(f"  {'~' if dry else 'v'} MISS: +pog")
        applied += 1

    # SPLIT + pog
    if EV_OLD_SPLIT in text:
        text = text.replace(EV_OLD_SPLIT, EV_NEW_SPLIT, 1)
        print(f"  {'~' if dry else 'v'} SPLIT: +pog")
        applied += 1

    # ADULT: убрать soft memes
    if ADULT_OLD in text:
        text = text.replace(ADULT_OLD, ADULT_NEW, 1)
        print(f"  {'~' if dry else 'v'} ADULT_EFFECT_VARIANTS: только fatality")
        applied += 1

    if applied and not dry:
        _backup(REL); _w(REL, text)
    return (1 if applied else 0), 0, 0


def cmd_apply(dry):
    print("BoWSys - soft memes → все режимы")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = patch_soft_memes(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")

    if not dry and a:
        print(f"\nBackup: {BACKUP_DIR}")
        print(f"Otkat:  python3 {Path(__file__).name} --revert")
        print("\nПроверка:")
        print("  Переключи дорожку на standard → сделай фол → должен появиться 'pog' (😲)")
        print("  Переключи на standard → страйк → headshot/noscope")
        print("  Переключи на adult → страйк → + возможно fatality при PERFECT/TURKEY/QUAD")
        print("  fatality НЕ сработает в standard/kids")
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
