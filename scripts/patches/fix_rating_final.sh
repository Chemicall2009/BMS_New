#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

FAST="server/api/fastapi_app.py"
[[ -f "$FAST" ]] || fail "$FAST not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/fix-rating-final-$TS"
mkdir -p "$BACKUP/server/api"
cp "$FAST" "$BACKUP/server/api/fastapi_app.py"
log "Backup → $BACKUP"

log "Patching $FAST..."
FAST="$FAST" python3 <<'PY'
import os, re, pathlib, sys
p = pathlib.Path(os.environ["FAST"])
src = p.read_text()
log = lambda m: print(f"  {m}")

# ─── 1. Удаляем ВТОРОЙ роут (после первого) ────────────────────────────────
markers = list(re.finditer(r'@app\.post\("/api/lanes/\{lane_id\}/show_rating"\)', src))
log(f"Найдено роутов: {len(markers)}")

if len(markers) > 1:
    # Удаляем все кроме первого
    for m in reversed(markers[1:]):
        # Начало функции: ищем def _or_show_rating до или после декоратора
        dec_start = m.start()
        func_start = src.find('async def _or_show_rating', dec_start)
        if func_start < 0 or func_start - dec_start > 200:
            func_start = dec_start
        
        # Конец функции: ищем следующий @app или def на нулевом отступе
        search_from = src.find(':', func_start) + 1  # после первой : (def ...):
        # Идём построчно, пока не встретим строку без отступа (следующий декоратор/функция)
        lines = src[search_from:].split('\n')
        end_offset = search_from
        for ln in lines:
            if ln and not ln[0].isspace() and not ln.startswith('#'):
                break
            end_offset += len(ln) + 1
        
        removed = src[dec_start:end_offset]
        log(f"  Удаляю дубликат ({len(removed)} символов)")
        src = src[:dec_start] + src[end_offset:]
    
    log(f"[OK] Осталось роутов: {len(list(re.finditer(chr(64)+'app.post(\"/api/lanes/{lane_id}/show_rating\")', src)))}")
else:
    log("[skip] Дубликатов нет")

# ─── 2. В единственный роут добавляем ws_hub.broadcast_to_lane ─────────────
m = re.search(r'@app\.post\("/api/lanes/\{lane_id\}/show_rating"\)', src)
if not m:
    log("[FAIL] Роут не найден"); sys.exit(2)

func_start = src.find('async def _or_show_rating', m.start())
if func_start < 0:
    log("[FAIL] Функция _or_show_rating не найдена"); sys.exit(3)

# Ищем return {"ok": True внутри функции
ret_pos = src.find('return {"ok": True, **_payload}', func_start)
if ret_pos < 0:
    log("[FAIL] return не найден"); sys.exit(4)

# Определяем отступ return
line_start = src.rfind('\n', 0, ret_pos) + 1
indent = src[line_start:ret_pos]

# Проверяем, есть ли уже ws_hub.broadcast_to_lane перед return
prev_chunk = src[max(0, ret_pos-1500):ret_pos]
if 'ws_hub.broadcast_to_lane' in prev_chunk:
    log("[skip] ws_hub.broadcast_to_lane уже есть")
else:
    ws_block = f'''{indent}# === WS broadcast (final) ===
{indent}try:
{indent}    await ws_hub.broadcast_to_lane(lane_id, "TV_MESSAGE", {{
{indent}        "lane_id": lane_id,
{indent}        "kind": "order_rating",
{indent}        "content": _or_json.dumps(_payload),
{indent}        "style": "celebration",
{indent}        "ts": _or_time.time(),
{indent}        "duration_ms": 15000,
{indent}    }})
{indent}    print(f"[RATING] WS broadcast sent to lane {{lane_id}} rows={{len(_payload.get('rows', []))}}", flush=True)
{indent}except Exception as _ws_err:
{indent}    print(f"[RATING] WS broadcast FAILED: {{_ws_err}}", flush=True)
{indent}# === /WS broadcast (final) ===
'''
    src = src[:line_start] + ws_block + src[line_start:]
    log("[OK] ws_hub.broadcast_to_lane добавлен")

# ─── 3. Заменяем logger.info на print(flush=True) — гарантированный вывод ─
src = src.replace(
    'logger.info("[RATING] show_rating: lane=%s order=%s gamesCount=%s rows=%s", lane_id, _payload.get("orderId"), _payload.get("gamesCount"), len(_payload.get("rows", [])))',
    'print(f"[RATING] show_rating: lane={lane_id} order={_payload.get(\'orderId\')} gamesCount={_payload.get(\'gamesCount\')} rows={len(_payload.get(\'rows\', []))}", flush=True)'
)
log("[OK] logger.info заменён на print(flush=True)")

p.write_text(src)
PY

# ─── 4. Проверка синтаксиса ────────────────────────────────────────────────
log "Checking syntax..."
if ! python3 -m py_compile "$FAST" 2>/tmp/py_err; then
    log "[FAIL] Syntax error:"
    cat /tmp/py_err
    cp "$BACKUP/server/api/fastapi_app.py" "$FAST"
    fail "Restored from backup"
fi
log "[OK] syntax valid"

# ─── 5. Проверяем, что осталось ровно 1 роут ───────────────────────────────
COUNT=$(grep -c '@app.post("/api/lanes/{lane_id}/show_rating")' "$FAST")
log "Роутов show_rating: $COUNT"
if [ "$COUNT" -ne 1 ]; then
    log "[FAIL] Ожидался 1 роут, найдено $COUNT"
    cp "$BACKUP/server/api/fastapi_app.py" "$FAST"
    fail "Restored"
fi

# ─── 6. Restart ─────────────────────────────────────────────────────────────
log "Restarting server..."
sudo systemctl restart bowsys
sleep 3

if systemctl is-active --quiet bowsys; then
    log "[OK] Server active"
else
    log "[FAIL] Server crashed:"
    journalctl -u bowsys -n 20 --no-pager | tail -20
    cp "$BACKUP/server/api/fastapi_app.py" "$FAST"
    sudo systemctl restart bowsys
    fail "Restored"
fi

# ─── 7. Прямой тест ─────────────────────────────────────────────────────────
log "Testing endpoint..."
RESP=$(curl -s -X POST http://127.0.0.1:3000/api/lanes/1/show_rating)
echo "  Response: $RESP"

log "=== Логи сервера за 5 секунд ==="
sleep 1
journalctl -u bowsys --since "5 sec ago" --no-pager | grep -E 'RATING' | tail -5

log "DONE. На TV: Unregister SW → Clear site data → Ctrl+Shift+R"
