#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
ADMIN="src/modules/Admin/AdminPanel.tsx"
CSS="src/tv-extra.css"
for f in "$TV" "$ADMIN" "$CSS"; do
  [[ -f "$f" ]] || { echo "no $f"; exit 1; }
done

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/football-kuban-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/src/modules/Admin" "$BACKUP/src"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
cp "$ADMIN" "$BACKUP/src/modules/Admin/"
cp "$CSS" "$BACKUP/src/"
echo "Backup → $BACKUP"

TV="$TV" ADMIN="$ADMIN" CSS="$CSS" python3 <<'PY'
import os, pathlib, re, sys

def find_matching_brace(src, open_pos):
    """open_pos → '{'. Returns index of matching '}'."""
    if src[open_pos] != '{': return -1
    depth = 0; i = open_pos
    while i < len(src):
        ch = src[i]
        if ch in '"\'':
            q = ch; i += 1
            while i < len(src) and src[i] != q:
                if src[i] == '\\': i += 1
                i += 1
        elif ch == '{': depth += 1
        elif ch == '}':
            depth -= 1
            if depth == 0: return i
        i += 1
    return -1

def insert_into_map(src, map_decl_regex, new_entries, map_name, idempotent_check=True):
    """Insert new_entries before closing '}' of map. Returns (new_src, ok)."""
    if idempotent_check and '"football"' in src and '"kuban"' in src:
        return src, "skip"
    m = re.search(map_decl_regex, src)
    if not m:
        return src, f"decl not found: {map_decl_regex[:60]}"
    open_pos = src.find('{', m.start())
    if open_pos < 0: return src, "no open brace"
    close_pos = find_matching_brace(src, open_pos)
    if close_pos < 0: return src, "unbalanced"
    # Eat trailing comma+ws before close
    tail = src[:close_pos].rstrip()
    if tail and tail[-1] == ',':
        close_pos = len(tail) + 1  # keep comma
    # Insert before closing brace
    if not new_entries.endswith('\n'):
        new_entries += '\n'
    return src[:close_pos] + '\n' + new_entries.rstrip(',\n') + ',\n' + src[close_pos:], "ok"

# ══════════════════════════════════════════════════════════════
# TVPanel.tsx
# ══════════════════════════════════════════════════════════════
p = pathlib.Path(os.environ["TV"]); src = p.read_text()
orig = src

# ─── 1. THEMES ───
new_themes = '''  "football": {
    bg: "linear-gradient(135deg, #0a2810 0%, #1a4d26 60%, #041408 100%)",
    headerBg: "rgba(10, 40, 16, 0.92)",
    accent: "#00e676",
    accentText: "#0a2810",
    accentGlow: "0 0 28px rgba(0, 230, 118, 0.55), 0 0 48px rgba(255, 215, 0, 0.15)",
    cardBg: "rgba(8, 32, 14, 0.8)",
    cardBorder: "rgba(0, 230, 118, 0.25)",
    textPrimary: "#ffffff",
    textSecondary: "#86efac",
    tableHeaderBg: "rgba(0, 230, 118, 0.08)",
    tableRowHover: "rgba(0, 230, 118, 0.06)",
    tableRowActive: "rgba(255, 215, 0, 0.14)",
    timerBg: "rgba(0, 60, 20, 0.7)",
    timerBorder: "border-slate-950",
    timerText: "text-white",
    tickerBg: "#0a2810",
    tickerText: "text-white",
    glowColor: "rgba(0, 230, 118, 0.15)",
  },
  "kuban": {
    bg: "linear-gradient(135deg, #0d3d1f 0%, #1a5a2e 50%, #0d3d1f 100%)",
    headerBg: "linear-gradient(90deg, #0d3d1f 0%, #154d27 50%, #0d3d1f 100%)",
    accent: "#ffd700",
    accentText: "#0d3d1f",
    accentGlow: "0 0 28px rgba(255, 215, 0, 0.5), 0 0 48px rgba(34, 197, 94, 0.2)",
    cardBg: "rgba(10, 40, 20, 0.85)",
    cardBorder: "rgba(255, 215, 0, 0.3)",
    textPrimary: "#ffffff",
    textSecondary: "#a3e635",
    tableHeaderBg: "rgba(255, 215, 0, 0.10)",
    tableRowHover: "rgba(255, 215, 0, 0.06)",
    tableRowActive: "rgba(255, 215, 0, 0.18)",
    timerBg: "rgba(20, 80, 40, 0.8)",
    timerBorder: "border-yellow-900",
    timerText: "text-yellow-300",
    tickerBg: "#0d3d1f",
    tickerText: "#ffd700",
    glowColor: "rgba(255, 215, 0, 0.15)",
  },
'''
src, msg = insert_into_map(src, r'const\s+THEMES\s*:\s*Record<string,\s*ThemeConfig>', new_themes, "THEMES")
print(f"  [1 THEMES] {msg}")

