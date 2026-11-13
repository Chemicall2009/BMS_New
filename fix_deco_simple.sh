#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
[[ -f "$TV" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/deco-fix-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
echo "Backup → $BACKUP"

TV="$TV" python3 <<'PY'
import os, pathlib, re
p = pathlib.Path(os.environ["TV"]); src = p.read_text()

# ── Диагностика: показать строки 1998-2010 ──
lines = src.split('\n')
print("── Lines 1998-2010 (before fix) ──")
for i in range(1997, min(2010, len(lines))):
    print(f"{i+1}| {lines[i]}")
print("─────────────────────")

# ── Найти football и kuban entry, заменить deco на простой ──
# Надёжнее: заменить любые deco <div...bg-[radial-gradient...] /> в блоке football/kuban

def fix_deco_for(src, key):
    """Find `key: {...}` and replace its deco <div ...bg-[radial-gradient...].../> with simple."""
    # Find entry start
    m = re.search(rf'(\b{re.escape(key)}\s*:\s*\{{)', src)
    if not m:
        return src, f"entry '{key}' not found"
    start = m.end()
    # Find matching close brace (balanced)
    depth = 1; i = start
    while i < len(src):
        ch = src[i]
        if ch in '"\'':
            q = ch; i += 1
            while i < len(src) and src[i] != q:
                if src[i] == '\\': i += 1
                i += 1
        elif ch == '{': depth += 1
        elif ch == '}':
            depth -= 1
            if depth == 0: break
        i += 1
    entry_end = i
    entry = src[start:entry_end]
    
    # Replace deco: <div ... /> with simple
    # Match any deco line inside this entry
    new_entry, n = re.subn(
        r'deco:\s*<div[^/]*?/>',
        'deco: <div className="absolute inset-0 bg-black/20 pointer-events-none" />',
        entry,
        count=1
    )
    if n == 0:
        return src, f"no deco in '{key}'"
    return src[:start] + new_entry + src[entry_end:], f"deco replaced in '{key}'"

src, msg1 = fix_deco_for(src, 'football')
print(f"  football: {msg1}")
src, msg2 = fix_deco_for(src, 'kuban')
print(f"  kuban: {msg2}")

p.write_text(src)
print("  [OK] written")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; exit 1; }

echo ""
echo "── Verification ──"
sed -n '2000,2010p' "$TV"

echo ""
echo "── Build ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"
    echo "[OK] build OK"
    rm -f "$BUILD_LOG"
else
    echo "[FAIL] build output (last 40):"
    tail -40 "$BUILD_LOG"
    rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    echo "[FAIL] rolled back"
    exit 1
fi

echo ""
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'SW: {m.group(0)} -> {new}')
"
