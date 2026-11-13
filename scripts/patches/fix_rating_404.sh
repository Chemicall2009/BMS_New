#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

FAST="server/api/fastapi_app.py"
[[ -f "$FAST" ]] || fail "fastapi_app.py not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/fix-404-$TS"
mkdir -p "$BACKUP/server/api"
cp "$FAST" "$BACKUP/server/api/fastapi_app.py"
log "Backup → $BACKUP"

log "Checking and patching $FAST..."
FAST="$FAST" python3 <<'PY'
import os, re, pathlib, sys
p = pathlib.Path(os.environ["FAST"])
src = p.read_text()
log = lambda m: print(f"  {m}")

if '"/api/lanes/{lane_id}/show_rating"' in src:
    log("[OK] Route /show_rating already exists")
    sys.exit(0)

log("[WARN] Route /show_rating NOT found! Injecting...")

# 1. Ищем create_app
m = re.search(r'^def\s+create_app\s*\([^)]*\)[^:]*:', src, re.MULTILINE)
if not m:
    log("[FAIL] create_app not found"); sys.exit(2)

# 2. Ищем return app внутри create_app
start = m.end()
lines = src[start:].split('\n')
func_indent = 0
end_offset = None
offset = start
for ln in lines:
    stripped = ln.lstrip()
    if stripped and not ln.startswith(' ') and not ln.startswith('\t') and not stripped.startswith('#'):
        end_offset = offset
        break
    if 'return app' in ln:
        end_offset = offset + len(ln) + 1
        break
    offset += len(ln) + 1

if end_offset is None:
    log("[FAIL] return app not found"); sys.exit(3)

# Вставляем перед return app
insert_at = src.rfind('\n', start, end_offset) + 1

block = '''
    @app.post("/api/lanes/{lane_id}/show_rating")
    async def _or_show_rating(lane_id: int):
        _lane = state_mgr.lanes.get(lane_id) or state_mgr.lanes.get(str(lane_id))
        if not _lane:
            return {"ok": False, "error": "lane not found"}
        _payload = _or_aggregate_order_rating(_lane)
        _payload["laneId"] = lane_id
        import json as _or_json, time as _or_time
        logger.info("[RATING] show_rating: lane=%s gamesCount=%s", lane_id, _payload.get("gamesCount"))
        try:
            from server.modules.tv_message_bus import tv_bus as _tvb
        except Exception:
            try:
                from modules.tv_message_bus import tv_bus as _tvb
            except Exception:
                _tvb = None
        if _tvb is not None:
            try:
                _tvb.send(lane_id, "order_rating", _or_json.dumps(_payload), duration_ms=15000, style="celebration")
            except Exception:
                pass
        try:
            await ws_hub.broadcast_to_lane(lane_id, "TV_MESSAGE", {
                "lane_id": lane_id, "kind": "order_rating",
                "content": _or_json.dumps(_payload),
                "style": "celebration", "ts": _or_time.time(),
                "duration_ms": 15000,
            })
        except Exception:
            pass
        return {"ok": True, **_payload}

    @app.get("/api/lanes/{lane_id}/order_rating")
    async def _or_get_order_rating(lane_id: int):
        _lane = state_mgr.lanes.get(lane_id) or state_mgr.lanes.get(str(lane_id))
        if not _lane:
            return {"ok": False, "error": "lane not found"}
        return {"ok": True, **_or_aggregate_order_rating(_lane)}

'''
# Если функция _or_aggregate_order_rating отсутствует, добавим её перед create_app
if 'def _or_aggregate_order_rating' not in src:
    helper = '''def _or_aggregate_order_rating(_lane):
    _history = _lane.get("order_history") or []
    _order_id = _lane.get("order_id") or ""
    _agg = {}
    def _add(_nm, _sc, _win):
        _n = _nm or "Игрок"
        if _n not in _agg: _agg[_n] = {"name": _n, "games": 0, "wins": 0, "total": 0}
        _agg[_n]["games"] += 1
        _agg[_n]["total"] += int(_sc or 0)
        _agg[_n]["wins"] += int(_win)
    for _g in _history:
        _res = _g.get("results") if isinstance(_g, dict) else _g
        if not isinstance(_res, list): continue
        _sr = sorted(_res, key=lambda x: -(int(x.get("score") or 0)))
        for _i, _pl in enumerate(_sr):
            _add(_pl.get("name") or "Игрок", _pl.get("score") or 0, 1 if _i == 0 else 0)
    _rows = sorted(_agg.values(), key=lambda x: -x["total"])
    for _i, _r in enumerate(_rows):
        _r["avg"] = round(_r["total"] / _r["games"]) if _r["games"] else 0
        _r["place"] = _i + 1
    return {"gamesCount": len(_history), "orderId": _order_id, "rows": _rows}

'''
    src = src[:m.start()] + helper + src[m.start():]
    insert_at += len(helper)
    log("[OK] Added _or_aggregate_order_rating helper")

src = src[:insert_at] + block + src[insert_at:]
p.write_text(src)
log("[OK] Injected /show_rating and /order_rating routes")
PY

log "Checking syntax..."
if ! python3 -m py_compile "$FAST" 2>/tmp/py_err; then
    log "[FAIL] Syntax error:"
    cat /tmp/py_err
    cp "$BACKUP/server/api/fastapi_app.py" "$FAST"
    fail "Restored from backup"
fi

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

log "Testing endpoint locally..."
RESP=$(curl -s -X POST http://127.0.0.1:3000/api/lanes/1/show_rating)
if [[ -n "$RESP" ]]; then
    log "[OK] Endpoint responded: $RESP"
else
    log "[FAIL] Endpoint still returns empty (404 or crash)"
fi

log "DONE. На TV: Unregister SW → Clear site data → Ctrl+Shift+R"
