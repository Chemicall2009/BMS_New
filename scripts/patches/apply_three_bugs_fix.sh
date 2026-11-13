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

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/bugs-fix-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/src/modules/Admin" "$BACKUP/server/api" "$BACKUP/src"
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
# BUG 1: Скоринг (Итого) — использовать cumulative_score, не сумму rolls
# ═══════════════════════════════════════════════════════════════════════════
log "BUG 1: Fixing calcPlayerScore (Итого column)..."
TV="$TV" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()

new_func = '''function calcPlayerScore(player: any): number {
  if (!player) return 0;
  // 1. Try camelCase (frontend-normalized)
  if (typeof player.totalScore === 'number' && !isNaN(player.totalScore)) {
    return player.totalScore;
  }
  // 2. Try snake_case (raw backend)
  if (typeof player.total_score === 'number' && !isNaN(player.total_score)) {
    return player.total_score;
  }
  // 3. Fallback: use LAST COMPLETED frame's cumulative_score
  //    (summing raw rolls is WRONG for strikes/spares!)
  if (!Array.isArray(player.frames) || player.frames.length === 0) return 0;
  for (let i = player.frames.length - 1; i >= 0; i--) {
    const f = player.frames[i];
    if (!f || typeof f !== 'object') continue;
    const completed = f.completed === true;
    if (!completed) continue;
    if (typeof f.cumulative_score === 'number') return f.cumulative_score;
    if (typeof f.cumulativeScore === 'number') return f.cumulativeScore;
  }
  return 0;
}'''

# Find existing function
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
print("  [OK] TvPanel.calcPlayerScore fixed (cumulative_score)")
PY
[[ $? -eq 0 ]] || { restore_all; fail "BUG 1 (TV) failed"; }

# Same for AdminPanel
log "BUG 1: Fixing getPlayerTotalScore in AdminPanel..."
ADMIN="$ADMIN" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["ADMIN"]); src = p.read_text()

