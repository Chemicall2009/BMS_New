#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log() { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"

echo "═══════════ Проверка тем в TvPanel.tsx ═══════════"
ALL=1
for t in fixies military kolobok avatar; do
    if grep -qE "\"?${t}\"?\s*:" "$TV"; then
        echo "  ✅ $t"
    else
        echo "  ❌ $t"
        ALL=0
    fi
done

if [ "$ALL" -eq 0 ]; then
    echo ""
    fail "Не все темы в файле. Нужна повторная вставка блока."
fi

echo ""
echo "═══════════ Порядок в файле ═══════════"
FIXIES_LINE=$(grep -nE "\"?fixies\"?\s*:" "$TV" | head -1 | cut -d: -f1)
TVPANEL_LINE=$(grep -n 'export const TvPanel' "$TV" | head -1 | cut -d: -f1)
echo "  fixies:              line ${FIXIES_LINE:-?}"
echo "  export const TvPanel: line ${TVPANEL_LINE:-?}"
if [ -n "$FIXIES_LINE" ] && [ -n "$TVPANEL_LINE" ] && [ "$FIXIES_LINE" -lt "$TVPANEL_LINE" ]; then
    echo "  ✅ Порядок правильный (fixies до TvPanel)"
else
    echo "  ⚠️ Порядок может быть неправильным"
fi

log "Building..."
BUILD_OUT=$(npx vite build 2>&1)
if [ $? -ne 0 ]; then
    echo "$BUILD_OUT" | grep -A 8 'ERROR' | head -30
    fail "Build failed"
fi
echo "$BUILD_OUT" | tail -3
log "[OK] build success"

log "Bumping SW..."
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'  [OK] {m.group(0)} -> {new}')
"

log "DONE. На ПК и ТВ: Unregister SW → Clear site data → Ctrl+Shift+R"
log "Открой /tv/1 и смени тему в админке на 'fixies'."