# ─── 2. THEME_BANNER_STYLE ───
new_banner = '''  football: {
    fontFamily: "'Arial Black', 'Helvetica Neue', system-ui, sans-serif",
    textShadow: '0 4px 12px rgba(0,0,0,0.8), 0 0 40px rgba(0,230,118,0.6)',
    letterSpacing: '0.08em',
  },
  kuban: {
    fontFamily: "'Rubik', 'Arial Black', system-ui, sans-serif",
    textShadow: '0 4px 12px rgba(0,0,0,0.8), 0 0 40px rgba(255,215,0,0.6)',
    letterSpacing: '0.10em',
  },
'''
src, msg = insert_into_map(src, r'const\s+THEME_BANNER_STYLE\b', new_banner, "THEME_BANNER_STYLE")
print(f"  [2 THEME_BANNER_STYLE] {msg}")

# ─── 3. THEME_EMOJI ───
new_emoji = '''  football: {
    STRIKE:     ["⚽", "🥅", "🏆"],
    SPARE:      ["🥅", "👟", "✨"],
    DOUBLE:     ["⚽", "⚽", "🔥"],
    TRIPLE:     ["⚽", "⚽", "⚽", "🔥"],
    TURKEY:     ["⚽", "⚽", "⚽", "🔥", "🏆"],
    QUAD:       ["⚽", "⚽", "⚽", "⚽", "🏆"],
    FIVE_PLUS:  ["⚽", "🏆", "🔥", "👑"],
    PERFECT:    ["⚽", "🏆", "👑", "🥇"],
    FOUL:       ["🟨", "🟥", "⚠️"],
    GUTTER:     ["❌", "🚫"],
    MISS:       ["😤", "❌"],
    SPLIT:      ["😰", "💥"],
    _any:       ["⚽", "🥅", "🏆"],
  },
  kuban: {
    STRIKE:     ["🌾", "🏆", "💛", "💚"],
    SPARE:      ["🌾", "✨", "💚"],
    DOUBLE:     ["🌾", "🌾", "💛"],
    TRIPLE:     ["🌾", "🌾", "🌾", "🔥"],
    TURKEY:     ["🌾", "🌾", "🌾", "🔥", "🏆"],
    QUAD:       ["🌾", "🌾", "🌾", "🌾", "🏆"],
    FIVE_PLUS:  ["🌾", "🏆", "👑", "🔥"],
    PERFECT:    ["🌾", "🏆", "👑", "🥇"],
    FOUL:       ["🟨", "🟥", "💔"],
    GUTTER:     ["❌", "💔"],
    MISS:       ["😤", "💔"],
    SPLIT:      ["😰", "💔"],
    _any:       ["🌾", "🏆", "💛"],
  },
'''
src, msg = insert_into_map(src, r'const\s+THEME_EMOJI\b', new_emoji, "THEME_EMOJI")
print(f"  [3 THEME_EMOJI] {msg}")

# ─── 4. POSTGAME_CONFIGS — через Object.assign ───
if '"football"' not in src or True:
    oa = re.search(r'Object\.assign\(\s*POSTGAME_CONFIGS\s*,\s*\{', src)
    if oa:
        # matching closing brace
        open_pos = src.find('{', oa.start())
        close_pos = find_matching_brace(src, open_pos)
        if close_pos > 0:
            tail = src[:close_pos].rstrip()
            if tail and tail[-1] == ',':
                close_pos = len(tail) + 1
            new_pg = '''  football: { bg: "bg-[#0a2810]", trophy: "⚽", title: "МАТЧ ЗАВЕРШЁН", titleClass: "text-[#00e676] font-black uppercase" },
  kuban: { bg: "bg-[#0d3d1f]", trophy: "🌾", title: "КУБАНЬ — ВПЕРЁД!", titleClass: "text-[#ffd700] font-black uppercase" },
'''
            src = src[:close_pos] + '\n' + new_pg + src[close_pos:]
            print("  [4 POSTGAME] OK (Object.assign)")
        else:
            print("  [4 POSTGAME] FAIL: unbalanced Object.assign")
    else:
        print("  [4 POSTGAME] WARN: no Object.assign block — попробуй ручную правку")

