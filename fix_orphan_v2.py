#!/usr/bin/env python3
"""BoWSys - удалить orphan body от старого LaneThemeSelector (line-based)."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS
REL = "src/modules/Admin/AdminPanel.tsx"


def cmd_apply(dry):
    p = ROOT / REL
    if not p.is_file():
        print(f"x {REL} not found"); return 1

    # Сырой текст и разделитель строк
    text = p.read_text(encoding="utf-8")
    crlf = "\r\n" in text
    nl = "\r\n" if crlf else "\n"
    lines = text.split(nl)
    print(f"  file: {len(lines)} lines, line-sep: {'CRLF' if crlf else 'LF'}")

    # Найти `const themes = [` и следующий `};` (line-based)
    start = None
    end = None
    for i, line in enumerate(lines):
        s = line.strip()
        if start is None and re.match(r'^const themes\s*=\s*\[', s):
            start = i
            print(f"  found 'const themes = [' at line {i+1}: {line.strip()[:60]!r}")
        elif start is not None and s == '};':
            end = i
            print(f"  found orphan '}};' at line {i+1}")
            break

    if start is None:
        print("  = 'const themes = [' не найден — orphan уже удалён?")
        return 0
    if end is None:
        print("  x orphan '};' не найден после 'const themes = ['. Показываю 40 строк после:")
        for ln in range(start, min(start+40, len(lines))):
            print(f"    {ln+1}: {lines[ln]}")
        return 1

    # Удалить диапазон [start, end] inclusive
    removed = lines[start:end+1]
    print(f"  удаляю: строки {start+1}..{end+1} ({len(removed)} строк)")
    print(f"    первая: {removed[0].strip()[:70]!r}")
    print(f"    последняя: {removed[-1]!r}")

    new_lines = lines[:start] + lines[end+1:]
    new_text = nl.join(new_lines)

    # Проверить баланс фигурных скобок (упрощённо)
    depth = 0
    in_str = None
    escape = False
    for c in new_text:
        if escape:
            escape = False; continue
        if c == '\\':
            escape = True; continue
        if in_str:
            if c == in_str: in_str = None
            continue
        if c in '"\'':
            in_str = c; continue
        if c == '{': depth += 1
        elif c == '}': depth -= 1
    print(f"  баланс фигурных скобок: {depth} (норма = 0)")

    # Проверка: не осталось ли orphan `const themes`
    leftover = sum(1 for l in new_lines if l.strip().startswith('const themes'))
    print(f"  остатков 'const themes': {leftover}")

    # LaneThemeSelector: должно быть 1 объявление + 1 использование
    decls = sum(1 for l in new_lines if 'function LaneThemeSelector' in l)
    uses = sum(1 for l in new_lines if '<LaneThemeSelector' in l)
    print(f"  LaneThemeSelector: объявлений={decls}, использований={uses}")

    if new_text != text:
        if dry:
            print(f"  ~ DRY-RUN: {REL} не изменён")
        else:
            dst = BACKUP_DIR / REL
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(p, dst)
            p.write_text(new_text, encoding="utf-8")
            print(f"  v {REL} записан")
            print(f"  Backup: {BACKUP_DIR}")
    return 0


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
