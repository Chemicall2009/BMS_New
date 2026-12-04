#!/usr/bin/env bash
# rewrite_4_themes.sh
#   Полная перезапись тем: paper, leather, circuit, mechanism.
#   Удаляет ВСЕ top-level .tv-theme-{X} блоки, добавляет новые v2.
#
#   --dry-run   : показать что удалится
#   --no-build  : только локальные изменения
#   --deploy    : build + deploy на 192.168.2.61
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

THEMES=(paper leather circuit mechanism)

echo "═══ 1. Текущее состояние ═══"
echo "  файл: $CSS ($(wc -l < "$CSS") строк, $(du -h "$CSS" | cut -f1))"
for t in "${THEMES[@]}"; do
  echo "  .tv-theme-$t: $(grep -c "tv-theme-$t" "$CSS" || true) вхождений"
done
echo ""

if [ "$DRY" = "1" ]; then
  echo "═══ DRY RUN — что будет удалено ═══"
  python3 <<'PY'
import pathlib
src = pathlib.Path("src/tv-extra.css").read_text()
themes = ["paper", "leather", "circuit", "mechanism"]
total = 0
for t in themes:
    marker = f".tv-theme-{t}"
    idx = 0
    spans = []
    while True:
        pos = src.find(marker, idx)
        if pos < 0: break
        brace = src.find("{", pos)
        if brace < 0: break
        # depth check
        depth = 0; in_str = False; s_char = ""
        i = 0
        while i < pos:
            c = src[i]
            if in_str:
                if c == s_char and (i == 0 or src[i-1] != "\\"): in_str = False
            elif c in ('"', "'"): in_str = True; s_char = c
            elif c == "{": depth += 1
            elif c == "}": depth -= 1
            i += 1
        if depth > 0:
            idx = brace + 1
            continue
        j = brace; d = 0; end = -1
        in_str = False
        while j < len(src):
            c = src[j]
            if in_str:
                if c == s_char and (j == 0 or src[j-1] != "\\"): in_str = False
            elif c in ('"', "'"): in_str = True; s_char = c
            elif c == "{": d += 1
            elif c == "}":
                d -= 1
                if d == 0: end = j + 1; break
            j += 1
        if end < 0: break
        line_no = src[:pos].count("\n") + 1
        spans.append((line_no, end - pos))
        idx = end
    if spans:
        print(f"  {t}: {len(spans)} блоков")
        for ln, sz in spans:
            print(f"    line {ln}, {sz} chars")
        total += len(spans)
    else:
        print(f"  {t}: блоков не найдено (пропущу)")
print(f"\n  ИТОГО удалится: {total} top-level блоков")
PY
  exit 0
fi

# ── Backup ─────────────────────────────────────────────────────────────
TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/4themes-$TS"
mkdir -p "$BK"
cp "$CSS" "$BK/tv-extra.css.bak"
echo "📦 Backup → $BK/"
echo ""

# ── 2. Удалить старые блоки ────────────────────────────────────────────
echo "═══ 2. Удаление старых блоков ═══"
python3 <<'PY'
import pathlib
p = pathlib.Path("src/tv-extra.css")
src = p.read_text()
themes = ["paper", "leather", "circuit", "mechanism"]
removed_total = 0

for t in themes:
    marker = f".tv-theme-{t}"
    idx = 0
    spans = []
    while True:
        pos = src.find(marker, idx)
        if pos < 0: break
        brace = src.find("{", pos)
        if brace < 0: break
        # depth check
        depth = 0; in_str = False; s_char = ""
        i = 0
        while i < pos:
            c = src[i]
            if in_str:
                if c == s_char and (i == 0 or src[i-1] != "\\"): in_str = False
            elif c in ('"', "'"): in_str = True; s_char = c
            elif c == "{": depth += 1
            elif c == "}": depth -= 1
            i += 1
        if depth > 0:
            idx = brace + 1
            continue
        j = brace; d = 0; end = -1
        in_str = False
        while j < len(src):
            c = src[j]
            if in_str:
                if c == s_char and (j == 0 or src[j-1] != "\\"): in_str = False
            elif c in ('"', "'"): in_str = True; s_char = c
            elif c == "{": d += 1
            elif c == "}":
                d -= 1
                if d == 0: end = j + 1; break
            j += 1
        if end < 0: break
        spans.append((pos, end))
        idx = end
    # delete reverse
    for start, end in sorted(spans, reverse=True):
        ws_start = start
        while ws_start > 0 and src[ws_start-1] in ' \t\n':
            ws_start -= 1
        ws_end = end
        while ws_end < len(src) and src[ws_end] in ' \t\n':
            ws_end += 1
        src = src[:ws_start] + src[ws_end:]
    if spans:
        print(f"  ✅ {t}: удалено {len(spans)} блоков")
        removed_total += len(spans)
    else:
        print(f"  ℹ️  {t}: нечего удалять")

