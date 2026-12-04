#!/usr/bin/env bash
set -uo pipefail
ROOT=/home/rog/BoWSys
HOST=${HOST:-192.168.2.62}
cd "$ROOT"

echo "═══ 1. Локальный dist ═══"
LOCAL=$(ls -t dist/assets/index-*.js 2>/dev/null | head -1)
echo "local asset: ${LOCAL:-NONE}"
[[ -n "$LOCAL" ]] && {
    ls -la "$LOCAL"
    echo -n "  size-8: ";   grep -c 'size-8 rounded-full' "$LOCAL" || true
    echo -n "  absolute: "; grep -c 'absolute top-3 right-3 z-30' "$LOCAL" || true
}

echo ""
echo "═══ 2. Локальный index.html ═══"
grep -oE '/assets/index-[A-Za-z0-9_-]+\.js' dist/index.html

echo ""
echo "═══ 3. Прод: какой asset в index.html ═══"
PROD=$(curl -s "http://$HOST:3000/tv/1" | grep -oE '/assets/index-[A-Za-z0-9_-]+\.js' | head -1)
echo "prod asset: ${PROD:-NONE}"

echo ""
echo "═══ 4. Прод: размер и тип (raw) ═══"
[[ -n "$PROD" ]] && {
    curl -s "http://$HOST:3000${PROD}" -o /tmp/_p_raw.js
    ls -la /tmp/_p_raw.js
    file /tmp/_p_raw.js
}

echo ""
echo "═══ 5. Прод: size-8 в raw (может быть gzip → ложно) ═══"
[[ -f /tmp/_p_raw.js ]] && (grep -c 'size-8 rounded-full' /tmp/_p_raw.js || echo 0)

echo ""
echo "═══ 6. Прод: с --compressed ═══"
[[ -n "$PROD" ]] && {
    curl -s --compressed "http://$HOST:3000${PROD}" -o /tmp/_p_dec.js
    ls -la /tmp/_p_dec.js
    echo -n "  size-8: ";   grep -c 'size-8 rounded-full' /tmp/_p_dec.js || true
    echo -n "  absolute: "; grep -c 'absolute top-3 right-3 z-30' /tmp/_p_dec.js || true
}

echo ""
echo "═══ 7. Прод: HEAD-ответ (Content-Type, Encoding) ═══"
[[ -n "$PROD" ]] && curl -sI "http://$HOST:3000${PROD}" | head -15

echo ""
echo "═══ 8. SSH: что реально в прод dist ═══"
ssh bowling@$HOST 'ls -la /home/bowling/BoWSys/dist/assets/*.js 2>/dev/null | tail -3' || \
    echo "  (ssh недоступен — пропускаю)"

echo ""
echo "═══ 9. SSH: grep size-8 в прод assets ═══"
ssh bowling@$HOST 'for f in /home/bowling/BoWSys/dist/assets/*.js; do echo -n "$(basename $f): "; if grep -q "size-8 rounded-full" "$f"; then echo OK; else echo NO; fi; done' 2>/dev/null || true

echo ""
echo "═══ 10. deploy.sh (первые 80 строк) ═══"
head -80 scripts/deploy.sh | sed 's/^/   /'
