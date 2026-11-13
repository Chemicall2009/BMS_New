#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

SM="server/modules/state_manager.py"
[[ -f "$SM" ]] || fail "$SM not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/fix-ordhist-$TS"
mkdir -p "$BACKUP/server/modules"
cp "$SM" "$BACKUP/server/modules/"
log "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════════════════════
# 1. start_game: добавить reset order_history после lane["order_id"] = ...
# ═══════════════════════════════════════════════════════════════════════════
log "Patch 1/3: start_game reset order_history..."
SM="$SM" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["SM"]); src = p.read_text()

# Уже есть?
if 'lane["order_history"] = []' in src:
    print("  [skip] order_history reset already present")
    sys.exit(0)

# Ищем присваивание order_id
anchor = 'lane["order_id"] = f"lane{lane_id}-{int(time.time() * 1000)}"'
pos = src.find(anchor)
if pos < 0:
    # Пробуем другие варианты
    for alt in [
        'lane["order_id"] =',
        'lane[\'order_id\'] =',
    ]:
        pos = src.find(alt)
        if pos >= 0: break
    if pos < 0:
        print("  [FAIL] order_id assignment not found"); sys.exit(2)

# Находим конец строки
nl = src.find('\n', pos)
line_start = src.rfind('\n', 0, pos) + 1
indent = src[line_start:pos]

# Проверим отступ — это внутри start_game
insert = f'\n{indent}lane["order_history"] = []  # reset per-order history'
src = src[:nl] + insert + src[nl:]
p.write_text(src)
print("  [OK] order_history reset inserted")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; fail "Patch 1 failed"; }

# ═══════════════════════════════════════════════════════════════════════════
# 2. record_roll: append completed game
# ═══════════════════════════════════════════════════════════════════════════
log "Patch 2/3: record_roll append to order_history..."
SM="$SM" python3 <<'PY'
import os, pathlib, sys, re
p = pathlib.Path(os.environ["SM"]); src = p.read_text()

if 'lane["order_history"].append' in src or 'order_history"].append' in src:
    print("  [skip] order_history.append already present")
    sys.exit(0)

# Находим game_completed_results assignment
anchors = [
    'lane["game_completed_results"] = BowlingScorer.get_game_results(',
    'lane["game_completed_results"] = _',
    'lane["game_completed_results"] =',
]
pos = -1
anchor_used = None
for a in anchors:
    pos = src.find(a)
    if pos >= 0:
        anchor_used = a
        break

if pos < 0:
    print("  [FAIL] game_completed_results assignment not found"); sys.exit(2)

# Находим начало строки для indent
line_start = src.rfind('\n', 0, pos) + 1
indent = src[line_start:pos]
# Отступ на 4 больше для try-блока
try_indent = indent + "    "

# Находим конец блока — ищем следующий `lane["game_count_played"] += 1` или
# `# Check if session should end` или следующий не-indented блок.
# Простой путь: вставляем ПЕРЕД `lane["game_count_played"] += 1`
marker = 'lane["game_count_played"] += 1'
end_pos = src.find(marker, pos)
if end_pos < 0:
    marker = 'lane["game_count_played"]'
    end_pos = src.find(marker, pos)
if end_pos < 0:
    print("  [WARN] game_count_played not found, inserting right after results")
    nl = src.find('\n', pos)
    # Вставляем сразу после строки
    block = (
        f'\n{indent}try:'
        f'\n{try_indent}_or_gcr = lane.get("game_completed_results")'
        f'\n{try_indent}if isinstance(_or_gcr, list) and len(_or_gcr) > 0:'
        f'\n{try_indent}    _or_hist = lane.setdefault("order_history", [])'
        f'\n{try_indent}    _or_hist.append({{"game_idx": len(_or_hist) + 1, "results": list(_or_gcr), "ts": time.time()}})'
        f'\n{indent}except Exception:'
        f'\n{try_indent}pass'
    )
    src = src[:nl] + block + src[nl:]
    p.write_text(src)
    print("  [OK] order_history append inserted (fallback after results)")
    sys.exit(0)

