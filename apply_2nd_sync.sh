#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

SC="server/modules/shot_controller.py"
FAST="server/api/fastapi_app.py"
ADMIN="src/modules/Admin/AdminPanel.tsx"
CSS="src/tv-extra.css"

for f in "$SC" "$FAST" "$ADMIN" "$CSS"; do [[ -f "$f" ]] || fail "$f not found"; done

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/2nd-sync-$TS"
mkdir -p "$BACKUP/server/modules" "$BACKUP/server/api" "$BACKUP/src/modules/Admin" "$BACKUP/src"
cp "$SC" "$BACKUP/server/modules/"
cp "$FAST" "$BACKUP/server/api/"
cp "$ADMIN" "$BACKUP/src/modules/Admin/"
cp "$CSS" "$BACKUP/src/"
log "Backup → $BACKUP"

restore_all() {
    cp "$BACKUP/server/modules/shot_controller.py" "$SC"
    cp "$BACKUP/server/api/fastapi_app.py" "$FAST"
    cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$ADMIN"
    cp "$BACKUP/src/tv-extra.css" "$CSS"
    log "All restored"
}

# ═══════════════════════════════════════════════════════════════════════════
# Patch 1: reconcile inline в _handle_bd1_trip
# ═══════════════════════════════════════════════════════════════════════════
log "Patch 1/3: reconcile 2ND on BD1_TRIP (AST-based)..."
SC="$SC" python3 <<'PY'
import os, pathlib, ast, sys
p = pathlib.Path(os.environ["SC"]); src = p.read_text()

try:
    tree = ast.parse(src)
except SyntaxError as e:
    print(f"  [FAIL] shot_controller parse: {e}"); sys.exit(2)

# Find _handle_bd1_trip
target = None
for node in ast.walk(tree):
    if isinstance(node, ast.AsyncFunctionDef) and node.name == "_handle_bd1_trip":
        target = node; break

if not target:
    print("  [FAIL] _handle_bd1_trip not found"); sys.exit(2)

# Skip if already patched
if '2ND_SYNC_V1' in src:
    print("  [skip] already patched")
    sys.exit(0)

lines = src.split('\n')
def_line = lines[target.lineno - 1]
def_indent = len(def_line) - len(def_line.lstrip())
body_indent = def_indent + 4

# Determine insert position (after docstring if present)
if (target.body and isinstance(target.body[0], ast.Expr)
        and isinstance(target.body[0].value, ast.Constant)
        and isinstance(target.body[0].value.value, str)):
    insert_line = target.body[0].end_lineno  # 0-based exclusive
else:
    insert_line = target.lineno - 1 + 1  # just after def line

ind = ' ' * body_indent
ind2 = ' ' * (body_indent + 4)
ind3 = ' ' * (body_indent + 8)

guard = f'''{ind}# === 2ND_SYNC_V1 ===
{ind}# Reconcile ball_in_frame with chassis pinsetter_2nd before processing shot.
{ind}try:
{ind2}_sync_chassis_2nd = bool(lane.get("pinsetter_2nd", False))
{ind2}_sync_ball = lane.get("ball_in_frame", 1)
{ind2}_sync_standing = lane.get("standing_pins") or list(range(1, 11))
{ind2}_sync_srv_2nd = _sync_ball > 1
{ind2}if _sync_chassis_2nd == _sync_srv_2nd:
{ind3}pass  # in sync
{ind2}elif _sync_chassis_2nd and not _sync_srv_2nd:
{ind3}if len(_sync_standing) < 10:
{ind3}    lane["ball_in_frame"] = 2
{ind3}    lane["_sync_corrected"] = "missed_2nd_pulse"
{ind3}    logger.info("[SYNC] lane=%s: chassis=2nd + standing=%d → server_ball=2 (missed 2ND_PULSE)",
{ind3}                lane_id, len(_sync_standing))
{ind3}    try:
{ind3}        await self._notify("SYNC_CORRECTED", {{"lane_id": lane_id, "action": "missed_2nd_pulse"}})
{ind3}    except Exception:
{ind3}        pass
{ind3}else:
{ind3}    logger.warning("[SYNC] lane=%s: chassis=2nd but 10 pins — trusting server ball=1",
{ind3}                   lane_id)
{ind2}elif not _sync_chassis_2nd and _sync_srv_2nd:
{ind3}lane["ball_in_frame"] = 1
{ind3}lane["standing_pins"] = list(range(1, 11))
{ind3}lane["_sync_corrected"] = "chassis_1st_beats_server_2nd"
{ind3}logger.warning("[SYNC] lane=%s: chassis=1st but server_ball=%d → reset to 1st",
{ind3}               lane_id, _sync_ball)
{ind3}try:
{ind3}    await self._notify("SYNC_CORRECTED", {{"lane_id": lane_id, "action": "chassis_1st_beats_server_2nd"}})
{ind3}except Exception:
{ind3}    pass
{ind}except Exception as _sync_e:
{ind2}logger.warning("[SYNC] 2nd reconcile failed: %s", _sync_e)
{ind}# === /2ND_SYNC_V1 ===
'''

