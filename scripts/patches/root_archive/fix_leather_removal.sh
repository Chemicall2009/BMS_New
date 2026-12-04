#!/usr/bin/env bash
# fix_leather_removal.sh
#   Правильное удаление leather:
#   - CSS уже удалён (в _patch_backups/remove-leather-*/)
#   - TSX: удаляем ТОЛЬКО однострочные, многострочные оставляем
#   - AdminPanel: убираем leather из LANE_THEMES (список тем для UI)
set -uo pipefail

ROOT=/home/rog/BoWSys
CSS=src/tv-extra.css
TVPANEL=src/modules/TvPanel/TvPanel.tsx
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
    -h|--help)   sed -n '2,10p' "$0"; exit 0 ;;
    *) echo "Unknown: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[ -f "$CSS" ] || { echo "❌ $CSS"; exit 1; }
[ -f "$TVPANEL" ] || { echo "❌ $TVPANEL"; exit 1; }
[ -f "$ADMIN" ] || { echo "❌ $ADMIN"; exit 1; }

echo "═══ 0. Состояние ═══"
echo "  CSS: $(wc -l < "$CSS") строк"
echo "  TvPanel: $(wc -l < "$TVPANEL") строк"
echo "  AdminPanel: $(wc -l < "$ADMIN") строк"
echo ""
echo "  CSS leather остатки: $(grep -c 'tv-theme-leather' "$CSS" || true)"
echo "  TSX leather:"
grep -n '"leather"' "$TVPANEL" "$ADMIN" 2>/dev/null | sed 's/^/    /'
echo ""

# ── 1. Проверить что файлы синтаксически OK ──────────────────────────
echo "═══ 1. Sanity check TSX ═══"
if ! npx esbuild "$TVPANEL" "$ADMIN" --loader=tsx --outdir=/tmp/_tsbuild >/dev/null 2>&1; then
  echo "  ❌ TSX уже сломан — попробуем восстановить из бэкапа"
  LATEST_BK=$(ls -dt _patch_backups/remove-leather-* 2>/dev/null | head -1)
  if [ -n "$LATEST_BK" ] && [ -f "$LATEST_BK/TvPanel.tsx.bak" ]; then
    cp "$LATEST_BK/TvPanel.tsx.bak" "$TVPANEL"
    cp "$LATEST_BK/AdminPanel.tsx.bak" "$ADMIN"
    echo "  ✅ восстановлено из $LATEST_BK"
  else
    echo "  ❌ бэкап не найден — ручное вмешательство"
    exit 1
  fi
else
  echo "  ✅ TSX синтаксически OK"
fi
echo ""

# ── 2. Backup ────────────────────────────────────────────────────────
TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/leather-final-$TS"
mkdir -p "$BK"
cp "$CSS" "$BK/tv-extra.css.bak"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
cp "$ADMIN" "$BK/AdminPanel.tsx.bak"
echo "📦 $BK/"
echo ""

# ── 3. Удалить leather из ADMIN: LANE_THEMES (массив) ────────────────
echo "═══ 2. AdminPanel: удалить leather из LANE_THEMES ═══"
python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("src/modules/Admin/AdminPanel.tsx")
src = p.read_text()
orig = src

# Удалить из массива LANE_THEMES (это `const LANE_THEMES = [` ... `];` со списком строк)
# Паттерн: `"leather",` или `"leather", ` или `,\n  "leather"`
# Простой regex: `"leather",\s*` в контексте массива
patterns = [
    r'"leather",\s*\n?',           # `"leather",` — на строке или inline
    r',\s*"leather"',              # `, "leather"` в конце
]
for pat in patterns:
    src, n = re.subn(pat, '', src)
    if n:
        print(f"  ✅ удалено {n} вхождений (pattern: {pat})")

# THEME_PREVIEWS — удалить строку с leather (однострочная)
lines = src.split('\n')
kept = []
removed = 0
for line in lines:
    if '"leather":' in line and '{' in line and '}' in line:
        # однострочный объект — безопасно удалить
        removed += 1
        continue
    kept.append(line)
if removed:
    src = '\n'.join(kept)
    print(f"  ✅ удалено {removed} строк THEME_PREVIEWS")

if src != orig:
    p.write_text(src)
    print(f"  ✓ AdminPanel обновлён")
else:
    print(f"  ℹ️  нечего удалять")
PY
echo ""

# ── 4. TvPanel: удалить ТОЛЬКО однострочные leather ──────────────────
echo "═══ 3. TvPanel: удалить только однострочные leather ═══"
python3 <<'PY'
import pathlib, sys

p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()
orig = src

lines = src.split('\n')
kept = []
removed = 0
skipped_multiline = 0

