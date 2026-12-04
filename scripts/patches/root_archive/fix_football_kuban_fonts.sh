#!/usr/bin/env bash
set -uo pipefail

ROOT=/home/rog/BoWSys
CSS=src/tv-extra.css
HOST=192.168.2.61
DEPLOY=0
BUILD=1
for a in "$@"; do
  case "$a" in
    --deploy) DEPLOY=1 ;;
    --no-deploy) DEPLOY=0 ;;
    --no-build) BUILD=0 ;;
    --build) BUILD=1 ;;
    -h|--help) sed -n '2,8p' "$0"; exit 0 ;;
    *) echo "Unknown: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[ -f "$CSS" ] || { echo "❌ $CSS not found"; exit 1; }

if grep -q 'FOOTBALL_KUBAN_FONT_FIX_V1' "$CSS"; then
  echo "ℹ️  Fix already applied (FOOTBALL_KUBAN_FONT_FIX_V1)"
  exit 0
fi

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/football-kuban-fonts-$TS"
mkdir -p "$BK"
cp "$CSS" "$BK/tv-extra.css.bak"
echo "📦 Backup → $BK/"

cat >> "$CSS" <<'CSS_EOF'

/* ═══════════════════════════════════════════════════════════════════
   FOOTBALL_KUBAN_FONT_FIX_V1
   Делаем весь текст белым с сильной тенью, чтобы не сливался с фоном.
   ═══════════════════════════════════════════════════════════════════ */

/* Базовый белый цвет и сильная тень для всего текста */
.tv-theme-football,
.tv-theme-kuban {
  color: #ffffff !important;
}

.tv-theme-football *,
.tv-theme-kuban * {
  color: #ffffff !important;
  text-shadow: 0 2px 4px rgba(0,0,0,0.95), 0 0 8px rgba(0,0,0,0.8) !important;
}

/* Исключения: заголовки таблицы и таймер (на светлом фоне нужен тёмный текст) */
.tv-theme-football thead th,
.tv-theme-kuban thead th,
.tv-theme-football .tv-timer,
.tv-theme-kuban .tv-timer {
  color: #000000 !important;
  text-shadow: none !important;
  background-color: #ffd700 !important; /* золотой/жёлтый фон */
}

/* Баннеры: белый текст с чёрной обводкой */
.tv-theme-football [class*="tv-banner-"],
.tv-theme-kuban [class*="tv-banner-"] {
  color: #ffffff !important;
  -webkit-text-stroke: 2px rgba(0,0,0,0.95) !important;
  paint-order: stroke fill !important;
  text-shadow: 0 4px 8px rgba(0,0,0,0.95) !important;
}
CSS_EOF

echo "✅ Appended FOOTBALL_KUBAN_FONT_FIX_V1"
echo ""

# ── Валидация CSS ────────────────────────────────────────────────────
python3 <<'PY'
import pathlib, sys
css = pathlib.Path("src/tv-extra.css").read_text()
depth = 0
for c in css:
    if c == '{': depth += 1
    elif c == '}': depth -= 1
    if depth < 0:
        print("❌ extra }"); sys.exit(1)
if depth != 0:
    print(f"❌ depth={depth}"); sys.exit(1)
print("✅ CSS balanced")
PY

if [ "$BUILD" = "1" ]; then
  echo ""
  echo "═══ vite build ═══"
  if ! npx vite build; then
    echo "❌ Build failed — restoring"
    cp "$BK/tv-extra.css.bak" "$CSS"
    exit 1
  fi
  echo "  ✅ Build OK"
fi

if [ "$DEPLOY" = "1" ]; then
  echo ""
  echo "═══ Deploy → $HOST ═══"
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
• Весь текст в темах football и kuban теперь БЕЛЫЙ
• Добавлена чёткая чёрная тень (text-shadow) для контраста с фоном
• Исключение: заголовки таблицы и таймер имеют тёмный текст на золотом фоне
• Баннеры получили белую заливку с чёрной обводкой

ПРОВЕРКА:
1. F12 → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → выбрать kuban или football → /tv/1
5. Текст должен быть хорошо читаемым (белый на тёмном/зелёном фоне)
EOF
