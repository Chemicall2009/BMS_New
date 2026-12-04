#!/usr/bin/env bash
# remove_leather_fix_contrast.sh
#   1. Удаляет тему "leather" полностью (CSS + все объекты в TSX)
#   2. Аудит + фикс читаемости в kuban/football
#      - text-shadow на весь текст
#      - форсированные цвета для контраста
#      - -webkit-text-stroke для баннеров
#
#   --dry-run : только анализ (не менять)
#   --deploy  : build + deploy
set -uo pipefail

ROOT=/home/rog/BoWSys
CSS=src/tv-extra.css
TVPANEL=src/modules/TvPanel/TvPanel.tsx
ADMIN=src/modules/Admin/AdminPanel.tsx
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
    -h|--help)   sed -n '2,14p' "$0"; exit 0 ;;
    *) echo "Unknown: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[ -f "$CSS" ] || { echo "❌ $CSS"; exit 1; }
[ -f "$TVPANEL" ] || { echo "❌ $TVPANEL"; exit 1; }
[ -f "$ADMIN" ] || { echo "❌ $ADMIN"; exit 1; }

echo "═══════════════════════════════════════════════════════════════"
echo "  АНАЛИЗ ТЕКУЩЕГО СОСТОЯНИЯ"
echo "═══════════════════════════════════════════════════════════════"
echo ""

echo "═══ 1. Файлы ═══"
echo "  $CSS: $(wc -l < "$CSS") строк"
echo "  $TVPANEL: $(wc -l < "$TVPANEL") строк"
echo "  $ADMIN: $(wc -l < "$ADMIN") строк"
echo ""

echo "═══ 2. Упоминания 'leather' ═══"
echo "  CSS блоки:"
grep -n 'tv-theme-leather' "$CSS" | head -5 | sed 's/^/    /'
LEATHER_CSS=$(grep -c 'tv-theme-leather' "$CSS" || true)
echo "  итого: $LEATHER_CSS строк"
echo ""
echo "  TvPanel.tsx:"
grep -n '"leather"' "$TVPANEL" | sed 's/^/    /'
echo "  AdminPanel.tsx:"
grep -n '"leather"' "$ADMIN" | sed 's/^/    /'
echo ""

echo "═══ 3. Kuban CSS (текущее) ═══"
grep -n 'tv-theme-kuban' "$CSS" | head -20 | sed 's/^/    /'
echo "  всего: $(grep -c 'tv-theme-kuban' "$CSS" || true) строк"
echo ""

echo "═══ 4. Football CSS (текущее) ═══"
grep -n 'tv-theme-football' "$CSS" | head -20 | sed 's/^/    /'
echo "  всего: $(grep -c 'tv-theme-football' "$CSS" || true) строк"
echo ""

echo "═══ 5. Kuban/FB — проблемные цвета (без text-shadow) ═══"
python3 <<'PY'
import re, pathlib
css = pathlib.Path("src/tv-extra.css").read_text()
for theme in ["kuban", "football"]:
    print(f"\n  [{theme}]")
    idx = 0
    blocks = []
    while True:
        pos = css.find(f".tv-theme-{theme}", idx)
        if pos < 0: break
        brace = css.find("{", pos)
        if brace < 0: break
        # check if before any depth 1
        depth = 0
        for c in css[:pos]:
            if c == "{": depth += 1
            elif c == "}": depth -= 1
        if depth > 0:
            idx = brace + 1
            continue
        # find matching }
        j = brace; d = 0; end = -1
        while j < len(css):
            if css[j] == "{": d += 1
            elif css[j] == "}":
                d -= 1
                if d == 0: end = j + 1; break
            j += 1
        if end < 0: break
        blocks.append(css[pos:end])
        idx = end
    # look for text color rules without text-shadow
    for i, b in enumerate(blocks):
        prelude = b.split("{")[0].strip()
        has_color = "color:" in b or "color:" in b
        has_shadow = "text-shadow" in b or "-webkit-text-stroke" in b
        if has_color and not has_shadow:
            print(f"    ⚠️  {prelude}")
            # find color line
            for line in b.split("\n"):
                if "color:" in line and "background" not in line:
                    print(f"        {line.strip()}")
                    break
PY
echo ""

