#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"
CSS="src/tv-extra.css"

[[ -f "$TV" ]] || fail "TvPanel.tsx not found"
[[ -f "$CSS" ]] || fail "tv-extra.css not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/corner-memes-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/src"
cp "$TV" "$BACKUP/src/modules/TvPanel/TvPanel.tsx"
cp "$CSS" "$BACKUP/src/tv-extra.css"
log "Backup → $BACKUP"

# ── 1. Patching TvPanel.tsx ────────────────────────────────────────────────
log "Patching TvPanel.tsx..."
TV="$TV" python3 <<'PY'
import os, re, pathlib, sys
p = pathlib.Path(os.environ["TV"])
src = p.read_text()
log = lambda m: print(f"  {m}")

# ── A. Inject CORNER_MEMES dictionary ───────────────────────────────────────
if 'const CORNER_MEMES' not in src:
    anchor = 'export const TvPanel = '
    pos = src.find(anchor)
    if pos < 0:
        log("[FAIL] TvPanel not found"); sys.exit(2)

    memes = '''const CORNER_MEMES: Record<string, Record<string, { text: string; emoji: string }[]>> = {
  standard: {
    STRIKE:  [{ text: "EZ", emoji: "😎" }, { text: "BOOM!", emoji: "💥" }, { text: "WOW", emoji: "🗿" }, { text: "GODLIKE", emoji: "⚡" }],
    TURKEY:  [{ text: "UNSTOPPABLE", emoji: "🔥" }, { text: "GODLIKE", emoji: "👑" }],
    PERFECT: [{ text: "LEGEND", emoji: "🏆" }, { text: "FLAWLESS", emoji: "💎" }],
    SPARE:   [{ text: "NICE", emoji: "👌" }, { text: "CLUTCH", emoji: "😮‍💨" }],
    FOUL:    [{ text: "LOL", emoji: "🐸" }, { text: "SKILL ISSUE", emoji: "🤡" }, { text: "F", emoji: "🪦" }],
    GUTTER:  [{ text: "BENCH", emoji: "🪑" }, { text: "OOF", emoji: "📉" }],
    MISS:    [{ text: "OOPS", emoji: "🙈" }, { text: "CLOSE", emoji: "🤏" }]
  },
  kids: {
    STRIKE:  [{ text: "КЛАСС!", emoji: "⭐" }, { text: "ВАУ!", emoji: "🎉" }, { text: "СУПЕР!", emoji: "🦄" }],
    TURKEY:  [{ text: "НЕВЕРОЯТНО!", emoji: "🌈" }, { text: "ТЫ ЛУЧШИЙ!", emoji: "🏆" }],
    PERFECT: [{ text: "ЧЕМПИОН!", emoji: "👑" }],
    SPARE:   [{ text: "УМНИЦА!", emoji: "👏" }, { text: "ПОЛУЧИЛОСЬ!", emoji: "✨" }],
    FOUL:    [{ text: "ОЙ-ОЙ", emoji: "🐻" }, { text: "БЫВАЕТ", emoji: "☁️" }],
    GUTTER:  [{ text: "НИЧЕГО СТРАШНОГО", emoji: "🐣" }],
    MISS:    [{ text: "ПОЧТИ!", emoji: "🤏" }]
  },
  adult: {
    STRIKE:  [{ text: "ХУЯК!", emoji: "💀" }, { text: "ЕБАТЬ!", emoji: "🗿" }, { text: "ВОТ ЭТО ПУШКА!", emoji: "💥" }, { text: "ЕБАШЬ!", emoji: "🔥" }],
    TURKEY:  [{ text: "ОХУЕТЬ!", emoji: "👽" }, { text: "ТЫ МОНСТР!", emoji: "🧟‍♂️" }, { text: "СУКА, КРАСАВА!", emoji: "🥂" }],
    PERFECT: [{ text: "БОГ БОУЛИНГА!", emoji: "⚡" }, { text: "ПИЗДЕЦ КАКОЙ КРУТОЙ!", emoji: "🏆" }],
    SPARE:   [{ text: "ВЫТАЩИЛ!", emoji: "😮‍💨" }, { text: "ЕЛЕ-ЕЛЕ, БЛЯДЬ!", emoji: "😅" }],
    FOUL:    [{ text: "РУКИ ИЗ ЖОПЫ", emoji: "🤡" }, { text: "ДОЛБОЁБ", emoji: "🐸" }, { text: "FATALITY", emoji: "🩸" }],
    GUTTER:  [{ text: "ИДИ ДОМОЙ", emoji: "🚪" }, { text: "ТЫ ЧЁ, СЛЕПОЙ?", emoji: "🦯" }],
    MISS:    [{ text: "ХУЙНЯ", emoji: "🗑️" }, { text: "МИМО, ЕБЛАН", emoji: "🐒" }]
  }
};

'''
    src = src[:pos] + memes + src[pos:]
    log("[OK] CORNER_MEMES inserted")

