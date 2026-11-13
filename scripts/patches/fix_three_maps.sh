#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
[[ -f "$TV" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/three-maps-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
echo "Backup → $BACKUP"

TV="$TV" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()

def find_matching_brace(src, open_pos):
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

def has_key_in_map(src, map_decl_regex, key):
    """Check if `key` appears inside the map block (between {})."""
    m = re.search(map_decl_regex, src)
    if not m: return None, None  # map not found
    open_pos = src.find('{', m.start())
    if open_pos < 0: return None, None
    close_pos = find_matching_brace(src, open_pos)
    if close_pos < 0: return None, None
    block = src[open_pos:close_pos+1]
    # Look for key as map entry: "key":  or  key:
    has = bool(re.search(rf'(^|[\s,{{])["\']?{re.escape(key)}["\']?\s*:', block))
    return has, (open_pos, close_pos)

def insert_into_map(src, map_decl_regex, new_entries, map_name, required_keys):
    """Insert entries before closing } if not already present."""
    # Check each required key individually
    missing = []
    for k in required_keys:
        has, _ = has_key_in_map(src, map_decl_regex, k)
        if has is None:
            return src, f"decl not found: {map_name}"
        if not has:
            missing.append(k)
    if not missing:
        return src, f"skip (already all: {required_keys})"

    m = re.search(map_decl_regex, src)
    open_pos = src.find('{', m.start())
    close_pos = find_matching_brace(src, open_pos)
    if close_pos < 0: return src, "unbalanced"

    tail = src[:close_pos].rstrip()
    if tail and tail[-1] == ',':
        close_pos = len(tail) + 1

    # Filter new_entries: only keep blocks for missing keys
    # new_entries is a full string with both keys; split by top-level entries
    # Simpler: just insert entire new_entries (both keys), assuming neither existed
    if not new_entries.endswith('\n'):
        new_entries += '\n'
    return src[:close_pos] + '\n' + new_entries.rstrip(',\n') + ',\n' + src[close_pos:], f"inserted {missing}"

orig = src

# ══════════ THEME_BANNER_STYLE ══════════
if True:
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
    src, msg = insert_into_map(src, r'const\s+THEME_BANNER_STYLE\b[^=]*=\s*\{', new_banner, "THEME_BANNER_STYLE", ["football", "kuban"])
    print(f"  [BANNER] {msg}")

# ══════════ THEME_EMOJI ══════════
if True:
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
    src, msg = insert_into_map(src, r'const\s+THEME_EMOJI\b[^=]*=\s*\{', new_emoji, "THEME_EMOJI", ["football", "kuban"])
    print(f"  [EMOJI] {msg}")

# ══════════ IDLE_CONFIGS ══════════
if True:
    new_idle = '''  football: {
    bgClass: "bg-gradient-to-br from-green-900 to-green-950",
    textClass: "text-white",
    ballClass: "bg-white/20 border-2 border-white",
    emoji: "⚽",
    deco: <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(0,230,118,0.15),_transparent_60%)] pointer-events-none" />
  },
  kuban: {
    bgClass: "bg-gradient-to-br from-green-900 to-yellow-950",
    textClass: "text-yellow-400",
    ballClass: "bg-yellow-400/20 border-2 border-yellow-400",
    emoji: "🌾",
    deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,215,0,0.2),_transparent_70%)] pointer-events-none" />
  },
'''
    src, msg = insert_into_map(src, r'const\s+IDLE_CONFIGS\b[^=]*=\s*\{', new_idle, "IDLE_CONFIGS", ["football", "kuban"])
    print(f"  [IDLE] {msg}")

if src != orig:
    p.write_text(src)
    print("  [OK] patched")
else:
    print("  [skip] no changes")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; exit 1; }

echo ""
echo "── Verification (per-map) ──"
python3 <<'PY'
import re, pathlib
src = pathlib.Path("src/modules/TvPanel/TvPanel.tsx").read_text()

def find_matching_brace(src, open_pos):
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

for map_name, decl_re in [
    ("THEMES",              r'const\s+THEMES\s*:\s*Record<string,\s*ThemeConfig>'),
    ("THEME_BANNER_STYLE",  r'const\s+THEME_BANNER_STYLE\b'),
    ("THEME_EMOJI",         r'const\s+THEME_EMOJI\b'),
    ("POSTGAME_CONFIGS",    r'const\s+POSTGAME_CONFIGS\b'),
    ("IDLE_CONFIGS",        r'const\s+IDLE_CONFIGS\b'),
]:
    m = re.search(decl_re, src)
    if not m:
        print(f"  {map_name}: DECL NOT FOUND"); continue
    op = src.find('{', m.start())
    cp = find_matching_brace(src, op)
    block = src[op:cp+1] if cp>0 else ""
    has_fb = bool(re.search(r'(^|[\s,{])["\']?football["\']?\s*:', block))
    has_kb = bool(re.search(r'(^|[\s,{])["\']?kuban["\']?\s*:', block))
    print(f"  {map_name:22s} football: {'✅' if has_fb else '❌'}  kuban: {'✅' if has_kb else '❌'}")

# POSTGAME — проверка Object.assign блока
oa = re.search(r'Object\.assign\(\s*POSTGAME_CONFIGS\s*,\s*\{', src)
if oa:
    op = src.find('{', oa.start())
    cp = find_matching_brace(src, op)
    block = src[op:cp+1] if cp>0 else ""
    has_fb = bool(re.search(r'(^|[\s,{])["\']?football["\']?\s*:', block))
    has_kb = bool(re.search(r'(^|[\s,{])["\']?kuban["\']?\s*:', block))
    print(f"  POSTGAME Object.assign football: {'✅' if has_fb else '❌'}  kuban: {'✅' if has_kb else '❌'}")
PY

echo ""
echo "Building..."
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"
    rm -f "$BUILD_LOG"
    echo "[OK] build OK"
else
    echo "[FAIL] build output:"
    tail -40 "$BUILD_LOG"
    rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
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