if [ "$DRY" = "1" ]; then
  echo "═══════════════════════════════════════════════════════════════"
  echo "  DRY RUN — ничего не изменено"
  echo "═══════════════════════════════════════════════════════════════"
  echo ""
  echo "  Будет сделано:"
  echo "    1. Удалить $LEATHER_CSS строк leather из CSS"
  echo "    2. Удалить 'leather' из TvPanel.tsx и AdminPanel.tsx"
  echo "    3. Append: text-shadow + форсированные цвета для kuban/football"
  echo ""
  echo "  Для применения: ./remove_leather_fix_contrast.sh"
  echo "  Для применения + deploy: ./remove_leather_fix_contrast.sh --deploy"
  exit 0
fi

echo "═══════════════════════════════════════════════════════════════"
echo "  ПРИМЕНЕНИЕ"
echo "═══════════════════════════════════════════════════════════════"
echo ""

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/remove-leather-$TS"
mkdir -p "$BK"
cp "$CSS" "$BK/tv-extra.css.bak"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
cp "$ADMIN" "$BK/AdminPanel.tsx.bak"
echo "📦 Backup → $BK/"
echo ""

# ── 1. Remove leather from CSS ────────────────────────────────────────
echo "═══ 1. Удаление leather из CSS ═══"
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
        if end < 0: print("  ❌ CSS"); sys.exit(1)
        i = end + 2
    elif c == '{': depth += 1; i += 1
    elif c == '}':
        depth -= 1
        if depth < 0: print("  ❌ CSS"); sys.exit(1)
        i += 1
    else: i += 1
if depth != 0: print(f"  ❌ CSS depth={depth}"); sys.exit(1)

p.write_text(new_css)
print(f"  ✅ Dropped {dropped} chunks, file: {len(new_css.splitlines())} lines")
print(f"  ✅ balanced")
PY

if [ $? -ne 0 ]; then
  echo "❌ failed, restoring"
  cp "$BK/tv-extra.css.bak" "$CSS"
  exit 1
fi

# ── 2. Remove leather from TSX ────────────────────────────────────────
echo ""
echo "═══ 2. Удаление 'leather' из TSX ═══"
python3 <<'PY'
import pathlib, re

files = [
    ("src/modules/TvPanel/TvPanel.tsx", "TvPanel"),
    ("src/modules/Admin/AdminPanel.tsx", "AdminPanel"),
]
removed_total = 0
for path, name in files:
    p = pathlib.Path(path)
    src = p.read_text()
    orig = src
    # Remove lines containing "leather" as a string literal + ":" (object property / array item)
    # Pattern: lines like `"leather": ...` or `"leather",`
    lines = src.split('\n')
    kept = []
    removed = 0
    for line in lines:
        # Match line with "leather" as object key or array item
        if re.search(r'"leather"\s*:', line) or re.search(r'"leather"\s*,?\s*$', line.strip()):
            removed += 1
            continue
        kept.append(line)
    src = '\n'.join(kept)
    if src != orig:
        p.write_text(src)
        print(f"  ✅ {name}: удалено {removed} строк с 'leather'")
        removed_total += removed
    else:
        print(f"  ℹ️  {name}: ничего не найдено (или уже удалено)")

# Also remove from LANE_THEMES array specifically
admin = pathlib.Path("src/modules/Admin/AdminPanel.tsx")
src = admin.read_text()
if '"leather",' in src:
    src = src.replace('"leather", ', '').replace('"leather",', '').replace(', "leather"', '')
    admin.write_text(src)
    print(f"  ✅ AdminPanel: убран 'leather' из inline arrays")
PY

# ── 3. Append contrast fix for kuban/football ─────────────────────────
echo ""
echo "═══ 3. Append: контраст для kuban/football ═══"

cat >> "$CSS" <<'CSS_EOF'

/* ═══════════════════════════════════════════════════════════════════
   READABILITY BOOST v1 — kuban & football
   Универсальный text-shadow + форсированные цвета для читаемости.
   ═══════════════════════════════════════════════════════════════════ */

/* ─── KUBAН: тёмный текст на золотом фоне + сильный shadow ─── */
.tv-theme-kuban header .text-3xl,
.tv-theme-kuban header .text-2xl,
.tv-theme-kuban header .text-xl {
  color: #ffffff !important;
  text-shadow: 0 2px 4px rgba(0,0,0,0.95), 0 0 12px rgba(0,0,0,0.7) !important;
  font-weight: 900 !important;
}

