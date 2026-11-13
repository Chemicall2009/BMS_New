#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

FAST="server/api/fastapi_app.py"
[[ -f "$FAST" ]] || fail "$FAST not found"

# Найти последний бэкап fix-rating-ws
LAST_BK=$(ls -dt _patch_backups/fix-rating-ws-*/server/api/fastapi_app.py 2>/dev/null | head -1)
if [ -z "$LAST_BK" ]; then
    # fallback: любой последний бэкап fastapi_app
    LAST_BK=$(find _patch_backups -name "fastapi_app.py" -printf '%T@ %p\n' 2>/dev/null | sort -nr | head -1 | cut -d' ' -f2-)
fi

[ -z "$LAST_BK" ] && fail "Не нашли ни одного бэкапа fastapi_app.py"

log "Broken file: $FAST"
log "Restoring from: $LAST_BK"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/fastapi-restore-$TS"
mkdir -p "$BACKUP/server/api"
cp "$FAST" "$BACKUP/server/api/fastapi_app.py"
log "Broken saved to: $BACKUP"

cp "$LAST_BK" "$FAST"
log "[OK] File restored"

# Проверяем синтаксис
log "Checking syntax..."
if python3 -m py_compile "$FAST" 2>/tmp/py_err; then
    log "[OK] Syntax is valid"
else
    log "[FAIL] Syntax errors:"
    cat /tmp/py_err
    log "Trying older backup..."
    for bk in $(ls -dt _patch_backups/*/server/api/fastapi_app.py 2>/dev/null | head -5); do
        if python3 -m py_compile "$bk" 2>/dev/null; then
            cp "$bk" "$FAST"
            log "[OK] Restored from: $bk"
            break
        fi
    done
fi

# Перезапуск
log "Restarting server..."
sudo systemctl restart bowsys
sleep 3

if systemctl is-active --quiet bowsys; then
    log "[OK] Server active"
else
    log "[FAIL] Server still crashes. Showing last errors:"
    journalctl -u bowsys -n 30 --no-pager | grep -iE 'error|traceback|SyntaxError|NameError|ImportError' | tail -15
    fail "Server failed to start"
fi

log "DONE. Server is running again."
