#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

SM="server/modules/state_manager.py"
[[ -f "$SM" ]] || fail "$SM not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/fix-ordhist-v2-$TS"
mkdir -p "$BACKUP/server/modules"
cp "$SM" "$BACKUP/server/modules/"
log "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════════════════════
# Patch 1: start_game → lane["order_history"] = []
# ═══════════════════════════════════════════════════════════════════════════
log "Patch 1/3: start_game reset order_history..."
SM="$SM" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["SM"]); src = p.read_text()

if 'lane["order_history"] = []' in src:
    print("  [skip] already present"); sys.exit(0)

anchor = 'lane["order_id"] = f"lane{lane_id}-{int(time.time() * 1000)}"'
pos = src.find(anchor)
if pos < 0:
    for alt in ['lane["order_id"] =', "lane['order_id'] ="]:
        pos = src.find(alt)
        if pos >= 0: break
    if pos < 0:
        print("  [FAIL] order_id assignment not found"); sys.exit(2)

nl = src.find('\n', pos)
line_start = src.rfind('\n', 0, pos) + 1
indent = src[line_start:pos]
insert = f'\n{indent}lane["order_history"] = []  # reset per-order history'
src = src[:nl] + insert + src[nl:]
p.write_text(src)
print("  [OK] order_history reset inserted")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; fail "P1 failed"; }

# ═══════════════════════════════════════════════════════════════════════════
# Patch 2: record_roll → append
# ═══════════════════════════════════════════════════════════════════════════
log "Patch 2/3: record_roll append..."
SM="$SM" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["SM"]); src = p.read_text()

if '_or_hist.append' in src or 'order_history"].append' in src:
    print("  [skip] already present"); sys.exit(0)

anchors = [
    'lane["game_completed_results"] = BowlingScorer.get_game_results(',
    'lane["game_completed_results"] = _',
    'lane["game_completed_results"] =',
]
pos = -1
for a in anchors:
    pos = src.find(a)
    if pos >= 0: break
if pos < 0:
    print("  [FAIL] game_completed_results not found"); sys.exit(2)

# Вставляем ПЕРЕД game_count_played += 1
marker = 'lane["game_count_played"] += 1'
end_pos = src.find(marker, pos)
if end_pos < 0:
    marker = 'lane["game_count_played"]'
    end_pos = src.find(marker, pos)

line_start = src.rfind('\n', 0, pos) + 1
indent = src[line_start:pos]
inner = indent + "    "
inner2 = indent + "        "

if end_pos < 0:
    # Fallback: вставляем сразу после game_completed_results строки
    nl = src.find('\n', pos)
    block = (
        f'\n{indent}try:'
        f'\n{inner}_or_gcr = lane.get("game_completed_results")'
        f'\n{inner}if isinstance(_or_gcr, list) and len(_or_gcr) > 0:'
        f'\n{inner2}_or_hist = lane.setdefault("order_history", [])'
        f'\n{inner2}_or_hist.append({{"game_idx": len(_or_hist) + 1, "results": list(_or_gcr), "ts": time.time()}})'
        f'\n{indent}except Exception:'
        f'\n{inner}pass'
    )
    src = src[:nl] + block + src[nl:]
    print("  [OK] append inserted (fallback after results)")
else:
    insert_at = src.rfind('\n', 0, end_pos) + 1
    block = (
        f'{indent}# === ORDER_HISTORY_APPEND ===\n'
        f'{indent}try:\n'
        f'{inner}_or_gcr = lane.get("game_completed_results")\n'
        f'{inner}if isinstance(_or_gcr, list) and len(_or_gcr) > 0:\n'
        f'{inner2}_or_hist = lane.setdefault("order_history", [])\n'
        f'{inner2}_or_hist.append({{"game_idx": len(_or_hist) + 1, "results": list(_or_gcr), "ts": time.time()}})\n'
        f'{indent}except Exception:\n'
        f'{inner}pass\n'
        f'{indent}# === /ORDER_HISTORY_APPEND ===\n'
    )
    src = src[:insert_at] + block + src[insert_at:]
    print("  [OK] append inserted before game_count_played")

p.write_text(src)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; fail "P2 failed"; }

