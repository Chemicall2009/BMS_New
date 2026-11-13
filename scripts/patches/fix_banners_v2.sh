#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
CSS="src/tv-extra.css"
for f in "$TV" "$CSS"; do [[ -f "$f" ]] || { echo "no $f"; exit 1; }; done

# ── 0. Откат из бэкапа banners-* (состояние ДО сломанного фикса) ──
CLEAN=$(ls -dt _patch_backups/banners-*/ 2>/dev/null | head -1)
[[ -d "$CLEAN" ]] || { echo "no banners-* backup"; exit 1; }
echo "Clean: $CLEAN"
cp "$CLEAN/src/modules/TvPanel/TvPanel.tsx" "$TV"
cp "$CLEAN/src/tv-extra.css" "$CSS"
echo "✓ Restored clean"

# Проверка что чисто
if grep -q '0 0 48px rgba(0,0,0,0.5)",0' "$TV" 2>/dev/null; then
    echo "❌ backup содержит мусор"; exit 1
fi

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/banners-v2-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/src"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
cp "$CSS" "$BACKUP/src/"
echo "Backup → $BACKUP"

TV="$TV" CSS="$CSS" python3 <<'PY'
import os, pathlib, re, sys

tv = pathlib.Path(os.environ["TV"]); tsrc = tv.read_text()
css = pathlib.Path(os.environ["CSS"]); csrc = css.read_text()
t_orig, c_orig = tsrc, csrc

def find_matching(src, op_pos):
    depth = 0; i = op_pos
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

def replace_block_in_map(tsrc, map_name, key, new_block):
    """Найти `const MAP_NAME ... = {` → в теле найти `key: {` → заменить блок."""
    m = re.search(rf'\bconst\s+{re.escape(map_name)}\b', tsrc)
    if not m: return tsrc, f"const {map_name} not found"
    eq_m = re.search(r'=\s*\{', tsrc[m.start():])
    if not eq_m: return tsrc, f"= {{ not found"
    body_start = m.start() + eq_m.start() + eq_m.group().rfind('{')
    body_end = find_matching(tsrc, body_start)
    if body_end < 0: return tsrc, "unbalanced map body"

    body = tsrc[body_start:body_end+1]

    # Найти `key: {` или `"key": {`
    key_re = re.compile(rf'([\s,{{])(["\']?{re.escape(key)}["\']?\s*:\s*\{{)', re.DOTALL)
    km = key_re.search(body)
    if not km:
        return tsrc, f"key '{key}' not found in {map_name}"

    # Найти open of key block
    op = body_start + km.start(2) + len(km.group(2)) - 1
    if tsrc[op] != '{': return tsrc, f"expected {{ at {op}"
    cp = find_matching(tsrc, op)
    if cp < 0: return tsrc, f"unbalanced '{key}' block"

    # Заменить
    return tsrc[:op] + new_block + tsrc[cp+1:], f"replaced '{key}'"

# ── 1. THEME_BANNER_STYLE.football ──
new_football = '''{
    fontFamily: "'Arial Black', 'Helvetica Neue', system-ui, sans-serif",
    color: "#ffffff",
    WebkitTextStroke: "2.5px rgba(0,0,0,0.92)",
    textShadow: "0 2px 6px rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.8), 0 0 48px rgba(0,0,0,0.6)",
    letterSpacing: "0.08em",
  }'''
tsrc, msg = replace_block_in_map(tsrc, "THEME_BANNER_STYLE", "football", new_football)
print(f"  [1a football] {msg}")

# ── 2. THEME_BANNER_STYLE.kuban ──
new_kuban = '''{
    fontFamily: "'Rubik', 'Arial Black', system-ui, sans-serif",
    color: "#ffffff",
    WebkitTextStroke: "2.5px rgba(0,0,0,0.92)",
    textShadow: "0 2px 6px rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.8), 0 0 48px rgba(0,0,0,0.6)",
    letterSpacing: "0.10em",
  }'''
tsrc, msg = replace_block_in_map(tsrc, "THEME_BANNER_STYLE", "kuban", new_kuban)
print(f"  [1b kuban] {msg}")

# ── 3. CSS: override football/kuban (светлый + обводка) ──
if 'OVERRIDE: Football/Kuban' not in csrc:
    override_fk = '''
/* ══════ OVERRIDE: Football/Kuban — светлый текст с обводкой ══════ */
.tv-theme-football .tv-banner-STRIKE,
.tv-theme-football .tv-banner-SPARE,
.tv-theme-football .tv-banner-TURKEY,
.tv-theme-football .tv-banner-DOUBLE,
.tv-theme-football .tv-banner-QUAD,
.tv-theme-football .tv-banner-FIVE_PLUS,
.tv-theme-football .tv-banner-PERFECT_GAME,
.tv-theme-kuban .tv-banner-STRIKE,
.tv-theme-kuban .tv-banner-SPARE,
.tv-theme-kuban .tv-banner-TURKEY,
.tv-theme-kuban .tv-banner-DOUBLE,
.tv-theme-kuban .tv-banner-QUAD,
.tv-theme-kuban .tv-banner-FIVE_PLUS,
.tv-theme-kuban .tv-banner-PERFECT_GAME {
  color: #ffffff !important;
  -webkit-text-stroke: 2.5px rgba(0, 0, 0, 0.92);
  paint-order: stroke fill;
  text-shadow:
    0 2px 6px rgba(0, 0, 0, 0.9),
    0 0 24px rgba(0, 0, 0, 0.8),
    0 0 48px rgba(0, 0, 0, 0.6) !important;
  font-weight: 900 !important;
}
'''
    csrc += override_fk
    print("  [3] added OVERRIDE football/kuban")

