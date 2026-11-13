#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"
ADMIN="src/modules/Admin/AdminPanel.tsx"
CSS="src/tv-extra.css"

[[ -f "$TV" ]]  || fail "TvPanel.tsx not found"
[[ -f "$ADMIN" ]] || fail "AdminPanel.tsx not found"
[[ -f "$CSS" ]] || fail "tv-extra.css not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/new-themes-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/src/modules/Admin" "$BACKUP/src"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
cp "$ADMIN" "$BACKUP/src/modules/Admin/"
cp "$CSS" "$BACKUP/src/"
log "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════════════════════
# 1. TvPanel.tsx — добавляем новые темы через Object.assign
# ═══════════════════════════════════════════════════════════════════════════
log "Patching TvPanel.tsx (adding 4 themes)..."

TV="$TV" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["TV"])
src = p.read_text()
log = lambda m: print(f"  {m}")

if 'fixies' in src:
    log("[skip] New themes already present")
    sys.exit(0)

# Данные для 4 тем
themes_block = '''

// ═══════════ NEW THEMES (fixies, military, kolobok, avatar) ═══════════

Object.assign(THEMES, {
  "fixies": {
    id: "fixies", name: "Фиксики",
    bg: "#fffbeb", headerBg: "rgba(254, 215, 170, 0.9)", accent: "#ea580c", accentText: "#c2410c",
    accentGlow: "shadow-[0_0_30px_rgba(234,88,12,0.3)]", cardBg: "rgba(255, 255, 255, 0.85)", cardBorder: "border-[#fdba74]",
    textPrimary: "text-[#431407]", textSecondary: "text-[#9a3412]", tableHeaderBg: "bg-[#ffedd5]", tableRowHover: "hover:bg-[#fff7ed]", tableRowActive: "bg-[#fed7aa]/60",
    timerBg: "bg-[#ea580c]", timerBorder: "border-white", timerText: "text-white", tickerBg: "bg-[#c2410c]", tickerText: "text-[#ffedd5]", glowColor: "rgba(234,88,12,0.1)", fontFamily: "font-sans"
  },
  "military": {
    id: "military", name: "Милитари (АК47)",
    bg: "#1c1917", headerBg: "rgba(63, 98, 18, 0.85)", accent: "#65a30d", accentText: "#a3e635",
    accentGlow: "shadow-[0_0_30px_rgba(101,163,13,0.4)]", cardBg: "rgba(41, 37, 36, 0.9)", cardBorder: "border-[#4d7c0f]",
    textPrimary: "text-[#f5f5f4]", textSecondary: "text-[#a8a29e]", tableHeaderBg: "bg-[#3f6212]/50", tableRowHover: "hover:bg-[#65a30d]/10", tableRowActive: "bg-[#65a30d]/30",
    timerBg: "bg-[#4d7c0f]", timerBorder: "border-[#1c1917]", timerText: "text-[#ecfccb]", tickerBg: "bg-[#1c1917]", tickerText: "text-[#a3e635]", glowColor: "rgba(101,163,13,0.1)", fontFamily: "font-mono uppercase tracking-widest"
  },
  "kolobok": {
    id: "kolobok", name: "Колобок",
    bg: "#fef08a", headerBg: "rgba(250, 204, 21, 0.9)", accent: "#d97706", accentText: "#b45309",
    accentGlow: "shadow-[0_0_30px_rgba(217,119,6,0.4)]", cardBg: "rgba(255, 255, 255, 0.9)", cardBorder: "border-[#fcd34d]",
    textPrimary: "text-[#451a03]", textSecondary: "text-[#78350f]", tableHeaderBg: "bg-[#fef08a]", tableRowHover: "hover:bg-[#fef9c3]", tableRowActive: "bg-[#fde047]/60",
    timerBg: "bg-[#d97706]", timerBorder: "border-white", timerText: "text-white", tickerBg: "bg-[#b45309]", tickerText: "text-[#fef3c7]", glowColor: "rgba(217,119,6,0.15)", fontFamily: "font-serif font-bold"
  },
  "avatar": {
    id: "avatar", name: "Аватар",
    bg: "#020617", headerBg: "rgba(8, 47, 73, 0.85)", accent: "#06b6d4", accentText: "#67e8f9",
    accentGlow: "shadow-[0_0_40px_rgba(6,182,212,0.5)]", cardBg: "rgba(15, 23, 42, 0.7)", cardBorder: "border-[#0891b2]/50",
    textPrimary: "text-[#ecfeff]", textSecondary: "text-[#22d3ee]/70", tableHeaderBg: "bg-[#0891b2]/20", tableRowHover: "hover:bg-[#06b6d4]/10", tableRowActive: "bg-[#06b6d4]/30",
    timerBg: "bg-[#0891b2]", timerBorder: "border-[#020617]", timerText: "text-white", tickerBg: "bg-[#155e75]", tickerText: "text-[#cffafe]", glowColor: "rgba(6,182,212,0.15)", fontFamily: "font-sans tracking-wide"
  },
});

Object.assign(IDLE_CONFIGS, {
  "fixies": { bgClass: "bg-[#fffbeb]", textClass: "text-[#ea580c] font-sans", ballClass: "bg-[#fed7aa] border-2 border-[#ea580c]", emoji: "🔧", deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/50 to-transparent" />, phase2: "ВЖИК-ВЖИК-ВЖИК!" },
  "military": { bgClass: "bg-[#1c1917]", textClass: "text-[#a3e635] font-mono uppercase", ballClass: "bg-[#3f6212] border-2 border-[#65a30d]", emoji: "🎖️", deco: <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(0,0,0,0.4)_10px,rgba(0,0,0,0.4)_20px)]" />, phase2: "ОГОНЬ НА ПОРАЖЕНИЕ!" },
  "kolobok": { bgClass: "bg-[#fef08a]", textClass: "text-[#b45309] font-serif font-bold", ballClass: "bg-[#fde047] border-2 border-[#d97706]", emoji: "🥯", deco: <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/30 to-transparent" />, phase2: "Я ОТ БАБУШКИ УШЁЛ!" },
  "avatar": { bgClass: "bg-[#020617]", textClass: "text-[#67e8f9] font-sans", ballClass: "bg-[#0891b2] border-2 border-[#06b6d4]", emoji: "🌿", deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#06b6d4]/20 to-transparent" />, phase2: "Я ТЕБЯ ВИЖУ!" }
});

Object.assign(THEME_BANNER_STYLE, {
  "fixies": { fontFamily: '"Comic Sans MS", sans-serif', textShadow: "0 4px 0 #c2410c, 0 8px 12px rgba(0,0,0,0.2)" },
  "military": { fontFamily: "ui-monospace, 'Courier New', monospace", textShadow: "2px 2px 0 #000, 4px 4px 0 rgba(0,0,0,0.5)", letterSpacing: "0.1em" },
  "kolobok": { fontFamily: "Georgia, serif", textShadow: "0 4px 8px rgba(0,0,0,0.3), 0 0 20px rgba(253,224,71,0.6)" },
  "avatar": { fontFamily: "ui-sans-serif, system-ui", textShadow: "0 0 20px rgba(6,182,212,0.8), 0 0 40px rgba(6,182,212,0.4)", letterSpacing: "0.05em" }
});

Object.assign(THEME_EMOJI, {
  "fixies": { STRIKE: ["🔧", "⚙️", "🔩", "💡"], TURKEY: ["🔧", "⚙️", "🔥", "💡"], PERFECT: ["⚙️", "👑", "🏆", "🔧"], _any: ["⚙️", "🔩"] },
  "military": { STRIKE: ["🔫", "💥", "🎖️", "🪖"], TURKEY: ["🔫", "🔥", "💥", "🎖️"], PERFECT: ["🎖️", "👑", "🏆", "🪖"], _any: ["🪖", "💥"] },
  "kolobok": { STRIKE: ["🥯", "🦊", "🐻", "🌟"], TURKEY: ["🥯", "🐺", "🔥", "🌟"], PERFECT: ["🥯", "👑", "🏆", "🦊"], _any: ["🥯", "🌟"] },
  "avatar": { STRIKE: ["🌿", "🐉", "💙", "✨"], TURKEY: ["🌿", "🐉", "🔥", "💙"], PERFECT: ["🐉", "👑", "🏆", "✨"], _any: ["🌿", "💙"] }
});

Object.assign(POSTGAME_CONFIGS, {
  "fixies": { bg: "bg-[#fffbeb]", trophy: "🛠️", title: "РЕМОНТ ЗАВЕРШЁН!", titleClass: "text-[#c2410c] font-sans" },
  "military": { bg: "bg-[#1c1917]", trophy: "🎖️", title: "ЗАДАЧА ВЫПОЛНЕНА", titleClass: "text-[#a3e635] font-mono" },
  "kolobok": { bg: "bg-[#fef08a]", trophy: "🥯", title: "СКАЗКЕ КОНЕЦ!", titleClass: "text-[#b45309] font-serif" },
  "avatar": { bg: "bg-[#020617]", trophy: "🐉", title: "ОХОТА ОКОНЧЕНА", titleClass: "text-[#67e8f9] font-sans" }
});
'''
# Ищем конец объявления Object.assign(POSTGAME_CONFIGS...)
pos = src.find('Object.assign(POSTGAME_CONFIGS')
if pos < 0:
    log("[FAIL] POSTGAME_CONFIGS anchor not found"); sys.exit(2)
