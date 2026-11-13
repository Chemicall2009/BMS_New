#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

CC="server/modules/camera_client.py"
[[ -f "$CC" ]] || exit 1

# ── Откат из бэкапа ──
LAST=$(ls -dt _patch_backups/cam-debug-*/ 2>/dev/null | head -1)
if [[ -d "$LAST" ]]; then
    cp "$LAST/server/modules/camera_client.py" "$CC"
    echo "✓ Rollback from $LAST"
fi
python3 -m py_compile "$CC" && echo "✅ syntax OK" || { echo "❌ syntax still broken"; exit 1; }

# ── Диагностика ──
echo ""
echo "════════ 1. _detect_pins (395-530) ════════"
sed -n '395,530p' "$CC"

echo ""
echo "════════ 2. get_standing_pins (525-680) ════════"
sed -n '525,680p' "$CC"

echo ""
echo "════════ 3. _ref_detect_via_reference (1100-1300) ════════"
sed -n '1100,1300p' "$CC"

echo ""
echo "════════ 4. Все вызовы detect/standing/reference ════════"
grep -n '_ref_detect_via_reference\|_detect_pins\|get_standing_pins\|detect_pins_detailed' "$CC"

echo ""
echo "════════ 5. Внешние вызовы get_standing_pins ════════"
grep -rn 'get_standing_pins' server/ --include='*.py' | grep -v 'camera_client.py'

echo ""
echo "════════ 6. Как вызывается detect_pins_detailed (test endpoint) ════════"
grep -rn 'detect_pins_detailed\|camera.*test' server/api/fastapi_app.py | head -10