# ─── 5. IDLE_CONFIGS ───
new_idle = '''  football: {
    bgClass: "bg-gradient-to-br from-green-900 to-green-950",
    textClass: "text-white",
    ballClass: "bg-white/20 border-2 border-white",
    emoji: "⚽",
    deco: <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(0,230,118,0.15))] pointer-events-none" />
  },
  kuban: {
    bgClass: "bg-gradient-to-br from-green-900 to-yellow-950",
    textClass: "text-yellow-400",
    ballClass: "bg-yellow-400/20 border-2 border-yellow-400",
    emoji: "🌾",
    deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,215,0,0.2))] pointer-events-none" />
  },
'''
src, msg = insert_into_map(src, r'const\s+IDLE_CONFIGS\b', new_idle, "IDLE_CONFIGS")
print(f"  [5 IDLE_CONFIGS] {msg}")

if src != orig:
    p.write_text(src)

# ══════════════════════════════════════════════════════════════
# AdminPanel.tsx — LANE_THEMES (string[])
# ══════════════════════════════════════════════════════════════
ap = pathlib.Path(os.environ["ADMIN"]); asrc = ap.read_text()
if '"football"' in asrc and '"kuban"' in asrc:
    print("  [6 AdminPanel] skip (already present)")
else:
    # LANE_THEMES = [ ... ] as const;
    m = re.search(r'const\s+LANE_THEMES\s*=\s*\[', asrc)
    if not m:
        print("  [6 AdminPanel] FAIL: LANE_THEMES not found")
    else:
        arr_open = asrc.find('[', m.start())
        arr_close = find_matching_brace(asrc, arr_open) if asrc[arr_open] == '{' else None
        # Not a brace, it's brackets — find matching ]
        depth = 0; i = arr_open
        while i < len(asrc):
            ch = asrc[i]
            if ch in '"\'':
                q = ch; i += 1
                while i < len(asrc) and asrc[i] != q:
                    if asrc[i] == '\\': i += 1
                    i += 1
            elif ch == '[': depth += 1
            elif ch == ']':
                depth -= 1
                if depth == 0: arr_close = i; break
            i += 1
        if arr_close > 0:
            tail = asrc[:arr_close].rstrip()
            if tail[-1] != ',':
                tail += ','
            insert = '\n  "football", "kuban"'
            asrc = tail + insert + '\n' + asrc[arr_close:]
            ap.write_text(asrc)
            print("  [6 AdminPanel] LANE_THEMES OK")
        else:
            print("  [6 AdminPanel] FAIL: cannot find ]")

# ══════════════════════════════════════════════════════════════
# tv-extra.css — append
# ══════════════════════════════════════════════════════════════
cp = pathlib.Path(os.environ["CSS"]); css = cp.read_text()
if 'tv-theme-football' in css and 'tv-theme-kuban' in css:
    print("  [7 CSS] skip (already present)")