# ── 4. CSS: overlay для leather/circuit/paper ──
if 'OVERRIDE: Leather/Circuit/Paper' not in csrc:
    override_lcp = '''
/* ══════ OVERRIDE: Leather/Circuit/Paper — баннер = overlay ══════ */
.tv-theme-leather .tv-banner-STRIKE,
.tv-theme-leather .tv-banner-SPARE,
.tv-theme-leather .tv-banner-TURKEY,
.tv-theme-leather .tv-banner-DOUBLE,
.tv-theme-leather .tv-banner-QUAD,
.tv-theme-leather .tv-banner-FIVE_PLUS,
.tv-theme-leather .tv-banner-PERFECT_GAME,
.tv-theme-leather .tv-banner-GUTTER,
.tv-theme-leather .tv-banner-FOUL,
.tv-theme-leather .tv-banner-MISS,
.tv-theme-leather .tv-banner-SPLIT,
.tv-theme-leather .tv-banner-SPLIT_PICKUP,
.tv-theme-circuit .tv-banner-STRIKE,
.tv-theme-circuit .tv-banner-SPARE,
.tv-theme-circuit .tv-banner-TURKEY,
.tv-theme-circuit .tv-banner-DOUBLE,
.tv-theme-circuit .tv-banner-QUAD,
.tv-theme-circuit .tv-banner-FIVE_PLUS,
.tv-theme-circuit .tv-banner-PERFECT_GAME,
.tv-theme-circuit .tv-banner-GUTTER,
.tv-theme-circuit .tv-banner-FOUL,
.tv-theme-circuit .tv-banner-MISS,
.tv-theme-circuit .tv-banner-SPLIT,
.tv-theme-circuit .tv-banner-SPLIT_PICKUP,
.tv-theme-paper .tv-banner-STRIKE,
.tv-theme-paper .tv-banner-SPARE,
.tv-theme-paper .tv-banner-TURKEY,
.tv-theme-paper .tv-banner-DOUBLE,
.tv-theme-paper .tv-banner-QUAD,
.tv-theme-paper .tv-banner-FIVE_PLUS,
.tv-theme-paper .tv-banner-PERFECT_GAME,
.tv-theme-paper .tv-banner-GUTTER,
.tv-theme-paper .tv-banner-FOUL,
.tv-theme-paper .tv-banner-MISS,
.tv-theme-paper .tv-banner-SPLIT,
.tv-theme-paper .tv-banner-SPLIT_PICKUP {
  position: fixed !important;
  top: 50% !important;
  left: 50% !important;
  right: auto !important;
  bottom: auto !important;
  transform: translate(-50%, -50%) !important;
  z-index: 200 !important;
  margin: 0 !important;
  max-width: 80vw;
  pointer-events: none;
}
'''
    csrc += override_lcp
    print("  [4] added OVERRIDE leather/circuit/paper")

if tsrc != t_orig: tv.write_text(tsrc); print("  [OK] TvPanel.tsx written")
if csrc != c_orig: css.write_text(csrc); print("  [OK] tv-extra.css written")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; cp "$BACKUP/src/tv-extra.css" "$CSS"; echo FAIL; exit 1; }

# ── Проверка ──
echo ""
echo "════════ ПРОВЕРКА ════════"
echo -n "  THEME_BANNER_STYLE.football fields:  "
awk '/const THEME_BANNER_STYLE/,/^\};/' "$TV" | grep -A 8 'football:' | grep -cE 'WebkitTextStroke|color:' || true
echo -n "  CSS OVERRIDE football/kuban:         "; grep -c 'OVERRIDE: Football/Kuban' "$CSS" || true
echo -n "  CSS OVERRIDE leather/circuit/paper:  "; grep -c 'OVERRIDE: Leather/Circuit/Paper' "$CSS" || true
echo ""
echo "── Sanity: покажи football блок в THEME_BANNER_STYLE ──"
awk '/const THEME_BANNER_STYLE/,/^\};/' "$TV" | grep -A 8 'football:' | head -10

# ── Build ──
echo ""
echo "════════ BUILD ════════"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"; echo "[OK] build OK"; rm -f "$BUILD_LOG"
else
    echo "[FAIL] build output:"; tail -40 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/src/tv-extra.css" "$CSS"
    echo "[FAIL] rolled back"; exit 1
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