brace = src.find('{', pos)
depth = 0; i = brace
while i < len(src):
    if src[i] == '{': depth += 1
    elif src[i] == '}':
        depth -= 1
        if depth == 0: break
    i += 1
end = i + 1

src = src[:end] + themes_block + src[end:]
p.write_text(src)
log("[OK] 4 new themes injected into TvPanel.tsx")
PY

# ═══════════════════════════════════════════════════════════════════════════
# 2. AdminPanel.tsx — добавляем темы в выпадающий список
# ═══════════════════════════════════════════════════════════════════════════
log "Patching AdminPanel.tsx (theme selector)..."

ADMIN="$ADMIN" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["ADMIN"])
src = p.read_text()
log = lambda m: print(f"  {m}")

if '"fixies"' in src:
    log("[skip] Themes already in AdminPanel")
    sys.exit(0)

# Ищем массив LANE_THEMES
m = re.search(r'const LANE_THEMES = \[([\s\S]*?)\] as const;', src)
if not m:
    log("[FAIL] LANE_THEMES array not found"); sys.exit(2)

old_list = m.group(1)
new_list = old_list.rstrip() + ',\n  "fixies", "military", "kolobok", "avatar"\n'
src = src[:m.start(1)] + new_list + src[m.end(1):]
p.write_text(src)
log("[OK] AdminPanel: 4 new themes added to LANE_THEMES")
PY

