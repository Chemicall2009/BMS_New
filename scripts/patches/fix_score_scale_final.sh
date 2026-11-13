#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
CSS="src/tv-extra.css"
[[ -f "$TV" ]] && [[ -f "$CSS" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/score-scale-final-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/src"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
cp "$CSS" "$BACKUP/src/"
echo "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════
# 1. TvPanel.tsx — добавить CSS-переменную в style (string replace)
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 1. TvPanel.tsx ──"

TV="$TV" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()

if '--tv-score-font-scale' in src:
    print("  [skip] already present")
    sys.exit(0)

# Точная замена (multi-line string)
old_block = """      style={{
        transform: `scale(${tvScale / 100})`,
        transformOrigin: 'top center',
      }}"""

new_block = """      style={{
        transform: `scale(${tvScale / 100})`,
        transformOrigin: 'top center',
        "--tv-score-font-scale": String(settings?.tvSettings?.scoreFontScale ?? 100),
      } as React.CSSProperties}"""

if old_block not in src:
    print("  [FAIL] точный блок style не найден")
    # Показать похожие строки для диагностики
    print("  ── поиск 'transformOrigin:' ──")
    for i, line in enumerate(src.split('\n'), 1):
        if 'transformOrigin' in line or ('transform:' in line and 'tvScale' in line):
            print(f"  {i}: {line}")
    sys.exit(2)

src = src.replace(old_block, new_block, 1)
p.write_text(src)
print("  [OK] --tv-score-font-scale добавлен в style")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 2. tv-extra.css — правило для таблицы
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 2. tv-extra.css ──"

CSS="$CSS" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["CSS"]); src = p.read_text()

if '--tv-score-font-scale' in src:
    print("  [skip] already present")
    sys.exit(0)

css = (
    '\n'
    '/* ══════ TV score font scale (scoreFontScale в tvSettings) ══════\n'
    '   --tv-score-font-scale = 50..150 (число в %), ставится в style .tv-root.\n'
    '   Масштабирует ТОЛЬКО таблицу счёта. Не влияет на header/footer/pin-deck. */\n'
    '.tv-score-table {\n'
    '  font-size: calc(0.875rem * (var(--tv-score-font-scale, 100) / 100)) !important;\n'
    '}\n'
    '.tv-score-table thead th,\n'
    '.tv-score-table tbody td {\n'
    '  font-size: inherit !important;\n'
    '}\n'
    '/* pin-deck (внутри таблицы, если есть) не масштабируем */\n'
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
# 3. Проверка
# ═══════════════════════════════════════════════════════════
echo ""
echo "── Verification ──"
echo -n "  types.ts scoreFontScale:    "; grep -c 'scoreFontScale' src/types.ts || true
echo -n "  settings.py scoreFontScale: "; grep -c 'scoreFontScale' server/modules/settings_manager.py || true
echo -n "  AdminPanel slider:          "; grep -c 'scoreFontScale' src/modules/Admin/AdminPanel.tsx || true
echo -n "  TvPanel CSS-var:            "; grep -c 'tv-score-font-scale' "$TV" || true
echo -n "  CSS-правило:                "; grep -c 'tv-score-font-scale' "$CSS" || true

echo ""
echo "── Показать вставленный блок (TvPanel) ──"
LINE=$(grep -n 'tv-score-font-scale' "$TV" | head -1 | cut -d: -f1)
if [[ -n "$LINE" ]]; then
  START=$((LINE - 4))
  END=$((LINE + 2))
  sed -n "${START},${END}p" "$TV"
fi

# ═══════════════════════════════════════════════════════════
# 4. Build
# ═══════════════════════════════════════════════════════════
echo ""
echo "── BUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"; echo "[OK] build OK"; rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -40 "$BUILD_LOG"; rm -f "$BUILD_LOG"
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
fi

echo ""
echo "════════ ГОТОВО ════════"
echo "UI: /admin → Настройки ТВ-панелей → слайдер «Размер шрифта таблицы счёта»"
