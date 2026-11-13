#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

CSS="src/tv-extra.css"
TV="src/modules/TvPanel/TvPanel.tsx"
[[ -f "$CSS" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/banners-v3-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/src"
cp "$CSS" "$BACKUP/src/"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
echo "Backup → $BACKUP"

CSS="$CSS" python3 <<'PY'
import os, pathlib, re
p = pathlib.Path(os.environ["CSS"]); src = p.read_text()

# Удалить старый OVERRIDE (leather/circuit/paper)
marker = '/* ══════ OVERRIDE: Leather/Circuit/Paper'
idx = src.find(marker)
if idx >= 0:
    # Найти конец блока — до конца правила `}\n` после него
    end_m = re.search(r'\}\s*\n(?=\S|\Z)', src[idx:])
    if end_m:
        end = idx + end_m.end()
        src = src[:idx] + src[end:]
        print("  removed old leather/circuit/paper override")
    else:
        print("  WARN: cannot find end of old override")
else:
    print("  no old override to remove")

# Новый override: absolute + inset + flex-центрирование (не зависит от transform родителя)
new_override = '''
/* ══════ OVERRIDE v2: Leather/Circuit/Paper — баннер overlay, не ломает таблицу ══════
   position: absolute + inset: 0 + flex — надёжно работает даже когда родитель имеет transform: scale()
   (для fixed-transform бага: transform на родителе делает fixed=absolute). */
.tv-theme-leather > .tv-banner,
.tv-theme-leather > [class*="-banner"],
.tv-theme-leather .tv-root > .tv-banner-STRIKE,
.tv-theme-circuit > .tv-banner,
.tv-theme-circuit > [class*="-banner"],
.tv-theme-circuit .tv-root > .tv-banner-STRIKE,
.tv-theme-paper > .tv-banner,
.tv-theme-paper > [class*="-banner"],
.tv-theme-paper .tv-root > .tv-banner-STRIKE {
  position: absolute !important;
  inset: 0 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  z-index: 200 !important;
  pointer-events: none !important;
  margin: 0 !important;
}

/* Сам баннер (внутренний элемент с фоном) — не растягивать */
.tv-theme-leather .tv-banner-STRIKE > *,
.tv-theme-leather .tv-banner-TURKEY > *,
.tv-theme-leather .tv-banner-SPARE > *,
.tv-theme-leather .tv-banner-FOUL > *,
.tv-theme-leather .tv-banner-GUTTER > *,
.tv-theme-leather .tv-banner-MISS > *,
.tv-theme-leather .tv-banner-SPLIT > *,
.tv-theme-circuit .tv-banner-STRIKE > *,
.tv-theme-circuit .tv-banner-TURKEY > *,
.tv-theme-circuit .tv-banner-SPARE > *,
.tv-theme-circuit .tv-banner-FOUL > *,
.tv-theme-circuit .tv-banner-GUTTER > *,
.tv-theme-circuit .tv-banner-MISS > *,
.tv-theme-circuit .tv-banner-SPLIT > *,
.tv-theme-paper .tv-banner-STRIKE > *,
.tv-theme-paper .tv-banner-TURKEY > *,
.tv-theme-paper .tv-banner-SPARE > *,
.tv-theme-paper .tv-banner-FOUL > *,
.tv-theme-paper .tv-banner-GUTTER > *,
.tv-theme-paper .tv-banner-MISS > *,
.tv-theme-paper .tv-banner-SPLIT > * {
  max-width: 80vw !important;
}
'''

src += new_override
p.write_text(src)
print("  added new OVERRIDE (absolute + inset + flex)")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/tv-extra.css" "$CSS"; exit 1; }

# Проверка
echo ""
echo "── Проверка ──"
grep -c 'OVERRIDE v2: Leather/Circuit/Paper' "$CSS" || true

# Build
echo ""
echo "── Build ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"; echo "[OK] build OK"; rm -f "$BUILD_LOG"
else
    echo "[FAIL] build:"; tail -30 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/tv-extra.css" "$CSS"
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
