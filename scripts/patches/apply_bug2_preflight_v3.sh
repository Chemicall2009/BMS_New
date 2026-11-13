#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

FAST="server/api/fastapi_app.py"
[[ -f "$FAST" ]] || fail "$FAST not found"

# ── 1. Restore fastapi_app.py из bugs-fix-v2 backup ─────────────────────
LAST_BK=$(ls -dt _patch_backups/bugs-fix-v2-*/server/api/fastapi_app.py 2>/dev/null | head -1)
[[ -n "$LAST_BK" ]] || fail "No bugs-fix-v2 backup for fastapi_app.py"
log "Restoring fastapi_app.py from: $LAST_BK"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/preflight-v3-$TS"
mkdir -p "$BACKUP/server/api"
cp "$FAST" "$BACKUP/server/api/fastapi_app.py"
log "Current broken saved → $BACKUP"

cp "$LAST_BK" "$FAST"

python3 -m py_compile "$FAST" || { cp "$BACKUP/server/api/fastapi_app.py" "$FAST"; fail "restored file doesn't compile"; }
log "[OK] restored & compiles"

# ── 2. Проверить что server работает ─────────────────────────────────────
log "Restarting server with restored file..."
sudo systemctl restart bowsys
sleep 3
if ! systemctl is-active --quiet bowsys; then
    log "[FAIL] Server crashed after restore:"
    journalctl -u bowsys -n 20 --no-pager | tail -15
    fail "Restore didn't help"
fi

HEALTH=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3000/api/health)
log "  /api/health → HTTP $HEALTH"
if [ "$HEALTH" != "200" ]; then
    log "[FAIL] health not 200, saving current for inspection"
    cp "$FAST" "$BACKUP/fastapi_broken_after_restore.py"
    fail "still broken"
fi
log "[OK] server works"

# ── 3. Insert PREFLIGHT_V3_GUARD into existing _run_preflight ────────────
log "Inserting PREFLIGHT_V3_GUARD..."
FAST="$FAST" python3 <<'PY'
import os, pathlib, ast, sys
p = pathlib.Path(os.environ["FAST"]); src = p.read_text()

try:
    tree = ast.parse(src)
except SyntaxError as e:
    print(f"  [FAIL] parse error: {e}"); sys.exit(2)

# find _run_preflight
target = None
for node in ast.walk(tree):
    if isinstance(node, ast.AsyncFunctionDef) and node.name == "_run_preflight":
        target = node
        break

if not target:
    print("  [FAIL] _run_preflight not found"); sys.exit(2)

lines = src.split('\n')
func_line = lines[target.lineno - 1]
func_indent = len(func_line) - len(func_line.lstrip())
body_indent = func_indent + 4

print(f"  Found _run_preflight: line {target.lineno}, def_indent={func_indent}, body_indent={body_indent}")

# Determine insert position: after docstring (if any) or right after def
body = target.body
if (body and isinstance(body[0], ast.Expr)
        and isinstance(body[0].value, ast.Constant)
        and isinstance(body[0].value.value, str)):
    insert_line_idx = body[0].end_lineno   # 0-based exclusive end -> next line
else:
    insert_line_idx = target.lineno        # right after def line (0-based: target.lineno is 1-based end of def)

# Sanity: insert_line_idx must be within function
if insert_line_idx >= target.end_lineno:
    print(f"  [WARN] insert at {insert_line_idx}, func ends at {target.end_lineno}, using +1")
    insert_line_idx = min(insert_line_idx + 1, target.end_lineno - 1)

ind = ' ' * body_indent
ind2 = ' ' * (body_indent + 4)
ind3 = ' ' * (body_indent + 8)