new_func = '''function getPlayerTotalScore(p: any): number {
  if (!p) return 0;
  if (typeof p.totalScore === "number" && !isNaN(p.totalScore)) return p.totalScore;
  if (typeof p.total_score === "number" && !isNaN(p.total_score)) return p.total_score;
  if (!Array.isArray(p.frames) || p.frames.length === 0) return 0;
  // Use last completed frame's cumulative_score (NOT sum of rolls!)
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
print("  [OK] AdminPanel.getPlayerTotalScore fixed")
PY
[[ $? -eq 0 ]] || { restore_all; fail "BUG 1 (Admin) failed"; }

# ═══════════════════════════════════════════════════════════════════════════
# BUG 2: Preflight — CYCLE + MOD_1_2 для 2nd+10, CYCLE для <10
# ═══════════════════════════════════════════════════════════════════════════
log "BUG 2: Fixing _run_preflight logic..."

# Step 2a: show current _run_preflight for diagnostics
echo ""
echo "═══════════ ТЕКУЩИЙ _run_preflight ═══════════"
awk '/async def _run_preflight/,/^    @app\.|^    async def [a-z_]+\(/' "$FAST" | head -100

echo ""
echo "═══════════ Поиск пинов + 2nd в _run_preflight ═══════════"
grep -n -B2 -A2 'pinsetter_2nd\|standing_pins\|half_cycle\|cycle_plus\|skip_' "$FAST" | head -50

echo ""
log "Applying patch..."

FAST="$FAST" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["FAST"]); src = p.read_text()

# Find _run_preflight function bounds
start = src.find('async def _run_preflight')
if start < 0:
    start = src.find('def _run_preflight')
if start < 0:
    print("  [FAIL] _run_preflight not found"); sys.exit(2)

lines = src[start:].split('\n')
func_indent = len(lines[0]) - len(lines[0].lstrip())
offset = start
for i, ln in enumerate(lines):
    if i == 0: continue
    if ln.strip() and not ln.startswith(' ' * (func_indent + 1)) and not ln.strip().startswith('#'):
        break
    offset += len(ln) + 1
end = start + offset
func_body = src[start:end]

# Detect patterns to replace
had_2nd_10 = bool(re.search(r'pinsetter_2nd\s*==\s*["\']2nd["\'].*?standing', func_body, re.DOTALL))
had_half_cycle = 'half_cycle' in func_body
had_strike_1st = 'strike_pulse' in func_body

print(f"  Detected: 2nd+10={had_2nd_10}, half_cycle={had_half_cycle}, strike_pulse={had_strike_1st}")

# Build replacement function body — full rewrite for safety
# We'll replace from the "if pinsetter_2nd" block through the end of _run_preflight
new_func = '''async def _run_preflight(lane_id: int):
    """Preflight v3: проверка 10 кегль + сигнал 2nd перед стартом."""
    import time as _pf_time
    lane = state_mgr.lanes.get(lane_id) or state_mgr.lanes.get(str(lane_id))
    if not lane:
        return {"ok": False, "error": "lane not found"}

    gs = settings_mgr.get().get("gameSettings", {})
    if not gs.get("preflightEnabled", True):
        return {"ok": False, "skipped": True, "reason": "preflight_disabled"}
    if not gs.get("rakeControlEnabled", True):
        return {"ok": False, "skipped": True, "reason": "rake_control_disabled"}

    # Only for fresh game (1st frame, 1st ball)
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

    # 1. Snapshot (before cycle) — to verify state
    standing_before = None
    try:
        standing_before = await camera_client.get_standing_pins(lane_id)
        result["camera_ok"] = standing_before is not None
        result["pins_before"] = standing_before or []
    except Exception:
        result["camera_ok"] = False

    logger.info("[Preflight v3] lane=%s was_2nd=%s camera_ok=%s pins=%s",
                lane_id, pinsetter_2nd, result["camera_ok"], standing_before)

    # 2. Decision
    if pinsetter_2nd and standing_before is not None and len(standing_before) == 10:
        # Chassis thinks 2nd, but 10 pins already stand → CYCLE + MOD_1_2
        # (reset chassis flag to 1st, keep pins standing — do NOT sweep)
        try:
            await udp_sender.cycle(fbox_ip, pulse_cycle)
            await asyncio.sleep(modifier_wait_ms / 1000.0)
            await udp_sender.mod_1_2(fbox_ip, pulse_half)
            result["action"] = "cycle_plus_mod_1_2"
            logger.info("[Preflight v3] lane=%s: 2nd+10pins → CYCLE(%dms) + MOD_1_2(%dms)",
                        lane_id, pulse_cycle, pulse_half)
        except Exception as e:
            logger.error("[Preflight v3] CYCLE+MOD_1_2 failed: %s", e)
            result["action"] = "cycle_plus_mod_1_2_error"
        await asyncio.sleep(cycle_wait)
    elif pinsetter_2nd:
        # Chassis 2nd, pins incomplete → full CYCLE (reset to 1st)
        try:
            await udp_sender.cycle(fbox_ip, pulse_cycle)
            result["action"] = "cycle_2nd_to_1st"
            logger.info("[Preflight v3] lane=%s: 2nd+%s pins → CYCLE",
                        lane_id, len(standing_before or []))
        except Exception as e:
            logger.error("[Preflight v3] CYCLE failed: %s", e)
            result["action"] = "cycle_error"
        await asyncio.sleep(cycle_wait)
    else:  # 1st
        if standing_before is not None and len(standing_before) == 10:
            result["action"] = "skip_1st_all_standing"
            logger.info("[Preflight v3] lane=%s: 1st+10pins → SKIP", lane_id)
        elif standing_before is None:
            # camera offline in 1st — trust chassis flag, skip
            result["action"] = "skip_camera_offline_1st"
            logger.info("[Preflight v3] lane=%s: 1st+camera_offline → SKIP", lane_id)
        else:
            # 1st + <10 pins → full CYCLE (no modifier needed)
            try:
                await udp_sender.cycle(fbox_ip, pulse_cycle)
                result["action"] = "cycle_1st_partial"
                logger.info("[Preflight v3] lane=%s: 1st+%d pins → CYCLE (no modifier)",
                            lane_id, len(standing_before))
            except Exception as e:
                logger.error("[Preflight v3] CYCLE failed: %s", e)
                result["action"] = "cycle_error"
            await asyncio.sleep(cycle_wait)

    # 3. Post-check (optional — after cycle, camera should see 10 pins)
    try:
        standing_after = await camera_client.get_standing_pins(lane_id)
        result["pins_after"] = standing_after or []
    except Exception:
        pass

    # Reset flag in state if we went to 1st
    if result["action"] in ("cycle_plus_mod_1_2", "cycle_2nd_to_1st", "cycle_1st_partial"):
        lane["pinsetter_2nd"] = False

    result["running"] = False
    lane["preflight"] = result
    return {"ok": True, **result}

