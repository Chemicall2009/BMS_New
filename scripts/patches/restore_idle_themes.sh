#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"
[[ -f "$TV" ]] || fail "TvPanel.tsx not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/restore-idle-$TS"
mkdir -p "$BACKUP"; cp "$TV" "$BACKUP/TvPanel.tsx"
log "Backup → $BACKUP"

python3 <<'PY'
import re, pathlib
p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()

# ── 1. Missing themes ─────────────────────────────────────────────────────
missing = [t for t in ['leather','circuit','mechanism','paper','lego-classic','new-year']
           if f'"{t}":' not in src]
if missing:
    start = src.find('const THEMES')
    if start < 0:
        print("  [FAIL] const THEMES not found"); raise SystemExit(2)
    end = src.find('\n};', start)
    if end < 0:
        print("  [FAIL] THEMES close not found"); raise SystemExit(3)
    end += 3  # include '};'
    cfgs = {
        'leather':       '{ id: "leather", name: "Leather", bg: "#1a120b", headerBg: "rgba(41,28,18,0.82)", accent: "#c8944a", accentText: "#e6c27a" }',
        'circuit':       '{ id: "circuit", name: "Circuit", bg: "#020617", headerBg: "rgba(2,6,23,0.86)", accent: "#22d3ee", accentText: "#67e8f9" }',
        'mechanism':     '{ id: "mechanism", name: "Mechanism", bg: "#0b0f14", headerBg: "rgba(17,24,39,0.84)", accent: "#f59e0b", accentText: "#fbbf24" }',
        'paper':         '{ id: "paper", name: "Paper", bg: "#fafaf9", headerBg: "rgba(255,255,255,0.85)", accent: "#a8a29e", accentText: "#78716c" }',
        'lego-classic':  '{ id: "lego-classic", name: "Lego", bg: "#FFF8E7", headerBg: "#E3000B", accent: "#FFD500", accentText: "#0057A8" }',
        'new-year':      '{ id: "new-year", name: "New Year", bg: "#0a0e1a", headerBg: "rgba(10,14,26,0.95)", accent: "#7dd3fc", accentText: "#fbbf24" }',
    }
    body = ",\n".join(f'  "{t}": {cfgs[t]}' for t in missing)
    block = f"\n\nObject.assign(THEMES, {{\n{body}\n}});\n"
    src = src[:end] + block + src[end:]
    print(f"  [OK] THEMES: added {missing}")

# ── 2. IdlePinSvg (if missing) ────────────────────────────────────────────
if 'function IdlePinSvg' not in src:
    idle_pos = src.find('function IdleShow(')
    if idle_pos < 0:
        print("  [FAIL] IdleShow not found (needed as anchor)"); raise SystemExit(4)
    pin = '''function IdlePinSvg({ className, style }: { className?: string; style?: React.CSSProperties }) {
  const uid = React.useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 100 260" className={cn("w-10 h-32 drop-shadow-[0_0_15px_rgba(255,255,255,0.35)]", className)} style={style}>
      <defs>
        <linearGradient id={`pinBody-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9ca3af" /><stop offset="20%" stopColor="#f3f4f6" />
          <stop offset="50%" stopColor="#ffffff" /><stop offset="80%" stopColor="#e5e7eb" />
          <stop offset="100%" stopColor="#6b7280" />
        </linearGradient>
        <linearGradient id={`pinStripe-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7f1d1d" /><stop offset="40%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#991b1b" />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="256" rx="20" ry="4" fill="rgba(0,0,0,0.6)" />
      <path d="M 50 10 C 63 10, 66 25, 64 40 C 62 55, 58 65, 58 78 L 58 100 C 58 120, 85 140, 85 190 C 85 230, 65 250, 55 255 L 45 255 C 35 250, 15 230, 15 190 C 15 140, 42 120, 42 100 L 42 78 C 42 65, 38 55, 36 40 C 34 25, 37 10, 50 10 Z" fill={`url(#pinBody-${uid})`} stroke="#4b5563" strokeWidth="1" strokeLinejoin="round" />
      <path d="M 42 82 C 47 84, 53 84, 58 82 L 58 88 C 53 90, 47 90, 42 88 Z" fill={`url(#pinStripe-${uid})`} />
      <path d="M 42 92 C 47 94, 53 94, 58 92 L 58 98 C 53 100, 47 100, 42 98 Z" fill={`url(#pinStripe-${uid})`} />
      <ellipse cx="35" cy="180" rx="4" ry="30" fill="white" opacity="0.5" transform="rotate(-5 35 180)" />
      <ellipse cx="42" cy="22" rx="3" ry="8" fill="white" opacity="0.8" transform="rotate(-10 42 22)" />
      <path d="M 44 83 L 47 83 L 47 87 L 44 87 Z" fill="white" opacity="0.6" />
      <path d="M 44 93 L 47 93 L 47 97 L 44 97 Z" fill="white" opacity="0.6" />
    </svg>
  );
}

'''
    src = src[:idle_pos] + pin + src[idle_pos:]
    print("  [OK] IdlePinSvg inserted")

