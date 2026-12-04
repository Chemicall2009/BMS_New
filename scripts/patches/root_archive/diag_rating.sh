#!/usr/bin/env bash
# diag_rating.sh — read-only
#   Показывает фактический код эндпоинтов и live-данные lane.
#   НИЧЕГО не меняет.
set -uo pipefail

FASTAPI=server/api/fastapi_app.py
HOST=${HOST:-192.168.2.62}
LANE=${LANE:-1}

[[ -f "$FASTAPI" ]] || { echo "❌ $FASTAPI not found"; exit 1; }

echo "═══ 1. Где определены функции ═══"
grep -n -E 'def _aggregate_order_rating|def _order_rating|show_rating|order_rating' "$FASTAPI" | head -20 | sed 's/^/   /'
echo ""

echo "═══ 2. Полный body _aggregate_order_rating ═══"
# Берём все строки начиная с def _aggregate_order_rating до следующей def на том же отступе
awk '
  /def _aggregate_order_rating/ { in_fn = 1; print NR": "$0; next }
  in_fn && /^def / { in_fn = 0 }
  in_fn { print NR": "$0 }
' "$FASTAPI" | sed 's/^/   /'
echo ""

echo "═══ 3. Полный body /show_rating endpoint ═══"
awk '
  /show_rating/ { in_fn = 1; print NR": "$0; next }
  in_fn && /^async def |^def / && !/show_rating/ { in_fn = 0 }
  in_fn { print NR": "$0 }
' "$FASTAPI" | head -60 | sed 's/^/   /'
echo ""

echo "═══ 4. Что /show_rating реально отвечает для lane $LANE ═══"
curl -s -X POST "http://$HOST:3000/api/lanes/$LANE/show_rating" | python3 -m json.tool 2>/dev/null || echo "   (невалидный JSON или connection error)"
echo ""

echo "═══ 5. Состояние lane $LANE ═══"
curl -s "http://$HOST:3000/api/lanes/$LANE" | python3 -c "
import sys, json
l = json.load(sys.stdin)['lane']
print(f\"  status: {l.get('status')}\")
print(f\"  order_id: {l.get('order_id')}\")
print(f\"  gameOver: {l.get('gameOver') or l.get('game_over')}\")
players = l.get('players', [])
print(f\"  players ({len(players)}):\")
for i, p in enumerate(players):
    print(f\"    [{i}] {p.get('name','?'):20s} total_score={p.get('total_score',0)}\")
oh = l.get('order_history') or []
print(f\"  order_history: {len(oh)} games\")
for g in oh:
    print(f\"    game {g.get('game_idx','?')}: {g.get('results', [])}\")
tr = l.get('tournament_ranking') or []
print(f\"  tournament_ranking: {len(tr)} rows\")
for r in tr:
    print(f\"    {r.get('name','?'):20s} games={r.get('games',0)} wins={r.get('wins',0)} total={r.get('total',0)}\")
" 2>&1 | sed 's/^/   /'
echo ""

echo "═══ 6. TV: какие WS-сообщения приходят при клике ═══"
echo "   (не автоматизируется — открой /tv/$LANE, F12 Console, нажми кнопку в админке)"
echo "   Ожидаемо: [TV] WS message: TV_MESSAGE …"
echo ""

echo "═══ 7. Endpoints, связанные с rating ═══"
grep -n '@app\.\(get\|post\).*rating\|@router\.\(get\|post\).*rating' "$FASTAPI" | sed 's/^/   /'
echo ""

echo "═══ 8. tv_bus.send с order_rating ═══"
grep -n -E 'order_rating|tv_bus\.send' "$FASTAPI" | head -20 | sed 's/^/   /'
