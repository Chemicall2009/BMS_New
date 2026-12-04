#!/usr/bin/env bash
# finish_and_verify.sh
#   Докручивает manual_shot до game_over, затем проверяет все фреймы.
#   Полезно для проверки F10 (spare/strike — 3 броска, open — 2).
set -uo pipefail

HOST=${HOST:-192.168.2.62}
LANE=${LANE:-1}
BASE="http://$HOST:3000"
MAX=${MAX:-60}

echo "═══ Доигрываю lane $LANE до game_over (max $MAX бросков) ═══"

for i in $(seq 1 $MAX); do
    # 1. Текущий статус
    STATUS=$(curl -s "$BASE/api/lanes/$LANE" | python3 -c "import sys,json; print(json.load(sys.stdin)['lane'].get('status',''))" 2>/dev/null || echo "")
    OVER=$(curl -s "$BASE/api/lanes/$LANE" | python3 -c "import sys,json; l=json.load(sys.stdin)['lane']; print(l.get('gameOver') or l.get('game_over') or False)" 2>/dev/null || echo "")

    if [[ "$OVER" == "True" || "$OVER" == "true" ]]; then
        echo "✅ game_over после $((i-1)) доп. бросков"
        break
    fi

    # 2. Один бросок random 0..10
    R=$((RANDOM % 11))
    RESP=$(curl -s -o /dev/null -w "%{http_code}" \
        -X POST "$BASE/api/lanes/$LANE/manual_shot" \
        -H 'Content-Type: application/json' \
        -d "{\"pins_hit\": $R}")
    printf "  [%2d] curl %s  pins_hit=%2d  " "$i" "$RESP" "$R"

    # 3. Прогресс
    curl -s "$BASE/api/lanes/$LANE" | python3 -c "
import sys, json
l = json.load(sys.stdin)['lane']
ps = l.get('players', [])
rolls = [len(p.get('rolls', [])) for p in ps]
frames = [len(p.get('frames', [])) for p in ps]
print('rolls=' + str(rolls) + ' frames=' + str(frames))
" 2>/dev/null || echo ""

    sleep 0.15
done

echo ""
echo "═══ Проверка всех фреймов ═══"
curl -s "$BASE/api/lanes/$LANE" | python3 -c "
import sys, json
l = json.load(sys.stdin)['lane']
print(f\"status={l.get('status')}  gameOver={l.get('gameOver') or l.get('game_over')}\")
print()
errors = 0
for i, p in enumerate(l.get('players', [])):
    rolls = p.get('rolls', [])
    frames = p.get('frames', [])
    print(f\"Игрок {i+1}: {len(rolls)} бросков, {len(frames)} фреймов, total={p.get('total_score', 0)}\")
    for f in frames:
        fr = f.get('rolls', [])
        s = sum(x for x in fr if isinstance(x, int))
        n = f.get('frame')
        # F1-F9: max 10, max 2 броска
        # F10: max 30, max 3 броска
        limit = 30 if n == 10 else 10
        max_rolls = 3 if n == 10 else 2
        if s > limit:
            print(f'  ✗ BUG F{n}: {fr} sum={s} > {limit}')
            errors += 1
        elif len(fr) > max_rolls:
            print(f'  ✗ BUG F{n}: {fr} ({len(fr)} бросков > {max_rolls})')
            errors += 1
    print()

if errors == 0:
    print('✅ Все фреймы валидны')
else:
    print(f'❌ Найдено {errors} проблем')
"
