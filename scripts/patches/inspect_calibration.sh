#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

echo "═══════════ 1. ГДЕ ЖИВЁТ КАЛИБРОВКА? ═══════════"
grep -rln 'get_snapshot\|calibration' src/modules/Equipment/ | head -10

echo ""
echo "═══════════ 2. ЕСТЬ ЛИ БЕСКОНЕЧНЫЙ ЦИКЛ (setInterval)? ═══════════"
grep -rn 'setInterval\|requestAnimationFrame' src/modules/Equipment/ | head -10

echo ""
echo "═══════════ 3. ЕСТЬ ЛИ ТЯЖЁЛЫЙ CSS (backdrop-blur, filter)? ═══════════"
grep -rn 'backdrop-blur\|filter:\|box-shadow' src/modules/Equipment/CameraCalibrationModal.tsx 2>/dev/null | head -10

echo ""
echo "═══════════ 4. ИСПОЛЬЗУЕТСЯ ЛИ CANVAS ИЛИ IMG? ═══════════"
grep -rn '<canvas\|<img' src/modules/Equipment/CameraCalibrationModal.tsx 2>/dev/null | head -10

echo ""
echo "═══════════ 5. РАЗМЕР ФАЙЛА КАЛИБРОВКИ ═══════════"
wc -l src/modules/Equipment/CameraCalibrationModal.tsx 2>/dev/null || echo "  Файл не найден"
