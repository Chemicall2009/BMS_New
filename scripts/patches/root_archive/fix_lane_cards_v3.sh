#!/usr/bin/env bash
# fix_lane_cards_v3.sh
#   v3: убран несуществующий esbuild-флаг --no-bundle.
#   Sanity check теперь через grep (быстро, без внешних инструментов).
#   Остальное как v2: orphan removal + vite build с if-check + dist/prod verification.
set -uo pipefail

ROOT=/home/rog/BoWSys
PANEL=src/modules/Admin/AdminPanel.tsx
EMOJI=src/modules/Admin/LaneEmojiButton.tsx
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
[[ -f "$PANEL" ]] || { echo "❌ $PANEL not found" >&2; exit 1; }
[[ -f "$EMOJI" ]] || { echo "❌ $EMOJI not found" >&2; exit 1; }

# ── 1. Backup ─────────────────────────────────────────────────────────
TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/lane-cards-fix-$TS"
mkdir -p "$BK"
cp "$PANEL" "$BK/AdminPanel.tsx.bak"
cp "$EMOJI" "$BK/LaneEmojiButton.tsx.bak"
echo "📦 Backup → $BK/"

# ── 2. Показать текущее состояние ─────────────────────────────────────
echo ""
echo "🔎 Строки 420–425 (до):"
sed -n '420,425p' "$PANEL" | nl -ba -v 420 | sed 's/^/   /'

# ── 3. Удалить orphan ─────────────────────────────────────────────────
python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("src/modules/Admin/AdminPanel.tsx")
src = p.read_text()
orig = src

# 3a. Удаляем orphan `"leather", "paper", "circuit", "mechanism"];`
orphan_after = re.compile(
    r'(const out: \{ key: string; title: string; detail: string; lane\?: number \}\[\] = \[\];\n)'
    r'[ \t]*"leather", "paper", "circuit", "mechanism"\];\n',
    re.MULTILINE,
)
new_src, n1 = orphan_after.subn(r'\1', src)

if n1 == 0:
    # 3b. Fallback: orphan отдельной строкой
    orphan_alone = re.compile(
        r'^[ \t]*"leather", "paper", "circuit", "mechanism"\];[ \t]*\n',
        re.MULTILINE,
    )
    new_src, n2 = orphan_alone.subn('', src)
    if n2:
        print(f"✅ 3b: orphan удалён обособленно ({n2} шт.)")
        src = new_src
    else:
        print("ℹ️  3a/3b: orphan не найден — уже удалён")
else:
    print(f"✅ 3a: orphan удалён после `[];` ({n1} шт.)")
    src = new_src

if src == orig:
    print("ℹ️  Изменений нет")
    sys.exit(0)

p.write_text(src)
print("✓ Файл записан")
PY

# ── 4. Sanity check через grep (без esbuild) ──────────────────────────
echo ""
echo "🔎 Sanity check (grep):"
if grep -qE '^\s*"leather", "paper", "circuit", "mechanism"\];' "$PANEL"; then
    echo "   ❌ Orphan всё ещё в файле"
    cp "$BK/AdminPanel.tsx.bak" "$PANEL"
    cp "$BK/LaneEmojiButton.tsx.bak" "$EMOJI"
    exit 1
fi
echo "   ✅ Orphan отсутствует"

if grep -qE '\]\[\]\s*=\s*\[,\s*$' "$PANEL" 2>/dev/null; then
    echo "   ⚠️  Обнаружен паттерн `[] = [,\n` — проверь вручную"
fi
echo "   ✅ Готово"

# ── 5. Build с проверкой exit code ────────────────────────────────────
if [[ "$BUILD" == "1" ]]; then
    echo ""
    echo "🏗️  vite build (с проверкой exit code)..."
    if ! npx vite build; then
        echo ""
        echo "❌ BUILD FAILED — откат"
        cp "$BK/AdminPanel.tsx.bak" "$PANEL"
        cp "$BK/LaneEmojiButton.tsx.bak" "$EMOJI"
        exit 1
    fi
    echo "✅ Build OK"

    # 5a. Проверка dist
    echo ""
    echo "🔎 Проверка dist:"
    ASSET=$(ls -t dist/assets/index-*.js 2>/dev/null | head -1)
    if [[ -z "$ASSET" ]]; then
        echo "   ❌ dist/assets/index-*.js не найден"
        exit 1
    fi
    echo "   asset: $ASSET"

    if ! grep -q 'size-8 rounded-full' "$ASSET" 2>/dev/null; then
        echo "   ❌ Маркер LaneEmojiButton (size-8) НЕ в бандле"
        exit 1
    fi
    echo "   ✅ size-8 в бандле"

    if grep -q 'absolute top-3 right-3 z-30' "$ASSET" 2>/dev/null; then
        echo "   ⚠️  Старый absolute-класс ещё в бандле"
    else
        echo "   ✅ absolute-класса нет"
    fi
fi

# ── 6. Deploy ─────────────────────────────────────────────────────────
if [[ "$DEPLOY" == "1" ]]; then
    if [[ "$BUILD" != "1" ]]; then
        echo "⚠️  --deploy без build — пропуск"
        exit 1
    fi
    echo ""
    echo "🚀 Deploy → 192.168.2.62..."
    if ! PROD_HOST=192.168.2.62 ./scripts/deploy.sh; then
        echo "❌ Deploy failed"
        exit 1
    fi
    echo "✅ Deployed"

    # 6a. Проверка прода
    echo ""
    echo "🔎 Проверка прода:"
    sleep 1
    PROD_ASSET=$(curl -s http://192.168.2.62:3000/tv/1 2>/dev/null | grep -oE '/assets/index-[A-Za-z0-9_-]+\.js' | head -1)
    if [[ -z "$PROD_ASSET" ]]; then
        echo "   ⚠️  Не удалось получить asset с прода"
    else
        echo "   prod asset: $PROD_ASSET"
        if curl -s "http://192.168.2.62:3000${PROD_ASSET}" 2>/dev/null | grep -q 'size-8 rounded-full'; then
            echo "   ✅ Прод отдаёт новый бандл"
        else
            echo "   ❌ Прод отдаёт старый бандл"
            exit 1
        fi
    fi
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ПРОВЕРКА (браузер):
════════════════════════════════════════════════════════════════════
1. F12 → Application → Service Workers → Unregister
2. F12 → Application → Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → Панель дорожек
5. Топ-правый угол карточки — круглая кнопка 😀 (size-8, без текста «Реакции»)
6. Клик по 😀 → модалка «Эмодзи на TV»
7. Клик по карточке (не кнопка) → detail-модалка
8. Шестерёнки нет
════════════════════════════════════════════════════════════════════
EOF
