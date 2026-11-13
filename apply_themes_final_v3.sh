#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
[[ -f "$TV" ]] || exit 1

# ── 0. Восстановить из themes-v2-* (состояние перед падением) ──
CLEAN=$(ls -dt _patch_backups/themes-v2-*/ 2>/dev/null | head -1)
[[ -d "$CLEAN" ]] || { echo "no themes-v2 backup"; exit 1; }
echo "Clean: $CLEAN"
cp "$CLEAN/src/modules/TvPanel/TvPanel.tsx" "$TV"

# Проверка что чистый
if grep -q '},,' "$TV"; then echo "❌ backup содержит ,, — нужен git"; exit 1; fi
if grep -q 'className="absolute inset-0 bg-emerald-950' "$TV"; then
    echo "❌ backup содержит football IDLE — попробуй git"; exit 1
fi
echo "✓ Restored clean"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/themes-v3-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
echo "Backup → $BACKUP"

TV="$TV" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()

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

def find_body_brace(src, map_name):
    m = re.search(rf'\bconst\s+{re.escape(map_name)}\b', src)
    if not m: return None, None, f"const {map_name} not found"
    eq_m = re.search(r'=\s*\{', src[m.start():])
    if not eq_m: return None, None, f"= {{ not found"
    op = m.start() + eq_m.start() + eq_m.group().rfind('{')
    if src[op] != '{': return None, None, "body brace mismatch"
    cp = find_matching(src, op)
    if cp < 0: return None, None, "unbalanced"
    return op, cp, "ok"

def has_key(src, op, cp, key):
    block = src[op:cp+1]
    return bool(re.search(rf'(^|[\s,{{])["\']?{re.escape(key)}["\']?\s*:', block))

def insert_entries(src, map_name, entries):
    op, cp, err = find_body_brace(src, map_name)
    if err != "ok": return src, f"FAIL: {err}"
    keys = list(entries.keys())
    missing = [k for k in keys if not has_key(src, op, cp, k)]
    if not missing:
        return src, f"skip (all present: {keys})"
    # Build block, strip trailing commas/newlines
    block = "\n".join(entries[k] for k in keys).rstrip()
    while block.endswith(','):
        block = block[:-1].rstrip()
    # Определить insert_pos — после последней запятой перед }
    tail = src[:cp].rstrip()
    insert_pos = cp
    if tail and tail[-1] == ',':
        insert_pos = len(tail) + 1
    return src[:insert_pos] + "\n" + block + ",\n" + src[insert_pos:], f"inserted {missing}"

orig = src

# ═════════ 1. THEMES ═════════
themes = {
"football": '''  "football": {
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
  }''',
"kuban": '''  "kuban": {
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
  }''',
}
src, msg = insert_entries(src, "THEMES", themes)
print(f"  [1 THEMES] {msg}")

# ═════════ 2. THEME_BANNER_STYLE ═════════
banner = {
"football": '''  football: {
    fontFamily: "'Arial Black', 'Helvetica Neue', system-ui, sans-serif",
    textShadow: '0 4px 12px rgba(0,0,0,0.8), 0 0 40px rgba(0,230,118,0.6)',
    letterSpacing: '0.08em',
  }''',
"kuban": '''  kuban: {
    fontFamily: "'Rubik', 'Arial Black', system-ui, sans-serif",
    textShadow: '0 4px 12px rgba(0,0,0,0.8), 0 0 40px rgba(255,215,0,0.6)',
    letterSpacing: '0.10em',
  }''',
}
src, msg = insert_entries(src, "THEME_BANNER_STYLE", banner)
print(f"  [2 BANNER] {msg}")

