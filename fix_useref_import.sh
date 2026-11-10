#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"
[[ -f "$TV" ]] || fail "TvPanel.tsx not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/fix-useref-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel"
cp "$TV" "$BACKUP/src/modules/TvPanel/TvPanel.tsx"
log "Backup → $BACKUP"

log "Patching import in TvPanel.tsx..."
python3 <<'PY'
import re, pathlib
p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()

# Match the react import line
m = re.search(r'import\s+(React,\s*)?\{([^}]+)\}\s*from\s*["\']react["\'];', src)
if m:
    imports = m.group(2)
    if 'useRef' not in imports:
        new_imports = imports.rstrip() + ', useRef '
        src = src[:m.start()] + f'import {m.group(1) or ""}{{{new_imports}}} from "react";' + src[m.end():]
        p.write_text(src)
        print("  [OK] Added useRef to react import")
    else:
        print("  [skip] useRef already imported")
else:
    print("  [WARN] React import not matched, trying fallback")
    # Fallback: ensure useRef is imported
    if 'useRef' not in src:
        src = 'import React, { useRef } from "react";\n' + src
        p.write_text(src)
        print("  [OK] Prepended new import line")
PY

log "Building..."
if npx vite build 2>&1 | tail -5; then
    log "[OK] build success"
else
    log "[FAIL] build failed — restoring"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    fail "Build failed"
fi

log "Bumping SW..."
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'  [OK] {m.group(0)} -> {new}')
"

log "DONE. На TV: Unregister SW → Clear site data → Ctrl+Shift+R"