'''

src = src[:start] + new_func + src[end:]
p.write_text(src)
print("  [OK] _run_preflight replaced with v3 logic")
PY
[[ $? -eq 0 ]] || { restore_all; fail "BUG 2 failed"; }

# Verify syntax
python3 -m py_compile "$FAST" 2>/tmp/e || { cat /tmp/e; restore_all; fail "fastapi syntax error"; }
log "  [OK] syntax valid"

# ═══════════════════════════════════════════════════════════════════════════
# BUG 3: TV table — 6 players without overlap
# ═══════════════════════════════════════════════════════════════════════════
log "BUG 3: Fixing 6-player table layout..."

# Add data-players attribute
TV="$TV" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()

old = '''     data-quality={settings?.tvSettings?.quality ?? 3}>'''
new = '''     data-quality={settings?.tvSettings?.quality ?? 3}
     data-players={players.length}>'''
if old in src:
    src = src.replace(old, new, 1)
    p.write_text(src)
    print("  [OK] data-players added")
else:
    print("  [WARN] data-quality anchor not found"); sys.exit(2)
PY
[[ $? -eq 0 ]] || { restore_all; fail "BUG 3 (attribute) failed"; }

# CSS rules
if ! grep -q "BUGS_FIX_PLAYERS_V1" "$CSS"; then
    cat >> "$CSS" <<'CSS'

/* === BUGS_FIX_PLAYERS_V1: 5/6 players layout === */
/* 5 игроков — компактнее */
.tv-root[data-players="5"] .tv-score-table th,
.tv-root[data-players="5"] .tv-score-table td {
  padding-top: 3px !important;
  padding-bottom: 3px !important;
}
.tv-root[data-players="5"] .tv-player-cell {
  padding: 4px 8px !important;
}
.tv-root[data-players="5"] .tv-player-name {
  font-size: 14px !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  display: block !important;
  -webkit-line-clamp: unset !important;
  -webkit-box-orient: unset !important;
  max-width: 140px;
}
.tv-root[data-players="5"] .tv-avatar {
  width: 28px !important;
  height: 28px !important;
  font-size: 11px !important;
  border-radius: 7px !important;
}
.tv-root[data-players="5"] .tv-frame-score {
  font-size: 13px !important;
}
.tv-root[data-players="5"] .tv-rolls {
  font-size: 10px !important;
}
.tv-root[data-players="5"] .tv-total {
  font-size: 26px !important;
  padding: 2px 8px !important;
}

/* 6+ игроков — extra compact, всё влезает в 720p */
.tv-root[data-players="6"] .tv-score-table th,
.tv-root[data-players="7"] .tv-score-table th,
.tv-root[data-players="8"] .tv-score-table th {
  padding: 2px 4px !important;
  font-size: 8px !important;
  letter-spacing: 0.05em !important;
}
.tv-root[data-players="6"] .tv-score-table td,
.tv-root[data-players="7"] .tv-score-table td,
.tv-root[data-players="8"] .tv-score-table td {
  padding: 1px 3px !important;
}
.tv-root[data-players="6"] .tv-player-cell,
.tv-root[data-players="7"] .tv-player-cell,
.tv-root[data-players="8"] .tv-player-cell {
  padding: 2px 6px !important;
}
.tv-root[data-players="6"] .tv-player-name,
.tv-root[data-players="7"] .tv-player-name,
.tv-root[data-players="8"] .tv-player-name {
  font-size: 12px !important;
  line-height: 1.0 !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  display: block !important;
  -webkit-line-clamp: unset !important;
  -webkit-box-orient: unset !important;
  max-width: 110px;
}
.tv-root[data-players="6"] .tv-avatar,
.tv-root[data-players="7"] .tv-avatar,
.tv-root[data-players="8"] .tv-avatar {
  width: 22px !important;
  height: 22px !important;
  font-size: 10px !important;
  border-radius: 6px !important;
}
.tv-root[data-players="6"] .tv-frame-score,
.tv-root[data-players="7"] .tv-frame-score,
.tv-root[data-players="8"] .tv-frame-score {
  font-size: 11px !important;
  line-height: 1.0 !important;
}
.tv-root[data-players="6"] .tv-rolls,
.tv-root[data-players="7"] .tv-rolls,
.tv-root[data-players="8"] .tv-rolls {
  font-size: 9px !important;
  gap: 0.5px !important;
}
.tv-root[data-players="6"] .tv-total,
.tv-root[data-players="7"] .tv-total,
.tv-root[data-players="8"] .tv-total {
  font-size: 22px !important;
  padding: 1px 4px !important;
  line-height: 1.0 !important;
}
.tv-root[data-players="6"] .tv-score-body,
.tv-root[data-players="7"] .tv-score-body,
.tv-root[data-players="8"] .tv-score-body {
  font-size: 11px !important;
}

/* 6+ игроков: подписи Лидер скрыть */
.tv-root[data-players="6"] .tv-player-cell span.text-\[9px\],
.tv-root[data-players="7"] .tv-player-cell span.text-\[9px\],
.tv-root[data-players="8"] .tv-player-cell span.text-\[9px\] {
  display: none !important;
}

/* 6+ игроков: убрать padding таблицы, чтобы освободить высоту */
.tv-root[data-players="6"] .tv-main,
.tv-root[data-players="7"] .tv-main,
.tv-root[data-players="8"] .tv-main {
  padding: 6px 8px !important;
}
.tv-root[data-players="6"] > main > div:first-child,
.tv-root[data-players="7"] > main > div:first-child,
.tv-root[data-players="8"] > main > div:first-child {
  border-radius: 8px !important;
}

/* 6+ игроков: футер компактнее */
.tv-root[data-players="6"] .tv-footer > div,
.tv-root[data-players="7"] .tv-footer > div,
.tv-root[data-players="8"] .tv-footer > div {
  padding: 4px 8px !important;
  border-radius: 6px !important;
}
.tv-root[data-players="6"] .tv-footer,
.tv-root[data-players="7"] .tv-footer,
.tv-root[data-players="8"] .tv-footer {
  gap: 4px !important;
}
/* === /BUGS_FIX_PLAYERS_V1 === */
CSS
    log "  [OK] CSS added"
else
    log "  [skip] CSS already present"
fi

# ═══════════════════════════════════════════════════════════════════════════
# Build + Restart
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
log "[OK] build success"

log "Restarting server..."
sudo systemctl restart bowsys
sleep 3
if ! systemctl is-active --quiet bowsys; then
    log "[FAIL] Server crashed:"
    journalctl -u bowsys -n 15 --no-pager | tail -15
    restore_all
    sudo systemctl restart bowsys
    fail "Server failed to start"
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

# ═══════════════════════════════════════════════════════════════════════════
# VERIFY
# ═══════════════════════════════════════════════════════════════════════════
echo ""
echo "═══════════ ВЕРФИКАЦИЯ ═══════════"

echo "BUG 1 — calcPlayerScore:"
echo -n "  cumulative_score in TvPanel:   "; grep -c 'cumulative_score' "$TV" 2>/dev/null || echo 0
echo -n "  cumulative_score in AdminPanel: "; grep -c 'cumulative_score' "$ADMIN" 2>/dev/null || echo 0

echo ""
echo "BUG 2 — preflight:"
echo -n "  cycle_plus_mod_1_2:            "; grep -c 'cycle_plus_mod_1_2' "$FAST" 2>/dev/null || echo 0
echo -n "  cycle_1st_partial (no strike): "; grep -c 'cycle_1st_partial' "$FAST" 2>/dev/null || echo 0
echo -n "  mod_1_2 call:                  "; grep -c 'mod_1_2(fbox_ip' "$FAST" 2>/dev/null || echo 0

echo ""
echo "BUG 3 — data-players:"
echo -n "  attribute in TvPanel:          "; grep -c 'data-players={players.length}' "$TV" 2>/dev/null || echo 0
echo -n "  CSS rules (5/6 players):       "; grep -c 'BUGS_FIX_PLAYERS_V1' "$CSS" 2>/dev/null || echo 0

echo ""
cat <<EOF
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DONE.  Backup: $BACKUP
Rollback:  cp -r "$BACKUP"/. "$ROOT"/

Что исправлено:

BUG 1 — Скоринг (Итого):
  Было: sum(raw_rolls) — неправильно для страйков/спэров
  Стало: last_completed_frame.cumulative_score
         (fallback: totalScore → total_score → cumulative_score)
  Файлы: TvPanel.tsx (calcPlayerScore), AdminPanel.tsx (getPlayerTotalScore)

BUG 2 — Preflight на старте игры:
  Логика:
    • 2nd + 10 кеглей → CYCLE(700) + пауза(2600) + MOD_1_2(700)
      ↳ сбрасывает флаг шасси на 1st, НЕ сметая кегли
    • 2nd + <10 кегель → CYCLE (полный сброс)
    • 1st + 10 кеглей → SKIP
    • 1st + <10 кегель → CYCLE без модификатора
    • 1st + камера offline → SKIP (доверяем флагу)
  Файл: fastapi_app.py::_run_preflight (полностью переписан)

BUG 3 — 6 игроков на одном экране:
  • data-players={N} атрибут на .tv-root
  • 5 игроков: font 14px, avatar 28px, padding 3px
  • 6-8 игроков: font 12px, avatar 22px, padding 1-2px, имя 1 строка (ellipsis)
  • Скрыты "Лидер" бейджи и лишний padding
  • Всё влезает в 720p без обрезки
  Файлы: TvPanel.tsx (data-players), tv-extra.css (rules)

Проверка:

BUG 1:
  curl -s http://127.0.0.1:3000/api/lanes/1 | python3 -c "
  import sys, json
  l = json.load(sys.stdin).get('lane', {})
  for p in l.get('players') or []:
      print(p.get('name'), '| total_score:', p.get('total_score'), '| frames:', len(p.get('frames') or []))
  "
  → Должно совпадать с последним frame.cumulative_score

BUG 2:
  - Запусти новую игру при 10 кеглях + 2nd флаге
  - В логах: journalctl -u bowsys -n 20 | grep Preflight
  - Ожидается: "[Preflight v3] lane=1: 2nd+10pins → CYCLE(700ms) + MOD_1_2(700ms)"

BUG 3:
  - Открой /tv/1 с 6 игроками
  - В DevTools: document.querySelector('.tv-root').dataset.players  → "6"
  - Все 6 строк видны без перекрытий

На TV: Unregister SW → Clear site data → Ctrl+Shift+R
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EOF