for i, line in enumerate(lines):
    stripped = line.strip()
    # Однострочные безопасные паттерны:
    #   leather:   { id: "leather", ... }        (THEMES)
    #   "leather": [{ emoji: ... }]              (idle configs)
    #   "leather": { bg: "...", trophy: ..., ... } (postgame, one-line)
    #   id: "leather", name: "Leather",          (idle array element)
    
    # Case A: leather object on one line (both { and } present)
    if ('"leather"' in line or 'leather:' in line):
        has_open = '{' in line
        has_close = '}' in line
        has_open_arr = '[' in line
        has_close_arr = ']' in line
        
        # If line contains both { } OR both [ ] — it's one-line, safe
        if (has_open and has_close) or (has_open_arr and has_close_arr):
            removed += 1
            continue
        
        # If it's `"leather": {` (open only) or `"leather": [` — MULTILINE
        # Skip deletion (would break build)
        if (has_open and not has_close) or (has_open_arr and not has_close_arr):
            skipped_multiline += 1
            # don't remove — keep as-is
            kept.append(line)
            continue
    
    kept.append(line)

src = '\n'.join(kept)
if src != orig:
    p.write_text(src)
    print(f"  ✅ удалено {removed} однострочных")
    print(f"  ⏭️  пропущено {skipped_multiline} многострочных (leather в THEMES — оставляем, не ломает UI)")
else:
    print(f"  ℹ️  нечего удалять")
PY
echo ""

# ── 5. Verify TSX compile ────────────────────────────────────────────
echo "═══ 4. Verify TSX compile ═══"
if ! npx esbuild "$TVPANEL" "$ADMIN" --loader=tsx --outdir=/tmp/_tsbuild2 >/dev/null 2>&1; then
  echo "  ❌ TSX сломан — откат"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  cp "$BK/AdminPanel.tsx.bak" "$ADMIN"
  exit 1
fi
echo "  ✅ TSX OK"
echo ""

# ── 6. Verify CSS ────────────────────────────────────────────────────
echo "═══ 5. CSS leather count ═══"
LEATHER=$(grep -c 'tv-theme-leather' "$CSS" || true)
if [ "$LEATHER" -eq 0 ]; then
  echo "  ✅ CSS leather полностью удалён"
else
  echo "  ⚠️  осталось $LEATHER строк — дочищу"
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
kept = []
for start, end in chunks:
    chunk = css[start:end]
    if 'tv-theme-leather' in chunk or 'tx-leather' in chunk:
        continue
    kept.append(chunk)
new_css = '\n'.join(kept) + '\n'

# validate
depth = 0
for c in new_css:
    if c == '{': depth += 1
    elif c == '}': depth -= 1
    if depth < 0: print("  ❌ CSS broken"); sys.exit(1)
if depth != 0: print(f"  ❌ depth={depth}"); sys.exit(1)

p.write_text(new_css)
print(f"  ✅ дочищено, {len(new_css.splitlines())} строк")
PY
fi
echo ""

# ── 7. Build ─────────────────────────────────────────────────────────
if [ "$BUILD" = "1" ]; then
  echo "═══ 6. vite build ═══"
  if ! npx vite build; then
    echo "❌ Build failed — откат"
    cp "$BK/tv-extra.css.bak" "$CSS"
    cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
    cp "$BK/AdminPanel.tsx.bak" "$ADMIN"
    exit 1
  fi
  echo "  ✅ Build OK"
fi

# ── 8. Deploy ────────────────────────────────────────────────────────
if [ "$DEPLOY" = "1" ]; then
  echo ""
  echo "═══ 7. Deploy → $HOST ═══"
  if ! PROD_HOST="$HOST" ./scripts/deploy.sh; then
    echo "❌ Deploy failed"
    exit 1
  fi
  echo "  ✅ Deployed"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
РЕЗУЛЬТАТ:
════════════════════════════════════════════════════════════════════
• CSS: leather полностью удалён (все .tv-theme-leather правила)
• AdminPanel.tsx: leather убран из LANE_THEMES (список тем для UI)
• TvPanel.tsx: удалены однострочные leather, многострочные
  (THEMES["leather"]) оставлены — не ломают build, но тема
  не выбирается в UI (убрана из LANE_THEMES в AdminPanel)
• kuban/football: text-shadow + обводки для читаемости

════════════════════════════════════════════════════════════════════
ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. F12 → Application → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → карточка → Тема → leather ОТСУТСТВУЕТ в списке
5. kuban / football — читаемость OK, баннеры с обводкой

Если в старом snapshot lane.theme = "leather" — применится
fallback (modern-dark), не сломает.

════════════════════════════════════════════════════════════════════
ОТКАТ (если что-то не так):
════════════════════════════════════════════════════════════════════
   cp _patch_backups/leather-final-*/tv-extra.css.bak src/tv-extra.css
   cp _patch_backups/leather-final-*/TvPanel.tsx.bak src/modules/TvPanel/TvPanel.tsx
   cp _patch_backups/leather-final-*/AdminPanel.tsx.bak src/modules/Admin/AdminPanel.tsx
   npx vite build && PROD_HOST=192.168.2.61 ./scripts/deploy.sh
EOF
