#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

FAST="server/api/fastapi_app.py"
CC="server/modules/camera_client.py"
CM="src/modules/Equipment/CameraCalibrationModal.tsx"

echo "═══════════ 1. РЕАЛЬНАЯ ОШИБКА ЭНДПОИНТА ═══════════"
# Делаем запрос и смотрим лог
curl -s -o /dev/null -w "HTTP %{http_code}\n" http://127.0.0.1:3000/api/camera/1/reference_status
sleep 1
journalctl -u bowsys --since "30 sec ago" --no-pager 2>/dev/null | grep -B1 -A 10 'Traceback\|ERROR\|NameError\|AttributeError' | tail -30

echo ""
echo "═══════════ 2. ИМПОРТЫ В fastapi_app.py ═══════════"
grep -n "^from fastapi import" "$FAST" | head -3
grep -n "HTTPException\|Body" "$FAST" | head -5

echo ""
echo "═══════════ 3. МЕТОДЫ В camera_client ═══════════"
grep -n "def save_reference\|def get_reference_status\|def _reference_path" "$CC" | head -5

echo ""
echo "═══════════ 4. КНОПКИ В CameraCalibrationModal ═══════════"
grep -c 'saveRef' "$CM" || echo 0
grep -n "window.open(\`/admin/camera-live" "$CM" | head -2

echo ""
echo "═══════════ 5. ЭНДПОИНТ В fastapi_app ═══════════"
grep -n "reference_status\|save_reference" "$FAST" | head -5
