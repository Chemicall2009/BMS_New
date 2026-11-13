#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

CC="server/modules/camera_client.py"
[[ -f "$CC" ]] || { echo "no $CC"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/threshold-game-$TS"
mkdir -p "$BACKUP/server/modules"
cp "$CC" "$BACKUP/server/modules/"
echo "Backup → $BACKUP"

echo ""
echo "════════ ДО: monkey-patch (1260-1300) ════════"
sed -n '1260,1300p' "$CC"

echo ""
echo "════════ ПАТЧ ════════"

CC="$CC" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["CC"]); src = p.read_text()
orig = src

# ─── 1. Отключить monkey-patch: игра → threshold ───
# Ищем `CameraClient._detect_pins = _patched_detect_pins`
old_patch = 'CameraClient._detect_pins = _patched_detect_pins'
if old_patch in src and '# DISABLED' not in src[:src.find(old_patch) + 200]:
    # Проверить что не закомментирован
    idx = src.find(old_patch)
    line_start = src.rfind('\n', 0, idx) + 1
    prefix = src[line_start:idx].strip()
    if not prefix.startswith('#'):
        src = src[:line_start] + (
            '# DISABLED (v5.12.x) — игра использует threshold detection (= как в тесте).\n'
            '# Reference detection оставлен в _ref_detect_via_reference, но НЕ подключён.\n'
            '# Чтобы вернуть: раскомментировать строку ниже.\n'
            '#' + old_patch
        ) + src[idx + len(old_patch):]
        print("  [1] monkey-patch reference detection отключён (игра → threshold)")
    else:
        print("  [1] уже отключён")
else:
    print("  [1] строка не найдена (возможно уже отключена)")

# ─── 2. Также отключить патч get_standing_pins — он нужен только для reference ───
# `CameraClient.get_standing_pins = _patched_get_standing_pins`
old_gs_patch = 'CameraClient.get_standing_pins = _patched_get_standing_pins'
if old_gs_patch in src:
    idx = src.find(old_gs_patch)
    line_start = src.rfind('\n', 0, idx) + 1
    prefix = src[line_start:idx].strip()
    if not prefix.startswith('#'):
        src = src[:line_start] + (
            '# DISABLED (v5.12.x) — не нужен без reference detection.\n'
            '#' + old_gs_patch
        ) + src[idx + len(old_gs_patch):]
        print("  [2] monkey-patch get_standing_pins отключён (не нужен)")

# ─── 3. Проверить get_standing_pins (line 583) — там может быть fallback на detailed ───
# Хотим, чтобы get_standing_pins использовал только _detect_pins (threshold)
# Уже используется (line 583: standing_pins = self._detect_pins(frame, calib)), но проверим

if src != orig:
    p.write_text(src)
    print("  [OK] camera_client.py записан")
else:
    print("  [skip] no changes")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/camera_client.py" "$CC"; exit 1; }

# ─── syntax check ───
python3 -m py_compile "$CC" && echo "  ✅ syntax OK" || {
    echo "❌ syntax error"
    cp "$BACKUP/server/modules/camera_client.py" "$CC"
    exit 1
}

echo ""
echo "════════ ПОСЛЕ (monkey-patch секция) ════════"
sed -n '1259,1305p' "$CC"

echo ""
echo "════════ ПРОВЕРКА ════════"
echo -n "  _patched_detect_pins активен:  "
grep -nE '^CameraClient\._detect_pins = _patched_detect_pins' "$CC" | head -1 || echo "отключён ✓"
echo -n "  get_standing_pins активен:     "
grep -nE '^CameraClient\.get_standing_pins = _patched_get_standing_pins' "$CC" | head -1 || echo "отключён ✓"

echo ""
echo "════════ ПЕРЕЗАПУСК СЕРВЕРА ════════"
if command -v systemctl &>/dev/null; then
    if systemctl is-active --quiet bowsys 2>/dev/null; then
        sudo systemctl restart bowsys && echo "  ✅ bowsys перезапущен"
        sleep 2
        systemctl status bowsys --no-pager -l | head -5
    else
        echo "  ⚠️ systemd unit bowsys не активен. Запусти вручную:"
        echo "     ./scripts/restart.sh   # или systemctl restart bowsys"
    fi
fi

echo ""
echo "════════ ЧТО ДЕЛАТЬ ════════"
echo "1. Сервер перезапущен (или перезапусти вручную)"
echo "2. Открой /equipment → камера → Тест (проверь — threshold, как раньше)"
echo "3. Реальный бросок: сбить 1-2 кегли → смотреть, что определяет game"
echo ""
echo "Теперь game и test используют ОДИН алгоритм (threshold)."
echo "Результаты должны совпадать."
echo ""
echo "Если нужно вернуть reference:"
echo "  cp $BACKUP/server/modules/camera_client.py $CC"
echo "  sudo systemctl restart bowsys"
