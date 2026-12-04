#!/usr/bin/env bash
# cleanup_tvpanel_logs.sh
#   Удаляет debug-логи из TvPanel.tsx, добавленные для диагностики order_rating.
#   Маркеры: [TV-WS-GOT], [TV-ORDER], [TV-ORDER-SET], [TV-STATE], [TV-OVERLAY]
set -uo pipefail

ROOT=/home/rog/BoWSys
TVPANEL=src/modules/TvPanel/TvPanel.tsx
BUILD=1
DEPLOY=0
for a in "$@"; do
  case "$a" in
    --deploy)    DEPLOY=1 ;;
    --no-deploy) DEPLOY=0 ;;
    --no-build)  BUILD=0 ;;
    --build)     BUILD=1 ;;
    -h|--help)   sed -n '2,8p' "$0"; exit 0 ;;
    *) echo "Unknown arg: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[[ -f "$TVPANEL" ]] || { echo "❌ $TVPANEL not found"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/tvpanel-cleanup-$TS"
mkdir -p "$BK"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 Backup → $BK/TvPanel.tsx.bak"

echo ""
echo "═══ 1. Текущие логи ═══"
BEFORE=$(grep -cE '\[TV-WS-GOT\]|\[TV-ORDER\]|\[TV-ORDER-SET\]|\[TV-STATE\]|\[TV-OVERLAY\]' "$TVPANEL" || true)
echo "   до: $BEFORE"
grep -nE '\[TV-WS-GOT\]|\[TV-ORDER\]|\[TV-ORDER-SET\]|\[TV-STATE\]|\[TV-OVERLAY\]' "$TVPANEL" | sed 's/^/   /' || true

echo ""
echo "═══ 2. Удаление ═══"
sed -i '/\[TV-WS-GOT\]/d'    "$TVPANEL"
sed -i '/\[TV-ORDER\]/d'     "$TVPANEL"
sed -i '/\[TV-ORDER-SET\]/d' "$TVPANEL"
sed -i '/\[TV-STATE\]/d'     "$TVPANEL"
sed -i '/\[TV-OVERLAY\]/d'   "$TVPANEL"

AFTER=$(grep -cE '\[TV-WS-GOT\]|\[TV-ORDER\]|\[TV-ORDER-SET\]|\[TV-STATE\]|\[TV-OVERLAY\]' "$TVPANEL" || true)
echo "   после: $AFTER"
echo "   удалено: $((BEFORE - AFTER))"

echo ""
echo "═══ 3. Diff ═══"
diff -u "$BK/TvPanel.tsx.bak" "$TVPANEL" | sed 's/^/   /' || true

if [[ "$BEFORE" -eq 0 ]]; then
    echo ""
    echo "   (нечего собирать — логов не было)"
    exit 0
fi

if [[ "$BUILD" == "1" ]]; then
    echo ""
    echo "═══ 4. vite build ═══"
    if ! npx vite build; then
        echo "   ❌ build failed — откат"
        cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
        exit 1
    fi
    echo "   ✅ Build OK"
fi

if [[ "$DEPLOY" == "1" ]]; then
    if [[ "$BUILD" != "1" ]]; then
        echo "⚠️  --deploy без --build — отказ"
        exit 1
    fi
    echo ""
    echo "═══ 5. Deploy ═══"
    if ! PROD_HOST=192.168.2.62 ./scripts/deploy.sh; then
        echo "   ❌ deploy failed"
        exit 1
    fi
    echo "   ✅ Deployed"

    # проверка что маркеры ушли из прод-бандла
    echo ""
    echo "═══ 6. Проверка прода ═══"
    sleep 2
    PROD=$(curl -s http://192.168.2.62:3000/tv/1 | grep -oE '/assets/index-[A-Za-z0-9_-]+\.js' | head -1)
    if [[ -n "$PROD" ]]; then
        echo "   prod asset: $PROD"
        if curl -s "http://192.168.2.62:3000${PROD}" | grep -q 'TV-OVERLAY\|TV-ORDER-SET'; then
            echo "   ⚠️  debug-логи ещё в проде (SW cache?)"
        else
            echo "   ✅ debug-логов нет в проде"
        fi
    fi
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ПОСЛЕ CLEANUP:
════════════════════════════════════════════════════════════════════
1. На TV: F12 → Application → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. Консоль должна быть чистой (без [TV-*])
5. Кнопка «Рейтинг на ТВ» — работает как раньше
EOF
