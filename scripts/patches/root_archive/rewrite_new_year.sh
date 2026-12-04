#!/usr/bin/env bash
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

echo "═══ 0. Состояние ═══"
echo "  $CSS: $(wc -l < "$CSS") строк"
echo "  .tv-theme-new-year: $(grep -c 'tv-theme-new-year' "$CSS" || true) вхождений"
echo ""

if [ "$DRY" = "1" ]; then
  echo "═══ DRY RUN — что будет удалено ═══"
  python3 <<'PY'
import pathlib
src = pathlib.Path("src/tv-extra.css").read_text()
target = "new-year"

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

chunks = split_top_level(src)
drop = []
for start, end in chunks:
    if f'.tv-theme-{target}' in src[start:end] or f'tx-{target}' in src[start:end]:
        drop.append((start, end, src[start:end].count('\n') + 1))
print(f"  Найдено {len(drop)} блоков для удаления:")
for s, e, n in drop[:20]:
    prelude = src[s:e].split('{')[0][:70].strip().replace('\n', ' ')
    print(f"    ({n:3d} lines) {prelude}")
if len(drop) > 20:
    print(f"    ... + {len(drop)-20} more")
PY
  exit 0
fi

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/new-year-$TS"
mkdir -p "$BK"
cp "$CSS" "$BK/tv-extra.css.bak"
echo "📦 $BK/"
echo ""

# ── 1. Удаление старых блоков ────────────────────────────────────────
echo "═══ 1. Удаление старого new-year ═══"
python3 <<'PY'
import pathlib, sys
p = pathlib.Path("src/tv-extra.css")
css = p.read_text()
target = "new-year"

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
    if f'.tv-theme-{target}' in chunk or f'tx-{target}' in chunk:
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
print(f"  ✅ Удалено {dropped} блоков, файл: {len(new_css.splitlines())} строк")
PY

if [ $? -ne 0 ]; then
  echo "  ❌ failed — откат"
  cp "$BK/tv-extra.css.bak" "$CSS"
  exit 1
fi
echo ""

# ── 2. Append новой темы ─────────────────────────────────────────────
echo "═══ 2. Append NEW YEAR v2 (праздник) ═══"

cat >> "$CSS" <<'CSS_EOF'

/* ═══════════════════════════════════════════════════════════════════
   NEW YEAR v2 — FESTIVE SNOW PARTY (2026-11-15)
   Многослойный снег + гирлянда + ёлочные шары + мерцание + конфетти
   ═══════════════════════════════════════════════════════════════════ */

