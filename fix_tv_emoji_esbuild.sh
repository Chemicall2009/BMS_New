#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"

log "Searching for latest SYNTACTICALLY VALID backup..."
RESTORE=""
while IFS= read -r f; do
    # Проверяем, что файл парсится без ошибок
    if npx esbuild "$f" --loader=tsx --log-level=silent --outfile=/dev/null 2>/dev/null; then
        # Проверяем, что это нужный файл (есть экспорт и ключевые функции)
        if grep -q 'export const TvPanel' "$f" && grep -q 'const showTvMsg' "$f"; then
            RESTORE="$f"
            break
        fi
    fi
done < <(find _patch_backups -name "TvPanel.tsx" -type f -printf '%T@ %p\n' 2>/dev/null | sort -nr | cut -d' ' -f2-)

if [ -z "$RESTORE" ]; then
    log "ERROR: Could not find any valid backup."
    exit 1
fi

log "Restoring from: $RESTORE"
cp "$RESTORE" "$TV"

log "Patching TvPanel.tsx..."
python3 - <<'PY'
import pathlib
p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()

# 1. Hard guard in showTvMsg
if 'if (m.kind === "order_rating") return;' not in src:
    anchor = 'const showTvMsg = React.useCallback((m) => {'
    if anchor in src:
        src = src.replace(anchor, anchor + '\n    if (m.kind === "order_rating") return; // GUARD', 1)
        print("  [OK] showTvMsg guard inserted")
    else:
        anchor2 = 'const showTvMsg = React.useCallback((m: any) => {'
        if anchor2 in src:
            src = src.replace(anchor2, anchor2 + '\n    if (m.kind === "order_rating") return; // GUARD', 1)
            print("  [OK] showTvMsg guard inserted (any)")
        else:
            print("  [WARN] showTvMsg anchor not found!")

# 2. JSX guard
old_jsx = '{tvMsg && tvMode !== "expired" && tvMode !== "sleep" && ('
new_jsx = '{tvMsg && tvMsg.kind !== "order_rating" && tvMode !== "expired" && tvMode !== "sleep" && ('
if old_jsx in src:
    src = src.replace(old_jsx, new_jsx, 1)
    print("  [OK] JSX guard added")
elif 'tvMsg.kind !== "order_rating"' in src:
    print("  [skip] JSX guard already present")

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
echo "=== /VERIFY ==="
