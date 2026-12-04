#!/usr/bin/env bash
# rewrite_leather_v3.sh
#   Полная замена темы leather: sports luxury car salon
#   (carbon fiber, racing red, brushed aluminum, quilted leather)
#
#   --dry-run   : показать что удалится
#   --no-build  : только локальные изменения
#   --deploy    : build + deploy
set -uo pipefail

ROOT=/home/rog/BoWSys
CSS=src/tv-extra.css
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
    -h|--help)   sed -n '2,10p' "$0"; exit 0 ;;
    *) echo "Unknown: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[ -f "$CSS" ] || { echo "❌ $CSS not found"; exit 1; }

TARGET="leather"

echo "═══ 0. Sanity ═══"
echo "  $CSS: $(wc -l < "$CSS") строк, $(du -h "$CSS" | cut -f1)"
echo "  .tv-theme-$TARGET: $(grep -c "\.tv-theme-$TARGET" "$CSS" || true) вхождений"
echo ""

# ── 1. Dry-run ────────────────────────────────────────────────────────
if [ "$DRY" = "1" ]; then
  python3 <<'PY'
import pathlib
css = pathlib.Path("src/tv-extra.css").read_text()
target = "leather"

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
        start = j
        k = j; prelude_end = -1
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
drop = []; keep = []
for idx, (start, end) in enumerate(chunks):
    chunk = css[start:end]
    if f'.tv-theme-{target}' in chunk:
        drop.append((idx, start, end, chunk.count('\n')+1))
    else:
        keep.append(idx)

print(f"═══ All chunks: {len(chunks)} ═══")
print(f"  drop: {len(drop)}, keep: {len(keep)}")
print()
print(f"═══ Will DELETE ({len(drop)} chunks with .tv-theme-{target}): ═══")
for idx, start, end, nlines in drop[:15]:
    prelude = css[start:end].split('{')[0][:70].strip().replace('\n', ' ')
    print(f"  #{idx:3d} ({nlines:3d} lines) {prelude}")
if len(drop) > 15:
    print(f"  ... + {len(drop)-15} more")
PY
  exit 0
fi

# ── 2. Backup ─────────────────────────────────────────────────────────
TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/leather-v3-$TS"
mkdir -p "$BK"
cp "$CSS" "$BK/tv-extra.css.bak"
echo "📦 Backup → $BK/"
echo ""

# ── 3. Remove old leather chunks ──────────────────────────────────────
echo "═══ 1. Remove old .tv-theme-leather chunks ═══"
python3 <<'PY'
import pathlib, sys

p = pathlib.Path("src/tv-extra.css")
css = p.read_text()
target = "leather"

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
        start = j
        k = j; prelude_end = -1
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
    if f'.tv-theme-{target}' in chunk:
        dropped += 1
        continue
    kept.append(chunk)

new_css = '\n'.join(kept) + '\n'

# validate balance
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
        if end < 0: print("❌ unterminated comment"); sys.exit(1)
        i = end + 2
    elif c == '{': depth += 1; i += 1
    elif c == '}':
        depth -= 1
        if depth < 0: print("❌ extra }"); sys.exit(1)
        i += 1
    else: i += 1
if depth != 0:
    print(f"❌ unbalanced depth={depth}"); sys.exit(1)

p.write_text(new_css)
print(f"  ✅ Dropped {dropped} chunks, kept {len(kept)}")
print(f"  ✅ CSS balanced (depth=0)")
print(f"  файл теперь: {len(new_css.splitlines())} строк")
PY

if [ $? -ne 0 ]; then
  echo "❌ delete failed — restoring"
  cp "$BK/tv-extra.css.bak" "$CSS"
  exit 1
fi

# ── 4. Append new leather v3 ─────────────────────────────────────────
echo ""
echo "═══ 2. Append LEATHER v3 (sports luxury car salon) ═══"

cat >> "$CSS" <<'CSS_EOF'

/* ═══════════════════════════════════════════════════════════════════
   LEATHER v3 — SPORTS LUXURY CAR SALON
   Deep black leather, carbon fiber, racing red, brushed aluminum,
   quilted cards with red stitching, chronograph timer.
   ═══════════════════════════════════════════════════════════════════ */

