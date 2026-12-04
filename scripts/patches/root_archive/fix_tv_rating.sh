#!/usr/bin/env bash
# fix_tv_rating.sh
# 1. Проверяет, настроен ли set_ws_broadcast для tv_bus.
# 2. Если нет — добавляет в main.py вызов после registry_mgr.
# 3. Добавляет 3 диагностических console.log в TvPanel:
#    - [TV-WS]   при получении WS-сообщения
#    - [TV-ORDER] в handleOrderRatingMsg
#    - [TV-OVERLAY] в OrderRatingOverlay render
# 4. Build + Deploy (с проверкой exit code).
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
[[ -f "$TVPANEL" ]] || { echo "❌ $TVPANEL"; exit 1; }
[[ -f "$MAIN" ]]    || { echo "❌ $MAIN"; exit 1; }

# ── 1. Диагностика ────────────────────────────────────────────────────
echo "═══ 1. Проверка: set_ws_broadcast для tv_bus ═══"
echo ""
echo "─── main.py (185-200) ───"
sed -n '185,200p' "$MAIN" | nl -ba -v 185 | sed 's/^/   /'
echo ""
echo "─── fastapi_app.py (355-370) ───"
sed -n '355,370p' server/api/fastapi_app.py | nl -ba -v 355 | sed 's/^/   /'
echo ""

if grep -qE 'from server\.modules\.tv_message_bus import set_ws_broadcast' "$MAIN"; then
    echo "✅ main.py уже содержит импорт set_ws_broadcast для tv_bus"
    WS_OK=1
elif grep -qE '_set_tvbus_ws\(|tv_message_bus\.set_ws_broadcast\(' server/api/fastapi_app.py 2>/dev/null; then
    echo "✅ fastapi_app.py вызывает set_ws_broadcast для tv_bus"
    WS_OK=1
else
    echo "❌ set_ws_broadcast для tv_bus НЕ настроен — WS broadcast не доставляет"
    WS_OK=0
fi
echo ""

# ── 2. Backup ─────────────────────────────────────────────────────────
TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/tv-rating-fix-$TS"
mkdir -p "$BK"
cp "$MAIN" "$BK/main.py.bak"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 Backup → $BK/"
echo ""

# ── 3. Патч WS broadcast ──────────────────────────────────────────────
if [[ "$WS_OK" == "0" ]]; then
    echo "🔧 Патч main.py: setup tv_bus → WS broadcast"
    python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("server/main.py")
src = p.read_text()

MARKER = "TV_BUS_WS_BROADCAST_V1"
if MARKER in src:
    print("   ℹ️  уже пропатчен")
    sys.exit(0)

# Ищем `registry_mgr.set_ws_broadcast(ws_hub.broadcast)` и вставляем блок после
pattern = re.compile(
    r'([ \t]+)if hasattr\(registry_mgr, [\'"]set_ws_broadcast[\'"]\):\n'
    r'([ \t]+registry_mgr\.set_ws_broadcast\(ws_hub\.broadcast\))',
    re.MULTILINE,
)
m = pattern.search(src)
if not m:
    print("   ❌ не нашёл `registry_mgr.set_ws_broadcast(ws_hub.broadcast)`")
    print("   Пришли: grep -n 'set_ws_broadcast\\|ws_hub' server/main.py")
    sys.exit(1)

indent = m.group(1)
orig_block = m.group(0)
new_block = (
    orig_block + "\n\n"
    f"{indent}# {MARKER}: tv_bus → WS broadcast (order_rating, emoji)\n"
    f"{indent}try:\n"
    f"{indent}    from server.modules.tv_message_bus import set_ws_broadcast as _set_tvb_ws\n"
    f"{indent}    _set_tvb_ws(ws_hub.broadcast)\n"
    f"{indent}    logger.info(\"tv_bus WS broadcast wired\")\n"
    f"{indent}except Exception as _e:\n"
    f"{indent}    logger.warning(f\"tv_bus WS broadcast setup failed: {{_e}}\")\n"
)
src = src.replace(orig_block, new_block, 1)
p.write_text(src)
print(f"   ✅ вставлен после registry_mgr.set_ws_broadcast")
PY
    if [[ $? -ne 0 ]]; then
        echo "❌ patch failed — откат"
        cp "$BK/main.py.bak" "$MAIN"
        exit 1
    fi
else
    echo "ℹ️  WS broadcast настроен — пропускаю патч"
fi
echo ""

# ── 4. Добавляем логи в TvPanel ───────────────────────────────────────
echo "🔧 Патч TvPanel.tsx: диагностические логи"
python3 <<'PY'
import pathlib, sys

p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()
orig = src

# 4a. Log в handleOrderRatingMsg
marker_a = (
    'const handleOrderRatingMsg = React.useCallback((m: any): boolean => {\n'
    '    if (!m || m.kind !== "order_rating") return false;'
)
repl_a = (
    'const handleOrderRatingMsg = React.useCallback((m: any): boolean => {\n'
    '    console.log("[TV-ORDER] fired", m?.kind, "lane=", m?.lane_id);\n'
    '    if (!m || m.kind !== "order_rating") return false;'
)
if marker_a in src:
    src = src.replace(marker_a, repl_a, 1)
    print("   ✅ handleOrderRatingMsg: добавлен log")
elif '[TV-ORDER]' in src:
    print("   ℹ️  handleOrderRatingMsg: log уже есть")

