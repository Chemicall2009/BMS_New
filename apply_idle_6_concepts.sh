#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"
CSS="src/tv-extra.css"

[[ -f "$TV" ]] || fail "TvPanel.tsx not found"
[[ -f "$CSS" ]] || fail "tv-extra.css not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/idle-6concept-$TS"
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

# Ensure IDLE_CONFIGS exists
if 'const IDLE_CONFIGS' not in src:
    log("[FAIL] IDLE_CONFIGS not found. Run previous theme patches first.")
    sys.exit(2)

# Ensure IDLE_CTAS exists
if 'const IDLE_CTAS' not in src:
    log("[WARN] IDLE_CTAS not found. Injecting default...")
    anchor = 'function IdleShow('
    pos = src.find(anchor)
    ctas = '''const IDLE_CTAS = {
  standard: ["ХВАТИТ СМОТРЕТЬ — ПОРА ИГРАТЬ!", "ЗАБРОНИРУЙ ДОРОЖКУ ПРЯМО СЕЙЧАС!", "ТВОЙ СТРАЙК ЖДЕТ ТЕБЯ!", "ЗАЖГИ ШОУ НА ПОЛНУЮ!", "КТО ТУТ ЧЕМПИОН? ВЫХОДИ НА ДОРОЖКУ!"],
  kids: ["ПОГНАЛИ КАТАТЬ!", "КТО СОБЬЕТ БОЛЬШЕ ВСЕХ?!", "ЗОВИ РОДИТЕЛЕЙ — ИДЕМ ИГРАТЬ!", "ТВОЙ ШАР ЖДЕТ ТЕБЯ!", "ПОКАЖИ СВОЙ СУПЕР-БРОСОК!"],
  adult: ["ЧЕ СТОИШЬ? ХУЯРЬ ШАР!", "ХВАТИТ ПЯЛИТЬСЯ — ИДИ ЕБАШЬ!", "ЗАБИВАЙ НА ВСЕ СТО И КАТАЙ!", "ХУЙНЯ ДЕЛО — ВЫХОДИ НА ДОРОЖКУ!", "ТЕБЯ ЖДЕТ ЕБАНЫЙ СТРАЙК!"]
};

'''
    src = src[:pos] + ctas + src[pos:]

# Replace IdleShow function
start = src.find('function IdleShow(')
if start < 0:
    log("[FAIL] IdleShow not found"); sys.exit(2)

op = src.find('(', start); depth = 0; i = op
while i < len(src):
    if src[i] == '(': depth += 1
    elif src[i] == ')':
        depth -= 1
        if depth == 0: break
    i += 1
bb = src.find('{', i); depth = 0; j = bb
while j < len(src):
    if src[j] == '{': depth += 1
    elif src[j] == '}':
        depth -= 1
        if depth == 0: break
    j += 1
end = j + 1

