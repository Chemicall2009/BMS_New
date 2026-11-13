#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"
API="http://127.0.0.1:3000"

log() { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }

echo "═══════════ 1. ПОЛНЫЙ _manual_shot_impl ═══════════"
awk '/async def _manual_shot_impl/,/^    @app\.(post|get)/' server/api/fastapi_app.py | head -150

echo ""
echo "═══════════ 2. ПОЛНЫЙ record_roll ═══════════"
awk '/def record_roll/,/def stop_game|def _persist/' server/modules/state_manager.py | head -140

echo ""
echo "═══════════ 3. server.log (последние 40 строк) ═══════════"
tail -40 runtime/logs/server.log 2>/dev/null || echo "  (нет файла)"

echo ""
echo "═══════════ 4. ОДИН БРОСОК (наблюдение) ═══════════"
echo "  -- До --"
curl -s "$API/api/lanes/1" | python3 -c "
import sys, json
l = json.load(sys.stdin).get('lane', {})
print(f'  frame={l.get(\"current_frame\")} ball={l.get(\"ball_in_frame\")} player={l.get(\"current_player_idx\")}')
print(f'  p0.rolls={((l.get(\"players\") or [{}])[0]).get(\"rolls\")}')
print(f'  p1.rolls={((l.get(\"players\") or [{},{}])[1] if len(l.get(\"players\") or []) > 1 else {}).get(\"rolls\")}')
"

echo "  -- Бросок pins=10 --"
curl -s -X POST "$API/api/lanes/1/manual_shot" -H 'Content-Type: application/json' -d '{"pins_hit":10,"speed_cms":800}' -o /tmp/ms.json -w "  HTTP %{http_code}\n"
sleep 0.5

echo "  -- После --"
curl -s "$API/api/lanes/1" | python3 -c "
import sys, json
l = json.load(sys.stdin).get('lane', {})
print(f'  frame={l.get(\"current_frame\")} ball={l.get(\"ball_in_frame\")} player={l.get(\"current_player_idx\")}')
print(f'  p0.rolls={((l.get(\"players\") or [{}])[0]).get(\"rolls\")}')
print(f'  p1.rolls={((l.get(\"players\") or [{},{}])[1] if len(l.get(\"players\") or []) > 1 else {}).get(\"rolls\")}')
"

echo ""
echo "═══════════ 5. ТРИ БЫСТРЫХ БРОСКА ПОДРЯД ═══════════"
for i in 1 2 3; do
    curl -s -X POST "$API/api/lanes/1/manual_shot" -H 'Content-Type: application/json' -d '{"pins_hit":10,"speed_cms":800}' -o /dev/null &
done
wait
sleep 1
curl -s "$API/api/lanes/1" | python3 -c "
import sys, json
l = json.load(sys.stdin).get('lane', {})
print(f'  frame={l.get(\"current_frame\")} ball={l.get(\"ball_in_frame\")} player={l.get(\"current_player_idx\")}')
print(f'  p0.rolls={((l.get(\"players\") or [{}])[0]).get(\"rolls\")}')
print(f'  p1.rolls={((l.get(\"players\") or [{},{}])[1] if len(l.get(\"players\") or []) > 1 else {}).get(\"rolls\")}')
"

echo ""
echo "═══════════ 6. _lane_lock определение ═══════════"
grep -n -B2 -A5 '_lane_lock' server/api/fastapi_app.py | head -20
