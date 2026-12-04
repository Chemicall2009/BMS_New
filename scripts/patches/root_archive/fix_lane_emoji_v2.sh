#!/usr/bin/env bash
# fix_lane_emoji_v2.sh
#   Определяет РЕАЛЬНЫЙ POST-путь для TV-сообщений через /openapi.json
#   (fallback: пробует оба пути curl-ом) и патчит LaneEmojiButton.tsx.
#
#   Не трогает уже применённые исправления (r.ok, abort, banner).
#
#   Идемпотентен. Бэкап в _patch_backups/lane-emoji-v2-<ts>/
set -euo pipefail

ROOT=/home/rog/BoWSys
FILE=src/modules/Admin/LaneEmojiButton.tsx
HOST=${HOST:-192.168.2.62}
BASE="http://$HOST:3000"
DEPLOY=0
BUILD=1
for a in "$@"; do
  case "$a" in
    --deploy)    DEPLOY=1 ;;
    --no-deploy) DEPLOY=0 ;;
    --no-build)  BUILD=0 ;;
    --build)     BUILD=1 ;;
    -h|--help)   sed -n '2,10p' "$0"; exit 0 ;;
    *) echo "Unknown arg: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[[ -f "$FILE" ]] || { echo "❌ $FILE not found" >&2; exit 1; }

# ── 1. Спросить openapi.json — какие POST-пути есть для TV-сообщений ──
echo "🔎 OpenAPI — POST-пути с 'message' в /api/system/tv:"
POST_PATH=""

if curl -sf "$BASE/openapi.json" -o /tmp/_openapi.json 2>/dev/null; then
    POST_PATH=$(python3 - <<'PY'
import json
try:
    d = json.load(open("/tmp/_openapi.json"))
except Exception:
    print("")
    raise SystemExit
cands = []
for path, methods in d.get("paths", {}).items():
    if "tv" in path and "message" in path and "post" in methods:
        cands.append(path)
# предпочтение: короче путь / без {lane} в URL
cands.sort(key=lambda p: (("{" in p), len(p)))
print(cands[0] if cands else "")
PY
)
else
    echo "   (openapi.json недоступен — перейду к curl-проверке)"
fi

# ── 2. Если openapi не дал — проверить оба кандидата curl-ом ───────────
if [[ -z "$POST_PATH" ]]; then
    echo ""
    echo "🔎 curl-проверка кандидатов:"
    for cand in "/api/system/tv/message" "/api/system/tv/messages"; do
        code=$(curl -s -o /tmp/_resp.json -w "%{http_code}" \
            -X POST "$BASE$cand" \
            -H 'Content-Type: application/json' \
            -d '{"lane_id":1,"kind":"emoji","content":"🎳","duration_ms":1000,"style":"celebration"}')
        echo "   POST $cand → HTTP $code"
        if [[ "$code" =~ ^2 ]]; then
            POST_PATH="$cand"
            break
        fi
    done
fi

if [[ -z "$POST_PATH" ]]; then
    echo ""
    echo "❌ Не удалось найти рабочий POST-путь."
    echo "   Проверь вручную:"
    echo "     curl -s $BASE/openapi.json | python3 -m json.tool | grep -i message"
    echo "     grep -n 'tv/message\\|tv_bus.send\\|@router.post' server/api/system_api.py"
    exit 1
fi

echo ""
echo "✅ POST-путь: $POST_PATH"

# ── 3. Патч 1a: подставить найденный путь в fetch ─────────────────────
TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/lane-emoji-v2-$TS"
mkdir -p "$BK"
cp "$FILE" "$BK/LaneEmojiButton.tsx.bak"
echo "📦 Backup → $BK/LaneEmojiButton.tsx.bak"

python3 - "$POST_PATH" <<'PY'
import pathlib, sys, re
path = sys.argv[1]
p = pathlib.Path("src/modules/Admin/LaneEmojiButton.tsx")
src = p.read_text()

# Все fetch(".../tv/message(s)") → единый путь
new_src, n = re.subn(
    r'fetch\(\s*"/api/system/tv/messages?"',
    f'fetch("{path}"',
    src,
)
if n == 0:
    print("❌ не нашёл fetch('/api/system/tv/message…')")
    sys.exit(1)
if new_src == src:
    print(f"ℹ️  уже стоит {path}")
    sys.exit(0)
p.write_text(new_src)
print(f"✅ 1a: fetch → {path} ({n} место)")
PY

# ── 4. Diff ──────────────────────────────────────────────────────────
echo ""
echo "🔎 Diff:"
diff -u "$BK/LaneEmojiButton.tsx.bak" "$FILE" | sed 's/^/   /' || true

# ── 5. Verify с реальным curl ────────────────────────────────────────
echo ""
echo "🔎 Проверка POST $POST_PATH на $HOST:"
RESP=$(curl -s -o /tmp/_verify.json -w "%{http_code}" \
    -X POST "$BASE$POST_PATH" \
    -H 'Content-Type: application/json' \
    -d '{"lane_id":1,"kind":"emoji","content":"🎳","duration_ms":1000,"style":"celebration"}')
echo "   HTTP $RESP"
head -c 400 /tmp/_verify.json | sed 's/^/   /'
echo ""
if [[ ! "$RESP" =~ ^2 ]]; then
    echo "   ⚠️  Не 2xx — фронт может не работать. Смотри ответ выше."
fi

# ── 6. Build / Deploy ────────────────────────────────────────────────
if [[ "$BUILD" == "1" ]]; then
    echo ""
    echo "🏗️  vite build ..."
    npx vite build
    echo "✅ Build OK"
fi

if [[ "$DEPLOY" == "1" ]]; then
    echo ""
    echo "🚀 Deploy → $HOST ..."
    PROD_HOST="$HOST" ./scripts/deploy.sh
    echo "✅ Deployed"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ПРОВЕРКА (браузер):
════════════════════════════════════════════════════════════════════
1. На TV /tv/1 — только что мигнул 🎳 от verify-curl выше?
     да  → backend ок, идём дальше
     нет → backend не отправляет на WS, проверь TvPanel WS-handler
2. /admin → карточка → «Реакции» → эмодзи
3. F12 → Network → POST /api/system/tv/... → должен быть 200
4. Должен появиться зелёный баннер ✓ и мигнуть на TV
════════════════════════════════════════════════════════════════════
EOF
