#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TY="src/types.ts"
SM="server/modules/settings_manager.py"
AP="src/modules/Admin/AdminPanel.tsx"
TV="src/modules/TvPanel/TvPanel.tsx"
CSS="src/tv-extra.css"
for f in "$TY" "$SM" "$AP" "$TV" "$CSS"; do [[ -f "$f" ]] || { echo "no $f"; exit 1; }; done

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/score-font-scale-$TS"
mkdir -p "$BACKUP/src/modules/Admin" "$BACKUP/src/modules/TvPanel" "$BACKUP/src" "$BACKUP/server/modules"
cp "$TY" "$BACKUP/src/"
cp "$SM" "$BACKUP/server/modules/"
cp "$AP" "$BACKUP/src/modules/Admin/"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
cp "$CSS" "$BACKUP/src/"
echo "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════
# 1. types.ts — scoreFontScale?: number
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 1. types.ts ──"
TY="$TY" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["TY"]); src = p.read_text()

if 'scoreFontScale' in src:
    print("  [skip] already present")
    sys.exit(0)

# Найти interface TVPanelSettings и добавить после scale (или resolution)
import re
m = re.search(r'(interface\s+TVPanelSettings\s*\{[^}]*?)(\n\})', src, re.DOTALL)
if not m:
    print("  [FAIL] interface TVPanelSettings не найден"); sys.exit(2)

body = m.group(1)
# Проверить — уже есть scale?
if 'scale' in body:
    # Добавить после строки с scale
    body_new = re.sub(
        r'(\n\s*scale\??:\s*[^;]+;)',
        r'\1\n  scoreFontScale?: number; // 50-150 (% от базового размера)',
        body, count=1
    )
else:
    body_new = body + '\n  scoreFontScale?: number; // 50-150 (%)'

src = src[:m.start(1)] + body_new + src[m.end(1):]
p.write_text(src)
print("  [OK] scoreFontScale добавлен")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/types.ts" "$TY"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 2. settings_manager.py — дефолт scoreFontScale: 100
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 2. settings_manager.py ──"
SM="$SM" python3 <<'PY'
import os, pathlib, sys, re
p = pathlib.Path(os.environ["SM"]); src = p.read_text()

if 'scoreFontScale' in src:
    print("  [skip] already present")
    sys.exit(0)

# Найти `"tvSettings": {` и добавить `"scoreFontScale": 100,` после `"scale": 100,`
# или после `"resolution"` если scale нет
m = re.search(r'("tvSettings"\s*:\s*\{[^}]*?)(\})', src, re.DOTALL)
if not m:
    print("  [FAIL] tvSettings не найден"); sys.exit(2)
body = m.group(1)
if '"scale"' in body:
    body_new = re.sub(
        r'("scale"\s*:\s*\d+\s*,)',
        r'\1 "scoreFontScale": 100,',
        body, count=1
    )
else:
    body_new = body.rstrip(', ') + ', "scoreFontScale": 100'

src = src[:m.start(1)] + body_new + src[m.end(1):]
p.write_text(src)
print("  [OK] scoreFontScale: 100 добавлен")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/settings_manager.py" "$SM"; exit 1; }