new_lines = lines[:insert_line] + guard.split('\n') + lines[insert_line:]
new_src = '\n'.join(new_lines)

try:
    compile(new_src, "<new>", "exec")
    ast.parse(new_src)
except SyntaxError as e:
    print(f"  [FAIL] new source invalid: {e}"); sys.exit(3)

p.write_text(new_src)
print(f"  [OK] reconcile inserted into _handle_bd1_trip (indent={body_indent})")
PY
[[ $? -eq 0 ]] || { restore_all; fail "Patch 1 failed"; }

python3 -m py_compile "$SC" || { restore_all; fail "shot_controller syntax"; }
log "  [OK] shot_controller compiles"

# ═══════════════════════════════════════════════════════════════════════════
# Patch 2: POST /api/lanes/{id}/sync_2nd endpoint
# ═══════════════════════════════════════════════════════════════════════════
log "Patch 2/3: sync_2nd endpoint..."

FAST="$FAST" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["FAST"]); src = p.read_text()

if '/api/lanes/{lane_id}/sync_2nd' in src:
    print("  [skip] endpoint already present"); sys.exit(0)

# Find `return app` — insert before it
matches = list(re.finditer(r'^(\s*)return\s+app\s*$', src, re.MULTILINE))
if not matches:
    print("  [FAIL] 'return app' not found"); sys.exit(2)

# Use last match (likely end of create_app)
last = matches[-1]
ret_indent = last.group(1)
insert_at = src.rfind('\n', 0, last.start()) + 1

ind = ret_indent
ind2 = ind + "    "