.tv-theme-kuban .tv-score-table tbody td {
  color: #ffffff !important;
  text-shadow: 0 1px 3px rgba(0,0,0,0.95), 0 0 8px rgba(0,0,0,0.6) !important;
  font-weight: 700 !important;
}

.tv-theme-kuban .tv-score-table thead th {
  color: #0d3d1f !important;
  background-color: #ffd700 !important;
  text-shadow: none !important;
  font-weight: 900 !important;
}

.tv-theme-kuban .tv-row-current {
  background-color: rgba(255,215,0,0.25) !important;
  border-left: 3px solid #ffd700 !important;
}

.tv-theme-kuban .tv-row-current tbody td,
.tv-theme-kuban .tv-row-current td {
  color: #ffd700 !important;
  text-shadow: 0 1px 3px rgba(0,0,0,1), 0 0 8px rgba(0,0,0,0.8) !important;
}

.tv-theme-kuban .tv-timer {
  color: #0d3d1f !important;
  background-color: #ffd700 !important;
  text-shadow: none !important;
  font-weight: 900 !important;
}

.tv-theme-kuban [class*="ticker"] {
  color: #ffffff !important;
  text-shadow: 0 1px 2px rgba(0,0,0,0.95) !important;
  background-color: #0d3d1f !important;
}

.tv-theme-kuban .tv-ball-indicator {
  color: #ffffff !important;
  text-shadow: 0 1px 2px rgba(0,0,0,0.9) !important;
  font-weight: 900 !important;
}

.tv-theme-kuban .tv-ball-indicator.tv-ball-bonus {
  background-color: #ffd700 !important;
  color: #0d3d1f !important;
  text-shadow: none !important;
}

/* Баннеры — белый текст с чёрной обводкой */
.tv-theme-kuban [class*="tv-banner-"] {
  color: #ffffff !important;
  -webkit-text-stroke: 2px rgba(0,0,0,0.92) !important;
  paint-order: stroke fill !important;
  text-shadow: 0 2px 6px rgba(0,0,0,0.95), 0 0 24px rgba(0,0,0,0.8) !important;
  font-weight: 900 !important;
}

/* ─── FOOTBALL: белый текст на тёмно-зелёном + обводка ─── */
.tv-theme-football header .text-3xl,
.tv-theme-football header .text-2xl,
.tv-theme-football header .text-xl {
  color: #ffffff !important;
  text-shadow: 0 2px 4px rgba(0,0,0,0.95), 0 0 12px rgba(0,0,0,0.7) !important;
  font-weight: 900 !important;
}

.tv-theme-football .tv-score-table tbody td {
  color: #ffffff !important;
  text-shadow: 0 1px 3px rgba(0,0,0,0.95), 0 0 8px rgba(0,0,0,0.6) !important;
  font-weight: 700 !important;
}

.tv-theme-football .tv-score-table thead th {
  color: #ffffff !important;
  background-color: rgba(10,40,16,0.95) !important;
  text-shadow: 0 1px 2px rgba(0,0,0,0.95) !important;
  font-weight: 900 !important;
}

.tv-theme-football .tv-row-current {
  background-color: rgba(0,230,118,0.2) !important;
  border-left: 3px solid #00e676 !important;
}

.tv-theme-football .tv-row-current td {
  color: #00e676 !important;
  text-shadow: 0 1px 3px rgba(0,0,0,1), 0 0 8px rgba(0,0,0,0.8) !important;
}

.tv-theme-football .tv-timer {
  color: #0a2810 !important;
  background-color: #00e676 !important;
  text-shadow: none !important;
  font-weight: 900 !important;
}

.tv-theme-football [class*="ticker"] {
  color: #ffffff !important;
  text-shadow: 0 1px 2px rgba(0,0,0,0.95) !important;
  background-color: #0a2810 !important;
}

.tv-theme-football .tv-ball-indicator {
  color: #ffffff !important;
  text-shadow: 0 1px 2px rgba(0,0,0,0.9) !important;
  font-weight: 900 !important;
}

.tv-theme-football .tv-ball-indicator.tv-ball-1 {
  background-color: #00e676 !important;
  color: #0a2810 !important;
  text-shadow: none !important;
}

.tv-theme-football .tv-ball-indicator.tv-ball-2 {
  background-color: #ffd700 !important;
  color: #0a2810 !important;
  text-shadow: none !important;
}

