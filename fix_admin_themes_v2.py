#!/usr/bin/env python3
"""Fix v2: LANE_THEMES + inline list — единый набор 24 темы (включая new-year)."""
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

# Единый целевой набор — 24 темы (все существующие + 4 новые)
TARGET = [
    "modern-dark", "classic-wood", "neon-night", "minimal-light", "lego-classic",
    "new-year", "pro-league", "cosmic", "ocean", "cyber-neon", "royal-gold",
    "kids-pop", "matrix-green", "cartoon-modern", "kids-cartoon", "minecraft",
    "handoff", "russia", "labubu", "popit",
    "leather", "paper", "circuit", "mechanism",
]

def _make_array_lines(indent="  ", per_line=5):
    """Сформировать строки массива с переносами."""
    lines = []
    for i in range(0, len(TARGET), per_line):
        chunk = TARGET[i:i+per_line]
        parts = ", ".join(f'"{t}"' for t in chunk)
        if i + per_line < len(TARGET):
            parts += ","
        lines.append(indent + parts)
    return "\n".join(lines)

def fix(dry):
    rel = "src/modules/Admin/AdminPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    applied = 0

    # ─── 1. LANE_THEMES (с as const) ───
    m_arr = re.search(r'(const\s+LANE_THEMES\s*=\s*\[)([\s\S]*?)(\]\s*as\s*const\s*;)', text)
    if m_arr:
        arr_body = m_arr.group(2)
        # Проверить какие темы есть
        existing = set(re.findall(r'"([^"]+)"', arr_body))
        missing = [t for t in TARGET if t not in existing]
        extra = [t for t in existing if t not in TARGET]
        print(f"  i LANE_THEMES: {len(existing)} тем, нет {len(missing)}, лишних {len(extra)}")

        if missing or extra:
            new_body = "\n" + _make_array_lines() + "\n"
            text = text[:m_arr.start(2)] + new_body + text[m_arr.end(2):]
            print(f"  v LANE_THEMES: → {len(TARGET)} тем (+{len(missing)} — {len(extra)})")
            applied += 1
    else:
        # Fallback — без as const
        m_alt = re.search(r'(const\s+LANE_THEMES\s*=\s*\[)([\s\S]*?)(\];)', text)
        if m_alt:
            new_body = "\n" + _make_array_lines() + "\n"
            text = text[:m_alt.start(2)] + new_body + text[m_alt.end(2):]
            print(f"  v LANE_THEMES (без as const): → {len(TARGET)} тем")
            applied += 1
        else:
            print("  ! LANE_THEMES не найден")

    # ─── 2. Inline list в строке 1091+ (.map) ───
    # Ищем `["modern-dark", ...].map`
    m_inline = re.search(r'(\["modern-dark"[^\]]*"mechanism"\])(\.map\(\(theme\))', text)
    if m_inline:
        # Проверить new-year
        inline = m_inline.group(1)
        if '"new-year"' not in inline:
            # Добавить new-year в правильное место
            # Проще — перестроить весь массив
            new_inline = "[" + ", ".join(f'"{t}"' for t in TARGET) + "]"
            text = text[:m_inline.start(1)] + new_inline + text[m_inline.end(1):]
            print(f"  v inline list: → {len(TARGET)} тем (+new-year)")
            applied += 1
        else:
            print("  = inline list уже полный")
    else:
        # Ищем вариант без "mechanism" (если был старый 19)
        m_inline2 = re.search(r'(\["modern-dark"[^\]]*"popit"\])(\.map\(\(theme\))', text)
        if m_inline2:
            new_inline = "[" + ", ".join(f'"{t}"' for t in TARGET) + "]"
            text = text[:m_inline2.start(1)] + new_inline + text[m_inline2.end(1):]
            print(f"  v inline list (fallback): → {len(TARGET)} тем")
            applied += 1
        else:
            print("  ! inline list не найден")

    if applied == 0:
        print("  = ничего не изменено")
        return 0, 1, 0

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return (1 if applied else 0), 0, 0

def main(dry):
    print("Fix AdminPanel v2 — единый набор 24 темы")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = fix(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")
    return 0 if e == 0 else 1

if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
