#!/usr/bin/env bash
# rewrite_minimal_light.sh
#   Полная перезапись темы minimal-light:
#     1. Находит все top-level блоки .tv-theme-minimal-light и удаляет
#        (кроме @media — они безопасны, оставляем)
#     2. Добавляет новую версию с !important + double-class специфичностью
#     3. Верифицирует bundle, деплоит
#
#   --deploy    : build + deploy
#   --no-build  : только локальные изменения, без сборки
#   --dry-run   : показать что будет изменено, не менять
set -uo pipefail

ROOT=/home/rog/BoWSys
CSS=src/tv-extra.css
HOST=192.168.2.61
DEPLOY=0
BUILD=1
DRY=0
for a in "$@"; do
  case "$a" in
    --deploy)     DEPLOY=1 ;;
    --no-deploy)  DEPLOY=0 ;;
    --no-build)   BUILD=0 ;;
    --build)      BUILD=1 ;;
    --dry-run)    DRY=1 ;;
    -h|--help)    sed -n '2,10p' "$0"; exit 0 ;;
    *) echo "Unknown: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[ -f "$CSS" ] || { echo "❌ $CSS not found"; exit 1; }

echo "═══ 1. Текущее состояние ═══"
echo "  файл: $CSS ($(wc -l < "$CSS") строк, $(du -h "$CSS" | cut -f1))"
echo "  .tv-theme-minimal-light вхождений: $(grep -c 'tv-theme-minimal-light' "$CSS" || true)"
echo ""
echo "  POSTGAME_CONFIGS minimal-light (в TvPanel.tsx):"
grep -n 'minimal-light' src/modules/TvPanel/TvPanel.tsx 2>/dev/null | head -10 | sed 's/^/    /' || echo "    (не найдено)"
echo ""

if [ "$DRY" = "1" ]; then
  echo "═══ DRY RUN — показываю что будет изменено ═══"
  python3 <<'PY'
import re
src = open("src/tv-extra.css").read()
marker = ".tv-theme-minimal-light"
positions = []
idx = 0
while True:
    pos = src.find(marker, idx)
    if pos < 0: break
    brace = src.find("{", pos)
    if brace < 0: break
    # depth at pos
    depth = 0
    in_str = False
    s_char = ""
    i = 0
    while i < pos:
        c = src[i]
        if in_str:
            if c == s_char and src[i-1] != "\\": in_str = False
        elif c in ('"', "'"): in_str = True; s_char = c
        elif c == "{": depth += 1
        elif c == "}": depth -= 1
        i += 1
    if depth > 0:
        print(f"  SKIP @media block at pos {pos} (depth={depth})")
        idx = brace + 1
        continue
    # find matching }
    j = brace
    d = 0
    end = -1
    while j < len(src):
        c = src[j]
        if c == "{": d += 1
        elif c == "}":
            d -= 1
            if d == 0: end = j + 1; break
        j += 1
    if end < 0: break
    line_no = src[:pos].count("\n") + 1
    positions.append((line_no, end - pos))
    idx = end
print(f"  Will delete {len(positions)} top-level blocks:")
for ln, sz in positions:
    print(f"    line {ln}, {sz} chars")
PY
  exit 0
fi

# ── Backup ─────────────────────────────────────────────────────────────
TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/minimal-light-$TS"
mkdir -p "$BK"
cp "$CSS" "$BK/tv-extra.css.bak"
echo "📦 Backup → $BK/"
echo ""

# ── 2. Удалить старые top-level блоки ────────────────────────────────
echo "═══ 2. Удаление старых блоков ═══"
python3 <<'PY'
import pathlib, sys

p = pathlib.Path("src/tv-extra.css")
src = p.read_text()
marker = ".tv-theme-minimal-light"

removed = 0
idx = 0
spans = []
while True:
    pos = src.find(marker, idx)
    if pos < 0: break
    brace = src.find("{", pos)
    if brace < 0: break
    # depth at pos
    depth = 0
    in_str = False
    s_char = ""
    i = 0
    while i < pos:
        c = src[i]
        if in_str:
            if c == s_char and src[i-1] != "\\": in_str = False
        elif c in ('"', "'"): in_str = True; s_char = c
        elif c == "{": depth += 1
        elif c == "}": depth -= 1
        i += 1
    if depth > 0:
        # Inside @media — skip
        idx = brace + 1
        continue
    # find matching }
    j = brace
    d = 0
    in_str = False
    s_char = ""
    end = -1
    while j < len(src):
        c = src[j]
        if in_str:
            if c == s_char and (j == 0 or src[j-1] != "\\"): in_str = False
        elif c in ('"', "'"): in_str = True; s_char = c
        elif c == "{": d += 1
        elif c == "}":
            d -= 1
            if d == 0: end = j + 1; break
        j += 1
    if end < 0: break
    spans.append((pos, end))
    idx = end