.tv-theme-football .tv-ball-indicator.tv-ball-bonus {
  background-color: #dc2626 !important;
  color: #ffffff !important;
  text-shadow: 0 1px 2px rgba(0,0,0,0.9) !important;
}

/* Баннеры — белый с чёрной обводкой */
.tv-theme-football [class*="tv-banner-"] {
  color: #ffffff !important;
  -webkit-text-stroke: 2px rgba(0,0,0,0.92) !important;
  paint-order: stroke fill !important;
  text-shadow: 0 2px 6px rgba(0,0,0,0.95), 0 0 24px rgba(0,0,0,0.8) !important;
  font-weight: 900 !important;
}
CSS_EOF

echo "  ✅ added"
echo ""

# ── 4. Validate ───────────────────────────────────────────────────────
echo "═══ 4. Validation ═══"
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
        if end < 0: print("  ❌ comment"); sys.exit(1)
        i = end + 2
    elif c == '{': depth += 1; i += 1
    elif c == '}':
        depth -= 1
        if depth < 0: print("  ❌ extra }"); sys.exit(1)
        i += 1
    else: i += 1
if depth != 0: print(f"  ❌ depth={depth}"); sys.exit(1)
print("  ✅ CSS balanced")
PY

# ── 5. Build ─────────────────────────────────────────────────────────
if [ "$BUILD" = "1" ]; then
  echo ""
  echo "═══ 5. vite build ═══"
  if ! npx vite build; then
    echo "❌ Build failed — restoring all"
    cp "$BK/tv-extra.css.bak" "$CSS"
    cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
    cp "$BK/AdminPanel.tsx.bak" "$ADMIN"
    exit 1
  fi
  echo "  ✅ Build OK"

  echo ""
  echo "═══ 6. Bundle check ═══"
  BUNDLE=$(ls -t dist/assets/index-*.js 2>/dev/null | head -1)
  if [ -n "$BUNDLE" ]; then
    if grep -q 'tv-theme-leather' "$BUNDLE"; then
      echo "  ⚠️  'leather' ещё в JS-бандле"
    else
      echo "  ✅ 'leather' отсутствует в JS"
    fi
  fi
  BUNDLE_CSS=$(ls -t dist/assets/index-*.css 2>/dev/null | head -1)
  if [ -n "$BUNDLE_CSS" ]; then
    if grep -q 'tv-theme-leather' "$BUNDLE_CSS"; then
      echo "  ⚠️  'leather' ещё в CSS-бандле"
    else
      echo "  ✅ 'leather' отсутствует в CSS"
    fi
    if grep -q 'READABILITY BOOST' "$BUNDLE_CSS"; then
      echo "  ✅ READABILITY BOOST в бандле"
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
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ЧТО СДЕЛАНО:
════════════════════════════════════════════════════════════════════
1. Удалена тема "leather" из:
   • src/tv-extra.css (все CSS-правила)
   • src/modules/TvPanel/TvPanel.tsx (THEMES, POSTGAME_CONFIGS, etc.)
   • src/modules/Admin/AdminPanel.tsx (LANE_THEMES, THEME_PREVIEWS)

2. Улучшена читаемость в темах:
   • KUBAН (🌾): тёмный текст на золотом header, белый на зелёном,
     text-shadow на всей таблице, -webkit-text-stroke на баннерах
   • FOOTBALL (⚽): белый на зелёном + тёмные header/timer,
     text-shadow на таблице, -webkit-text-stroke на баннерах

════════════════════════════════════════════════════════════════════
ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. F12 → Application → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → карточка → Тема → убедиться, что "leather" НЕТ в списке
5. Выбрать "kuban" → /tv/1 → смотреть читаемость
6. Выбрать "football" → /tv/1 → смотреть читаемость
7. Триггернуть баннер (симуляция броска) → проверить обводку

════════════════════════════════════════════════════════════════════
ОТКАТ:
════════════════════════════════════════════════════════════════════
   cp _patch_backups/remove-leather-*/tv-extra.css.bak src/tv-extra.css
   cp _patch_backups/remove-leather-*/TvPanel.tsx.bak src/modules/TvPanel/TvPanel.tsx
   cp _patch_backups/remove-leather-*/AdminPanel.tsx.bak src/modules/Admin/AdminPanel.tsx
   npx vite build && PROD_HOST=192.168.2.61 ./scripts/deploy.sh
EOF