# ═════════ 3. THEME_EMOJI ═════════
emoji = {
"football": '''  football: {
    STRIKE: ["⚽", "🥅", "🏆"], SPARE: ["🥅", "👟", "✨"],
    DOUBLE: ["⚽", "⚽", "🔥"], TRIPLE: ["⚽", "⚽", "⚽", "🔥"],
    TURKEY: ["⚽", "⚽", "⚽", "🔥", "🏆"], QUAD: ["⚽", "⚽", "⚽", "⚽", "🏆"],
    FIVE_PLUS: ["⚽", "🏆", "🔥", "👑"], PERFECT: ["⚽", "🏆", "👑", "🥇"],
    FOUL: ["🟨", "🟥", "⚠️"], GUTTER: ["❌", "🚫"], MISS: ["😤", "❌"], SPLIT: ["😰", "💥"],
    _any: ["⚽", "🥅", "🏆"],
  }''',
"kuban": '''  kuban: {
    STRIKE: ["🌾", "🏆", "💛", "💚"], SPARE: ["🌾", "✨", "💚"],
    DOUBLE: ["🌾", "🌾", "💛"], TRIPLE: ["🌾", "🌾", "🌾", "🔥"],
    TURKEY: ["🌾", "🌾", "🌾", "🔥", "🏆"], QUAD: ["🌾", "🌾", "🌾", "🌾", "🏆"],
    FIVE_PLUS: ["🌾", "🏆", "👑", "🔥"], PERFECT: ["🌾", "🏆", "👑", "🥇"],
    FOUL: ["🟨", "🟥", "💔"], GUTTER: ["❌", "💔"], MISS: ["😤", "💔"], SPLIT: ["😰", "💔"],
    _any: ["🌾", "🏆", "💛"],
  }''',
}
src, msg = insert_entries(src, "THEME_EMOJI", emoji)
print(f"  [3 EMOJI] {msg}")

# ═════════ 4. IDLE_CONFIGS — простой deco ═════════
idle = {
"football": '''  football: {
    bgClass: "bg-gradient-to-br from-green-900 to-green-950",
    textClass: "text-white",
    ballClass: "bg-white/20 border-2 border-white",
    emoji: "⚽",
    deco: <div className="absolute inset-0 bg-emerald-950/40 pointer-events-none" />
  }''',
"kuban": '''  kuban: {
    bgClass: "bg-gradient-to-br from-green-900 to-yellow-950",
    textClass: "text-yellow-400",
    ballClass: "bg-yellow-400/20 border-2 border-yellow-400",
    emoji: "🌾",
    deco: <div className="absolute inset-0 bg-yellow-950/40 pointer-events-none" />
  }''',
}
src, msg = insert_entries(src, "IDLE_CONFIGS", idle)
print(f"  [4 IDLE] {msg}")

# ═════════ 5. POSTGAME — проверка ═════════
oa = re.search(r'Object\.assign\(\s*POSTGAME_CONFIGS\s*,\s*\{', src)
if oa:
    op = src.find('{', oa.end() - 1)
    cp = find_matching(src, op)
    print(f"  [5 POSTGAME] football: {'✅' if has_key(src, op, cp, 'football') else '❌'}, "
          f"kuban: {'✅' if has_key(src, op, cp, 'kuban') else '❌'}")

if src != orig:
    p.write_text(src)
    print("  [OK] written")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; exit 1; }

echo ""
echo "── Check for ,, (двойные запятые) ──"
if grep -qE ',\s*,' "$TV"; then
    echo "❌ found ,, "
    grep -nE ',\s*,' "$TV" | head -5
else
    echo "✅ no ,, found"
fi

echo ""
echo "── Verification (per-map) ──"
python3 <<'PY'
import re, pathlib
src = pathlib.Path("src/modules/TvPanel/TvPanel.tsx").read_text()
def find_matching(src, op):
    depth = 0; i = op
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
def check(name):
    m = re.search(rf'\bconst\s+{re.escape(name)}\b', src)
    if not m: print(f"  {name}: NOT FOUND"); return
    eq = re.search(r'=\s*\{', src[m.start():])
    if not eq: print(f"  {name}: = {{ NOT FOUND"); return
    op = m.start() + eq.start() + eq.group().rfind('{')
    cp = find_matching(src, op)
    block = src[op:cp+1] if cp>0 else ""
    fb = bool(re.search(r'(^|[\s,{])["\']?football["\']?\s*:', block))
    kb = bool(re.search(r'(^|[\s,{])["\']?kuban["\']?\s*:', block))
    print(f"  {name:22s} football: {'✅' if fb else '❌'}  kuban: {'✅' if kb else '❌'}")
for n in ["THEMES", "THEME_BANNER_STYLE", "THEME_EMOJI", "IDLE_CONFIGS"]:
    check(n)
PY

echo ""
echo "── Build ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"; echo "[OK] build OK"; rm -f "$BUILD_LOG"
else
    echo "[FAIL] build output:"; tail -40 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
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
