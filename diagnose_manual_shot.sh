#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"
API="http://127.0.0.1:3000"

log() { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }

echo "═══════════ 1. СОСТОЯНИЕ ДО БРОСКА ═══════════"
curl -s "$API/api/lanes/1" | python3 -c "
import sys, json
l = json.load(sys.stdin).get('lane', {})
p = (l.get('players') or [{}])[0]
print(f'  frame:      {l.get(\"current_frame\") or l.get(\"currentFrame\")}')
print(f'  ball:       {l.get(\"ball_in_frame\") or l.get(\"ballInFrame\")}')
print(f'  player:     {l.get(\"current_player_idx\") or l.get(\"currentPlayerIndex\")}')
print(f'  player[0].rolls: {p.get(\"rolls\")}')
print(f'  shot_state: {l.get(\"shot_state\") or l.get(\"shotState\")}')
print(f'  status:     {l.get(\"status\")}')
"

echo ""
echo "═══════════ 2. ОДИН БРОСОК ═══════════"
log "Отправляю ОДИН manual_shot с pins_hit=10..."
RESP=$(curl -s -X POST "$API/api/lanes/1/manual_shot" \
  -H 'Content-Type: application/json' \
  -d '{"pins_hit":10,"speed_cms":800}')
echo "  Response: $RESP"

sleep 1

echo ""
echo "═══════════ 3. СОСТОЯНИЕ ПОСЛЕ БРОСКА ═══════════"
curl -s "$API/api/lanes/1" | python3 -c "
import sys, json
l = json.load(sys.stdin).get('lane', {})
p = (l.get('players') or [{}])[0]
print(f'  frame:      {l.get(\"current_frame\") or l.get(\"currentFrame\")}')
print(f'  ball:       {l.get(\"ball_in_frame\") or l.get(\"ballInFrame\")}')
print(f'  player:     {l.get(\"current_player_idx\") or l.get(\"currentPlayerIndex\")}')
print(f'  player[0].rolls: {p.get(\"rolls\")}')
print(f'  player[1].rolls: {((l.get(\"players\") or [{},{}])[1] if len(l.get(\"players\") or []) > 1 else {}).get(\"rolls\")}')
print(f'  shot_state: {l.get(\"shot_state\") or l.get(\"shotState\")}')
"

echo ""
echo "═══════════ 4. ЛОГИ СЕРВЕРА (последние 2 сек) ═══════════"
journalctl -u bowsys --since "3 sec ago" --no-pager 2>/dev/null | tail -25

echo ""
echo "═══════════ 5. ЧТО ЗАПРОС ВЫЗЫВАЕТ НА СЕРВЕРЕ ═══════════"
echo "--- /manual_shot endpoint ---"
grep -n -A 20 'def manual_shot' "$ROOT/server/api/fastapi_app.py" | head -30

echo ""
echo "═══════════ 6. _manual_shot_impl функция ═══════════"
grep -n -A 30 'def _manual_shot_impl' "$ROOT/server/api/fastapi_app.py" | head -35

echo ""
echo "═══════════ 7. record_roll в state_manager ═══════════"
grep -n -A 40 'def record_roll' "$ROOT/server/modules/state_manager.py" | head -45
