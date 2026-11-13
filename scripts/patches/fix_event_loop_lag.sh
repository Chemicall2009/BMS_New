#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

CC="server/modules/camera_client.py"
[[ -f "$CC" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/event-loop-lag-$TS"
mkdir -p "$BACKUP/server/modules"
cp "$CC" "$BACKUP/server/modules/"
echo "Backup → $BACKUP"

CC="$CC" python3 <<'PY'
import os, pathlib, sys, re
p = pathlib.Path(os.environ["CC"]); src = p.read_text()
orig = src

# ─── 1. Заменить в get_standing_pins: `self._detect_pins(frame, calib)` → `await asyncio.to_thread(...)` ───
# С учётом отступа
pattern = re.compile(
    r'(\s+)(standing_pins\s*=\s*)self\._detect_pins\(frame,\s*calib\)',
    re.MULTILINE
)
def repl1(m):
    ind = m.group(1)
    return f'{ind}{m.group(2)}await asyncio.to_thread(self._detect_pins, frame, calib)'

src2, n1 = pattern.subn(repl1, src)
if n1 > 0:
    src = src2
    print(f'  [1] get_standing_pins: _detect_pins → to_thread ({n1})')
else:
    print('  [1] FAIL: _detect_pins в get_standing_pins не найден')

# ─── 2. Заменить fallback: `detailed = self.detect_pins_detailed(frame, calib)` → to_thread ───
pattern2 = re.compile(
    r'(\s+)(detailed\s*=\s*)self\.detect_pins_detailed\(frame,\s*calib\)',
    re.MULTILINE
)
def repl2(m):
    ind = m.group(1)
    return f'{ind}{m.group(2)}await asyncio.to_thread(self.detect_pins_detailed, frame, calib)'

src2, n2 = pattern2.subn(repl2, src)
if n2 > 0:
    src = src2
    print(f'  [2] fallback detect_pins_detailed → to_thread ({n2})')
else:
    print('  [2] WARN: fallback detect_pins_detailed не найден')

# ─── 3. В test_lane_connection (line 378): `res = self.detect_pins_detailed(frame, calib)` ───
# Контекст: внутри `async def test_lane_connection` — надо проверить
# Найти все `self.detect_pins_detailed(frame, calib)` вне `to_thread`
pattern3 = re.compile(
    r'(\s+)(res\s*=\s*)self\.detect_pins_detailed\(frame,\s*calib\)',
    re.MULTILINE
)
def repl3(m):
    ind = m.group(1)
    return f'{ind}{m.group(2)}await asyncio.to_thread(self.detect_pins_detailed, frame, calib)'

src2, n3 = pattern3.subn(repl3, src)
if n3 > 0:
    src = src2
    print(f'  [3] test_lane_connection: detect_pins_detailed → to_thread ({n3})')
else:
    print('  [3] WARN: res detect_pins_detailed не найден')

# ─── 4. Проверить, что все замены внутри async-функций ───
# Простой контроль: подсчитать `await asyncio.to_thread(self._detect_pins` — должно быть ≥1
if 'await asyncio.to_thread(self._detect_pins' not in src:
    print('  [CRITICAL] _detect_pins так и не обёрнут в to_thread')
    sys.exit(2)

if src != orig:
    p.write_text(src)
    print('  [OK] camera_client.py written')
else:
    print('  [skip] no changes')
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/camera_client.py" "$CC"; exit 1; }

# ─── Синтаксис ───
python3 -m py_compile "$CC" && echo "  ✅ syntax OK" || { cp "$BACKUP/server/modules/camera_client.py" "$CC"; exit 1; }

# ─── Проверка ───
echo ""
echo "── Verification ──"
echo -n "  to_thread(self._detect_pins:           "; grep -c 'to_thread(self._detect_pins' "$CC" || true
echo -n "  to_thread(self.detect_pins_detailed:   "; grep -c 'to_thread(self.detect_pins_detailed' "$CC" || true
echo -n "  Осталось sync self._detect_pins:       "; grep -cE '=\s*self\._detect_pins\(' "$CC" || echo "0 ✓"
echo -n "  Осталось sync self.detect_pins_detailed: "; grep -cE '=\s*self\.detect_pins_detailed\(' "$CC" || echo "0 ✓"

# ─── Restart ───
echo ""
echo "── ПЕРЕЗАПУСК ──"
if systemctl is-active --quiet bowsys 2>/dev/null; then
    sudo systemctl restart bowsys && echo "  ✅ bowsys перезапущен"
    sleep 2
    systemctl status bowsys --no-pager -l | head -3
fi

# ─── Проверка event loop lag ───
echo ""
echo "── Проверка event loop lag ──"
sleep 1
curl -s -X POST http://127.0.0.1:3000/api/system/profile \
  -H 'Content-Type: application/json' -d '{"mode":"snapshot"}' | python3 -m json.tool 2>&1 | head -20

echo ""
echo "════════ ГОТОВО ════════"
echo "Что изменилось:"
echo "  • _detect_pins → asyncio.to_thread (в get_standing_pins)"
echo "  • detect_pins_detailed → asyncio.to_thread (fallback + test)"
echo "  • Event loop свободен во время OpenCV обработки"
echo ""
echo "Как проверить:"
echo "  1. Запусти симуляцию на 4 дорожках"
echo "  2. curl -X POST http://127.0.0.1:3000/api/system/profile \\"
echo "       -H 'Content-Type: application/json' -d '{\"mode\":\"snapshot\"}'"
echo "  3. lag_ms должен быть < 50 (было 500)"
