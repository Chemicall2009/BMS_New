#!/usr/bin/env python3
"""fix_tabs_v5.py — точечно вставить System + TV Messages в adminSubTab."""
import re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "fix_tabs_v5_backups"
BDIR.mkdir(parents=True, exist_ok=True)

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b

def read(p): return p.read_text(encoding="utf-8")
def write(p, c): p.write_text(c, encoding="utf-8")

def h(t):
    print(); print("═"*72); print(f"  {t}"); print("═"*72)

# ══════════════════════════════════════════════════════════════════════════
# 1. AdminPanel.tsx
# ══════════════════════════════════════════════════════════════════════════
def patch_adminpanel():
    h("1. AdminPanel.tsx — adminSubTab")
    p = ROOT / "src/modules/Admin/AdminPanel.tsx"
    if not p.exists():
        print("  ✗ not found"); return False
    c = read(p)
    orig = c
    changes = []

    # ─── A. Union type ─────────────────────────────────────────────────
    old_union = 'useState<"lanes" | "dashboard" | "stats" | "prices" | "settings" | "messages">("lanes")'
    new_union = 'useState<"lanes" | "dashboard" | "stats" | "prices" | "settings" | "messages" | "system" | "tv-messages">("lanes")'
    if old_union in c:
        c = c.replace(old_union, new_union)
        changes.append("union type extended")
    elif '"system" | "tv-messages"' in c:
        changes.append("union type already extended")

    # ─── B. Titles (line 1034-1038 area) ───────────────────────────────
    old_titles = '''            {adminSubTab === "settings" && "Настройки системы"}'''
    new_titles = '''            {adminSubTab === "settings" && "Настройки системы"}
            {adminSubTab === "system" && "Система"}
            {adminSubTab === "tv-messages" && "Сообщения на TV"}'''
    if old_titles in c and 'adminSubTab === "system" && "Система"' not in c:
        c = c.replace(old_titles, new_titles)
        changes.append("titles added")
    elif 'adminSubTab === "system" && "Система"' in c:
        changes.append("titles already present")

    # ─── C. Content render (line 1364-1368 area) ───────────────────────
    old_render = '''          {adminSubTab === "messages" && <motion.div key="messages" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{renderMessagesView()}</motion.div>}'''
    new_render = '''          {adminSubTab === "messages" && <motion.div key="messages" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{renderMessagesView()}</motion.div>}
          {adminSubTab === "system" && <motion.div key="system" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><SystemPanel /></motion.div>}
          {adminSubTab === "tv-messages" && <motion.div key="tv-msg" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><TVMessages /></motion.div>}'''
    if old_render in c and '<SystemPanel />' not in c:
        c = c.replace(old_render, new_render)
        changes.append("content renders added")
    elif '<SystemPanel />' in c:
        changes.append("content renders already present")

    # ─── D. Buttons — клонируем кнопку "lanes" ─────────────────────────
    # Find any button with onClick={() => setAdminSubTab("lanes")}
    btn_pattern = re.compile(
        r'(<button\b[^>]*onClick\s*=\s*\{\s*\(\s*\)\s*=>\s*setAdminSubTab\s*\(\s*[\'"]lanes[\'"]\s*\)\s*\}[^>]*>)(.*?)(</button>)',
        re.DOTALL
    )
    m = btn_pattern.search(c)
    if not m:
        print("  ⚠ Кнопка 'lanes' не найдена — добавь вручную (см. ниже)")
        # Show where buttons are — grep-like
        for i, ln in enumerate(c.splitlines(), 1):
            if "setAdminSubTab" in ln and "onClick" in ln:
                print(f"    L{i}: {ln.strip()[:120]}")
    elif 'setAdminSubTab("system")' in c:
        changes.append("buttons already present")
    else:
        open_tag = m.group(1)
        label = m.group(2)
        # Extract label text (strip icons/spans for safety — just find text)
        # Try to detect icon — look for material-symbols or svg inside label
        # Build two new buttons by cloning open_tag and label
        sys_label = re.sub(r'>[^<]*Панель[^<]*<', '>Система<', label)
        if sys_label == label:
            sys_label = label  # if no match, keep structure but insert text
        # Simple: replace any text between > and < in label
        sys_label = re.sub(r'(>)([^<>]*?)(\s*</span>)', r'\1Система\3', label) if '>Панель' not in label else sys_label
        tv_label = re.sub(r'(>)([^<>]*?)(\s*</span>)', r'\1TV Сообщения\3', label) if '>Панель' not in label else sys_label

        # Better approach: copy open_tag + label, replace ALL text nodes with new text
        def clone_btn(text_for_label):
            # open_tag: replace onClick setAdminSubTab("lanes") → ("target")
            tag = open_tag.replace('"lanes"', '"system"') if text_for_label == "Система" else open_tag.replace('"lanes"', '"tv-messages"')
            # Replace className active-check: adminSubTab === "lanes" → "system" / "tv-messages"
            tag = tag.replace("adminSubTab === 'lanes'", f'adminSubTab === "{("system" if text_for_label=="Система" else "tv-messages")}"')
            tag = tag.replace('adminSubTab === "lanes"', f'adminSubTab === "{("system" if text_for_label=="Система" else "tv-messages")}"')
            # In label, replace first text node content with target label
            new_label = re.sub(r'([A-Za-zА-Яа-я][A-Za-zА-Яа-я\s]+)', text_for_label, label, count=1)
            return tag + new_label + '</button>'

        sys_btn = clone_btn("Система")
        tv_btn = clone_btn("TV Сообщения")
        insert_pos = m.end()
        c = c[:insert_pos] + "\n            " + sys_btn + "\n            " + tv_btn + c[insert_pos:]
        changes.append("buttons cloned")

    if c == orig:
        print("  · nothing to change"); return True

    b = backup(p)
    write(p, c)
    print(f"  ✓ changes: {', '.join(changes)}")
    print(f"  ✓ backup: {b.name}")
    return True

