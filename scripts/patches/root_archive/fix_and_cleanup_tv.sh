#!/usr/bin/env bash
# fix_and_cleanup_tv.sh
#   1. Патч main.py: wire tv_bus → ws_hub.broadcast (было пропущено)
#   2. Удаление TV-ORDER debug-лога из TvPanel.tsx
#   3. Python syntax check + build + deploy с проверкой exit code
set -uo pipefail

ROOT=/home/rog/BoWSys
TVPANEL=src/modules/TvPanel/TvPanel.tsx
MAIN=server/main.py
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
[[ -f "$MAIN" ]]    || { echo "❌ $MAIN not found"; exit 1; }
[[ -f "$TVPANEL" ]] || { echo "❌ $TVPANEL not found"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/fix-tv-$TS"
mkdir -p "$BK"
cp "$MAIN" "$BK/main.py.bak"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 Backup → $BK/"

# ── 1. Патч main.py ────────────────────────────────────────────────────
echo ""
echo "═══ 1. Патч main.py ═══"
python3 - <<'PY'
import pathlib, sys

p = pathlib.Path("server/main.py")
src = p.read_text()

MARKER = "TV_BUS_WS_WIRED_V1"
if MARKER in src:
    print("   ℹ️  уже пропатчен (маркер есть)")
    sys.exit(0)

needle = "    # New Engines\n"
if needle not in src:
    print("   ❌ маркер `# New Engines` не найден")
    print("   Пришли: grep -n 'New Engines\\|ws_hub' server/main.py")
    sys.exit(1)

insert = (
    "    # TV bus → WS broadcast (order_rating, emoji, stickers)\n"
    "    # TV_BUS_WS_WIRED_V1\n"
    "    try:\n"
    "        from server.modules.tv_message_bus import set_ws_broadcast as _set_tvb_ws\n"
    "        _set_tvb_ws(ws_hub.broadcast)\n"
    "        logger.info('[BOOT] tv_bus wired to ws_hub.broadcast')\n"
    "    except Exception as _e:\n"
    "        logger.warning('[BOOT] tv_bus WS wire failed: %s', _e)\n"
    "\n"
)
src = src.replace(needle, insert + needle, 1)
p.write_text(src)
print("   ✅ вставлен блок tv_bus → ws_hub.broadcast перед `# New Engines`")
PY

echo ""
echo "─── Diff main.py ───"
diff -u "$BK/main.py.bak" "$MAIN" | sed 's/^/   /' || true

# ── 2. Удалить лог TV-ORDER ────────────────────────────────────────────
echo ""
echo "═══ 2. Cleanup TvPanel.tsx ═══"
BEFORE=$(grep -c '\[TV-ORDER\]\|\[TV-OVERLAY\]\|\[TV-WS\]' "$TVPANEL" || true)
echo "   логов до: $BEFORE"

sed -i '/console\.log("\[TV-ORDER\]/d'   "$TVPANEL"
sed -i '/console\.log("\[TV-OVERLAY\]/d' "$TVPANEL"
sed -i '/console\.log("\[TV-WS\]/d'      "$TVPANEL"

AFTER=$(grep -c '\[TV-ORDER\]\|\[TV-OVERLAY\]\|\[TV-WS\]' "$TVPANEL" || true)
echo "   логов после: $AFTER"

# ── 3. Python syntax check ─────────────────────────────────────────────
echo ""
echo "═══ 3. Python syntax ═══"
if ! python3 -m py_compile "$MAIN"; then
    echo "   ❌ syntax error — откат"
    cp "$BK/main.py.bak" "$MAIN"
    cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
    exit 1
fi
echo "   ✅ OK"

# ── 4. Build ───────────────────────────────────────────────────────────
if [[ "$BUILD" == "1" ]]; then
    echo ""
    echo "═══ 4. vite build ═══"
    if ! npx vite build; then
        echo "   ❌ build failed — откат"
        cp "$BK/main.py.bak" "$MAIN"
        cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
        exit 1
    fi
    echo "   ✅ Build OK"
fi

# ── 5. Deploy ──────────────────────────────────────────────────────────
if [[ "$DEPLOY" == "1" ]]; then
    if [[ "$BUILD" != "1" ]]; then
        echo "⚠️  --deploy без --build — отказ"
        exit 1
    fi
    echo ""
    echo "═══ 5. Deploy ═══"
    if ! PROD_HOST=192.168.2.62 ./scripts/deploy.sh; then
        echo "   ❌ deploy failed"
        exit 1
    fi
    echo "   ✅ Deployed"

    # 5a. Проверка: prod бандл не содержит TV-ORDER
    echo ""
    echo "═══ 6. Проверка прода ═══"
    sleep 2
    PROD=$(curl -s http://192.168.2.62:3000/tv/1 | grep -oE '/assets/index-[A-Za-z0-9_-]+\.js' | head -1)
    if [[ -z "$PROD" ]]; then
        echo "   ⚠️  не получил asset с прода"
    else
        echo "   prod asset: $PROD"
        if curl -s "http://192.168.2.62:3000${PROD}" | grep -q 'TV-ORDER'; then
            echo "   ⚠️  TV-ORDER ещё в бандле (race/SW)"
        else
            echo "   ✅ TV-ORDER отсутствует в проде"
        fi
    fi

    # 5b. Проверка: main.py на проде содержит TV_BUS_WS_WIRED_V1
    echo ""
    echo "═══ 7. Проверка main.py на проде ═══"
    ssh bowling@192.168.2.62 'grep -q "TV_BUS_WS_WIRED_V1" /home/bowling/BoWSys/server/main.py && echo "   ✅ патч на проде" || echo "   ❌ патч НЕ на проде"' 2>&1
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ПОСЛЕ DEPLOY — перезапусти бэкенд на проде:
════════════════════════════════════════════════════════════════════
   ssh bowling@192.168.2.62 'sudo systemctl restart bowsys'
   ssh bowling@192.168.2.62 'journalctl -u bowsys -n 20 | grep "tv_bus wired"'
   # должно быть: [BOOT] tv_bus wired to ws_hub.broadcast

════════════════════════════════════════════════════════════════════
ПРОВЕРКА В БРАУЗЕРЕ:
════════════════════════════════════════════════════════════════════
1. /tv/1 → F12 → Network → WS → /ws → Messages (почисти)
2. /admin → карточка → «Рейтинг на ТВ»
3. В WS-логе должно появиться:
     {"type":"TV_MESSAGE","data":{"kind":"order_rating", ...}}
4. На TV — overlay с рейтингом, мгновенно (<300ms = WS работает)

Если overlay НЕ появляется, но WS-сообщение ЕСТЬ:
   пришли скрин консоли TV / Elements → .tv-order-rating-overlay
   (это уже не WS, а рендер — буду чинить CSS/state)

Если WS-сообщения НЕТ, но polling видит:
   проверь бэкенд: ssh ... 'journalctl -u bowsys -n 20 | grep "tv_bus wired"'
EOF
