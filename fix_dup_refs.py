#!/usr/bin/env python3
"""fix_dup_refs.py — remove duplicate lastStatusRef block from TvPanel."""
import re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "fix_dup_backups"
BDIR.mkdir(parents=True, exist_ok=True)

def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)

p = ROOT / "src/modules/TvPanel/TvPanel.tsx"
c = p.read_text()
orig = c

# ─── 1. Find duplicate lastStatusRef declarations ────────────────────
h("DIAGNOSTIC: lastStatusRef declarations")
for m in re.finditer(r'const\s+lastStatusRef\s*=\s*React\.useRef[^;]*;', c):
    line = c[:m.start()].count("\n") + 1
    print(f"  L{line}: {m.group(0)[:80]}")

# ─── 2. Remove the "v4: force poll on status change" block ───────────
h("FIX: remove 'v4: force poll on status change' block")
# Match the whole injected block:
#   // v4: force parent refresh on status change (fix stuck busy)
#   const lastStatusRef = React.useRef<string>("");
#   React.useEffect(() => { ... }, [lane?.status, lane?.id]);
pattern = re.compile(
    r'\n\s*// v4: force parent refresh on status change \(fix stuck busy\)\s*\n'
    r'\s*const lastStatusRef = React\.useRef<string>\(""\);\s*\n'
    r'\s*React\.useEffect\(\(\) => \{.*?\}\, \[lane\?\.status, lane\?\.id\]\);\s*\n',
    re.DOTALL
)
if pattern.search(c):
    c = pattern.sub("\n", c)
    print("  ✓ removed force-poll block (and its duplicate lastStatusRef)")
else:
    print("  ⚠ pattern not found — trying simpler removal")

    # Simpler: find the comment line and remove until "}, [lane?.status, lane?.id]);"
    idx = c.find("// v4: force parent refresh on status change")
    if idx >= 0:
        end_marker = "}, [lane?.status, lane?.id]);"
        end_idx = c.find(end_marker, idx)
        if end_idx >= 0:
            end_idx += len(end_marker)
            c = c[:idx] + c[end_idx:]
            print("  ✓ removed block via simpler pattern")
        else:
            print("  ✗ end marker not found")
    else:
        print("  · comment not found — maybe already removed")

# ─── 3. Check duplicates AGAIN ───────────────────────────────────────
h("RE-CHECK: lastStatusRef count")
count = c.count("const lastStatusRef = React.useRef")
print(f"  lastStatusRef declarations: {count}")
if count > 1:
    print("  ⚠ still duplicated — пришли вывод grep:")
    for m in re.finditer(r'const\s+lastStatusRef\s*=\s*React\.useRef[^;]*;', c):
        line = c[:m.start()].count("\n") + 1
        print(f"    L{line}: {m.group(0)[:80]}")

# ─── 4. Check other potential duplicates ────────────────────────────
h("CHECK other refs")
for name in ("lastBannerKeyRef", "prevScoreRef", "tvTimerRef", "tvLastTs"):
    cnt = c.count(f"const {name} =")
    status = "✓" if cnt == 1 else f"⚠ {cnt} duplicates"
    print(f"  {name}: {cnt} — {status}")

if c == orig:
    print("\n· no changes"); sys.exit(0)

b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
b.write_text(orig)
p.write_text(c)
print(f"\n✓ TvPanel.tsx updated (backup: {b.name})")

# ─── 5. Build ────────────────────────────────────────────────────────
h("BUILD")
r = subprocess.run(["npm", "run", "build"], cwd=ROOT, capture_output=True, text=True, timeout=300)
if r.returncode != 0:
    print("  ✗ build failed:")
    for ln in (r.stdout + r.stderr).splitlines():
        if "error" in ln.lower() or "TS" in ln or ":" in ln[:60]:
            print(f"  {ln.strip()}")
    print(f"\n  backup: {b}")
    sys.exit(1)

for ln in (r.stdout + r.stderr).splitlines():
    if "index-" in ln and ".js" in ln:
        print(f"  {ln.strip()}")
print("  ✓ build OK")

# ─── 6. Restart ──────────────────────────────────────────────────────
h("RESTART")
r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"],
                   capture_output=True, text=True)
if r.returncode != 0:
    print("  ⚠ restart manually: sudo systemctl restart bowsys.service")
else:
    import time; time.sleep(2)
    print("  ✓ restarted")

print("\n→ Ctrl+Shift+R в браузере")
