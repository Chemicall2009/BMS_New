#!/usr/bin/env bash
# fix_leather_v33.sh — bulletproof minimal leather
# Удаляет ВСЕ .tv-theme-leather правила, добавляет ТОЛЬКО цвета и шрифты.
# Никаких position, ::before, contain, isolation, анимаций.
set -uo pipefail

ROOT=/home/rog/BoWSys
CSS=src/tv-extra.css
HOST=192.168.2.61
DEPLOY=0
for a in "$@"; do
  case "$a" in
    --deploy) DEPLOY=1 ;;
    --no-deploy) DEPLOY=0 ;;
    -h|--help) sed -n '2,8p' "$0"; exit 0 ;;
  esac
done
cd "$ROOT"
[ -f "$CSS" ] || { echo "❌"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/leather-v33-$TS"
mkdir -p "$BK"
cp "$CSS" "$BK/tv-extra.css.bak"
echo "📦 $BK/"

# Strip ALL .tv-theme-leather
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
    if '.tv-theme-leather' in chunk or 'tx-leather' in chunk:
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
        if end < 0: print("❌"); sys.exit(1)
        i = end + 2
    elif c == '{': depth += 1; i += 1
    elif c == '}':
        depth -= 1
        if depth < 0: print("❌"); sys.exit(1)
        i += 1
    else: i += 1
if depth != 0: print(f"❌ depth={depth}"); sys.exit(1)

p.write_text(new_css)
print(f"  ✅ Dropped {dropped} leather chunks, kept {len(kept)}")
print(f"  ✅ balanced, file now: {len(new_css.splitlines())} lines")
PY

if [ $? -ne 0 ]; then
  echo "❌ failed, restoring"
  cp "$BK/tv-extra.css.bak" "$CSS"
  exit 1
fi

# Append MINIMAL safe leather
cat >> "$CSS" <<'CSS_EOF'

/* ═══════════════════════════════════════════════════════════════════
   LEATHER v3.3 — MINIMAL SAFE (colors only, NO layout positioning)
   ═══════════════════════════════════════════════════════════════════ */

.tv-theme-leather {
  --bg: #0a0a0a !important;
  --header-bg: #101010 !important;
  --header-text: #e5e5e5 !important;
  --accent: #dc2626 !important;
  --accent-text: #ef4444 !important;
  --card-bg: #141414 !important;
  --card-border: #262626 !important;
  --text-primary: #f5f5f5 !important;
  --text-secondary: #737373 !important;
  --timer-bg: #0a0a0a !important;
  --ticker-bg: #101010 !important;
  --event-strike: #ef4444 !important;
  --event-foul: #f97316 !important;
  --font-family: 'Inter', system-ui, sans-serif !important;
  --table-header-bg: rgba(220,38,38,0.08) !important;
  --table-row-hover: rgba(220,38,38,0.04) !important;
  --table-row-active: rgba(220,38,38,0.12) !important;
  background-color: #0a0a0a !important;
  color: #f5f5f5 !important;
  font-family: 'Inter', system-ui, sans-serif !important;
}

.tv-theme-leather header {
  background-color: #101010 !important;
  color: #e5e5e5 !important;
  border-bottom: 2px solid #dc2626 !important;
}

.tv-theme-leather header .text-3xl,
.tv-theme-leather header .text-2xl {
  color: #f5f5f5 !important;
  font-style: italic !important;
  font-weight: 900 !important;
}

.tv-theme-leather .tv-score-table {
  background-color: #141414 !important;
  border: 1px solid #262626 !important;
  border-radius: 8px !important;
  /* NO position: relative */
  /* NO ::before */
}

.tv-theme-leather thead th {
  background-color: #1a1a1a !important;
  color: #a3a3a3 !important;
  border-bottom: 1px solid #dc2626 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.15em !important;
}

.tv-theme-leather tbody td {
  color: #f5f5f5 !important;
  border-bottom: 1px solid #1a1a1a !important;
  font-variant-numeric: tabular-nums !important;
}

.tv-theme-leather .tv-row-current {
  background-color: rgba(220,38,38,0.12) !important;
  border-left: 3px solid #dc2626 !important;
  /* NO box-shadow animation */
}

.tv-theme-leather .tv-pin-deck {
  background-color: #141414 !important;
  border: 1px solid #262626 !important;
  border-radius: 6px !important;
}

.tv-theme-leather .tv-timer {
  background-color: #0a0a0a !important;
  color: #ef4444 !important;
  border: 1px solid #262626 !important;
  font-family: 'SF Mono', 'Monaco', monospace !important;
  font-style: italic !important;
  font-weight: 800 !important;
}

.tv-theme-leather [class*="ticker"] {
  background-color: #101010 !important;
  color: #ef4444 !important;
  border-top: 1px solid #262626 !important;
}

.tv-theme-leather .tv-ball-indicator {
  background-color: #141414 !important;
  color: #a3a3a3 !important;
  border: 1px solid #262626 !important;
  border-radius: 6px !important;
}

.tv-theme-leather .tv-ball-indicator.tv-ball-1 {
  background-color: #d4d4d4 !important;
  color: #0a0a0a !important;
}
.tv-theme-leather .tv-ball-indicator.tv-ball-2 {
  background-color: #f59e0b !important;
  color: #0a0a0a !important;
}
.tv-theme-leather .tv-ball-indicator.tv-ball-bonus {
  background-color: #ef4444 !important;
  color: #ffffff !important;
}

/* Banner COLORS ONLY — NO positioning */
.tv-theme-leather .tv-banner-STRIKE,
.tv-theme-leather .tv-banner-TURKEY,
.tv-theme-leather .tv-banner-DOUBLE,
.tv-theme-leather .tv-banner-QUAD,
.tv-theme-leather .tv-banner-FIVE_PLUS,
.tv-theme-leather .tv-banner-PERFECT_GAME {
  background-color: #dc2626 !important;
  color: #ffffff !important;
}

.tv-theme-leather .tv-banner-SPARE,
.tv-theme-leather .tv-banner-SPLIT_PICKUP {
  background-color: #525252 !important;
  color: #ffffff !important;
}

.tv-theme-leather .tv-banner-FOUL,
.tv-theme-leather .tv-banner-GUTTER,
.tv-theme-leather .tv-banner-MISS {
  background-color: #f97316 !important;
  color: #ffffff !important;
}

.tv-theme-leather .tv-postgame {
  background-color: #141414 !important;
  border: 1px solid #262626 !important;
  border-radius: 12px !important;
}
CSS_EOF

echo ""
echo "═══ Validation ═══"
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
        if end < 0: print("❌"); sys.exit(1)
        i = end + 2
    elif c == '{': depth += 1; i += 1
    elif c == '}':
        depth -= 1
        if depth < 0: print("❌"); sys.exit(1)
        i += 1
    else: i += 1
if depth != 0: print(f"❌ depth={depth}"); sys.exit(1)
print(f"  ✅ balanced")
PY

if ! npx vite build; then
  echo "❌ build failed, restoring"
  cp "$BK/tv-extra.css.bak" "$CSS"
  exit 1
fi
echo "  ✅ Build OK"

if [ "$DEPLOY" = "1" ]; then
  echo ""
  echo "═══ Deploy ═══"
  PROD_HOST="$HOST" ./scripts/deploy.sh
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ЧТО УБРАНО:
════════════════════════════════════════════════════════════════════
• position: relative на .tv-score-table
• ::before pseudo-elements (stitching borders)
• contain: layout style
• isolation: isolate
• box-shadow animations (tx-leather-red-pulse, chrono-glow, bonus-glow)
• position: fixed на баннерах (теперь дефолт TvPanel)
• 5-layer gradient backgrounds (теперь solid #0a0a0a)

════════════════════════════════════════════════════════════════════
ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. F12 → Application → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → leather на дорожку
5. /tv/1 → старт игры
6. СИДИ НЕ ДВИГАЯСЬ 90 секунд → таблица исчезла?

════════════════════════════════════════════════════════════════════
ИНТЕРПРЕТАЦИЯ:
════════════════════════════════════════════════════════════════════
Если таблица видна 5-60 секунд, потом исчезает через 80+ сек:
   → Это ФИЧА (idle timeout), не баннер. Проверить:
     grep -n 'idleSec\|inactivity\|80' src/modules/TvPanel/TvPanel.tsx

Если таблица исчезает СРАЗУ после баннера:
   → Это CSS. v3.3 должен починить. Пришли скрин.

Если таблица вообще НЕ появляется:
   → Не CSS, скорее JS-логика. Пришли F12 Elements → .tv-score-table
EOF
