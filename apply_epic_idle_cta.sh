#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"
CSS="src/tv-extra.css"

[[ -f "$TV" ]] || fail "TvPanel.tsx not found"
[[ -f "$CSS" ]] || fail "tv-extra.css not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/epic-idle-$TS"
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

# Add CTAs dictionary before IdleShow
if 'const IDLE_CTAS' not in src:
    anchor = 'function IdleShow('
    pos = src.find(anchor)
    if pos < 0:
        log("[FAIL] IdleShow not found"); sys.exit(2)
    
    ctas = '''const IDLE_CTAS = {
  standard: [
    "ХВАТИТ СМОТРЕТЬ — ПОРА ИГРАТЬ!",
    "ЗАБРОНИРУЙ ДОРОЖКУ ПРЯМО СЕЙЧАС!",
    "ТВОЙ СТРАЙК ЖДЕТ ТЕБЯ!",
    "ЗАЖГИ ШОУ НА ПОЛНУЮ!",
    "КТО ТУТ ЧЕМПИОН? ВЫХОДИ НА ДОРОЖКУ!"
  ],
  kids: [
    "ПОГНАЛИ КАТАТЬ!",
    "КТО СОБЬЕТ БОЛЬШЕ ВСЕХ?!",
    "ЗОВИ РОДИТЕЛЕЙ — ИДЕМ ИГРАТЬ!",
    "ТВОЙ ШАР ЖДЕТ ТЕБЯ!",
    "ПОКАЖИ СВОЙ СУПЕР-БРОСОК!"
  ],
  adult: [
    "ЧЕ СТОИШЬ? ХУЯРЬ ШАР!",
    "ХВАТИТ ПЯЛИТЬСЯ — ИДИ ЕБАШЬ!",
    "ЗАБИВАЙ НА ВСЕ СТО И КАТАЙ!",
    "ХУЙНЯ ДЕЛО — ВЫХОДИ НА ДОРОЖКУ!",
    "ТЕБЯ ЖДЕТ ЕБАНЫЙ СТРАЙК!"
  ]
};

'''
    src = src[:pos] + ctas + src[pos:]
    log("[OK] IDLE_CTAS dictionary inserted")

