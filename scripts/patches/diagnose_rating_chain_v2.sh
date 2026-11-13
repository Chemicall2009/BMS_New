#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

TV="src/modules/TvPanel/TvPanel.tsx"
FAST="server/api/fastapi_app.py"
TVBUS="server/modules/tv_message_bus.py"
ADMIN="src/modules/Admin/AdminPanel.tsx"

echo "════════════════════════════════════════════════════════════════"
echo " 1. ФРОНТ (TV): handleOrderRatingMsg — все вхождения"
echo "════════════════════════════════════════════════════════════════"
grep -n 'handleOrderRatingMsg' "$TV" || echo "  ❌ НЕТ НИ ОДНОГО ВХОЖДЕНИЯ"
echo ""
echo "  Ожидается 3 строки:"
echo "    1) const handleOrderRatingMsg = React.useCallback(..."
echo "    2) if (handleOrderRatingMsg(m)) return;     // WS"
echo "    3) if (handleOrderRatingMsg(m)) continue;   // polling"

echo ""
echo "════════════════════════════════════════════════════════════════"
echo " 2. ФРОНТ (TV): OrderRatingOverlay определение"
echo "════════════════════════════════════════════════════════════════"
grep -n 'function OrderRatingOverlay\|OrderRatingOverlay data=' "$TV" | head -5

echo ""
echo "════════════════════════════════════════════════════════════════"
echo " 3. ФРОНТ (TV): рендер оверлея"
echo "════════════════════════════════════════════════════════════════"
grep -n 'orderRating &&' "$TV" || echo "  ❌ рендер не найден"

echo ""
echo "════════════════════════════════════════════════════════════════"
echo " 4. BACKEND: _ws_broadcast_callback устанавливается?"
echo "════════════════════════════════════════════════════════════════"
echo "--- set_ws_broadcast вызовы ---"
grep -n 'set_ws_broadcast' "$FAST" "$TVBUS" || echo "  ❌ НЕ УСТАНАВЛИВАЕТСЯ"
echo ""
echo "--- в create_app есть? ---"
grep -n 'set_ws_broadcast\|from.*tv_message_bus' "$FAST" | head -10

echo ""
echo "════════════════════════════════════════════════════════════════"
echo " 5. BACKEND: _or_show_rating — что вызывает"
echo "════════════════════════════════════════════════════════════════"
awk '/def _or_show_rating/,/return \{"ok": True/' "$FAST" | head -50

echo ""
echo "════════════════════════════════════════════════════════════════"
echo " 6. КНОПКА в AdminPanel"
echo "════════════════════════════════════════════════════════════════"
grep -n -B2 -A10 'show_rating' "$ADMIN" | head -30

echo ""
echo "════════════════════════════════════════════════════════════════"
echo " 7. РУЧНОЙ ТЕСТ + ЛОГИ"
echo "════════════════════════════════════════════════════════════════"
echo -n "  POST /show_rating → HTTP "
curl -s -o /tmp/rating_resp.json -w "%{http_code}\n" -X POST http://127.0.0.1:3000/api/lanes/1/show_rating
echo "  Response:"
cat /tmp/rating_resp.json | head -c 400
echo ""
echo ""
sleep 1
echo "  --- journalctl за 5 сек (RATING, TVBus, TV_MESSAGE) ---"
journalctl -u bowsys --since "5 sec ago" --no-pager 2>/dev/null | grep -iE 'RATING|TVBus|TV_MESSAGE|broadcast.*order|order_rating' | tail -15 || echo "  (нет)"</SCRIPT_EOF

echo ""
echo "════════════════════════════════════════════════════════════════"
echo " 8. ПРОВЕРКА В БРАУЗЕРЕ TV (инструкция)"
echo "════════════════════════════════════════════════════════════════"
cat <<'INSTR'

1. Открой /tv/1 в браузере
2. DevTools → Console
3. Введи в Console:
     window.__bowsys_ws ? "WS exists" : "NO WS"
     document.querySelectorAll('.tv-order-rating-overlay').length
     document.querySelectorAll('.tv-order-rating-portal').length
4. Нажми кнопку в админке
5. В Console должно быть:
     [TV] WS message: TV_MESSAGE order_rating
     [TV] handleOrderRatingMsg received: {kind: "order_rating", ...}
6. Проверь DOM:
     document.querySelectorAll('.tv-order-rating-overlay').length
     // должно стать 1

7. Проверь Network → WS → Messages:
   Приходит ли "TV_MESSAGE" с "kind": "order_rating"

INSTR
