#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

TV="src/modules/TvPanel/TvPanel.tsx"
FAST="server/api/fastapi_app.py"

echo "═══════════ 1. ЕСТЬ ЛИ НОВЫЕ ТЕМЫ В THEMES? ═══════════"
for t in fixies military kolobok avatar; do
    echo -n "  \"$t\": "
    if grep -q "\"$t\": {" "$TV" 2>/dev/null; then
        echo "✅ есть"
    else
        echo "❌ НЕТ"
    fi
done

echo ""
echo "═══════════ 2. ПОРЯДОК ОБЪЯВЛЕНИЙ В TvPanel.tsx ═══════════"
echo "  const THEMES = ...:              line $(grep -n 'const THEMES' "$TV" | head -1 | cut -d: -f1)"
echo "  Object.assign(THEMES, {...}):    line $(grep -n 'Object.assign(THEMES' "$TV" | head -1 | cut -d: -f1)"
echo "  const IDLE_CONFIGS:              line $(grep -n 'const IDLE_CONFIGS' "$TV" | head -1 | cut -d: -f1)"
echo "  const POSTGAME_CONFIGS:          line $(grep -n 'const POSTGAME_CONFIGS' "$TV" | head -1 | cut -d: -f1)"
echo "  export const TvPanel:            line $(grep -n 'export const TvPanel' "$TV" | head -1 | cut -d: -f1)"
echo ""
echo "  ⚠️ Object.assign(THEMES) должен быть ДО export const TvPanel"
echo "  ⚠️ IDLE_CONFIGS, THEME_BANNER_STYLE, THEME_EMOJI, POSTGAME_CONFIGS"
echo "     должны быть ДО Object.assign (иначе ReferenceError)"

echo ""
echo "═══════════ 3. ЭНДПОИНТ СМЕНЫ ТЕМЫ НА СЕРВЕРЕ ═══════════"
if grep -q '/api/display/lane/{lane_id}/theme' "$FAST"; then
    echo "  ✅ Endpoint exists"
    grep -n '/api/display/lane/{lane_id}/theme' "$FAST" | head -2
else
    echo "  ❌ ENDPOINT MISSING!"
fi

echo ""
echo "═══════════ 4. ТЕСТ: МЕНЯЕТ ЛИ СЕРВЕР ТЕМУ? ═══════════"
echo -n "  POST /api/display/lane/1/theme (fixies) → "
RESP=$(curl -s -X POST http://127.0.0.1:3000/api/display/lane/1/theme \
  -H 'Content-Type: application/json' \
  -d '{"theme":"fixies"}' -w " [HTTP %{http_code}]")
echo "$RESP"

echo ""
echo -n "  GET /api/lanes/1 → lane.theme = "
curl -s http://127.0.0.1:3000/api/lanes/1 | python3 -c "
import sys, json
d = json.load(sys.stdin)
lane = d.get('lane', d)
theme = lane.get('theme', lane.get('tone'))
print(repr(lane.get('theme')))
" 2>/dev/null || echo "(ошибка парсинга)"

echo ""
echo "═══════════ 5. КОНСОЛЬ ТВ (что делать) ═══════════"
echo "  Открой /tv/1 → F12 → Console"
echo "  Введи: "
echo "    document.querySelector('.tv-root')?.className"
echo "  Должно быть что-то вроде: 'tv-root ... tv-theme-fixies ...'"
echo "  Если 'tv-theme-modern-dark' — значит THEMES не содержит fixies,"
echo "  или activeThemeId не обновился."
