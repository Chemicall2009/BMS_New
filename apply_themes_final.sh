#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
[[ -f "$TV" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/themes-final-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
echo "Backup → $BACKUP"

TV="$TV" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()

def find_matching(src, open_ch, close_ch, pos):
    """pos at open_ch. Returns idx of matching close_ch."""
    if src[pos] != open_ch: return -1
    depth = 0; i = pos
    while i < len(src):
        ch = src[i]
        if ch in '"\'':
            q = ch; i += 1
            while i < len(src) and src[i] != q:
                if src[i] == '\\': i += 1
                i += 1
        elif ch == open_ch: depth += 1
        elif ch == close_ch:
            depth -= 1
            if depth == 0: return i
        i += 1
    return -1

def check_map_has(src, decl_re, key):
    """Returns (has, open_pos, close_pos)"""
    m = re.search(decl_re, src)
    if not m: return None, -1, -1
    op = src.find('{', m.start())
    if op < 0: return None, -1, -1
    cp = find_matching(src, '{', '}', op)
    if cp < 0: return None, -1, -1
    block = src[op:cp+1]
    has = bool(re.search(rf'(^|[\s,{{])["\']?{re.escape(key)}["\']?\s*:', block))
    return has, op, cp

def insert_entry(src, decl_re, entry_str, key):
    has, op, cp = check_map_has(src, decl_re, key)
    if has is None:
        return src, f"decl not found"
    if has:
        return src, f"skip (already has '{key}')"
    tail = src[:cp].rstrip()
    if tail and tail[-1] == ',':
        cp = len(tail) + 1
    if not entry_str.endswith('\n'):
        entry_str += '\n'
    return src[:cp] + '\n' + entry_str.rstrip(',\n') + ',\n' + src[cp:], f"inserted '{key}'"

orig = src

# ═════════ 1. THEMES ═════════
themes_entry = '''  "football": {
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
src, msg = insert_entry(src, r'const\s+THEMES\s*:\s*Record<string,\s*ThemeConfig>\s*=\s*\{', themes_entry, "football")
print(f"  [1 THEMES football] {msg}")
src, msg = insert_entry(src, r'const\s+THEMES\s*:\s*Record<string,\s*ThemeConfig>\s*=\s*\{', themes_entry, "kuban")
print(f"  [1 THEMES kuban] {msg}")

# ═════════ 2. THEME_BANNER_STYLE ═════════
banner_entry = '''  football: {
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
src, msg = insert_entry(src, r'const\s+THEME_BANNER_STYLE\b[^=]*=\s*\{', banner_entry, "football")
print(f"  [2 BANNER football] {msg}")
src, msg = insert_entry(src, r'const\s+THEME_BANNER_STYLE\b[^=]*=\s*\{', banner_entry, "kuban")
print(f"  [2 BANNER kuban] {msg}")

# ═════════ 3. THEME_EMOJI ═════════
emoji_entry = '''  football: {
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
src, msg = insert_entry(src, r'const\s+THEME_EMOJI\b[^=]*=\s*\{', emoji_entry, "football")
print(f"  [3 EMOJI football] {msg}")
src, msg = insert_entry(src, r'const\s+THEME_EMOJI\b[^=]*=\s*\{', emoji_entry, "kuban")
print(f"  [3 EMOJI kuban] {msg}")

# ═════════ 4. IDLE_CONFIGS — ПРОСТОЙ deco (без bg-[radial-gradient...]) ═════════
idle_fb = '''  football: {
    bgClass: "bg-gradient-to-br from-green-900 to-green-950",
    textClass: "text-white",
    ballClass: "bg-white/20 border-2 border-white",
    emoji: "⚽",
    deco: <div className="absolute inset-0 bg-emerald-950/40 pointer-events-none" />
  },
'''
idle_kb = '''  kuban: {
    bgClass: "bg-gradient-to-br from-green-900 to-yellow-950",
    textClass: "text-yellow-400",
    ballClass: "bg-yellow-400/20 border-2 border-yellow-400",
    emoji: "🌾",
    deco: <div className="absolute inset-0 bg-yellow-950/40 pointer-events-none" />
  },
'''
src, msg = insert_entry(src, r'const\s+IDLE_CONFIGS\b[^=]*=\s*\{', idle_fb, "football")
print(f"  [4 IDLE football] {msg}")
src, msg = insert_entry(src, r'const\s+IDLE_CONFIGS\b[^=]*=\s*\{', idle_kb, "kuban")
print(f"  [4 IDLE kuban] {msg}")

# ═════════ 5. POSTGAME — уже есть, пропускаем ═════════
oa = re.search(r'Object\.assign\(\s*POSTGAME_CONFIGS\s*,\s*\{', src)
if oa:
    op = src.find('{', oa.start())
    cp = find_matching(src, '{', '}', op)
    block = src[op:cp+1] if cp>0 else ""
    has_fb = bool(re.search(r'(^|[\s,{])["\']?football["\']?\s*:', block))
    has_kb = bool(re.search(r'(^|[\s,{])["\']?kuban["\']?\s*:', block))
    print(f"  [5 POSTGAME] football: {'already' if has_fb else 'MISSING'}, kuban: {'already' if has_kb else 'MISSING'}")
else:
    print("  [5 POSTGAME] WARN: Object.assign block not found")

if src != orig:
    p.write_text(src)
    print("  [OK] written")
else:
    print("  [skip] no changes")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; exit 1; }

echo ""
echo "── Verification (per-map, with quotes) ──"
python3 <<'PY'
import re, pathlib
src = pathlib.Path("src/modules/TvPanel/TvPanel.tsx").read_text()

def find_matching(src, op, cl, pos):
    if src[pos] != op: return -1
    depth = 0; i = pos
    while i < len(src):
        ch = src[i]
        if ch in '"\'':
            q = ch; i += 1
            while i < len(src) and src[i] != q:
                if src[i] == '\\': i += 1
                i += 1
        elif ch == op: depth += 1
        elif ch == cl:
            depth -= 1
            if depth == 0: return i
        i += 1
    return -1

def check(src, name, decl_re):
    m = re.search(decl_re, src)
    if not m:
        print(f"  {name:22s} DECL NOT FOUND"); return
    op = src.find('{', m.start())
    cp = find_matching(src, '{', '}', op)
    block = src[op:cp+1] if cp>0 else ""
    has_fb = bool(re.search(r'(^|[\s,{])["\']?football["\']?\s*:', block))
    has_kb = bool(re.search(r'(^|[\s,{])["\']?kuban["\']?\s*:', block))
    print(f"  {name:22s} football: {'✅' if has_fb else '❌'}  kuban: {'✅' if has_kb else '❌'}")

check(src, "THEMES",              r'const\s+THEMES\s*:\s*Record<string,\s*ThemeConfig>')
check(src, "THEME_BANNER_STYLE",  r'const\s+THEME_BANNER_STYLE\b')
check(src, "THEME_EMOJI",         r'const\s+THEME_EMOJI\b')
check(src, "IDLE_CONFIGS",        r'const\s+IDLE_CONFIGS\b')

# POSTGAME via Object.assign
oa = re.search(r'Object\.assign\(\s*POSTGAME_CONFIGS\s*,\s*\{', src)
if oa:
    op = src.find('{', oa.start())
    cp = find_matching(src, '{', '}', op)
    block = src[op:cp+1] if cp>0 else ""
    has_fb = bool(re.search(r'(^|[\s,{])["\']?football["\']?\s*:', block))
    has_kb = bool(re.search(r'(^|[\s,{])["\']?kuban["\']?\s*:', block))
    print(f"  {'POSTGAME (Object.assign)':22s} football: {'✅' if has_fb else '❌'}  kuban: {'✅' if has_kb else '❌'}")
PY

echo ""
echo "── Build ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"
    echo "[OK] build OK"
    rm -f "$BUILD_LOG"
else
    echo "[FAIL] build output:"
    tail -40 "$BUILD_LOG"
    rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    echo "[FAIL] rolled back"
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
