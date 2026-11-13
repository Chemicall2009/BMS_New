#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"
CSS="src/tv-extra.css"
[[ -f "$TV" ]] || fail "$TV not found"
[[ -f "$CSS" ]] || fail "$CSS not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/fix-footer-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/src"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
cp "$CSS" "$BACKUP/src/"
log "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════════════════════
# 1. JSX: убираем backdrop-blur-sm из карточек футера
# ═══════════════════════════════════════════════════════════════════════════
log "Patching TvPanel.tsx (remove backdrop-blur from footer cards)..."

TV="$TV" python3 <<'PY'
import os, pathlib
p = pathlib.Path(os.environ["TV"])
src = p.read_text()
log = lambda m: print(f"  {m}")

count = 0

# Pin Diagram + Speed Widget (одинаковый класс)
pattern1 = '"border rounded-2xl p-3 flex items-center gap-3 backdrop-blur-sm"'
new1 = '"border rounded-2xl p-3 flex items-center gap-3"'
n1 = src.count(pattern1)
if n1:
    src = src.replace(pattern1, new1)
    count += n1
    log(f"[OK] Pin Diagram + Speed Widget: {n1} replacements")

# Next Player Widget
pattern2 = '"col-span-2 border rounded-2xl p-3 flex items-center justify-between backdrop-blur-sm"'
new2 = '"col-span-2 border rounded-2xl p-3 flex items-center justify-between"'
n2 = src.count(pattern2)
if n2:
    src = src.replace(pattern2, new2)
    count += n2
    log(f"[OK] Next Player Widget: {n2} replacements")

if count == 0:
    log("[WARN] backdrop-blur-sm не найден в футер-карточках (уже убран?)")

p.write_text(src)
PY

# ═══════════════════════════════════════════════════════════════════════════
# 2. JSX: заменяем неполные THEMES конфиги на ПОЛНЫЕ
# ═══════════════════════════════════════════════════════════════════════════
log "Patching THEMES configs for leather, circuit, mechanism, paper..."

TV="$TV" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["TV"])
src = p.read_text()
log = lambda m: print(f"  {m}")

# Удаляем старый Object.assign(THEMES, ...) с этими темами
# ищем блоки с leather/circuit/mechanism/paper
import re
# Паттерн для удаления старого блока (простой)
old_block_pattern = re.compile(
    r'Object\.assign\(THEMES,\s*\{[^}]*(?:leather|circuit|mechanism|paper)[^}]*\}\);?',
    re.DOTALL
)
# Может быть несколько блоков (один для 3 тем, другой для 1-2)
# Не будем удалять по regex (сложно), просто добавим НОВЫЙ блок перед `export const TvPanel`

anchor = 'export const TvPanel'
pos = src.find(anchor)
if pos < 0:
    log("[FAIL] export const TvPanel not found"); sys.exit(2)
line_start = src.rfind('\n', 0, pos) + 1

complete_themes = '''
// ═══════════ COMPLETE THEMES (fix для footer jumping) ═══════════
// Полные конфиги с валидными Tailwind классами. Заменяют неполные версии
// (у которых были bg: "#hex" вместо bg: "bg-[#hex]" и отсутствовали
// cardBg/cardBorder/textPrimary/glowColor → backdrop-blur дёргался).

Object.assign(THEMES, {
  leather: {
    id: "leather", name: "Leather",
    bg: "bg-[#1a120b]", headerBg: "bg-[#291c12]/80",
    accent: "bg-[#c8944a]", accentText: "text-[#e6c27a]",
    accentGlow: "shadow-[0_0_30px_rgba(200,148,74,0.3)]",
    cardBg: "bg-[#291c12]/50", cardBorder: "border-[#c8944a]/20",
    textPrimary: "text-[#f5e6cf]", textSecondary: "text-[#b99b75]",
    tableHeaderBg: "bg-[#291c12]/70", tableRowHover: "hover:bg-[#c8944a]/5",
    tableRowActive: "bg-[#c8944a]/15",
    timerBg: "bg-[#6b4a2b]", timerBorder: "border-[#1a120b]", timerText: "text-[#f5e6cf]",
    tickerBg: "bg-[#2a1c12]", tickerText: "text-[#e6c27a]",
    glowColor: "rgba(200,148,74,0.1)", fontFamily: "font-serif",
  },
  circuit: {
    id: "circuit", name: "Circuit",
    bg: "bg-[#020617]", headerBg: "bg-[#0a1230]/85",
    accent: "bg-cyan-500", accentText: "text-cyan-300",
    accentGlow: "shadow-[0_0_40px_rgba(34,211,238,0.45)]",
    cardBg: "bg-[#0b122b]/60", cardBorder: "border-cyan-400/20",
    textPrimary: "text-cyan-50", textSecondary: "text-cyan-200/60",
    tableHeaderBg: "bg-cyan-500/10", tableRowHover: "hover:bg-cyan-400/5",
    tableRowActive: "bg-cyan-500/20",
    timerBg: "bg-fuchsia-600", timerBorder: "border-cyan-400/40", timerText: "text-white",
    tickerBg: "bg-cyan-600", tickerText: "text-white",
    glowColor: "rgba(34,211,238,0.18)", fontFamily: "font-mono",
  },
  mechanism: {
    id: "mechanism", name: "Mechanism",
    bg: "bg-[#0b0f14]", headerBg: "bg-[#1f2937]/85",
    accent: "bg-amber-500", accentText: "text-amber-300",
    accentGlow: "shadow-[0_0_30px_rgba(245,158,11,0.4)]",
    cardBg: "bg-[#1f2937]/60", cardBorder: "border-amber-400/20",
    textPrimary: "text-[#f8fafc]", textSecondary: "text-[#94a3b8]",
    tableHeaderBg: "bg-amber-500/10", tableRowHover: "hover:bg-amber-400/5",
    tableRowActive: "bg-amber-500/15",
    timerBg: "bg-amber-600", timerBorder: "border-[#0b0f14]", timerText: "text-white",
    tickerBg: "bg-amber-700", tickerText: "text-amber-50",
    glowColor: "rgba(245,158,11,0.1)", fontFamily: "font-mono",
  },
  paper: {
    id: "paper", name: "Paper",
    bg: "bg-[#fafaf9]", headerBg: "bg-white/85",
    accent: "bg-[#a8a29e]", accentText: "text-[#78716c]",
    accentGlow: "shadow-[0_0_30px_rgba(168,162,158,0.2)]",
    cardBg: "bg-white/90", cardBorder: "border-[#e7e5e4]",
    textPrimary: "text-[#292524]", textSecondary: "text-[#78716c]",
    tableHeaderBg: "bg-[#f5f5f4]", tableRowHover: "hover:bg-[#fafaf9]",
    tableRowActive: "bg-[#e7e5e4]/50",
    timerBg: "bg-[#57534e]", timerBorder: "border-white", timerText: "text-white",
    tickerBg: "bg-[#44403c]", tickerText: "text-[#fafaf9]",
    glowColor: "rgba(168,162,158,0.1)", fontFamily: "font-serif",
  },
});

'''
src = src[:line_start] + complete_themes + src[line_start:]
p.write_text(src)
log("[OK] Complete THEMES configs inserted")
PY