# ═══════════════════════════════════════════════════════════════════════════
# Patch 3: restore_keys — CORRECT trailing-comma handling
# ═══════════════════════════════════════════════════════════════════════════
log "Patch 3/3: restore_keys + order_history (fixed commas)..."
SM="$SM" python3 <<'PY'
import os, pathlib, sys, re
p = pathlib.Path(os.environ["SM"]); src = p.read_text()

# Уже есть?
m_keys = re.search(r'restore_keys\s*=\s*\(([^)]*)\)', src, re.DOTALL)
if not m_keys:
    print("  [FAIL] restore_keys block not found"); sys.exit(2)
block = m_keys.group(1)
if '"order_history"' in block:
    print("  [skip] already present")
    sys.exit(0)

# Ищем последний не-пробельный символ ПЕРЕД )
op = m_keys.start(1) - 1   # '(' position
cp = m_keys.end(1)         # ')' position

# Проверяем символ перед )
before = src[:cp].rstrip()
last_char = before[-1] if before else ''

if last_char == ',':
    # Уже есть запятая — вставляем только элемент
    insert = ' "order_history"'
    print("  [info] trailing comma exists — inserting 'order_history' only")
else:
    insert = ', "order_history"'
    print("  [info] no trailing comma — inserting ', \"order_history\"'")

# Вставляем перед )
src = src[:cp] + insert + src[cp:]
p.write_text(src)
print("  [OK] order_history added to restore_keys")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; fail "P3 failed"; }

# ═══════════════════════════════════════════════════════════════════════════
# Syntax check
# ═══════════════════════════════════════════════════════════════════════════
log "Syntax check..."
if ! python3 -m py_compile "$SM" 2>/tmp/e; then
    log "[FAIL] Syntax error:"
    cat /tmp/e | head -15
    echo "--- restore_keys контекст ---"
    grep -n -A3 'restore_keys =' "$SM" | head -20
    cp "$BACKUP/server/modules/state_manager.py" "$SM"
    fail "Restored"
fi
log "[OK] syntax valid"

# ═══════════════════════════════════════════════════════════════════════════
# Restart
# ═══════════════════════════════════════════════════════════════════════════
log "Restarting server..."
sudo systemctl restart bowsys
sleep 3
if ! systemctl is-active --quiet bowsys; then
    log "[FAIL] Server crashed:"
    journalctl -u bowsys -n 15 --no-pager | tail -15
    cp "$BACKUP/server/modules/state_manager.py" "$SM"
    sudo systemctl restart bowsys
    fail "Restored"
fi
log "[OK] Server active"

# ═══════════════════════════════════════════════════════════════════════════
# VERIFY
# ═══════════════════════════════════════════════════════════════════════════
echo ""
echo "═══════════ ВЕРФИКАЦИЯ ═══════════"
echo -n "  reset order_history:       "; grep -c 'lane\["order_history"\] = \[\]' "$SM" 2>/dev/null || echo 0
echo -n "  append _or_hist:           "; grep -c '_or_hist\.append\|order_history.*\.append' "$SM" 2>/dev/null || echo 0
echo -n "  restore_keys + order_hist: "; grep -cE '"order_history"' "$SM" 2>/dev/null || echo 0

echo ""
echo "  --- restore_keys в файле ---"
grep -n -A3 'restore_keys =' "$SM" | head -12

echo ""
cat <<EOF
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DONE.  Backup: $BACKUP
Rollback:  cp -r "$BACKUP"/. "$ROOT"/

Что сделано (правильно):
  ✅ Patch 1: start_game — lane["order_history"] = []
  ✅ Patch 2: record_roll — try/except append _or_gcr при game_completed
  ✅ Patch 3: restore_keys — добавлен "order_history" с корректной запятой

Как проверить:
  1. Доиграй партию на дорожке 1 до 10-го фрейма
  2. curl -s http://127.0.0.1:3000/api/lanes/1 | python3 -c "
     import sys, json
     l = json.load(sys.stdin).get('lane', {})
     print('order_history len:', len(l.get('order_history') or []))
     print(l.get('order_history'))
     "
  3. Ожидаем len: 1, в списке dict с game_idx и results
  4. Нажми "🏆 Рейтинг на ТВ" → оверлей покажет данные
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EOF