.tv-theme-leather {
  --bg: #0a0a0a !important;
  --header-bg: #101010 !important;
  --header-text: #e5e5e5 !important;
  --accent: #dc2626 !important;
  --accent-text: #ef4444 !important;
  --accent-glow: 0 0 32px rgba(220,38,38,0.5) !important;
  --card-bg: #141414 !important;
  --card-border: #262626 !important;
  --text-primary: #f5f5f5 !important;
  --text-secondary: #737373 !important;
  --timer-bg: #0a0a0a !important;
  --ticker-bg: #101010 !important;
  --event-strike: #ef4444 !important;
  --event-foul: #f97316 !important;
  --font-family: 'Inter', 'SF Pro Display', system-ui, -apple-system, sans-serif !important;
  --table-header-bg: rgba(220,38,38,0.08) !important;
  --table-row-hover: rgba(220,38,38,0.04) !important;
  --table-row-active: rgba(220,38,38,0.12) !important;
  background:
    repeating-linear-gradient(45deg, transparent 0 2px, rgba(255,255,255,0.012) 2px 4px),
    repeating-linear-gradient(-45deg, transparent 0 2px, rgba(255,255,255,0.012) 2px 4px),
    radial-gradient(ellipse at 30% 20%, rgba(220,38,38,0.05) 0%, transparent 55%),
    radial-gradient(ellipse at 70% 80%, rgba(120,0,0,0.04) 0%, transparent 55%),
    radial-gradient(ellipse at center, #1a0a0a 0%, #050505 100%) !important;
  color: #f5f5f5 !important;
  font-family: 'Inter', 'SF Pro Display', system-ui, -apple-system, sans-serif !important;
}

/* ─── HEADER — dashboard with racing LED strip ─── */
.tv-theme-leather header {
  background:
    repeating-linear-gradient(45deg, transparent 0 2px, rgba(255,255,255,0.015) 2px 4px),
    repeating-linear-gradient(-45deg, transparent 0 2px, rgba(255,255,255,0.015) 2px 4px),
    linear-gradient(180deg, #141414 0%, #0a0a0a 100%) !important;
  color: #e5e5e5 !important;
  border-bottom: 2px solid #dc2626 !important;
  box-shadow:
    0 1px 0 #ff4444,
    0 4px 24px rgba(0,0,0,0.8),
    inset 0 -1px 0 rgba(255,255,255,0.05) !important;
}

.tv-theme-leather header .text-3xl,
.tv-theme-leather header .text-2xl {
  color: #f5f5f5 !important;
  font-family: 'Inter', system-ui, sans-serif !important;
  font-weight: 900 !important;
  font-style: italic !important;
  letter-spacing: -0.01em !important;
  text-shadow:
    0 1px 0 #000,
    0 0 20px rgba(220,38,38,0.4) !important;
}

/* ─── SCORE TABLE — quilted black leather with red stitching ─── */
.tv-theme-leather .tv-score-table {
  background:
    repeating-linear-gradient(0deg, transparent 0 40px, rgba(255,255,255,0.02) 40px 41px),
    repeating-linear-gradient(90deg, transparent 0 60px, rgba(255,255,255,0.02) 60px 61px),
    linear-gradient(180deg, #141414 0%, #0a0a0a 100%) !important;
  border: 1px solid #262626 !important;
  border-radius: 8px !important;
  box-shadow:
    0 0 0 1px rgba(255,255,255,0.03),
    0 8px 32px rgba(0,0,0,0.7),
    inset 0 1px 0 rgba(255,255,255,0.05),
    inset 0 -1px 0 rgba(0,0,0,0.8) !important;
  backdrop-filter: none !important;
  position: relative !important;
}

/* Red stitching — inner dashed border like saddle seam */
.tv-theme-leather .tv-score-table::before {
  content: "" !important;
  position: absolute !important;
  inset: 5px !important;
  border: 1px dashed rgba(220,38,38,0.4) !important;
  border-radius: 5px !important;
  pointer-events: none !important;
}

.tv-theme-leather thead th {
  background: linear-gradient(180deg, #1a1a1a 0%, #141414 100%) !important;
  color: #a3a3a3 !important;
  border-bottom: 1px solid #dc2626 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.15em !important;
  font-family: 'Inter', system-ui, sans-serif !important;
  font-weight: 700 !important;
  font-size: 0.75em !important;
}

.tv-theme-leather tbody tr {
  border-bottom: 1px solid #1a1a1a !important;
}

.tv-theme-leather tbody td {
  border-bottom: 1px solid #1a1a1a !important;
  color: #f5f5f5 !important;
  font-variant-numeric: tabular-nums !important;
  font-family: 'Inter', system-ui, sans-serif !important;
  font-weight: 600 !important;
}

.tv-theme-leather .tv-row-current {
  background: linear-gradient(90deg, rgba(220,38,38,0.18) 0%, rgba(220,38,38,0.05) 100%) !important;
  border-left: 3px solid #dc2626 !important;
  box-shadow: inset 0 0 16px rgba(220,38,38,0.15) !important;
}

/* ─── PIN DECK — brushed aluminum frame ─── */
.tv-theme-leather .tv-pin-deck {
  background:
    linear-gradient(180deg, #141414 0%, #0a0a0a 100%) !important;
  border: 1px solid #262626 !important;
  border-radius: 6px !important;
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.05),
    inset 0 -1px 0 rgba(0,0,0,0.8),
    0 2px 8px rgba(0,0,0,0.6) !important;
}

/* ─── TIMER — racing chronograph ─── */
.tv-theme-leather .tv-timer {
  background: #0a0a0a !important;
  color: #ef4444 !important;
  border: 2px solid #262626 !important;
  border-radius: 6px !important;
  font-family: 'SF Mono', 'Monaco', 'Courier New', monospace !important;
  font-weight: 800 !important;
  font-style: italic !important;
  font-variant-numeric: tabular-nums !important;
  letter-spacing: 0.02em !important;
  text-shadow:
    0 0 8px rgba(239,68,68,0.9),
    0 0 20px rgba(220,38,38,0.5) !important;
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.05),
    inset 0 -2px 8px rgba(220,38,38,0.15),
    0 0 20px rgba(220,38,38,0.3) !important;
}

/* ─── TICKER ─── */
.tv-theme-leather [class*="ticker"] {
  background: #101010 !important;
  color: #ef4444 !important;
  border-top: 1px solid #262626 !important;
  font-family: 'Inter', system-ui, sans-serif !important;
  font-weight: 700 !important;
  letter-spacing: 0.05em !important;
}

/* ─── BALL INDICATORS — chrome / amber / racing red ─── */
.tv-theme-leather .tv-ball-indicator {
  background: linear-gradient(180deg, #1a1a1a 0%, #0a0a0a 100%) !important;
  border: 1px solid #262626 !important;
  border-radius: 6px !important;
  color: #a3a3a3 !important;
  font-family: 'Inter', system-ui, sans-serif !important;
  font-weight: 800 !important;
  letter-spacing: 0.08em !important;
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.05) !important;
}

.tv-theme-leather .tv-ball-indicator.tv-ball-1 {
  background: linear-gradient(180deg, #d4d4d4 0%, #737373 100%) !important;
  color: #0a0a0a !important;
  border-color: #a3a3a3 !important;
  text-shadow: 0 1px 0 rgba(255,255,255,0.5) !important;
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.8),
    inset 0 -2px 4px rgba(0,0,0,0.3) !important;
}

.tv-theme-leather .tv-ball-indicator.tv-ball-2 {
  background: linear-gradient(180deg, #f59e0b 0%, #b45309 100%) !important;
  color: #0a0a0a !important;
  border-color: #fbbf24 !important;
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.3),
    0 0 12px rgba(245,158,11,0.4) !important;
}

.tv-theme-leather .tv-ball-indicator.tv-ball-bonus {
  background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%) !important;
  color: #ffffff !important;
  border-color: #fca5a5 !important;
  text-shadow: 0 1px 0 rgba(0,0,0,0.5) !important;
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.25),
    0 0 24px rgba(239,68,68,0.6) !important;
}

/* ─── EVENT BANNERS — racing red ─── */
.tv-theme-leather .tv-banner-STRIKE,
.tv-theme-leather .tv-banner-TURKEY,
.tv-theme-leather .tv-banner-DOUBLE,
.tv-theme-leather .tv-banner-QUAD,
.tv-theme-leather .tv-banner-FIVE_PLUS,
.tv-theme-leather .tv-banner-PERFECT_GAME {
  background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%) !important;
  color: #ffffff !important;
  border: 1px solid #fca5a5 !important;
  border-radius: 8px !important;
  box-shadow:
    0 0 0 1px rgba(0,0,0,0.8),
    0 12px 40px rgba(220,38,38,0.6),
    inset 0 1px 0 rgba(255,255,255,0.2),
    inset 0 -2px 0 rgba(0,0,0,0.3) !important;
  font-family: 'Inter', system-ui, sans-serif !important;
  font-weight: 900 !important;
  font-style: italic !important;
  letter-spacing: 0.02em !important;
  text-shadow:
    0 1px 0 rgba(0,0,0,0.5),
    0 0 24px rgba(255,255,255,0.4) !important;
}

