#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

FAST="server/api/fastapi_app.py"
TV="src/modules/TvPanel/TvPanel.tsx"
[[ -f "$FAST" ]] || fail "fastapi_app.py not found"
[[ -f "$TV" ]] || fail "TvPanel.tsx not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/rating-debug-$TS"
mkdir -p "$BACKUP/server/api" "$BACKUP/src/modules/TvPanel"
cp "$FAST" "$BACKUP/server/api/fastapi_app.py"
cp "$TV" "$BACKUP/src/modules/TvPanel/TvPanel.tsx"
log "Backup → $BACKUP"

# ── 1. Backend логи ────────────────────────────────────────────────────────
log "Patching backend (fastapi_app.py)..."
FAST="$FAST" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["FAST"])
src = p.read_text()
log = lambda m: print(f"  {m}")

start = src.find('async def _or_show_rating')
if start < 0:
    log("[FAIL] _or_show_rating not found"); sys.exit(2)

lines = src[start:].split('\n')
func_indent = len(lines[0]) - len(lines[0].lstrip())
end_offset = start
for i, ln in enumerate(lines):
    if i == 0: continue
    if ln.strip() and not ln.startswith(' ' * (func_indent + 1)) and not ln.strip().startswith('#'):
        break
    end_offset += len(ln) + 1
end_offset = start + end_offset
func_body = src[start:end_offset]

if 'logger.info("[RATING]' not in func_body:
    # Вставляем лог после формирования payload
    anchor = '_payload["laneId"] = lane_id'
    pos = func_body.find(anchor)
    if pos >= 0:
        line_start = func_body.rfind('\n', 0, pos) + 1
        indent = func_body[line_start:pos]
        log_code = f'{indent}logger.info("[RATING] show_rating: lane=%s order=%s gamesCount=%s rows=%s", lane_id, _payload.get("orderId"), _payload.get("gamesCount"), len(_payload.get("rows", [])))\n'
        func_body = func_body[:line_start] + log_code + func_body[line_start:]
        log("[OK] Added log for show_rating")
    
    # Вставляем лог перед отправкой в WS
    anchor_ws = 'await ws_hub.broadcast_to_lane'
    pos_ws = func_body.find(anchor_ws)
    if pos_ws >= 0:
        line_start = func_body.rfind('\n', 0, pos_ws) + 1
        indent = func_body[line_start:pos_ws]
        log_code = f'{indent}logger.info("[RATING] broadcasting to WS lane=%s", lane_id)\n'
        func_body = func_body[:line_start] + log_code + func_body[line_start:]

    src = src[:start] + func_body + src[end_offset:]
    log("[OK] Backend logs injected")
else:
    log("[skip] Backend logs already present")

p.write_text(src)
PY

# ── 2. Frontend логи ───────────────────────────────────────────────────────
log "Patching frontend (TvPanel.tsx)..."
TV="$TV" python3 <<'PY'
import os, re, pathlib, sys
p = pathlib.Path(os.environ["TV"])
src = p.read_text()
log = lambda m: print(f"  {m}")

# Добавляем console.log в handleOrderRatingMsg
if 'function handleOrderRatingMsg' not in src and 'const handleOrderRatingMsg' not in src:
    log("[WARN] handleOrderRatingMsg not found, skipping frontend logs")
else:
    anchor = 'if (!m || m.kind !== "order_rating") return false;'
    pos = src.find(anchor)
    if pos >= 0:
        line_start = src.rfind('\n', 0, pos) + 1
        indent = src[line_start:pos]
        log_code = f'{indent}console.log("[TV] handleOrderRatingMsg received:", m);\n'
        src = src[:line_start] + log_code + src[line_start:]
        log("[OK] Added log to handleOrderRatingMsg")

# Добавляем console.log в WS onmessage для TV_MESSAGE
anchor_ws = 'if (d?.type === "TV_MESSAGE" && d?.data) {'
pos = src.find(anchor_ws)
if pos >= 0:
    line_start = src.rfind('\n', 0, pos) + 1
    indent = src[line_start:pos]
    log_code = f'{indent}console.log("[TV] WS message:", d.type, d?.data?.kind);\n'
    src = src[:line_start] + log_code + src[line_start:]
    log("[OK] Added log to WS onmessage")

p.write_text(src)
PY

# ── 3. Build & Restart ─────────────────────────────────────────────────────
log "Building frontend..."
if ! npx vite build 2>&1 | tail -5; then
    log "[FAIL] build failed — restoring"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/server/api/fastapi_app.py" "$FAST"
    fail "Build failed"
fi
log "[OK] build success"

log "Restarting server..."
sudo systemctl restart bowsys
sleep 3

if systemctl is-active --quiet bowsys; then
    log "[OK] Server active"
else
    log "[FAIL] Server failed to start"
    journalctl -u bowsys -n 20 --no-pager | tail -20
    fail "Server crashed"
fi

log "DONE. На TV: Unregister SW → Clear site data → Ctrl+Shift+R"
