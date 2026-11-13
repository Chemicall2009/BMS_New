#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

AP="src/modules/Admin/AdminPanel.tsx"

# ── 0. Восстановить из бэкапа (состояние до сломанного патча) ──
CLEAN=$(ls -dt _patch_backups/slider-debounce-*/ 2>/dev/null | head -1)
[[ -d "$CLEAN" ]] || { echo "no slider-debounce backup"; exit 1; }
echo "Clean: $CLEAN"
cp "$CLEAN/src/modules/Admin/AdminPanel.tsx" "$AP"
echo "✓ Restored clean"

# Проверка чистоты
if grep -q 'DebouncedRange\|Размер шрифта таблицы счёта — debounced' "$AP"; then
    echo "❌ backup содержит мусор — попробуй git checkout"; exit 1
fi
if ! grep -q 'scoreFontScale: parseInt(e.target.value)' "$AP"; then
    echo "❌ backup не содержит оригинальный onChange — нужен git"; exit 1
fi
echo "✓ Confirmed clean"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/slider-fix-v2-$TS"
mkdir -p "$BACKUP/src/modules/Admin"
cp "$AP" "$BACKUP/src/modules/Admin/"
echo "Backup → $BACKUP"

# ── 1. Патч ──
AP="$AP" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["AP"]); src = p.read_text()

if 'localScoreScale' in src:
    print("  [skip] already patched")
    sys.exit(0)

# ═══════ 1. State после первого хука в AdminPanel ═══════
# Найти `export const AdminPanel = (...) => {`
m = re.search(r'(export\s+const\s+AdminPanel\s*=\s*\([^)]*\)\s*=>\s*\{)', src)
if not m:
    print("  [FAIL] AdminPanel component not found")
    sys.exit(2)

state_code = '''
  // ─── Debounce для слайдера scoreFontScale ───
  const [localScoreScale, setLocalScoreScale] = React.useState<number>(() => {
    try { return Number((settings as any)?.tvSettings?.scoreFontScale ?? 100) || 100; } catch { return 100; }
  });
  const _scoreScaleTimer = React.useRef<any>(null);
  React.useEffect(() => {
    try { setLocalScoreScale(Number((settings as any)?.tvSettings?.scoreFontScale ?? 100) || 100); } catch {}
  }, [(settings as any)?.tvSettings?.scoreFontScale]);
'''
src = src[:m.end()] + state_code + src[m.end():]
print("  [1] state added")

# ═══════ 2. value={Number(...)} → value={localScoreScale} ═══════
old_value = 'value={Number(settings.tvSettings?.scoreFontScale ?? 100)}'
if old_value not in src:
    print("  [FAIL] value не найден")
    sys.exit(3)
src = src.replace(old_value, 'value={localScoreScale}', 1)
print("  [2] value → localScoreScale")

# ═══════ 3. onChange → debounced ═══════
old_onchange = 'onChange={(e) => onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, scoreFontScale: parseInt(e.target.value) || 100 } })}'
if old_onchange not in src:
    print("  [FAIL] onChange не найден")
    sys.exit(4)

new_onchange = '''onChange={(e) => {
                const v = parseInt(e.target.value) || 100;
                setLocalScoreScale(v);
                if (_scoreScaleTimer.current) clearTimeout(_scoreScaleTimer.current);
                _scoreScaleTimer.current = setTimeout(() => {
                  _scoreScaleTimer.current = null;
                  onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, scoreFontScale: v } });
                }, 400);
              }}
              onMouseUp={(e) => {
                if (_scoreScaleTimer.current) { clearTimeout(_scoreScaleTimer.current); _scoreScaleTimer.current = null; }
                const v = parseInt((e.target as HTMLInputElement).value) || 100;
                onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, scoreFontScale: v } });
              }}
              onTouchEnd={(e) => {
                if (_scoreScaleTimer.current) { clearTimeout(_scoreScaleTimer.current); _scoreScaleTimer.current = null; }
                const v = parseInt((e.target as HTMLInputElement).value) || 100;
                onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, scoreFontScale: v } });
              }}
              onBlur={(e) => {
                if (_scoreScaleTimer.current) { clearTimeout(_scoreScaleTimer.current); _scoreScaleTimer.current = null; }
                const v = parseInt((e.target as HTMLInputElement).value) || 100;
                onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, scoreFontScale: v } });
              }}'''

src = src.replace(old_onchange, new_onchange, 1)
print("  [3] onChange → debounced")

p.write_text(src)
print("  [OK] patched")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"; exit 1; }

# ── 2. Проверка ──
echo ""
echo "── Verification ──"
echo -n "  localScoreScale:   "; grep -c 'localScoreScale' "$AP" || true
echo -n "  _scoreScaleTimer:  "; grep -c '_scoreScaleTimer' "$AP" || true
echo -n "  setTimeout 400ms:  "; grep -c 'setTimeout.*400' "$AP" || true
echo -n "  DebouncedRange(old): "; grep -c 'DebouncedRange' "$AP" || echo 0

# ── 3. Build ──
echo ""
echo "── BUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"; echo "[OK] build OK"; rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -40 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"
    exit 1
fi

python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'SW: {m.group(0)} -> {new}')
"

if systemctl is-active --quiet bowsys 2>/dev/null; then
    sudo systemctl restart bowsys && echo "  ✅ bowsys перезапущен"
fi

echo ""
echo "════════ ГОТОВО ════════"
echo "Логика дебаунса:"
echo "  • onChange → локальный state (визуально мгновенно) + setTimeout(400ms)"
echo "  • Отпустил мышь / палец / ушёл фокус → немедленный onUpdateSettings"
echo "  • Сохранение = 1 запрос на drag, а не 20"
