#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"
API="http://127.0.0.1:3000"

echo "═══════════ 1. order_history в state ═══════════"
curl -s "$API/api/lanes/1" | python3 -c "
import sys, json
l = json.load(sys.stdin).get('lane', {})
hist = l.get('order_history') or []
print(f'  order_id: {l.get(\"order_id\")}')
print(f'  order_history: {len(hist)} партий')
for h in hist:
    idx = h.get('game_idx')
    results = h.get('results') or []
    print(f'    game_idx={idx}:')
    for r in results:
        print(f'      {r.get(\"place\")}. {r.get(\"name\")}: {r.get(\"score\")}')
"

echo ""
echo "═══════════ 2. /show_rating → что увидит TV ═══════════"
curl -s -X POST "$API/api/lanes/1/show_rating" | python3 -m json.tool

echo ""
echo "═══════════ 3. ЧТО ДЕЛАТЬ ═══════════"
cat <<'EOF'

✅ order_history уже содержит данные — append работает!

Что сделать:
  1. На TV: Unregister SW → Clear site data → Ctrl+Shift+R
  2. В админке: карточка дорожки 1 → "🏆 Рейтинг на ТВ"
  3. Оверлей должен показать таблицу с игроками и суммой очков

Если /show_rating вернул rows=[] и gamesCount=0:
  → order_history в стейте есть, но агрегатор его не читает
  → нужно проверить _or_aggregate_order_rating в fastapi_app.py

Если /show_rating вернул данные, но на TV пусто:
  → проблема на фронте (handleOrderRatingMsg / WS / polling)
  → открой Console на TV и проверь:
      [TV] WS message: TV_MESSAGE order_rating
      document.querySelectorAll('.tv-order-rating-overlay').length

EOF
