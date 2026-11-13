#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"
API="http://127.0.0.1:3000"

log() { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }

# Универсальный парсер: читает camelCase И snake_case
get_lane_state() {
    curl -s "$API/api/lanes/1" | python3 -c "
import sys, json
l = json.load(sys.stdin).get('lane', {})
def g(*keys):
    for k in keys:
        v = l.get(k)
        if v is not None: return v
    return None
print(json.dumps({
    'status':         g('status'),
    'order_id':       g('order_id','orderId'),
    'frame':          g('currentFrame','current_frame'),
    'ball':           g('ballInFrame','ball_in_frame'),
    'player':         g('currentPlayerIndex','current_player_idx'),
    'game_over':      g('gameOver','game_over'),
    'game_completed_results': len(g('game_completed_results') or []),
    'order_history_len':      len(g('order_history') or []),
    'p0_rolls':       ((l.get('players') or [{}])[0] or {}).get('rolls') or [],
    'p1_rolls':       (((l.get('players') or [{},{}])[1] if len(l.get('players') or []) > 1 else {}) or {}).get('rolls') or [],
    'p0_frames':      len(((l.get('players') or [{}])[0] or {}).get('frames') or []),
    'p1_frames':      len((((l.get('players') or [{},{}])[1] if len(l.get('players') or []) > 1 else {}) or {}).get('frames') or []),
}))
"
}

echo "═══════════ ТЕКУЩЕЕ СОСТОЯНИЕ ═══════════"
get_lane_state | python3 -m json.tool

echo ""
echo "═══════════ ДОСЫЛАЕМ БРОСКИ ДО ЗАВЕРШЕНИЯ ПАРТИИ ═══════════"
log "Цель: game_completed_results > 0 (то есть все 10 фреймов закрыты)"

MAX_ITER=60
COMPLETED=0
for i in $(seq 1 $MAX_ITER); do
    # Один бросок
    curl -s -X POST "$API/api/lanes/1/manual_shot" \
      -H 'Content-Type: application/json' \
      -d '{"pins_hit":10,"speed_cms":800}' -o /dev/null
    sleep 0.2

    STATE=$(get_lane_state)
    GCR=$(echo "$STATE" | python3 -c "import sys,json; print(json.load(sys.stdin)['game_completed_results'])")
    OH=$(echo "$STATE" | python3 -c "import sys,json; print(json.load(sys.stdin)['order_history_len'])")
    FRAME=$(echo "$STATE" | python3 -c "import sys,json; print(json.load(sys.stdin)['frame'])")
    P0R=$(echo "$STATE" | python3 -c "import sys,json; print(len(json.load(sys.stdin)['p0_rolls']))")
    P1R=$(echo "$STATE" | python3 -c "import sys,json; print(len(json.load(sys.stdin)['p1_rolls']))")

    if [ $((i % 5)) -eq 0 ] || [ "$GCR" != "0" ]; then
        log "  i=$i frame=$FRAME p0_rolls=$P0R p1_rolls=$P1R gcr=$GCR order_history=$OH"
    fi

    if [ "$GCR" != "0" ]; then
        COMPLETED=1
        log "  ✅ ПАРТИЯ ЗАВЕРШЕНА на броске $i! game_completed_results=$GCR"
        sleep 0.5
        break
    fi
done

echo ""
if [ "$COMPLETED" = "0" ]; then
    log "  ⚠️ После $MAX_ITER бросков партия не завершилась"
    log "  Возможно, game_over не срабатывает, или логика all_done сломана"
fi

echo ""
echo "═══════════ ФИНАЛЬНОЕ СОСТОЯНИЕ ═══════════"
FINAL=$(get_lane_state)
echo "$FINAL" | python3 -m json.tool

echo ""
echo "═══════════ order_history РАЗВЁРНУТО ═══════════"
curl -s "$API/api/lanes/1" | python3 -c "
import sys, json
l = json.load(sys.stdin).get('lane', {})
hist = l.get('order_history') or []
gcr = l.get('game_completed_results') or []

print(f'  game_completed_results: {len(gcr)} записей')
if gcr:
    print(f'    Результаты: {gcr}')

print(f'  order_history: {len(hist)} партий')
if hist:
    for h in hist:
        idx = h.get('game_idx')
        results = h.get('results', [])
        ts = h.get('ts')
        print(f'    game_idx={idx}, ts={ts}, results:')
        for r in results:
            print(f'      {r.get(\"place\")}. {r.get(\"name\")}: {r.get(\"score\")}')
else:
    print('    ❌ ПУСТ')
"

echo ""
echo "═══════════ /show_rating ═══════════"
curl -s -X POST "$API/api/lanes/1/show_rating" | python3 -m json.tool | head -30

echo ""
echo "═══════════ ВЫВОД ═══════════"
OH=$(echo "$FINAL" | python3 -c "import sys,json; print(json.load(sys.stdin)['order_history_len'])")
if [ "$OH" -gt 0 ]; then
    echo "  ✅✅✅ ВСЁ РАБОТАЕТ!"
    echo ""
    echo "  order_history=$OH — данные есть"
    echo "  Кнопка «🏆 Рейтинг на ТВ» должна показывать таблицу"
    echo ""
    echo "  Сбрось SW на TV: Unregister → Clear site data → Ctrl+Shift+R"
    echo "  Нажми кнопку в админке — оверлей покажет данные."
else
    echo "  ❌ order_history всё ещё 0 после завершения партии"
    echo ""
    echo "  Значит проблема в record_roll — проверь:"
    echo "    journalctl -u bowsys -n 30 --no-pager | grep -iE 'order_history|all_done|game_completed'"
    echo "    grep -A 40 'if all_done:' server/modules/state_manager.py"
    echo ""
    echo "  Пришли вывод — вставлю аппенд точно в блок if all_done:"
fi
