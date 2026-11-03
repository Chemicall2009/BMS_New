#!/usr/bin/env python3
"""fix_bcms.py — патч equipment.bcms.length + все equipment.X.length."""
import shutil, subprocess, sys, time
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "fix_bcms_backups"
BDIR.mkdir(parents=True, exist_ok=True)

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b

p = ROOT / "src/modules/Equipment/EquipmentPanel.tsx"
c = p.read_text(encoding="utf-8")
orig = c

# ─── 1. Show current line 392 ─────────────────────────────────────
lines = c.splitlines(keepends=True)
if len(lines) >= 392:
    print(f"Line 392 BEFORE: {lines[391].rstrip()}")

# ─── 2. Simple str.replace (no regex) ────────────────────────────
PROPS = ["cameras", "bcms", "servers", "lanes", "controllers", "devices"]
total_replacements = 0

for prop in PROPS:
    target = f"equipment.{prop}.length"
    replacement = f"(equipment.{prop} || []).length"
    n = c.count(target)
    if n > 0:
        c = c.replace(target, replacement)
        total_replacements += n
        print(f"  replaced {n}x: {target} → {replacement}")

print(f"\nTotal replacements: {total_replacements}")

# ─── 3. Show all equipment.*.length after patch ──────────────────
print("\nAll equipment.*.length in file AFTER patch:")
for i, ln in enumerate(c.splitlines(), 1):
    if "equipment." in ln and ".length" in ln:
        print(f"  L{i}: {ln.strip()[:110]}")

if c == orig:
    print("\n· nothing changed"); sys.exit(0)

# ─── 4. Verify balance ───────────────────────────────────────────
if c.count("(") != c.count(")"):
    print(f"⚠ unbalanced parens: ( = {c.count('(')}, ) = {c.count(')')}")
    sys.exit(1)
if c.count("{") != c.count("}"):
    print(f"⚠ unbalanced braces: {{ = {c.count('{')}, }} = {c.count('}')}")
    sys.exit(1)
print("✓ balanced")

b = backup(p)
p.write_text(c, encoding="utf-8")
print(f"✓ patched (backup: {b.name})")

# ─── 5. Build + restart ─────────────────────────────────────────
print("\n→ npm run build")
r = subprocess.run(["npm", "run", "build"], cwd=ROOT, capture_output=True, text=True, timeout=300)
if r.returncode != 0:
    print("✗ build failed:")
    for ln in (r.stdout + r.stderr).splitlines():
        if "error" in ln.lower():
            print(f"  {ln.strip()}")
    print(f"\n→ rollback: cp {b} {p}")
    sys.exit(1)
for ln in (r.stdout + r.stderr).splitlines():
    if "index-" in ln and ".js" in ln:
        print(f"  {ln.strip()}")
print("✓ build OK")

print("\n→ sudo systemctl restart bowsys.service")
r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"], capture_output=True, text=True)
if r.returncode != 0:
    print("  ⚠ restart manually")
else:
    time.sleep(2); print("  ✓ restarted")

print("\n→ Ctrl+Shift+R в браузере")