# Delete spans in reverse order
for start, end in sorted(spans, reverse=True):
    # extend to include preceding whitespace + trailing newline
    ws_start = start
    while ws_start > 0 and src[ws_start-1] in ' \t\n':
        ws_start -= 1
    ws_end = end
    while ws_end < len(src) and src[ws_end] in ' \t\n':
        ws_end += 1
    src = src[:ws_start] + src[ws_end:]
    removed += 1

p.write_text(src)
print(f"  ✅ Удалено {removed} top-level блоков .tv-theme-minimal-light")
print(f"  файл теперь: {len(src.splitlines())} строк")
PY

# ── 3. Добавить новую тему ──────────────────────────────────────────
echo ""
echo "═══ 3. Append новой темы ═══"

cat >> "$CSS" <<'CSS_EOF'

/* ═══════════════════════════════════════════════════════════════════
   MINIMAL LIGHT v2 — paper-white aesthetic (2026-11-15 complete rewrite)
   Clean cards, thin shadows, tabular numbers, inverted dark timer
   Uses !important + specificity to override any remaining legacy rules
   ═══════════════════════════════════════════════════════════════════ */

.tv-theme-minimal-light {
  --bg: #f8fafc !important;
  --header-bg: #ffffff !important;
  --header-text: #0f172a !important;
  --accent: #0f172a !important;
  --accent-text: #ffffff !important;
  --accent-glow: none !important;
  --card-bg: #ffffff !important;
  --card-border: #e2e8f0 !important;
  --text-primary: #0f172a !important;
  --text-secondary: #64748b !important;
  --timer-bg: #0f172a !important;
  --ticker-bg: #f1f5f9 !important;
  --event-strike: #059669 !important;
  --event-foul: #dc2626 !important;
  --font-family: system-ui, -apple-system, 'Inter', 'Segoe UI', sans-serif !important;
  --table-header-bg: #f1f5f9 !important;
  --table-row-hover: #f8fafc !important;
  --table-row-active: #eff6ff !important;

  background: #f8fafc !important;
  color: #0f172a !important;
  font-family: system-ui, -apple-system, 'Inter', 'Segoe UI', sans-serif !important;
}

/* Header */
.tv-theme-minimal-light header {
  background: #ffffff !important;
  color: #0f172a !important;
  border-bottom: 1px solid #e2e8f0 !important;
  box-shadow: 0 1px 3px rgba(15,23,42,0.04) !important;
}

.tv-theme-minimal-light header .text-3xl,
.tv-theme-minimal-light header .text-2xl {
  color: #0f172a !important;
  text-shadow: none !important;
  letter-spacing: -0.02em !important;
}

/* Score table */
.tv-theme-minimal-light .tv-score-table {
  background: #ffffff !important;
  border: 1px solid #e2e8f0 !important;
  border-radius: 16px !important;
  box-shadow: 0 1px 3px rgba(15,23,42,0.04), 0 8px 24px rgba(15,23,42,0.03) !important;
  backdrop-filter: none !important;
}

.tv-theme-minimal-light thead th {
  background: #f1f5f9 !important;
  color: #64748b !important;
  border-bottom: 1px solid #e2e8f0 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.08em !important;
  font-weight: 700 !important;
}

.tv-theme-minimal-light tbody tr {
  border-bottom: 1px solid #f1f5f9 !important;
}

.tv-theme-minimal-light tbody td {
  border-bottom: 1px solid #f1f5f9 !important;
  color: #0f172a !important;
  font-variant-numeric: tabular-nums !important;
}

.tv-theme-minimal-light .tv-row-current {
  background: #eff6ff !important;
  border-left: 3px solid #0f172a !important;
}

/* Pin deck */
.tv-theme-minimal-light .tv-pin-deck {
  background: #ffffff !important;
  border: 1px solid #e2e8f0 !important;
  border-radius: 12px !important;
  box-shadow: 0 1px 3px rgba(15,23,42,0.04) !important;
}

/* Timer — inverted dark pill */
.tv-theme-minimal-light .tv-timer {
  background: #0f172a !important;
  color: #ffffff !important;
  border-radius: 999px !important;
  font-weight: 800 !important;
  font-variant-numeric: tabular-nums !important;
  letter-spacing: -0.01em !important;
  box-shadow: 0 2px 8px rgba(15,23,42,0.15) !important;
}