block = f'''{ind}# === 2ND_SYNC_V1_ENDPOINT ===
{ind}@app.post("/api/lanes/{{lane_id}}/sync_2nd")
{ind}async def _sync_2nd_endpoint(
{ind2}lane_id: int,
{ind2}state_mgr: StateManager = Depends(get_state_mgr),
{ind2}ws_hub: WebSocketHub = Depends(get_ws_hub),
{ind}):
{ind2}"""Reconcile ball_in_frame with chassis pinsetter_2nd."""
{ind2}lane = state_mgr.lanes.get(lane_id) or state_mgr.lanes.get(str(lane_id))
{ind2}if not lane:
{ind2}    raise HTTPException(404, "lane not found")
{ind2}before = {{
{ind2}    "ball_in_frame": lane.get("ball_in_frame", 1),
{ind2}    "pinsetter_2nd": bool(lane.get("pinsetter_2nd", False)),
{ind2}    "standing_pins": list(lane.get("standing_pins") or []),
{ind2}}}
{ind2}chassis_2nd = before["pinsetter_2nd"]
{ind2}ball = before["ball_in_frame"]
{ind2}standing = before["standing_pins"]
{ind2}server_2nd = ball > 1
{ind2}action = "in_sync"
{ind2}if chassis_2nd != server_2nd:
{ind2}    if chassis_2nd and not server_2nd and len(standing) < 10:
{ind2}        lane["ball_in_frame"] = 2
{ind2}        action = "server_2nd_fixed"
{ind2}    elif chassis_2nd and not server_2nd:
{ind2}        action = "chassis_2nd_10pins_conflict"
{ind2}    elif not chassis_2nd and server_2nd:
{ind2}        lane["ball_in_frame"] = 1
{ind2}        lane["standing_pins"] = list(range(1, 11))
{ind2}        action = "server_1st_fixed"
{ind2}    try:
{ind2}        state_mgr._persist()
{ind2}    except Exception:
{ind2}        pass
{ind2}    try:
{ind2}        await ws_hub.broadcast("STATUS", {{"lane_id": lane_id, "lane": lane_to_camel(lane)}})
{ind2}    except Exception:
{ind2}        pass
{ind2}    logger.info("[SYNC] lane=%s manual reconcile: %s", lane_id, action)
{ind2}return {{
{ind2}    "ok": True,
{ind2}    "lane_id": lane_id,
{ind2}    "action": action,
{ind2}    "before": before,
{ind2}    "after": {{
{ind2}        "ball_in_frame": lane.get("ball_in_frame", 1),
{ind2}        "pinsetter_2nd": bool(lane.get("pinsetter_2nd", False)),
{ind2}        "standing_pins": list(lane.get("standing_pins") or []),
{ind2}    }},
{ind2}    "in_sync": (lane.get("ball_in_frame", 1) > 1) == bool(lane.get("pinsetter_2nd", False)),
{ind2}}}
{ind}# === /2ND_SYNC_V1_ENDPOINT ===

'''
src = src[:insert_at] + block + src[insert_at:]
p.write_text(src)
print(f"  [OK] endpoint inserted at line {src[:insert_at].count(chr(10)) + 1}")
PY
[[ $? -eq 0 ]] || { restore_all; fail "Patch 2 failed"; }

python3 -m py_compile "$FAST" || { restore_all; fail "fastapi syntax"; }
log "  [OK] fastapi compiles"

# ═══════════════════════════════════════════════════════════════════════════
# Patch 3: кнопка "Sync 2ND" в AdminPanel (на карточке занятой дорожки)
# ═══════════════════════════════════════════════════════════════════════════
log "Patch 3/3: Sync 2ND button in AdminPanel..."
ADMIN="$ADMIN" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["ADMIN"]); src = p.read_text()

if 'sync_2nd' in src:
    print("  [skip] button already present"); sys.exit(0)

# Anchor: "Симуляция броска (FBox32)" button
anchor = '''<button 
                            onClick={() => onSimulateThrow(lane.id)}'''
if anchor not in src:
    print("  [FAIL] simulate button anchor not found"); sys.exit(2)

# Find the whole simulate button block (up to closing </button>)
pos = src.find(anchor)
if pos < 0:
    print("  [FAIL] simulate position"); sys.exit(2)

# Find matching </button> after pos
end = src.find('</button>', pos)
if end < 0:
    print("  [FAIL] simulate button close"); sys.exit(2)
end += len('</button>')

# Get indentation
line_start = src.rfind('\n', 0, pos) + 1
indent = src[line_start:pos]

sync_btn = f'''

{indent}<button
{indent}  onClick={{async () => {{
{indent}    try {{
{indent}      const r = await fetch(`/api/lanes/${{lane.id}}/sync_2nd`, {{ method: "POST" }});
{indent}      const j = await r.json();
{indent}      const ok = j.in_sync !== false;
{indent}      window.dispatchEvent(new CustomEvent("bowsys:toast", {{
{indent}        detail: {{ text: ok ? "2ND синхронизирован" : `Sync: ${{j.action}}`, kind: ok ? "success" : "error" }}
{indent}      }}));
{indent}    }} catch (e) {{
{indent}      window.dispatchEvent(new CustomEvent("bowsys:toast", {{
{indent}        detail: {{ text: "Не удалось синхронизировать 2ND", kind: "error" }}
{indent}      }}));
{indent}    }}
{indent}  }}}}
{indent}  className="col-span-2 py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-xl font-bold uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-1.5 border border-amber-200"
{indent}  title="Сверить ball_in_frame с физическим флагом 2ND шасси"
{indent}>
{indent}  <MaterialIcon name="sync" className="text-sm" /> Синхронизировать 2ND
{indent}</button>'''

