#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"
ADMIN="src/modules/Admin/AdminPanel.tsx"
FAST="server/api/fastapi_app.py"
CSS="src/tv-extra.css"

for f in "$TV" "$ADMIN" "$FAST" "$CSS"; do [[ -f "$f" ]] || fail "$f not found"; done

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/bugs-fix-v2-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/src/modules/Admin" "$BACKUP/server/api" "$BACKUP/src" "$BACKUP/snippets"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
cp "$ADMIN" "$BACKUP/src/modules/Admin/"
cp "$FAST" "$BACKUP/server/api/"
cp "$CSS" "$BACKUP/src/"
log "Backup → $BACKUP"

restore_all() {
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$ADMIN"
    cp "$BACKUP/server/api/fastapi_app.py" "$FAST"
    cp "$BACKUP/src/tv-extra.css" "$CSS"
    log "All files restored"
}

# ═══════════════════════════════════════════════════════════════════════════
# DIAGNOSTIC: Полная _run_preflight (сохранить snippet + показать)
# ═══════════════════════════════════════════════════════════════════════════
echo "═══════════ ДИАГНОСТИКА _run_preflight ═══════════"
FAST="$FAST" BACKUP="$BACKUP" python3 <<'PY'
import os, pathlib, ast, sys
p = pathlib.Path(os.environ["FAST"]); src = p.read_text()
backup = os.environ["BACKUP"]

try:
    tree = ast.parse(src)
except SyntaxError as e:
    print(f"  [FAIL] fastapi_app.py does not parse: {e}")
    sys.exit(2)

target = None
for node in ast.walk(tree):
    if isinstance(node, (ast.AsyncFunctionDef, ast.FunctionDef)) and node.name == "_run_preflight":
        target = node
        break

if not target:
    print("  [FAIL] _run_preflight NOT FOUND in AST")
    sys.exit(2)

start_line = target.lineno - 1
end_line = target.end_lineno  # exclusive (0-based)
lines = src.split('\n')
func_lines = lines[start_line:end_line]

print(f"  Найдена: строки {target.lineno}-{target.end_lineno} ({len(func_lines)} строк)")
print(f"  Тип: {'async' if isinstance(target, ast.AsyncFunctionDef) else 'sync'}")
print(f"  Декораторы: {len(target.decorator_list)}")

# Save as snippet for inspection
snippet = pathlib.Path(backup) / "snippets" / "_run_preflight_current.py"
snippet.write_text('\n'.join(func_lines))
print(f"  Snippet сохранён: {snippet}")

# Show first 80 lines
print("\n--- ПЕРВЫЕ 80 СТРОК ---")
for i, ln in enumerate(func_lines[:80], start=target.lineno):
    print(f"  {i:4d} | {ln}")

# Find "2nd" / "half_cycle" references
print("\n--- ГДЕ УПОМИНАЕТСЯ 2nd / half_cycle / cycle ---")
for i, ln in enumerate(func_lines, start=target.lineno):
    if any(k in ln.lower() for k in ['pinsetter_2nd', 'half_cycle', 'strike_pulse', '"2nd"', "'2nd'"]):
        print(f"  {i:4d} | {ln}")
PY

echo ""

# ═══════════════════════════════════════════════════════════════════════════
# BUG 1: Скоринг (Итого) — cumulative_score
# ═══════════════════════════════════════════════════════════════════════════
log "BUG 1: Fixing scoring (Итого)..."
TV="$TV" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()

new_func = '''function calcPlayerScore(player: any): number {
  if (!player) return 0;
  if (typeof player.totalScore === 'number' && !isNaN(player.totalScore)) {
    return player.totalScore;
  }
  if (typeof player.total_score === 'number' && !isNaN(player.total_score)) {
    return player.total_score;
  }
  if (!Array.isArray(player.frames) || player.frames.length === 0) return 0;
  for (let i = player.frames.length - 1; i >= 0; i--) {
    const f = player.frames[i];
    if (!f || typeof f !== 'object') continue;
    if (f.completed !== true) continue;
    if (typeof f.cumulative_score === 'number') return f.cumulative_score;
    if (typeof f.cumulativeScore === 'number') return f.cumulativeScore;
  }
  return 0;
}'''

start = src.find('function calcPlayerScore(player: any): number {')
if start < 0:
    print("  [FAIL] calcPlayerScore not found"); sys.exit(2)

