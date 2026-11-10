#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log() { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"
CSS="src/tv-extra.css"
[[ -f "$TV" ]] || fail "TvPanel.tsx not found"
[[ -f "$CSS" ]] || fail "tv-extra.css not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/postgame-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/src"
cp "$TV" "$BACKUP/src/modules/TvPanel/TvPanel.tsx"
cp "$CSS" "$BACKUP/src/tv-extra.css"
log "Backup → $BACKUP"

TV="$TV" python3 <<'PY'
import os, re, pathlib, sys
p = pathlib.Path(os.environ.get("TV", "src/modules/TvPanel/TvPanel.tsx"))
src = p.read_text()
log = lambda m: print(f"  {m}")

# ── 1. Insert POSTGAME_CONFIGS before `export const TvPanel` ────────────────
if 'const POSTGAME_CONFIGS' in src:
    log("[skip] POSTGAME_CONFIGS already present")
else:
    anchor = 'export const TvPanel'
    pos = src.find(anchor)
    if pos < 0:
        log("[FAIL] export const TvPanel not found"); sys.exit(2)

    configs = '''const POSTGAME_CONFIGS: Record<string, { bg?: string; trophy?: string; title: string; titleClass: string }> = {
  "modern-dark":   { title: "Партия завершена",         titleClass: "text-white" },
  "paper":         { bg: "bg-[#fafaf9]", trophy: "📜", title: "Игра завершена",           titleClass: "text-[#78716c] font-serif" },
  "classic-wood":  { bg: "bg-[#2a1b0a]", trophy: "🍺", title: "Забег завершён",          titleClass: "text-amber-200 font-serif" },
  "neon-night":    { bg: "bg-black", trophy: "⚡",     title: "СЕССИЯ ОКОНЧЕНА",         titleClass: "text-fuchsia-400" },
  "cyber-neon":    { bg: "bg-[#050818]", trophy: "⚡", title: "РАУНД ЗАВЕРШЁН",          titleClass: "text-cyan-300 font-mono" },
  "cosmic":        { bg: "bg-[#020617]", trophy: "🚀", title: "ПОСАДКА ЗАВЕРШЕНА",       titleClass: "text-indigo-300" },
  "ocean":         { bg: "bg-[#083344]", trophy: "🐚", title: "ЗАПЛЫВ ЗАВЕРШЁН",         titleClass: "text-cyan-200" },
  "kids-pop":      { bg: "bg-gradient-to-br from-pink-300 to-yellow-200", trophy: "🎉", title: "УРА! ИГРА ОКОНЧЕНА!", titleClass: "text-pink-700 font-black" },
  "kids-cartoon":  { bg: "bg-gradient-to-b from-sky-300 to-yellow-200", trophy: "🦄", title: "МОЛОДЦЫ!",          titleClass: "text-orange-700 font-black" },
  "minecraft":     { bg: "bg-[#27272A]", trophy: "⛏️", title: "УРОВЕНЬ ПРОЙДЕН!",        titleClass: "text-[#AEEA00] font-mono uppercase" },
  "russia":        { bg: "bg-white", trophy: "🏅",     title: "ИГРА ОКОНЧЕНА",           titleClass: "text-[#0039A6] font-sans" },
  "matrix-green":  { bg: "bg-black", trophy: "💊",     title: "СИМУЛЯЦИЯ ЗАВЕРШЕНА",     titleClass: "text-green-400 font-mono" },
  "retro-8bit":    { bg: "bg-black", trophy: "👾",     title: "GAME OVER",               titleClass: "text-green-400 font-mono tracking-widest" },
  "royal-gold":    { bg: "bg-[#0b0805]", trophy: "👑", title: "ВЕЛИЧЕСТВЕННАЯ ПОБЕДА!",  titleClass: "text-amber-300 font-serif" },
  "handoff":       { bg: "bg-[#0C7C3F]", trophy: "⚽", title: "МАТЧ ЗАВЕРШЁН",           titleClass: "text-yellow-300" },
  "labubu":        { bg: "bg-gradient-to-br from-[#FFE4E6] to-[#FBCFE8]", trophy: "🧸", title: "ПОИГРАЛИ И ХВАТИТ!", titleClass: "text-pink-700 font-serif" },
  "popit":         { bg: "bg-gradient-to-br from-[#A78BFA] to-[#38BDF8]", trophy: "🫧", title: "ИГРА ОКОНЧЕНА!",     titleClass: "text-purple-900 font-black" },
  "leather":       { bg: "bg-[#1a120b]", trophy: "🥃", title: "Забег завершён, сэр",     titleClass: "text-[#e6c27a] font-serif" },
  "circuit":       { bg: "bg-[#020617]", trophy: "⚡", title: "ПРОТОКОЛ ЗАВЕРШЁН",       titleClass: "text-[#22d3ee] font-mono" },
  "mechanism":     { bg: "bg-[#0b0f14]", trophy: "⚙️", title: "МЕХАНИЗМ ОСТАНОВЛЕН",     titleClass: "text-[#fbbf24] font-mono" },
  "pro-league":    { bg: "bg-slate-100", trophy: "🏆", title: "МАТЧ ОКОНЧЕН",            titleClass: "text-slate-800" },
  "minimal-light": { bg: "bg-slate-50", trophy: "⚪",  title: "Игра завершена",          titleClass: "text-slate-900" },
  "lego-classic":  { bg: "bg-[#FFF8E7]", trophy: "🧱", title: "ИГРА ЗАВЕРШЕНА",          titleClass: "text-[#0057A8] font-sans" },
  "new-year":      { bg: "bg-[#0a0e1a]", trophy: "🎄", title: "С НОВЫМ ГОДОМ!",          titleClass: "text-amber-200 font-serif" },
};

'''
    src = src[:pos] + configs + src[pos:]
    log("[OK] POSTGAME_CONFIGS inserted")

