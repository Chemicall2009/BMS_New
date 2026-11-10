#!/usr/bin/env python3
"""Fix: явно вставить {activeSubTab === "firmware" && (<FirmwarePanel />)}."""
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

    # Уже есть?
    if re.search(r'\{activeSubTab === "firmware" &&', text):
        print("  = render block уже есть")
        return 0, 1, 0

    # Ищем anchor — {activeSubTab === "timers" && (
    m = re.search(r'\n([ \t]+)\{activeSubTab === "timers" && \(', text)
    if m:
        ind = m.group(1)
        insert_pos = m.start()
        print(f"  i anchor: timers, indent={len(ind)}")
    else:
        # Fallback — перед wizard
        m = re.search(r'\n([ \t]+)\{activeSubTab === "wizard" && \(', text)
        if m:
            ind = m.group(1)
            insert_pos = m.start()
            print(f"  i anchor: wizard, indent={len(ind)}")
        else:
            # Fallback — перед overview
            m = re.search(r'\n([ \t]+)\{activeSubTab === "overview" && \(', text)
            if m:
                ind = m.group(1)
                insert_pos = m.start()
                print(f"  i anchor: overview, indent={len(ind)}")
            else:
                print("  ! не нашли ни одного {activeSubTab === ...} anchor")
                return 0, 0, 1

    # Вставляем ПЕРЕД anchor (не перед "{" — а перед строкой, где начинается {activeSubTab)
    block = (
        f'\n{ind}{{activeSubTab === "firmware" && (\n'
        f'{ind}  <motion.div key="firmware" initial={{{{ opacity: 0, y: 10 }}}} animate={{{{ opacity: 1, y: 0 }}}} exit={{{{ opacity: 0, y: -10 }}}}>\n'
        f'{ind}    <FirmwarePanel />\n'
        f'{ind}  </motion.div>\n'
        f'{ind})}}\n'
    )
    text = text[:insert_pos] + block + text[insert_pos:]

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    print(f"  v render block вставлен (indent={len(ind)})")
    return 1, 0, 0

def main(dry):
    print("Fix firmware render block (final)")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = fix(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a > 0:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")
    return 0 if e == 0 else 1

if __name__ == "__main__":
    sys.exit(main("--dry-run" in sys.argv))
