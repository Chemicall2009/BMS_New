#!/usr/bin/env bash
# fix_leather_banner_v31.sh
#   Fix: leather theme breaks after banner appears.
#   Root cause: v3 deleted `position: fixed` for banners → they go in-flow.
#   Fix: re-add fixed positioning + contain/isolation to prevent bleed.
set -uo pipefail

ROOT=/home/rog/BoWSys
CSS=src/tv-extra.css
HOST=192.168.2.61
DEPLOY=0
BUILD=1
DRY=0
for a in "$@"; do
  case "$a" in
    --deploy)    DEPLOY=1 ;;
    --no-deploy) DEPLOY=0 ;;
    --no-build)  BUILD=0 ;;
    --build)     BUILD=1 ;;
    --dry-run)   DRY=1 ;;
    -h|--help)   sed -n '2,10p' "$0"; exit 0 ;;
    *) echo "Unknown: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[ -f "$CSS" ] || { echo "❌ $CSS not found"; exit 1; }

if grep -q 'BANNER_OVERLAY_FIX_V31' "$CSS"; then
  echo "ℹ️  Fix already applied (BANNER_OVERLAY_FIX_V31)"
  exit 0
fi

echo "═══ 1. Backup ═══"
TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/leather-banner-v31-$TS"
mkdir -p "$BK"
cp "$CSS" "$BK/tv-extra.css.bak"
echo "  📦 $BK/"
echo ""

if [ "$DRY" = "1" ]; then
  echo "═══ DRY RUN ═══"
  echo "  Would append ~60 lines: banner positioning for leather"
  echo "  Marker: BANNER_OVERLAY_FIX_V31"
  echo ""
  echo "  Affected: STRIKE, SPARE, TURKEY, DOUBLE, QUAD, FIVE_PLUS,"
  echo "            PERFECT_GAME, GUTTER, FOUL, MISS, SPLIT, SPLIT_PICKUP"
  echo ""
  echo "  New rules:"
  echo "    • position: fixed at viewport center"
  echo "    • transform: translate(-50%, -50%)"
  echo "    • z-index: 200 (above table, below order_rating)"
  echo "    • contain: layout style (isolate from parent)"
  echo "    • isolation: isolate on .tv-root"
  exit 0
fi

echo "═══ 2. Append banner fix ═══"

cat >> "$CSS" <<'CSS_EOF'

/* ═══════════════════════════════════════════════════════════════════
   LEATHER BANNER OVERLAY FIX v3.1 — BANNER_OVERLAY_FIX_V31
   Problem: v3 banners lost position:fixed → went in-flow → broke table.
   Fix: pin every banner to viewport center, remove from flow,
        isolate stacking context.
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
  will-change: auto !important;
  contain: layout style !important;
  isolation: isolate !important;
}

/* Banner overlay wrapper (if exists) — keep out of flow */
.tv-theme-leather .tv-banner-overlay,
.tv-theme-leather [class*="banner-overlay"] {
  position: fixed !important;
  inset: 0 !important;
  z-index: 199 !important;
  pointer-events: none !important;
  contain: layout style !important;
}

/* Isolate tv-root — prevent stacking context bleeding upward */
.tv-root.tv-theme-leather {
  isolation: isolate !important;
  contain: layout style !important;
}
CSS_EOF

echo "  ✅ appended, file now: $(wc -l < "$CSS") lines"
echo ""

# ── Validation ────────────────────────────────────────────────────────
echo "═══ 3. Validate ═══"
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
        if end < 0: print("  ❌ unterminated comment"); sys.exit(1)
        i = end + 2
    elif c == '{': depth += 1; i += 1
    elif c == '}':
        depth -= 1
        if depth < 0: print("  ❌ extra }"); sys.exit(1)
        i += 1
    else: i += 1
if depth != 0: print(f"  ❌ unbalanced {depth}"); sys.exit(1)
print("  ✅ balanced (depth=0)")
PY

if [ "$BUILD" = "1" ]; then
  echo ""
  echo "═══ 4. vite build ═══"
  if ! npx vite build; then
    echo "❌ Build failed — restoring"
    cp "$BK/tv-extra.css.bak" "$CSS"
    exit 1
  fi
  echo "  ✅ Build OK"

  echo ""
  echo "═══ 5. Bundle check ═══"
  BUNDLE=$(ls -t dist/assets/index-*.css 2>/dev/null | head -1)
  if [ -n "$BUNDLE" ]; then
    echo "  $BUNDLE"
    if grep -q 'BANNER_OVERLAY_FIX_V31' "$BUNDLE"; then
      echo "  ✅ v3.1 marker in bundle"
    fi
  fi
fi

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
ЧТО СДЕЛАНО:
════════════════════════════════════════════════════════════════════
• Баннеры leather → position: fixed, центр viewport
• transform: translate(-50%, -50%) — точное центрирование
• z-index: 200 — выше таблицы, ниже order_rating overlay
• contain: layout style — не ломает родительский layout
• isolation: isolate на .tv-root — блокирует stacking context bleed
• pointer-events: none — клики проходят сквозь баннер

════════════════════════════════════════════════════════════════════
ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. F12 → Service Workers → Unregister
2. Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → leather на дорожку
5. /tv/1 → старт игры → симулировать STRIKE
6. Смотреть:
   ✓ Баннер появился по центру
   ✓ Через 3 сек исчез
   ✓ Таблица НЕ сломалась (ряды на месте, границы целые)
   ✓ Ещё 3-5 баннеров → всё ещё работает

Если всё ещё ломается — пришли:
   • скрин ДО баннера
   • скрин ВО ВРЕМЯ баннера
   • скрин ПОСЛЕ (когда ломается)
   • F12 → Elements → найти .tv-banner-STRIKE → скрин Computed

════════════════════════════════════════════════════════════════════
ОТКАТ:
════════════════════════════════════════════════════════════════════
   cp _patch_backups/leather-banner-v31-*/tv-extra.css.bak src/tv-extra.css
   npx vite build && PROD_HOST=192.168.2.61 ./scripts/deploy.sh
EOF