# ── 2. Add pgCfg variable ───────────────────────────────────────────────────
if 'const pgCfg' not in src:
    anchors = [
        'const theme = THEMES[activeThemeId] || THEMES["modern-dark"];',
        'const tvQuality = Math.max(1, Math.min(5,',
        'const rawTimeLeft = typeof lane.timeLeft === \'number\'',
    ]
    inserted = False
    for anchor in anchors:
        idx = src.find(anchor)
        if idx >= 0:
            nl = src.find('\n', idx)
            src = src[:nl+1] + '  const pgCfg = POSTGAME_CONFIGS[activeThemeId] || POSTGAME_CONFIGS["modern-dark"];\n' + src[nl+1:]
            log(f"[OK] pgCfg added after: {anchor[:50]}")
            inserted = True
            break
    if not inserted:
        log("[FAIL] no anchor for pgCfg"); sys.exit(3)
else:
    log("[skip] pgCfg already present")

# ── 3. Wrapper: add pgCfg.bg ────────────────────────────────────────────────
old_wrap = '<div className="absolute inset-0 z-[100] tv-postgame flex flex-col items-center justify-center px-4 py-6 overflow-y-auto">'
new_wrap = '<div className={`absolute inset-0 z-[100] tv-postgame flex flex-col items-center justify-center px-4 py-6 overflow-y-auto ${pgCfg?.bg || ""}`}>'
if old_wrap in src:
    src = src.replace(old_wrap, new_wrap, 1)
    log("[OK] wrapper themed")
elif 'pgCfg?.bg' in src:
    log("[skip] wrapper already themed")
else:
    log("[WARN] wrapper anchor not found — trying regex")
    pat = re.compile(r'<div className="([^"]*\btv-postgame\b[^"]*)"')
    if pat.search(src):
        src = pat.sub(lambda m: f'<div className={{`{m.group(1)} ${{pgCfg?.bg || ""}}`}}', src, count=1)
        log("[OK] wrapper themed via regex")

# ── 4. Trophy: emoji or SVG ─────────────────────────────────────────────────
pat_trophy = re.compile(r'<div className="tv-postgame-trophy">\s*<IconTrophy className="w-1/2 h-1/2" />\s*</div>')
new_trophy = '<div className="tv-postgame-trophy">{pgCfg?.trophy ? <span className="text-7xl leading-none">{pgCfg.trophy}</span> : <IconTrophy className="w-1/2 h-1/2" />}</div>'
if pat_trophy.search(src):
    src = pat_trophy.sub(new_trophy, src, count=1)
    log("[OK] trophy themed")
elif 'pgCfg?.trophy' in src:
    log("[skip] trophy already themed")
else:
    log("[WARN] trophy anchor not found")

