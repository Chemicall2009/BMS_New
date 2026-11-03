#!/usr/bin/env python3
"""fix_equipment_all.py — safe cameras/bcms arrays для EquipmentPanel."""
import re, shutil, subprocess, sys, time
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "fix_equipment_all_backups"
BDIR.mkdir(parents=True, exist_ok=True)

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b

p = ROOT / "src/modules/Equipment/EquipmentPanel.tsx"
c = p.read_text(encoding="utf-8")
orig = c

# ─── 1. Insert safe arrays after destructuring ─────────────────────
# Anchor: closing brace of destructuring: "}: { ... }) => {"
m = re.search(r'(\}: \{\s*\n(?:[^}]+\n)*?\}\)\s*=>\s*\{)', c)
if not m:
    # fallback: "}: { equipment: EquipmentState; ... }) => {"
    m = re.search(r'(\}\)\s*=>\s*\{)', c)
if not m:
    print("✗ destructuring end not found"); sys.exit(1)

insert_point = m.end()
insert = '''
  // ─── v6: SAFE ARRAYS (backend may omit cameras/bcms) ─────────────
  const camerasSafe: ESP32Cam[] = ((equipment as any)?.cameras as ESP32Cam[]) || [];
  const bcmsSafe: BCM[] = ((equipment as any)?.bcms as BCM[]) || [];
  // ──────────────────────────────────────────────────────────────────
'''
if "camerasSafe" not in c:
    c = c[:insert_point] + insert + c[insert_point:]
    print("✓ inserted camerasSafe/bcmsSafe declarations")
else:
    print("· camerasSafe already present")

# ─── 2. Replace all equipment.cameras.X / equipment.bcms.X ────────
replacements = [
    # Order matters: longest first
    ("(equipment.cameras || []).", "camerasSafe."),
    ("(equipment.bcms || []).", "bcmsSafe."),
    ("(equipment.cameras || [])", "camerasSafe"),
    ("(equipment.bcms || [])", "bcmsSafe"),
    ("equipment.cameras.", "camerasSafe."),
    ("equipment.bcms.", "bcmsSafe."),
    # Also handle lingering "equipment.cameras" and "equipment.bcms" at word boundaries
    # (rare — mostly in effects that already use calibratingCam)
]

counts = {}
for old, new in replacements:
    n = c.count(old)
    if n > 0:
        c = c.replace(old, new)
        counts[old] = n

print("\nReplacements:")
for old, n in counts.items():
    print(f"  {n:3d}x  {old}  →  {dict(replacements)[old]}")

if c == orig:
    print("\n· nothing changed"); sys.exit(0)

# ─── 3. Balance check ─────────────────────────────────────────────
if c.count("(") != c.count(")"):
    print(f"\n⚠ unbalanced parens: ( = {c.count('(')}, ) = {c.count(')')}")
    # Try to find first unbalanced line
    depth = 0
    for i, ln in enumerate(c.splitlines(), 1):
        depth += ln.count("(") - ln.count(")")
        if depth < 0:
            print(f"  first negative at L{i}: {ln.strip()[:100]}")
            break
    sys.exit(1)
if c.count("{") != c.count("}"):
    print(f"\n⚠ unbalanced braces")
    sys.exit(1)
print("\n✓ balanced")

# ─── 4. Show all remaining equipment.cameras/bcms refs ────────────
print("\nRemaining equipment.cameras/bcms refs (should be 0):")
for i, ln in enumerate(c.splitlines(), 1):
    if ("equipment.cameras" in ln or "equipment.bcms" in ln):
        print(f"  L{i}: {ln.strip()[:110]}")

b = backup(p)
p.write_text(c, encoding="utf-8")
print(f"\n✓ patched (backup: {b.name})")

# ─── 5. Build + restart ───────────────────────────────────────────
print("\n→ npm run build")
r = subprocess.run(["npm", "run", "build"], cwd=ROOT, capture_output=True, text=True, timeout=300)
if r.returncode != 0:
    print("✗ build failed:")
    for ln in (r.stdout + r.stderr).splitlines():
        if "error" in ln.lower() and ("TS" in ln or ":" in ln):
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
