#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"

echo "═══════════ 1. Сохраняем текущий сломанный файл ═══════════"
TS=$(date +%Y%m%d-%H%M%S); BACKUP="$ROOT/_patch_backups/restore-final-$TS"
mkdir -p "$BACKUP/$(dirname "$TV")"
cp -v "$TV" "$BACKUP/$TV"
log "Backup broken file → $BACKUP"

echo ""
echo "═══════════ 2. Показываем git log ═══════════"
git log --oneline -- "$TV" | head -5

echo ""
echo "═══════════ 3. Восстанавливаем из git HEAD ═══════════"
if git checkout -- "$TV"; then
    log "[OK] restored from git HEAD"
else
    fail "git checkout failed"
fi

echo ""
echo "═══════════ 4. Проверяем, что в файле есть нужные фичи ═══════════"
for tag in "export const TvPanel" "IDLE_CONFIGS" "IdlePinSvg" "THEME_BANNER_STYLE" "THEME_EMOJI" "ОХУЕТЬ, ВСЁ В ДРЕБЕЗГИ"; do
    echo -n "  '$tag':  "; grep -c "$tag" "$TV" 2>/dev/null || echo 0
done
echo -n "  createPortal:  "; grep -c 'createPortal' "$TV" 2>/dev/null || echo 0
echo -n "  order_rating guard:  "; grep -c 'if (m.kind === "order_rating") return;' "$TV" 2>/dev/null || echo 0

echo ""
echo "═══════════ 5. Чистый build ═══════════"
rm -rf dist node_modules/.vite
if npx vite build; then
    log "[OK] build complete → dist/"
    echo ""
    log "Файлы сборки:"
    ls -la dist/assets/*.js dist/assets/*.css | tail -3
else
    fail "build failed — git HEAD тоже сломан, нужен более старый коммит/бэкап"
fi

echo ""
echo "═══════════ ГОТОВО ═══════════"
log "Теперь:"
log "1. На TV и админке:"
log "   DevTools (F12) → Application → Service Workers → Unregister"
log "   DevTools → Application → Storage → Clear site data"
log "   Ctrl+Shift+R"
log ""
log "2. Открой /tv/1 — что из фич видно:"
log "   - уникальные заставки по темам?"
log "   - объёмные SVG-кегли?"
log "   - 18+ фразы ядерные?"
log "   - эмодзи-дождь на баннерах?"
log ""
log "3. Пришли, чего не хватает — накачу точечно ОДНОЙ строкой на каждую фичу"
log "   (без рискованных regex/brace-wrapping)."
