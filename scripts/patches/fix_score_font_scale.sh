#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

AP="src/modules/Admin/AdminPanel.tsx"
TV="src/modules/TvPanel/TvPanel.tsx"
CSS="src/tv-extra.css"
for f in "$AP" "$TV" "$CSS"; do [[ -f "$f" ]] || { echo "no $f"; exit 1; }; done

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/score-font-fix-$TS"
mkdir -p "$BACKUP/src/modules/Admin" "$BACKUP/src/modules/TvPanel" "$BACKUP/src"
cp "$AP" "$BACKUP/src/modules/Admin/"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
cp "$CSS" "$BACKUP/src/"
echo "Backup → $BACKUP"

# ── Проверка, что типы/дефолты уже есть ──
echo ""
echo "── Проверка предыдущих шагов ──"
echo -n "  types.ts:            "; grep -c 'scoreFontScale' src/types.ts || true
echo -n "  settings_manager.py: "; grep -c 'scoreFontScale' server/modules/settings_manager.py || true

# ═══════════════════════════════════════════════════════════
# 1. AdminPanel.tsx — слайдер (конкатенация, без f-string)
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 1. AdminPanel.tsx ──"
AP="$AP" python3 <<'PY'
import os, pathlib, sys, re
p = pathlib.Path(os.environ["AP"]); src = p.read_text()

if 'scoreFontScale' in src:
    print("  [skip] already present")
    sys.exit(0)

# Найти существующий scale-блок
m = re.search(
    r'([ \t]*)((?:[^\n]*\n){0,3}[^\n]*settings\.tvSettings\?\.scale[^\n]*\n)',
    src
)
if not m:
    print("  [FAIL] settings.tvSettings?.scale not found")
    sys.exit(2)

indent = m.group(1)
anchor_start = m.start()

# Slider через конкатенацию — БЕЗ f-string с JSX
lines = [
    '{/* Размер шрифта таблицы счёта (%) */}',
    '<div className="mb-4">',
    '  <label className="block text-xs font-bold text-slate-700 mb-1">',
    '    Размер шрифта таблицы счёта: {settings.tvSettings?.scoreFontScale ?? 100}%',
    '  </label>',
    '  <input',
    '    type="range"',
    '    min={50}',
    '    max={150}',
    '    step={5}',
    '    value={Number(settings.tvSettings?.scoreFontScale ?? 100)}',
    '    onChange={(e) => onUpdateSettings({ ...settings, tvSettings: { ...settings.tvSettings, scoreFontScale: parseInt(e.target.value) || 100 } })}',
    '    className="w-full accent-blue-600"',
    '  />',
    '  <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">',
    '    <span>50%</span><span>100%</span><span>150%</span>',
    '  </div>',
    '</div>',
    '',
]
slider = '\n'.join(indent + line for line in lines) + '\n'

src = src[:anchor_start] + slider + src[anchor_start:]
p.write_text(src)
print("  [OK] слайдер вставлен перед scale")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 2. TvPanel.tsx — CSS-переменная
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 2. TvPanel.tsx ──"
TV="$TV" python3 <<'PY'
import os, pathlib, sys, re
p = pathlib.Path(os.environ["TV"]); src = p.read_text()

if '--tv-score-font-scale' in src:
    print("  [skip] already present")
    sys.exit(0)

# Найти корневой tv-root div
m = re.search(r'(<div\b[^>]*\btv-root\b[^>]*)>', src)
if not m:
    print("  [FAIL] tv-root div not found")
    sys.exit(2)

open_tag = m.group(1)
full_match_end = m.end()

# Проверить, есть ли style=
if 'style=' in open_tag:
    # Найти весь style={{...}} (не жадный до первой закрывающей)
    style_m = re.search(r'style=\{\{([^}]*)\}\}', open_tag)
    if not style_m:
        print("  [FAIL] style не объект")
        sys.exit(3)
    # Добавить новое свойство
    old_content = style_m.group(1).strip()
    if old_content and not old_content.endswith(','):
        old_content += ','
    new_content = old_content + ' "--tv-score-font-scale": String((settings?.tvSettings as any)?.scoreFontScale ?? 100)'
    # Заменить style block
    new_open = open_tag[:style_m.start()] + 'style={{' + new_content + '}}' + open_tag[style_m.end():]
    src = src[:m.start(1)] + new_open + src[m.end(1):]
    print("  [OK] добавлено в существующий style")
else:
    # Вставить style перед закрывающим > (позиция full_match_end - 1)
    insert_at = full_match_end - 1
    style_attr = ' style={({ "--tv-score-font-scale": String((settings?.tvSettings as any)?.scoreFontScale ?? 100) } as React.CSSProperties)}'
    src = src[:insert_at] + style_attr + src[insert_at:]
    print("  [OK] style с --tv-score-font-scale добавлен")

p.write_text(src)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 3. tv-extra.css — правило для таблицы
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 3. tv-extra.css ──"
CSS="$CSS" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["CSS"]); src = p.read_text()

if '--tv-score-font-scale' in src:
    print("  [skip] already present")
    sys.exit(0)

css = (
    '\n'
    '/* ══════ TV score font scale (scoreFontScale в tvSettings) ══════ */\n'
    '.tv-score-table {\n'
    '  font-size: calc(0.875rem * (var(--tv-score-font-scale, 100) / 100)) !important;\n'
    '}\n'
    '.tv-score-table th,\n'
    '.tv-score-table td {\n'
    '  font-size: inherit !important;\n'
    '}\n'
    '.tv-score-table .tv-pin-deck,\n'
    '.tv-score-table .tv-pin-deck * {\n'
    '  font-size: initial !important;\n'
    '}\n'
)
p.write_text(src + css)
print("  [OK] CSS добавлено")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/tv-extra.css" "$CSS"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 4. Проверка
# ═══════════════════════════════════════════════════════════
echo ""
echo "── Verification ──"
echo -n "  types.ts scoreFontScale:     "; grep -c 'scoreFontScale' src/types.ts || true
echo -n "  settings.py scoreFontScale:  "; grep -c 'scoreFontScale' server/modules/settings_manager.py || true
echo -n "  AdminPanel slider:           "; grep -c 'scoreFontScale' "$AP" || true
echo -n "  TvPanel CSS-var:             "; grep -c 'tv-score-font-scale' "$TV" || true
echo -n "  CSS-правило:                 "; grep -c 'tv-score-font-scale' "$CSS" || true

# ═══════════════════════════════════════════════════════════
# 5. Build
# ═══════════════════════════════════════════════════════════
echo ""
echo "── BUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"; echo "[OK] build OK"; rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -40 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/src/tv-extra.css" "$CSS"
    exit 1
fi

# SW bump
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'SW: {m.group(0)} -> {new}')
"

# Restart
echo ""
echo "── ПЕРЕЗАПУСК ──"
if systemctl is-active --quiet bowsys 2>/dev/null; then
    sudo systemctl restart bowsys && echo "  ✅ bowsys перезапущен"
    sleep 2
    systemctl status bowsys --no-pager -l | head -3
fi

echo ""
echo "════════ ГОТОВО ════════"
echo "UI: /admin → Настройки ТВ-панелей → слайдер «Размер шрифта таблицы счёта»"