op = src.find('{', start)
depth = 0; i = op
while i < len(src):
    if src[i] == '{': depth += 1
    elif src[i] == '}':
        depth -= 1
        if depth == 0: break
    i += 1
end = i + 1
src = src[:start] + new_func + src[end:]
p.write_text(src)
print("  [OK] TvPanel.calcPlayerScore")
PY
[[ $? -eq 0 ]] || { restore_all; fail "BUG 1 (TV) failed"; }

ADMIN="$ADMIN" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["ADMIN"]); src = p.read_text()

new_func = '''function getPlayerTotalScore(p: any): number {
  if (!p) return 0;
  if (typeof p.totalScore === "number" && !isNaN(p.totalScore)) return p.totalScore;
  if (typeof p.total_score === "number" && !isNaN(p.total_score)) return p.total_score;
  if (!Array.isArray(p.frames) || p.frames.length === 0) return 0;
  for (let i = p.frames.length - 1; i >= 0; i--) {
    const f = p.frames[i];
    if (!f || typeof f !== "object") continue;
    if (f.completed !== true) continue;
    if (typeof f.cumulative_score === "number") return f.cumulative_score;
    if (typeof f.cumulativeScore === "number") return f.cumulativeScore;
  }
  return 0;
}'''

start = src.find('function getPlayerTotalScore(p: any): number {')
if start < 0:
    print("  [FAIL] getPlayerTotalScore not found"); sys.exit(2)
op = src.find('{', start)
depth = 0; i = op
while i < len(src):
    if src[i] == '{': depth += 1
    elif src[i] == '}':
        depth -= 1
        if depth == 0: break
    i += 1
end = i + 1
src = src[:start] + new_func + src[end:]
p.write_text(src)
print("  [OK] AdminPanel.getPlayerTotalScore")
PY
[[ $? -eq 0 ]] || { restore_all; fail "BUG 1 (Admin) failed"; }

# ═══════════════════════════════════════════════════════════════════════════
# BUG 2: Preflight — AST-based replacement (безопасная замена)
# ═══════════════════════════════════════════════════════════════════════════
log "BUG 2: Replacing _run_preflight (AST-based)..."
FAST="$FAST" python3 <<'PY'
import os, pathlib, ast, sys
p = pathlib.Path(os.environ["FAST"]); src = p.read_text()

try:
    tree = ast.parse(src)
except SyntaxError as e:
    print(f"  [FAIL] fastapi_app.py parse error: {e}")
    sys.exit(2)

target = None
for node in ast.walk(tree):
    if isinstance(node, (ast.AsyncFunctionDef, ast.FunctionDef)) and node.name == "_run_preflight":
        target = node
        break

if not target:
    print("  [FAIL] _run_preflight not found"); sys.exit(2)

start_line = target.lineno - 1
end_line = target.end_lineno  # exclusive
lines = src.split('\n')

# Preserve decorators if any
decorator_lines = []
if target.decorator_list:
    dec_start = target.decorator_list[0].lineno - 1
    decorator_lines = lines[dec_start:start_line]
    start_line = dec_start