guard = f'''{ind}# === PREFLIGHT_V3_GUARD ===
{ind}# Заменяет оригинальную логику для двух случаев:
{ind}#   2nd + 10 pins → CYCLE + MOD_1_2 (сброс флага без сметания)
{ind}#   1st + <10 pins → CYCLE (без STRIKE_PULSE)
{ind}# Остальное отдаём оригиналу (1st+10 SKIP, camera offline SKIP,
{ind}# 2nd+<10 CYCLE, etc).
{ind}try:
{ind2}_pf_lane = state_mgr.lanes.get(lane_id) or state_mgr.lanes.get(str(lane_id))
{ind2}_pf_2nd = bool((_pf_lane or {{}}).get("pinsetter_2nd", False))
{ind2}_pf_gs = (settings_mgr.get() or {{}}).get("gameSettings", {{}}) or {{}}
{ind2}_pf_fbox = registry_mgr.get_fbox_ip_for_lane(lane_id)
{ind2}_pf_standing = None
{ind2}if _pf_fbox:
{ind3}try:
{ind3}    _pf_standing = await camera_client.get_standing_pins(lane_id)
{ind3}except Exception:
{ind3}    _pf_standing = None
{ind2}# Case A: 2nd + 10 pins → CYCLE + MOD_1_2
{ind2}if _pf_2nd and _pf_fbox and _pf_standing is not None and len(_pf_standing) == 10:
{ind3}_pf_cyc = int(_pf_gs.get("pulseCycleMs", 700))
{ind3}_pf_half = int(_pf_gs.get("pulseHalfCycleMs", 700))
{ind3}_pf_wait = int(_pf_gs.get("strikeModifierWindowMs", 2600))
{ind3}_pf_cw = float(_pf_gs.get("preflightCycleWaitSec", 5.0))
{ind3}logger.info("[Preflight v3] lane=%s: 2nd+10 → CYCLE(%d)+MOD_1_2(%d)", lane_id, _pf_cyc, _pf_half)
{ind3}try:
{ind3}    await udp_sender.cycle(_pf_fbox, _pf_cyc)
{ind3}    await asyncio.sleep(_pf_wait / 1000.0)
{ind3}    await udp_sender.mod_1_2(_pf_fbox, _pf_half)
{ind3}    await asyncio.sleep(_pf_cw)
{ind3}    if isinstance(_pf_lane, dict):
{ind3}        _pf_lane["pinsetter_2nd"] = False
{ind3}    _pf_result = {{"running": False, "was_2nd": True, "camera_ok": True,
{ind3}                  "pins_before": _pf_standing, "pins_after": _pf_standing,
{ind3}                  "action": "cycle_plus_mod_1_2"}}
{ind3}    if isinstance(_pf_lane, dict):
{ind3}        _pf_lane["preflight"] = _pf_result
{ind3}    return {{"ok": True, **_pf_result}}
{ind3}except Exception as _pf_e:
{ind3}    logger.error("[Preflight v3] CYCLE+MOD_1_2 failed: %s", _pf_e)
{ind2}# Case B: 1st + <10 pins → CYCLE (no STRIKE_PULSE, no modifier)
{ind2}elif (not _pf_2nd) and _pf_fbox and _pf_standing is not None and 0 < len(_pf_standing) < 10:
{ind3}_pf_cyc = int(_pf_gs.get("pulseCycleMs", 700))
{ind3}_pf_cw = float(_pf_gs.get("preflightCycleWaitSec", 5.0))
{ind3}logger.info("[Preflight v3] lane=%s: 1st+%d → CYCLE (no modifier)", lane_id, len(_pf_standing))
{ind3}try:
{ind3}    await udp_sender.cycle(_pf_fbox, _pf_cyc)
{ind3}    await asyncio.sleep(_pf_cw)
{ind3}    _pf_result = {{"running": False, "was_2nd": False, "camera_ok": True,
{ind3}                  "pins_before": _pf_standing, "pins_after": [],
{ind3}                  "action": "cycle_1st_partial"}}
{ind3}    if isinstance(_pf_lane, dict):
{ind3}        _pf_lane["preflight"] = _pf_result
{ind3}    return {{"ok": True, **_pf_result}}
{ind3}except Exception as _pf_e:
{ind3}    logger.error("[Preflight v3] CYCLE failed: %s", _pf_e)
{ind}except Exception as _pf_outer:
{ind2}logger.warning("[Preflight v3] guard skipped: %s", _pf_outer)
{ind}# === /PREFLIGHT_V3_GUARD ===
'''

new_lines = lines[:insert_line_idx] + guard.split('\n') + lines[insert_line_idx:]
new_src = '\n'.join(new_lines)

# Validate
try:
    compile(new_src, "<new>", "exec")
    ast.parse(new_src)
except SyntaxError as e:
    print(f"  [FAIL] new source invalid: {e}")
    sys.exit(3)

p.write_text(new_src)
print(f"  [OK] guard inserted at line {insert_line_idx + 1}")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/api/fastapi_app.py" "$FAST"; fail "patch failed"; }

# ── 4. Verify + restart ───────────────────────────────────────────────────
python3 -m py_compile "$FAST" || { cp "$BACKUP/server/api/fastapi_app.py" "$FAST"; fail "syntax error"; }
log "[OK] compiles"

# ensure asyncio import
if ! grep -qE '^import asyncio' "$FAST"; then
    log "Adding 'import asyncio'..."
    python3 -c "
