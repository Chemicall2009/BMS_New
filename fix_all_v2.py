#!/usr/bin/env python3
"""fix_all_v2.py — final fixer: import os, flexible patterns, tsc, build."""

import os, re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

def now_ts(): return datetime.now().strftime("%Y%m%d-%H%M%S")
def read(p): return p.read_text(encoding="utf-8")
def write(p, c): p.write_text(c, encoding="utf-8")

def backup(p, bdir):
    bdir.mkdir(parents=True, exist_ok=True)
    b = bdir / (p.name + ".bak." + now_ts()); shutil.copy2(p, b)
    return b

def h(t):
    print()
    print("═" * 72)
    print(f"  {t}")
    print("═" * 72)

def diag_line(path, needle, max_results=3):
    """Show lines containing needle (for diagnostics)."""
    if not path.exists():
        print(f"  ✗ {path.name}: missing"); return
    try:
        for i, line in enumerate(read(path).splitlines(), 1):
            if needle in line:
                print(f"    L{i}: {line.strip()[:140]}")
                max_results -= 1
                if max_results <= 0: return
    except Exception as e:
        print(f"  ✗ {path.name}: {e}")

def main():
    root = Path("/home/rog/BoWSys").resolve()
    bdir = root / "runtime" / "fix_all_v2_backups"
    if not root.exists(): print(f"root not found: {root}"); return 2

    # ========================================================================
    # STEP 1: Fix `import os` in fbox_frontend_patcher.py
    # ========================================================================
    h("STEP 1: Fix 'import os' in fbox_frontend_patcher.py")
    patcher = root / "fbox_frontend_patcher.py"
    if patcher.exists():
        c = read(patcher)
        if not re.search(r'^import os\b', c, re.M):
            # Add 'import os' right after the shebang / docstring
            new_c = re.sub(r'^(import argparse)', r'import os\n\1', c, count=1, flags=re.M)
            if new_c != c:
                backup(patcher, bdir); write(patcher, new_c)
                print("  ✓ added 'import os'")
            else:
                print("  ⚠ could not inject 'import os' — check manually")
        else:
            print("  ✓ 'import os' already present")
    else:
        print("  ✗ fbox_frontend_patcher.py not found")

    # ========================================================================
    # STEP 2: Diagnostic — what's actually in files
    # ========================================================================
    h("STEP 2: Diagnostic — actual patterns in files")

    eq = root / "src/modules/Equipment/EquipmentPanel.tsx"
    print(f"\n  {eq.name}:")
    diag_line(eq, "calibratingCamId")

    adm = root / "src/modules/Admin/AdminPanel.tsx"
    print(f"\n  {adm.name} (lanes):")
    diag_line(adm, "editingLaneId")
    print(f"\n  {adm.name} (tariffs):")
    diag_line(adm, "selectedTariff")
    diag_line(adm, "tariffId")

    app = root / "src/App.tsx"
    print(f"\n  {app.name} (tariffs):")
    diag_line(app, "tariffs.find")

    # ========================================================================
    # STEP 3: Apply patches (flexible, idempotent)
    # ========================================================================
    h("STEP 3: Apply patches (flexible)")
    applied = []

    # P1: equipment.cameras.find → safe
    if eq.exists():
        c = read(eq)
        if "equipment.cameras.find(" in c:
            c2 = c.replace("equipment.cameras.find(",
                           "((equipment as any)?.cameras || []).find(")
            backup(eq, bdir); write(eq, c2); applied.append("P1 EquipmentPanel")
            print("  ✓ P1: equipment.cameras.find → safe")
        elif "(equipment as any)?.cameras" in c or "equipment?.cameras" in c:
            print("  · P1: already patched (safe)")
        else:
            print("  ⚠ P1: no 'equipment.cameras.find(' — nothing to do")

    # P2: Object.values(lanes).find → safe
    if adm.exists():
        c = read(adm)
        if "Object.values(lanes).find(" in c:
            c2 = c.replace("Object.values(lanes).find(",
                           "Object.values(lanes || {}).find(")
            backup(adm, bdir); write(adm, c2); applied.append("P2 AdminPanel")
            print("  ✓ P2: Object.values(lanes).find → safe")
        elif "Object.values(lanes || {})" in c:
            print("  · P2: already patched (safe)")

    # P3/P4: all `tariffs.find(` → safe
    for path, name in [(adm, "AdminPanel"), (app, "App.tsx")]:
        if not path.exists(): continue
        c = read(path)
        if re.search(r'(?<!\| )\btariffs\.find\(', c):
            # Negative lookbehind: only replace raw `tariffs.find(`, not already-patched
            c2 = re.sub(r'(?<!\| \])tariffs\.find\(', '(tariffs || []).find(', c)
            # simpler: replace only exact `tariffs.find(`
            c2 = re.sub(r'(?<!\|\s{0,3}\[\]\))tariffs\.find\(', '(tariffs || []).find(', c)
            c2 = c.replace("tariffs.find(", "(tariffs || []).find(")
            # avoid double-patch
            if "(tariffs || [])" in c:
                pass
            elif c2 != c:
                backup(path, bdir); write(path, c2); applied.append(f"P3/P4/P5 {name}")
                print(f"  ✓ P3/P4/P5: {name} tariffs.find → safe")
        elif "(tariffs || [])" in c:
            print(f"  · P3/P4/P5: {name} already patched (safe)")

    # P6: picsum → dicebear
    if (root / "src").exists():
        pat = re.compile(r'https://picsum\.photos/seed/([^/"\'`]+)/(\d+)/(\d+)')
        n_total = 0
        for f in (root / "src").rglob("*.ts*"):
            if "backup" in f.name or ".bak." in f.name: continue
            try: c = read(f)
            except Exception: continue
            if "picsum.photos" not in c: continue
            c2 = pat.sub(
                lambda m: f"https://api.dicebear.com/7.x/initials/svg?seed={m.group(1)}&size={m.group(2)}",
                c
            )
            if c2 != c:
                backup(f, bdir); write(f, c2)
                n_total += len(pat.findall(c))
                print(f"  ✓ P6: {f.name} picsum → dicebear")
        if n_total == 0:
            print("  · P6: no picsum URLs left")

    if not applied:
        print("\n  nothing new applied — all patches already in place")

    # ========================================================================
    # STEP 4: tsc check
    # ========================================================================
    h("STEP 4: tsc --noEmit")
    r = subprocess.run(["npx", "tsc", "--noEmit"], cwd=root, capture_output=True, text=True, timeout=180)
    if r.returncode == 0:
        print("  ✓ tsc CLEAN")
        tsc_ok = True
    else:
        real = [ln for ln in r.stdout.splitlines()
                if "error TS" in ln and "backup-" not in ln and ".bak." not in ln]
        if not real:
            print("  ✓ tsc OK (only backup noise filtered)")
            tsc_ok = True
        else:
            print(f"  ✗ tsc: {len(real)} real error(s):")
            for ln in real[:10]: print(f"    {ln}")
            tsc_ok = False

    # ========================================================================
    # STEP 5: npm build
    # ========================================================================
    h("STEP 5: npm run build")
    r = subprocess.run(["npm", "run", "build"], cwd=root, capture_output=True, text=True, timeout=300)
    if r.returncode == 0:
        print("  ✓ build OK")
        dist = root / "dist"
        if dist.exists():
            for f in list(dist.rglob("index-*.js"))[:2]:
                print(f"    {f.relative_to(root)}")
        build_ok = True
    else:
        print(f"  ✗ build failed:")
        for ln in (r.stdout + r.stderr).splitlines()[-20:]:
            print(f"    {ln}")
        build_ok = False

    # ========================================================================
    # FINAL
    # ========================================================================
    h("ИТОГО")
    print(f"  patches applied: {len(applied)}")
    print(f"  tsc:   {'✓ OK' if tsc_ok else '✗ errors'}")
    print(f"  build: {'✓ OK' if build_ok else '✗ failed'}")
    if build_ok:
        print(f"\n  → sudo systemctl restart bowsys.service")
        print(f"  → Ctrl+Shift+R in browser")
    return 0 if build_ok else 1

if __name__ == "__main__":
    sys.exit(main())