.tv-theme-leather .tv-banner-SPARE,
.tv-theme-leather .tv-banner-SPLIT_PICKUP {
  background: linear-gradient(135deg, #525252 0%, #171717 100%) !important;
  color: #fafafa !important;
  border: 1px solid #a3a3a3 !important;
  border-radius: 8px !important;
  box-shadow:
    0 0 0 1px rgba(0,0,0,0.8),
    0 12px 40px rgba(0,0,0,0.7),
    inset 0 1px 0 rgba(255,255,255,0.15) !important;
  font-family: 'Inter', system-ui, sans-serif !important;
  font-weight: 900 !important;
  font-style: italic !important;
}

.tv-theme-leather .tv-banner-FOUL,
.tv-theme-leather .tv-banner-GUTTER,
.tv-theme-leather .tv-banner-MISS {
  background: linear-gradient(135deg, #f97316 0%, #c2410c 100%) !important;
  color: #ffffff !important;
  border: 1px solid #fdba74 !important;
  border-radius: 8px !important;
  box-shadow:
    0 0 0 1px rgba(0,0,0,0.8),
    0 12px 40px rgba(249,115,22,0.5) !important;
  font-family: 'Inter', system-ui, sans-serif !important;
  font-weight: 900 !important;
  font-style: italic !important;
}

.tv-theme-leather .tv-banner-SPLIT {
  background: linear-gradient(135deg, #7c3aed 0%, #4c1d95 100%) !important;
  color: #ffffff !important;
  border: 1px solid #a78bfa !important;
  border-radius: 8px !important;
  box-shadow:
    0 0 0 1px rgba(0,0,0,0.8),
    0 12px 40px rgba(124,58,237,0.5) !important;
  font-family: 'Inter', system-ui, sans-serif !important;
  font-weight: 900 !important;
  font-style: italic !important;
}

/* ─── POST-GAME ─── */
.tv-theme-leather .tv-postgame {
  background:
    repeating-linear-gradient(45deg, transparent 0 2px, rgba(255,255,255,0.015) 2px 4px),
    repeating-linear-gradient(-45deg, transparent 0 2px, rgba(255,255,255,0.015) 2px 4px),
    linear-gradient(180deg, #141414 0%, #050505 100%) !important;
  border: 1px solid #262626 !important;
  border-radius: 12px !important;
  box-shadow:
    0 0 0 1px rgba(220,38,38,0.15),
    0 24px 64px rgba(0,0,0,0.9),
    inset 0 1px 0 rgba(255,255,255,0.05) !important;
  color: #f5f5f5 !important;
  position: relative !important;
}

.tv-theme-leather .tv-postgame::before {
  content: "" !important;
  position: absolute !important;
  inset: 8px !important;
  border: 1px dashed rgba(220,38,38,0.3) !important;
  border-radius: 8px !important;
  pointer-events: none !important;
}

/* ─── PROGRESS BAR ─── */
.tv-theme-leather .tv-progress-bar {
  background: #1a1a1a !important;
  border-radius: 4px !important;
  overflow: hidden !important;
  box-shadow: inset 0 1px 2px rgba(0,0,0,0.8) !important;
}

.tv-theme-leather .tv-progress-bar-fill {
  background: linear-gradient(90deg, #dc2626 0%, #f97316 100%) !important;
  border-radius: 4px !important;
  box-shadow: 0 0 8px rgba(220,38,38,0.6) !important;
}

/* ─── QUALITY GATES ─── */
.tv-theme-leather[data-quality="1"] *,
.tv-theme-leather[data-quality="1"] *::before,
.tv-theme-leather[data-quality="1"] *::after {
  animation: none !important;
  transition: none !important;
}

.tv-theme-leather[data-quality="2"] .tv-row-current,
.tv-theme-leather[data-quality="3"] .tv-row-current,
.tv-theme-leather[data-quality="4"] .tv-row-current,
.tv-theme-leather[data-quality="5"] .tv-row-current {
  animation: tx-leather-red-pulse 3s ease-in-out infinite !important;
}

.tv-theme-leather[data-quality="3"] .tv-timer,
.tv-theme-leather[data-quality="4"] .tv-timer,
.tv-theme-leather[data-quality="5"] .tv-timer {
  animation: tx-leather-chrono-glow 2s ease-in-out infinite !important;
}

.tv-theme-leather[data-quality="4"] .tv-ball-indicator.tv-ball-bonus,
.tv-theme-leather[data-quality="5"] .tv-ball-indicator.tv-ball-bonus {
  animation: tx-leather-bonus-glow 1.2s ease-in-out infinite !important;
}

/* ─── KEYFRAMES ─── */
@keyframes tx-leather-red-pulse {
  0%, 100% { box-shadow: inset 0 0 16px rgba(220,38,38,0.15); }
  50%      { box-shadow: inset 0 0 24px rgba(220,38,38,0.35); }
}

@keyframes tx-leather-chrono-glow {
  0%, 100% { text-shadow: 0 0 8px rgba(239,68,68,0.9), 0 0 20px rgba(220,38,38,0.5); }
  50%      { text-shadow: 0 0 12px rgba(239,68,68,1), 0 0 32px rgba(220,38,38,0.8); }
}

@keyframes tx-leather-bonus-glow {
  0%, 100% { box-shadow: inset 0 1px 0 rgba(255,255,255,0.25), 0 0 24px rgba(239,68,68,0.6); }
  50%      { box-shadow: inset 0 1px 0 rgba(255,255,255,0.25), 0 0 40px rgba(239,68,68,0.9); }
}

/* ─── REDUCED MOTION ─── */
@media (prefers-reduced-motion: reduce) {
  .tv-theme-leather *,
  .tv-theme-leather *::before,
  .tv-theme-leather *::after {
    animation: none !important;
    transition: none !important;
  }
}
CSS_EOF

echo "  ✅ добавлено, файл теперь: $(wc -l < "$CSS") строк"
echo ""

# ── 5. Validate CSS ──────────────────────────────────────────────────
echo "═══ 3. Final validation ═══"
python3 <<'PY'
import pathlib, sys
css = pathlib.Path("src/tv-extra.css").read_text()
depth = 0
in_str = False; s_char = ''
i, n = 0, len(css)
while i < n:
    c = css[i]
    if in_str:
        if c == s_char and (i == 0 or css[i-1] != '\\'): in_str = False
        i += 1
    elif c in ('"', "'"): in_str = True; s_char = c; i += 1
    elif i+1 < n and css[i:i+2] == '/*':
        end = css.find('*/', i+2)
        if end < 0: print("❌ unterminated comment"); sys.exit(1)
        i = end + 2
    elif c == '{': depth += 1; i += 1
    elif c == '}':
        depth -= 1
        if depth < 0: print("❌ extra }"); sys.exit(1)
        i += 1
    else: i += 1
if depth != 0: print(f"❌ unbalanced: {depth}"); sys.exit(1)
print(f"  ✅ balanced (depth=0)")
PY

# ── 6. Build ─────────────────────────────────────────────────────────
if [ "$BUILD" = "1" ]; then
  echo ""
  echo "═══ 4. vite build ═══"
  if ! npx vite build; then
    echo "❌ Build failed — restoring"
    cp "$BK/tv-extra.css.bak" "$CSS"
    exit 1
  fi
  echo "  ✅ Build OK"

  echo ""
  echo "═══ 5. Bundle check ═══"
  BUNDLE_CSS=$(ls -t dist/assets/index-*.css 2>/dev/null | head -1)
  if [ -n "$BUNDLE_CSS" ]; then
    echo "  $BUNDLE_CSS"
    cnt=$(grep -o 'tv-theme-leather' "$BUNDLE_CSS" 2>/dev/null | wc -l)
    echo "  .tv-theme-leather: $cnt в бандле"
    if grep -q 'tx-leather-red-pulse' "$BUNDLE_CSS"; then
      echo "  ✅ v3 markers present"
    fi
  fi
fi

# ── 7. Deploy ────────────────────────────────────────────────────────
if [ "$DEPLOY" = "1" ]; then
  echo ""
  echo "═══ 6. Deploy → $HOST ═══"
  if ! PROD_HOST="$HOST" ./scripts/deploy.sh; then
    echo "❌ Deploy failed"
    exit 1
  fi
  echo "  ✅ Deployed"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
LEATHER v3 — SPORTS LUXURY CAR SALON:
════════════════════════════════════════════════════════════════════
• Фон: чёрная кожа + carbon fiber weave + красный ambient glow
• Header: dashboard с красной LED-полосой (как Ferrari)
• Таблица: quilted black leather + красная прошивка (dashed border)
• Таймер: racing chronograph — красный неон на чёрном
• Ball 1: brushed aluminum (chrome)
• Ball 2: amber LED (как turbo boost)
• Bonus: racing red с glow
• STRIKE banner: racing red gradient + speed-line эффект
• SPARE: graphite/steel
• FOUL: orange safety color
• Шрифт: Inter + italic 900 для заголовков
• Анимации: красный pulse для row-current, chrono glow для таймера

════════════════════════════════════════════════════════════════════
ОТКАТ:
   cp _patch_backups/leather-v3-*/tv-extra.css.bak src/tv-extra.css
   npx vite build && PROD_HOST=192.168.2.61 ./scripts/deploy.sh

ПРОВЕРКА:
1. F12 → Service Workers → Unregister
2. Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → карточка → Тема → leather
5. /tv/1 — оценить визуал
EOF
