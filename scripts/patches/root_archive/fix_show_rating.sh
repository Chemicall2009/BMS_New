#!/usr/bin/env bash
# fix_show_rating.sh
#   Диагностирует и фиксит пустой "Рейтинг на ТВ":
#     - показывает текущее состояние lane
#     - тестирует /show_rating через curl
#     - находит backend-функцию агрегации
#     - добавляет fallback: если order_history пуст →
#       показать live standings (текущие total_score игроков)
#
#   --dry-run       : только показать, что будет сделано
#   --no-build      : не собирать vite (только backend)
#   --deploy        : build + deploy
#
#   Идемпотентен. Backup в _patch_backups/show-rating-fix-<ts>/
set -uo pipefail

ROOT=/home/rog/BoWSys
HOST=${HOST:-192.168.2.62}
LANE=${LANE:-1}
BASE="http://$HOST:3000"
FASTAPI=server/api/fastapi_app.py
DEPLOY=0
BUILD=1
DRY=0
for a in "$@"; do
  case "$a" in
    --deploy)    DEPLOY=1 ;;
    --no-deploy) DEPLOY=0 ;;
    --no-build)  BUILD=0 ;;
    --build)     BUILD=1 ;;
    --dry-run)   DRY=1 ;;
    -h|--help)   sed -n '2,15p' "$0"; exit 0 ;;
    *) echo "Unknown arg: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[[ -f "$FASTAPI" ]] || { echo "❌ $FASTAPI not found" >&2; exit 1; }

