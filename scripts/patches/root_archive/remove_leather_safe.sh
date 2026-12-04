#!/usr/bin/env bash
set -uo pipefail

ROOT=/home/rog/BoWSys
CSS=src/tv-extra.css
ADMIN=src/modules/Admin/AdminPanel.tsx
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
[ -f "$CSS" ] || { echo "❌ $CSS"; exit 1; }
[ -f "$ADMIN" ] || { echo "❌ $ADMIN"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/remove-leather-safe-$TS"
mkdir -p "$BK"
cp "$CSS" "$BK/tv-extra.css.bak"
cp "$ADMIN" "$BK/AdminPanel.tsx.bak"
echo "📦 $BK/"

# ── 1. Удаление leather из CSS ────────────────────────────────────────
echo "═══ 1. CSS: удаление leather ═══"
python3 <<'PY'
import pathlib, sys
p = pathlib.Path("src/tv-extra.css")
css = p.read_text()

def split_top_level(css):
    chunks = []
    i, n = 0, len(css)
    while i < n:
        j = i
        while j < n:
            if css[j] in ' \t\n\r': j += 1
            elif j+1 < n and css[j:j+2] == '/*':
                end = css.find('*/', j+2)
                if end < 0: chunks.append((i, n)); return chunks
                j = end + 2
            else: break
        if j >= n: break
        start = j; k = j; prelude_end = -1
        in_str = False; s_char = ''
        while k < n:
            c = css[k]
            if in_str:
                if c == s_char and (k == 0 or css[k-1] != '\\'): in_str = False
                k += 1
            elif c in ('"', "'"): in_str = True; s_char = c; k += 1
            elif c == '{': prelude_end = k; break
            elif c == ';': prelude_end = k + 1; break
            else: k += 1
        if prelude_end < 0: chunks.append((i, n)); break
        if css[prelude_end-1] == ';':
            chunks.append((i, prelude_end)); i = prelude_end; continue
        depth = 0; j = prelude_end
        in_str = False; s_char = ''
        while j < n:
            c = css[j]
            if in_str:
                if c == s_char and (j == 0 or css[j-1] != '\\'): in_str = False
                j += 1
            elif c in ('"', "'"): in_str = True; s_char = c; j += 1
            elif c == '{': depth += 1; j += 1
            elif c == '}':
                depth -= 1; j += 1
                if depth == 0: chunks.append((i, j)); i = j; break
            else: j += 1
        else: chunks.append((i, n)); break
    return chunks

chunks = split_top_level(css)
kept = []; dropped = 0
for start, end in chunks:
    chunk = css[start:end]
    if 'tv-theme-leather' in chunk or 'tx-leather' in chunk:
        dropped += 1
        continue
    kept.append(chunk)
new_css = '\n'.join(kept) + '\n'

# validate
depth = 0; in_str = False; s_char = ''
i, n = 0, len(new_css)
while i < n:
    c = new_css[i]
    if in_str:
        if c == s_char and (i == 0 or new_css[i-1] != '\\'): in_str = False
        i += 1
    elif c in ('"', "'"): in_str = True; s_char = c; i += 1
    elif i+1 < n and new_css[i:i+2] == '/*':
        end = new_css.find('*/', i+2)
        if end < 0: print("❌ comment"); sys.exit(1)
        i = end + 2
    elif c == '{': depth += 1; i += 1
    elif c == '}':
        depth -= 1
        if depth < 0: print("❌ extra }"); sys.exit(1)
        i += 1
    else: i += 1
if depth != 0: print(f"❌ depth={depth}"); sys.exit(1)

p.write_text(new_css)
print(f"  ✅ Удалено {dropped} блоков")
PY

if [ $? -ne 0 ]; then
  echo "❌ CSS failed"
  exit 1
fi

# ── 2. Удаление leather из AdminPanel ────────────────────────────────
echo "═══ 2. AdminPanel: удаление leather ═══"
python3 <<'PY'
import pathlib
p = pathlib.Path("src/modules/Admin/AdminPanel.tsx")
src = p.read_text()
orig = src

# Удаляем из массива LANE_THEMES
src = src.replace('"leather", ', '')
src = src.replace('"leather",', '')

# Удаляем однострочный THEME_PREVIEWS
lines = src.split('\n')
kept = []
removed = 0
for line in lines:
    if '"leather":' in line and '{' in line and '}' in line:
        removed += 1
        continue
    kept.append(line)
if removed:
    src = '\n'.join(kept)

if src == orig:
    print("  ℹ️  AdminPanel уже без leather")
else:
    p.write_text(src)
    print(f"  ✅ AdminPanel обновлён")
PY

# ── 3. Build ─────────────────────────────────────────────────────────
if [ "$BUILD" = "1" ]; then
  echo ""
  echo "═══ 3. vite build ═══"
  if ! npx vite build; then
    echo "❌ Build failed — откат"
    cp "$BK/tv-extra.css.bak" "$CSS"
    cp "$BK/AdminPanel.tsx.bak" "$ADMIN"
    exit 1
  fi
  echo "  ✅ Build OK"
fi

if [ "$DEPLOY" = "1" ]; then
  echo ""
  echo "═══ 4. Deploy → $HOST ═══"
  if ! PROD_HOST="$HOST" ./scripts/deploy.sh; then
    echo "❌ Deploy failed"
    exit 1
  fi
  echo "  ✅ Deployed"
fi

echo ""
echo "═══════════════════════════════════════════════════════════════"
echo "  ГОТОВО"
echo "═══════════════════════════════════════════════════════════════"
echo "  Leather удалена из CSS и AdminPanel."
echo "  TvPanel.tsx не тронут."
echo ""
echo "  Проверка: F12 → Unregister SW → Clear site data → Ctrl+Shift+R"
echo "  /admin → Тема → leather отсутствует в списке"
