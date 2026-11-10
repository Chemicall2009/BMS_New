#!/usr/bin/env python3
"""BoWSys - удалить orphan body от старого LaneThemeSelector."""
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

    # ── Найти orphan блок старого LaneThemeSelector:
    # Он начинается с "  const themes = [" (2 пробела, lowercase "themes")
    # и заканчивается на "\n  };\n" (2 пробела + };)
    # Всё между — orphan (const themes, return select, );
    m = re.search(r'\n  const themes = \[\n', text)
    if not m:
        print("  = orphan 'const themes = [' не найден — возможно уже удалён")
        return 0

    start = m.start()  # начинаем с \n перед const themes
    tail = text[m.end():]
    end_m = re.search(r'\n  \};\n', tail)
    if not end_m:
        print("  x не нашёл '\\n  };' после 'const themes = ['")
        # Показать контекст для диагностики
        ctx_start = max(0, m.start() - 100)
        ctx_end = min(len(text), m.end() + 600)
        print(f"  Контекст ({ctx_start}..{ctx_end}):")
        print(text[ctx_start:ctx_end])
        return 1

    end = m.end() + end_m.end()  # до и включая '\n  };\n'
    removed_block = text[start:end]
    print(f"  v удаляю orphan блок: {len(removed_block)} символов, {removed_block.count(chr(10))} строк")
    # Показать первые 200 и последние 100 символов для контроля
    print(f"    начало: {removed_block[:100]!r}")
    print(f"    конец:  {removed_block[-100:]!r}")

    text = text[:start] + '\n' + text[end:]

    # Проверка баланса фигурных скобок
    depth = 0
    in_str = None
    escape = False
    for c in text:
        if escape:
            escape = False
            continue
        if c == '\\':
            escape = True
            continue
        if in_str:
            if c == in_str:
                in_str = None
            continue
        if c in '"\'':
            in_str = c
            continue
        if c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
            if depth < 0:
                print(f"  ! баланс нарушен: depth={depth}")
                break
    print(f"  баланс фигурных скобок: {depth} (норма = 0)")

    # Проверить что больше не осталось "const themes"
    leftovers = len(re.findall(r'\bconst themes\s*=\s*\[', text))
    print(f"  остатков 'const themes': {leftovers} (норма = 0)")

    # Проверить что LaneThemeSelector осталось ровно 1 объявление
    decls = len(re.findall(r'function\s+LaneThemeSelector\s*\(', text))
    uses = len(re.findall(r'<LaneThemeSelector', text))
    print(f"  LaneThemeSelector: объявлений={decls}, использований={uses}")

    if text != original:
        if not dry:
            dst = BACKUP_DIR / REL
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(p, dst)
            p.write_text(text, encoding="utf-8")
            print(f"  v {REL} записан")
            print(f"  Backup: {BACKUP_DIR}")
        else:
            print(f"  ~ DRY-RUN: {REL} не изменён")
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