# ═══════════════════════════════════════════════════════════════════════════
# 3. CSS — добавляем специфичные эффекты для тем
# ═══════════════════════════════════════════════════════════════════════════
log "Appending CSS for new themes..."
if ! grep -q "NEW_THEMES_CSS" "$CSS"; then
    cat >> "$CSS" <<'CSS'

/* === NEW_THEMES_CSS === */
/* Фиксики */
.tv-theme-fixies .tv-postgame { background: radial-gradient(circle, #fffbeb, #fef3c7); }
.tv-theme-fixies .tv-result-card { border-color: #fdba74; box-shadow: 0 4px 20px rgba(234, 88, 12, 0.2); }

/* Милитари */
.tv-theme-military .tv-postgame { background-image: linear-gradient(rgba(28,25,23,0.9), rgba(28,25,23,0.9)), repeating-linear-gradient(45deg, #3f6212 0 10px, #27272a 10px 20px); }
.tv-theme-military .tv-result-card { border: 2px solid #4d7c0f; font-family: ui-monospace, monospace; text-transform: uppercase; }

/* Колобок */
.tv-theme-kolobok .tv-postgame { background: linear-gradient(to bottom, #fef08a, #fcd34d); }
.tv-theme-kolobok .tv-result-card { background: rgba(255,255,255,0.9); border: 2px solid #d97706; border-radius: 50px 50px 20px 20px; }

/* Аватар */
.tv-theme-avatar .tv-postgame { background: radial-gradient(ellipse at top, rgba(6,182,212,0.2), transparent 70%), #020617; }
.tv-theme-avatar .tv-result-card { border: 1px solid #0891b2; box-shadow: 0 0 30px rgba(6,182,212,0.3); background: rgba(15, 23, 42, 0.8); backdrop-filter: blur(8px); }
/* === /NEW_THEMES_CSS === */
CSS
    log "[OK] CSS appended"
else
    log "[skip] CSS already present"
fi

# ═══════════════════════════════════════════════════════════════════════════
# 4. Build
# ═══════════════════════════════════════════════════════════════════════════
log "Building..."
BUILD_OUT=$(npx vite build 2>&1)
if [ $? -ne 0 ]; then
    log "[FAIL] build failed — restoring"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$ADMIN"
    cp "$BACKUP/src/tv-extra.css" "$CSS"
    echo "$BUILD_OUT" | grep -A 8 'ERROR' | head -25
    fail "Build failed"
fi
echo "$BUILD_OUT" | tail -3
log "[OK] build success"

# ═══════════════════════════════════════════════════════════════════════════
# 5. SW Bump
# ═══════════════════════════════════════════════════════════════════════════
log "Bumping SW..."
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'  [OK] {m.group(0)} -> {new}')
"

echo ""
echo "═══════════ ВЕРФИКАЦИЯ ═══════════"
for t in fixies military kolobok avatar; do
    echo -n "  Theme '$t':      "; grep -c "\"$t\":" "$TV" 2>/dev/null || echo 0
done
echo -n "  AdminPanel list: "; grep -c '"fixies"' "$ADMIN" 2>/dev/null || echo 0
echo -n "  CSS rules:       "; grep -c 'NEW_THEMES_CSS' "$CSS" 2>/dev/null || echo 0

log "DONE. На ПК и ТВ: Unregister SW → Clear site data → Ctrl+Shift+R"
log "В админке в выпадающем списке тем появятся 4 новые."
