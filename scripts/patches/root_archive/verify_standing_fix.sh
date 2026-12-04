#!/usr/bin/env bash
set -uo pipefail

ROOT=/home/rog/BoWSys
SHOTCTRL=server/modules/shot_controller.py
STATE=server/modules/state_manager.py
FASTAPI=server/api/fastapi_app.py
TVPANEL=src/modules/TvPanel/TvPanel.tsx
HOST=192.168.2.61
DEPLOY=0
for a in "$@"; do
  case "$a" in
    --deploy) DEPLOY=1 ;;
    -h|--help) sed -n '2,8p' "$0"; exit 0 ;;
    *) echo "Unknown: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"

echo "═══ 1. Маркеры в файлах ═══"
for f in "$STATE" "$SHOTCTRL" "$FASTAPI" "$TVPANEL"; do
  cnt=$(grep -c '_STANDING_AFTER_FIX_V1' "$f" 2>/dev/null || true)
  echo "  $f: $cnt маркеров"
done
echo ""

echo "═══ 2. Python syntax ═══"
if python3 -m py_compile "$STATE" "$SHOTCTRL" "$FASTAPI" 2>/dev/null; then
  echo "  ✅ OK"
else
  echo "  ❌ syntax error"
  python3 -m py_compile "$STATE" "$SHOTCTRL" "$FASTAPI" 2>&1 | head -5
fi
echo ""

echo "═══ 3. Прод: маркеры на сервере ═══"
for f in "server/modules/state_manager.py" "server/modules/shot_controller.py" "server/api/fastapi_app.py"; do
  cnt=$(ssh bowling@$HOST "grep -c '_STANDING_AFTER_FIX_V1' /home/bowling/BoWSys/$f" 2>/dev/null || echo "0")
  echo "  prod $f: $cnt"
done
PROD_JS=$(curl -s "http://$HOST:3000/tv/1" 2>/dev/null | grep -oE '/assets/index-[A-Za-z0-9_-]+\.js' | head -1)
if [ -n "$PROD_JS" ]; then
  has_fix=$(curl -s "http://$HOST:3000${PROD_JS}" | grep -c '_STANDING_AFTER_FIX_V1' || true)
  echo "  prod bundle: $has_fix маркеров"
fi
echo ""

echo "═══ 4. Сервис на проде ═══"
ssh bowling@$HOST 'systemctl is-active bowsys' 2>&1 | sed 's/^/  /'
ssh bowling@$HOST 'systemctl show bowsys -p ActiveEnterTimestamp --value' 2>&1 | sed 's/^/  started: /'
echo ""

if [ "$DEPLOY" = "1" ]; then
  echo "═══ 5. Deploy + restart ═══"
  if ! npx vite build; then
    echo "  ❌ build failed"
    exit 1
  fi
  if ! PROD_HOST="$HOST" ./scripts/deploy.sh; then
    echo "  ❌ deploy failed"
    exit 1
  fi
  ssh bowling@$HOST 'sudo systemctl restart bowsys' 2>&1 || true
  sleep 3
  echo "  ✅ deployed + restarted"
  echo ""
fi

echo "═══ 6. Проверка живого API: есть ли last_shot.standing_after? ═══"
# Сбрасываем состояние: stop + start
curl -s -X POST "http://$HOST:3000/api/lanes/1/stop" >/dev/null 2>&1
sleep 1
curl -s -X POST "http://$HOST:3000/api/lanes/1/start" \
  -H 'Content-Type: application/json' \
  -d '{"players":["T"],"duration":30,"tariff_id":"1","payment_type":"prepaid"}' >/dev/null 2>&1
sleep 1

# Бросок 1: сбиваем 7 (стоит 3)
echo "  POST manual_shot pins_hit=7..."
curl -s -X POST "http://$HOST:3000/api/lanes/1/manual_shot" \
  -H 'Content-Type: application/json' \
  -d '{"pins_hit": 7}' > /tmp/_shot1.json
echo ""
echo "  last_shot после 1-го:"
python3 -c "
import json
d = json.load(open('/tmp/_shot1.json'))
ls = d.get('lane',{}).get('lastShot',{})
print(f\"    standing_after = {ls.get('standing_after')}\")
print(f\"    pins_after     = {ls.get('pins_after')}\")
print(f\"    at             = {ls.get('at')}\")
print(f\"    pins_knocked   = {ls.get('pins_knocked')}\")
"

# Бросок 2: сбиваем 2 (стоит 1)
echo ""
echo "  POST manual_shot pins_hit=2..."
curl -s -X POST "http://$HOST:3000/api/lanes/1/manual_shot" \
  -H 'Content-Type: application/json' \
  -d '{"pins_hit": 2}' > /tmp/_shot2.json
echo ""
echo "  last_shot после 2-го:"
python3 -c "
import json
d = json.load(open('/tmp/_shot2.json'))
ls = d.get('lane',{}).get('lastShot',{})
sa = ls.get('standing_after')
pa = ls.get('pins_after')
print(f\"    standing_after = {sa}\")
print(f\"    pins_after     = {pa}\")
print(f\"    at             = {ls.get('at')}\")
print(f\"    pins_knocked   = {ls.get('pins_knocked')}\")
if sa is not None or pa is not None:
    print()
    print('  ✅ FIX РАБОТАЕТ — standing_after сохраняется')
else:
    print()
    print('  ❌ FIX НЕ РАБОТАЕТ — standing_after отсутствует')
    print('     Проверь: сервис перезапущен? ssh bowling@$HOST sudo systemctl restart bowsys')
"

echo ""
echo "═══ 7. Что должен показать футер после 2-го броска ═══"
python3 <<'PY'
import json
try:
    d = json.load(open('/tmp/_shot2.json'))
    ls = d.get('lane',{}).get('lastShot',{})
    sa = ls.get('standing_after') or ls.get('pins_after')
    if isinstance(sa, list):
        standing = len(sa)
        print(f"  {standing} СТОИТ / Сбито: {10 - standing}")
    else:
        print("  (нет данных — fallback на lane.standingPins)")
        sp = d.get('lane',{}).get('standingPins') or []
        print(f"  {len(sp)} СТОИТ / Сбито: {10 - len(sp)}")
except Exception as e:
    print(f"  error: {e}")
PY

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ИНТЕРПРЕТАЦИЯ:
════════════════════════════════════════════════════════════════════
Если в секции 6:
  ✅ FIX РАБОТАЕТ — backend обновлён, проблема теперь только в кэше TV
     → F12 на TV → Unregister SW → Clear site data → Ctrl+Shift+R

Если в секции 6:
  ❌ FIX НЕ РАБОТАЕТ
     → Скрипт не задеплоил или сервис не перезапущен
     → Запусти: ./verify_standing_fix.sh --deploy

Если в секциях 3:
  prod bundle: 0 маркеров
     → Frontend не задеплоен
     → ./verify_standing_fix.sh --deploy
EOF