python3 -m py_compile "$SM" && echo "  ✅ syntax OK" || { echo "❌"; cp "$BACKUP/server/modules/settings_manager.py" "$SM"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 3. AdminPanel.tsx — слайдер 50-150 после scale
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 3. AdminPanel.tsx ──"
AP="$AP" python3 <<'PY'
import os, pathlib, sys, re
p = pathlib.Path(os.environ["AP"]); src = p.read_text()

if 'scoreFontScale' in src:
    print("  [skip] already present")
    sys.exit(0)

# Найти блок с "scale" слайдером
# Ищем `settings.tvSettings?.scale` в JSX
m = re.search(
    r'((?:\{[^}]*\}|\n)+[^\n]*settings\.tvSettings\?\.scale[^\n]*\n)',
    src
)
if not m:
    print("  [FAIL] settings.tvSettings?.scale не найден"); sys.exit(2)

# Найти конец родительского элемента — обычно после </div> через несколько строк
# Проще: найти блок от "settings.tvSettings?.scale" — до следующего `</div>` или `</label>`
# Вставим ПЕРЕД этим блоком
anchor_start = m.start()

# Отступ — по строке scale
line_start = src.rfind('\n', 0, anchor_start) + 1
indent = src[line_start:anchor_start]
if not indent.strip():
    indent = '                  '  # 18 пробелов — типичный уровень

slider = f'''{indent}{{/* Размер шрифта таблицы счёта (%) */}
{indent}<div className="mb-4">
{indent}  <label className="block text-xs font-bold text-slate-700 mb-1">
{indent}    Размер шрифта таблицы счёта: {{settings.tvSettings?.scoreFontScale ?? 100}}%
{indent}  </label>
{indent}  <input
{indent}    type="range"
{indent}    min={{50}}
{indent}    max={{150}}
{indent}    step={{5}}
{indent}    value={{Number(settings.tvSettings?.scoreFontScale ?? 100)}}
{indent}    onChange={{(e) => onUpdateSettings({{ ...settings, tvSettings: {{ ...settings.tvSettings, scoreFontScale: parseInt(e.target.value) || 100 }} }})}}
{indent}    className="w-full accent-blue-600"
{indent}  />
{indent}  <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
{indent}    <span>50%</span><span>100%</span><span>150%</span>
{indent}  </div>
{indent}</div>

'''
src = src[:anchor_start] + slider + src[anchor_start:]
p.write_text(src)
print("  [OK] слайдер вставлен перед scale")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 4. TvPanel.tsx — CSS-переменная на корневом элементе
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 4. TvPanel.tsx ──"
TV="$TV" python3 <<'PY'
import os, pathlib, sys, re
p = pathlib.Path(os.environ["TV"]); src = p.read_text()

if '--tv-score-font-scale' in src:
    print("  [skip] already present")
    sys.exit(0)

# Найти корневой div с классом tv-theme-*
# `<div className={cn("tv-root ...", ...)}`  или  `<div className={`tv-root tv-theme-${...}`}`
m = re.search(
    r'(<div\s+className=\{[^}]*tv-theme[^}]*\}\s*)',
    src
)
if not m:
    # Альтернатива: <div className="tv-root tv-theme-..." или через шаблонную строку
    m = re.search(r'(<div[^>]*className=\{[^}]*tv-root[^}]*\}\s*)', src)
if not m:
    m = re.search(r'(<div[^>]*className=\{[^}]*tv-theme-\$[^}]*\}\s*)', src)

if not m:
    print("  [WARN] корневой tv-root/tv-theme-* div не найден — пробую эвристику")
    # Эвристика: искать `tv-root` в JSX
    m = re.search(r'(<div\b[^>]*\btv-root\b[^>]*)', src)

if not m:
    print("  [FAIL] не нашёл корневой div"); sys.exit(2)

# Проверить — есть ли уже style={{...}}
open_tag = m.group(1)
if 'style=' in open_tag:
    print("  [WARN] у корневого div уже есть style — вставлю переменную внутрь")
    # Попробуем дополнить style
    m2 = re.search(r'style=\{\{([^}]*)\}\}', open_tag)
    if m2:
        new_style = f'style={{{{ ...{{ {m2.group(1).strip()} }}, "--tv-score-font-scale": String((settings?.tvSettings as any)?.scoreFontScale ?? 100) / 100, }}}}'
        src = src.replace(open_tag, open_tag[:m2.start()] + new_style + open_tag[m2.end():], 1)
    else:
        print("  [FAIL] style без объекта"); sys.exit(3)
else:
    # Вставить style перед закрывающим >
    # Найти позицию закрывающего > (перед первым >)
    # m.group(1) — это часть открывающего тега до атрибутов. Вставляем style после className.
    close_m = re.search(r'>', src[m.end():])
    if not close_m:
        print("  [FAIL] закрывающий > не найден"); sys.exit(4)
    insert_at = m.end() + close_m.start()
    style_attr = ' style={{ "--tv-score-font-scale": String((settings?.tvSettings as any)?.scoreFontScale ?? 100) + "%" } as React.CSSProperties}'
    src = src[:insert_at] + style_attr + src[insert_at:]
    print("  [OK] style с --tv-score-font-scale добавлен")

p.write_text(src)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 5. tv-extra.css — применить переменную к таблице
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 5. tv-extra.css ──"
CSS="$CSS" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["CSS"]); src = p.read_text()

if '--tv-score-font-scale' in src:
    print("  [skip] already present")
    sys.exit(0)

css = '''
/* ══════ TV score font scale (scoreFontScale в tvSettings) ══════
   --tv-score-font-scale ставится на .tv-root (в % через style).
   Масштабирует шрифт ТОЛЬКО в таблице счёта. Не влияет на header/footer. */
.tv-score-table {
  font-size: calc(0.875rem * (var(--tv-score-font-scale, 100) / 100)) !important;
}
.tv-score-table th,
.tv-score-table td,
.tv-score-table th *,
.tv-score-table td * {
  font-size: inherit !important;
}
/* Внутренние элементы, которые не должны масштабироваться вместе с текстом */
.tv-score-table .tv-pin-deck,
.tv-score-table .tv-pin-deck * {
  font-size: initial !important;
}
'''
p.write_text(src + css)
print("  [OK] CSS-правило добавлено")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/tv-extra.css" "$CSS"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 6. Проверка + Build
# ═══════════════════════════════════════════════════════════
echo ""
echo "── Verification ──"
echo -n "  types.ts scoreFontScale:  "; grep -c 'scoreFontScale' "$TY" || true
echo -n "  settings.py scoreFontScale: "; grep -c 'scoreFontScale' "$SM" || true
echo -n "  AdminPanel slider:        "; grep -c 'scoreFontScale' "$AP" || true
echo -n "  TvPanel CSS-var:          "; grep -c 'tv-score-font-scale' "$TV" || true
echo -n "  CSS-правило:              "; grep -c 'tv-score-font-scale' "$CSS" || true

echo ""
echo "── BUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"; echo "[OK] build OK"; rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -40 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/types.ts" "$TY"
    cp "$BACKUP/server/modules/settings_manager.py" "$SM"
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
