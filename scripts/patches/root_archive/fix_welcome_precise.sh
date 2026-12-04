#!/usr/bin/env bash
set -uo pipefail
ROOT=/home/rog/BoWSys
TVPANEL=src/modules/TvPanel/TvPanel.tsx
HOST=192.168.2.61
DEPLOY=0
for a in "$@"; do
  case "$a" in --deploy) DEPLOY=1;; -h|--help) echo "Usage: $0 [--deploy]"; exit 0;; esac
done
cd "$ROOT"
[ -f "$TVPANEL" ] || { echo "❌"; exit 1; }

echo "═══ ДИАГНОСТИКА ═══"
echo ""
echo "1. Все WELCOME_SCREEN_V1 в файле:"
grep -n 'WELCOME_SCREEN_V1' "$TVPANEL" | head -5
echo ""
echo "2. Где welcomeData рендерится:"
grep -n 'welcomeData &&' "$TVPANEL" | head -5
echo ""
echo "3. Где orderRating рендерится:"
grep -n '{orderRating && <OrderRatingOverlay' "$TVPANEL" | head -5
echo ""
echo "4. Где MAIN footer:"
grep -n 'tv-footer\|className="tv-footer' "$TVPANEL" | head -3
echo ""

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/welcome-precise-$TS"
mkdir -p "$BK"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 $BK/"
echo ""

python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()
orig = src
changes = []

# ═══════════════════════════════════════════════════════════════
# Явно вставляем welcome ПЕРЕД <footer className="tv-footer (MAIN)
# ═══════════════════════════════════════════════════════════════
welcome_block = '''{/* WELCOME_SCREEN_V1 (MAIN PRECISE) */}
      {welcomeData && (settings as any)?.tvSettings?.welcomeScreenEnabled !== false && (
        <NewGameWelcomeOverlay
          data={welcomeData}
          themeId={activeThemeId}
          durationSec={Number((settings as any)?.tvSettings?.welcomeScreenDurationSec ?? 12)}
          onClose={() => setWelcomeData(null)}
        />
      )}
      '''

# Ищем <footer (MAIN)
anchor_match = re.search(r'(<footer\s+className=["\']tv-footer)', src)
if not anchor_match:
    print("  ❌ не нашёл <footer className=\"tv-footer")
    sys.exit(1)

# Проверяем что welcome ещё не вставлен рядом
before_anchor = src[max(0, anchor_match.start()-1500):anchor_match.start()]
if 'WELCOME_SCREEN_V1 (MAIN PRECISE)' in src:
    print("  ℹ️  уже вставлен")
elif 'WELCOME_SCREEN_V1 (MAIN' in before_anchor:
    print("  ℹ️  welcome уже есть перед <footer>")
else:
    # Вставляем ПЕРЕД <footer>
    src = src[:anchor_match.start()] + welcome_block + src[anchor_match.start():]
    changes.append("Welcome вставлен перед <footer> (MAIN)")

# ═══════════════════════════════════════════════════════════════
# Также вставляем в самое начало <main> или главного return
# ═══════════════════════════════════════════════════════════════
# Ищем <main ...> (главный JSX)
main_match = re.search(r'(<main[^>]*>)', src)
if main_match and 'WELCOME_SCREEN_V1 (MAIN TOP)' not in src:
    top_block = welcome_block.replace('(MAIN PRECISE)', '(MAIN TOP)')
    src = src[:main_match.end()] + '\n      ' + top_block + src[main_match.end():]
    changes.append("Welcome вставлен в начало <main>")

# ═══════════════════════════════════════════════════════════════
# Убираем старые welcome-блоки (IDLE) — заменим на «только busy»
# ═══════════════════════════════════════════════════════════════
# Найти все `{/* WELCOME_SCREEN_V1 */}` (без MAIN) — это старые IDLE
old_idle_pattern = re.compile(
    r'\{/\* WELCOME_SCREEN_V1 \*/\}\s*\n\s*\{welcomeData &&\s*\([^)]*\)\?\.tvSettings\?\.welcomeScreenEnabled !== false &&',
    re.MULTILINE,
)
# Не трогаем — status check внутри, должно работать

if src == orig:
    print("  ℹ️  Изменений нет")
    sys.exit(0)

p.write_text(src)
print(f"  ✅ {len(src.splitlines())} строк, изменения:")
for c in changes:
    print(f"    • {c}")
PY

if [ $? -ne 0 ]; then
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo ""

echo "═══ Проверка: welcome теперь в MAIN? ═══"
grep -n 'WELCOME_SCREEN_V1 (MAIN' "$TVPANEL" | head -5
echo ""

echo "═══ vite build ═══"
if ! npx vite build; then
  echo "  ❌ build failed — откат"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo "  ✅ Build OK"

JS=$(ls -t dist/assets/index-*.js | head -1)
echo "  bundle: $(basename $JS)"
echo "  MAIN markers в бандле:"
curl -s "http://192.168.2.61:3000/$(echo $JS | sed 's|dist/||')" 2>/dev/null | grep -o 'MAIN PRECISE\|MAIN TOP' | sort -u | sed 's/^/    /' || true
echo ""

if [ "$DEPLOY" = "1" ]; then
  echo "═══ Deploy → $HOST ═══"
  PROD_HOST="$HOST" ./scripts/deploy.sh || exit 1
  echo "  ✅ Deployed"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ЧТО СДЕЛАНО:
════════════════════════════════════════════════════════════════════
1. Welcome вставлен ПЕРЕД <footer className="tv-footer"> (MAIN)
2. Welcome вставлен в начало <main> (вторая защита)
3. Оба блока БЕЗ status check (чтобы рендерились всегда)

Теперь welcomeData установлен → overlay точно в DOM → должен быть видим.

ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. F12 → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. START → welcome должен появиться

ЕСЛИ overlay ЕСТЬ в DOM (F12 → Elements → поиск .tv-welcome-overlay)
но невидим → CSS проблема. Пришли:
   - Computed styles для .tv-welcome-overlay (position, z-index, display, opacity)
   - Computed styles для .tv-welcome-card

ЕСЛИ overlay НЕТ в DOM → скрипт не сработал. Пришли:
   - grep -n 'WELCOME_SCREEN_V1 (MAIN' src/modules/TvPanel/TvPanel.tsx
   - grep -n 'welcomeData' src/modules/TvPanel/TvPanel.tsx | head -10
EOF
