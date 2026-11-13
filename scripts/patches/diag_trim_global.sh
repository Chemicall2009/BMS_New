#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

echo "════════ 1. ВСЕ .trim() в src/ ════════"
grep -rn '\.trim()' src/ --include='*.tsx' --include='*.ts' 2>/dev/null | grep -v node_modules

echo ""
echo "════════ 2. ВСЕ .trim() в dist/assets/*.js ════════"
DIST_JS=$(ls -t dist/assets/index-*.js 2>/dev/null | head -1)
echo "  Bundle: $DIST_JS"
if [ -n "$DIST_JS" ]; then
    echo -n "  String(currentPlayer:  "; grep -c 'String(currentPlayer' "$DIST_JS" || echo 0
    echo -n "  currentPlayer?.name||: "; grep -oE 'currentPlayer\?\.name\|\|.{0,30}' "$DIST_JS" | head -1 || echo "(нет)"
    echo -n "  .trim() в bundle:      "; grep -oE '.{0,25}\.trim\(\)' "$DIST_JS" | head -10
fi

echo ""
echo "════════ 3. Что рендерится на / в App.tsx ════════"
grep -nE "pathname|route|===\s*['\"]\/['\"]|activeTab\s*=|setActiveTab" src/App.tsx | head -20

echo ""
echo "════════ 4. vite.config.ts ════════"
cat vite.config.ts 2>/dev/null || echo "  (нет файла)"

echo ""
echo "════════ 5. Кэш Vite ════════"
ls -la node_modules/.vite/ 2>/dev/null | head -5 || echo "  (нет node_modules/.vite)"
ls -la .vite/ 2>/dev/null | head -5 || echo "  (нет .vite)"
ls -la dist/assets/ 2>/dev/null | grep 'index-.*\.js$'

echo ""
echo "════════ 6. Сколько файлов TvPanel ════════"
find . -name "TvPanel.tsx" -not -path "./node_modules/*" -not -path "./_patch_backups/*" 2>/dev/null

echo ""
echo "════════ 7. Все файлы с name / trim в JSX ════════"
grep -rn '\.name\.trim\|\.name ||.*trim\|trim.*\.name' src/ --include='*.tsx' 2>/dev/null | grep -v node_modules | head -10

echo ""
echo "════════ 8. Размер bundle: с фиксом должен быть чуть больше ════════"
if [ -n "$DIST_JS" ]; then
    echo "  $DIST_JS: $(wc -c < "$DIST_JS") bytes"
fi