else:
    css_block = r'''

/* ═══════════════ FOOTBALL ═══════════════ */
.tv-theme-football {
  position: relative;
  overflow: hidden;
  background:
    repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0 2px, transparent 2px 80px),
    radial-gradient(circle at 50% 50%, rgba(0,230,118,0.05) 0%, transparent 60%),
    radial-gradient(circle at 50% 0%, #1a4d26 0%, #0a2810 60%, #041408 100%);
}
.tv-theme-football::before {
  content: ""; position: absolute; top: 50%; left: 50%;
  width: min(40vh, 400px); height: min(40vh, 400px);
  border: 3px solid rgba(255,255,255,0.15);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}
.tv-theme-football::after {
  content: ""; position: absolute; top: 50%; left: 0; right: 0;
  height: 3px; background: rgba(255,255,255,0.15);
  pointer-events: none;
}
.tv-theme-football header {
  background: rgba(10, 40, 16, 0.92) !important;
  border-bottom: 3px solid #ffd700;
  box-shadow: 0 4px 20px rgba(0, 230, 118, 0.2);
}
.tv-theme-football header h1,
.tv-theme-football header .text-3xl,
.tv-theme-football header .text-2xl { color: #ffd700; text-shadow: 0 2px 8px rgba(0,0,0,0.6); }
.tv-theme-football .tv-score-table {
  background: rgba(8, 32, 14, 0.8);
  border: 2px solid rgba(0, 230, 118, 0.25);
  box-shadow: 0 8px 32px rgba(0,0,0,0.6), inset 0 0 60px rgba(0,230,118,0.05);
}
.tv-theme-football thead th {
  background: linear-gradient(180deg, rgba(0,230,118,0.15), rgba(0,230,118,0.05));
  color: #ffd700;
  border-bottom: 2px solid rgba(0,230,118,0.3);
}
.tv-theme-football .tv-row-current {
  background: rgba(255, 215, 0, 0.12) !important;
  border-left: 4px solid #ffd700;
  box-shadow: inset 0 0 20px rgba(255,215,0,0.1);
}
.tv-theme-football .tv-pin-deck {
  background:
    repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0 1px, transparent 1px 14px),
    repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0 1px, transparent 1px 14px),
    rgba(8, 32, 14, 0.9);
  border: 2px solid rgba(0, 230, 118, 0.3);
}
.tv-theme-football .tv-timer {
  background: rgba(0, 60, 20, 0.7);
  color: #00e676;
  border: 2px solid rgba(0, 230, 118, 0.4);
}
.tv-theme-football [class*="ticker"] {
  background: #0a2810;
  color: #00e676;
}
.tv-theme-football .tv-ball-indicator.tv-ball-1 {
  background: linear-gradient(135deg, #00e676, #00b359); color: #0a2810; font-weight: 900;
}
.tv-theme-football .tv-ball-indicator.tv-ball-2 {
  background: linear-gradient(135deg, #ffd700, #ffb300); color: #0a2810; font-weight: 900;
}
.tv-theme-football .tv-ball-indicator.tv-ball-bonus {
  background: linear-gradient(135deg, #ef4444, #b91c1c); color: #fff;
  animation: tx-football-bonus-pulse 1.5s ease-in-out infinite;
}
@keyframes tx-football-bonus-pulse {
  0%, 100% { transform: scale(1); box-shadow: 0 0 20px rgba(239,68,68,0.5); }
  50% { transform: scale(1.05); box-shadow: 0 0 40px rgba(239,68,68,0.9); }
}
.tv-theme-football .tv-banner-STRIKE,
.tv-theme-football .tv-banner-TURKEY,
.tv-theme-football .tv-banner-DOUBLE,
.tv-theme-football .tv-banner-QUAD,
.tv-theme-football .tv-banner-FIVE_PLUS,
.tv-theme-football .tv-banner-PERFECT_GAME {
  background: linear-gradient(135deg, #00e676, #ffd700);
  color: #0a2810; font-weight: 900;
  border: 3px solid #fff;
  box-shadow: 0 0 40px rgba(0,230,118,0.7);
}
.tv-theme-football .tv-banner-SPARE { background: linear-gradient(135deg, #22c55e, #16a34a); color: #fff; }
.tv-theme-football .tv-banner-FOUL,
.tv-theme-football .tv-banner-GUTTER,
.tv-theme-football .tv-banner-MISS { background: linear-gradient(135deg, #dc2626, #991b1b); color: #fff; }
.tv-theme-football .tv-postgame {
  background: linear-gradient(135deg, #0a2810 0%, #1a4d26 100%);
  border: 3px solid #ffd700;
  box-shadow: 0 0 60px rgba(0,230,118,0.3);
}
.tv-theme-football[data-quality="1"] *,
.tv-theme-football[data-quality="1"] *::before,
.tv-theme-football[data-quality="1"] *::after { animation: none !important; transition: none !important; }
.tv-theme-football[data-quality="3"]::before,
.tv-theme-football[data-quality="4"]::before,
.tv-theme-football[data-quality="5"]::before {
  animation: tx-football-circle-rotate 30s linear infinite;
}
@keyframes tx-football-circle-rotate {
  from { transform: translate(-50%, -50%) rotate(0deg); }
  to   { transform: translate(-50%, -50%) rotate(360deg); }
}
@media (prefers-reduced-motion: reduce) {
  .tv-theme-football *, .tv-theme-football *::before, .tv-theme-football *::after { animation: none !important; }
}

/* ═══════════════ KUBAN ═══════════════ */
.tv-theme-kuban {
  position: relative; overflow: hidden;
  background:
    radial-gradient(ellipse at 50% -20%, rgba(255,215,0,0.15) 0%, transparent 50%),
    linear-gradient(135deg, #0d3d1f 0%, #1a5a2e 50%, #0d3d1f 100%);
}
.tv-theme-kuban::before {
  content: ""; position: absolute; top: -60px; right: -60px;
  width: 200px; height: 200px;
  background: radial-gradient(circle, rgba(255,215,0,0.4) 0%, rgba(255,215,0,0.15) 40%, transparent 70%);
  border-radius: 50%; pointer-events: none;
}
.tv-theme-kuban::after {
  content: ""; position: absolute; bottom: 0; left: 0; right: 0; height: 80px;
  background-image:
    repeating-linear-gradient(90deg, transparent 0 18px, rgba(232,184,48,0.4) 18px 20px, transparent 20px 38px),
    linear-gradient(0deg, rgba(232,184,48,0.15) 0%, transparent 100%);
  pointer-events: none;
}
.tv-theme-kuban header {
  background: linear-gradient(90deg, #0d3d1f 0%, #1a5a2e 50%, #0d3d1f 100%) !important;
  border-bottom: 3px solid #ffd700;
  box-shadow: 0 4px 20px rgba(255, 215, 0, 0.25);
}
.tv-theme-kuban header h1,
.tv-theme-kuban header .text-3xl,
.tv-theme-kuban header .text-2xl {
  color: #ffd700;
  text-shadow: 0 2px 8px rgba(0,0,0,0.6), 0 0 30px rgba(255,215,0,0.3);
  letter-spacing: 0.05em;
}
.tv-theme-kuban .tv-score-table {
  background: rgba(10, 40, 20, 0.85);
  border: 2px solid rgba(255, 215, 0, 0.3);
  box-shadow: 0 8px 32px rgba(0,0,0,0.6), inset 0 0 40px rgba(255,215,0,0.03);
}
.tv-theme-kuban thead th {
  background: linear-gradient(180deg, rgba(255,215,0,0.18), rgba(255,215,0,0.06));
  color: #ffd700;
  border-bottom: 2px solid rgba(255, 215, 0, 0.3);
  font-weight: 900;
}
.tv-theme-kuban .tv-row-current {
  background: rgba(255, 215, 0, 0.14) !important;
  border-left: 4px solid #ffd700;
  box-shadow: inset 0 0 24px rgba(255,215,0,0.12);
}
.tv-theme-kuban .tv-pin-deck {
  background: rgba(10, 40, 20, 0.9);
  border: 2px solid rgba(255, 215, 0, 0.35);
}
.tv-theme-kuban .tv-timer {
  background: linear-gradient(135deg, #0d3d1f, #1a5a2e);
  color: #ffd700;
  border: 2px solid rgba(255, 215, 0, 0.4);
  font-weight: 900;
}
.tv-theme-kuban [class*="ticker"] {
  background: linear-gradient(90deg, #0d3d1f 0%, #154d27 100%);
  color: #ffd700;
  border-top: 2px solid rgba(255, 215, 0, 0.3);
}
.tv-theme-kuban .tv-ball-indicator.tv-ball-1 {
  background: linear-gradient(135deg, #ffd700, #e8b830); color: #0d3d1f; font-weight: 900;
}
.tv-theme-kuban .tv-ball-indicator.tv-ball-2 {
  background: linear-gradient(135deg, #22c55e, #16a34a); color: #fff; font-weight: 900;
}
.tv-theme-kuban .tv-ball-indicator.tv-ball-bonus {
  background: linear-gradient(135deg, #ffd700, #22c55e); color: #0d3d1f;
  animation: tx-kuban-bonus-glow 1.8s ease-in-out infinite;
}
@keyframes tx-kuban-bonus-glow {
  0%, 100% { box-shadow: 0 0 20px rgba(255,215,0,0.5); }
  50% { box-shadow: 0 0 40px rgba(255,215,0,0.9), 0 0 60px rgba(34,197,94,0.6); }
}
.tv-theme-kuban .tv-banner-STRIKE,
.tv-theme-kuban .tv-banner-TURKEY,
.tv-theme-kuban .tv-banner-DOUBLE,
.tv-theme-kuban .tv-banner-QUAD,
.tv-theme-kuban .tv-banner-FIVE_PLUS,
.tv-theme-kuban .tv-banner-PERFECT_GAME {
  background: linear-gradient(135deg, #ffd700 0%, #e8b830 50%, #22c55e 100%);
  color: #0d3d1f; font-weight: 900;
  border: 3px solid #fff;
  box-shadow: 0 0 40px rgba(255,215,0,0.6), 0 8px 24px rgba(0,0,0,0.6);
  text-transform: uppercase; letter-spacing: 0.05em;
}
.tv-theme-kuban .tv-banner-SPARE {
  background: linear-gradient(135deg, #22c55e, #16a34a); color: #fff; border: 2px solid #ffd700;
}
.tv-theme-kuban .tv-banner-FOUL,
.tv-theme-kuban .tv-banner-GUTTER,
.tv-theme-kuban .tv-banner-MISS {
  background: linear-gradient(135deg, #dc2626, #991b1b); color: #fff; border: 2px solid #ffd700;
}
.tv-theme-kuban .tv-postgame {
  background: linear-gradient(135deg, #0d3d1f 0%, #1a5a2e 100%);
  border: 3px solid #ffd700;
  box-shadow: 0 0 60px rgba(255,215,0,0.3);
}
.tv-theme-kuban[data-quality="1"] *,
.tv-theme-kuban[data-quality="1"] *::before,
.tv-theme-kuban[data-quality="1"] *::after { animation: none !important; transition: none !important; }
.tv-theme-kuban[data-quality="3"]::before,
.tv-theme-kuban[data-quality="4"]::before,
.tv-theme-kuban[data-quality="5"]::before { animation: tx-kuban-sun-pulse 4s ease-in-out infinite; }
@keyframes tx-kuban-sun-pulse {
  0%, 100% { opacity: 0.6; transform: scale(1); }
  50%      { opacity: 1;   transform: scale(1.1); }
}
.tv-theme-kuban[data-quality="4"]::after,
.tv-theme-kuban[data-quality="5"]::after { animation: tx-kuban-wheat-sway 6s ease-in-out infinite; }
@keyframes tx-kuban-wheat-sway {
  0%, 100% { transform: skewX(0deg); }
  50%      { transform: skewX(2deg); }
}
@media (prefers-reduced-motion: reduce) {
  .tv-theme-kuban *, .tv-theme-kuban *::before, .tv-theme-kuban *::after { animation: none !important; }
}
'''
    cp.write_text(css + css_block)
    print("  [7 CSS] football + kuban appended")

