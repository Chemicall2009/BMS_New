#!/usr/bin/env bash
# diag_tv_rating.sh — read-only. Проверяет всю цепочку order_rating до TV.
set -uo pipefail

TV=src/modules/TvPanel/TvPanel.tsx
BACKEND=server/api/fastapi_app.py
BUS=server/modules/tv_message_bus.py
HOST=${HOST:-192.168.2.62}
LANE=${LANE:-1}
BASE="http://$HOST:3000"

[[ -f "$TV" ]]      || { echo "❌ $TV not found"; exit 1; }
[[ -f "$BACKEND" ]] || { echo "❌ $BACKEND not found"; exit 1; }
[[ -f "$BUS" ]]     || { echo "❌ $BUS not found"; exit 1; }

echo "═══ 1. _or_aggregate_order_rating (полный body) ═══"
awk '
  /def _or_aggregate_order_rating/ { in_fn=1; print NR": "$0; next }
  in_fn && /^def |^@app\.|^class / && !/_or_aggregate_order_rating/ { in_fn=0; exit }
  in_fn { print NR": "$0 }
' "$BACKEND" | head -100 | sed 's/^/   /'

echo ""
echo "═══ 2. /show_rating endpoint (4271-4307) ═══"
sed -n '4271,4307p' "$BACKEND" | nl -ba -v 4271 | sed 's/^/   /'

echo ""
echo "═══ 3. tv_bus.send (полный) ═══"
awk '
  /def send\(/ { in_fn=1; print NR": "$0; next }
  in_fn && /^def |^class / && !/def send\(/ { in_fn=0; exit }
  in_fn { print NR": "$0 }
' "$BUS" | head -60 | sed 's/^/   /'

echo ""
echo "═══ 4. _ws_broadcast_callback: где инициализируется ═══"
grep -rn 'set_ws_broadcast\|_ws_broadcast_callback' server/ | sed 's/^/   /'

echo ""
echo "═══ 5. TvPanel: все упоминания orderRating / OrderRating ═══"
grep -n 'OrderRating\|orderRating\|order_rating\|handleOrderRatingMsg' "$TV" | head -40 | sed 's/^/   /'

echo ""
echo "═══ 6. TvPanel: handleOrderRatingMsg body ═══"
LN=$(grep -n 'handleOrderRatingMsg' "$TV" | head -1 | cut -d: -f1)
if [[ -n "${LN:-}" ]]; then
    echo "   (defined near $LN)"
    sed -n "${LN},$((LN+50))p" "$TV" | sed 's/^/   /'
else
    echo "   ❌ handleOrderRatingMsg НЕ НАЙДЕН в TvPanel.tsx"
fi

echo ""
echo "═══ 7. TvPanel: OrderRatingOverlay (первые 80 строк) ═══"
LN=$(grep -n 'function OrderRatingOverlay\|const OrderRatingOverlay\|OrderRatingOverlay *=' "$TV" | head -1 | cut -d: -f1)
if [[ -n "${LN:-}" ]]; then
    echo "   (defined near $LN)"
    sed -n "${LN},$((LN+80))p" "$TV" | sed 's/^/   /'
else
    echo "   ❌ OrderRatingOverlay НЕ НАЙДЕН в TvPanel.tsx"
fi

echo ""
echo "═══ 8. TvPanel: где рендерится <OrderRatingOverlay ═══"
for ln in $(grep -n '<OrderRatingOverlay' "$TV" | cut -d: -f1); do
    echo "   ── line $ln ──"
    sed -n "$((ln-4)),$((ln+4))p" "$TV" | sed 's/^/     /'
done

echo ""
echo "═══ 9. TvPanel: WS handler для TV_MESSAGE ═══"
grep -n 'TV_MESSAGE' "$TV" | head -15 | sed 's/^/   /'

echo ""
echo "═══ 10. TvPanel: state orderRating ═══"
grep -n 'useState.*[Oo]rder[Rr]ating\|useRef.*orderRating\|setOrderRating' "$TV" | sed 's/^/   /'

echo ""
echo "═══ 11. ТЕСТ: click button → что в polling ═══"
echo "   POST /show_rating..."
curl -s -X POST "$BASE/api/lanes/$LANE/show_rating" -o /tmp/_show.json
echo "   response: $(head -c 200 /tmp/_show.json)..."
echo ""
echo "   GET /api/system/tv/messages?lane=$LANE (что в очереди):"
curl -s "$BASE/api/system/tv/messages?lane=$LANE&since=0" -o /tmp/_msg.json
python3 -c "
import json
try:
    d = json.load(open('/tmp/_msg.json'))
except Exception as e:
    print(f'   ❌ JSON parse error: {e}'); exit()
msgs = d.get('messages') or []
print(f'   {len(msgs)} messages')
for m in msgs[:5]:
    kind = m.get('kind', '?')
    ts   = m.get('ts', 0)
    c    = str(m.get('content',''))[:80]
    print(f\"     [{kind}] ts={ts} content={c!r}\")
" 2>&1 | sed 's/^/   /'

echo ""
echo "═══ 12. Проверка: WS broadcast реально работает? ═══"
echo "   Открой /tv/$LANE в браузере, F12 → Network → WS → /ws → Messages"
echo "   Нажми «Рейтинг на ТВ» в админке. В WS-логе должно появиться:"
echo "     {type: 'TV_MESSAGE', data: {kind: 'order_rating', ...}}"
echo ""
echo "   Если сообщение ЕСТЬ в WS, но overlay не появляется — проблема в JS (см. секции 6-9)."
echo "   Если сообщения НЕТ — проблема в _ws_broadcast_callback (см. секцию 4)."
