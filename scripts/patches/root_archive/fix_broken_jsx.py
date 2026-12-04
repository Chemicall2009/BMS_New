#!/usr/bin/env python3
"""Fix: сломанный JSX из v5.11.2 (двойной /> и потерянный ? :)."""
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

def fix(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    applied = 0

    # 1. Заменить сломанный JSX
    old_broken = '<RakeIndicator active={lane?.rake_busy || lane?.rakeBusy || Boolean(forceRakeFromUrl) || Boolean(lane?._force_rake_indicator)} /> /> : null}'
    new_correct = '{(lane?.rake_busy || lane?.rakeBusy || Boolean(forceRakeFromUrl) || Boolean(lane?._force_rake_indicator)) ? <RakeIndicator active={true} /> : null}'

    if old_broken in text:
        text = text.replace(old_broken, new_correct, 1)
        print("  v сломанный JSX → корректный")
        applied += 1
    else:
        # Fallback: найти любую строку с двумя />/>
        m_double = re.search(r'<RakeIndicator[^>]*>\s*/>\s*/>\s*:\s*null\}', text)
        if m_double:
            text = text[:m_double.start()] + new_correct + text[m_double.end():]
            print("  v (fallback) двойной /> → корректный")
            applied += 1
        else:
            print("  = сломанный JSX не найден")

    # 2. Проверить forceRakeFromUrl
    if "const forceRakeFromUrl" not in text:
        # Найти начало TvPanel
        m_fn = re.search(r'(function\s+TvPanel[^{]*\{\n)', text)
        if not m_fn:
            m_fn = re.search(r'(export\s+function\s+TvPanel[^{]*\{\n)', text)
        if not m_fn:
            m_fn = re.search(r'(export\s+const\s+TvPanel[^=]*=\s*\([^)]*\)\s*=>\s*\{\n)', text)

        if m_fn:
            inject = (
                "  // v5.11.2: тестовый режим индикатора грабель\n"
                "  const forceRakeFromUrl = (() => {\n"
                "    try {\n"
                "      const params = new URLSearchParams(window.location.search);\n"
                "      return params.get('force-rake') === '1' || params.get('force_rake') === '1';\n"
                "    } catch { return false; }\n"
                "  })();\n"
            )
            text = text[:m_fn.end()] + inject + text[m_fn.end():]
            print("  v +forceRakeFromUrl (URL param)")
            applied += 1
        else:
            print("  ! не нашли начало TvPanel — forceRakeFromUrl не добавлен")
    else:
        print("  = forceRakeFromUrl уже есть")

    # 3. Проверка скобок вокруг RakeIndicator
    m_check = re.search(r'\{\(lane\?\.rake_busy[^\n]*\?\s*<RakeIndicator[^\n]*/>\s*:\s*null\}', text)
    if m_check:
        print("  v JSX баланс OK")
    else:
        print("  ! не нашли корректный JSX после патча — проверь sed -n '2575,2585p'")

    if applied == 0:
        return 0, 1, 0

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return (1 if applied else 0), 0, 0

def main(dry):
    print("Fix: сломанный JSX из v5.11.2")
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
