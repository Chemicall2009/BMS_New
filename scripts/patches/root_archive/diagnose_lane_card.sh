#!/usr/bin/env bash
# diagnose_lane_card.sh — read-only анализ LaneCard в AdminPanel.tsx
set -uo pipefail
FILE=src/modules/Admin/AdminPanel.tsx
[[ -f "$FILE" ]] || { echo "❌ $FILE not found"; exit 1; }

echo "═══ Где начинается LaneCard ═══"
grep -n -E 'LaneCard|renderLaneCard|lane-card|function.*Lane.*\{|const.*Lane.*=.*\(|\.map\(.*lane' "$FILE" | head -15 | sed 's/^/  /'

echo ""
echo "═══ Сколько кнопок в карточке ═══"
# Ищем диапазон 1700-1900 (по прошлым grep)
sed -n '1700,1900p' "$FILE" | grep -c '<button' | sed 's/^/  button count (1700-1900): /'

echo ""
echo "═══ Абсолютное позиционирование — коллизии ═══"
sed -n '1700,1900p' "$FILE" | grep -n -E 'absolute top-|absolute right-|absolute bottom-|absolute left-' | sed 's/^/  /'

echo ""
echo "═══ Все бейджи / индикаторы ═══"
sed -n '1700,1900p' "$FILE" | grep -n -E 'badge|Badge|INDICATOR|2ND|pinsetter2nd|foul|status ===|tone ===|paymentType|isPaid' | head -30 | sed 's/^/  /'

echo ""
echo "═══ Селекторы в карточке (Тема/Tone) ═══"
sed -n '1700,1900p' "$FILE" | grep -n -E 'LaneThemeSelector|LaneToneSelector|<select|dropdown' | sed 's/^/  /'

echo ""
echo "═══ Кнопки (текст) ═══"
sed -n '1700,1900p' "$FILE" | grep -oE '>\s*[А-ЯA-Z][^<]{0,40}<' | head -30 | sed 's/^/  /'

echo ""
echo "═══ Полный JSX карточки (1700-1900) ═══"
sed -n '1700,1900p' "$FILE" | sed 's/^/  /'
