#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"
API="http://127.0.0.1:3000"

log() { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }

echo "═══════════ 0. ТЕКУЩЕЕ СОСТОЯНИЕ ═══════════"
curl -s "$API/api/lanes/1" | python3 -c "
import sys, json
l = json.load(sys.stdin).get('lane', {})
print(f'  status:              {l.get(\"status\")}')
print(f'  order_id:            {l.get(\"order_id\")}')
print(f'  order_history len:   {len(l.get(\"order_history\") or [])}')
print(f'  players:             {len(l.get(\"players\") or [])}')
print(f'  current_frame:       {l.get(\"current_frame\") or l.get(\"currentFrame\")}')
print(f'  ball_in_frame:       {l.get(\"ball_in_frame\") or l.get(\"ballInFrame\")}')
"

STATUS=$(curl -s "$API/api/lanes/1" | python3 -c "import sys,json; print(json.load(sys.stdin).get('lane',{}).get('status',''))")

echo ""
if [ "$STATUS" != "busy" ]; then
    log "Дорожка не в игре. Запускаю новую игру на 1 час, 2 игрока..."
    curl -s -X POST "$API/api/lanes/1/start" \
      -H 'Content-Type: application/json' \
      -d '{"players":["Тест 1","Тест 2"],"duration":60,"tariff":{"id":"1","name":"Стандарт","price":800},"payment_type":"prepaid","mode":"time","games":0,"tone":"standard"}' \
      -o /dev/null -w "  Start HTTP %{http_code}\n"
    sleep 1
fi

echo ""
echo "═══════════ 1. ИМИТАЦИЯ 10 ФРЕЙМОВ (10 страйков × 2 игрока) ═══════════"
log "Шлём manual_shot с pins_hit=10 тридцать раз (30 бросков = 10 фреймов × (1 страйк + бонус))..."
log "На самом деле нужно ~24 броска на 2 игроков при страйках. Отправим 24."

for i in $(seq 1 24); do
    RESP=$(curl -s -X POST "$API/api/lanes/1/manual_shot" \
      -H 'Content-Type: application/json' \
      -d '{"pins_hit":10,"speed_cms":800}')
    # Небольшая пауза, чтобы сервер успевал обрабатывать
    sleep 0.15
    if [ $((i % 6)) -eq 0 ]; then
        log "  $i бросков отправлено..."
    fi
done

log "  Все 24 броска отправлены. Ждём 2 сек..."
sleep 2

echo ""
echo "═══════════ 2. ПРОВЕРКА order_history ═══════════"
curl -s "$API/api/lanes/1" | python3 -c "
import sys, json
l = json.load(sys.stdin).get('lane', {})
hist = l.get('order_history') or []
gcr = l.get('game_completed_results') or []
print(f'  status:                    {l.get(\"status\")}')
print(f'  order_id:                  {l.get(\"order_id\")}')
print(f'  game_completed_results:    {len(gcr)} записей')
print(f'  order_history:             {len(hist)} партий')
print()
if hist:
    print('  ✅ ОТЛИЧНО! order_history заполнен:')
    for h in hist:
        idx = h.get('game_idx')
        results = h.get('results', [])
        print(f'    game_idx={idx}: {len(results)} игроков')
        for r in results:
            print(f'      {r.get(\"place\")}. {r.get(\"name\")} — {r.get(\"score\")} очков')
else:
    print('  ❌ order_history ПУСТ. Причины:')
    print('     - партия ещё не завершена (нужно ещё 2-4 броска)')
    print('     - или record_roll не аппендит (баг)')
    print()
    print('  Диагностика:')
    print(f'    current_frame:  {l.get(\"current_frame\") or l.get(\"currentFrame\")}')
    print(f'    ball_in_frame:  {l.get(\"ball_in_frame\") or l.get(\"ballInFrame\")}')
    print(f'    current_player: {l.get(\"current_player_idx\") or l.get(\"currentPlayerIndex\")}')
    print(f'    game_over:      {l.get(\"game_over\")}')
"

echo ""
echo "═══════════ 3. /show_rating ═══════════"
curl -s -X POST "$API/api/lanes/1/show_rating" | python3 -m json.tool | head -30

echo ""
echo "═══════════ 4. ЧТО ДАЛЬШЕ ═══════════"
cat <<'EOF'
Если order_history = 0 после 24 бросков:

  A) Партия ещё не завершена — добавь ещё 5-10 бросков:
     for i in {1..10}; do curl -s -X POST http://127.0.0.1:3000/api/lanes/1/manual_shot \
       -H 'Content-Type: application/json' -d '{"pins_hit":10,"speed_cms":800}' -o /dev/null; done

  B) Или проверь что 24 броска ДОСТАТОЧНО для завершения:
     - 2 игрока, страйки в каждом фрейме
     - Фреймы 1-9: по 1 броску (страйк) = 9×2 = 18
     - Фрейм 10: 3 броска (страйк + бонус + бонус) = 3×2 = 6
     - Итого: 24 броска = ровно на завершение ✓

  C) Если order_history всё равно 0 — БАГ в record_roll:
     grep -A 40 'def record_roll' server/modules/state_manager.py | grep -B2 -A10 'all_done'
     Пришли вывод — вставлю аппенд точно в блок `if all_done:`

Если order_history > 0:
  ✅ Всё работает. Нажми "🏆 Рейтинг на ТВ" в админке → оверлей покажет данные.
EOF