# 4b. Log в OrderRatingOverlay
marker_b = (
    'function OrderRatingOverlay({ data, onClose, themeId }: { data: any; onClose: () => void; themeId: string }) {\n'
    '    const rows = Array.isArray(data?.rows) ? data.rows : [];'
)
repl_b = (
    'function OrderRatingOverlay({ data, onClose, themeId }: { data: any; onClose: () => void; themeId: string }) {\n'
    '    console.log("[TV-OVERLAY] render themeId=", themeId, "rows=", data?.rows?.length);\n'
    '    const rows = Array.isArray(data?.rows) ? data.rows : [];'
)
if marker_b in src:
    src = src.replace(marker_b, repl_b, 1)
    print("   ✅ OrderRatingOverlay: добавлен log")
elif '[TV-OVERLAY]' in src:
    print("   ℹ️  OrderRatingOverlay: log уже есть")

# 4c. Log в WS handler — ищем `[TV] WS message`
marker_c = 'console.log("[TV] WS message:", d.type, d.data?.lane_id);'
repl_c = 'console.log("[TV-WS] message", d.type, d.data?.lane_id, d.data?.kind);'
if marker_c in src:
    src = src.replace(marker_c, repl_c, 1)
    print("   ✅ WS handler: log заменён на [TV-WS]")
elif '[TV-WS]' in src:
    print("   ℹ️  WS handler: log уже есть")

if src == orig:
    print("   (без изменений)")
    sys.exit(0)

p.write_text(src)
PY
echo ""

# ── 5. Python syntax check ────────────────────────────────────────────
echo "🔎 Python syntax:"
if ! python3 -m py_compile "$MAIN"; then
    echo "   ❌ syntax error — откат"
    cp "$BK/main.py.bak" "$MAIN"
    cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
    exit 1
fi
echo "   ✅ OK"
echo ""

# ── 6. Diff ───────────────────────────────────────────────────────────
echo "🔎 Diff:"
echo ""
echo "─── main.py ───"
diff -u "$BK/main.py.bak" "$MAIN" | sed 's/^/   /' || true
echo ""
echo "─── TvPanel.tsx (только логи) ───"
diff -u "$BK/TvPanel.tsx.bak" "$TVPANEL" | grep -E '^[+-].*(TV-|console\.log)' | sed 's/^/   /' || true
echo ""

# ── 7. Build ──────────────────────────────────────────────────────────
if [[ "$BUILD" == "1" ]]; then
    echo "🏗️  vite build..."
    if ! npx vite build; then
        echo "❌ build failed — откат"
        cp "$BK/main.py.bak" "$MAIN"
        cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
        exit 1
    fi
    echo "✅ Build OK"
    echo ""
fi

# ── 8. Deploy ─────────────────────────────────────────────────────────
if [[ "$DEPLOY" == "1" ]]; then
    echo "🚀 Deploy..."
    if ! PROD_HOST=192.168.2.62 ./scripts/deploy.sh; then
        echo "❌ deploy failed"
        exit 1
    fi
    echo "✅ Deployed"
    echo ""

    # 8a. Проверка что прод отдаёт новый бандл
    sleep 2
    PROD=$(curl -s http://192.168.2.62:3000/tv/1 | grep -oE '/assets/index-[A-Za-z0-9_-]+\.js' | head -1)
    if [[ -n "$PROD" ]]; then
        echo "   prod asset: $PROD"
        if curl -s "http://192.168.2.62:3000${PROD}" | grep -q 'TV-ORDER'; then
            echo "   ✅ маркер TV-ORDER в проде"
        else
            echo "   ⚠️  маркер не найден (может задержка или SW-cache)"
        fi
    fi
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ПРОВЕРКА (обязательно):
════════════════════════════════════════════════════════════════════
1. Перезапусти бэкенд после deploy:
     ssh bowling@192.168.2.62 'sudo systemctl restart bowsys'

2. Открой /tv/1 → F12 → Console (почисти)

3. Открой /admin → карточка дорожки → «Рейтинг на ТВ»

4. Смотри консоль TV. Возможные варианты:

   A) WS работает (после фикса):
      [TV-WS] message TV_MESSAGE 1 order_rating
      [TV-ORDER] fired order_rating lane= 1
      [TV-OVERLAY] render themeId= ocean rows= 2
      → Overlay должен появиться. Готово.

   B) WS сломан, polling работает:
      [TV-ORDER] fired order_rating lane= 1   (без TV-WS выше)
      [TV-OVERLAY] render themeId= ocean rows= 2
      → Overlay появится через ~800ms. Приемлемо.

   C) [TV-ORDER] есть, [TV-OVERLAY] нет:
      → state не обновляется (React StrictMode, redux, что-то)
      → пришли мне console.log

   D) [TV-OVERLAY] render есть, но overlay НЕ на экране:
      → CSS-проблема (z-index, portal, transform)
      → F12 → Elements → найди .tv-order-rating-overlay
      → Style → проверь position, z-index, display, opacity
      → пришли

   E) Ничего из TV-* не появляется:
      → WS и polling оба мертвы. Пришли:
        ssh bowling@192.168.2.62 'journalctl -u bowsys -n 50 | grep -i "tvbus\\|tv_bus"'
        И весь console TV

════════════════════════════════════════════════════════════════════
ПОСЛЕ ОТЛАДКИ — убрать логи:
════════════════════════════════════════════════════════════════════
   grep -n 'TV-ORDER\|TV-OVERLAY\|TV-WS' src/modules/TvPanel/TvPanel.tsx
   # или скажи — сделаю cleanup-скрипт