p.write_text(src)
print(f"\n  ИТОГО удалено: {removed_total} блоков")
print(f"  файл теперь: {len(src.splitlines())} строк")
PY

# ── 3. Append новые темы ───────────────────────────────────────────────
echo ""
echo "═══ 3. Append новых тем ═══"

cat >> "$CSS" <<'CSS_EOF'

/* ═══════════════════════════════════════════════════════════════════
   PAPER v2 — kraft paper, ink, brass accents (2026-11-15 rewrite)
   ═══════════════════════════════════════════════════════════════════ */

.tv-theme-paper {
  --bg: #faf6ee !important;
  --header-bg: #f5efdf !important;
  --header-text: #1c1917 !important;
  --accent: #a16207 !important;
  --accent-text: #1c1917 !important;
  --accent-glow: 0 2px 0 rgba(28,25,23,0.15) !important;
  --card-bg: #fefcf7 !important;
  --card-border: #e7e0cf !important;
  --text-primary: #1c1917 !important;
  --text-secondary: #78716c !important;
  --timer-bg: #1c1917 !important;
  --ticker-bg: #f5efdf !important;
  --event-strike: #a16207 !important;
  --event-foul: #991b1b !important;
  --font-family: Georgia, 'Iowan Old Style', 'Palatino Linotype', serif !important;
  --table-header-bg: #f5efdf !important;
  --table-row-hover: #faf6ee !important;
  --table-row-active: #fef3c7 !important;

  background:
    repeating-linear-gradient(0deg, transparent 0 31px, rgba(120,113,108,0.06) 31px 32px),
    #faf6ee !important;
  color: #1c1917 !important;
  font-family: Georgia, 'Iowan Old Style', 'Palatino Linotype', serif !important;
}

.tv-theme-paper header {
  background: #f5efdf !important;
  color: #1c1917 !important;
  border-bottom: 2px dashed #a16207 !important;
  box-shadow: 0 1px 0 rgba(28,25,23,0.08) !important;
}

.tv-theme-paper header .text-3xl,
.tv-theme-paper header .text-2xl {
  color: #1c1917 !important;
  font-family: Georgia, serif !important;
  font-style: italic !important;
  letter-spacing: -0.01em !important;
  text-shadow: none !important;
}

.tv-theme-paper .tv-score-table {
  background: #fefcf7 !important;
  border: 1px solid #e7e0cf !important;
  border-radius: 6px !important;
  box-shadow: 2px 2px 0 rgba(28,25,23,0.08), 4px 4px 0 rgba(161,98,7,0.06) !important;
  backdrop-filter: none !important;
}

.tv-theme-paper thead th {
  background: transparent !important;
  color: #78716c !important;
  border-bottom: 2px solid #a16207 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.12em !important;
  font-family: Georgia, serif !important;
  font-weight: 700 !important;
}

.tv-theme-paper tbody td {
  border-bottom: 1px dashed #e7e0cf !important;
  color: #1c1917 !important;
  font-variant-numeric: tabular-nums !important;
  font-family: 'Courier New', monospace !important;
}

.tv-theme-paper .tv-row-current {
  background: #fef3c7 !important;
  border-left: 3px solid #a16207 !important;
}

.tv-theme-paper .tv-pin-deck {
  background: #fefcf7 !important;
  border: 1px solid #e7e0cf !important;
  border-radius: 4px !important;
  box-shadow: inset 0 0 0 1px rgba(28,25,23,0.04) !important;
}

.tv-theme-paper .tv-timer {
  background: #1c1917 !important;
  color: #faf6ee !important;
  border: 2px solid #a16207 !important;
  border-radius: 4px !important;
  font-family: 'Courier New', monospace !important;
  font-weight: 700 !important;
  font-variant-numeric: tabular-nums !important;
  box-shadow: 3px 3px 0 rgba(161,98,7,0.3) !important;
}

.tv-theme-paper [class*="ticker"] {
  background: #f5efdf !important;
  color: #1c1917 !important;
  border-top: 2px dashed #a16207 !important;
  font-family: Georgia, serif !important;
  font-style: italic !important;
}

.tv-theme-paper .tv-ball-indicator {
  background: #fefcf7 !important;
  border: 1px solid #a16207 !important;
  border-radius: 3px !important;
  color: #1c1917 !important;
  font-family: 'Courier New', monospace !important;
}

