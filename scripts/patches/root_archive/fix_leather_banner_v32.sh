#!/usr/bin/env bash
# fix_leather_banner_v32.sh
#   Удаляет ошибочный блок BANNER_OVERLAY_FIX_V31 (contain ломал layout)
#   и добавляет безопасный v3.2: fixed + z-index, БЕЗ contain.
set -uo pipefail

ROOT=/home/rog/BoWSys
CSS=src/tv-extra.css
HOST=192.168.2.61
DEPLOY=0
BUILD=1
for a in "$@"; do
  case "$a" in
    --deploy)    DEPLOY=1 ;;
    --no-deploy) DEPLOY=0 ;;
    --no-build)  BUILD=0 ;;
    --build)     BUILD=1 ;;
    -h|--help)   sed -n '2,8p' "$0"; exit 0 ;;
    *) echo "Unknown: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[ -f "$CSS" ] || { echo "❌ $CSS not found"; exit 1; }

# ── 1. Backup ─────────────────────────────────────────────────────────
TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/leather-banner-v32-$TS"
mkdir -p "$BK"
cp "$CSS" "$BK/tv-extra.css.bak"
echo "📦 Backup → $BK/"

# ── 2. Удалить старый блок BANNER_OVERLAY_FIX_V31 ─────────────────────
echo ""
echo "═══ 1. Удаление старого блока v3.1 ═══"
python3 <<'PY'
import pathlib, sys

p = pathlib.Path("src/tv-extra.css")
src = p.read_text()
marker = "LEATHER BANNER OVERLAY FIX v3.1"
pos = src.find(marker)
if pos < 0:
    print("  ℹ️  старый блок v3.1 не найден (уже удалён?)")
    sys.exit(0)

# Находим начало комментария перед маркером
start = src.rfind("/*", 0, pos)
if start < 0:
    start = pos
# Удаляем до конца файла (т.к. блок был последним)
new_src = src[:start].rstrip()
p.write_text(new_src + "\n")
print(f"  ✅ удалено, файл теперь: {len(new_src.splitlines())} строк")
PY

# ── 3. Append safe v3.2 ───────────────────────────────────────────────
echo ""
echo "═══ 2. Append безопасного v3.2 ═══"

cat >> "$CSS" <<'CSS_EOF'

/* ═══════════════════════════════════════════════════════════════════
   LEATHER BANNER OVERLAY FIX v3.2 — BANNER_OVERLAY_FIX_V32
   Safe version: only fixed positioning + z-index, NO contain.
   contain: layout на .tv-root ломал flex-layout и скрывал таблицу.
   ═══════════════════════════════════════════════════════════════════ */

.tv-theme-leather .tv-banner-STRIKE,
.tv-theme-leather .tv-banner-SPARE,
.tv-theme-leather .tv-banner-TURKEY,
.tv-theme-leather .tv-banner-DOUBLE,
.tv-theme-leather .tv-banner-QUAD,
.tv-theme-leather .tv-banner-FIVE_PLUS,
.tv-theme-leather .tv-banner-PERFECT_GAME,
.tv-theme-leather .tv-banner-GUTTER,
.tv-theme-leather .tv-banner-FOUL,
.tv-theme-leather .tv-banner-MISS,
.tv-theme-leather .tv-banner-SPLIT,
.tv-theme-leather .tv-banner-SPLIT_PICKUP {
  position: fixed !important;
  top: 50% !important;
  left: 50% !important;
  right: auto !important;
  bottom: auto !important;
  margin: 0 !important;
  transform: translate(-50%, -50%) !important;
  z-index: 200 !important;
  max-width: 80vw !important;
  max-height: 60vh !important;
  pointer-events: none !important;
  /* contain удалён — он ломал layout */
}

/* Изоляция stacking context только на корне — безопасно */
.tv-root.tv-theme-leather {
  isolation: isolate !important;
}
CSS_EOF

echo "  ✅ добавлено, файл теперь: $(wc -l < "$CSS") строк"
echo ""

# ── 4. Validate ───────────────────────────────────────────────────────
echo "═══ 3. Валидация CSS ═══"
python3 <<'PY'
import pathlib, sys
css = pathlib.Path("src/tv-extra.css").read_text()
depth = 0; in_str = False; s_char = ''
i, n = 0, len(css)
while i < n:
    c = css[i]
    if in_str:
        if c == s_char and (i == 0 or css[i-1] != '\\'): in_str = False
        i += 1
    elif c in ('"', "'"): in_str = True; s_char = c; i += 1
    elif i+1 < n and css[i:i+2] == '/*':
        end = css.find('*/', i+2)
        if end < 0: print("  ❌ незакрытый комментарий"); sys.exit(1)
        i = end + 2
    elif c == '{': depth += 1; i += 1
    elif c == '}':
        depth -= 1
        if depth < 0: print("  ❌ лишняя }"); sys.exit(1)
        i += 1
    else: i += 1
if depth != 0: print(f"  ❌ несбалансировано: {depth}"); sys.exit(1)
print("  ✅ сбалансировано (depth=0)")
PY

# ── 5. Build ──────────────────────────────────────────────────────────
if [ "$BUILD" = "1" ]; then
  echo ""
  echo "═══ 4. vite build ═══"
  if ! npx vite build; then
    echo "❌ Build failed — откат"
    cp "$BK/tv-extra.css.bak" "$CSS"
    exit 1
  fi
  echo "  ✅ Build OK"

  echo ""
  echo "═══ 5. Bundle check ═══"
  BUNDLE=$(ls -t dist/assets/index-*.css 2>/dev/null | head -1)
  if [ -n "$BUNDLE" ]; then
    echo "  $BUNDLE"
    if grep -q 'BANNER_OVERLAY_FIX_V32' "$BUNDLE"; then
      echo "  ✅ v3.2 в бандле"
    fi
  fi
fi

# ── 6. Deploy ─────────────────────────────────────────────────────────
if [ "$DEPLOY" = "1" ]; then
  echo ""
  echo "═══ 6. Deploy → $HOST ═══"
  if ! PROD_HOST="$HOST" ./scripts/deploy.sh; then
    echo "❌ Deploy failed"
    exit 1
  fi
  echo "  ✅ Deployed"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ЧТО ИСПРАВЛЕНО:
════════════════════════════════════════════════════════════════════
• Удалён contain: layout style (ломал flex-layout и скрывал таблицу)
• Оставлено position: fixed + z-index: 200 для баннеров
• isolation: isolate на .tv-root (безопасно)
• Таблица снова должна отображаться

════════════════════════════════════════════════════════════════════
ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. F12 → Service Workers → Unregister
2. Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → leather на дорожку
5. /tv/1 → таблица должна быть видна
6. Старт игры → симулировать STRIKE
7. Баннер появится по центру, таблица НЕ ломается
8. После исчезновения баннера таблица на месте

Если всё ещё ломается — пришли скрин + Elements → .tv-score-table.
EOF
