#!/usr/bin/env python3
"""Fix: перенести _pol* объявления перед первым использованием (handleServerCommand)."""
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

    # ── 1. Найти блок "// ─── v6.5.0: runtime polarity (NVS) ───" и вырезать ──
    m = re.search(
        r'\n// ─── v6\.5\.0: runtime polarity \(NVS\) ───\n'
        r'int _polBD1[\s\S]*?void _reattachInterrupts\(\)\s*\{[\s\S]*?\n\}\n',
        text
    )
    if not m:
        print(f"  x polarity block not found (already fixed?)"); return 0, 1, 0
    block = m.group(0)
    text_no_block = text[:m.start()] + text[m.end():]

    # ── 2. Найти место для вставки: после последнего #include ──
    inc_matches = list(re.finditer(r'^#include\s+[<"][^>"]+[>"]', text_no_block, re.MULTILINE))
    if not inc_matches:
        print(f"  x no #include found"); return 0, 0, 1
    insert_pos = inc_matches[-1].end()
    # захватим перевод строки
    nl = text_no_block.find("\n", insert_pos)
    if nl != -1:
        insert_pos = nl + 1

    # ── 3. Вставить блок ──
    new_text = text_no_block[:insert_pos] + block + text_no_block[insert_pos:]

    # ── 4. Проверка: _polBD1 должен быть ДО первого использования ──
    decl_pos = new_text.find("int _polBD1")
    use_pos = new_text.find("_polBD1 ?")
    if decl_pos == -1 or use_pos == -1:
        print(f"  x sanity check failed"); return 0, 0, 1
    if decl_pos > use_pos:
        print(f"  x decl still after use ({decl_pos} > {use_pos})"); return 0, 0, 1

    print(f"  v moved polarity block: was line ~1182, now offset {decl_pos} (before use at {use_pos})")

    # ── 5. Brace sanity ──
    if new_text.count("{") != new_text.count("}"):
        print(f"  ! brace mismatch: {{={new_text.count('{')} }}={new_text.count('}')}")
        return 0, 0, 1

    if not dry:
        _backup(rel); _w(rel, new_text)
    return 1, 0, 0


def cmd_apply(dry):
    print("Move polarity declarations before handleServerCommand")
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
