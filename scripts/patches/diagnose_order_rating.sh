#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

SM="server/modules/state_manager.py"

echo "═══════════ 1. STATE_MANAGER.PY — ключевые вставки ═══════════"
echo -n "  order_id set in start_game:   "
grep -cE 'lane\["order_id"\] *=.*lane' "$SM" 2>/dev/null || echo 0
echo -n "  order_history = [] (reset):   "
grep -cE 'lane\["order_history"\] *= *\[\]' "$SM" 2>/dev/null || echo 0
echo -n "  order_history .append():      "
grep -cE 'order_history.*\.append' "$SM" 2>/dev/null || echo 0
echo -n "  restore_keys has order_id:    "
grep -cE '"order_id"' "$SM" 2>/dev/null || echo 0
echo -n "  restore_keys has order_hist:  "
grep -cE '"order_history"' "$SM" 2>/dev/null || echo 0

echo ""
echo "  --- Контекст start_game (order_id): ---"
grep -n -B1 -A1 'order_id' "$SM" | head -15

echo ""
echo "═══════════ 2. ТЕКУЩЕЕ СОСТОЯНИЕ ДОРОЖКИ 1 ═══════════"
curl -s http://127.0.0.1:3000/api/lanes/1 | python3 -c '
import sys, json
d = json.load(sys.stdin)
l = d.get("lane", d)
print(f"  status:                    {l.get(\"status\")}")
print(f"  order_id:                  {repr(l.get(\"order_id\"))}")
print(f"  order_history:             len={len(l.get(\"order_history\") or [])}")
print(f"  game_completed_results:    len={len(l.get(\"game_completed_results\") or l.get(\"game_completed_results\") or [])}")
print(f"  players:                   {len(l.get(\"players\") or [])}")
print(f"  game_completed_at:         {l.get(\"game_completed_at\")}")
print(f"  current_frame:             {l.get(\"current_frame\") or l.get(\"currentFrame\")}")
print(f"  ball_in_frame:             {l.get(\"ball_in_frame\") or l.get(\"ballInFrame\")}")
print(f"  game_over:                 {l.get(\"game_over\")}")
print()
print(f"  last_game keys:            {list((l.get(\"last_game\") or {}).keys())[:8]}")
print(f"  last_game.players count:   {len((l.get(\"last_game\") or {}).get(\"players\") or [])}")
'

echo ""
echo "═══════════ 3. /show_rating ПРЯМОЙ ВЫЗОВ ═══════════"
curl -s -X POST http://127.0.0.1:3000/api/lanes/1/show_rating | python3 -m json.tool 2>/dev/null | head -25

echo ""
echo "═══════════ 4. ДИАГНОЗ ═══════════"
curl -s http://127.0.0.1:3000/api/lanes/1 | python3 -c '
import sys, json
d = json.load(sys.stdin)
l = d.get("lane", d)
status = l.get("status")
oid = l.get("order_id")
hist = l.get("order_history") or []
gcr = l.get("game_completed_results") or []
lg = l.get("last_game") or {}
lg_players = lg.get("players") or []

print(f"  Текущий статус: {status}")
print()
if status == "busy":
    if not oid:
        print("  ❌ order_id ПУСТОЙ при статусе busy — баг в start_game!")
        print("     → start_game не выставил order_id → order_history никогда не накопится")
        print("     FIX: добавить в state_manager.start_game:")
        print("          lane[\"order_id\"] = f\"lane{lane_id}-{int(time.time()*1000)}\"")
        print("          lane[\"order_history\"] = []")
    elif len(hist) == 0:
        print("  ⚠️  order_id есть, но order_history пустой")
        print(f"     → Заказ активен (order_id={oid}), но ни одна партия ещё не завершена")
        print("     → Это НОРМАЛЬНО если ты только что начал заказ")
        print("     → Сыграй партию до 10-го фрейма → order_history заполнится")
    else:
        print(f"  ✅ order_history имеет {len(hist)} партий — должно работать")
elif status == "free":
    print("  ℹ️  Дорожка свободна (нет активного заказа)")
    print("  → order_history относится к последнему заказу (сбрасывается при новом)")
    if len(hist) == 0 and len(lg_players) > 0:
        print(f"  ⚠️  last_game имеет {len(lg_players)} игроков, но order_history пуст")
        print("     → Возможен баг с record_roll (не аппендит)")
elif status == "finished":
    print("  ℹ️  Дорожка finished, ожидаем данные в order_history")
    if len(hist) == 0:
        print("  ⚠️  order_history пуст хотя игра должна была завершиться")
        print("     → Проверь: record_roll аппендит? (см. п.1 выше)")
else:
    print(f"  ℹ️  status = {status}")
'
