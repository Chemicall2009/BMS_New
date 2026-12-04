#!/usr/bin/env bash
# diag_tvpanel_final.sh
#   Backend уже работает (WS доставляет order_rating). Осталось понять,
#   почему TvPanel не рендерит overlay.
#   1. Показывает как TvPanel подписывается на WS
#   2. Показывает WS-handler TV_MESSAGE в TvPanel
#   3. Показывает, broadcast или broadcast_to_lane используется
#   4. Возвращает 3 диагностических лога
#   5. Build + deploy
set -uo pipefail

ROOT=/home/rog/BoWSys
TVPANEL=src/modules/TvPanel/TvPanel.tsx
WS_API=src/api/ws_api.py
MAIN=server/main.py
FASTAPI=server/api/fastapi_app.py
DEPLOY=0
BUILD=1
for a in "$@"; do
  case "$a" in
    --deploy)    DEPLOY=1 ;;
    --no-deploy) DEPLOY=0 ;;
    --no-build)  BUILD=0 ;;
    --build)     BUILD=1 ;;
    -h|--help)   sed -n '2,12p' "$0"; exit 0 ;;
    *) echo "Unknown arg: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[[ -f "$TVPANEL" ]] || { echo "❌ $TVPANEL"; exit 1; }

# ── 1. TvPanel subscribe ──────────────────────────────────────────────
echo "═══ 1. TvPanel subscribe на WS ═══"
grep -n 'subscribe\|register.*lane\|new WebSocket\|ws.send' "$TVPANEL" | head -20 | sed 's/^/   /'
echo ""

# ── 2. TV_MESSAGE handler в TvPanel ───────────────────────────────────
echo "═══ 2. TV_MESSAGE handler в TvPanel (строки 3080–3140) ═══"
sed -n '3080,3140p' "$TVPANEL" | nl -ba -v 3080 | sed 's/^/   /'
echo ""

# ── 3. broadcast vs broadcast_to_lane ─────────────────────────────────
echo "═══ 3. ws_hub.broadcast vs broadcast_to_lane ═══"
grep -n 'def broadcast\|def broadcast_to_lane\|broadcast_to_lane(' server/api/ws_api.py | head -15 | sed 's/^/   /'
echo ""
echo "─── где tv_bus wired ───"
echo "─── main.py ───"
grep -n 'tv_message_bus\|tv_bus' "$MAIN" | head -10 | sed 's/^/   /'
echo "─── fastapi_app.py ───"
grep -n 'tv_message_bus\|tv_bus\|set_ws_broadcast\|_ws_broadcast_callback' "$FASTAPI" | head -15 | sed 's/^/   /'
echo ""

# ── 4. Backup + вернуть логи ──────────────────────────────────────────
TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/tvpanel-diag-$TS"
mkdir -p "$BK"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 Backup → $BK/"

python3 - <<'PY'
import pathlib, sys

p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()
orig = src
report = []

# 4a. WS-handler: лог полученного TV_MESSAGE
# Ищем блок: if (d?.type === "TV_MESSAGE" && d?.data) {
needle = 'if (d?.type === "TV_MESSAGE" && d?.data) {'
if needle in src and '[TV-WS-GOT]' not in src:
    insert = (
        needle + '\n'
        '            console.log("[TV-WS-GOT] TV_MESSAGE kind=", d.data?.kind, "lane_id=", d.data?.lane_id, "thisLane=", lane?.id);\n'
    )
    src = src.replace(needle, insert, 1)
    report.append("WS-handler: [TV-WS-GOT]")

# 4b. handleOrderRatingMsg: лог в начале функции
needle2 = 'const handleOrderRatingMsg = React.useCallback((m: any): boolean => {'
if needle2 in src and '[TV-ORDER]' not in src:
    insert2 = (
        needle2 + '\n'
        '    console.log("[TV-ORDER] fired kind=", m?.kind, "lane=", m?.lane_id);\n'
    )
    src = src.replace(needle2, insert2, 1)
    report.append("handleOrderRatingMsg: [TV-ORDER]")

# 4c. после setOrderRating: лог обновления state
needle3 = 'setOrderRating({ data: _or, ts: Date.now(), laneId: _lid });'
if needle3 in src and '[TV-ORDER-SET]' not in src:
    insert3 = (
        needle3 + '\n'
        '        console.log("[TV-ORDER-SET] state updated", { _lid, _orKeys: Object.keys(_or || {}) });\n'
    )
    src = src.replace(needle3, insert3, 1)
    report.append("setOrderRating: [TV-ORDER-SET]")