# ═══════════════════════════════════════════════════════════════════════════
# 3. CSS: стабилизация футера
# ═══════════════════════════════════════════════════════════════════════════
log "Appending CSS (footer stabilization)..."
if ! grep -q "FOOTER_STABILIZE_CSS" "$CSS"; then
    cat >> "$CSS" <<'CSS'

/* === FOOTER_STABILIZE_CSS === */
/* Стабилизация: футер не должен сжиматься/разжиматься на события */
.tv-footer {
  flex-shrink: 0 !important;
  min-height: 0;
  position: relative;
  z-index: 5;
}

.tv-header {
  flex-shrink: 0 !important;
}

.tv-main {
  min-height: 0;
}

/* Убираем blur с карточек футера во ВСЕХ темах (это главная причина "прыжков") */
.tv-footer > div {
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

/* Для 4 проблемных тем — гарантированный фон карточек */
.tv-theme-leather .tv-footer > div   { background-color: rgba(41, 28, 18, 0.55) !important; }
.tv-theme-circuit .tv-footer > div   { background-color: rgba(11, 18, 43, 0.65) !important; }
.tv-theme-mechanism .tv-footer > div { background-color: rgba(31, 41, 55, 0.65) !important; }
.tv-theme-paper .tv-footer > div     { background-color: rgba(255, 255, 255, 0.92) !important; }
/* === /FOOTER_STABILIZE_CSS === */
CSS
    log "[OK] Footer stabilization CSS added"
else
    log "[skip] CSS already present"
fi

# ═══════════════════════════════════════════════════════════════════════════
# 4. Build
# ═══════════════════════════════════════════════════════════════════════════
log "Building..."
BUILD_OUT=$(npx vite build 2>&1)
if [ $? -ne 0 ]; then
    log "[FAIL] build failed"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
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

# ═══════════════════════════════════════════════════════════════════════════
# 6. Verify
# ═══════════════════════════════════════════════════════════════════════════
echo ""
echo "═══════════ ВЕРФИКАЦИЯ ═══════════"
for t in leather circuit mechanism paper; do
    echo -n "  Complete '$t':  "
    if grep -q "id: \"$t\"" "$TV" && grep -q "cardBg.*$t\|$t.*cardBg" "$TV"; then
        echo "✅"
    elif grep -q "id: \"$t\"" "$TV"; then
        echo "✓ (id есть, cardBg в $t блоке — проверь вручную)"
    else
        echo "❌"
    fi
done
echo ""
echo -n "  backdrop-blur в footer:  "
if grep -q '"border rounded-2xl p-3 flex items-center gap-3 backdrop-blur-sm"' "$TV"; then
    echo "❌ ВСЁ ЕЩЁ ЕСТЬ"
else
    echo "✅ Убран"
fi
echo ""
echo -n "  FOOTER_STABILIZE_CSS:  "
grep -c "FOOTER_STABILIZE_CSS" "$CSS" 2>/dev/null || echo 0
echo ""
echo -n "  complete_themes block: "
grep -c "COMPLETE THEMES (fix для footer jumping)" "$TV" 2>/dev/null || echo 0

log "DONE. На ПК и ТВ: Unregister SW → Clear site data → Ctrl+Shift+R"