.tv-theme-paper .tv-ball-indicator.tv-ball-1 {
  background: #1c1917 !important;
  color: #faf6ee !important;
}

.tv-theme-paper .tv-ball-indicator.tv-ball-2 {
  background: #a16207 !important;
  color: #faf6ee !important;
}

.tv-theme-paper .tv-ball-indicator.tv-ball-bonus {
  background: linear-gradient(135deg, #a16207, #ca8a04) !important;
  color: #faf6ee !important;
  box-shadow: 0 0 0 2px #fef3c7 !important;
}

.tv-theme-paper .tv-banner-STRIKE,
.tv-theme-paper .tv-banner-TURKEY,
.tv-theme-paper .tv-banner-DOUBLE,
.tv-theme-paper .tv-banner-QUAD,
.tv-theme-paper .tv-banner-FIVE_PLUS,
.tv-theme-paper .tv-banner-PERFECT_GAME {
  background: #1c1917 !important;
  color: #fef3c7 !important;
  border: 2px solid #a16207 !important;
  border-radius: 4px !important;
  box-shadow: 6px 6px 0 rgba(161,98,7,0.35) !important;
  font-family: Georgia, serif !important;
  font-style: italic !important;
  font-weight: 900 !important;
}

.tv-theme-paper .tv-banner-SPARE,
.tv-theme-paper .tv-banner-SPLIT_PICKUP {
  background: #a16207 !important;
  color: #faf6ee !important;
  border: 2px solid #1c1917 !important;
  border-radius: 4px !important;
  box-shadow: 6px 6px 0 rgba(28,25,23,0.35) !important;
  font-family: Georgia, serif !important;
  font-style: italic !important;
  font-weight: 900 !important;
}

.tv-theme-paper .tv-banner-FOUL,
.tv-theme-paper .tv-banner-GUTTER,
.tv-theme-paper .tv-banner-MISS {
  background: #991b1b !important;
  color: #faf6ee !important;
  border: 2px solid #1c1917 !important;
  border-radius: 4px !important;
  font-family: Georgia, serif !important;
  font-style: italic !important;
  font-weight: 900 !important;
}

.tv-theme-paper .tv-postgame {
  background: #fefcf7 !important;
  border: 1px solid #e7e0cf !important;
  border-radius: 8px !important;
  box-shadow: 4px 4px 0 rgba(28,25,23,0.12) !important;
}

.tv-theme-paper[data-quality="1"] * { animation: none !important; transition: none !important; }

@media (prefers-reduced-motion: reduce) {
  .tv-theme-paper *, .tv-theme-paper *::before, .tv-theme-paper *::after {
    animation: none !important; transition: none !important;
  }
}

/* ═══════════════════════════════════════════════════════════════════
   LEATHER v2 — whisky lounge, gold, stitched borders (2026-11-15 rewrite)
   ═══════════════════════════════════════════════════════════════════ */

.tv-theme-leather {
  --bg: #1a0f08 !important;
  --header-bg: #241710 !important;
  --header-text: #f5e6d3 !important;
  --accent: #d4a373 !important;
  --accent-text: #f5e6d3 !important;
  --accent-glow: 0 0 32px rgba(212,163,115,0.5) !important;
  --card-bg: #261811 !important;
  --card-border: #4a3426 !important;
  --text-primary: #f5e6d3 !important;
  --text-secondary: #a68968 !important;
  --timer-bg: #d4a373 !important;
  --ticker-bg: #241710 !important;
  --event-strike: #d4a373 !important;
  --event-foul: #dc2626 !important;
  --font-family: Georgia, 'Cormorant Garamond', 'Palatino', serif !important;
  --table-header-bg: rgba(212,163,115,0.12) !important;
  --table-row-hover: rgba(212,163,115,0.06) !important;
  --table-row-active: rgba(212,163,115,0.18) !important;

  background: radial-gradient(ellipse at center, #2a1810 0%, #0f0905 100%) !important;
  color: #f5e6d3 !important;
  font-family: Georgia, 'Cormorant Garamond', 'Palatino', serif !important;
}

.tv-theme-leather header {
  background: #241710 !important;
  color: #f5e6d3 !important;
  border-bottom: 2px solid #d4a373 !important;
  box-shadow: 0 4px 24px rgba(0,0,0,0.5), inset 0 -1px 0 rgba(212,163,115,0.3) !important;
}

.tv-theme-leather header .text-3xl,
.tv-theme-leather header .text-2xl {
  color: #d4a373 !important;
  font-family: Georgia, serif !important;
  font-style: italic !important;
  text-shadow: 0 0 18px rgba(212,163,115,0.4) !important;
  letter-spacing: 0.01em !important;
}

.tv-theme-leather .tv-score-table {
  background: #261811 !important;
  border: 1px solid #4a3426 !important;
  border-radius: 10px !important;
  box-shadow: 0 8px 32px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(212,163,115,0.1) !important;
  backdrop-filter: none !important;
  position: relative;
}

.tv-theme-leather .tv-score-table::before {
  content: "" !important;
  position: absolute !important;
  inset: 6px !important;
  border: 1px dashed rgba(212,163,115,0.3) !important;
  border-radius: 6px !important;
  pointer-events: none !important;
}

.tv-theme-leather thead th {
  background: rgba(212,163,115,0.12) !important;
  color: #d4a373 !important;
  border-bottom: 1px solid #4a3426 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.12em !important;
  font-family: Georgia, serif !important;
  font-weight: 700 !important;
}

.tv-theme-leather tbody td {
  border-bottom: 1px solid rgba(74,52,38,0.5) !important;
  color: #f5e6d3 !important;
  font-variant-numeric: tabular-nums !important;
}

.tv-theme-leather .tv-row-current {
  background: rgba(212,163,115,0.18) !important;
  border-left: 3px solid #d4a373 !important;
}

.tv-theme-leather .tv-pin-deck {
  background: #261811 !important;
  border: 1px solid #4a3426 !important;
  border-radius: 8px !important;
  box-shadow: inset 0 0 0 1px rgba(212,163,115,0.08) !important;
}

.tv-theme-leather .tv-timer {
  background: #d4a373 !important;
  color: #1a0f08 !important;
  border: 1px solid #e6c27a !important;
  border-radius: 999px !important;
  font-family: Georgia, serif !important;
  font-style: italic !important;
  font-weight: 800 !important;
  font-variant-numeric: tabular-nums !important;
  box-shadow: 0 0 24px rgba(212,163,115,0.5), inset 0 -2px 0 rgba(0,0,0,0.15) !important;
}

.tv-theme-leather [class*="ticker"] {
  background: #241710 !important;
  color: #d4a373 !important;
  border-top: 1px solid #4a3426 !important;
  font-family: Georgia, serif !important;
  font-style: italic !important;
}

.tv-theme-leather .tv-ball-indicator {
  background: #261811 !important;
  border: 1px solid #4a3426 !important;
  border-radius: 999px !important;
  color: #d4a373 !important;
}

.tv-theme-leather .tv-ball-indicator.tv-ball-1 {
  background: #d4a373 !important;
  color: #1a0f08 !important;
  border-color: #e6c27a !important;
}

.tv-theme-leather .tv-ball-indicator.tv-ball-2 {
  background: transparent !important;
  border: 1px solid #d4a373 !important;
  color: #d4a373 !important;
}

.tv-theme-leather .tv-ball-indicator.tv-ball-bonus {
  background: linear-gradient(135deg, #d4a373, #f0d9b5) !important;
  color: #1a0f08 !important;
  border-color: #f0d9b5 !important;
  box-shadow: 0 0 24px rgba(212,163,115,0.7) !important;
}

.tv-theme-leather .tv-banner-STRIKE,
.tv-theme-leather .tv-banner-TURKEY,
.tv-theme-leather .tv-banner-DOUBLE,
.tv-theme-leather .tv-banner-QUAD,
.tv-theme-leather .tv-banner-FIVE_PLUS,
.tv-theme-leather .tv-banner-PERFECT_GAME {
  background: linear-gradient(135deg, #4a1414, #7f1d1d) !important;
  color: #f0d9b5 !important;
  border: 2px solid #d4a373 !important;
  border-radius: 8px !important;
  box-shadow: 0 12px 40px rgba(212,163,115,0.4), inset 0 0 0 4px rgba(0,0,0,0.3) !important;
  font-family: Georgia, serif !important;
  font-style: italic !important;
  font-weight: 900 !important;
}

.tv-theme-leather .tv-banner-SPARE,
.tv-theme-leather .tv-banner-SPLIT_PICKUP {
  background: linear-gradient(135deg, #1f2937, #374151) !important;
  color: #f0d9b5 !important;
  border: 2px solid #d4a373 !important;
  border-radius: 8px !important;
  box-shadow: 0 12px 40px rgba(212,163,115,0.35) !important;
  font-family: Georgia, serif !important;
  font-style: italic !important;
  font-weight: 900 !important;
}

.tv-theme-leather .tv-banner-FOUL,
.tv-theme-leather .tv-banner-GUTTER,
.tv-theme-leather .tv-banner-MISS {
  background: linear-gradient(135deg, #7f1d1d, #991b1b) !important;
  color: #f5e6d3 !important;
  border: 2px solid #dc2626 !important;
  border-radius: 8px !important;
  font-family: Georgia, serif !important;
  font-style: italic !important;
  font-weight: 900 !important;
}

.tv-theme-leather .tv-postgame {
  background: #261811 !important;
  border: 1px solid #4a3426 !important;
  border-radius: 16px !important;
  box-shadow: 0 24px 64px rgba(0,0,0,0.7), inset 0 0 0 1px rgba(212,163,115,0.1) !important;
}

.tv-theme-leather[data-quality="1"] * { animation: none !important; transition: none !important; }

@media (prefers-reduced-motion: reduce) {
  .tv-theme-leather *, .tv-theme-leather *::before, .tv-theme-leather *::after {
    animation: none !important; transition: none !important;
  }
}

/* ═══════════════════════════════════════════════════════════════════
   CIRCUIT v2 — PCB, emerald LEDs, glowing traces (2026-11-15 rewrite)
   ═══════════════════════════════════════════════════════════════════ */

.tv-theme-circuit {
  --bg: #061018 !important;
  --header-bg: #0a1620 !important;
  --header-text: #d1fae5 !important;
  --accent: #10b981 !important;
  --accent-text: #34d399 !important;
  --accent-glow: 0 0 24px rgba(16,185,129,0.6) !important;
  --card-bg: #0a1620 !important;
  --card-border: #1e3a2f !important;
  --text-primary: #d1fae5 !important;
  --text-secondary: #6ee7b7 !important;
  --timer-bg: #10b981 !important;
  --ticker-bg: #0a1620 !important;
  --event-strike: #34d399 !important;
  --event-foul: #f87171 !important;
  --font-family: 'JetBrains Mono', 'SF Mono', 'Menlo', monospace !important;
  --table-header-bg: rgba(16,185,129,0.1) !important;
  --table-row-hover: rgba(16,185,129,0.05) !important;
  --table-row-active: rgba(16,185,129,0.15) !important;

  background:
    repeating-linear-gradient(90deg, transparent 0 39px, rgba(16,185,129,0.04) 39px 40px),
    repeating-linear-gradient(0deg, transparent 0 39px, rgba(16,185,129,0.04) 39px 40px),
    radial-gradient(ellipse at center, #0a1f1a 0%, #061018 100%) !important;
  color: #d1fae5 !important;
  font-family: 'JetBrains Mono', 'SF Mono', 'Menlo', monospace !important;
}

.tv-theme-circuit header {
  background: #0a1620 !important;
  color: #d1fae5 !important;
  border-bottom: 1px solid #1e3a2f !important;
  box-shadow: 0 1px 0 #10b981, 0 0 24px rgba(16,185,129,0.2) !important;
}

.tv-theme-circuit header .text-3xl,
.tv-theme-circuit header .text-2xl {
  color: #34d399 !important;
  font-family: 'JetBrains Mono', monospace !important;
  font-weight: 800 !important;
  text-shadow: 0 0 18px rgba(52,211,153,0.6) !important;
  letter-spacing: -0.02em !important;
}

.tv-theme-circuit .tv-score-table {
  background: #0a1620 !important;
  border: 1px solid #1e3a2f !important;
  border-radius: 4px !important;
  box-shadow: 0 0 0 1px #10b981, 0 8px 32px rgba(16,185,129,0.15), inset 0 0 20px rgba(16,185,129,0.05) !important;
  backdrop-filter: none !important;
}

.tv-theme-circuit thead th {
  background: rgba(16,185,129,0.1) !important;
  color: #6ee7b7 !important;
  border-bottom: 1px solid #10b981 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.15em !important;
  font-family: 'JetBrains Mono', monospace !important;
  font-weight: 700 !important;
}

.tv-theme-circuit tbody td {
  border-bottom: 1px solid #1e3a2f !important;
  color: #d1fae5 !important;
  font-variant-numeric: tabular-nums !important;
  font-family: 'JetBrains Mono', monospace !important;
}

.tv-theme-circuit .tv-row-current {
  background: rgba(16,185,129,0.15) !important;
  border-left: 2px solid #10b981 !important;
  box-shadow: inset 4px 0 12px rgba(16,185,129,0.3) !important;
}

.tv-theme-circuit .tv-pin-deck {
  background: #0a1620 !important;
  border: 1px solid #1e3a2f !important;
  border-radius: 4px !important;
  box-shadow: inset 0 0 20px rgba(16,185,129,0.05) !important;
}

.tv-theme-circuit .tv-timer {
  background: #10b981 !important;
  color: #061018 !important;
  border: 1px solid #34d399 !important;
  border-radius: 2px !important;
  font-family: 'JetBrains Mono', monospace !important;
  font-weight: 800 !important;
  font-variant-numeric: tabular-nums !important;
  box-shadow: 0 0 24px rgba(16,185,129,0.7), inset 0 0 0 1px rgba(0,0,0,0.2) !important;
}

.tv-theme-circuit [class*="ticker"] {
  background: #0a1620 !important;
  color: #6ee7b7 !important;
  border-top: 1px solid #1e3a2f !important;
  font-family: 'JetBrains Mono', monospace !important;
}

.tv-theme-circuit .tv-ball-indicator {
  background: #0a1620 !important;
  border: 1px solid #1e3a2f !important;
  border-radius: 2px !important;
  color: #6ee7b7 !important;
  font-family: 'JetBrains Mono', monospace !important;
}

.tv-theme-circuit .tv-ball-indicator.tv-ball-1 {
  background: #10b981 !important;
  color: #061018 !important;
  border-color: #34d399 !important;
  box-shadow: 0 0 12px rgba(16,185,129,0.6) !important;
}

.tv-theme-circuit .tv-ball-indicator.tv-ball-2 {
  background: transparent !important;
  border: 1px solid #10b981 !important;
  color: #34d399 !important;
}

.tv-theme-circuit .tv-ball-indicator.tv-ball-bonus {
  background: #34d399 !important;
  color: #061018 !important;
  border-color: #6ee7b7 !important;
  box-shadow: 0 0 24px rgba(52,211,153,0.8), 0 0 48px rgba(16,185,129,0.4) !important;
}

.tv-theme-circuit .tv-banner-STRIKE,
.tv-theme-circuit .tv-banner-TURKEY,
.tv-theme-circuit .tv-banner-DOUBLE,
.tv-theme-circuit .tv-banner-QUAD,
.tv-theme-circuit .tv-banner-FIVE_PLUS,
.tv-theme-circuit .tv-banner-PERFECT_GAME {
  background: #061018 !important;
  color: #34d399 !important;
  border: 2px solid #10b981 !important;
  border-radius: 4px !important;
  box-shadow: 0 0 32px rgba(16,185,129,0.7), inset 0 0 20px rgba(16,185,129,0.15) !important;
  font-family: 'JetBrains Mono', monospace !important;
  font-weight: 800 !important;
  letter-spacing: 0.05em !important;
  text-shadow: 0 0 12px rgba(52,211,153,0.8) !important;
}

.tv-theme-circuit .tv-banner-SPARE,
.tv-theme-circuit .tv-banner-SPLIT_PICKUP {
  background: #061018 !important;
  color: #22d3ee !important;
  border: 2px solid #22d3ee !important;
  border-radius: 4px !important;
  box-shadow: 0 0 32px rgba(34,211,238,0.6) !important;
  font-family: 'JetBrains Mono', monospace !important;
  font-weight: 800 !important;
}

.tv-theme-circuit .tv-banner-FOUL,
.tv-theme-circuit .tv-banner-GUTTER,
.tv-theme-circuit .tv-banner-MISS {
  background: #061018 !important;
  color: #f87171 !important;
  border: 2px solid #f87171 !important;
  border-radius: 4px !important;
  box-shadow: 0 0 32px rgba(248,113,113,0.6) !important;
  font-family: 'JetBrains Mono', monospace !important;
  font-weight: 800 !important;
}

.tv-theme-circuit .tv-postgame {
  background: #0a1620 !important;
  border: 1px solid #10b981 !important;
  border-radius: 4px !important;
  box-shadow: 0 0 32px rgba(16,185,129,0.3), inset 0 0 32px rgba(16,185,129,0.05) !important;
}

.tv-theme-circuit[data-quality="1"] * { animation: none !important; transition: none !important; }

@media (prefers-reduced-motion: reduce) {
  .tv-theme-circuit *, .tv-theme-circuit *::before, .tv-theme-circuit *::after {
    animation: none !important; transition: none !important;
  }
}

/* ═══════════════════════════════════════════════════════════════════
   MECHANISM v2 — brass, gears, clockwork, steam (2026-11-15 rewrite)
   ═══════════════════════════════════════════════════════════════════ */

.tv-theme-mechanism {
  --bg: #1c1408 !important;
  --header-bg: #241a0a !important;
  --header-text: #e8d5a8 !important;
  --accent: #f59e0b !important;
  --accent-text: #fbbf24 !important;
  --accent-glow: 0 0 28px rgba(245,158,11,0.55) !important;
  --card-bg: #221808 !important;
  --card-border: #4a3a1a !important;
  --text-primary: #e8d5a8 !important;
  --text-secondary: #a88850 !important;
  --timer-bg: #f59e0b !important;
  --ticker-bg: #241a0a !important;
  --event-strike: #fbbf24 !important;
  --event-foul: #dc2626 !important;
  --font-family: Georgia, 'Playfair Display', 'Palatino', serif !important;
  --table-header-bg: rgba(245,158,11,0.1) !important;
  --table-row-hover: rgba(245,158,11,0.05) !important;
  --table-row-active: rgba(245,158,11,0.18) !important;

  background:
    radial-gradient(ellipse at 20% 30%, rgba(245,158,11,0.08) 0%, transparent 40%),
    radial-gradient(ellipse at 80% 70%, rgba(180,83,9,0.06) 0%, transparent 40%),
    radial-gradient(ellipse at center, #2a1e0a 0%, #0f0904 100%) !important;
  color: #e8d5a8 !important;
  font-family: Georgia, 'Playfair Display', 'Palatino', serif !important;
}

.tv-theme-mechanism header {
  background: #241a0a !important;
  color: #e8d5a8 !important;
  border-bottom: 2px solid #f59e0b !important;
  box-shadow: 0 2px 0 #b45309, 0 4px 16px rgba(245,158,11,0.15) !important;
}

.tv-theme-mechanism header .text-3xl,
.tv-theme-mechanism header .text-2xl {
  color: #fbbf24 !important;
  font-family: Georgia, serif !important;
  font-style: italic !important;
  text-shadow: 0 0 18px rgba(245,158,11,0.5) !important;
  letter-spacing: 0.02em !important;
}

.tv-theme-mechanism .tv-score-table {
  background: #221808 !important;
  border: 1px solid #4a3a1a !important;
  border-radius: 8px !important;
  box-shadow: 0 8px 32px rgba(0,0,0,0.5), 0 2px 0 #b45309, inset 0 0 20px rgba(245,158,11,0.04) !important;
  backdrop-filter: none !important;
}

.tv-theme-mechanism thead th {
  background: rgba(245,158,11,0.1) !important;
  color: #fbbf24 !important;
  border-bottom: 2px solid #b45309 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.15em !important;
  font-family: Georgia, serif !important;
  font-weight: 700 !important;
}

.tv-theme-mechanism tbody td {
  border-bottom: 1px solid #3a2d10 !important;
  color: #e8d5a8 !important;
  font-variant-numeric: tabular-nums !important;
}

.tv-theme-mechanism .tv-row-current {
  background: rgba(245,158,11,0.18) !important;
  border-left: 3px solid #f59e0b !important;
}

.tv-theme-mechanism .tv-pin-deck {
  background: #221808 !important;
  border: 1px solid #4a3a1a !important;
  border-radius: 6px !important;
  box-shadow: inset 0 0 20px rgba(245,158,11,0.05) !important;
}

.tv-theme-mechanism .tv-timer {
  background: #f59e0b !important;
  color: #1c1408 !important;
  border: 1px solid #fbbf24 !important;
  border-radius: 6px !important;
  font-family: Georgia, serif !important;
  font-style: italic !important;
  font-weight: 800 !important;
  font-variant-numeric: tabular-nums !important;
  box-shadow: 0 0 24px rgba(245,158,11,0.5), inset 0 -2px 0 rgba(0,0,0,0.2) !important;
}

.tv-theme-mechanism [class*="ticker"] {
  background: #241a0a !important;
  color: #fbbf24 !important;
  border-top: 2px solid #b45309 !important;
  font-family: Georgia, serif !important;
  font-style: italic !important;
}

.tv-theme-mechanism .tv-ball-indicator {
  background: #221808 !important;
  border: 1px solid #4a3a1a !important;
  border-radius: 6px !important;
  color: #e8d5a8 !important;
  font-family: Georgia, serif !important;
}

.tv-theme-mechanism .tv-ball-indicator.tv-ball-1 {
  background: #f59e0b !important;
  color: #1c1408 !important;
  border-color: #fbbf24 !important;
}

.tv-theme-mechanism .tv-ball-indicator.tv-ball-2 {
  background: #b45309 !important;
  color: #fef3c7 !important;
  border-color: #f59e0b !important;
}

.tv-theme-mechanism .tv-ball-indicator.tv-ball-bonus {
  background: linear-gradient(135deg, #f59e0b, #fbbf24) !important;
  color: #1c1408 !important;
  border-color: #fde68a !important;
  box-shadow: 0 0 24px rgba(245,158,11,0.7) !important;
}

.tv-theme-mechanism .tv-banner-STRIKE,
.tv-theme-mechanism .tv-banner-TURKEY,
.tv-theme-mechanism .tv-banner-DOUBLE,
.tv-theme-mechanism .tv-banner-QUAD,
.tv-theme-mechanism .tv-banner-FIVE_PLUS,
.tv-theme-mechanism .tv-banner-PERFECT_GAME {
  background: linear-gradient(135deg, #78350f, #92400e) !important;
  color: #fef3c7 !important;
  border: 2px solid #f59e0b !important;
  border-radius: 8px !important;
  box-shadow: 0 12px 40px rgba(245,158,11,0.5), inset 0 0 0 3px rgba(0,0,0,0.3) !important;
  font-family: Georgia, serif !important;
  font-style: italic !important;
  font-weight: 900 !important;
}

.tv-theme-mechanism .tv-banner-SPARE,
.tv-theme-mechanism .tv-banner-SPLIT_PICKUP {
  background: linear-gradient(135deg, #1e40af, #2563eb) !important;
  color: #fef3c7 !important;
  border: 2px solid #f59e0b !important;
  border-radius: 8px !important;
  box-shadow: 0 12px 40px rgba(37,99,235,0.4) !important;
  font-family: Georgia, serif !important;
  font-style: italic !important;
  font-weight: 900 !important;
}

.tv-theme-mechanism .tv-banner-FOUL,
.tv-theme-mechanism .tv-banner-GUTTER,
.tv-theme-mechanism .tv-banner-MISS {
  background: linear-gradient(135deg, #7f1d1d, #991b1b) !important;
  color: #fef3c7 !important;
  border: 2px solid #dc2626 !important;
  border-radius: 8px !important;
  font-family: Georgia, serif !important;
  font-style: italic !important;
  font-weight: 900 !important;
}

.tv-theme-mechanism .tv-postgame {
  background: #221808 !important;
  border: 1px solid #4a3a1a !important;
  border-radius: 12px !important;
  box-shadow: 0 24px 64px rgba(0,0,0,0.7), 0 2px 0 #b45309 !important;
}

.tv-theme-mechanism[data-quality="1"] * { animation: none !important; transition: none !important; }

@media (prefers-reduced-motion: reduce) {
  .tv-theme-mechanism *, .tv-theme-mechanism *::before, .tv-theme-mechanism *::after {
    animation: none !important; transition: none !important;
  }
}
CSS_EOF

echo "  ✅ добавлено, файл теперь: $(wc -l < "$CSS") строк"
echo ""

# ── 4. Verify CSS ──────────────────────────────────────────────────────
echo "═══ 4. Verify CSS ═══"
for t in "${THEMES[@]}"; do
  cnt=$(grep -c "tv-theme-$t" "$CSS" || true)
  has_v2=$(grep -c "tv-theme-$t v2\|$t v2" "$CSS" || true)
  echo "  .tv-theme-$t: $cnt вхождений, v2 markers: $has_v2"
done
echo ""

# ── 5. Build ───────────────────────────────────────────────────────────
if [ "$BUILD" = "1" ]; then
  echo "═══ 5. vite build ═══"
  if ! npx vite build; then
    echo "❌ Build failed — restoring backup"
    cp "$BK/tv-extra.css.bak" "$CSS"
    exit 1
  fi
  echo "  ✅ Build OK"
  echo ""
  echo "═══ 6. Verify bundle ═══"
  BUNDLE_CSS=$(ls -t dist/assets/index-*.css 2>/dev/null | head -1)
  if [ -n "$BUNDLE_CSS" ]; then
    echo "  bundle: $BUNDLE_CSS"
    for t in "${THEMES[@]}"; do
      if grep -q "tv-theme-$t" "$BUNDLE_CSS"; then
        echo "  ✅ $t in bundle"
      else
        echo "  ⚠️  $t NOT in bundle"
      fi
    done
  fi
fi

# ── 6. Deploy ──────────────────────────────────────────────────────────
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
paper:     крафт-бумага #faf6ee + сепия/латунь #a16207, serif italic,
           dashed lines, ink banner, stitch-free paper card
leather:   whisky-lounge #1a0f08 + золото #d4a373, serif italic,
           stitched inner border, gold pill timer, burgundy banner
circuit:   dark PCB #061018 + emerald #10b981, mono, glowing traces,
           LED timer pill, emerald neon banner
mechanism: brass #1c1408 + золото/латунь #f59e0b, serif italic,
           brass timer, copper/bronze banner, steam gradient

════════════════════════════════════════════════════════════════════
ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. F12 → Service Workers → Unregister
2. Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → карточка → Тема → выбрать каждую
5. /tv/1 — оценить

Если что-то не так — пришли:
  • скрин каждой темы
  • F12 Console (нет ли ошибок)
  • grep -c 'tv-theme-paper\|tv-theme-leather' src/tv-extra.css
EOF
