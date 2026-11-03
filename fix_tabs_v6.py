#!/usr/bin/env python3
"""fix_tabs_v6.py — точный патч по фактической структуре AdminPanel."""
import re, shutil, subprocess, sys, time
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "fix_tabs_v6_backups"
BDIR.mkdir(parents=True, exist_ok=True)

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b

def read(p): return p.read_text(encoding="utf-8")
def write(p, c): p.write_text(c, encoding="utf-8")
def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)

def patch_admin():
    h("1. AdminPanel.tsx — точные str.replace")
    p = ROOT / "src/modules/Admin/AdminPanel.tsx"
    c = read(p)
    orig = c
    changes = []

    # ─── A. Union type (line 104) ─────────────────────────────────────
    old = '"settings" | "messages">("lanes")'
    new = '"settings" | "messages" | "system" | "tv-messages">("lanes")'
    if old in c and '"system"' not in c.split('useState')[1][:200] if 'useState' in c else False:
        pass  # skip complex condition
    if old in c and '| "system"' not in c:
        c = c.replace(old, new, 1)
        changes.append("union type")

    # ─── B. Titles (после line 1038) ──────────────────────────────────
    old_title = '            {adminSubTab === "settings" && "Настройки системы"}\n'
    new_title = ('            {adminSubTab === "settings" && "Настройки системы"}\n'
                 '            {adminSubTab === "system" && "Система"}\n'
                 '            {adminSubTab === "tv-messages" && "Сообщения на TV"}\n')
    if old_title in c and 'adminSubTab === "system" && "Система"' not in c:
        c = c.replace(old_title, new_title, 1)
        changes.append("titles")

    # ─── C. Renders (после line 1368) ─────────────────────────────────
    old_render = '          {adminSubTab === "messages" && <motion.div key="messages" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{renderMessagesView()}</motion.div>}\n'
    new_render = (old_render +
        '          {adminSubTab === "system" && <motion.div key="system" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><SystemPanel /></motion.div>}\n'
        '          {adminSubTab === "tv-messages" && <motion.div key="tv-msg" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><TVMessages /></motion.div>}\n')
    if old_render in c and '<SystemPanel />' not in c:
        c = c.replace(old_render, new_render, 1)
        changes.append("renders")

    # ─── D. Buttons — клонируем messages button ──────────────────────
    # Find entire messages button block
    btn_re = re.compile(
        r'(<button\s+onClick=\{\(\) => setAdminSubTab\("messages"\)\}.*?</button>)',
        re.DOTALL
    )
    m = btn_re.search(c)
    if m and 'setAdminSubTab("system")' not in c:
        orig_btn = m.group(1)
        # Clone 1: system
        sys_btn = orig_btn.replace('setAdminSubTab("messages")', 'setAdminSubTab("system")')
        sys_btn = sys_btn.replace('adminSubTab === "messages"', 'adminSubTab === "system"')
        sys_btn = sys_btn.replace('title="Сообщения"', 'title="Система"')
        sys_btn = re.sub(r'<MaterialIcon name="[^"]*" />', '<MaterialIcon name="monitor" />', sys_btn)
        # Clone 2: tv-messages
        tv_btn = orig_btn.replace('setAdminSubTab("messages")', 'setAdminSubTab("tv-messages")')
        tv_btn = tv_btn.replace('adminSubTab === "messages"', 'adminSubTab === "tv-messages"')
        tv_btn = tv_btn.replace('title="Сообщения"', 'title="TV Сообщения"')
        tv_btn = re.sub(r'<MaterialIcon name="[^"]*" />', '<MaterialIcon name="campaign" />', tv_btn)
        # Insert both after original
        insert_pos = m.end()
        c = c[:insert_pos] + '\n        ' + sys_btn + '\n        ' + tv_btn + c[insert_pos:]
        changes.append("buttons cloned")

    if c == orig:
        print("  · nothing to change"); return True

    b = backup(p)
    write(p, c)
    print(f"  ✓ changes: {', '.join(changes)}")
    print(f"  ✓ backup: {b.name}")

    # Show new buttons
    print("\n  New buttons:")
    for ln in c.splitlines():
        if 'setAdminSubTab("system")' in ln or 'setAdminSubTab("tv-messages")' in ln:
            print(f"    {ln.strip()[:100]}")
    return True

def patch_vite():
    h("2. vite.config.ts — sourcemap")
    p = ROOT / "vite.config.ts"
    c = read(p)
    if "sourcemap" in c:
        print("  · already configured"); return True
    # Anchor: "return {" inside defineConfig function
    m = re.search(r'(\n\s*return\s*\{)', c)
    if not m:
        print("  ✗ 'return {' not found"); return False
    insert = '\n      build: {\n        sourcemap: true,\n        chunkSizeWarningLimit: 1500,\n      },'
    new_c = c[:m.end()] + insert + c[m.end():]
    b = backup(p)
    write(p, new_c)
    print(f"  ✓ sourcemap added (backup: {b.name})")
    return True

def build_restart():
    h("3. Build + restart")
    subprocess.run(["rm", "-rf", str(ROOT/"dist")], check=False)
    print("  → npm run build")
    r = subprocess.run(["npm", "run", "build"], cwd=ROOT, capture_output=True, text=True, timeout=300)
    if r.returncode != 0:
        print("  ✗ BUILD FAILED")
        for ln in (r.stdout + r.stderr).splitlines():
            if "error" in ln.lower() and "TS" in ln:
                print(f"    {ln.strip()}")
        print("\n  → откатить AdminPanel вручную:")
        print(f"    cp {BDIR}/AdminPanel.tsx.bak.* src/modules/Admin/AdminPanel.tsx")
        return False
    for ln in (r.stdout + r.stderr).splitlines():
        if "index-" in ln and ".js" in ln:
            print(f"  {ln.strip()}")
    print("  ✓ build OK")

    print("  → sudo systemctl restart bowsys.service")
    r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"], capture_output=True, text=True)
    if r.returncode != 0:
        print("  ⚠ restart manually: sudo systemctl restart bowsys.service")
        return True
    time.sleep(2)
    print("  ✓ service restarted")
    print("\n  → Ctrl+Shift+R в браузере")
    print("  → Админка: должны появиться кнопки Система (monitor icon) и TV Сообщения (campaign icon)")
    return True

def main():
    h("FIX TABS v6")
    patch_admin()
    patch_vite()
    build_restart()
    h("ГОТОВО")

if __name__ == "__main__":
    sys.exit(main())