print("  done.")
PY
[[ $? -eq 0 ]] || { echo "[FAIL] python patch failed"; exit 1; }

echo ""
echo "── Verification ──"
echo -n "  TvPanel \"football\":     "; grep -c '"football"' "$TV" || true
echo -n "  TvPanel \"kuban\":        "; grep -c '"kuban"' "$TV" || true
echo -n "  TvPanel 'football:'      "; grep -cE '^  football:' "$TV" || true
echo -n "  TvPanel 'kuban:'         "; grep -cE '^  kuban:' "$TV" || true
echo -n "  CSS .tv-theme-football:  "; grep -c 'tv-theme-football' "$CSS" || true
echo -n "  CSS .tv-theme-kuban:     "; grep -c 'tv-theme-kuban' "$CSS" || true
echo -n "  Admin LANE_THEMES:       "; grep -c '"football"' "$ADMIN" || true

echo ""
echo "Building..."
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"
    rm -f "$BUILD_LOG"
    echo "[OK] build OK"
else
    echo "[FAIL] build output (last 40 lines):"
    tail -40 "$BUILD_LOG"
    rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$ADMIN"
    cp "$BACKUP/src/tv-extra.css" "$CSS"
    echo "[FAIL] build — rolled back"
    exit 1
fi

echo ""
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'SW: {m.group(0)} -> {new}')
"