# ── 3. Replace IdleShow (brace-match, safe) ───────────────────────────────
if 'const IDLE_CONFIGS' in src:
    print("  [skip] IDLE_CONFIGS already present")
else:
    start = src.find('function IdleShow(')
    if start < 0:
        print("  [FAIL] IdleShow not found"); raise SystemExit(5)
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

    new_idle = r'''const IDLE_CONFIGS: Record<string, { bgClass: string; textClass: string; ballClass: string; emoji: string; deco: React.ReactNode; phase2?: string; }> = {
  "modern-dark": { bgClass: "bg-slate-950", textClass: "text-cyan-300", ballClass: "bg-blue-600/30 border-2 border-blue-400", emoji: "🎳", deco: <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/30 via-slate-950 to-black" /> },
  "classic-wood": { bgClass: "bg-[#2a1b0a]", textClass: "text-amber-200 font-serif", ballClass: "bg-amber-700/30 border-2 border-amber-500", emoji: "🎳", deco: <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent,transparent_40px,rgba(0,0,0,0.3)_40px,rgba(0,0,0,0.3)_42px)]" /> },
  "neon-night": { bgClass: "bg-black", textClass: "text-fuchsia-400", ballClass: "bg-fuchsia-600/30 border-2 border-fuchsia-500", emoji: "⚡", deco: <div className="absolute inset-0 opacity-50 bg-[linear-gradient(rgba(255,0,150,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(255,0,150,0.2)_1px,transparent_1px)] bg-[size:40px_40px] origin-bottom" /> },
  "cyber-neon": { bgClass: "bg-[#050818]", textClass: "text-cyan-300 font-mono", ballClass: "bg-cyan-600/30 border-2 border-cyan-400", emoji: "⚡", deco: <div className="absolute inset-0 bg-[linear-gradient(rgba(34,211,238,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.1)_1px,transparent_1px)] bg-[size:30px_30px]" /> },
  "cosmic": { bgClass: "bg-[#020617]", textClass: "text-indigo-300", ballClass: "bg-indigo-600/30 border-2 border-indigo-400", emoji: "🚀", deco: (<><div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900/40 via-transparent to-transparent" />{Array.from({ length: 40 }).map((_, i) => (<div key={i} className="absolute w-1 h-1 bg-white rounded-full animate-pulse" style={{ left: `${(i * 17) % 100}%`, top: `${(i * 23) % 100}%`, animationDelay: `${(i % 5) * 0.3}s` }} />))}</>) },
  "ocean": { bgClass: "bg-[#083344]", textClass: "text-cyan-200", ballClass: "bg-cyan-600/30 border-2 border-cyan-400", emoji: "🌊", deco: <div className="absolute bottom-0 w-full h-1/2 bg-gradient-to-t from-cyan-600/30 to-transparent" /> },
  "kids-pop": { bgClass: "bg-gradient-to-br from-pink-300 to-yellow-200", textClass: "text-pink-700 font-black", ballClass: "bg-white/50 border-2 border-pink-400", emoji: "🌈", deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/20 to-transparent" />, phase2: "ПОГНАЛИ КАТАТЬ!" },
  "kids-cartoon": { bgClass: "bg-gradient-to-b from-sky-300 to-yellow-200", textClass: "text-orange-700 font-black", ballClass: "bg-white/50 border-2 border-orange-400", emoji: "🦄", deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/30 to-transparent" />, phase2: "ПОГНАЛИ КАТАТЬ!" },
  "minecraft": { bgClass: "bg-[#27272A]", textClass: "text-[#AEEA00] font-mono uppercase tracking-widest", ballClass: "bg-[#558B2F]/50 border-4 border-black shadow-[4px_4px_0_#000]", emoji: "⛏️", deco: <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:20px_20px]" />, phase2: "ИДЕМ БИТЬ РЕКОРДЫ!" },
  "russia": { bgClass: "bg-white", textClass: "text-[#0039A6] font-sans", ballClass: "bg-white/80 border-2 border-[#D52B1E]", emoji: "❄️", deco: (<><div className="absolute top-[33%] w-full h-[33%] bg-[#0039A6] opacity-10" /><div className="absolute bottom-0 w-full h-[33%] bg-[#D52B1E] opacity-10" /></>) },
  "matrix-green": { bgClass: "bg-black", textClass: "text-green-500 font-mono", ballClass: "bg-green-900/50 border-2 border-green-500", emoji: "💊", deco: <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(0,255,0,0.1)_2px,rgba(0,255,0,0.1)_4px)]" /> },
  "pro-league": { bgClass: "bg-slate-100", textClass: "text-slate-800 font-sans", ballClass: "bg-white border-2 border-slate-300 shadow-md", emoji: "🏆", deco: <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white to-slate-200" /> },
  "minimal-light": { bgClass: "bg-slate-50", textClass: "text-slate-900 font-sans", ballClass: "bg-white border border-slate-200 shadow-sm", emoji: "⚪", deco: <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white to-slate-100" /> },
  "retro-8bit": { bgClass: "bg-black", textClass: "text-green-400 font-mono tracking-widest", ballClass: "bg-transparent border-4 border-green-400", emoji: "👾", deco: <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(255,255,255,0.1)_2px,rgba(255,255,255,0.1)_4px)] pointer-events-none" />, phase2: "PRESS START!" },
  "royal-gold": { bgClass: "bg-[#0b0805]", textClass: "text-amber-300 font-serif tracking-widest", ballClass: "bg-amber-900/30 border-2 border-amber-500 shadow-[0_0_30px_rgba(251,191,36,0.4)]", emoji: "👑", deco: <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-900/20 via-[#0b0805] to-black" />, phase2: "ДОБРО ПОЖАЛОВАТЬ В КОРОЛЕВСТВО!" },
  "handoff": { bgClass: "bg-[#0C7C3F]", textClass: "text-yellow-300 font-sans", ballClass: "bg-green-800/50 border-2 border-yellow-400", emoji: "⚽", deco: <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px]" />, phase2: "ЗАБИВАЙ ГОЛЫ!" },
  "labubu": { bgClass: "bg-gradient-to-br from-[#FFE4E6] to-[#FBCFE8]", textClass: "text-pink-700 font-serif", ballClass: "bg-white/50 border-2 border-pink-400", emoji: "🧸", deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/30 to-transparent" />, phase2: "ПОГНАЛИ КАТАТЬ!" },
  "popit": { bgClass: "bg-gradient-to-br from-[#A78BFA] to-[#38BDF8]", textClass: "text-purple-900 font-black", ballClass: "bg-white/60 border-2 border-purple-400", emoji: "🫧", deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/20 to-transparent" />, phase2: "ПОГНАЛИ КАТАТЬ!" },
  "leather": { bgClass: "bg-[#1a120b]", textClass: "text-[#e6c27a] font-serif", ballClass: "bg-[#2a1b0a] border-2 border-[#c8944a]", emoji: "🥃", deco: <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(0,0,0,0.2)_10px,rgba(0,0,0,0.2)_12px)]" />, phase2: "ВАШ ВЫХОД, СЭР!" },
  "circuit": { bgClass: "bg-[#020617]", textClass: "text-[#22d3ee] font-mono", ballClass: "bg-cyan-900/30 border border-cyan-500", emoji: "⚡", deco: <div className="absolute inset-0 bg-[linear-gradient(rgba(34,211,238,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.1)_1px,transparent_1px)] bg-[size:20px_20px]" /> },
  "mechanism": { bgClass: "bg-[#0b0f14]", textClass: "text-[#fbbf24] font-mono", ballClass: "bg-amber-900/30 border-2 border-amber-500", emoji: "⚙️", deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(245,158,11,0.1)_0%,transparent_70%)]" />, phase2: "ЗАПУСКАЕМ МЕХАНИЗМ!" }
};

function IdleShow({ laneId, clubName, tone = "standard", activeThemeId = "modern-dark" }: { laneId?: number; clubName?: string; tone?: string; activeThemeId?: string }) {
  const [phase, setPhase] = useState(0);
  const [fxKey, setFxKey] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => { setPhase(p => (p + 1) % 4); setFxKey(k => k + 1); }, 4000);
    return () => clearInterval(timer);
  }, []);
  const isAdult = tone === "adult";
  const conf = IDLE_CONFIGS[activeThemeId] || IDLE_CONFIGS["modern-dark"];
  const phase2Text = isAdult ? "ХУЯРЬ НА ВСЕ СТО!" : (conf.phase2 || "ЗАБИВАЙ НА ВСЕ СТО!");
  const phase3Text = `ДОРОЖКА ${laneId || "?"} СВОБОДНА`;
  return (
    <div className={`relative w-full h-full flex flex-col items-center justify-center overflow-hidden ${conf.bgClass}`}>
      <div className="absolute inset-0 pointer-events-none z-0">{conf.deco}</div>
      <div key={fxKey} className="absolute inset-0 pointer-events-none overflow-hidden z-20">
        <div className="tv-idle-flash" /><div className="tv-idle-ring" /><div className="tv-idle-ring tv-idle-ring--delayed" />
      </div>
      <AnimatePresence mode="wait">
        {phase === 0 && (
          <motion.div key="p0" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.2 }} className="text-center z-30 px-6">
            <h1 className={`text-6xl md:text-7xl font-black tracking-widest ${conf.textClass} drop-shadow-[0_0_30px_rgba(255,255,255,0.8)] uppercase text-center leading-tight`}>
              {clubName || "БОУЛИНГ ЦЕНТР"}
            </h1>
            <p className="text-slate-400 mt-6 text-2xl tracking-wider uppercase opacity-80">Добро пожаловать</p>
          </motion.div>
        )}
        {phase === 1 && (
          <motion.div key="p1" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} className="flex flex-col items-center z-30">
            <div className="flex flex-col items-center gap-1 mb-8 drop-shadow-[0_0_25px_rgba(255,255,255,0.5)]">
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
            <h2 className={`text-3xl md:text-4xl font-bold tracking-wide ${conf.textClass}`}>10 КЕГЕЛЬ · ОДИН ШАНС</h2>
          </motion.div>
        )}
        {phase === 2 && (
          <motion.div key="p2" initial={{ opacity: 0, scale: 0.5, rotate: -5 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 1.3, rotate: 5 }} className="text-center z-30 px-6">
            <h2 className={`text-5xl md:text-6xl font-extrabold ${conf.textClass} drop-shadow-[0_0_40px_rgba(255,255,255,0.7)] leading-tight`}>
              {phase2Text}
            </h2>
          </motion.div>
        )}
        {phase === 3 && (
          <motion.div key="p3" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.5 }} className="flex flex-col items-center z-30">
            <div className={`w-32 h-32 rounded-full flex items-center justify-center ${conf.ballClass}`}>
              <span className="text-6xl">{conf.emoji}</span>
            </div>
            <span className={`text-3xl md:text-4xl font-mono mt-8 ${conf.textClass} drop-shadow-[0_0_15px_rgba(255,255,255,0.5)] text-center`}>{phase3Text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}'''
    src = src[:start] + new_idle + src[end:]
    print("  [OK] IdleShow replaced with themed version")