# Вставляем ПЕРЕД game_count_played
line_start_end = src.rfind('\n', 0, end_pos) + 1
block = (
    f'{indent}# === ORDER_HISTORY_APPEND ===\n'
    f'{indent}try:\n'
    f'{try_indent}_or_gcr = lane.get("game_completed_results")\n'
    f'{try_indent}if isinstance(_or_gcr, list) and len(_or_gcr) > 0:\n'
    f'{try_indent}    _or_hist = lane.setdefault("order_history", [])\n'
    f'{try_indent}    _or_hist.append({{"game_idx": len(_or_hist) + 1, "results": list(_or_gcr), "ts": time.time()}})\n'
    f'{indent}except Exception:\n'
    f'{try_indent}pass\n'
    f'{indent}# === /ORDER_HISTORY_APPEND ===\n'
)
src = src[:line_start_end] + block + src[line_start_end:]
p.write_text(src)
print("  [OK] order_history append inserted before game_count_played")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; fail "Patch 2 failed"; }

# ═══════════════════════════════════════════════════════════════════════════
# 3. restore_keys: добавить order_history
# ═══════════════════════════════════════════════════════════════════════════
log "Patch 3/3: restore_keys + order_history..."
SM="$SM" python3 <<'PY'
import os, pathlib, sys, re
p = pathlib.Path(os.environ["SM"]); src = p.read_text()

m = re.search(r'restore_keys\s*=\s*\(', src)
if not m:
    print("  [FAIL] restore_keys not found"); sys.exit(2)

# Находим закрывающую ) кортежа
op = src.find('(', m.start())
depth = 0; i = op
while i < len(src):
    if src[i] == '(': depth += 1
    elif src[i] == ')':
        depth -= 1
        if depth == 0: break
    i += 1

block = src[op:i]
adds = []
if '"order_history"' not in block: adds.append('"order_history"')
if adds:
    src = src[:i] + ', ' + ', '.join(adds) + src[i:]
    p.write_text(src)
    print(f"  [OK] restore_keys += {adds}")
else:
    print("  [skip] order_history already in restore_keys")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; fail "Patch 3 failed"; }

# ═══════════════════════════════════════════════════════════════════════════
# Syntax check
# ═══════════════════════════════════════════════════════════════════════════
log "Syntax check..."
if ! python3 -m py_compile "$SM" 2>/tmp/e; then
    log "[FAIL] Syntax error:"
    cat /tmp/e | head -15
    log "Показываю контекст:"
    grep -n 'ORDER_HISTORY_APPEND\|order_history' "$SM" | head -10
    cp "$BACKUP/server/modules/state_manager.py" "$SM"
    fail "Restored from backup"
fi
log "[OK] syntax valid"

# ═══════════════════════════════════════════════════════════════════════════
# Restart + verify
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
echo -n "  order_history reset:       "; grep -c 'lane\["order_history"\] = \[\]' "$SM" 2>/dev/null || echo 0
echo -n "  order_history append:      "; grep -c 'order_history.*\.append\|_or_hist\.append' "$SM" 2>/dev/null || echo 0
echo -n "  restore_keys += order_hist:"; grep -cE '"order_history"' "$SM" 2>/dev/null || echo 0

echo ""
echo "  --- Контекст order_history в файле ---"
grep -n 'order_history\|ORDER_HISTORY_APPEND' "$SM" | head -10

echo ""
echo "═══════════ КАК ПРОВЕРИТЬ ═══════════"
cat <<EOF
1. Сейчас заказ активен (order_id есть), но order_history пустой — это норма.
   Текущая активная игра ещё не завершена.

2. Доиграй партию на дорожке 1 до 10-го фрейма (или: admin → "Завершить"
   если есть такая кнопка, либо сыграй 10 фреймов через manual_shot).

3. После game_completed проверь:
   curl -s http://127.0.0.1:3000/api/lanes/1 | python3 -c "
   import sys, json
   l = json.load(sys.stdin).get('lane', {})
   print('order_history len:', len(l.get('order_history') or []))
   print('order_history:', l.get('order_history'))
   "

4. Ожидаем:
     order_history len: 1
     order_history: [{'game_idx': 1, 'results': [...], 'ts': ...}]

5. Затем нажми "🏆 Рейтинг на ТВ" → в оверлее будут данные игроков.

6. Если order_history ВСЁ ЕЩЁ пуст после завершения партии:
   → пришли grep -A 30 'def record_roll' server/modules/state_manager.py
   → вставим аппенд точнее в нужное место
EOF
