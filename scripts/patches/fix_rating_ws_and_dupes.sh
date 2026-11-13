#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

FAST="server/api/fastapi_app.py"
TV="src/modules/TvPanel/TvPanel.tsx"

[[ -f "$FAST" ]] || fail "fastapi_app.py not found"
[[ -f "$TV" ]] || fail "TvPanel.tsx not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/fix-rating-ws-$TS"
mkdir -p "$BACKUP/server/api" "$BACKUP/src/modules/TvPanel"
cp "$FAST" "$BACKUP/server/api/fastapi_app.py"
cp "$TV" "$BACKUP/src/modules/TvPanel/TvPanel.tsx"
log "Backup → $BACKUP"

# ── 1. BACKEND: Удаляем дубликаты и добавляем WS broadcast ────────────────
log "Patching backend (fastapi_app.py)..."
FAST="$FAST" python3 <<'PY'
import os, re, pathlib, sys
p = pathlib.Path(os.environ["FAST"])
src = p.read_text()
log = lambda m: print(f"  {m}")

# Ищем все объявления роута
route_markers = list(re.finditer(r'@app\.post\("/api/lanes/\{lane_id\}/show_rating"\)', src))
if len(route_markers) > 1:
    log(f"[WARN] Найдено {len(route_markers)} дубликатов роута. Удаляем лишние...")
    # Оставляем первый, удаляем остальные
    for m in reversed(route_markers[1:]):
        # Находим начало функции (def _or_show_rating)
        start = src.rfind('async def _or_show_rating', 0, m.start())
        if start < 0: start = m.start()
        # Находим конец функции (по отступу)
        func_start = src.find(':', m.end()) + 1
        lines = src[m.end():].split('\n')
        offset = m.end()
        for ln in lines:
            if ln.strip() and not ln.startswith('    ') and not ln.startswith('\t') and not ln.strip().startswith('#'):
                break
            offset += len(ln) + 1
        src = src[:start] + src[offset:]
        log(f"  [OK] Удалён дубликат (начало на {start})")
    # Перечитываем
    route_markers = list(re.finditer(r'@app\.post\("/api/lanes/\{lane_id\}/show_rating"\)', src))

if len(route_markers) == 1:
    log("[OK] Остался 1 роут")
else:
    log(f"[FAIL] Дубликаты не удалены, осталось {len(route_markers)}"); sys.exit(2)

# Добавляем WS broadcast в оставшийся роут
m = route_markers[0]
func_start = src.find('async def _or_show_rating', m.start())
if func_start < 0: func_start = m.start()
lines = src[func_start:].split('\n')
# Ищем return {"ok": True
for i, ln in enumerate(lines):
    if 'return {"ok": True' in ln:
        line_start = src.find(ln, func_start)
        # Определяем отступ (тот же, что у return)
        indent = ln[:len(ln) - len(ln.lstrip())]
        
        ws_code = f'''{indent}# === WS broadcast ===
{indent}try:
{indent}    await ws_hub.broadcast_to_lane(lane_id, "TV_MESSAGE", {{
{indent}        "lane_id": lane_id,
{indent}        "kind": "order_rating",
{indent}        "content": _or_json.dumps(_payload),
{indent}        "style": "celebration",
{indent}        "ts": _or_time.time(),
{indent}        "duration_ms": 15000,
{indent}    }})
{indent}    logger.info(f"[RATING] WS broadcast sent to lane {{lane_id}}")
{indent}except Exception as e:
{indent}    logger.error(f"[RATING] WS broadcast FAILED: {{e}}")
{indent}# === /WS broadcast ===
'''
        src = src[:line_start] + ws_code + src[line_start:]
        log("[OK] WS broadcast добавлен перед return")
        break

p.write_text(src)
PY

# ── 2. FRONTEND: Проверяем, что ТВ рендерит оверлей даже с пустыми данными ──
log "Patching frontend (TvPanel.tsx)..."
TV="$TV" python3 <<'PY'
import os, pathlib, re
p = pathlib.Path(os.environ["TV"])
src = p.read_text()
log = lambda m: print(f"  {m}")

# Проверяем, есть ли рендер оверлея
if 'OrderRatingOverlay data={orderRating.data}' not in src:
    log("[FAIL] OrderRatingOverlay data={orderRating.data} не найден в JSX. Модалка не отрисуется!")
    sys.exit(3)
else:
    log("[OK] JSX рендер оверлея найден")

# Проверяем, есть ли createPortal
if 'createPortal' not in src:
    log("[WARN] createPortal не найден. Оверлей будет внутри .tv-root (может не покрыть экран).")

# Проверяем, ловит ли WS сообщения
if 'if (d?.type === "TV_MESSAGE" && d?.data)' in src:
    log("[OK] WS обработчик TV_MESSAGE найден")
else:
    log("[WARN] WS обработчик TV_MESSAGE не найден!")

# Проверяем, ловит ли polling
if '/api/system/tv/messages' in src:
    log("[OK] Polling /api/system/tv/messages найден")
else:
    log("[WARN] Polling не найден!")

p.write_text(src)
PY

# ── 3. Build ────────────────────────────────────────────────────────────────
log "Building..."
if ! npx vite build 2>&1 | tail -5; then
    log "[FAIL] build failed — restoring"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/server/api/fastapi_app.py" "$FAST"
    fail "Build failed"
fi
log "[OK] build success"

# ── 4. Restart ─────────────────────────────────────────────────────────────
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

# ── 5. TEST ────────────────────────────────────────────────────────────────
log "Testing endpoint..."
RESP=$(curl -s -X POST http://127.0.0.1:3000/api/lanes/1/show_rating)
echo "  Response: $RESP"

if echo "$RESP" | grep -q '"ok":true'; then
    log "[OK] Endpoint responds with 200"
else
    log "[FAIL] Endpoint error"
fi

# ── 6. SW Bump ─────────────────────────────────────────────────────────────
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