# ══════════════════════════════════════════════════════════════════════════
# 2. vite.config.ts — sourcemap
# ══════════════════════════════════════════════════════════════════════════
def patch_vite():
    h("2. vite.config.ts — sourcemap")
    p = ROOT / "vite.config.ts"
    if not p.exists():
        print("  ✗ not found"); return False
    c = read(p)
    print("  ─── current content ───")
    for ln in c.splitlines():
        print(f"    {ln}")
    print("  ───────────────────────")

    if "sourcemap" in c:
        print("  · already configured"); return True

    # Detect structure
    # Case 1: export default { ... }
    m = re.search(r'(export\s+default\s*\{)', c)
    if m:
        insert = '\n  build: {\n    sourcemap: true,\n    chunkSizeWarningLimit: 1500,\n  },'
        c2 = c[:m.end()] + insert + c[m.end():]
        b = backup(p); write(p, c2)
        print(f"  ✓ sourcemap added after 'export default {{'")
        print(f"  ✓ backup: {b.name}")
        return True

    # Case 2: defineConfig({ ... }) — earlier error said not found, but re-check
    m = re.search(r'defineConfig\s*\(\s*\{', c)
    if m:
        insert = '\n  build: {\n    sourcemap: true,\n    chunkSizeWarningLimit: 1500,\n  },'
        c2 = c[:m.end()] + insert + c[m.end():]
        b = backup(p); write(p, c2)
        print(f"  ✓ sourcemap added after defineConfig({{")
        print(f"  ✓ backup: {b.name}")
        return True

    print("  ✗ unknown structure — добавь вручную:")
    print("""
  В vite.config.ts добавь ВНУТРЬ конфиг-объекта:
    build: {
      sourcemap: true,
      chunkSizeWarningLimit: 1500,
    },
""")
    return False

# ══════════════════════════════════════════════════════════════════════════
# 3. Build + restart
# ══════════════════════════════════════════════════════════════════════════
def build_restart():
    h("3. Build + restart")
    subprocess.run(["rm", "-rf", str(ROOT/"dist")], check=False)
    print("  → npm run build")
    r = subprocess.run(["npm", "run", "build"], cwd=ROOT, capture_output=True, text=True, timeout=300)
    if r.returncode != 0:
        print(f"  ✗ build failed")
        # Show only error lines
        for ln in (r.stdout + r.stderr).splitlines():
            if "error TS" in ln or "error:" in ln or "Error:" in ln:
                print(f"    {ln.strip()}")
        return False
    for ln in (r.stdout + r.stderr).splitlines():
        if "index-" in ln and ".js" in ln:
            print(f"  {ln.strip()}")
    print("  ✓ build OK")
    print("  → sudo systemctl restart bowsys.service")
    r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"], capture_output=True, text=True)
    if r.returncode != 0:
        print("  ⚠ sudo -n failed → restart manually")
    else:
        import time; time.sleep(2)
        print("  ✓ service restarted")
    print("\n  → Ctrl+Shift+R в браузере")
    return True

# ══════════════════════════════════════════════════════════════════════════
def main():
    h("FIX TABS v5")
    ok1 = patch_adminpanel()
    ok2 = patch_vite()
    if ok1 or ok2:
        build_restart()
    h("ГОТОВО")
    print("  Если кнопки не появились — ручной патч (см. ниже)")
    return 0

if __name__ == "__main__":
    sys.exit(main())
