#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"
SW_JS="public/sw.js"

log "Searching for latest WORKING backup (must contain 'export const TvPanel')..."
RESTORE=""
while IFS= read -r f; do
    if grep -q 'export const TvPanel' "$f" && grep -q 'const showTvMsg' "$f"; then
        RESTORE="$f"
        break
    fi
done < <(find _patch_backups -name "TvPanel.tsx" -type f -printf '%T@ %p\n' 2>/dev/null | sort -nr | cut -d' ' -f2-)

if [ -z "$RESTORE" ]; then
    log "ERROR: Could not find any working backup. Falling back to git checkout."
    git checkout -- "$TV" || fail "git checkout failed"
else
    log "Restoring from: $RESTORE"
    cp "$RESTORE" "$TV"
fi

log "Patching TvPanel.tsx..."
python3 - <<'PY'
import re, pathlib
p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()

# 1. Add hard guard to showTvMsg
if 'if (m.kind === "order_rating") return;' not in src:
    # Exact match for the function signature
    anchor = 'const showTvMsg = React.useCallback((m) => {'
    if anchor in src:
        src = src.replace(anchor, anchor + '\n    if (m.kind === "order_rating") return; // GUARD', 1)
        print("  [OK] showTvMsg guard inserted")
    else:
        # Fallback for (m: any)
        anchor2 = 'const showTvMsg = React.useCallback((m: any) => {'
        if anchor2 in src:
            src = src.replace(anchor2, anchor2 + '\n    if (m.kind === "order_rating") return; // GUARD', 1)
            print("  [OK] showTvMsg guard inserted (any)")
        else:
            print("  [WARN] showTvMsg anchor not found! Printing context:")
            idx = src.find('showTvMsg =')
            print(src[idx-50:idx+150] if idx >= 0 else "Not found at all")
else:
    print("  [skip] showTvMsg guard already present")

# 2. JSX guard
old_jsx = '{tvMsg && tvMode !== "expired" && tvMode !== "sleep" && ('
new_jsx = '{tvMsg && tvMsg.kind !== "order_rating" && tvMode !== "expired" && tvMode !== "sleep" && ('
if old_jsx in src:
    src = src.replace(old_jsx, new_jsx, 1)
    print("  [OK] JSX guard added")
elif 'tvMsg.kind !== "order_rating"' in src:
    print("  [skip] JSX guard already present")
else:
    print("  [WARN] JSX anchor not found!")

p.write_text(src)
PY

log "Bumping SW..."
python3 - <<'PY'
import re, pathlib
p = pathlib.Path("public/sw.js")
s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f"  [OK] {m.group(0)} -> {new}")
PY

log "Building (vite build)..."
npx vite build || fail "vite build failed"
log "[OK] build complete -> dist/"

echo
echo "=== VERIFY ==="
echo -n "  showTvMsg hard guard:      "; grep -c 'if (m.kind === "order_rating") return;' "$TV" || echo 0
echo -n "  JSX render guard:          "; grep -c 'tvMsg.kind !== "order_rating"' "$TV" || echo 0
echo -n "  TvPanel export exists:     "; grep -c 'export const TvPanel' "$TV" || echo 0
echo "=== /VERIFY ==="
