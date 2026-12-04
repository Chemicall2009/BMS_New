#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

echo "═══ 1. FRONTEND: полный JSX пирамиды (3800-3920) ═══"
sed -n '3800,3920p' src/modules/TvPanel/TvPanel.tsx | nl -ba -v 3800
echo ""

echo "═══ 2. BACKEND: _handle_shot_now (800-960) ═══"
grep -n 'async def _handle_shot_now' server/modules/shot_controller.py
LN=$(grep -n 'async def _handle_shot_now' server/modules/shot_controller.py | cut -d: -f1)
if [ -n "$LN" ]; then
  sed -n "${LN},$((LN+180))p" server/modules/shot_controller.py | nl -ba -v $LN
fi
echo ""

echo "═══ 3. BACKEND: record_roll (state_manager.py 255-360) ═══"
sed -n '255,360p' server/modules/state_manager.py | nl -ba -v 255
echo ""

echo "═══ 4. Есть ли присваивание lane['standing_pins'] = ... в shot_controller ═══"
grep -n 'lane\["standing_pins"\]\s*=' server/modules/shot_controller.py
grep -n "lane\['standing_pins'\]\s*=" server/modules/shot_controller.py
echo ""

echo "═══ 5. Что TV получает в WS после 1-го броска ═══"
echo "  (это симуляция или реальный бросок — уточни) ═══"
curl -s http://192.168.2.61:3000/api/lanes/1 | python3 -c "
import sys, json
l = json.load(sys.stdin)['lane']
print(f\"  ballInFrame:     {l.get('ballInFrame')}\")
print(f\"  currentFrame:    {l.get('currentFrame')}\")
print(f\"  standingPins:    {l.get('standingPins')}\")
print(f\"  lastShot:        {l.get('lastShot')}\")
print(f\"  players[0].rolls: {(l.get('players') or [{}])[0].get('rolls', [])[-3:]}\")
"