import pathlib
p = pathlib.Path('$FAST'); s = p.read_text()
if 'import asyncio' not in s.split('\n')[0:30].__str__():
    lines = s.split('\n')
    for i, ln in enumerate(lines):
        if ln.startswith('from fastapi') or ln.startswith('import '):
            lines.insert(i, 'import asyncio')
            break
    p.write_text('\n'.join(lines))
"
    python3 -m py_compile "$FAST" || { cp "$BACKUP/server/api/fastapi_app.py" "$FAST"; fail "asyncio import broke"; }
fi

log "Restarting server..."
sudo systemctl restart bowsys
sleep 3
if ! systemctl is-active --quiet bowsys; then
    log "[FAIL] Server crashed:"
    journalctl -u bowsys -n 20 --no-pager | tail -15
    cp "$BACKUP/server/api/fastapi_app.py" "$FAST"
    sudo systemctl restart bowsys
    fail "Restored"
fi
log "[OK] Server active"

HEALTH=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3000/api/health)
log "  /api/health → HTTP $HEALTH"
[ "$HEALTH" = "200" ] || fail "health not 200 — server broken again"

# ── 5. Verify _run_preflight structure ───────────────────────────────────
echo ""
echo "═══════════ ВЕРФИКАЦИЯ ═══════════"
echo "  --- _run_preflight структура ---"
FAST="$FAST" python3 <<'PY'
import os, pathlib, ast
p = pathlib.Path(os.environ["FAST"]); src = p.read_text()
tree = ast.parse(src)
for node in ast.walk(tree):
    if isinstance(node, ast.AsyncFunctionDef) and node.name == "_run_preflight":
        lines = src.split('\n')
        func_line = lines[node.lineno - 1]
        indent = len(func_line) - len(func_line.lstrip())
        # Find parent (is it inside create_app?)
        parent_info = "top-level"
        def find_parent(t, target):
            for child in ast.iter_child_nodes(t):
                for sub in ast.walk(child):
                    if sub is target:
                        return child
            return None
        parent = find_parent(tree, node)
        print(f"  _run_preflight: line {node.lineno}, def_indent={indent}")
        print(f"  parent function: {getattr(parent, 'name', 'module') if parent else 'module'}")
        if indent == 0:
            print("  ⚠️  def at 0 indent (top-level)")
        else:
            print(f"  ✅ def at {indent} indent (inside {getattr(parent, 'name', '?')})")
        break
PY

echo ""
echo "  --- PREFLIGHT_V3_GUARD markers ---"
grep -c 'PREFLIGHT_V3_GUARD' "$FAST"

echo ""
echo "  --- guard logic snippets ---"
grep -n 'cycle_plus_mod_1_2\|cycle_1st_partial' "$FAST" | head -5

echo ""
cat <<'EOF'
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DONE.  Backup: восстановление из bugs-fix-v2, guard из preflight-v3

Что сделано:
  1. Восстановлен fastapi_app.py из bugs-fix-v2 (до поломки)
  2. Проверено: server active, /api/health → 200
  3. AST-инъекция guard в начало _run_preflight (с правильным отступом)
  4. Проверено: fastapi компилируется, server работает, health OK

BUG 1 (scoring) и BUG 3 (6 players) — БЕЗ ИЗМЕНЕНИЙ (они уже были
применены до этого и работают, файлы TvPanel/Admin/CSS не тронуты).

BUG 2 — новая логика:
  2nd + 10 pins → CYCLE(700) + sleep(2600) + MOD_1_2(700), return
  1st + <10 pins → CYCLE(700), return (без STRIKE_PULSE!)
  Остальные случаи — оригинальная _run_preflight

Проверка:
  1. curl http://127.0.0.1:3000/api/health   # должен быть 200
  2. Запусти игру при 2nd + 10
  3. journalctl -u bowsys -n 20 --no-pager | grep -i Preflight

  Ожидается:
    [Preflight v3] lane=1: 2nd+10 → CYCLE(700)+MOD_1_2(700)
    [UDP→] CYCLE:700 → 192.168.2.95:8890
    [UDP→] MOD_1_2:700 → 192.168.2.95:8890

  Для 1st + <10:
    [Preflight v3] lane=1: 1st+N → CYCLE (no modifier)

Если /api/health опять не 200:
  → скрипт уже восстановил (rollback сработал)
  → пришли $BACKUP/server/api/fastapi_app.py (broken) и вывод
    journalctl -u bowsys -n 30
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EOF
