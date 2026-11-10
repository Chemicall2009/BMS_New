#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }

log "Removing old build artifacts and Vite cache..."
rm -rf dist node_modules/.vite

log "Running fresh vite build..."
if npx vite build; then
    log "[OK] build complete -> dist/"
    log "New JS file:"
    ls -la dist/assets/*.js | tail -3
else
    log "[FAIL] vite build failed!"
    exit 1
fi

log "Done. Now reset SW on TV/admin and hard reload."
