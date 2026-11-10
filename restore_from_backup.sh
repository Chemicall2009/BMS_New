#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"

echo "═══════════ 1. Ищем в бэкапах TvPanel.tsx с IDLE_CONFIGS ═══════════"
# Ищем по всем бэкапам, сортируем по времени (новые сверху)
RESTORE=""
while IFS= read -r f; do
    if grep -q 'IDLE_CONFIGS' "$f" && grep -q 'export const TvPanel' "$f"; then
        RESTORE="$f"
        break
    fi
done < <(find _patch_backups -name "TvPanel.tsx" -type f -printf '%T@ %p\n' 2>/dev/null | sort -nr | cut -d' ' -f2-)

if [ -z "$RESTORE" ]; then
    fail "Не нашли ни одного бэкапа с IDLE_CONFIGS. Придётся восстанавливать руками."
fi

echo "  Найден: $RESTORE"
echo "  Дата:   $(stat -c %y "$RESTORE")"

echo ""
echo "═══════════ 2. Бэкапим текущий и восстанавливаем ═══════════"
TS=$(date +%Y%m%d-%H%M%S)
BACKUP="_patch_backups/before-restore-$TS"
mkdir -p "$BACKUP"
cp "$TV" "$BACKUP/TvPanel.tsx"
log "Текущий сохранён → $BACKUP"

cp "$RESTORE" "$TV"
log "[OK] Восстановлен из $RESTORE"

echo ""
echo "═══════════ 3. Диагностика восстановленного файла ═══════════"
for tag in "export const TvPanel" "IDLE_CONFIGS" "IdlePinSvg" "THEME_BANNER_STYLE" "THEME_EMOJI" "createPortal"; do
    echo -n "  '$tag':  "; grep -c "$tag" "$TV" 2>/dev/null || echo 0
done

echo ""
echo "═══════════ 4. Чистая сборка ═══════════"
rm -rf dist node_modules/.vite
if npx vite build; then
    log "[OK] build success → dist/"
    echo ""
    log "Новые файлы сборки:"
    ls -la dist/assets/*.js | tail -1
else
    fail "Сборка упала — откатываемся"
fi

echo ""
echo "═══════════ 5. Bump SW ═══════════"
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'  [OK] {m.group(0)} -> {new}')
"

echo ""
echo "═══════════ ГОТОВО ═══════════"
log "Теперь на TV и админке:"
log "  1. DevTools (F12) → Application → Service Workers → Unregister"
log "  2. DevTools → Application → Storage → Clear site data"
log "  3. Ctrl+Shift+R (hard reload)"
log ""
log "Проверь /tv/1: уникальные заставки по темам должны быть."
