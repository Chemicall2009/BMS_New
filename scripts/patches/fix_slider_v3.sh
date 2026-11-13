#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

AP="src/modules/Admin/AdminPanel.tsx"
[[ -f "$AP" ]] || exit 1

# Проверка: файл чистый
if grep -q 'localScoreScale\|DebouncedRange' "$AP"; then
    echo "❌ файл не чистый — нужен git checkout"; exit 1
fi

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/slider-fix-v3-$TS"
mkdir -p "$BACKUP/src/modules/Admin"
cp "$AP" "$BACKUP/src/modules/Admin/"
echo "Backup → $BACKUP"

AP="$AP" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["AP"]); src = p.read_text()

# ═══ 1. State — после `const [adminSubTab, ...]` ═══
anchor_state = '  const [adminSubTab, setAdminSubTab] = useState<AdminSection>(subTab ?? "lanes");'
if anchor_state not in src:
    # Попробуем гибче
    import re
    m = re.search(r'(const\s+\[adminSubTab[^;]+;)', src)
    if not m:
        print("  [FAIL] anchor adminSubTab not found")
        sys.exit(2)
    anchor_state = m.group(1)

state_code = anchor_state + '''

  // Debounce для слайдера scoreFontScale
  const [localScoreScale, setLocalScoreScale] = React.useState<number>(() => {
    try { return Number((settings as any)?.tvSettings?.scoreFontScale ?? 100) || 100; } catch { return 100; }
  });
  const _scoreScaleTimer = React.useRef<any>(null);
  React.useEffect(() => {
    try { setLocalScoreScale(Number((settings as any)?.tvSettings?.scoreFontScale ?? 100) || 100); } catch {}
  }, [(settings as any)?.tvSettings?.scoreFontScale]);'''

src = src.replace(anchor_state, state_code, 1)
print("  [1] state added after adminSubTab")

# ═══ 2. value → localScoreScale ═══
old_value = 'value={Number(settings.tvSettings?.scoreFontScale ?? 100)}'
if old_value not in src:
    print("  [FAIL] value not found"); sys.exit(3)
src = src.replace(old_value, 'value={localScoreScale}', 1)
print("  [2] value → localScoreScale")

# ═══ 3. onChange → debounced ═══
old_onchange = 'onChange={(e) => onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, scoreFontScale: parseInt(e.target.value) || 100 } })}'
if old_onchange not in src:
    print("  [FAIL] onChange not found"); sys.exit(4)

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
                    }}'''

src = src.replace(old_onchange, new_onchange, 1)
print("  [3] onChange → debounced")

p.write_text(src)
print("  [OK] patched")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"; exit 1; }

echo ""
echo "── Verification ──"
echo -n "  localScoreScale:   "; grep -c 'localScoreScale' "$AP" || true
echo -n "  _scoreScaleTimer:  "; grep -c '_scoreScaleTimer' "$AP" || true
echo -n "  setTimeout 400:    "; grep -c 'setTimeout(() =>' "$AP" || true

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
echo "Debounce: onChange → local state + setTimeout(400ms); mouseUp/touchEnd → сразу."
