#!/usr/bin/env python3
"""Fix: добавить "firmware" в tab type + render block (flexible anchor)."""
from __future__ import annotations
import re, shutil, sys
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
    rel = "src/modules/Equipment/EquipmentPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    applied = 0

    # 1. Tab type
    if '"wizard" | "firmware"' in text:
        print("  = tab type уже с firmware")
    else:
        # Точное совпадение
        old = '"timers" | "wizard">'
        new = '"timers" | "wizard" | "firmware">'
        if old in text:
            text = text.replace(old, new, 1)
            print("  v tab type: +firmware")
            applied += 1
        else:
            # Fallback — только "wizard"> перед ("overview")
            m = re.search(r'"wizard">\("overview"\)', text)
            if m:
                text = text[:m.start()] + '"wizard" | "firmware">("overview")' + text[m.end():]
                print("  v tab type: +firmware (fallback)")
                applied += 1
            else:
                print("  ! tab type anchor не найден")

    # 2. Render block
    if 'activeSubTab === "firmware"' in text:
        print("  = render block уже есть")
    else:
        # Flexible anchor — любой отступ
        m = re.search(r'\n([ \t]+)\{activeSubTab === "timers" && \(', text)
        if m:
            ind = m.group(1)
            block = (
                f'\n{ind}{{activeSubTab === "firmware" && (\n'
                f'{ind}  <motion.div key="firmware" initial={{{{ opacity: 0, y: 10 }}}} animate={{{{ opacity: 1, y: 0 }}}} exit={{{{ opacity: 0, y: -10 }}}}>\n'
                f'{ind}    <FirmwarePanel />\n'
                f'{ind}  </motion.div>\n'
                f'{ind})}}\n'
            )
            text = text[:m.start()] + block + text[m.start():]
            print(f"  v render block (indent={len(ind)})")
            applied += 1
        else:
            # Fallback — перед wizard
            m2 = re.search(r'\n([ \t]+)\{activeSubTab === "wizard" && \(', text)
            if m2:
                ind = m2.group(1)
                block = (
                    f'\n{ind}{{activeSubTab === "firmware" && (\n'
                    f'{ind}  <motion.div key="firmware" initial={{{{ opacity: 0, y: 10 }}}} animate={{{{ opacity: 1, y: 0 }}}} exit={{{{ opacity: 0, y: -10 }}}}>\n'
                    f'{ind}    <FirmwarePanel />\n'
                    f'{ind}  </motion.div>\n'
                    f'{ind})}}\n'
                )
                text = text[:m2.start()] + block + text[m2.start():]
                print(f"  v render block (before wizard, indent={len(ind)})")
                applied += 1
            else:
                print("  ! render block anchor не найден")

    if not dry and applied > 0:
        _backup(rel)
        p.write_text(text, encoding="utf-8")

    # Verify
    print("\n  Проверка:")
    checks = {
        "import FirmwarePanel":  "from \"./FirmwarePanel\"" in text,
        "tab type firmware":     '"wizard" | "firmware"' in text,
        "tab button":            'setActiveSubTab("firmware")' in text,
        "render block":          'activeSubTab === "firmware"' in text,
    }
    for k, v in checks.items():
        print(f"    {'v' if v else 'x'} {k}")

    if not all(checks.values()):
        print("\n  ⚠️ Есть непройденные проверки — покажи вывод.")

    return (1 if applied else 0), 0, 0


def main(dry):
    print("Fix firmware tabs — tab type + render block")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = fix(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . x {e} oshibok")
    if not dry and a > 0:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")
    return 0 if e == 0 else 1


if __name__ == "__main__":
    sys.exit(main("--dry-run" in sys.argv))
