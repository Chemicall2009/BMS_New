#!/usr/bin/env bash
# remove_emoji_preview.sh
#   Удаляет функциональность превью из LaneEmojiButton.tsx:
#     - state `const [preview, setPreview] = useState<...>(null)`
#     - useEffect, который его сбрасывает
#     - все setPreview(...) вызовы (standalone + inline в стрелочных)
#     - JSX-блоки {preview && (...)} (multiline, brace-balanced)
#
#   Идемпотентен. Бэкап в _patch_backups/remove-preview-<ts>/
set -euo pipefail

ROOT=/home/rog/BoWSys
FILE=src/modules/Admin/LaneEmojiButton.tsx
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
[[ -f "$FILE" ]] || { echo "❌ $FILE not found" >&2; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/remove-preview-$TS"
mkdir -p "$BK"
cp "$FILE" "$BK/LaneEmojiButton.tsx.bak"
echo "📦 Backup → $BK/LaneEmojiButton.tsx.bak"

python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("src/modules/Admin/LaneEmojiButton.tsx")
src = p.read_text()
orig = src
report = []

# ── 1. State declaration ─────────────────────────────────────────────
m = re.search(
    r'\n[ \t]*const\s+\[\s*preview\s*,\s*setPreview\s*\]\s*=\s*useState<[^;]*>\(null\);\s*',
    src,
)
if m:
    src = src[:m.start()] + '\n' + src[m.end():]
    report.append("state declaration")

# ── 2. useEffect that resets preview ─────────────────────────────────
m = re.search(
    r'\n[ \t]*useEffect\(\s*\(\s*\)\s*=>\s*\{[^}]*setPreview\(\s*null\s*\)[^}]*\}\s*,\s*\[\s*open\s*\]\s*\);\s*',
    src,
)
if m:
    src = src[:m.start()] + '\n' + src[m.end():]
    report.append("useEffect reset")

# ── 3. All setPreview(...) calls, standalone + inline ────────────────
src, n_calls = re.subn(r'setPreview\([^;]*\);\s*', '', src)
if n_calls:
    report.append(f"{n_calls} setPreview() call(s)")

# ── 4. JSX {preview && (...)} block(s), brace-balanced ───────────────
def remove_jsx_blocks(src):
    removed = 0
    while True:
        m = re.search(r'\{preview\s*&&', src)
        if not m:
            break
        start = m.start()
        depth = 0
        i = start
        in_str = False
        s_char = ''
        end_pos = None
        while i < len(src):
            c = src[i]
            if in_str:
                if c == s_char and (i == 0 or src[i-1] != '\\'):
                    in_str = False
            elif c in ('"', "'", '`'):
                in_str = True
                s_char = c
            elif c == '{':
                depth += 1
            elif c == '}':
                depth -= 1
                if depth == 0:
                    end_pos = i + 1
                    break
            i += 1
        if end_pos is None:
            break  # unterminated — bail, report below
        j = end_pos
        while j < len(src) and src[j] in ' \t\n':
            j += 1
        src = src[:start] + src[j:]
        removed += 1
    return src, removed

src, n_jsx = remove_jsx_blocks(src)
if n_jsx:
    report.append(f"{n_jsx} JSX preview block(s)")

if src == orig:
    print("ℹ️  ничего не изменилось — уже без preview?")
    sys.exit(0)

p.write_text(src)
print("✅ Удалено:")
for r in report:
    print(f"   - {r}")
PY

echo ""
echo "🔎 Diff:"
diff -u "$BK/LaneEmojiButton.tsx.bak" "$FILE" | sed 's/^/   /' || true

echo ""
echo "🔎 Orphan check (grep — должно быть пусто):"
ORPH=$(grep -n -E 'preview|setPreview' "$FILE" || true)
if [[ -z "$ORPH" ]]; then
    echo "   ✓ нет упоминаний preview"
else
    echo "$ORPH" | sed 's/^/   /'
    echo ""
    echo "   ⚠️  Остались упоминания. Возможно:"
    echo "      - comment (можно оставить)"
    echo "      - {preview ? ... : ...} (не &&-форма) — удали вручную"
    echo "      - preview в className / строке — не связано с state"
fi

echo ""
echo "🔎 Синтаксис (tsc --noEmit, только этот файл):"
# Быстрая проверка, что JSX/TS не сломались
if npx --no-install tsc --noEmit --skipLibCheck --jsx react-jsx \
   --esModuleInterop --moduleResolution bundler --module esnext \
   --target es2022 --allowJs --strict false 2>/dev/null "$FILE" 2>&1 | head -10; then
    echo "   (tsc не выявил ошибок или недоступен)"
fi

# ── 5. Build / Deploy ────────────────────────────────────────────────
if [[ "$BUILD" == "1" ]]; then
    echo ""
    echo "🏗️  vite build ..."
    npx vite build
    echo "✅ Build OK"
fi

if [[ "$DEPLOY" == "1" ]]; then
    echo ""
    echo "🚀 Deploy → 192.168.2.62 ..."
    PROD_HOST=192.168.2.62 ./scripts/deploy.sh
    echo "✅ Deployed"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. /admin → карточка дорожки → «Реакции»
2. Клик по эмодзи → должен сразу отправиться (без зелёного превью)
3. На TV /tv/N должен мигнуть эмодзи
4. Ошибка (если есть) — крупный баннер под tabs
5. F12 → Network → POST /api/system/tv/... → 200

Если превью где-то осталось (grep найдёт) — пришли его вывод:
   grep -n 'preview' src/modules/Admin/LaneEmojiButton.tsx
EOF