# Replace IdleShow function
start = src.find('function IdleShow(')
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
  const [variant, setVariant] = useState(() => Math.floor(Math.random() * 5));
  const [ctaIndex, setCtaIndex] = useState(() => Math.floor(Math.random() * 5));
  const [fxKey, setFxKey] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setVariant(Math.floor(Math.random() * 5));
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
      {/* Фон с декорациями темы */}
      <div className="absolute inset-0 pointer-events-none z-0">{conf.deco}</div>
      
      {/* Эпичные фоновые эффекты (прожекторы и лазеры) */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        <div className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-[conic-gradient(from_0deg,transparent_0deg,rgba(255,255,255,0.05)_15deg,transparent_30deg,rgba(255,255,255,0.05)_45deg,transparent_60deg)] animate-[spin_20s_linear_infinite]" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/10 to-transparent w-full h-[20%] animate-[tvLaserSweep_4s_ease-in-out_infinite]" />
      </div>

      {/* Взрывные эффекты при смене слайда */}
      <div key={fxKey} className="absolute inset-0 pointer-events-none overflow-hidden z-20">
        <div className="tv-idle-flash" />
        <div className="tv-idle-ring" />
        <div className="tv-idle-ring tv-idle-ring--delayed" />
        <div className="tv-idle-spark-burst">
          {Array.from({ length: 24 }).map((_, i) => (
            <span key={i} className="tv-idle-spark" style={{ '--angle': `${(i * 360) / 24}deg`, '--dist': `${200 + Math.random() * 300}px`, animationDelay: `${Math.random() * 0.2}s` } as any} />
          ))}
        </div>
        <div className="tv-idle-confetti-burst">
          {Array.from({ length: 30 }).map((_, i) => (
            <span key={i} className="tv-idle-confetti" style={{ backgroundColor: ['#fbbf24', '#ef4444', '#3b82f6', '#10b981', '#8b5cf6', '#fcd34d'][i % 6], '--angle': `${(i * 360) / 30 + Math.random() * 20}deg`, '--dist': `${250 + Math.random() * 400}px`, animationDelay: `${Math.random() * 0.3}s` } as any} />
          ))}
        </div>
      </div>

      <div className="relative z-30 w-full h-full flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {/* Вариант 0: Классический (крупный заголовок + CTA) */}
          {variant === 0 && (
            <motion.div key="v0" initial={{ opacity: 0, scale: 0.8, filter: 'blur(10px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, scale: 1.2 }} transition={{ duration: 0.5 }} className="text-center px-6 flex flex-col items-center">
              <h1 className={`text-6xl md:text-8xl font-black tracking-widest ${conf.textClass} drop-shadow-[0_0_40px_rgba(255,255,255,0.9)] uppercase leading-tight`}>
                {displayClub}
              </h1>
              <div className="w-24 h-1 bg-gradient-to-r from-transparent via-white to-transparent my-6 opacity-50" />
              <motion.p animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 1.5 }} className={`text-3xl md:text-5xl font-bold uppercase tracking-wider text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.8)] bg-black/40 px-8 py-4 rounded-2xl backdrop-blur-sm border border-white/20`}>
                {ctaText}
              </motion.p>
              <p className="text-slate-400 mt-6 text-2xl tracking-widest uppercase font-mono">{laneText}</p>
            </motion.div>
          )}

          {/* Вариант 1: Пирамида кеглей */}
          {variant === 1 && (
            <motion.div key="v1" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ type: "spring" }} className="flex flex-col items-center">
              <h2 className={`text-4xl md:text-5xl font-black mb-8 ${conf.textClass}`}>{displayClub}</h2>
              <div className="flex flex-col items-center gap-1 mb-8 drop-shadow-[0_0_35px_rgba(255,255,255,0.8)]">
                <div className="flex gap-3">
                  <IdlePinSvg style={{ animation: 'tvBounceIn 0.6s ease-out both', animationDelay: '0.0s' }} />
                  <IdlePinSvg style={{ animation: 'tvBounceIn 0.6s ease-out both', animationDelay: '0.08s' }} />
                  <IdlePinSvg style={{ animation: 'tvBounceIn 0.6s ease-out both', animationDelay: '0.16s' }} />
                </div>
                <div className="flex gap-6 -mt-2">
                  <IdlePinSvg style={{ animation: 'tvBounceIn 0.6s ease-out both', animationDelay: '0.24s' }} />
                  <IdlePinSvg style={{ animation: 'tvBounceIn 0.6s ease-out both', animationDelay: '0.32s' }} />
                </div>
              </div>
              <motion.h2 animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 1 }} className={`text-2xl md:text-4xl font-black tracking-wide text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.8)] uppercase bg-black/50 px-6 py-3 rounded-xl border-2 border-white/30`}>
                {ctaText}
              </motion.h2>
            </motion.div>
          )}

          {/* Вариант 2: Двойной тикер */}
          {variant === 2 && (
            <motion.div key="v2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full overflow-hidden flex flex-col gap-4">
              <div className="w-full overflow-hidden whitespace-nowrap border-y-4 border-white/20 bg-black/30 py-4 -rotate-2">
                <div className="inline-block animate-[tvMarquee_15s_linear_infinite]">
                  <span className={`text-4xl md:text-6xl font-black uppercase tracking-widest ${conf.textClass} px-12`}>
                    ⚡ {displayClub} ⚡ {ctaText} ⚡
                  </span>
                  <span className={`text-4xl md:text-6xl font-black uppercase tracking-widest ${conf.textClass} px-12`}>
                    ⚡ {displayClub} ⚡ {ctaText} ⚡
                  </span>
                </div>
              </div>
              <div className="w-full overflow-hidden whitespace-nowrap border-y-4 border-white/20 bg-black/30 py-4 rotate-2">
                <div className="inline-block animate-[tvMarquee_18s_linear_infinite_reverse]">
                  <span className={`text-3xl md:text-5xl font-black uppercase tracking-widest text-white/80 px-12`}>
                    🔥 {laneText} — {ctaText} 🔥
                  </span>
                  <span className={`text-3xl md:text-5xl font-black uppercase tracking-widest text-white/80 px-12`}>
                    🔥 {laneText} — {ctaText} 🔥
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Вариант 3: Пульс с центральным шаром (Реактор) */}
          {variant === 3 && (
            <motion.div key="v3" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.5 }} className="text-center px-6 flex flex-col items-center">
              <div className="relative mb-8">
                <div className="absolute inset-0 rounded-full animate-ping bg-white/30 scale-150 duration-1000" />
                <div className="absolute inset-0 rounded-full animate-ping bg-white/20 scale-200 duration-1000 delay-200" />
                <div className={`relative w-48 h-48 rounded-full flex items-center justify-center ${conf.ballClass} animate-[tvPulseGlow_1.5s_ease-in-out_infinite] z-10`}>
                  <span className="text-8xl">{conf.emoji}</span>
                </div>
              </div>
              <h1 className={`text-5xl md:text-7xl font-black uppercase ${conf.textClass} drop-shadow-[0_0_40px_rgba(255,255,255,0.9)] mb-4`}>
                {displayClub}
              </h1>
              <h2 className={`text-3xl md:text-5xl font-black text-white bg-black/60 px-8 py-3 rounded-full border-2 border-white/30 shadow-[0_0_30px_rgba(255,255,255,0.5)]`}>
                {ctaText}
              </h2>
            </motion.div>
          )}

          {/* Вариант 4: Дождь из эмодзи темы */}
          {variant === 4 && (
            <motion.div key="v4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative text-center w-full h-full flex flex-col items-center justify-center">
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                 {Array.from({length: 30}).map((_, i) => (
                    <div key={i} className="absolute text-5xl animate-[tvEmojiRain_3s_linear_infinite]" style={{
                      left: `${(i * 5) % 100}%`,
                      top: `-10%`,
                      animationDelay: `${(i % 5) * 0.4}s`,
                      animationDuration: `${2 + (i % 3)}s`
                    }}>
                      {conf.emoji}
                    </div>
                 ))}
              </div>
              <h1 className={`text-6xl md:text-8xl font-black uppercase ${conf.textClass} drop-shadow-[0_0_40px_rgba(0,0,0,1)] relative z-10 leading-none mb-4`}>
                {displayClub}
              </h1>
              <motion.p animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 1.2 }} className="text-3xl md:text-5xl font-black text-white mt-4 tracking-wider uppercase relative z-10 bg-red-600/80 px-8 py-4 rounded-xl shadow-[0_0_40px_rgba(220,38,38,0.8)] border-2 border-red-400">
                {ctaText}
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}'''

src = src[:start] + new_idle + src[end:]
log("[OK] IdleShow replaced with Epic + CTA version")
p.write_text(src)
PY

# ── 2. CSS for new animations ──────────────────────────────────────────────
if ! grep -q "EPIC_IDLE_CSS" "$CSS"; then
    log "Appending CSS for epic animations..."
    cat >> "$CSS" <<'CSS'

/* === EPIC_IDLE_CSS === */
@keyframes tvLaserSweep {
  0% { transform: translateY(-100%); opacity: 0; }
  10% { opacity: 1; }
  90% { opacity: 1; }
  100% { transform: translateY(100vh); opacity: 0; }
}
@keyframes tvMarquee {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}
@keyframes tvEmojiRain {
  0% { transform: translateY(0) rotate(0deg); opacity: 1; }
  100% { transform: translateY(110vh) rotate(360deg); opacity: 0; }
}
/* === /EPIC_IDLE_CSS === */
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
