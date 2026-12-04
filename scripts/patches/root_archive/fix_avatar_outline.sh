#!/usr/bin/env bash
# fix_avatar_outline.sh
#   Добавляет тёмную обводку (text-stroke) и глубокую тень (text-shadow)
#   для всей текстовой информации в теме "avatar".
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
    -h|--help)   sed -n '2,10p' "$0"; exit 0 ;;
    *) echo "Unknown: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[ -f "$CSS" ] || { echo "❌ $CSS not found"; exit 1; }

if grep -q 'AVATAR_OUTLINE_FIX_V1' "$CSS"; then
  echo "ℹ️  Fix already applied (AVATAR_OUTLINE_FIX_V1)"
  exit 0
fi

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/avatar-outline-$TS"
mkdir -p "$BK"
cp "$CSS" "$BK/tv-extra.css.bak"
echo "📦 Backup → $BK/"

echo "═══ Append AVATAR_OUTLINE_FIX_V1 ═══"

cat >> "$CSS" <<'CSS_EOF'

/* ═══════════════════════════════════════════════════════════════════
   AVATAR_OUTLINE_FIX_V1
   Глубокая тень и чёткая тёмная обводка для читаемости текста
   на биолюминесцентном фоне темы Аватар.
   ═══════════════════════════════════════════════════════════════════ */

/* 1. Глубокая тень для всего текста */
.tv-theme-avatar,
.tv-theme-avatar * {
  text-shadow: 
    0 2px 4px rgba(0,0,0,0.95), 
    0 0 12px rgba(0,0,0,0.85),
    0 0 24px rgba(0,0,0,0.6) !important;
}

/* 2. Чёткая тёмная обводка (stroke) для заголовков, таймера, таблицы и баннеров */
.tv-theme-avatar header h1,
.tv-theme-avatar header .text-3xl,
.tv-theme-avatar header .text-2xl,
.tv-theme-avatar thead th,
.tv-theme-avatar .tv-timer,
.tv-theme-avatar .tv-ball-indicator,
.tv-theme-avatar .tv-row-current td,
.tv-theme-avatar [class*="tv-banner-"] {
  -webkit-text-stroke: 1.5px rgba(0,0,0,0.95) !important;
  paint-order: stroke fill !important; /* Обводка рисуется ПОД заливкой, чтобы не съесть шрифт */
  font-weight: 800 !important;         /* Жирный шрифт лучше держит обводку */
}

/* 3. Для баннеров обводку делаем ещё толще */
.tv-theme-avatar [class*="tv-banner-"] {
  -webkit-text-stroke: 2.5px rgba(0,0,0,0.95) !important;
  text-shadow: 0 4px 12px rgba(0,0,0,1) !important;
}

/* 4. Убираем лишнюю тень с иконок и эмодзи (если они есть в бейджах) */
.tv-theme-avatar .material-symbols-outlined,
.tv-theme-avatar svg {
  text-shadow: none !important;
  -webkit-text-stroke: 0 !important;
}
CSS_EOF

echo "  ✅ Added, file now: $(wc -l < "$CSS") lines"
echo ""

# ── Валидация CSS ────────────────────────────────────────────────────
python3 <<'PY'
import pathlib, sys
css = pathlib.Path("src/tv-extra.css").read_text()
depth = 0
in_str = False
s_char = ''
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
if depth != 0: print(f"  ❌ depth={depth}"); sys.exit(1)
print("  ✅ CSS balanced (depth=0)")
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
• Добавлена многослойная тень (text-shadow) для всего текста
• Заголовки, таблица счёта, таймер и баннеры получили
  чёткую тёмную обводку (-webkit-text-stroke)
• Для баннеров обводка усилена до 2.5px
• Иконки/эмодзи исключены из правил, чтобы не ломать их вид

ПРОВЕРКА:
1. F12 → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → карточка → Тема → avatar
5. /tv/1 — текст должен быть контрастным, с чёткой обводкой
EOF
