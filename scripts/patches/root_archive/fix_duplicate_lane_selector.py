#!/usr/bin/env python3
"""BoWSys - убрать дубликаты LaneThemeSelector / setLaneTheme в AdminPanel.tsx."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS
REL = "src/modules/Admin/AdminPanel.tsx"

def _remove_js_block(text: str, start: int) -> tuple[str, int]:
    """Удалить {} блок JS начиная с позиции. Возвращает (новый_текст, удалённая_длина)."""
    # Найти первый {
    i = text.find("{", start)
    if i < 0: return text, 0
    depth = 1
    j = i + 1
    while j < len(text) and depth > 0:
        c = text[j]
        if c == "{": depth += 1
        elif c == "}": depth -= 1
        j += 1
    # После закрывающей } — может быть ;
    if j < len(text) and text[j] == ";": j += 1
    # Включаем всю строку перед start (от начала строки)
    line_start = text.rfind("\n", 0, start) + 1
    # И захватываем до начала следующей строки
    line_end = text.find("\n", j)
    if line_end < 0: line_end = j
    return text[:line_start] + text[line_end+1:], (line_end + 1 - line_start)


def find_all(text: str, pattern: str) -> list[tuple[int, int]]:
    return [(m.start(), m.end()) for m in re.finditer(pattern, text, re.MULTILINE)]


def cmd_apply(dry):
    p = ROOT / REL
    if not p.is_file():
        print(f"x {REL} not found"); return 1
    text = p.read_text(encoding="utf-8")
    original = text

    # 1. Найти все объявления LaneThemeSelector
    #    - `export const LaneThemeSelector = (` — старая (удалить)
    #    - `function LaneThemeSelector` — новая (оставить)
    #    - `const LaneThemeSelector = (` — если без export
    old_pat = re.compile(r'(?:export\s+)?const\s+LaneThemeSelector\s*=\s*', re.MULTILINE)
    old_decls = list(old_pat.finditer(text))
    new_pat = re.compile(r'^function\s+LaneThemeSelector\s*\(', re.MULTILINE)
    new_decls = list(new_pat.finditer(text))

    print(f"  найдено: export const LaneThemeSelector = {len(old_decls)}, function LaneThemeSelector = {len(new_decls)}")

    # Стратегия: оставить ОДИН. Предпочтительно `function` (мой новый).
    # Если есть `function` — удалить ВСЕ `const` объявления.
    # Если нет `function` — оставить первый `const`, удалить остальные.

    if new_decls:
        # Удаляем все const-объявления (в обратном порядке, чтобы позиции не сбились)
        removed = 0
        for m in reversed(old_decls):
            new_text, nlen = _remove_js_block(text, m.start())
            text = new_text
            removed += 1
        print(f"  v удалено {removed} старых LaneThemeSelector (const)")
    elif len(old_decls) > 1:
        # Нет function, но несколько const — оставить первый
        for m in reversed(old_decls[1:]):
            new_text, _ = _remove_js_block(text, m.start())
            text = new_text
        print(f"  v удалено {len(old_decls)-1} дубликатов LaneThemeSelector")
    else:
        print(f"  = LaneThemeSelector: дубликатов нет")

    # 2. Аналогично setLaneTheme
    old_set_pat = re.compile(r'(?:export\s+)?(?:async\s+)?function\s+setLaneTheme\s*\(', re.MULTILINE)
    const_set_pat = re.compile(r'(?:export\s+)?const\s+setLaneTheme\s*=\s*', re.MULTILINE)
    func_decls = list(old_set_pat.finditer(text))
    const_decls = list(const_set_pat.finditer(text))
    print(f"  найдено: function setLaneTheme = {len(func_decls)}, const setLaneTheme = {len(const_decls)}")

    if func_decls:
        # Оставить первую function, удалить остальные function и все const
        for m in reversed(func_decls[1:]):
            new_text, _ = _remove_js_block(text, m.start())
            text = new_text
        for m in reversed(const_decls):
            new_text, _ = _remove_js_block(text, m.start())
            text = new_text
        print(f"  v setLaneTheme: оставлена одна function, удалено остальное")
    elif len(const_decls) > 1:
        for m in reversed(const_decls[1:]):
            new_text, _ = _remove_js_block(text, m.start())
            text = new_text
        print(f"  v setLaneTheme: удалено {len(const_decls)-1} дубликатов")
    else:
        print(f"  = setLaneTheme: дубликатов нет")

    # 3. Финальная проверка — сколько объявлений каждого
    final_old = len(list(old_pat.finditer(text)))
    final_new = len(list(new_pat.finditer(text)))
    final_set_f = len(list(old_set_pat.finditer(text)))
    final_set_c = len(list(const_set_pat.finditer(text)))
    print(f"  после фикса: LaneThemeSelector function={final_new}, const={final_old}; setLaneTheme function={final_set_f}, const={final_set_c}")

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
    else:
        print(f"  = {REL}: изменений нет")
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
