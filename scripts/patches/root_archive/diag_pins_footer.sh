#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

echo "═══ 1. Все упоминания пирамиды/кеглей в TvPanel.tsx ═══"
grep -n -E 'PinSVG|pin-deck|pinDeck|standingPins|standing_pins|pinsKnocked|pins_knocked|pinsLeft|pin-left|ПИН|ПИРАМИД|СТОИТ|СБИТО' src/modules/TvPanel/TvPanel.tsx | head -40
echo ""

echo "═══ 2. Где в футере отображается пирамида (контекст 30 строк) ═══"
LINE=$(grep -n 'pin-deck\|PinSVG\|СТОИТ\|СБИТО' src/modules/TvPanel/TvPanel.tsx | head -1 | cut -d: -f1)
if [ -n "$LINE" ]; then
  echo "  первое упоминание на строке: $LINE"
  START=$((LINE - 25))
  END=$((LINE + 40))
  [ $START -lt 1 ] && START=1
  sed -n "${START},${END}p" src/modules/TvPanel/TvPanel.tsx | nl -ba -v $START
else
  echo "  ❌ не нашёл ни pin-deck, ни PinSVG, ни СТОИТ/СБИТО"
fi
echo ""

echo "═══ 3. Как определяется число кеглей в футере ═══"
grep -n -E 'standing.*length|pins.*length|10 -.*knocked|knocked.*10|pinState|pinStates' src/modules/TvPanel/TvPanel.tsx | head -20
echo ""

echo "═══ 4. Бэкенд: обновляется ли standing_pins после 2-го броска? ═══"
echo "  -- state_manager.py --"
grep -n 'standing_pins' server/modules/state_manager.py | head -15
echo ""
echo "  -- shot_controller.py --"
grep -n 'standing_pins' server/modules/shot_controller.py | head -15
echo ""

echo "═══ 5. Что реально в lane после 2-го броска (пример из live) ═══"
# Если сервер запущен — покажем пример
if curl -sf "http://192.168.2.61:3000/api/lanes/1" >/dev/null 2>&1; then
  curl -s "http://192.168.2.61:3000/api/lanes/1" | python3 -c "
import sys, json
l = json.load(sys.stdin)['lane']
print(f\"  status: {l.get('status')}\")
print(f\"  ballInFrame: {l.get('ballInFrame')}\")
print(f\"  currentFrame: {l.get('currentFrame')}\")
print(f\"  standingPins: {l.get('standingPins')}\")
print(f\"  lastShot: {l.get('lastShot')}\")
"
else
  echo "  (сервер .61 не отвечает)"
fi