new_func = '''async def _run_preflight(lane_id: int):
    """Preflight v3: проверка 10 кегль + сигнал 2nd."""
    import time as _pf_time
    lane = state_mgr.lanes.get(lane_id) or state_mgr.lanes.get(str(lane_id))
    if not lane:
        return {"ok": False, "error": "lane not found"}

    gs = settings_mgr.get().get("gameSettings", {}) or {}
    if not gs.get("preflightEnabled", True):
        return {"ok": False, "skipped": True, "reason": "preflight_disabled"}
    if not gs.get("rakeControlEnabled", True):
        return {"ok": False, "skipped": True, "reason": "rake_control_disabled"}

    if lane.get("current_frame", 1) != 1 or lane.get("ball_in_frame", 1) != 1:
        return {"ok": False, "skipped": True, "reason": "not_new_game"}

    fbox_ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
    if not fbox_ip:
        return {"ok": False, "error": "fbox not found"}

    pinsetter_2nd = bool(lane.get("pinsetter_2nd", False))
    pulse_cycle = int(gs.get("pulseCycleMs", 700))
    pulse_half = int(gs.get("pulseHalfCycleMs", 700))
    modifier_wait_ms = int(gs.get("strikeModifierWindowMs", 2600))
    cycle_wait = float(gs.get("preflightCycleWaitSec", 5.0))

    result = {"running": True, "was_2nd": pinsetter_2nd,
              "pins_before": [], "pins_after": [],
              "camera_ok": False, "action": None,
              "at": _pf_time.time()}

    standing_before = None
    try:
        standing_before = await camera_client.get_standing_pins(lane_id)
        result["camera_ok"] = standing_before is not None
        result["pins_before"] = standing_before or []
    except Exception:
        result["camera_ok"] = False

    logger.info("[Preflight v3] lane=%s was_2nd=%s camera_ok=%s pins=%s",
                lane_id, pinsetter_2nd, result["camera_ok"], standing_before)

    if pinsetter_2nd and standing_before is not None and len(standing_before) == 10:
        # 2nd + 10 pins → CYCLE(700) + sleep(modifier_wait) + MOD_1_2(700)
        try:
            await udp_sender.cycle(fbox_ip, pulse_cycle)
            await asyncio.sleep(modifier_wait_ms / 1000.0)
            await udp_sender.mod_1_2(fbox_ip, pulse_half)
            result["action"] = "cycle_plus_mod_1_2"
            logger.info("[Preflight v3] lane=%s: 2nd+10 → CYCLE(%d)+MOD_1_2(%d)",
                        lane_id, pulse_cycle, pulse_half)
        except Exception as e:
            logger.error("[Preflight v3] CYCLE+MOD_1_2 failed: %s", e)
            result["action"] = "cycle_plus_mod_1_2_error"
        await asyncio.sleep(cycle_wait)
    elif pinsetter_2nd:
        # 2nd + <10 → full CYCLE
        try:
            await udp_sender.cycle(fbox_ip, pulse_cycle)
            result["action"] = "cycle_2nd_to_1st"
            logger.info("[Preflight v3] lane=%s: 2nd+%d → CYCLE (no modifier)",
                        lane_id, len(standing_before or []))
        except Exception as e:
            logger.error("[Preflight v3] CYCLE failed: %s", e)
            result["action"] = "cycle_error"
        await asyncio.sleep(cycle_wait)
    else:  # 1st
        if standing_before is not None and len(standing_before) == 10:
            result["action"] = "skip_1st_all_standing"
            logger.info("[Preflight v3] lane=%s: 1st+10 → SKIP", lane_id)
        elif standing_before is None:
            result["action"] = "skip_camera_offline_1st"
            logger.info("[Preflight v3] lane=%s: 1st+camera_offline → SKIP", lane_id)
        else:
            try:
                await udp_sender.cycle(fbox_ip, pulse_cycle)
                result["action"] = "cycle_1st_partial"
                logger.info("[Preflight v3] lane=%s: 1st+%d → CYCLE (no modifier)",
                            lane_id, len(standing_before))
            except Exception as e:
                logger.error("[Preflight v3] CYCLE failed: %s", e)
                result["action"] = "cycle_error"
            await asyncio.sleep(cycle_wait)

    try:
        standing_after = await camera_client.get_standing_pins(lane_id)
        result["pins_after"] = standing_after or []
    except Exception:
        pass

    if result["action"] in ("cycle_plus_mod_1_2", "cycle_2nd_to_1st", "cycle_1st_partial"):
        lane["pinsetter_2nd"] = False

    result["running"] = False
    lane["preflight"] = result
    return {"ok": True, **result}
'''

new_lines = decorator_lines + new_func.split('\n')
result_lines = lines[:start_line] + new_lines + lines[end_line:]
new_src = '\n'.join(result_lines)

# Validate by compiling
try:
    compile(new_src, "<new>", "exec")
except SyntaxError as e:
    print(f"  [FAIL] New source does not compile: {e}")
    sys.exit(3)

# Validate AST
try:
    ast.parse(new_src)
except SyntaxError as e:
    print(f"  [FAIL] New AST parse error: {e}")
    sys.exit(4)

p.write_text(new_src)
print(f"  [OK] _run_preflight replaced via AST (lines {start_line+1}-{end_line})")
PY
[[ $? -eq 0 ]] || { restore_all; fail "BUG 2 failed"; }

# Verify compile
python3 -m py_compile "$FAST" 2>/tmp/e || { cat /tmp/e; restore_all; fail "fastapi syntax error"; }
log "  [OK] fastapi compiles"

