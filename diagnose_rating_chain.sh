#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

echo "═══════════ 1. РОУТ В КОДЕ ═══════════"
if grep -q '"/api/lanes/{lane_id}/show_rating"' server/api/fastapi_app.py; then
    echo "  ✅ Роут есть в fastapi_app.py"
    grep -n '"/api/lanes/{lane_id}/show_rating"' server/api/fastapi_app.py | head -2
else
    echo "  ❌ РОУТА НЕТ в fastapi_app.py! Это и есть причина."
fi

echo ""
echo "═══════════ 2. ПРЯМОЙ ЗАПРОС К ЭНДПОИНТУ ═══════════"
echo -n "  POST /show_rating → HTTP "
HTTP_CODE=$(curl -s -o /tmp/rating_resp.json -w "%{http_code}" -X POST http://127.0.0.1:3000/api/lanes/1/show_rating)
echo "$HTTP_CODE"
echo "  Ответ:"
cat /tmp/rating_resp.json 2>/dev/null | head -c 500
echo ""

echo ""
echo "═══════════ 3. ЛОГИ СЕРВЕРА (последние 3 минуты) ═══════════"
journalctl -u bowsys --since "3 min ago" --no-pager 2>/dev/null | grep -iE 'rating|show_rating|error|Traceback' | tail -20

echo ""
echo "═══════════ 4. ЕСТЬ ЛИ tv_bus.send В КОДЕ? ═══════════"
grep -n 'tv_bus.send.*order_rating\|_tvb.send.*order_rating' server/api/fastapi_app.py | head -3 || echo "  (нет вызова tv_bus.send)"

echo ""
echo "═══════════ 5. НАЛИЧИЕ ws_hub.broadcast_to_lane ═══════════"
grep -n 'ws_hub.broadcast_to_lane.*order_rating\|order_rating.*ws_hub' server/api/fastapi_app.py | head -3 || echo "  (нет WS broadcast)"

echo ""
echo "═══════════ ИНСТРУКЦИЯ ═══════════"
echo "Посмотри на результаты выше:"
echo "  • Если в п.1 'РОУТА НЕТ' → запусти fix_rating_404.sh"
echo "  • Если в п.2 код 404 → роут не зарегистрирован (сервер старый)"
echo "  • Если в п.2 код 200, но ТВ молчит → проблема в WS/фронтенде"
echo "  • Если в п.3 есть ошибки → пришли их"
