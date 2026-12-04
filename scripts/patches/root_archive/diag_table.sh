#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

echo "═══ 1. Все <td> в таблице ═══"
grep -n '<td' src/modules/TvPanel/TvPanel.tsx | head -20
echo ""

echo "═══ 2. Где рендерятся фреймы (map) ═══"
grep -n '\.map((.*i.*)' src/modules/TvPanel/TvPanel.tsx | head -10
echo ""

echo "═══ 3. Где currentFrame / currentPlayerIndex ═══"
grep -n 'currentFrame\|currentPlayer\|currentPlayerIndex\|current_player' src/modules/TvPanel/TvPanel.tsx | head -20
echo ""

echo "═══ 4. Контекст map() с <td> (первые 30 строк) ═══"
LINE=$(grep -n '<td' src/modules/TvPanel/TvPanel.tsx | head -1 | cut -d: -f1)
if [ -n "$LINE" ]; then
  echo "  первая <td> на строке: $LINE"
  START=$((LINE - 15))
  END=$((LINE + 25))
  [ $START -lt 1 ] && START=1
  sed -n "${START},${END}p" src/modules/TvPanel/TvPanel.tsx | nl -ba -v $START
fi
echo ""

echo "═══ 5. Проверка data-active-frame в файле ═══"
grep -n 'data-active-frame\|tv-active-frame' src/modules/TvPanel/TvPanel.tsx | head -10
echo "  (если пусто — патч не применился)"
