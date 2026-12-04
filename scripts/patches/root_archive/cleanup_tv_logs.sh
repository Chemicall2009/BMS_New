#!/usr/bin/env bash
set -uo pipefail
ROOT=/home/rog/BoWSys
TVPANEL=src/modules/TvPanel/TvPanel.tsx
MAIN=server/main.py
DEPLOY=0
for a in "$@"; do
  case "$a" in
    --deploy) DEPLOY=1 ;;
    -h|--help) sed -n '2,8p' "$0"; exit 0 ;;
  esac
done
cd "$ROOT"

echo "═══ 1. Проверка: применён ли WS-broadcast фикс в main.py? ═══"
if grep -q 'TV_BUS_WS_BROADCAST_V1' "$MAIN"; then
    echo "   ✅ Фикс на месте: TV_BUS_WS_BROADCAST_V1"
    echo "   ─── контекст ───"
    grep -n -A5 'TV_BUS_WS_BROADCAST_V1' "$MAIN" | sed 's/^/     /'
else
    echo "   ❌ Фикс НЕ применён — WS для tv_bus не настроен"
    echo "   Значит order_rating доставляется только через polling, WS не работает."
    echo "   Проверь: grep -n 'set_ws_broadcast' $MAIN"
    echo "   Или пришли: sed -n '180,200p' $MAIN"
    exit 1
fi
echo ""

echo "═══ 2. Текущее состояние TvPanel: логи ═══"
grep -n '\[TV-ORDER\]\|\[TV-OVERLAY\]\|\[TV-WS\]' "$TVPANEL" | sed 's/^/   /' || echo "   (логов нет)"
echo ""

echo "═══ 3. Backup + удаление логов ═══"
TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/tv-cleanup-$TS"
mkdir -p "$BK"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "   📦 $BK/TvPanel.tsx.bak"

BEFORE=$(grep -c '\[TV-ORDER\]\|\[TV-OVERLAY\]\|\[TV-WS\]' "$TVPANEL" || true)

# Удаляем все 3 варианта (какие есть)
sed -i '/console\.log("\[TV-ORDER\]/d'  "$TVPANEL"
sed -i '/console\.log("\[TV-OVERLAY\]/d' "$TVPANEL"
sed -i '/console\.log("\[TV-WS\]/d'     "$TVPANEL"

AFTER=$(grep -c '\[TV-ORDER\]\|\[TV-OVERLAY\]\|\[TV-WS\]' "$TVPANEL" || true)
echo "   Удалено: $((BEFORE - AFTER)) лог(ов)"
echo "   Осталось: $AFTER"
echo ""

echo "═══ 4. Diff ═══"
diff -u "$BK/TvPanel.tsx.bak" "$TVPANEL" | sed 's/^/   /' || true
echo ""

if [[ "$BEFORE" -gt 0 ]] && [[ "$AFTER" -eq 0 ]]; then
    echo "═══ 5. Build ═══"
    if ! npx vite build; then
        echo "❌ build failed — откат"
        cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
        exit 1
    fi
    echo "✅ Build OK"
    echo ""

    if [[ "$DEPLOY" == "1" ]]; then
        echo "═══ 6. Deploy ═══"
        if ! PROD_HOST=192.168.2.62 ./scripts/deploy.sh; then
            echo "❌ deploy failed"
            exit 1
        fi
        echo "✅ Deployed"
        echo ""

        # Проверка что TV-ORDER ушёл из прода
        sleep 2
        PROD=$(curl -s http://192.168.2.62:3000/tv/1 | grep -oE '/assets/index-[A-Za-z0-9_-]+\.js' | head -1)
        if [[ -n "$PROD" ]]; then
            echo "   prod asset: $PROD"
            if curl -s "http://192.168.2.62:3000${PROD}" | grep -q 'TV-ORDER'; then
                echo "   ⚠️  TV-ORDER ещё в бандле (SW cache? или deploy race)"
                echo "   Подожди 5 сек и проверь: curl -s http://192.168.2.62:3000${PROD} | grep -c TV-ORDER"
            else
                echo "   ✅ TV-ORDER отсутствует в проде"
            fi
        fi
    else
        echo "ℹ️  Без --deploy — только локально. Применить: ./scripts/deploy.sh"
    fi
else
    echo "   (нечего собирать — логов не было)"
fi
