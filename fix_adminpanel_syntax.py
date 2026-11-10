#!/usr/bin/env python3
"""BoWSys - починить AdminPanel.tsx (убрать сломанную вставку)."""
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

    text = p.read_text(encoding="utf-8")
    original = text

    # 1. Конкретная сломанная строка
    broken = 'className="flex items-cente"admin-lane-card-fix", r gap-1"'
    fixed = 'className="flex items-center gap-1"'
    if broken in text:
        text = text.replace(broken, fixed, 1)
        print(f"  v удалена сломанная вставка в flex items-center")
    else:
        print(f"  ? broken fragment not found")

    # 2. Проверка — есть ли ЕЩЁ сломанные admin-lane-card-fix в className-строках?
    # Ищем pattern: className="...admin-lane-card-fix..." (без {cn( перед)
    leftovers = []
    for m in re.finditer(r'className="([^"]*admin-lane-card-fix[^"]*)"', text):
        cls = m.group(1)
        # Если admin-lane-card-fix внутри нормальной строки — это норм (fallback className)
        # Но если есть "admin-lane-card-fix", (с запятой и кавычками) — сломано
        if '"admin-lane-card-fix",' in cls:
            leftovers.append((m.start(), m.group(0)))
    if leftovers:
        print(f"  x найдено ещё {len(leftovers)} сломанных вставок")
        for pos, frag in leftovers[:3]:
            print(f"    pos {pos}: {frag[:100]}")

    # 3. Убрать ВСЕ вхождения `"admin-lane-card-fix", ` в не-cn контекстах
    # (пока — просто убрать, CSS уже есть, но элемент без класса — не сломает)
    pattern = re.compile(r'(["\w-])(["\'], )?admin-lane-card-fix", ([^"\']*)')
    # Более безопасно — точечный fix известных случаев
    # Ищем `"admin-lane-card-fix", ` где перед ним НЕ cn(
    # Сложно автоматически, поэтому просто убеждаемся что syntax OK

    # 4. Проверка синтаксиса — простой подсчёт кавычек вокруг className
    # Найдём все `className="..."` с непарными кавычками
    bad_lines = []
    for i, line in enumerate(text.split("\n"), 1):
        if 'className="' in line:
            # Считаем кавычки
            q_count = line.count('"')
            if q_count % 2 != 0:
                bad_lines.append((i, line.strip()[:120]))
    if bad_lines:
        print(f"  x найдено {len(bad_lines)} строк с непарными кавычками:")
        for ln, frag in bad_lines[:5]:
            print(f"    строка {ln}: {frag}")
    else:
        print(f"  v кавычки в className сбалансированы")

    if text != original:
        if not dry:
            p.parent.mkdir(parents=True, exist_ok=True)
            dst = BACKUP_DIR / REL
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(p, dst)
            p.write_text(text, encoding="utf-8")
            print(f"  v {REL} записан")
            print(f"  Backup: {BACKUP_DIR}")
    else:
        print(f"  = изменений нет")

    if dry:
        print(f"  ~ DRY-RUN: {REL} не изменён")

    return 0


def cmd_revert():
    cands = sorted((BACKUP_DIR.parent).iterdir()) if BACKUP_DIR.parent.is_dir() else []
    if not cands:
        print("x Net bekapov"); return 1
    latest = cands[-1]
    print(f"Otkat iz: {latest}")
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