# ── B. Add state & useEffect trigger ───────────────────────────────────────
if 'const [cornerPopup, setCornerPopup]' not in src:
    anchor_state = 'const [activeBanner, setActiveBanner] = useState'
    pos = src.find(anchor_state)
    if pos < 0:
        log("[FAIL] activeBanner state not found"); sys.exit(3)
    nl = src.find('\n', pos)
    
    state_code = '''
  const [cornerPopup, setCornerPopup] = useState<{ id: number; text: string; emoji: string } | null>(null);
  const cornerTimerRef = useRef<any>(null);

  React.useEffect(() => {
    if (!activeBanner) return;
    if (Math.random() > 0.40) return; // 40% шанс выпадения мема
    
    const safeTone = activeBanner.tone === "adult" ? "adult" : activeBanner.tone === "kids" ? "kids" : "standard";
    const pool = CORNER_MEMES[safeTone]?.[activeBanner.type] || CORNER_MEMES.standard[activeBanner.type];
    
    if (pool && pool.length > 0) {
      const meme = pool[Math.floor(Math.random() * pool.length)];
      setCornerPopup({ ...meme, id: Date.now() });
      
      if (cornerTimerRef.current) clearTimeout(cornerTimerRef.current);
      cornerTimerRef.current = setTimeout(() => setCornerPopup(null), 2500);
    }
  }, [activeBanner?.key]);
'''
    src = src[:nl] + state_code + src[nl:]
    log("[OK] cornerPopup state and trigger added")

# ── C. Add JSX to render the popup ─────────────────────────────────────────
if '<CornerMemeOverlay' not in src and 'tv-corner-meme' not in src:
    anchor_jsx = '{/* ==== v4: TV_MESSAGE overlay ==== */}'
    pos = src.find(anchor_jsx)
    if pos < 0:
        log("[FAIL] TV_MESSAGE anchor not found"); sys.exit(4)
    
    jsx = '''{cornerPopup && (
        <motion.div
          key={cornerPopup.id}
          initial={{ x: 250, y: 250, scale: 0, opacity: 0 }}
          animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
          exit={{ x: 250, y: 250, scale: 0, opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="absolute bottom-24 right-10 z-[180] flex items-center gap-4 bg-black/85 backdrop-blur-md px-6 py-4 rounded-3xl border-2 border-white/20 shadow-[0_0_40px_rgba(0,0,0,0.8)] pointer-events-none"
        >
          <span className="text-6xl tv-corner-emoji animate-[tvMemeBounce_0.6s_ease-out]">{cornerPopup.emoji}</span>
          <span className="text-4xl font-black text-white italic tracking-tighter uppercase drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
            {cornerPopup.text}
          </span>
        </motion.div>
      )}

      '''
    src = src[:pos] + jsx + src[pos:]
    log("[OK] Corner meme JSX injected")

p.write_text(src)
PY

# ── 2. CSS for meme bounce ─────────────────────────────────────────────────
if ! grep -q "TV_CORNER_MEME_CSS" "$CSS"; then
    log "Appending CSS for meme bounce..."
    cat >> "$CSS" <<'CSS'

/* === TV_CORNER_MEME_CSS === */
@keyframes tvMemeBounce {
  0% { transform: scale(0) rotate(-45deg); }
  50% { transform: scale(1.3) rotate(15deg); }
  100% { transform: scale(1) rotate(0deg); }
}
.tv-corner-emoji {
  transform-origin: center center;
  filter: drop-shadow(0 4px 6px rgba(0,0,0,0.5));
}
/* === /TV_CORNER_MEME_CSS === */
CSS
    log "[OK] CSS appended"
else
    log "[skip] CSS already present"
fi

# ── 3. Build ────────────────────────────────────────────────────────────────
log "Building..."
if npx vite build 2>&1 | tail -5; then
    log "[OK] build success"
else
    log "[FAIL] build failed — restoring"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/src/tv-extra.css" "$CSS"
    fail "Build failed"
fi

# ── 4. SW Bump ──────────────────────────────────────────────────────────────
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

log "DONE. На TV: Unregister SW → Clear site data → Ctrl+Shift+R"