# Check imports
if ! grep -q '^import asyncio' "$FAST"; then
    log "  [WARN] 'import asyncio' missing — adding..."
    python3 -c "
import pathlib
p = pathlib.Path('$FAST'); s = p.read_text()
lines = s.split('\n')
for i, ln in enumerate(lines):
    if ln.startswith('from fastapi') or ln.startswith('import '):
        lines.insert(i, 'import asyncio')
        break
p.write_text('\n'.join(lines))
"
    python3 -m py_compile "$FAST" || { restore_all; fail "asyncio import failed"; }
fi

# ═══════════════════════════════════════════════════════════════════════════
# BUG 3: 6 players
# ═══════════════════════════════════════════════════════════════════════════
log "BUG 3: 6-player layout..."

TV="$TV" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()
old = '     data-quality={settings?.tvSettings?.quality ?? 3}>'
new = '     data-quality={settings?.tvSettings?.quality ?? 3}\n     data-players={players.length}>'
if old in src:
    src = src.replace(old, new, 1)
    p.write_text(src)
    print("  [OK] data-players")
elif 'data-players={players.length}' in src:
    print("  [skip] already present")
else:
    print("  [FAIL] data-quality anchor"); sys.exit(2)
PY
[[ $? -eq 0 ]] || { restore_all; fail "BUG 3 attr failed"; }

if ! grep -q "BUGS_FIX_PLAYERS_V1" "$CSS"; then
    cat >> "$CSS" <<'CSS'

/* === BUGS_FIX_PLAYERS_V1 === */
/* 5 players */
.tv-root[data-players="5"] .tv-score-table th,
.tv-root[data-players="5"] .tv-score-table td { padding-top: 3px !important; padding-bottom: 3px !important; }
.tv-root[data-players="5"] .tv-player-cell { padding: 4px 8px !important; }
.tv-root[data-players="5"] .tv-player-name { font-size: 14px !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; display: block !important; -webkit-line-clamp: unset !important; -webkit-box-orient: unset !important; max-width: 140px; }
.tv-root[data-players="5"] .tv-avatar { width: 28px !important; height: 28px !important; font-size: 11px !important; border-radius: 7px !important; }
.tv-root[data-players="5"] .tv-frame-score { font-size: 13px !important; }
.tv-root[data-players="5"] .tv-rolls { font-size: 10px !important; }
.tv-root[data-players="5"] .tv-total { font-size: 26px !important; padding: 2px 8px !important; }

/* 6+ players */
.tv-root[data-players="6"] .tv-score-table th,
.tv-root[data-players="7"] .tv-score-table th,
.tv-root[data-players="8"] .tv-score-table th { padding: 2px 4px !important; font-size: 8px !important; letter-spacing: 0.05em !important; }
.tv-root[data-players="6"] .tv-score-table td,
.tv-root[data-players="7"] .tv-score-table td,
.tv-root[data-players="8"] .tv-score-table td { padding: 1px 3px !important; }
.tv-root[data-players="6"] .tv-player-cell,
.tv-root[data-players="7"] .tv-player-cell,
.tv-root[data-players="8"] .tv-player-cell { padding: 2px 6px !important; }
.tv-root[data-players="6"] .tv-player-name,
.tv-root[data-players="7"] .tv-player-name,
.tv-root[data-players="8"] .tv-player-name { font-size: 12px !important; line-height: 1.0 !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; display: block !important; -webkit-line-clamp: unset !important; -webkit-box-orient: unset !important; max-width: 110px; }
.tv-root[data-players="6"] .tv-avatar,
.tv-root[data-players="7"] .tv-avatar,
.tv-root[data-players="8"] .tv-avatar { width: 22px !important; height: 22px !important; font-size: 10px !important; border-radius: 6px !important; }
.tv-root[data-players="6"] .tv-frame-score,
.tv-root[data-players="7"] .tv-frame-score,
.tv-root[data-players="8"] .tv-frame-score { font-size: 11px !important; line-height: 1.0 !important; }
.tv-root[data-players="6"] .tv-rolls,
.tv-root[data-players="7"] .tv-rolls,
.tv-root[data-players="8"] .tv-rolls { font-size: 9px !important; gap: 0.5px !important; }
.tv-root[data-players="6"] .tv-total,
.tv-root[data-players="7"] .tv-total,
.tv-root[data-players="8"] .tv-total { font-size: 22px !important; padding: 1px 4px !important; line-height: 1.0 !important; }
.tv-root[data-players="6"] .tv-score-body,
.tv-root[data-players="7"] .tv-score-body,
.tv-root[data-players="8"] .tv-score-body { font-size: 11px !important; }
.tv-root[data-players="6"] .tv-player-cell span.text-\[9px\],
.tv-root[data-players="7"] .tv-player-cell span.text-\[9px\],
.tv-root[data-players="8"] .tv-player-cell span.text-\[9px\] { display: none !important; }
.tv-root[data-players="6"] .tv-main,
.tv-root[data-players="7"] .tv-main,
.tv-root[data-players="8"] .tv-main { padding: 6px 8px !important; }
.tv-root[data-players="6"] .tv-footer > div,
.tv-root[data-players="7"] .tv-footer > div,
.tv-root[data-players="8"] .tv-footer > div { padding: 4px 8px !important; border-radius: 6px !important; }
.tv-root[data-players="6"] .tv-footer,
.tv-root[data-players="7"] .tv-footer,
.tv-root[data-players="8"] .tv-footer { gap: 4px !important; }
/* === /BUGS_FIX_PLAYERS_V1 === */
CSS
    log "  [OK] CSS added"