new_idle = '''function IdleShow({ laneId, clubName, tone = "standard", activeThemeId = "modern-dark" }: { laneId?: number; clubName?: string; tone?: string; activeThemeId?: string }) {
  const [variant, setVariant] = useState(() => Math.floor(Math.random() * 6));
  const [ctaIndex, setCtaIndex] = useState(() => Math.floor(Math.random() * 5));
  const [fxKey, setFxKey] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setVariant(Math.floor(Math.random() * 6));
      setCtaIndex(Math.floor(Math.random() * 5));
      setFxKey((k) => k + 1);
    }, 8000); // Смена слайда каждые 8 секунд
    return () => clearInterval(timer);
  }, []);

  const safeTone = tone === "adult" ? "adult" : tone === "kids" ? "kids" : "standard";
  const ctaList = IDLE_CTAS[safeTone] || IDLE_CTAS.standard;
  const ctaText = ctaList[ctaIndex % ctaList.length];

  const conf = IDLE_CONFIGS[activeThemeId] || IDLE_CONFIGS["modern-dark"];
  const displayClub = clubName || "БОУЛИНГ ЦЕНТР";
  const laneText = `ДОРОЖКА ${laneId || "?"} СВОБОДНА`;

  return (
    <div className={`relative w-full h-full flex flex-col items-center justify-center overflow-hidden ${conf.bgClass}`}>
      <div className="absolute inset-0 pointer-events-none z-0">{conf.deco}</div>
      
      {/* Эпичные фоновые эффекты */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        <div className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-[conic-gradient(from_0deg,transparent_0deg,rgba(255,255,255,0.05)_15deg,transparent_30deg,rgba(255,255,255,0.05)_45deg,transparent_60deg)] animate-[spin_20s_linear_infinite]" />
      </div>

      {/* Взрывные эффекты */}
      <div key={fxKey} className="absolute inset-0 pointer-events-none overflow-hidden z-20">
        <div className="tv-idle-flash" />
        <div className="tv-idle-ring" />
        <div className="tv-idle-ring tv-idle-ring--delayed" />
      </div>

      <div className="relative z-30 w-full h-full flex flex-col items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          
          {/* ВАРИАНТ 1: ГИГАНТСКИЙ ГЕРОЙ (Брендинг) */}
          {variant === 0 && (
            <motion.div key="v0" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.1 }} className="text-center px-6 flex flex-col items-center justify-center h-full">
              <motion.h1 animate={{ textShadow: ["0 0 20px rgba(255,255,255,0.5)", "0 0 60px rgba(255,255,255,1)", "0 0 20px rgba(255,255,255,0.5)"] }} transition={{ repeat: Infinity, duration: 2 }} className={`text-7xl md:text-9xl font-black tracking-tighter ${conf.textClass} uppercase leading-none`}>
                {displayClub}
              </motion.h1>
              <div className="w-full max-w-3xl h-2 bg-gradient-to-r from-transparent via-white to-transparent my-8 opacity-50" />
              <p className={`text-2xl md:text-4xl font-bold uppercase tracking-widest text-white drop-shadow-lg`}>{laneText}</p>
            </motion.div>
          )}

          {/* ВАРИАНТ 2: ПЕРСПЕКТИВА ДОРОЖКИ (Action) */}
          {variant === 1 && (
            <motion.div key="v1" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -50 }} className="relative w-full h-full flex flex-col items-center justify-center perspective-[800px]">
              <div className="absolute bottom-0 w-[120%] h-[70%] bg-[linear-gradient(0deg,rgba(255,255,255,0.1)_0%,transparent_100%)] [transform:rotateX(70deg)] origin-bottom border-t-2 border-white/20" />
              <div className="absolute top-[10%] text-center z-10 w-full">
                 <h1 className={`text-5xl md:text-7xl font-black uppercase ${conf.textClass} drop-shadow-[0_4px_10px_rgba(0,0,0,1)]`}>{displayClub}</h1>
                 <motion.p animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1 }} className="text-3xl font-black text-white mt-2 bg-black/60 inline-block px-6 py-2 rounded-xl">{ctaText}</motion.p>
              </div>
              <div className="absolute bottom-[20%] flex flex-col items-center gap-1 drop-shadow-[0_10px_20px_rgba(0,0,0,1)]">
                <div className="flex gap-4"><IdlePinSvg /><IdlePinSvg /><IdlePinSvg /></div>
                <div className="flex gap-8 -mt-4"><IdlePinSvg /><IdlePinSvg /></div>
              </div>
              <motion.div animate={{ scale: [1, 1.2, 1], y: [0, -50, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="absolute bottom-[10%] text-7xl z-20">
                {conf.emoji}
              </motion.div>
            </motion.div>
          )}

          {/* ВАРИАНТ 3: ГОЛОГРАФИЧЕСКОЕ ТАБЛО (Scoreboard) */}
          {variant === 2 && (
            <motion.div key="v2" initial={{ opacity: 0, rotateX: 90 }} animate={{ opacity: 1, rotateX: 0 }} exit={{ opacity: 0, rotateX: -90 }} className="w-[90%] max-w-4xl bg-black/60 border-4 border-cyan-500/50 backdrop-blur-md rounded-2xl p-8 shadow-[0_0_50px_rgba(34,211,238,0.3)]">
              <div className="flex justify-between items-center border-b border-cyan-500/30 pb-4 mb-6">
                <h1 className={`text-4xl font-black uppercase ${conf.textClass}`}>{displayClub}</h1>
                <span className="text-cyan-300 font-mono text-xl animate-pulse">● LIVE SCOREBOARD</span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center font-mono mb-8">
                <div className="bg-white/5 p-4 rounded-xl border border-white/10"><p className="text-slate-400 text-sm mb-1">1st PLACE</p><p className="text-4xl font-black text-amber-400">300</p></div>
                <div className="bg-white/5 p-4 rounded-xl border border-white/10"><p className="text-slate-400 text-sm mb-1">2nd PLACE</p><p className="text-4xl font-black text-slate-300">280</p></div>
                <div className="bg-white/5 p-4 rounded-xl border border-cyan-500/50 shadow-[inset_0_0_20px_rgba(34,211,238,0.2)]"><p className="text-cyan-400 text-sm mb-1 animate-pulse">YOUR SCORE</p><p className="text-5xl font-black text-white">???</p></div>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold bg-cyan-600 text-white inline-block px-8 py-3 rounded-full animate-bounce shadow-[0_0_20px_rgba(34,211,238,0.6)]">{ctaText}</p>
              </div>
            </motion.div>
          )}

          {/* ВАРИАНТ 4: РЕТРО-АРКАДА (Insert Coin) */}
          {variant === 3 && (
            <motion.div key="v3" initial={{ opacity: 0, scale: 2 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, filter: "blur(10px)" }} className="text-center font-mono w-full px-4">
              <h2 className="text-green-400 text-xl md:text-3xl mb-4 tracking-[0.5em] animate-pulse">INSERT COIN</h2>
              <h1 className={`text-5xl md:text-8xl font-black uppercase tracking-tighter mb-8 ${conf.textClass} drop-shadow-[0_0_20px_currentColor]`}>
                {displayClub}
              </h1>
              <div className="flex flex-col items-center gap-2 mb-8">
                 <div className="w-64 h-2 bg-green-500/50 rounded-full overflow-hidden">
                    <motion.div animate={{ x: ["-100%", "100%"] }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }} className="w-1/2 h-full bg-green-400 shadow-[0_0_10px_#4ade80]" />
                 </div>
                 <p className="text-green-300 text-lg">LOADING CHALLENGER...</p>
              </div>
              <h2 className="text-2xl md:text-4xl font-bold bg-yellow-400 text-black px-6 py-3 border-4 border-black shadow-[8px_8px_0_rgba(0,0,0,1)] uppercase">
                PRESS START TO PLAY
              </h2>
            </motion.div>
          )}

          {/* ВАРИАНТ 5: НЕОНОВЫЙ ПОСТЕР (Party) */}
          {variant === 4 && (
            <motion.div key="v4" initial={{ opacity: 0, rotate: -10, scale: 0.8 }} animate={{ opacity: 1, rotate: -2, scale: 1 }} exit={{ opacity: 0, rotate: 10, scale: 1.2 }} className="relative w-full max-w-5xl mx-auto px-4">
              <div className="absolute inset-0 bg-gradient-to-tr from-fuchsia-600 to-cyan-500 rounded-3xl blur-2xl opacity-40 animate-pulse" />
              <div className="relative bg-black/80 border-4 border-white/20 p-10 md:p-16 rounded-3xl backdrop-blur-xl text-center shadow-2xl">
                <h3 className="text-2xl md:text-4xl font-black text-fuchsia-400 uppercase tracking-widest mb-4">— TONIGHT —</h3>
                <h1 className={`text-6xl md:text-9xl font-black uppercase leading-none mb-6 ${conf.textClass} drop-shadow-[0_0_30px_rgba(255,255,255,0.8)]`}>
                  {displayClub}
                </h1>
                <div className="w-full h-px bg-white/20 mb-6" />
                <p className="text-3xl md:text-5xl font-bold text-cyan-300 uppercase tracking-tighter mb-8">{laneText}</p>
                <div className="inline-block bg-white text-black px-8 py-4 rounded-xl font-black text-2xl md:text-4xl uppercase -rotate-3 shadow-[5px_5px_0_#f0f]">
                  {ctaText}
                </div>
              </div>
            </motion.div>
          )}

          {/* ВАРИАНТ 6: АБСТРАКТНАЯ ГЕОМЕТРИЯ (Minimal) */}
          {variant === 5 && (
            <motion.div key="v5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative w-full h-full flex items-center justify-center overflow-hidden">
              <motion.div animate={{ rotate: 360, scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 20, ease: "linear" }} className="absolute w-[80vmin] h-[80vmin] border-[1px] border-white/10 rounded-full" />
              <motion.div animate={{ rotate: -360, scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 15, ease: "linear" }} className="absolute w-[60vmin] h-[60vmin] border-[2px] border-white/20 rounded-full border-dashed" />
              <div className="absolute text-center z-10 flex flex-col items-center">
                <h1 className={`text-5xl md:text-8xl font-black uppercase tracking-widest ${conf.textClass} drop-shadow-[0_0_20px_rgba(0,0,0,1)] mix-blend-difference`}>
                  {displayClub}
                </h1>
                <div className="w-16 h-16 bg-white rotate-45 my-8 mx-auto animate-[spin_4s_linear_infinite]" />
                <motion.p animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 2 }} className="text-3xl md:text-4xl font-bold text-white tracking-[0.3em]">
                  {ctaText}
                </motion.p>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}'''

src = src[:start] + new_idle + src[end:]
log("[OK] IdleShow replaced with 6-concept version")
p.write_text(src)
PY

# ── 2. Build ────────────────────────────────────────────────────────────────
log "Building..."
if npx vite build 2>&1 | tail -5; then
    log "[OK] build success"
else
    log "[FAIL] build failed — restoring"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/src/tv-extra.css" "$CSS"
    fail "Build failed"
fi

# ── 3. SW Bump ──────────────────────────────────────────────────────────────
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
