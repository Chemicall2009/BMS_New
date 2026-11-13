#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

echo "═══════════ 1. ТЯЖЕЛЫЙ CSS В ПАНЕЛИ ОБОРУДОВАНИЯ ═══════════"
echo "Ищем backdrop-blur и filter (могут вешать GPU на Windows):"
grep -rn 'backdrop-blur\|filter:\s*blur\|filter:\s*drop-shadow' src/modules/Equipment/ | head -10

echo ""
echo "═══════════ 2. ТАЙМЕРЫ И АНИМАЦИИ (setInterval) ═══════════"
echo "Ищем частые таймеры (меньше 1000 мс):"
grep -rn 'setInterval(.*, [0-9]*)' src/modules/Equipment/ | grep -E ',\s*[0-9]{1,3}\)' | head -10

echo ""
echo "═══════════ 3. УТЕЧКИ ПАМЯТИ (отсутствие clearInterval) ═══════════"
echo "Проверяем, что каждому setInterval есть return () => clearInterval:"
# Быстрая проверка: ищем setInterval и смотрим, есть ли рядом clearInterval
for f in src/modules/Equipment/*.tsx src/modules/Admin/*.tsx; do
    intervals=$(grep -c 'setInterval' "$f" 2>/dev/null)
    clears=$(grep -c 'clearInterval' "$f" 2>/dev/null)
    if [ "$intervals" -gt "$clears" ]; then
        echo "  [WARN] $f: setInterval ($intervals) > clearInterval ($clears)"
    fi
done

echo ""
echo "═══════════ 4. БЕСКОНЕЧНЫЕ CSS-АНИМАЦИИ ═══════════"
echo "Ищем animate-pulse, animate-spin и т.д. на больших контейнерах:"
grep -rn 'animate-\[.*infinite\]\|animate-spin\|animate-pulse' src/modules/Equipment/ | head -10

echo ""
echo "═══════════ 5. РАЗМЕР КАРТИНОК И BASE64 ═══════════"
echo "Если камера отдаёт Base64, это может тормозить:"
grep -rn 'base64\|data:image\|toDataURL' src/modules/Equipment/CameraCalibrationModal.tsx 2>/dev/null | head -5

echo ""
echo "═══════════ 6. ОПАСНЫЕ useEffect (без зависимостей) ═══════════"
echo "Ищем useEffect, которые выполняются на каждый рендер:"
grep -rn 'React.useEffect(() => {' src/modules/Equipment/ | head -10

echo ""
echo "═══════════ 7. ЧАСТЫЕ WEBSOCKET-СООБЩЕНИЯ ═══════════"
echo "Если сервер шлёт STATUS каждые 500мс, фронтенд перерисовывается:"
grep -rn 'setLogs\|setLanes\|setStats' src/App.tsx | head -10