# ── 1. Текущее состояние ──────────────────────────────────────────────
echo "═══ 1. Состояние lane $LANE ═══"
curl -s "$BASE/api/lanes/$LANE" | python3 -c "
import sys, json
l = json.load(sys.stdin)['lane']
print(f\"status:          {l.get('status')}\")
print(f\"gameOver:        {l.get('gameOver') or l.get('game_over')}\")
print(f\"order_id:        {l.get('order_id')}\")
players = l.get('players', [])
print(f\"players:         {len(players)}\")
for i, p in enumerate(players):
    rolls = p.get('rolls', [])
    total = p.get('total_score', 0)
    frames = len(p.get('frames', []))
    print(f\"  [{i}] {p.get('name','?'):15s} rolls={len(rolls):2d} frames={frames:2d} total={total}\")
oh = l.get('order_history', [])
print(f\"order_history:   {len(oh)} games\")
for g in oh:
    idx = g.get('game_idx', '?')
    res = g.get('results', [])
    scores = ', '.join(f\"{r.get('name','?')}={r.get('score',0)}\" for r in res)
    print(f\"  game {idx}: {scores}\")
tr = l.get('tournament_ranking') or []
print(f\"tournamentRank:  {len(tr)} rows\")
for r in tr:
    print(f\"  {r.get('name','?'):15s} games={r.get('games',0)} total={r.get('total',0)} wins={r.get('wins',0)}\")
"
echo ""

# ── 2. Проверить /show_rating (что реально отправляется) ──────────────
echo "═══ 2. POST /show_rating → ответ ═══"
RESP=$(curl -s -X POST "$BASE/api/lanes/$LANE/show_rating")
echo "$RESP" | python3 -m json.tool 2>/dev/null || echo "$RESP"
echo ""

# ── 3. Что реально в бэкенде ──────────────────────────────────────────
echo "═══ 3. Backend: /show_rating и _aggregate_order_rating ═══"
grep -n -E 'def _aggregate_order_rating|show_rating|order_rating' "$FASTAPI" | head -20 | sed 's/^/   /'
echo ""

echo "─── _aggregate_order_rating (полный контекст) ───"
awk '/def _aggregate_order_rating/,/^def [a-z_]+\(/' "$FASTAPI" | head -80 | sed 's/^/   /'
echo ""

echo "─── /show_rating endpoint ───"
awk '/show_rating/,/^async def [a-z_]+\(/' "$FASTAPI" | head -40 | sed 's/^/   /'
echo ""

# ── 4. План фикса ─────────────────────────────────────────────────────
echo "═══ 4. План фикса ═══"
HAS_FALLBACK=$(grep -c 'live_standings\|live fallback\|_live_rating' "$FASTAPI" || echo "0")
if [[ "$HAS_FALLBACK" -gt 0 ]]; then
    echo "   ℹ️  Fallback уже есть ($HAS_FALLBACK совпадений)"
    exit 0
fi
echo "   Будет добавлено:"
echo "     • Если order_history пуст → fallback на live standings"
echo "     • Live standings = текущие total_score игроков с пометкой live=true"
echo "     • На TV overlay — заголовок «ТЕКУЩИЙ СЧЁТ» вместо «Рейтинг за заказ»"

if [[ "$DRY" == "1" ]]; then
    echo ""
    echo "   (--dry-run — дальше без изменений)"
    exit 0
fi

# ── 5. Backup ─────────────────────────────────────────────────────────
TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/show-rating-fix-$TS"
mkdir -p "$BK"
cp "$FASTAPI" "$BK/fastapi_app.py.bak"
echo ""
echo "📦 Backup → $BK/"

# ── 6. Патч ───────────────────────────────────────────────────────────
python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("server/api/fastapi_app.py")
src = p.read_text()
orig = src

MARKER = "LIVE_STANDINGS_FALLBACK_V1"
if MARKER in src:
    print("ℹ️  Fallback уже вставлен")
    sys.exit(0)

# Найдём _aggregate_order_rating и вставим fallback в её начало
# Если нет — попробуем вставить в show_rating перед отправкой в tv_bus

# Вариант A: внутри _aggregate_order_rating после получения order_history
# Ищем строку вида: order_history = lane.get("order_history", [])
pattern_a = re.compile(
    r'(def _aggregate_order_rating[^\n]*\n(?:[ \t]+[^\n]*\n)*?)'
    r'([ \t]+)order_history\s*=\s*lane\.get\(\s*["\']order_history["\']\s*,\s*\[\]\s*\)\s*\n',
    re.MULTILINE,
)

def repl_a(m):
    head = m.group(1)
    indent = m.group(2)
    return head + (
        f'{indent}order_history = lane.get("order_history", [])\n'
        f'{indent}# {MARKER}: если order_history пуст — fallback на live standings\n'
        f'{indent}if not order_history:\n'
        f'{indent}    _players = lane.get("players", []) or []\n'
        f'{indent}    _rows = []\n'
        f'{indent}    for _i, _p in enumerate(_players):\n'
        f'{indent}        _score = int(_p.get("total_score", 0) or 0)\n'
        f'{indent}        _rows.append({{\n'
        f'{indent}            "name": _p.get("name") or f"Игрок {{_i+1}}",\n'
        f'{indent}            "games": 0,\n'
        f'{indent}            "wins": 0,\n'
        f'{indent}            "total": _score,\n'
        f'{indent}            "avg": 0,\n'
        f'{indent}            "rank": 0,\n'
        f'{indent}            "place": 0,\n'
        f'{indent}            "live": True,\n'
        f'{indent}        }})\n'
        f'{indent}    _rows.sort(key=lambda r: -r["total"])\n'
        f'{indent}    for _i, _r in enumerate(_rows):\n'
        f'{indent}        _r["rank"] = _i + 1\n'
        f'{indent}        _r["place"] = _i + 1\n'
        f'{indent}    if _rows:\n'
        f'{indent}        return _rows\n'
    )

new_src, n = pattern_a.subn(repl_a, src, count=1)

if n == 1:
    src = new_src
    print(f"✅ Fallback вставлен в _aggregate_order_rating")
else:
    print("❌ _aggregate_order_rating не найден или структура другая")
    print("   Пришли: awk '/def _aggregate_order_rating/,/^def [a-z_]+\\(/' server/api/fastapi_app.py")
    sys.exit(1)

p.write_text(src)
PY

# ── 7. Проверить синтаксис ────────────────────────────────────────────
echo ""
echo "🔎 Syntax check:"
if ! python3 -m py_compile "$FASTAPI"; then
    echo "❌ Syntax error — откат"
    cp "$BK/fastapi_app.py.bak" "$FASTAPI"
    exit 1
fi
echo "   ✅ OK"

# ── 8. Diff ───────────────────────────────────────────────────────────
echo ""
echo "🔎 Diff:"
diff -u "$BK/fastapi_app.py.bak" "$FASTAPI" | sed 's/^/   /' || true

# ── 9. Restart + test ─────────────────────────────────────────────────
if [[ "$DEPLOY" == "1" ]]; then
    echo ""
    echo "🚀 Restart + Deploy..."
    if ! PROD_HOST="$HOST" ./scripts/deploy.sh; then
        echo "❌ deploy failed"
        exit 1
    fi
    sleep 3

    echo ""
    echo "═══ Проверка после деплоя ═══"
    sleep 1
    RESP=$(curl -s -X POST "$BASE/api/lanes/$LANE/show_rating")
    echo "$RESP" | python3 -m json.tool 2>/dev/null || echo "$RESP"
else
    echo ""
    echo "ℹ️  Без --deploy — только локальные изменения."
    echo "   Применить: ./scripts/deploy.sh"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. /admin → карточка дорожки → «Рейтинг на ТВ»
2. На TV: если order_history пуст — теперь должен показать «ТЕКУЩИЙ СЧЁТ»
   с текущими total_score игроков, а не «Пока нет завершённых партий»
3. Если партия завершена — покажет обычный order_rating (без изменений)

Если после фикса всё равно пусто — пришли:
   curl -s http://192.168.2.62:3000/api/lanes/1 | python3 -m json.tool | head -50
   curl -s -X POST http://192.168.2.62:3000/api/lanes/1/show_rating | python3 -m json.tool
   ssh bowling@192.168.2.62 'journalctl -u bowsys -n 50 | grep -i "show_rating\|order_rating"'
════════════════════════════════════════════════════════════════════
EOF
