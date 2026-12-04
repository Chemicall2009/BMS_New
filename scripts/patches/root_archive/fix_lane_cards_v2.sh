#!/usr/bin/env bash
# fix_lane_cards_v2.sh
#   Завершает начатый патч + чинит build-verification:
#     1. Удаляет orphan `"leather", "paper", "circuit", "mechanism"];`
#     2. Проверяет что нет других битых `[,` паттернов
#     3. npx vite build с ПРОВЕРКОЙ exit code (без ложного "✅ Build OK")
#     4. Проверяет, что dist/ реально содержит маркеры фикса
#     5. Deploy только если build успешен, deploy тоже проверяется
#
#   set -e в критичных местах. Backup в _patch_backups/lane-cards-fix-<ts>/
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
    -h|--help)   sed -n '2,15p' "$0"; exit 0 ;;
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

# ── 2. Показать текущие проблемные строки ─────────────────────────────
echo ""
echo "🔎 Текущее состояние (строки 420–425 AdminPanel):"
sed -n '420,425p' "$PANEL" | nl -ba -v 420 | sed 's/^/   /'

# ── 3. Удалить orphan ─────────────────────────────────────────────────
python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("src/modules/Admin/AdminPanel.tsx")
src = p.read_text()
orig = src

# 3a. Удаляем orphan `"leather", "paper", "circuit", "mechanism"];`
#     который мог остаться после `= [];\n`
orphan_after = re.compile(
    r'(const out: \{ key: string; title: string; detail: string; lane\?: number \}\[\] = \[\];\n)'
    r'[ \t]*"leather", "paper", "circuit", "mechanism"\];\n',
    re.MULTILINE,
)
new_src, n1 = orphan_after.subn(r'\1', src)

# 3b. Если 3a не нашёл — ищем orphan как отдельную строку везде
if n1 == 0:
    orphan_alone = re.compile(
        r'^[ \t]*"leather", "paper", "circuit", "mechanism"\];[ \t]*\n',
        re.MULTILINE,
    )
    new_src, n2 = orphan_alone.subn('', src)
    if n2:
        print(f"✅ 3b: удалён orphan-обособленно ({n2} шт.)")
        src = new_src
    else:
        print("ℹ️  3a/3b: orphan не найден — возможно уже удалён")
else:
    print(f"✅ 3a: удалён orphan после `[];` ({n1} шт.)")
    src = new_src

# 3c. Проверить на другие битые `[,`
#     Паттерн `[,<newline>` — валидный JS, но семантически битый; предупредим
broken_patterns = re.findall(r'\[\s*,\s*\n', src)
if broken_patterns:
    print(f"⚠️  Осталось {len(broken_patterns)} паттернов `[,<newline>` — просмотри вручную")
else:
    print("✅ 3c: других `[,<newline>` паттернов нет")

if src == orig:
    print("ℹ️  Изменений нет")
    sys.exit(0)

p.write_text(src)
print("✓ Файл записан")
PY

# ── 4. Sanity check синтаксиса (быстрый esbuild) ──────────────────────
echo ""
echo "🔎 Быстрая проверка синтаксиса (esbuild --no-bundle)..."
if ! npx esbuild "$PANEL" --loader=tsx --no-bundle > /dev/null 2>/tmp/_esb_err.txt; then
    echo "❌ Синтаксис всё ещё битый:"
    sed 's/^/   /' /tmp/_esb_err.txt | head -20
    echo ""
    echo "↩️  Откат из $BK"
    cp "$BK/AdminPanel.tsx.bak" "$PANEL"
    cp "$BK/LaneEmojiButton.tsx.bak" "$EMOJI"
    exit 1
fi
echo "✅ Синтаксис OK"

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

    # 5a. Проверка, что dist реально обновился
    echo ""
    echo "🔎 Проверка dist:"
    ASSET=$(ls -t dist/assets/index-*.js 2>/dev/null | head -1)
    if [[ -z "$ASSET" ]]; then
        echo "   ❌ dist/assets/index-*.js не найден"
        exit 1
    fi
    echo "   asset: $ASSET"

    if ! grep -q 'size-8 rounded-full' "$ASSET" 2>/dev/null; then
        echo "   ❌ Маркер нового LaneEmojiButton (size-8) НЕ в бандле"
        echo "   → build прошёл, но вы не задеплоите фикс."
        echo "   → проверь сборку вручную: npx vite build 2>&1 | tail -20"
        exit 1
    fi
    echo "   ✅ Маркер LaneEmojiButton (size-8) в бандле"

    if grep -q 'absolute top-3 right-3 z-30' "$ASSET" 2>/dev/null; then
        echo "   ⚠️  Старый класс (absolute top-3 right-3 z-30) ещё в бандле"
        echo "   → это баг в LaneEmojiButton.tsx, проверь вручную"
    else
        echo "   ✅ Старого absolute-класса нет"
    fi
fi

# ── 6. Deploy только если build OK ────────────────────────────────────
if [[ "$DEPLOY" == "1" ]]; then
    if [[ "$BUILD" != "1" ]]; then
        echo "⚠️  --deploy без build пропущен (deploy требует свежий dist)"
        exit 1
    fi
    echo ""
    echo "🚀 Deploy → 192.168.2.62..."
    if ! PROD_HOST=192.168.2.62 ./scripts/deploy.sh; then
        echo "❌ Deploy failed"
        exit 1
    fi
    echo "✅ Deployed"

    # 6a. Проверка, что прод отдаёт новый бандл
    echo ""
    echo "🔎 Проверка прода (192.168.2.62):"
    sleep 1
    PROD_ASSET=$(curl -s http://192.168.2.62:3000/tv/1 2>/dev/null | grep -oE '/assets/index-[A-Za-z0-9_-]+\.js' | head -1)
    if [[ -z "$PROD_ASSET" ]]; then
        echo "   ⚠️  Не удалось получить asset с прода — проверь вручную"
    else
        echo "   prod asset: $PROD_ASSET"
        if curl -s "http://192.168.2.62:3000${PROD_ASSET}" 2>/dev/null | grep -q 'size-8 rounded-full'; then
            echo "   ✅ Прод отдаёт новый бандл (size-8 есть)"
        else
            echo "   ❌ Прод отдаёт СТАРЫЙ бандл (size-8 нет)"
            echo "   → rsync не сработал, или SW-кеш на сервере"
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
5. В топ-правом углу карточки — круглая кнопка 😀 (size-8, без текста «Реакции»)
6. Клик по 😀 → модалка «Эмодзи на TV»
7. Клик по карточке (не кнопка) → detail-модалка
8. Шестерёнки нет (она дублировала клик по карточке)

Если всё ещё видишь «Реакции» текстом или две кнопки в углу — значит
браузер держит старый SW. Unregister + Clear site data + Ctrl+Shift+R.
════════════════════════════════════════════════════════════════════
EOF
