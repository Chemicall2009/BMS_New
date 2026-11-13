#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
[[ -f "$TV" ]] || exit 1

# ── 0. Restore clean ──
CLEAN=$(ls -dt _patch_backups/themes-v3-*/ 2>/dev/null | head -1)
[[ -d "$CLEAN" ]] || { echo "no themes-v3 backup"; exit 1; }
echo "Clean: $CLEAN"
cp "$CLEAN/src/modules/TvPanel/TvPanel.tsx" "$TV"

if grep -qE '^\s*kuban\s*:' "$TV" && ! grep -qE ',\s*\n\s*kuban' "$TV"; then
    # Хмм, сложная проверка. Проще: если kuban: идёт сразу после }, без , — плохо.
    # Проверим esbuild-подобно: между } и kuban
    if grep -qP '}\s*\n\s*kuban' "$TV" 2>/dev/null; then
        : # допустимо если после } стоит , — но grep не найдёт
    fi
fi
echo "✓ Restored clean"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/themes-v4-$TS"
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
        return src, f"skip (all present)"
    # ★★★ ГЛАВНОЕ ИСПРАВЛЕНИЕ: ", \n".join — с запятой между entries
    block = ",\n".join(entries[k].rstrip() for k in keys)
    # Определить insert_pos — после последней запятой перед }
    tail = src[:cp].rstrip()
    insert_pos = cp
    if tail and tail[-1] == ',':
        insert_pos = len(tail) + 1
    # Финальный результат: block + ",\n" перед }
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
echo "── Sanity: между } и kuban должна быть , ──"
grep -nE '^\s*kuban\s*:' "$TV" | while read line; do
  n=$(echo "$line" | cut -d: -f1)
  prev=$((n-1))
  echo "  line $n kuban:, prev line $prev: $(sed -n "${prev}p" "$TV")"
done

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
