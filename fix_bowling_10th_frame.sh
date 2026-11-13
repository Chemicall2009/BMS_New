#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

SM="server/modules/state_manager.py"
[[ -f "$SM" ]] || fail "$SM not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/fix-10th-$TS"
mkdir -p "$BACKUP/server/modules"
cp "$SM" "$BACKUP/server/modules/"
log "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════════════════════
# Патч: is_strike на 10-м фрейме должен засчитываться
# Условие `current_frame < max_frames` ломает страйк на 10-м
# ═══════════════════════════════════════════════════════════════════════════
log "Patching is_strike for 10th frame..."
SM="$SM" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["SM"]); src = p.read_text()

old = '''        is_strike = (roll_value == 10 and lane["ball_in_frame"] == 1 and lane["current_frame"] < max_frames)'''

new = '''        # FIXED: страйк должен засчитываться и на 10-м фрейме.
        # Раньше было `and lane["current_frame"] < max_frames` — это ломало
        # 10-й фрейм: страйк никогда не фиксировался, ball_in_frame рос до 3-4,
        # а BowlingScorer не мог завершить партию.
        is_strike = (roll_value == 10 and lane["ball_in_frame"] == 1)'''

if old in src:
    src = src.replace(old, new, 1)
    p.write_text(src)
    print("  [OK] is_strike fixed for 10th frame")
elif 'is_strike = (roll_value == 10 and lane["ball_in_frame"] == 1)' in src:
    print("  [skip] already fixed")
else:
    print("  [FAIL] anchor not found"); sys.exit(2)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; fail "Patch failed"; }

# ═══════════════════════════════════════════════════════════════════════════
# Проверка синтаксиса
# ═══════════════════════════════════════════════════════════════════════════
log "Syntax check..."
if ! python3 -m py_compile "$SM" 2>/tmp/e; then
    log "[FAIL] Syntax error:"
    cat /tmp/e | head -10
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
echo -n "  is_strike fixed (без '<max_frames'): "
grep -c 'is_strike = (roll_value == 10 and lane\["ball_in_frame"\] == 1)' "$SM" 2>/dev/null || echo 0
echo ""
echo "  --- Контекст ---"
grep -n -B1 -A1 'is_strike = ' "$SM" | head -10

echo ""
cat <<'EOF'
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DONE.  Backup: восстанови из _patch_backups/fix-10th-*

Что изменилось:
  БЫЛО: is_strike = ... and lane["current_frame"] < max_frames
  СТАЛО: is_strike = (roll_value == 10 and lane["ball_in_frame"] == 1)

Почему это правильно:
  - Фреймы 1-9: ball=1, rolls=10 → страйк (как раньше)
  - Фрейм 10: ball=1, rolls=10 → страйк (теперь работает!)
  - После страйка в 10-м: ball=2 (бонус 1), ball=3 (бонус 2)
  - BowlingScorer видит 3 броска (страйк + 2 бонуса) → completed=True
  - record_roll all_done=True → game_completed_results установлен
  - Наш append: order_history += [партия]

Проверка (одна команда):
  cd /home/rog/BoWSys && ./finish_game_and_verify.sh

Ожидаемое:
  i=20-ish frame=10 gcr=2 order_history=1
  ✅ ПАРТИЯ ЗАВЕРШЕНА
  /show_rating вернёт rows с данными

Если партия ещё не завершается — проверь:
  - BowlingScorer.is_game_complete работает?
  - Может, нужен ещё один фикс в calculate_frame_scores
  - Тогда пришли grep -A 40 'def is_game_complete' server/modules/game_rules.py
EOF