/* Ticker */
.tv-theme-minimal-light [class*="ticker"] {
  background: #f1f5f9 !important;
  color: #0f172a !important;
  border-top: 1px solid #e2e8f0 !important;
}

/* Ball indicator */
.tv-theme-minimal-light .tv-ball-indicator {
  background: #ffffff !important;
  border: 1px solid #e2e8f0 !important;
  border-radius: 999px !important;
  color: #0f172a !important;
}

.tv-theme-minimal-light .tv-ball-indicator.tv-ball-1 {
  background: #0f172a !important;
  border-color: #0f172a !important;
  color: #ffffff !important;
}

.tv-theme-minimal-light .tv-ball-indicator.tv-ball-2 {
  background: #fef3c7 !important;
  border-color: #fcd34d !important;
  color: #92400e !important;
}

.tv-theme-minimal-light .tv-ball-indicator.tv-ball-bonus {
  background: linear-gradient(135deg, #fbbf24, #f59e0b) !important;
  border-color: #f59e0b !important;
  color: #ffffff !important;
}

/* Event banners */
.tv-theme-minimal-light .tv-banner-STRIKE,
.tv-theme-minimal-light .tv-banner-TURKEY,
.tv-theme-minimal-light .tv-banner-DOUBLE,
.tv-theme-minimal-light .tv-banner-QUAD,
.tv-theme-minimal-light .tv-banner-FIVE_PLUS,
.tv-theme-minimal-light .tv-banner-PERFECT_GAME {
  background: linear-gradient(135deg, #059669, #10b981) !important;
  color: #ffffff !important;
  border-radius: 20px !important;
  box-shadow: 0 12px 40px rgba(5,150,105,0.35) !important;
  font-weight: 900 !important;
}

.tv-theme-minimal-light .tv-banner-SPARE,
.tv-theme-minimal-light .tv-banner-SPLIT_PICKUP {
  background: linear-gradient(135deg, #2563eb, #3b82f6) !important;
  color: #ffffff !important;
  border-radius: 20px !important;
  box-shadow: 0 12px 40px rgba(37,99,235,0.35) !important;
  font-weight: 900 !important;
}

.tv-theme-minimal-light .tv-banner-FOUL,
.tv-theme-minimal-light .tv-banner-GUTTER,
.tv-theme-minimal-light .tv-banner-MISS {
  background: linear-gradient(135deg, #dc2626, #ef4444) !important;
  color: #ffffff !important;
  border-radius: 20px !important;
  box-shadow: 0 12px 40px rgba(220,38,38,0.35) !important;
  font-weight: 900 !important;
}

.tv-theme-minimal-light .tv-banner-SPLIT {
  background: linear-gradient(135deg, #7c3aed, #a855f7) !important;
  color: #ffffff !important;
  border-radius: 20px !important;
  box-shadow: 0 12px 40px rgba(124,58,237,0.35) !important;
  font-weight: 900 !important;
}

/* Post-game */
.tv-theme-minimal-light .tv-postgame {
  background: #ffffff !important;
  border: 1px solid #e2e8f0 !important;
  border-radius: 24px !important;
  box-shadow: 0 24px 64px rgba(15,23,42,0.12) !important;
  color: #0f172a !important;
}

.tv-theme-minimal-light .tv-postgame .tv-result-card {
  background: #f8fafc !important;
  border: 1px solid #e2e8f0 !important;
  border-radius: 16px !important;
}

/* Progress bar */
.tv-theme-minimal-light .tv-progress-bar {
  background: #f1f5f9 !important;
  border-radius: 999px !important;
}

.tv-theme-minimal-light .tv-progress-bar-fill {
  background: #0f172a !important;
  border-radius: 999px !important;
}

/* Quality gates */
.tv-theme-minimal-light[data-quality="1"] *,
.tv-theme-minimal-light[data-quality="1"] *::before,
.tv-theme-minimal-light[data-quality="1"] *::after {
  animation: none !important;
  transition: none !important;
}

.tv-theme-minimal-light[data-quality="2"] .tv-row-current,
.tv-theme-minimal-light[data-quality="3"] .tv-row-current,
.tv-theme-minimal-light[data-quality="4"] .tv-row-current,
.tv-theme-minimal-light[data-quality="5"] .tv-row-current {
  animation: tx-minimal-light-row-pulse 4s ease-in-out infinite !important;
}

.tv-theme-minimal-light[data-quality="3"] .tv-ball-indicator.tv-ball-bonus,
.tv-theme-minimal-light[data-quality="4"] .tv-ball-indicator.tv-ball-bonus,
.tv-theme-minimal-light[data-quality="5"] .tv-ball-indicator.tv-ball-bonus {
  animation: tx-minimal-light-bonus-pulse 1.5s ease-in-out infinite !important;
}

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  .tv-theme-minimal-light *,
  .tv-theme-minimal-light *::before,
  .tv-theme-minimal-light *::after {
    animation: none !important;
    transition: none !important;
  }
}

/* Keyframes */
@keyframes tx-minimal-light-row-pulse {
  0%, 100% { background-color: #eff6ff; }
  50% { background-color: #dbeafe; }
}

@keyframes tx-minimal-light-bonus-pulse {
  0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(251,191,36,0.5); }
  50% { transform: scale(1.03); box-shadow: 0 0 0 8px rgba(251,191,36,0); }
}
CSS_EOF

echo "  ✅ добавлено, файл теперь: $(wc -l < "$CSS") строк"
echo ""

# ── 4. Verify CSS ────────────────────────────────────────────────────
echo "═══ 4. Verify CSS ═══"
echo "  .tv-theme-minimal-light в файле: $(grep -c 'tv-theme-minimal-light' "$CSS" || true)"
echo "  маркер v2: $(grep -c 'MINIMAL LIGHT v2' "$CSS" || true)"
echo ""

# ── 5. Build ─────────────────────────────────────────────────────────
if [ "$BUILD" = "1" ]; then
  echo "═══ 5. vite build ═══"
  if ! npx vite build; then
    echo "❌ Build failed — restoring backup"
    cp "$BK/tv-extra.css.bak" "$CSS"
    exit 1
  fi
  echo "  ✅ Build OK"
  echo ""
  echo "═══ 6. Verify bundle ═══"
  BUNDLE_CSS=$(ls -t dist/assets/index-*.css 2>/dev/null | head -1)
  if [ -n "$BUNDLE_CSS" ]; then
    echo "  bundle: $BUNDLE_CSS"
    if grep -q 'MINIMAL LIGHT v2' "$BUNDLE_CSS"; then
      echo "  ✅ v2 marker in bundle"
    else
      echo "  ⚠️  v2 marker not found (minification may have stripped comment)"
    fi
    if grep -q 'tx-minimal-light-row-pulse' "$BUNDLE_CSS"; then
      echo "  ✅ keyframes present"
    fi
  fi
fi

# ── 6. Deploy ────────────────────────────────────────────────────────
if [ "$DEPLOY" = "1" ]; then
  echo ""
  echo "═══ 7. Deploy → $HOST ═══"
  if ! PROD_HOST="$HOST" ./scripts/deploy.sh; then
    echo "❌ Deploy failed"
    exit 1
  fi
  echo "  ✅ Deployed"

  echo ""
  echo "═══ 8. Verify prod ═══"
  sleep 2
  PROD_CSS=$(curl -s "http://$HOST:3000/tv/1" 2>/dev/null | grep -oE '/assets/index-[A-Za-z0-9_-]+\.css' | head -1)
  if [ -n "$PROD_CSS" ]; then
    echo "  prod CSS: $PROD_CSS"
    if curl -s "http://$HOST:3000${PROD_CSS}" | grep -q 'tx-minimal-light-row-pulse'; then
      echo "  ✅ v2 theme на проде"
    else
      echo "  ⚠️  v2 не видно на проде (SW cache?)"
    fi
  fi
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ЧТО ИЗМЕНИЛОСЬ:
════════════════════════════════════════════════════════════════════
• Фон:      #f8fafc (paper white) вместо старого slate-50
• Header:   прозрачно-белый с тонкой нижней линией
• Таймер:   инвертированный — тёмная пилюля #0f172a на белом
• Таблица:  белые карточки с 16px радиусом + мягкая тень
• Игрок:    голубая подсветка + тонкий чёрный border-left
• Кегли:    белая карточка с тонкой рамкой
• Шары:     1-й чёрный, 2-й янтарный, БОНУС градиент
• Баннеры:  STRIKE зелёный, SPARE синий, FOUL красный, SPLIT фиолетовый
• Post-game: белый с крупной тенью
• Анимации: только row-pulse (q2+) и bonus-pulse (q3+)
• Reduced motion: все анимации отключены

════════════════════════════════════════════════════════════════════
ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. F12 → Application → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → карточка дорожки → Тема → minimal-light
5. Открыть /tv/1 — оценить визуал

Если что-то не так — пришли:
   • скрин /tv/1
   • F12 Console (нет ошибок?)
   • grep -c 'tv-theme-minimal-light' src/tv-extra.css
EOF
