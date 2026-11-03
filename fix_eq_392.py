#!/usr/bin/env python3
"""fix_eq_392.py — патч EquipmentPanel.tsx:392 (.length on undefined)."""
import re, shutil, subprocess, sys, time
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "fix_eq_392_backups"
BDIR.mkdir(parents=True, exist_ok=True)

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b

p = ROOT / "src/modules/Equipment/EquipmentPanel.tsx"
if not p.exists():
    print("✗ EquipmentPanel.tsx not found"); sys.exit(1)

lines = p.read_text(encoding="utf-8").splitlines(keepends=True)
if len(lines) < 392:
    print(f"✗ file has only {len(lines)} lines"); sys.exit(1)

line_idx = 391
orig_line = lines[line_idx]
print(f"Line 392: {orig_line.rstrip()}")
print(f"Length:   {len(orig_line)} chars")

m = re.search(r'([a-zA-Z_][a-zA-Z0-9_.]*)\.length', orig_line)
if not m:
    print("✗ no .length found in line 392")
    print("  Проверь вручную: nano " + str(p))
    sys.exit(1)

expr = m.group(1)
print(f"\nFound expression: {expr}.length")
print(f"Replacing with:  ({expr} || []).length")

new_line = orig_line[:m.start()] + f"({expr} || []).length" + orig_line[m.end():]
lines[line_idx] = new_line
print(f"\nNew line 392: {new_line.rstrip()}")

print("\nScanning neighbors...")
for i in range(max(0, line_idx-5), min(len(lines), line_idx+10)):
    if i == line_idx: continue
    if f"{expr}.length" in lines[i]:
        print(f"  Also patching line {i+1}: {lines[i].strip()[:80]}")
        lines[i] = lines[i].replace(f"{expr}.length", f"({expr} || []).length")

b = backup(p)
p.write_text("".join(lines), encoding="utf-8")
print(f"\n✓ patched (backup: {b.name})")

c = p.read_text()
if c.count("(") != c.count(")"):
    print("⚠ unbalanced parens!")
elif c.count("{") != c.count("}"):
    print("⚠ unbalanced braces!")
else:
    print("✓ balanced")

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
    time.sleep(2)
    print("  ✓ restarted")

print("\n→ Ctrl+Shift+R в браузере")