# 4d. OrderRatingOverlay render: лог
needle4 = 'function OrderRatingOverlay({ data, onClose, themeId }: { data: any; onClose: () => void; themeId: string }) {'
if needle4 in src and '[TV-OVERLAY]' not in src:
    insert4 = (
        needle4 + '\n'
        '    console.log("[TV-OVERLAY] render themeId=", themeId, "rows=", data?.rows?.length);\n'
    )
    src = src.replace(needle4, insert4, 1)
    report.append("OrderRatingOverlay: [TV-OVERLAY]")

# 4e. useEffect на orderRating: лог
needle5 = 'if (!orderRating) return;\n    const t = setTimeout(() => setOrderRating(null), 8000);'
if needle5 in src and '[TV-STATE]' not in src:
    insert5 = (
        'console.log("[TV-STATE] orderRating changed:", orderRating ? "SET" : "null");\n'
        '    ' + needle5
    )
    src = src.replace(needle5, insert5, 1)
    report.append("useEffect: [TV-STATE]")

if src == orig:
    print("   ℹ️  логи уже есть — пропускаю")
    sys.exit(0)

p.write_text(src)
print("   ✅ добавлены логи:")
for r in report:
    print(f"      • {r}")
PY

# ── 5. Build ──────────────────────────────────────────────────────────
if [[ "$BUILD" == "1" ]]; then
    echo ""
    echo "═══ 5. vite build ═══"
    if ! npx vite build; then
        echo "   ❌ build failed — откат"
        cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
        exit 1
    fi
    echo "   ✅ Build OK"
fi

# ── 6. Deploy ─────────────────────────────────────────────────────────
if [[ "$DEPLOY" == "1" ]]; then
    if [[ "$BUILD" != "1" ]]; then
        echo "⚠️  --deploy без --build — отказ"
        exit 1
    fi
    echo ""
    echo "═══ 6. Deploy ═══"
    if ! PROD_HOST=192.168.2.62 ./scripts/deploy.sh; then
        echo "   ❌ deploy failed"
        exit 1
    fi
    echo "   ✅ Deployed"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ПРОВЕРКА (обязательно):
════════════════════════════════════════════════════════════════════
1. Открой /tv/1 в браузере (F12 → Console)
2. Почисти консоль (Ctrl+L)
3. В /admin → карточка → «Рейтинг на ТВ»
4. Смотри консоль. Возможные варианты:

   A) [TV-WS-GOT] TV_MESSAGE kind= order_rating lane_id= 1 thisLane= 1
      [TV-ORDER] fired kind= order_rating lane= 1
      [TV-ORDER-SET] state updated { _lid: 1, ... }
      [TV-STATE] orderRating changed: SET
      [TV-OVERLAY] render themeId= ocean rows= 2
      → Всё работает, overlay должен быть на экране.
        Если НЕ видно → CSS/z-index/portal. См. Elements.

   B) [TV-WS-GOT] TV_MESSAGE kind= order_rating lane_id= 1 thisLane= 1
      (и дальше ничего)
      → WS-handler получил, но handleOrderRatingMsg не вызвался.
        Проблема в фильтре внутри if-блока. Пришли строки 3116–3140.

   C) [TV-WS-GOT] TV_MESSAGE kind= order_rating lane_id= 2 thisLane= 1
      → broadcast идёт в другой lane (или broadcast_to_lane).
        Значит либо TV подписан не на тот lane, либо backend шлёт не в тот.

   D) Ничего не появляется (нет даже [TV-WS-GOT])
      → WS-подписка TV сломана. Пришли subscribe-код из TvPanel.

   E) [TV-OVERLAY] render есть, но ничего не видно
      → overlay рендерится в DOM, но скрыт CSS.
        F12 → Elements → найти .tv-order-rating-overlay
        проверить: display, visibility, opacity, z-index, position
        Пришли скрин Computed Styles

════════════════════════════════════════════════════════════════════
Пришли результат (A/B/C/D/E) + соответствующие строки из консоли.
Дам точечный фикс на основе того, где именно рвётся цепочка.
════════════════════════════════════════════════════════════════════
EOF