fi

# ═══════════════════════════════════════════════════════════════════════════
# Build + Restart + Verify
# ═══════════════════════════════════════════════════════════════════════════
log "Building..."
BUILD_OUT=$(npx vite build 2>&1)
if [ $? -ne 0 ]; then
    log "[FAIL] vite build failed:"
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
echo -n "  BUG1: cumulative_score в TvPanel: "; grep -c 'cumulative_score' "$TV" 2>/dev/null || echo 0
echo -n "  BUG1: cumulative_score в Admin:   "; grep -c 'cumulative_score' "$ADMIN" 2>/dev/null || echo 0
echo -n "  BUG2: mod_1_2(fbox_ip:            "; grep -c 'mod_1_2(fbox_ip' "$FAST" 2>/dev/null || echo 0
echo -n "  BUG2: cycle_plus_mod_1_2:         "; grep -c 'cycle_plus_mod_1_2' "$FAST" 2>/dev/null || echo 0
echo -n "  BUG3: data-players attr:          "; grep -c 'data-players={players.length}' "$TV" 2>/dev/null || echo 0
echo -n "  BUG3: CSS rules:                  "; grep -c 'BUGS_FIX_PLAYERS_V1' "$CSS" 2>/dev/null || echo 0

echo ""
echo "  --- Поиск _run_preflight в файле ---"
grep -n '_run_preflight' "$FAST" | head -5

echo ""
cat <<EOF
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DONE.  Backup: $BACKUP
Rollback:  cp -r "$BACKUP"/. "$ROOT"/

Ключевое изменение (v2 vs v1):
  • BUG 2 патчится через ast.parse() — точные границы функции
    (не по отступам, которые спотыкались на вложенные def)
  • Snip old _run_preflight в $BACKUP/snippets/_run_preflight_current.py
  • Compile + ast.parse валидация ДО записи в файл

BUG 1 — scoring:
  calcPlayerScore берёт last_completed_frame.cumulative_score
  fallback: totalScore → total_score → cumulative_score

BUG 2 — preflight v3:
  2nd + 10 → CYCLE(700) + sleep(2600) + MOD_1_2(700)
  2nd + <10 → CYCLE (no modifier)
  1st + 10 → SKIP
  1st + <10 → CYCLE (no modifier)
  1st + camera offline → SKIP

BUG 3 — 6 players:
  data-players={N} на .tv-root
  5 игроков: font 14px, avatar 28px
  6-8 игроков: font 12px, avatar 22px, 1 строка ellipsis

Проверка:
  1. Открой $BACKUP/snippets/_run_preflight_current.py — увидишь
     ТЕКУЩИЙ _run_preflight, чтобы понять, что было
  2. Запусти новую игру при 2nd+10 → log должен показать
     "[Preflight v3] lane=N: 2nd+10 → CYCLE(700)+MOD_1_2(700)"
  3. TV: 6 игроков — открыть /tv/N, все 6 видны без обрезки

Сброс SW на TV: Unregister → Clear site data → Ctrl+Shift+R
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EOF