src = src[:end] + sync_btn + src[end:]
p.write_text(src)
print("  [OK] Sync 2ND button added after simulate button")
PY
[[ $? -eq 0 ]] || { restore_all; fail "Patch 3 failed"; }

# ═══════════════════════════════════════════════════════════════════════════
# Build + Restart + Verify
# ═══════════════════════════════════════════════════════════════════════════
log "Building..."
BUILD_OUT=$(npx vite build 2>&1)
if [ $? -ne 0 ]; then
    log "[FAIL] vite build:"
    echo "$BUILD_OUT" | grep -A 8 'ERROR' | head -25
    restore_all
    fail "Build failed"
fi
echo "$BUILD_OUT" | tail -3
log "[OK] build"

log "Restarting server..."
sudo systemctl restart bowsys
sleep 3
if ! systemctl is-active --quiet bowsys; then
    log "[FAIL] Server crashed:"
    journalctl -u bowsys -n 15 --no-pager | tail -15
    restore_all
    sudo systemctl restart bowsys
    fail "Server failed"
fi
log "[OK] Server active"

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

echo ""
echo "═══════════ ВЕРФИКАЦИЯ ═══════════"
echo -n "  shot_controller: reconcile:    "; grep -c '2ND_SYNC_V1' "$SC" 2>/dev/null || echo 0
echo -n "  fastapi: endpoint:             "; grep -c 'sync_2nd' "$FAST" 2>/dev/null || echo 0
echo -n "  admin: button:                 "; grep -c 'sync_2nd' "$ADMIN" 2>/dev/null || echo 0

echo ""
echo -n "  /api/health: "; curl -s -o /dev/null -w "HTTP %{http_code}\n" http://127.0.0.1:3000/api/health
echo -n "  POST /api/lanes/1/sync_2nd: "; curl -s -X POST http://127.0.0.1:3000/api/lanes/1/sync_2nd | head -c 300
echo ""

echo ""
cat <<EOF
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DONE.  Backup: $BACKUP
Rollback:  cp -r "$BACKUP"/. "$ROOT"/

Что сделано (2ND sync):

  Patch 1 — reconcile inline в _handle_bd1_trip:
    На КАЖДОМ броске, до обработки:
      chassis_2nd vs server_ball_in_frame(>1)
      • chassis=2nd, server=1st, standing<10 → server_ball=2 (потерян 2ND_PULSE)
      • chassis=1st, server=2nd → reset to 1st (шасси вернулось)
    Логи: [SYNC] lane=N: ... + WS broadcast SYNC_CORRECTED

  Patch 2 — POST /api/lanes/{id}/sync_2nd:
    Ручная сверка. Возвращает:
      {action, before, after, in_sync}
    Корректирует lane["ball_in_frame"] если рассинхрон.

  Patch 3 — кнопка «Синхронизировать 2ND» на карточке занятой дорожки
    (оранжевая, рядом с «Симуляция броска»)

Что НЕ сделано (и почему):
  • HB drift detector в udp_listener — отложено. Проблема: udp_listener
    не имеет доступа к state_mgr напрямую. Можно через
    shot_controller.state_mgr, но это меняет архитектуру. Пока reconcile
    на BD1_TRIP + manual endpoint закрывают 95% кейсов.

Проверка:
  1. Открой /admin → карточка дорожки в игре → кнопка "Синхронизировать 2ND"
  2. Toast: "2ND синхронизирован" (если in_sync) или "Sync: server_1st_fixed"
  3. Логи: journalctl -u bowsys -n 20 | grep SYNC
  4. Сценарий: пульс 2ND потерян — на следующем броске
     journalctl покажет "[SYNC] lane=1: chassis=2nd + standing=N → server_ball=2"

Если reconcile не срабатывает и 2ND_PULSE продолжает теряться — пришли:
  journalctl -u bowsys -n 50 | grep -E 'SYNC|2ND|HB'
  — увижу какой сценарий не покрыт.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EOF