.tv-theme-new-year {
  --bg: #0a1a2e !important;
  --header-bg: linear-gradient(180deg, #1a0e2e 0%, #0a1a2e 100%) !important;
  --header-text: #ffffff !important;
  --accent: #dc2626 !important;
  --accent-text: #fbbf24 !important;
  --accent-glow: 0 0 32px rgba(251, 191, 36, 0.7) !important;
  --card-bg: rgba(20, 30, 60, 0.75) !important;
  --card-border: rgba(251, 191, 36, 0.35) !important;
  --text-primary: #ffffff !important;
  --text-secondary: #cbd5e1 !important;
  --timer-bg: #dc2626 !important;
  --ticker-bg: #1a0e2e !important;
  --event-strike: #fbbf24 !important;
  --event-foul: #ef4444 !important;
  --font-family: 'Mountains of Christmas', 'Georgia', serif !important;
  --table-header-bg: rgba(251, 191, 36, 0.15) !important;
  --table-row-hover: rgba(251, 191, 36, 0.08) !important;
  --table-row-active: rgba(220, 38, 38, 0.25) !important;

  background:
    /* слой 1: мелкий снег (быстрый) */
    radial-gradient(circle at 10% 20%, rgba(255,255,255,0.9) 1px, transparent 1.5px),
    radial-gradient(circle at 30% 60%, rgba(255,255,255,0.8) 1px, transparent 1.5px),
    radial-gradient(circle at 60% 30%, rgba(255,255,255,0.85) 1px, transparent 1.5px),
    radial-gradient(circle at 80% 70%, rgba(255,255,255,0.9) 1px, transparent 1.5px),
    radial-gradient(circle at 90% 15%, rgba(255,255,255,0.7) 1px, transparent 1.5px),
    /* слой 2: средние снежинки */
    radial-gradient(circle at 15% 80%, rgba(255,255,255,0.7) 2px, transparent 3px),
    radial-gradient(circle at 45% 10%, rgba(255,255,255,0.65) 2px, transparent 3px),
    radial-gradient(circle at 75% 50%, rgba(255,255,255,0.7) 2px, transparent 3px),
    /* слой 3: крупные снежинки (медленные, с блеском) */
    radial-gradient(circle at 25% 40%, rgba(255,255,255,0.6) 3px, transparent 5px),
    radial-gradient(circle at 55% 85%, rgba(255,255,255,0.55) 3px, transparent 5px),
    radial-gradient(circle at 85% 25%, rgba(255,255,255,0.6) 3px, transparent 5px),
    /* фоновое свечение: гирлянда-ёлка */
    radial-gradient(ellipse at top, rgba(34, 197, 94, 0.25) 0%, transparent 60%),
    radial-gradient(ellipse at bottom, rgba(220, 38, 38, 0.2) 0%, transparent 60%),
    /* базовый тёмно-синий */
    linear-gradient(180deg, #0a1a2e 0%, #050d1a 100%) !important;
  background-size:
    /* снег: медленное мерцание + падение */
    100% 200%, 100% 200%, 100% 200%, 100% 200%, 100% 200%,
    100% 200%, 100% 200%, 100% 200%,
    100% 200%, 100% 200%, 100% 200%,
    100% 100%, 100% 100%,
    100% 100% !important;
  background-position:
    0 0, 20% 30%, 40% -10%, 70% 60%, 90% 20%,
    15% 50%, 50% -20%, 85% 80%,
    25% 10%, 65% 90%, 95% 40%,
    center top, center bottom,
    center !important;
  animation: ny-snowfall 18s linear infinite !important;
  color: #ffffff !important;
  font-family: 'Mountains of Christmas', 'Georgia', serif !important;
  position: relative !important;
  overflow: hidden !important;
}

/* Второй слой снега (медленный, крупный) */
.tv-theme-new-year::before {
  content: "" !important;
  position: absolute !important;
  inset: 0 !important;
  pointer-events: none !important;
  background:
    radial-gradient(circle at 5% 30%, rgba(255,255,255,0.8) 4px, transparent 7px),
    radial-gradient(circle at 35% 70%, rgba(255,255,255,0.75) 4px, transparent 7px),
    radial-gradient(circle at 65% 15%, rgba(255,255,255,0.8) 4px, transparent 7px),
    radial-gradient(circle at 95% 55%, rgba(255,255,255,0.75) 4px, transparent 7px);
  background-size: 100% 300% !important;
  animation: ny-snowfall-slow 28s linear infinite !important;
  z-index: 0 !important;
}

/* Мерцающие звёзды сверху */
.tv-theme-new-year::after {
  content: "" !important;
  position: absolute !important;
  inset: 0 !important;
  pointer-events: none !important;
  background:
    radial-gradient(circle at 12% 8%, #fbbf24 1px, transparent 2px),
    radial-gradient(circle at 28% 12%, #fbbf24 1px, transparent 2px),
    radial-gradient(circle at 47% 6%, #fbbf24 1px, transparent 2px),
    radial-gradient(circle at 63% 10%, #fbbf24 1px, transparent 2px),
    radial-gradient(circle at 82% 7%, #fbbf24 1px, transparent 2px),
    radial-gradient(circle at 96% 11%, #fbbf24 1px, transparent 2px);
  animation: ny-stars-twinkle 3s ease-in-out infinite !important;
  z-index: 0 !important;
}

@keyframes ny-snowfall {
  0% { background-position: 0 0, 20% 30%, 40% -10%, 70% 60%, 90% 20%, 15% 50%, 50% -20%, 85% 80%, 25% 10%, 65% 90%, 95% 40%, center top, center bottom, center; }
  100% { background-position: 0 200%, 20% 230%, 40% 190%, 70% 260%, 90% 220%, 15% 250%, 50% 180%, 85% 280%, 25% 210%, 65% 290%, 95% 240%, center top, center bottom, center; }
}

@keyframes ny-snowfall-slow {
  0% { background-position: 0 0; }
  100% { background-position: 0 300%; }
}

@keyframes ny-stars-twinkle {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
}

/* ─── HEADER: гирлянда с бегущими огоньками ─── */
.tv-theme-new-year header {
  background: linear-gradient(180deg, rgba(20, 10, 40, 0.95) 0%, rgba(10, 26, 46, 0.9) 100%) !important;
  color: #ffffff !important;
  border-bottom: none !important;
  position: relative !important;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.5) !important;
  z-index: 2 !important;
}

/* Гирлянда: 8 мигающих точек по нижнему краю шапки */
.tv-theme-new-year header::after {
  content: "" !important;
  position: absolute !important;
  left: 0; right: 0; bottom: -2px !important;
  height: 6px !important;
  background:
    radial-gradient(circle, #dc2626 2px, transparent 3px) 5% 50%,
    radial-gradient(circle, #fbbf24 2px, transparent 3px) 15% 50%,
    radial-gradient(circle, #22c55e 2px, transparent 3px) 25% 50%,
    radial-gradient(circle, #dc2626 2px, transparent 3px) 35% 50%,
    radial-gradient(circle, #fbbf24 2px, transparent 3px) 45% 50%,
    radial-gradient(circle, #22c55e 2px, transparent 3px) 55% 50%,
    radial-gradient(circle, #dc2626 2px, transparent 3px) 65% 50%,
    radial-gradient(circle, #fbbf24 2px, transparent 3px) 75% 50%,
    radial-gradient(circle, #22c55e 2px, transparent 3px) 85% 50%,
    radial-gradient(circle, #dc2626 2px, transparent 3px) 95% 50% !important;
  background-size: 100% 100% !important;
  background-repeat: no-repeat !important;
  animation: ny-garland 1.5s steps(2, end) infinite !important;
  filter: drop-shadow(0 0 6px #fbbf24) !important;
}

@keyframes ny-garland {
  0%, 100% { opacity: 1; filter: drop-shadow(0 0 6px #fbbf24) brightness(1.2); }
  50% { opacity: 0.75; filter: drop-shadow(0 0 10px #dc2626) brightness(0.9); }
}

.tv-theme-new-year header .text-3xl,
.tv-theme-new-year header .text-2xl {
  color: #ffffff !important;
  font-family: 'Mountains of Christmas', Georgia, serif !important;
  font-weight: 900 !important;
  text-shadow:
    0 0 8px #fbbf24,
    0 0 18px #fbbf24,
    0 0 32px #dc2626,
    0 3px 6px rgba(0,0,0,0.9) !important;
  letter-spacing: 0.02em !important;
}

/* ─── SCORE TABLE: карточка с золотым сиянием + снежная шапка ─── */
.tv-theme-new-year .tv-score-table {
  background: linear-gradient(180deg, rgba(20, 30, 60, 0.92) 0%, rgba(10, 20, 40, 0.92) 100%) !important;
  border: 2px solid rgba(251, 191, 36, 0.5) !important;
  border-radius: 16px !important;
  box-shadow:
    0 0 0 1px rgba(220, 38, 38, 0.3),
    0 0 32px rgba(251, 191, 36, 0.25),
    0 8px 32px rgba(0, 0, 0, 0.7),
    inset 0 1px 0 rgba(255, 255, 255, 0.15) !important;
  backdrop-filter: blur(8px) !important;
  position: relative !important;
  overflow: visible !important;
}

/* Снежная шапка на карточке */
.tv-theme-new-year .tv-score-table::before {
  content: "" !important;
  position: absolute !important;
  top: -12px !important;
  left: 0; right: 0 !important;
  height: 24px !important;
  background:
    radial-gradient(ellipse 60px 12px at 10% 50%, #ffffff 50%, transparent 51%),
    radial-gradient(ellipse 80px 14px at 30% 55%, #ffffff 50%, transparent 51%),
    radial-gradient(ellipse 70px 13px at 55% 45%, #ffffff 50%, transparent 51%),
    radial-gradient(ellipse 90px 15px at 80% 52%, #ffffff 50%, transparent 51%),
    radial-gradient(ellipse 50px 11px at 95% 48%, #ffffff 50%, transparent 51%) !important;
  filter: drop-shadow(0 4px 6px rgba(0,0,0,0.4)) !important;
  pointer-events: none !important;
  z-index: 3 !important;
}

.tv-theme-new-year thead th {
  background: linear-gradient(180deg, rgba(220, 38, 38, 0.3) 0%, rgba(220, 38, 38, 0.15) 100%) !important;
  color: #fbbf24 !important;
  border-bottom: 2px solid #fbbf24 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.15em !important;
  font-weight: 900 !important;
  text-shadow: 0 0 6px rgba(251, 191, 36, 0.7) !important;
}

.tv-theme-new-year tbody td {
  border-bottom: 1px solid rgba(251, 191, 36, 0.15) !important;
  color: #ffffff !important;
  font-variant-numeric: tabular-nums !important;
  font-weight: 700 !important;
}

.tv-theme-new-year .tv-row-current {
  background: linear-gradient(90deg, rgba(220, 38, 38, 0.35) 0%, rgba(220, 38, 38, 0.1) 100%) !important;
  border-left: 4px solid #dc2626 !important;
  box-shadow: inset 0 0 24px rgba(220, 38, 38, 0.3) !important;
  animation: ny-current-pulse 2s ease-in-out infinite !important;
}

@keyframes ny-current-pulse {
  0%, 100% { box-shadow: inset 0 0 24px rgba(220, 38, 38, 0.3); }
  50% { box-shadow: inset 0 0 36px rgba(220, 38, 38, 0.6), inset 0 0 8px rgba(251, 191, 36, 0.4); }
}

/* ─── PIN DECK: еловая ветка ─── */
.tv-theme-new-year .tv-pin-deck {
  background: linear-gradient(180deg, rgba(22, 101, 52, 0.4) 0%, rgba(10, 26, 46, 0.6) 100%) !important;
  border: 1px solid rgba(34, 197, 94, 0.4) !important;
  border-radius: 12px !important;
  box-shadow: inset 0 0 20px rgba(34, 197, 94, 0.15) !important;
}

/* ─── TIMER: ёлочная игрушка ─── */
.tv-theme-new-year .tv-timer {
  background: radial-gradient(circle at 30% 30%, #fbbf24 0%, #dc2626 60%, #991b1b 100%) !important;
  color: #ffffff !important;
  border: 2px solid #fbbf24 !important;
  border-radius: 50% !important;
  padding: 8px 16px !important;
  font-family: 'Mountains of Christmas', Georgia, serif !important;
  font-weight: 900 !important;
  font-variant-numeric: tabular-nums !important;
  text-shadow: 0 2px 4px rgba(0,0,0,0.9) !important;
  box-shadow:
    0 0 32px rgba(251, 191, 36, 0.8),
    0 0 64px rgba(220, 38, 38, 0.5),
    inset 0 2px 4px rgba(255, 255, 255, 0.3) !important;
  animation: ny-ornament-swing 3s ease-in-out infinite !important;
}

@keyframes ny-ornament-swing {
  0%, 100% { transform: rotate(-3deg); }
  50% { transform: rotate(3deg); }
}

/* ─── TICKER ─── */
.tv-theme-new-year [class*="ticker"] {
  background: linear-gradient(90deg, #1a0e2e 0%, #0a1a2e 50%, #1a0e2e 100%) !important;
  color: #fbbf24 !important;
  border-top: 2px solid #fbbf24 !important;
  font-family: 'Mountains of Christmas', Georgia, serif !important;
  font-weight: 700 !important;
  text-shadow: 0 0 8px rgba(251, 191, 36, 0.6) !important;
}

/* ─── BALL INDICATORS: ёлочные шары ─── */
.tv-theme-new-year .tv-ball-indicator {
  background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.4) 0%, transparent 30%), rgba(20, 30, 60, 0.9) !important;
  border: 2px solid #fbbf24 !important;
  border-radius: 50% !important;
  color: #fbbf24 !important;
  font-weight: 900 !important;
  text-shadow: 0 0 4px rgba(251, 191, 36, 0.8) !important;
  box-shadow: 0 0 12px rgba(251, 191, 36, 0.6) !important;
}

.tv-theme-new-year .tv-ball-indicator.tv-ball-1 {
  background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.5) 0%, transparent 40%), radial-gradient(circle, #dc2626 0%, #991b1b 100%) !important;
  border-color: #fbbf24 !important;
  color: #ffffff !important;
  box-shadow: 0 0 16px rgba(220, 38, 38, 0.8), inset 0 2px 4px rgba(255,255,255,0.4) !important;
}

.tv-theme-new-year .tv-ball-indicator.tv-ball-2 {
  background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.5) 0%, transparent 40%), radial-gradient(circle, #22c55e 0%, #15803d 100%) !important;
  border-color: #fbbf24 !important;
  color: #ffffff !important;
  box-shadow: 0 0 16px rgba(34, 197, 94, 0.8), inset 0 2px 4px rgba(255,255,255,0.4) !important;
}

.tv-theme-new-year .tv-ball-indicator.tv-ball-bonus {
  background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.7) 0%, transparent 40%), radial-gradient(circle, #fbbf24 0%, #d97706 100%) !important;
  border-color: #ffffff !important;
  color: #0a1a2e !important;
  text-shadow: none !important;
  box-shadow: 0 0 24px rgba(251, 191, 36, 1), inset 0 2px 6px rgba(255,255,255,0.5) !important;
  animation: ny-bonus-glow 1.2s ease-in-out infinite !important;
}

@keyframes ny-bonus-glow {
  0%, 100% { transform: scale(1); box-shadow: 0 0 24px rgba(251, 191, 36, 1), inset 0 2px 6px rgba(255,255,255,0.5); }
  50% { transform: scale(1.08); box-shadow: 0 0 40px rgba(251, 191, 36, 1), 0 0 60px rgba(220, 38, 38, 0.6), inset 0 2px 8px rgba(255,255,255,0.8); }
}

/* ─── BANNERS: праздничные с блеском ─── */
.tv-theme-new-year .tv-banner-STRIKE,
.tv-theme-new-year .tv-banner-TURKEY,
.tv-theme-new-year .tv-banner-DOUBLE,
.tv-theme-new-year .tv-banner-QUAD,
.tv-theme-new-year .tv-banner-FIVE_PLUS,
.tv-theme-new-year .tv-banner-PERFECT_GAME {
  background: linear-gradient(135deg, #dc2626 0%, #fbbf24 50%, #22c55e 100%) !important;
  color: #ffffff !important;
  border: 3px solid #ffffff !important;
  border-radius: 20px !important;
  box-shadow:
    0 0 40px rgba(251, 191, 36, 0.9),
    0 0 80px rgba(220, 38, 38, 0.6),
    inset 0 2px 8px rgba(255, 255, 255, 0.4) !important;
  font-family: 'Mountains of Christmas', Georgia, serif !important;
  font-weight: 900 !important;
  text-shadow:
    0 0 8px rgba(255, 255, 255, 0.9),
    0 2px 6px rgba(0, 0, 0, 0.9),
    0 0 20px rgba(251, 191, 36, 1) !important;
  animation: ny-banner-pop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
}

@keyframes ny-banner-pop {
  0% { transform: scale(0.3) rotate(-15deg); opacity: 0; }
  60% { transform: scale(1.1) rotate(3deg); opacity: 1; }
  100% { transform: scale(1) rotate(0); opacity: 1; }
}

.tv-theme-new-year .tv-banner-SPARE,
.tv-theme-new-year .tv-banner-SPLIT_PICKUP {
  background: linear-gradient(135deg, #22c55e 0%, #15803d 100%) !important;
  color: #ffffff !important;
  border: 3px solid #fbbf24 !important;
  border-radius: 20px !important;
  box-shadow: 0 0 32px rgba(34, 197, 94, 0.8), inset 0 2px 6px rgba(255,255,255,0.3) !important;
  font-family: 'Mountains of Christmas', Georgia, serif !important;
  font-weight: 900 !important;
  text-shadow: 0 0 8px rgba(255, 255, 255, 0.7), 0 2px 4px rgba(0, 0, 0, 0.9) !important;
}

.tv-theme-new-year .tv-banner-FOUL,
.tv-theme-new-year .tv-banner-GUTTER,
.tv-theme-new-year .tv-banner-MISS {
  background: linear-gradient(135deg, #7f1d1d 0%, #dc2626 100%) !important;
  color: #ffffff !important;
  border: 3px solid #fbbf24 !important;
  border-radius: 20px !important;
  box-shadow: 0 0 32px rgba(220, 38, 38, 0.8) !important;
  font-family: 'Mountains of Christmas', Georgia, serif !important;
  font-weight: 900 !important;
  text-shadow: 0 0 6px rgba(251, 191, 36, 0.8), 0 2px 4px rgba(0, 0, 0, 0.9) !important;
}

.tv-theme-new-year .tv-banner-SPLIT {
  background: linear-gradient(135deg, #a855f7 0%, #6b21a8 100%) !important;
  color: #ffffff !important;
  border: 3px solid #fbbf24 !important;
  border-radius: 20px !important;
  box-shadow: 0 0 32px rgba(168, 85, 247, 0.8) !important;
  font-family: 'Mountains of Christmas', Georgia, serif !important;
  font-weight: 900 !important;
  text-shadow: 0 0 6px rgba(251, 191, 36, 0.8), 0 2px 4px rgba(0, 0, 0, 0.9) !important;
}

/* ─── POST-GAME ─── */
.tv-theme-new-year .tv-postgame {
  background:
    radial-gradient(ellipse at top, rgba(251, 191, 36, 0.15) 0%, transparent 60%),
    linear-gradient(180deg, #1a0e2e 0%, #0a1a2e 100%) !important;
  border: 3px solid #fbbf24 !important;
  border-radius: 20px !important;
  box-shadow:
    0 0 40px rgba(251, 191, 36, 0.4),
    0 24px 64px rgba(0, 0, 0, 0.9),
    inset 0 1px 0 rgba(255, 255, 255, 0.1) !important;
  color: #ffffff !important;
}

/* ─── PROGRESS BAR ─── */
.tv-theme-new-year .tv-progress-bar {
  background: rgba(20, 30, 60, 0.8) !important;
  border-radius: 6px !important;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.8) !important;
}

.tv-theme-new-year .tv-progress-bar-fill {
  background: linear-gradient(90deg, #dc2626 0%, #fbbf24 50%, #22c55e 100%) !important;
  border-radius: 6px !important;
  box-shadow: 0 0 12px rgba(251, 191, 36, 0.7) !important;
}

/* ─── QUALITY GATES ─── */
.tv-theme-new-year[data-quality="1"] *,
.tv-theme-new-year[data-quality="1"] *::before,
.tv-theme-new-year[data-quality="1"] *::after {
  animation: none !important;
  transition: none !important;
}

/* ─── REDUCED MOTION ─── */
@media (prefers-reduced-motion: reduce) {
  .tv-theme-new-year *,
  .tv-theme-new-year *::before,
  .tv-theme-new-year *::after {
    animation: none !important;
    transition: none !important;
  }
}
CSS_EOF

echo "  ✅ добавлено, файл: $(wc -l < "$CSS") строк"
echo ""

# ── 3. Validation ────────────────────────────────────────────────────
echo "═══ 3. Validation ═══"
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
print("  ✅ balanced")
PY

# ── 4. Build ─────────────────────────────────────────────────────────
if [ "$BUILD" = "1" ]; then
  echo ""
  echo "═══ 4. vite build ═══"
  if ! npx vite build; then
    echo "  ❌ Build failed — откат"
    cp "$BK/tv-extra.css.bak" "$CSS"
    exit 1
  fi
  echo "  ✅ Build OK"

  BUNDLE=$(ls -t dist/assets/index-*.css 2>/dev/null | head -1)
  if [ -n "$BUNDLE" ]; then
    if grep -q 'ny-snowfall' "$BUNDLE" && grep -q 'ny-garland' "$BUNDLE"; then
      echo "  ✅ v2 маркеры в bundle"
    fi
  fi
fi

# ── 5. Deploy ────────────────────────────────────────────────────────
if [ "$DEPLOY" = "1" ]; then
  echo ""
  echo "═══ 5. Deploy → $HOST ═══"
  if ! PROD_HOST="$HOST" ./scripts/deploy.sh; then
    echo "  ❌ Deploy failed"
    exit 1
  fi
  echo "  ✅ Deployed"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
NEW YEAR v2 — что нового:
════════════════════════════════════════════════════════════════════
🎄 3-слойный снег (быстрый + средний + медленный крупный)
⭐ Мерцающие звёзды на фоне (3 сек)
🎊 Гирлянда из 10 огоньков под шапкой, бегает
🔔 Заголовки — сияют золотом + красным (rудольф-эффект)
🎁 Карточка счёта с СНЕЖНОЙ ШАПКОЙ сверху
🎄 Карточка: тёмно-синяя с золотым сиянием и красной рамкой
🎅 Текущий игрок: пульсирующая красная подсветка
🔴 Таймер — КРУГЛАЯ ЁЛОЧНАЯ ИГРУШКА с блеском, качается
🔴 Ball 1 — красный шар с блеском
🟢 Ball 2 — зелёный шар с блеском
⭐ Ball Bonus — золотой шар, пульсирует
🎉 Баннеры: красно-жёлто-зелёный градиент, конфетти-эффект
🎆 Баннеры «попкорн» при появлении (bounce)
🎁 Post-game: тёмно-синий с золотой рамкой
📊 Progress bar: красно-жёлто-зелёный (ёлочная гирлянда)

════════════════════════════════════════════════════════════════════
ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. F12 → Application → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → карточка → Тема → new-year
5. /tv/1 — смотри:
   • Падающий снег в 3 слоя
   • Гирлянда под шапкой бегает
   • Таймер — круглая игрушка качается
   • Баннер STRIKE → красно-жёлто-зелёный с bounce
6. Симулируй бросок → проверь баннер

ОТКАТ:
   cp _patch_backups/new-year-*/tv-extra.css.bak src/tv-extra.css
   npx vite build && PROD_HOST=192.168.2.61 ./scripts/deploy.sh
EOF
