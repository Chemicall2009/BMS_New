#!/usr/bin/env python3
"""Fix: +4 темы в AdminPanel LANE_THEMES и inline list."""
from __future__ import annotations
import re, shutil
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

NEW_IDS = ["leather", "paper", "circuit", "mechanism"]

def fix(dry):
    rel = "src/modules/Admin/AdminPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    applied = 0

    # Проверка — уже есть?
    if all(f'"{tid}"' in text for tid in NEW_IDS):
        print("  = все 4 уже есть в AdminPanel")
        return 0, 1, 0

    # 1. LANE_THEMES массив (строка 101-102)
    # Ищем `const LANE_THEMES = [` ... `];`
    m_arr = re.search(r'const\s+LANE_THEMES\s*=\s*\[([\s\S]*?)\];', text)
    if m_arr:
        arr_body = m_arr.group(1)
        missing_in_arr = [t for t in NEW_IDS if f'"{t}"' not in arr_body]
        if missing_in_arr:
            # Добавить в конец массива
            added = ",\n  " + ", ".join(f'"{t}"' for t in missing_in_arr)
            new_body = arr_body.rstrip().rstrip(',') + added
            text = text[:m_arr.start(1)] + new_body + text[m_arr.end(1):]
            print(f"  v LANE_THEMES: +{', '.join(missing_in_arr)}")
            applied += 1
    else:
        print("  ! LANE_THEMES не найден")

    # 2. Inline list (строка 1091) — массив внутри .map
    # Ищем `["modern-dark", ..., "popit"].map`
    m_inline = re.search(r'(\["modern-dark"[^\]]*"popit"\])(\.map)', text)
    if m_inline:
        inline = m_inline.group(1)
        missing_in_inline = [t for t in NEW_IDS if f'"{t}"' not in inline]
        if missing_in_inline:
            added = ", " + ", ".join(f'"{t}"' for t in missing_in_inline)
            new_inline = inline[:-1] + added + "]"
            text = text[:m_inline.start(1)] + new_inline + text[m_inline.end(1):]
            print(f"  v inline list: +{', '.join(missing_in_inline)}")
            applied += 1
    else:
        print("  ! inline list не найден")

    if applied == 0:
        return 0, 1, 0
    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return (1 if applied else 0), 0, 0

if __name__ == "__main__":
    import sys
    dry = "--dry-run" in sys.argv
    print(f"Fix AdminPanel — 4 темы  ({'DRY-RUN' if dry else 'APPLY'})")
    print("-" * 72)
    a, s, e = fix(dry)
    print(f"Itogo: v {a} . = {s} . x {e}")