# ── 5. H2 title ────────────────────────────────────────────────────────────
pat_h2 = re.compile(r'<h2 className="text-white font-black uppercase italic tracking-tighter" style=\{\{ fontSize: "clamp\(24px, 3\.8vw, 58px\)" \}\}>\s*Партия завершена\s*</h2>')
new_h2 = '<h2 className={`${pgCfg?.titleClass || "text-white"} font-black uppercase italic tracking-tighter`} style={{ fontSize: "clamp(24px, 3.8vw, 58px)" }}>{pgCfg?.title || "Партия завершена"}</h2>'
if pat_h2.search(src):
    src = pat_h2.sub(new_h2, src, count=1)
    log("[OK] title themed")
elif 'pgCfg?.title' in src:
    log("[skip] title already themed")
else:
    log("[WARN] title anchor not found")

p.write_text(src)
PY

# ── 6. CSS overrides per theme ──────────────────────────────────────────────
if ! grep -q "POSTGAME_THEMES_V1" "$CSS"; then
    log "Appending per-theme CSS..."
    cat >> "$CSS" <<'CSS'

/* === POSTGAME_THEMES_V1 === */
.tv-theme-cosmic .tv-postgame { background: radial-gradient(ellipse at top, rgba(99,102,241,0.20), transparent 60%), #020617; }
.tv-theme-cosmic .tv-postgame::before { content: ""; position: absolute; inset: 0; pointer-events: none; background-image: radial-gradient(1px 1px at 20% 30%, #fff, transparent 60%), radial-gradient(1px 1px at 70% 20%, #fff, transparent 60%), radial-gradient(2px 2px at 40% 70%, #fff, transparent 60%), radial-gradient(1px 1px at 85% 55%, #fff, transparent 60%); background-size: 300px 300px; opacity: 0.6; animation: tvPostgameTwinkle 4s ease-in-out infinite alternate; }
@keyframes tvPostgameTwinkle { from { opacity: 0.3; } to { opacity: 0.8; } }

.tv-theme-neon-night .tv-postgame { background: radial-gradient(ellipse at center, rgba(192,38,211,0.25), transparent 70%), #000; }
.tv-theme-neon-night .tv-result-card { box-shadow: 0 0 40px rgba(192,38,211,0.4); border-color: rgba(192,38,211,0.5); }

.tv-theme-minecraft .tv-postgame { background-image: linear-gradient(rgba(0,0,0,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.3) 1px, transparent 1px), linear-gradient(180deg, #3F3F46 0%, #27272A 100%); background-size: 32px 32px, 32px 32px, 100% 100%; }
.tv-theme-minecraft .tv-result-card { font-family: ui-monospace, 'Press Start 2P', monospace; text-transform: uppercase; border: 4px solid #000; box-shadow: inset -4px -4px 0 rgba(0,0,0,0.4), inset 4px 4px 0 rgba(255,255,255,0.15), 8px 8px 0 rgba(0,0,0,0.5); }

.tv-theme-matrix-green .tv-postgame { background-image: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,0,0.06) 2px, rgba(0,255,0,0.06) 4px); }
.tv-theme-matrix-green .tv-result-card { font-family: ui-monospace, 'JetBrains Mono', monospace; border-color: rgba(34,197,94,0.5); text-shadow: 0 0 8px #22c55e; }

.tv-theme-retro-8bit .tv-postgame { background-image: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.08) 2px, rgba(255,255,255,0.08) 4px); }
.tv-theme-retro-8bit .tv-result-card { font-family: ui-monospace, monospace; border: 3px solid #22c55e; box-shadow: 6px 6px 0 #000, -2px -2px 0 #f0f; }

.tv-theme-royal-gold .tv-postgame { background: radial-gradient(ellipse at center, rgba(251,191,36,0.15), transparent 60%), #0b0805; }
.tv-theme-royal-gold .tv-result-card { border-color: rgba(251,191,36,0.5); box-shadow: 0 0 40px rgba(251,191,36,0.3); font-family: Georgia, serif; }

.tv-theme-russia .tv-postgame { background: linear-gradient(180deg, #fff 0%, #fff 33%, #0039A6 33%, #0039A6 66%, #D52B1E 66%, #D52B1E 100%); }
.tv-theme-russia .tv-result-card { background: rgba(255,255,255,0.95) !important; color: #0a0a0a !important; border-color: rgba(0,57,166,0.3) !important; }
.tv-theme-russia .tv-result-card h3 { color: #0039A6 !important; }

.tv-theme-kids-pop .tv-postgame,
.tv-theme-kids-cartoon .tv-postgame,
.tv-theme-labubu .tv-postgame,
.tv-theme-popit .tv-postgame,
.tv-theme-lego-classic .tv-postgame,
.tv-theme-paper .tv-postgame,
.tv-theme-minimal-light .tv-postgame,
.tv-theme-pro-league .tv-postgame { color: #1a1a1a; }
.tv-theme-kids-pop .tv-result-card,
.tv-theme-kids-cartoon .tv-result-card,
.tv-theme-labubu .tv-result-card,
.tv-theme-popit .tv-result-card,
.tv-theme-lego-classic .tv-result-card,
.tv-theme-paper .tv-result-card,
.tv-theme-minimal-light .tv-result-card,
.tv-theme-pro-league .tv-result-card { background: rgba(255,255,255,0.95) !important; color: #1a1a1a !important; border-color: rgba(0,0,0,0.1) !important; }
.tv-theme-kids-pop .tv-result-card h3,
.tv-theme-kids-cartoon .tv-result-card h3,
.tv-theme-labubu .tv-result-card h3,
.tv-theme-popit .tv-result-card h3,
.tv-theme-lego-classic .tv-result-card h3,
.tv-theme-paper .tv-result-card h3,
.tv-theme-minimal-light .tv-result-card h3,
.tv-theme-pro-league .tv-result-card h3 { color: #1a1a1a !important; }

.tv-theme-handoff .tv-postgame { background: linear-gradient(180deg, #0C7C3F 0%, #064E3B 100%); }
.tv-theme-handoff .tv-result-card { border-color: rgba(251,191,36,0.5); box-shadow: 0 0 40px rgba(251,191,36,0.3); }

.tv-theme-leather .tv-postgame { background-image: repeating-linear-gradient(90deg, rgba(94,58,30,0.15) 0 2px, transparent 2px 5px, rgba(120,80,40,0.10) 5px 7px, transparent 7px 14px); }
.tv-theme-leather .tv-result-card { border-color: rgba(200,148,74,0.5); box-shadow: 0 0 40px rgba(200,148,74,0.3); font-family: Georgia, serif; }

.tv-theme-circuit .tv-postgame { background-image: linear-gradient(90deg, rgba(34,211,238,0.05) 1px, transparent 1px), linear-gradient(180deg, rgba(34,211,238,0.05) 1px, transparent 1px); background-size: 32px 32px; }
.tv-theme-circuit .tv-result-card { border-color: rgba(34,211,238,0.5); box-shadow: 0 0 40px rgba(34,211,238,0.3); font-family: ui-monospace, monospace; }

.tv-theme-mechanism .tv-postgame { background-image: radial-gradient(circle at 50% 50%, rgba(245,158,11,0.10) 0%, transparent 70%); }
.tv-theme-mechanism .tv-result-card { border-color: rgba(245,158,11,0.5); font-family: ui-monospace, monospace; }

.tv-theme-new-year .tv-postgame { background: radial-gradient(ellipse at top, rgba(125,211,252,0.20), transparent 60%), #0a0e1a; }
.tv-theme-new-year .tv-result-card { border-color: rgba(125,211,252,0.5); box-shadow: 0 0 40px rgba(251,191,36,0.2); }
/* === /POSTGAME_THEMES_V1 === */
CSS
    log "[OK] CSS appended"
else
    log "[skip] CSS already present"
fi

# ── 7. Build ────────────────────────────────────────────────────────────────
log "Building..."
if npx vite build 2>&1 | tail -5; then
    log "[OK] build success"
else
    log "[FAIL] build failed — restoring from backup"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/src/tv-extra.css" "$CSS"
    fail "Build failed"
fi

# ── 8. SW bump ──────────────────────────────────────────────────────────────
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
echo "═══════════ VERIFY ═══════════"
echo -n "  POSTGAME_CONFIGS:        "; grep -c 'const POSTGAME_CONFIGS' "$TV" 2>/dev/null || echo 0
echo -n "  pgCfg variable:          "; grep -c 'const pgCfg = POSTGAME_CONFIGS' "$TV" 2>/dev/null || echo 0
echo -n "  wrapper themed:          "; grep -c 'pgCfg?.bg' "$TV" 2>/dev/null || echo 0
echo -n "  trophy themed:           "; grep -c 'pgCfg?.trophy' "$TV" 2>/dev/null || echo 0
echo -n "  title themed:            "; grep -c 'pgCfg?.title' "$TV" 2>/dev/null || echo 0
echo -n "  CSS block:               "; grep -c 'POSTGAME_THEMES_V1' "$CSS" 2>/dev/null || echo 0
echo ""
log "DONE. Сбрось SW на TV: Unregister → Clear site data → Ctrl+Shift+R"