# ── 4. Update IdleShow caller to pass activeThemeId ───────────────────────
m = re.search(r'<IdleShow\s+[^/>]*/>', src)
if m:
    old = m.group(0)
    if 'activeThemeId={activeThemeId}' not in old:
        new = '<IdleShow laneId={lane?.id} clubName={settings.clubName} tone={(lane as any)?.tone || "standard"} activeThemeId={activeThemeId} />'
        src = src[:m.start()] + new + src[m.end():]
        print("  [OK] IdleShow caller updated")

p.write_text(src)
PY

echo ""
echo "═══════════ BUILD ═══════════"
if npx vite build 2>&1 | tail -8; then
    echo "  [OK] build success"
else
    echo "  [FAIL] — reverting"
    cp "$BACKUP/TvPanel.tsx" "$TV"
    exit 1
fi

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
for t in leather circuit mechanism paper lego-classic new-year; do
    echo -n "  theme $t:  "; grep -c "\"$t\":" "$TV" 2>/dev/null || echo 0
done
echo -n "  IDLE_CONFIGS:    "; grep -c 'const IDLE_CONFIGS' "$TV" 2>/dev/null || echo 0
echo -n "  IdlePinSvg:      "; grep -c 'function IdlePinSvg' "$TV" 2>/dev/null || echo 0
echo -n "  activeThemeId:   "; grep -c 'activeThemeId={activeThemeId}' "$TV" 2>/dev/null || echo 0

log "DONE. Сбрось SW на TV: Unregister → Clear site data → Ctrl+Shift+R"
