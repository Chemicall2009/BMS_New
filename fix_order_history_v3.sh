#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

SM="server/modules/state_manager.py"
[[ -f "$SM" ]] || fail "$SM not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/fix-ordhist-v3-$TS"
mkdir -p "$BACKUP/server/modules"
cp "$SM" "$BACKUP/server/modules/"
log "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════════════════════
# 1. Удалить старый (неправильный) блок ORDER_HISTORY_APPEND
# ═══════════════════════════════════════════════════════════════════════════
log "Step 1: Removing old (misplaced) ORDER_HISTORY_APPEND..."
SM="$SM" python3 <<'PY'
import os, pathlib, re
p = pathlib.Path(os.environ["SM"]); src = p.read_text()
pattern = re.compile(r"[ \t]*# === ORDER_HISTORY_APPEND ===.*?# === /ORDER_HISTORY_APPEND ===[ \t]*\n?", re.DOTALL)
new = pattern.sub("", src)
if new != src:
    p.write_text(new)
    print("  [OK] old block removed")
else:
    print("  [skip] no old block")
PY

# ═══════════════════════════════════════════════════════════════════════════
# 2. Показать структуру record_roll (для диагностики)
# ═══════════════════════════════════════════════════════════════════════════
echo ""
echo "═══════════ record_roll структура (последние 30 строк) ═══════════"
awk '/def record_roll/,/^    def [a-z_]+\(/' "$SM" | tail -35 | nl -ba

echo ""
echo "═══════════ Поиск _persist в record_roll ═══════════"
awk '/def record_roll/,/^    def [a-z_]+\(/' "$SM" | grep -n 'self._persist()\|game_completed_at\|game_completed_results'

# ═══════════════════════════════════════════════════════════════════════════
# 3. Вставить append в САМЫЙ КОНЕЦ record_roll (перед self._persist)
# ═══════════════════════════════════════════════════════════════════════════
log "Step 2: Inserting robust append at END of record_roll..."
SM="$SM" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["SM"]); src = p.read_text()

# Найти record_roll
start = src.find("def record_roll(self, lane_id: int")
if start < 0:
    print("  [FAIL] record_roll not found"); sys.exit(2)

# Найти конец record_roll (следующий def на уровне класса)
line_start_of_def = src.rfind('\n', 0, start) + 1
method_indent = start - line_start_of_def
lines_after = src[start:].split('\n')
end_offset = start
for i, ln in enumerate(lines_after):
    if i == 0: continue
    if ln.strip() and (len(ln) - len(ln.lstrip())) <= method_indent and (ln.lstrip().startswith('def ') or ln.lstrip().startswith('async def ')):
        end_offset = start + sum(len(l)+1 for l in lines_after[:i])
        break
if end_offset == start:
    end_offset = len(src)

func_body = src[start:end_offset]

# Найти последний self._persist() в функции
persist_idx = func_body.rfind('self._persist()')
if persist_idx >= 0:
    # Вставляем ПЕРЕД self._persist()
    line_start = func_body.rfind('\n', 0, persist_idx) + 1
    insert_at = start + line_start
    print("  [info] inserting before self._persist()")
else:
    # Fallback: в конец функции (перед последним переводом строки)
    last_lines = func_body.rstrip().split('\n')
    # Найти отступ последней строки
    last_nonempty = [l for l in last_lines if l.strip()][-1]
    method_indent_spaces = ' ' * (method_indent + 4)
    insert_at = start + len(func_body.rstrip()) - len(func_body.rstrip().split('\n')[-1]) + len(func_body.rstrip().split('\n')[-1])
    # Проще: вставить перед концом функции
    insert_at = end_offset
    # Откатимся назад на пустые строки
    while insert_at > start and src[insert_at-1] in '\n \t':
        insert_at -= 1
    insert_at += 1
    print("  [info] inserting at end of function")

# Отступ: 8 пробелов (стандарт для метода в классе)
IND = "        "
IND4 = "            "
IND8 = "                "

block = f'''
{IND}# === ORDER_HISTORY_APPEND (v3, robust) ===
{IND}# Добавляет завершённую партию в order_history текущего заказа.
{IND}# Проверка по сигнатуре защищает от дублирования при повторных вызовах.
{IND}try:
{IND4}_or_gcr = lane.get("game_completed_results")
{IND4}if isinstance(_or_gcr, list) and len(_or_gcr) > 0:
{IND4}    _or_hist = lane.setdefault("order_history", [])
{IND4}    _or_sig = tuple((r.get("name"), r.get("score")) for r in _or_gcr if isinstance(r, dict))
{IND4}    _or_last = _or_hist[-1] if _or_hist else None
{IND4}    _or_last_sig = tuple((r.get("name"), r.get("score")) for r in ((_or_last.get("results", []) if isinstance(_or_last, dict) else [])) if isinstance(r, dict))
{IND4}    if _or_sig and _or_sig != _or_last_sig:
{IND4}        _or_hist.append({{"game_idx": len(_or_hist) + 1, "results": list(_or_gcr), "ts": time.time()}})
{IND}except Exception:
{IND4}pass
{IND}# === /ORDER_HISTORY_APPEND (v3) ===
'''

src = src[:insert_at] + block + src[insert_at:]
p.write_text(src)
print(f"  [OK] block inserted at offset {insert_at}")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; fail "Insert failed"; }

# ═══════════════════════════════════════════════════════════════════════════
# 4. Syntax + restart
# ═══════════════════════════════════════════════════════════════════════════
log "Syntax check..."
if ! python3 -m py_compile "$SM" 2>/tmp/e; then
    log "[FAIL] Syntax error:"
    cat /tmp/e | head -15
    echo "--- Контекст ---"
    grep -n -B3 -A10 'ORDER_HISTORY_APPEND' "$SM" | head -30
    cp "$BACKUP/server/modules/state_manager.py" "$SM"
    fail "Restored"
fi
log "[OK] syntax valid"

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
# 5. VERIFY
# ═══════════════════════════════════════════════════════════════════════════
echo ""
echo "═══════════ ВЕРФИКАЦИЯ ═══════════"
echo -n "  ORDER_HISTORY_APPEND markers: "; grep -c 'ORDER_HISTORY_APPEND' "$SM" 2>/dev/null || echo 0
echo ""
echo "  --- Контекст append (первые 20 строк) ---"
grep -n -A 20 'ORDER_HISTORY_APPEND (v3' "$SM" | head -22

echo ""
cat <<EOF

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DONE.  Backup: $BACKUP
Rollback:  cp -r "$BACKUP"/. "$ROOT"/

Что изменилось:
  • Старая (неправильная) вставка удалена
  • Новая вставка — в САМОМ КОНЦЕ record_roll, перед self._persist()
  • Защита от дублирования через сигнатуру (сравнивает name+score)

Логика:
  После каждого record_roll:
    if game_completed_results есть И его сигнатура != последняя в order_history:
      → добавить в order_history
  Это работает на броске, который ЗАВЕРШАЕТ партию.
  При следующем броске (новая партия) game_completed_results
  ещё содержит прошлые значения, но сигнатура та же → не дублируется.

Проверка (скрипт сделает всё сам):
  ./finish_game_and_verify.sh

Скрипт сыграет партию до конца (до 60 бросков) и покажет:
  - order_history после завершения → должно быть 1
  - /show_rating → должен вернуть rows с данными
  - На TV кнопка «🏆 Рейтинг на ТВ» покажет таблицу

Если order_history всё равно 0 — пришли:
  grep -A 50 'def record_roll' server/modules/state_manager.py | tail -20
  (хочу увидеть ТОЧНОЕ место, где вставилось)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EOF
