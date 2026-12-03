import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IDLE_THEMES, IDLE_CTAS, LogoInline } from "./IdleAnimation";

// ═══════════════════════════════════════════════════════════════
// THEME ACCENTS — свой цвет свечения/градиента для каждой темы
// ═══════════════════════════════════════════════════════════════
type ThemeAccent = {
  rgb: string;        // "56,189,248" — для rgba()
  secondary: string;  // "59,130,246"
  accent: string;     // "#38bdf8"
  gradient: string;   // tailwind-классы для bg-clip-text
};

const THEME_ACCENTS: Record<string, ThemeAccent> = {
  "modern-dark":      { rgb: "56,189,248",   secondary: "59,130,246",    accent: "#38bdf8", gradient: "from-sky-300 via-cyan-300 to-blue-500" },
  "classic-wood":     { rgb: "251,191,36",   secondary: "217,119,6",     accent: "#fbbf24", gradient: "from-amber-300 via-yellow-400 to-orange-500" },
  "neon-night":       { rgb: "232,121,249",  secondary: "217,70,239",    accent: "#e879f9", gradient: "from-fuchsia-300 via-pink-400 to-purple-500" },
  "cyber-neon":       { rgb: "34,211,238",   secondary: "6,182,212",     accent: "#22d3ee", gradient: "from-cyan-300 via-teal-400 to-emerald-500" },
  "cosmic":           { rgb: "129,140,248",  secondary: "99,102,241",    accent: "#818cf8", gradient: "from-indigo-300 via-violet-400 to-purple-500" },
  "ocean":            { rgb: "34,211,238",   secondary: "14,165,233",    accent: "#22d3ee", gradient: "from-cyan-200 via-blue-400 to-indigo-600" },
  "kids-pop":         { rgb: "244,114,182",  secondary: "251,191,36",    accent: "#f472b6", gradient: "from-pink-400 via-yellow-300 to-purple-400" },
  "kids-cartoon":     { rgb: "251,146,60",   secondary: "251,191,36",    accent: "#fb923c", gradient: "from-orange-400 via-yellow-400 to-red-400" },
  "cartoon-modern":   { rgb: "255,61,127",   secondary: "255,107,157",   accent: "#FF3D7F", gradient: "from-pink-500 via-rose-400 to-fuchsia-500" },
  "minecraft":        { rgb: "174,234,0",    secondary: "124,179,66",    accent: "#aeea00", gradient: "from-lime-300 via-green-400 to-emerald-500" },
  "russia":           { rgb: "59,130,246",   secondary: "239,68,68",     accent: "#3b82f6", gradient: "from-blue-400 via-slate-100 to-red-500" },
  "matrix-green":     { rgb: "34,197,94",    secondary: "74,222,128",    accent: "#4ade80", gradient: "from-green-300 via-emerald-400 to-green-600" },
  "pro-league":       { rgb: "148,163,184",  secondary: "71,85,105",     accent: "#94a3b8", gradient: "from-slate-200 via-slate-400 to-slate-600" },
  "minimal-light":    { rgb: "15,23,42",     secondary: "100,116,139",   accent: "#0f172a", gradient: "from-slate-700 via-slate-500 to-slate-300" },
  "retro-8bit":       { rgb: "74,222,128",   secondary: "34,197,94",     accent: "#4ade80", gradient: "from-green-300 via-green-500 to-emerald-600" },
  "royal-gold":       { rgb: "251,191,36",   secondary: "234,179,8",     accent: "#fbbf24", gradient: "from-amber-200 via-yellow-400 to-amber-600" },
  "handoff":          { rgb: "250,204,21",   secondary: "34,197,94",     accent: "#facc15", gradient: "from-yellow-300 via-green-400 to-emerald-500" },
  "lego-classic":     { rgb: "255,213,0",    secondary: "0,87,168",      accent: "#FFD500", gradient: "from-yellow-300 via-blue-400 to-red-500" },
  "new-year":         { rgb: "125,211,252",  secondary: "251,191,36",    accent: "#7dd3fc", gradient: "from-sky-300 via-amber-300 to-emerald-400" },
  "labubu":           { rgb: "110,231,183",  secondary: "52,211,153",    accent: "#6ee7b7", gradient: "from-emerald-300 via-teal-400 to-cyan-500" },
  "popit":            { rgb: "250,204,21",   secondary: "244,63,94",     accent: "#facc15", gradient: "from-yellow-300 via-pink-400 to-cyan-400" },
  "leather":          { rgb: "230,194,122",  secondary: "200,148,74",    accent: "#e6c27a", gradient: "from-amber-200 via-amber-400 to-yellow-600" },
  "paper":            { rgb: "168,162,158",  secondary: "120,113,108",   accent: "#a8a29e", gradient: "from-stone-300 via-stone-400 to-stone-600" },
  "circuit":          { rgb: "34,211,238",   secondary: "6,182,212",     accent: "#22d3ee", gradient: "from-cyan-300 via-sky-400 to-blue-600" },
  "mechanism":        { rgb: "251,191,36",   secondary: "245,158,11",    accent: "#fbbf24", gradient: "from-amber-300 via-orange-400 to-amber-600" },
  "fixies":           { rgb: "251,146,60",   secondary: "234,88,12",     accent: "#fb923c", gradient: "from-orange-300 via-orange-400 to-red-500" },
  "military":         { rgb: "163,230,53",   secondary: "101,163,13",    accent: "#a3e635", gradient: "from-lime-300 via-lime-400 to-green-600" },
  "kolobok":          { rgb: "217,119,6",    secondary: "180,83,9",      accent: "#d97706", gradient: "from-amber-300 via-orange-400 to-yellow-500" },
  "avatar":           { rgb: "103,232,249",  secondary: "6,182,212",     accent: "#67e8f9", gradient: "from-cyan-200 via-sky-400 to-teal-500" },
  "football":         { rgb: "74,222,128",   secondary: "34,197,94",     accent: "#4ade80", gradient: "from-green-300 via-emerald-400 to-lime-500" },
  "kuban":            { rgb: "253,224,71",   secondary: "245,158,11",    accent: "#fde047", gradient: "from-yellow-200 via-amber-400 to-orange-500" },
  "gta6":             { rgb: "0,240,255",    secondary: "255,42,133",    accent: "#00f0ff", gradient: "from-cyan-300 via-pink-400 to-purple-500" },
  "kill-bill":        { rgb: "250,204,21",   secondary: "220,38,38",     accent: "#facc15", gradient: "from-yellow-300 via-red-500 to-yellow-400" },
  "jdm":              { rgb: "248,113,113",  secondary: "239,68,68",     accent: "#f87171", gradient: "from-red-400 via-rose-500 to-orange-500" },
  "japan":            { rgb: "251,207,232",  secondary: "244,114,182",   accent: "#fbcfe8", gradient: "from-pink-200 via-rose-300 to-fuchsia-400" },
  "wot":              { rgb: "251,146,60",   secondary: "234,88,12",     accent: "#fb923c", gradient: "from-orange-300 via-amber-500 to-red-600" },
  "prince-of-persia": { rgb: "252,211,77",   secondary: "45,212,191",    accent: "#fcd34d", gradient: "from-amber-300 via-teal-400 to-cyan-500" },
  "mario":            { rgb: "250,204,21",   secondary: "220,38,38",     accent: "#facc15", gradient: "from-yellow-300 via-red-500 to-blue-500" },
  "mortal-kombat":    { rgb: "245,158,11",   secondary: "220,38,38",     accent: "#f59e0b", gradient: "from-amber-400 via-red-500 to-orange-600" },
  "zohan":            { rgb: "236,72,153",   secondary: "6,182,212",     accent: "#fde047", gradient: "from-cyan-400 via-pink-500 to-yellow-300" },
  "pacman":           { rgb: "250,204,21",   secondary: "37,99,235",     accent: "#facc15", gradient: "from-yellow-300 via-blue-400 to-amber-500" },
};

const getAccent = (id: string): ThemeAccent => THEME_ACCENTS[id] || THEME_ACCENTS["modern-dark"];

// ═══════════════════════════════════════════════════════════════
// VISUAL HELPERS — mesh, orbs, grid, gradient text, glass
// ═══════════════════════════════════════════════════════════════
function MeshGradient({ accent, animate }: { accent: ThemeAccent; animate: boolean }) {
  return (
    <>
      <div
        className="absolute inset-0 pointer-events-none opacity-60"
        style={{
          background: `radial-gradient(ellipse 60% 50% at 20% 20%, rgba(${accent.rgb},0.35), transparent 60%), radial-gradient(ellipse 50% 60% at 80% 30%, rgba(${accent.secondary},0.3), transparent 60%), radial-gradient(ellipse 70% 40% at 50% 90%, rgba(${accent.rgb},0.25), transparent 60%)`,
        }}
      />
      {animate && (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 60, ease: "linear" }}
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            background: `conic-gradient(from 0deg, transparent, rgba(${accent.rgb},0.15), transparent, rgba(${accent.secondary},0.15), transparent)`,
          }}
        />
      )}
    </>
  );
}

function GridPattern({ accent, animate }: { accent: ThemeAccent; animate: boolean }) {
  return (
    <motion.div
      animate={animate ? { backgroundPosition: ["0px 0px", "40px 40px"] } : undefined}
      transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
      className="absolute inset-0 pointer-events-none opacity-25"
      style={{
        backgroundImage: `linear-gradient(rgba(${accent.rgb},0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(${accent.rgb},0.15) 1px, transparent 1px)`,
        backgroundSize: "40px 40px",
      }}
    />
  );
}

function GlowOrbs({ accent, count, animate }: { accent: ThemeAccent; count: number; animate: boolean }) {
  const orbs = React.useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        size: 40 + Math.random() * 160,
        x: Math.random() * 100,
        y: Math.random() * 100,
        dur: 8 + Math.random() * 12,
        delay: Math.random() * 4,
        isSecondary: i % 3 === 0,
      })),
    [count]
  );
  return (
    <>
      {orbs.map((o, i) => (
        <motion.div
          key={i}
          animate={
            animate
              ? { y: [0, -30, 0], x: [0, 15, 0], opacity: [0.3, 0.6, 0.3] }
              : undefined
          }
          transition={{ repeat: Infinity, duration: o.dur, delay: o.delay, ease: "easeInOut" }}
          className="absolute pointer-events-none rounded-full blur-3xl"
          style={{
            left: `${o.x}%`,
            top: `${o.y}%`,
            width: o.size,
            height: o.size,
            background: `rgba(${o.isSecondary ? accent.secondary : accent.rgb},0.55)`,
          }}
        />
      ))}
    </>
  );
}

function GradientText({ children, accent, className }: { children: React.ReactNode; accent: ThemeAccent; className?: string }) {
  return (
    <span className={`bg-gradient-to-r ${accent.gradient} bg-clip-text text-transparent ${className || ""}`}>
      {children}
    </span>
  );
}

function GlassCard({ children, accent, className }: { children: React.ReactNode; accent: ThemeAccent; className?: string }) {
  return (
    <div
      className={`relative backdrop-blur-2xl bg-white/[0.04] border border-white/15 rounded-3xl shadow-2xl overflow-hidden ${className || ""}`}
      style={{ boxShadow: `0 25px 60px -15px rgba(${accent.rgb},0.25), inset 0 1px 0 0 rgba(255,255,255,0.1)` }}
    >
      <div
        className="absolute inset-x-0 top-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, rgba(${accent.rgb},0.8), transparent)` }}
      />
      {children}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// REALISTIC_PIN — боулинг-кегля с реальным силуэтом (шейка + 2 полоски)
// ═══════════════════════════════════════════════════════════════
function RealisticPin({
  uid, accent, isFalling, fallDir, fallLift,
}: { uid: string; accent: ThemeAccent; isFalling: boolean; fallDir: number; fallLift: number }) {
  // У каждой кегли собственный ритм и траектория — анимация не выглядит синхронной.
  const seed = Array.from(uid).reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const duration = 3.8 + (seed % 17) / 10;
  const delay = (seed % 13) / 10;
  const rotation = fallDir * (0.7 + (seed % 8) / 10);
  const bodyPath = "M30 5 C21 5 17 12 17 21 C16 31 18 40 22 49 C24 54 25 58 24 63 C20 70 16 79 13 92 C9 111 9 137 11 158 C12 174 16 185 22 190 C26 194 34 194 38 190 C44 185 48 174 49 158 C51 137 51 111 47 92 C44 79 40 70 36 63 C35 58 36 54 38 49 C42 40 44 31 43 21 C43 12 39 5 30 5 Z";
  return (
    <svg viewBox="0 0 60 200" className="w-8 h-24 md:w-10 md:h-28 overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`pinBody-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#b8c2ce" />
          <stop offset="18%" stopColor="#f8fafc" />
          <stop offset="48%" stopColor="#ffffff" />
          <stop offset="75%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#a8b3c1" />
        </linearGradient>
        <linearGradient id={`pinShine-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(255,255,255,0)" />
          <stop offset="45%" stopColor="rgba(255,255,255,0.95)" />
          <stop offset="75%" stopColor="rgba(255,255,255,0.35)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
        <radialGradient id={`pinShadow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(0,0,0,0.5)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
        <clipPath id={`pinClip-${uid}`}><path d={bodyPath} /></clipPath>
        <filter id={`pinGlow-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <ellipse cx="30" cy="196" rx="22" ry="4" fill={`url(#pinShadow-${uid})`} />
      <motion.g
        animate={isFalling ? {
          rotate: [0, 0, rotation * 55, rotation * 72],
          x: [0, 0, fallDir * 8, fallDir * 18],
          y: [0, 0, fallLift * 0.4, fallLift],
          opacity: [1, 1, 0.9, 0.75],
        } : undefined}
        transition={{ repeat: Infinity, duration, delay, times: [0, 0.48, 0.72, 1], ease: "easeOut" }}
        style={{ transformOrigin: "30px 190px", filter: `drop-shadow(0 5px 8px rgba(0,0,0,0.35)) drop-shadow(0 0 10px rgba(${accent.rgb},0.22))` }}
      >
        <path d={bodyPath} fill={`url(#pinBody-${uid})`} stroke="#64748b" strokeWidth="1.1" />
        {/* Две красные полосы, обрезанные по реальному контуру кегли */}
        <g clipPath={`url(#pinClip-${uid})`}>
          <path d="M12 48 Q30 54 48 48 L48 57 Q30 63 12 57 Z" fill="#c91d2e" />
          <path d="M12 61 Q30 67 48 61 L48 70 Q30 76 12 70 Z" fill="#c91d2e" />
          <path d="M18 15 Q15 35 20 48" stroke={`url(#pinShine-${uid})`} strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.9" />
          <path d="M34 10 Q39 26 35 42" stroke="rgba(255,255,255,0.35)" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </g>
        <path d={bodyPath} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="0.8" />
        {isFalling && (
          <motion.circle
            cx="30" cy="145" r="8" fill={`rgba(${accent.rgb},0.4)`}
            animate={{ r: [5, 15, 5], opacity: [0, 0.5, 0] }}
            transition={{ repeat: Infinity, duration, delay: delay + 0.15, times: [0.5, 0.72, 1] }}
            filter={`url(#pinGlow-${uid})`}
          />
        )}
      </motion.g>
    </svg>
  );
}

function PinTriangle3D({ animateStrike, accent }: { animateStrike: boolean; accent: ThemeAccent }) {
  const rows: number[][] = [[0], [1, 2], [3, 4, 5], [6, 7, 8, 9]];
  return (
    <div className="flex flex-col items-center gap-0.5 md:gap-1 select-none relative">
      <div
        className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-[140%] h-6 rounded-[50%] pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at center, rgba(${accent.rgb},0.35), transparent 70%)`,
          filter: "blur(6px)",
        }}
      />
      {rows.map((row, rIdx) => (
        <div key={rIdx} className="flex items-center justify-center gap-3 md:gap-4">
          {row.map((pinIdx) => {
            const dir = (pinIdx % 2 === 0 ? -1 : 1) * (18 + (pinIdx % 4) * 10);
            const lift = -18 - (pinIdx % 3) * 10;
            return (
              <RealisticPin
                key={pinIdx}
                uid={`r${rIdx}p${pinIdx}`}
                accent={accent}
                isFalling={animateStrike}
                fallDir={dir}
                fallLift={lift}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// BOWLER_BALL — катящийся шар со вращением и блик
// ═══════════════════════════════════════════════════════════════
function BowlerBall({ accent, isRolling }: { accent: ThemeAccent; isRolling: boolean }) {
  const safeId = accent.accent.replace("#", "");
  return (
    <motion.div
      animate={
        isRolling
          ? {
              y: [60, -50, 60],
              scale: [1.4, 0.5, 1.4],
              rotate: [0, 720, 1440],
            }
          : undefined
      }
      transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
      className="relative select-none"
    >
      <svg viewBox="0 0 100 100" className="w-14 h-14 md:w-20 md:h-20">
        <defs>
          <radialGradient id={`ballGrad-${safeId}`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="45%" stopColor="#0369a1" />
            <stop offset="100%" stopColor="#082f49" />
          </radialGradient>
          <radialGradient id={`ballShine-${safeId}`} cx="35%" cy="30%" r="40%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.9)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
        </defs>
        <ellipse cx="50" cy="97" rx="35" ry="4" fill="rgba(0,0,0,0.5)" />
        <circle cx="50" cy="50" r="44" fill={`url(#ballGrad-${safeId})`} />
        <ellipse cx="36" cy="32" rx="14" ry="10" fill={`url(#ballShine-${safeId})`} />
        <circle cx="44" cy="44" r="3.2" fill="#020617" opacity="0.9" />
        <circle cx="54" cy="44" r="3.2" fill="#020617" opacity="0.9" />
        <circle cx="49" cy="54" r="3.2" fill="#020617" opacity="0.9" />
      </svg>
    </motion.div>
  );
}

export function StandbyShow({
  laneId, clubName, clubLogo, tone = "standard", activeThemeId = "modern-dark", quality = 3,
  standbyMode = "all", slideSec = 9, burnInProtection = true,
}: {
  laneId?: number; clubName?: string; clubLogo?: any; tone?: string; activeThemeId?: string; quality?: number;
  standbyMode?: string; slideSec?: number; burnInProtection?: boolean;
}) {
  const SCENE_COUNT = 13;
  const [scene, setScene] = useState(() => (Number(laneId || 1) - 1 + 10) % SCENE_COUNT);
  const [ctaIndex, setCtaIndex] = useState(0);
  const [clock, setClock] = useState(() => new Date());
  const [burnOffset, setBurnOffset] = useState({ x: 0, y: 0 });

  const allowedScenes = React.useMemo(() => {
    // Режимы раньше возвращали undefined, из-за чего .includes() мог падать.
    // Теперь каждому режиму назначен понятный набор сцен.
    if (standbyMode === "eco") return [0, 9];
    if (standbyMode === "rules") return [10, 11, 12];
    if (standbyMode === "promo") return [1, 3, 5, 7, 8];
    return Array.from({ length: SCENE_COUNT }, (_, i) => i);
  }, [standbyMode]);

  useEffect(() => {
    if (!allowedScenes.includes(scene)) {
      setScene(allowedScenes[0] ?? 0);
    }
  }, [allowedScenes, scene]);

  useEffect(() => {
    const stepMs = Math.max(4000, (Number(slideSec) || 9) * 1000);
    const slideTimer = setInterval(() => {
      setScene((prev) => {
        if (!allowedScenes.length) return 0;
        const idx = allowedScenes.indexOf(prev);
        return allowedScenes[(idx < 0 ? 0 : idx + 1) % allowedScenes.length];
      });
      setCtaIndex((c) => (c + 1) % 5);
    }, stepMs);
    const clockTimer = setInterval(() => {
      setClock(new Date());
      if (burnInProtection) {
        setBurnOffset({
          x: Math.round((Math.random() - 0.5) * 28),
          y: Math.round((Math.random() - 0.5) * 18),
        });
      } else {
        setBurnOffset({ x: 0, y: 0 });
      }
    }, 20000);
    return () => {
      clearInterval(slideTimer);
      clearInterval(clockTimer);
    };
  }, [allowedScenes, slideSec, burnInProtection]);

  const safeTone = tone === "adult" ? "adult" : tone === "kids" ? "kids" : "standard";
  const ctaList = IDLE_CTAS[safeTone] || IDLE_CTAS.standard;
  const ctaText = ctaList[ctaIndex % ctaList.length];
  const conf = IDLE_THEMES[activeThemeId] || IDLE_THEMES["modern-dark"];
  const accent = getAccent(activeThemeId);
  const displayClub = clubName || "БОУЛИНГ ЦЕНТР";
  const laneText = `ДОРОЖКА ${laneId || "?"} СВОБОДНА`;
  const subSlogan = conf.phase2 || "ТВОЙ СТРАЙК ЖДЁТ ТЕБЯ!";
  const timeStr = clock.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });

  const isAnim = quality >= 2;
  const isHighQ = quality >= 4;
  const isEcoScene = scene === 0 || scene === 6 || scene === 9;

  return (
    <div className={`relative w-full h-full overflow-hidden select-none transition-colors duration-700 ${isEcoScene ? "bg-[#03050a]" : conf.bgClass}`}>
      {!isEcoScene && conf.deco}

      {/* Фон-эффекты: mesh + grid + orbs */}
      {!isEcoScene && <MeshGradient accent={accent} animate={isAnim} />}
      {!isEcoScene && <GridPattern accent={accent} animate={isAnim} />}
      {!isEcoScene && <GlowOrbs accent={accent} count={isHighQ ? 6 : 3} animate={isAnim} />}

      {/* Анти-выгорающий сдвиг */}
      <div
        className="relative z-20 w-full h-full flex flex-col items-center justify-center transition-transform duration-1000 ease-out"
        style={{ transform: `translate3d(${burnOffset.x}px, ${burnOffset.y}px, 0)` }}
      >
        <AnimatePresence mode="wait">
          {/* СЦЕНА 1 · ЭКО-ЧАСЫ */}
          {scene === 0 && (
            <motion.div key="s0" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.03 }} className="flex flex-col items-center text-center px-6">
              <div
                className="inline-flex items-center gap-2.5 px-5 py-1.5 rounded-full text-xs md:text-sm font-black uppercase tracking-[0.3em] mb-6 border"
                style={{ background: `rgba(${accent.rgb},0.1)`, borderColor: `rgba(${accent.rgb},0.4)`, color: accent.accent }}
              >
                <span className="size-2.5 rounded-full animate-ping" style={{ background: accent.accent }} />
                <span>ЭНЕРГОСБЕРЕГАЮЩИЙ РЕЖИМ · {laneText}</span>
              </div>
              <div
                className="text-7xl md:text-[11rem] font-black font-mono tabular-nums tracking-tight leading-none"
                style={{ color: "rgba(255,255,255,0.92)", textShadow: `0 0 60px rgba(${accent.rgb},0.45)` }}
              >
                {timeStr}
              </div>
              <div className="mt-6 flex items-center gap-3 text-2xl md:text-4xl font-black uppercase tracking-wider text-slate-200">
                <span>{conf.emoji}</span>
                <GradientText accent={accent}>{displayClub}</GradientText>
              </div>
              <p className="mt-3 text-sm md:text-lg font-bold uppercase tracking-[0.25em] text-slate-500">{ctaText}</p>
            </motion.div>
          )}

          {/* СЦЕНА 2 · ВЕЧЕРНИЙ ПОСТЕР */}
          {scene === 1 && (
            <motion.div key="s1" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="w-full max-w-5xl mx-auto px-6">
              <GlassCard accent={accent} className="p-8 md:p-14 text-center">
                <div className="text-xs md:text-xl font-black uppercase tracking-[0.4em] mb-3" style={{ color: accent.accent }}>
                  — СЕГОДНЯ В КЛУБЕ —
                </div>
                <LogoInline settings={{ clubLogo }} />
                <h1 className="text-5xl md:text-8xl font-black uppercase leading-none mb-5">
                  <GradientText accent={accent}>{displayClub}</GradientText>
                </h1>
                <div className="w-full max-w-2xl mx-auto h-px mb-6" style={{ background: `linear-gradient(90deg, transparent, rgba(${accent.rgb},0.8), transparent)` }} />
                <p className="text-2xl md:text-4xl font-black text-white uppercase tracking-tight mb-7">{laneText}</p>
                <div
                  className="inline-block px-9 py-4 rounded-2xl font-black text-xl md:text-3xl uppercase text-slate-950"
                  style={{ background: accent.accent, boxShadow: `0 8px 0 rgba(${accent.rgb},0.45), 0 0 40px rgba(${accent.rgb},0.35)` }}
                >
                  {ctaText}
                </div>
              </GlassCard>
            </motion.div>
          )}

          {/* СЦЕНА 3 · 3D-ДОРОЖКА */}
          {scene === 2 && (
            <motion.div key="s2" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }} className="relative w-full h-full flex flex-col items-center justify-center px-4">
              <div
                className="absolute bottom-0 w-[115%] h-[58%] border-t-2"
                style={{
                  background: `linear-gradient(0deg, rgba(${accent.rgb},0.2) 0%, transparent 100%)`,
                  borderColor: `rgba(${accent.rgb},0.5)`,
                }}
              />
              <div
                className="absolute bottom-0 w-[115%] h-[58%] opacity-40"
                style={{
                  backgroundImage: `repeating-linear-gradient(90deg, transparent 0, transparent 60px, rgba(${accent.rgb},0.4) 60px, rgba(${accent.rgb},0.4) 62px)`,
                }}
              />
              <div className="relative z-10 text-center mb-6">
                <h1 className="text-5xl md:text-7xl font-black uppercase drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)]">
                  <GradientText accent={accent}>{displayClub}</GradientText>
                </h1>
                <p className="mt-2 inline-block px-6 py-2 rounded-2xl bg-black/60 backdrop-blur border border-white/15 text-xl md:text-3xl font-black text-white">
                  {laneText} · {subSlogan}
                </p>
              </div>
              <div className="relative z-10 flex flex-col items-center">
                <PinTriangle3D animateStrike={isAnim} accent={accent} />
                <div className="mt-2 md:mt-3">
                  <BowlerBall accent={accent} isRolling={isAnim} />
                </div>
              </div>
            </motion.div>
          )}

          {/* СЦЕНА 4 · ЗАЛ СЛАВЫ */}
          {scene === 3 && (
            <motion.div key="s3" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.04 }} className="w-[92%] max-w-4xl">
              <GlassCard accent={accent} className="p-8 md:p-10">
                <h2 className="text-3xl md:text-4xl font-black uppercase">
                  <GradientText accent={accent}>{displayClub}</GradientText>
                </h2>
                <p className="text-white/70 font-bold mt-1">● {laneText}</p>
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="bg-white/10 backdrop-blur p-5 rounded-2xl border border-white/15" style={{ boxShadow: `0 0 30px rgba(${accent.rgb},0.15)` }}>
                    <div className="text-xs text-white/60 font-bold uppercase">🥇 Идеал</div>
                    <div className="text-5xl font-black mt-1" style={{ color: accent.accent }}>300</div>
                  </div>
                  <div className="bg-white/10 backdrop-blur p-5 rounded-2xl border border-white/15" style={{ boxShadow: `0 0 30px rgba(${accent.secondary},0.15)` }}>
                    <div className="text-xs text-white/60 font-bold uppercase">🔥 Серия</div>
                    <div className="text-5xl font-black mt-1" style={{ color: accent.accent }}>12×</div>
                  </div>
                </div>
                <div className="mt-6 p-5 rounded-2xl border-2" style={{ borderColor: `rgba(${accent.rgb},0.5)`, background: `rgba(${accent.rgb},0.08)` }}>
                  <div className="text-xs font-bold uppercase opacity-80">🎯 Твой счёт</div>
                  <div className="text-5xl font-black mt-1" style={{ color: accent.accent }}>???</div>
                </div>
                <p className="text-center text-2xl font-black mt-6 text-white">{ctaText}</p>
              </GlassCard>
            </motion.div>
          )}

          {/* СЦЕНА 5 · РАДАР */}
          {scene === 4 && (
            <motion.div key="s4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative w-full h-full flex items-center justify-center">
              <motion.div animate={isAnim ? { rotate: 360 } : undefined} transition={{ repeat: Infinity, duration: 26, ease: "linear" }} className="absolute w-[74vmin] h-[74vmin] rounded-full border" style={{ borderColor: `rgba(${accent.rgb},0.3)` }} />
              <motion.div animate={isAnim ? { rotate: -360 } : undefined} transition={{ repeat: Infinity, duration: 18, ease: "linear" }} className="absolute w-[54vmin] h-[54vmin] rounded-full border-2 border-dashed" style={{ borderColor: `rgba(${accent.rgb},0.4)` }} />
              <motion.div animate={isAnim ? { scale: [1, 1.15, 1], opacity: [0.4, 0.7, 0.4] } : undefined} transition={{ repeat: Infinity, duration: 3 }} className="absolute w-[38vmin] h-[38vmin] rounded-full" style={{ background: `radial-gradient(circle, rgba(${accent.rgb},0.3), transparent 70%)` }} />
              <div className="relative z-10 text-center">
                <div className="text-8xl mb-4" style={{ filter: `drop-shadow(0 0 32px rgba(${accent.rgb},0.8))` }}>{conf.emoji}</div>
                <div className="inline-block px-5 py-2 rounded-full text-sm font-black uppercase tracking-widest mb-4 border" style={{ background: `rgba(${accent.rgb},0.15)`, borderColor: `rgba(${accent.rgb},0.5)`, color: accent.accent }}>
                  ДОРОЖКА #{laneId || "?"} ГОТОВА К СТАРТУ
                </div>
                <h1 className="text-5xl md:text-8xl font-black uppercase tracking-tight drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
                  <GradientText accent={accent}>{displayClub}</GradientText>
                </h1>
                <p className="mt-4 text-2xl font-bold text-white/80">{ctaText}</p>
              </div>
            </motion.div>
          )}

          {/* СЦЕНА 6 · БЫСТРЫЙ СТАРТ */}
          {scene === 5 && (
            <motion.div key="s5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="w-[92%] max-w-5xl px-4 text-center">
              <p className="text-sm font-black uppercase tracking-widest opacity-70 mb-2">{displayClub} · {laneText}</p>
              <h2 className="text-4xl md:text-6xl font-black uppercase mb-8">
                <GradientText accent={accent}>КАК НАЧАТЬ ИГРУ ЗА 1 МИНУТУ</GradientText>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { step: "01", icon: "🎟️", title: "Оформите дорожку", desc: "Выберите тариф по времени или по партиям у администратора." },
                  { step: "02", icon: "🎳", title: "Подберите шар", desc: "Выберите шар комфортного веса (6–16 фунтов) на стойке зала." },
                  { step: "03", icon: "🏆", title: "Выбейте страйк!", desc: "Дождитесь зелёного сигнала датчиков и катите шар к победе!" },
                ].map((item) => (
                  <div key={item.step} className="backdrop-blur-xl bg-white/[0.04] border border-white/15 p-5 rounded-2xl text-left" style={{ boxShadow: `0 12px 30px rgba(${accent.rgb},0.15)` }}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-3xl">{item.icon}</span>
                      <span className="text-xs font-black" style={{ color: accent.accent }}>#{item.step}</span>
                    </div>
                    <div className="text-lg font-black text-white mb-1">{item.title}</div>
                    <div className="text-xs text-white/70 leading-relaxed">{item.desc}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* СЦЕНА 7 · БЕГУЩИЕ ЛЕНТЫ */}
          {scene === 6 && (
            <motion.div key="s6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full flex flex-col items-center justify-center overflow-hidden px-4">
              <motion.div animate={isAnim ? { x: ["-100%", "100%"] } : undefined} transition={{ repeat: Infinity, duration: 14, ease: "linear" }} className="w-full whitespace-nowrap text-sm md:text-xl font-black uppercase mb-6 text-slate-400">
                ★ {displayClub} ★ {laneText} ★ {subSlogan} ★ {displayClub} ★
              </motion.div>
              <div className="text-7xl mb-6" style={{ filter: `drop-shadow(0 0 24px rgba(${accent.rgb},0.6))` }}>{conf.emoji}</div>
              <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter">
                <GradientText accent={accent}>{displayClub}</GradientText>
              </h1>
              <p className="mt-3 text-xl md:text-2xl font-black uppercase tracking-widest text-slate-300">{ctaText}</p>
              <motion.div animate={isAnim ? { x: ["100%", "-100%"] } : undefined} transition={{ repeat: Infinity, duration: 14, ease: "linear" }} className="w-full whitespace-nowrap text-xs md:text-lg font-black uppercase mt-6" style={{ color: `rgba(${accent.rgb},0.6)` }}>
                🎳 {ctaText} 🎳 {laneText} 🎳 {timeStr} 🎳
              </motion.div>
            </motion.div>
          )}

          {/* СЦЕНА 8 · АРКАДА */}
          {scene === 7 && (
            <motion.div key="s7" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-center w-full px-6">
              <div className="text-7xl mb-3" style={{ filter: `drop-shadow(0 0 24px rgba(${accent.rgb},0.6))` }}>
                {conf.emoji} <span className="text-4xl">· {subSlogan} ·</span>
              </div>
              <h1 className="text-5xl md:text-8xl font-black uppercase tracking-tight mb-6 drop-shadow-[0_6px_20px_rgba(0,0,0,0.85)]">
                <GradientText accent={accent}>{displayClub}</GradientText>
              </h1>
              <div className="w-full max-w-md mx-auto h-2 bg-white/15 rounded-full overflow-hidden mb-3">
                <motion.div animate={isAnim ? { x: ["-100%", "200%"] } : undefined} transition={{ repeat: Infinity, duration: 1.8, ease: "linear" }} className="w-1/2 h-full rounded-full" style={{ background: accent.accent }} />
              </div>
              <p className="text-xl md:text-2xl font-bold text-white/80">ОЖИДАЕМ ИГРОКА 1… {laneText}</p>
            </motion.div>
          )}

          {/* СЦЕНА 9 · БРЕНДИНГ + ЛУЧИ */}
          {scene === 8 && (
            <motion.div key="s8" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="relative w-full h-full flex flex-col items-center justify-center text-center px-6">
              {isHighQ && (
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[120%] h-[2px]" style={{ background: `linear-gradient(90deg, transparent, rgba(${accent.rgb},0.9), transparent)` }} />
                  <div className="absolute left-1/2 top-1/3 -translate-x-1/2 w-[90%] h-px" style={{ background: `linear-gradient(90deg, transparent, rgba(${accent.rgb},0.6), transparent)` }} />
                  <div className="absolute left-1/2 bottom-1/4 -translate-x-1/2 w-[100%] h-px" style={{ background: `linear-gradient(90deg, transparent, rgba(${accent.rgb},0.4), transparent)` }} />
                </div>
              )}
              <div className="text-8xl mb-4" style={{ filter: `drop-shadow(0 0 32px rgba(${accent.rgb},0.8))` }}>{conf.emoji}</div>
              <h1 className="text-6xl md:text-9xl font-black tracking-tighter uppercase leading-none drop-shadow-[0_6px_26px_rgba(0,0,0,0.75)]">
                <GradientText accent={accent}>{displayClub}</GradientText>
              </h1>
              <p className="mt-6 text-2xl md:text-3xl font-black text-white/80">{laneText} · {ctaText}</p>
            </motion.div>
          )}

          {/* СЦЕНА 10 · ГЛУБОКИЙ ЭКО-СОН */}
          {scene === 9 && (
            <motion.div key="s9" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center text-center px-6">
              <div className="text-6xl mb-4 opacity-70" style={{ filter: `drop-shadow(0 0 24px rgba(${accent.rgb},0.4))` }}>{conf.emoji}</div>
              <div className="text-6xl md:text-9xl font-black font-mono tabular-nums leading-none" style={{ color: "rgba(255,255,255,0.6)", textShadow: `0 0 40px rgba(${accent.rgb},0.25)` }}>
                {timeStr}
              </div>
              <h1 className="mt-8 text-3xl md:text-5xl font-black uppercase tracking-widest text-slate-400">{displayClub}</h1>
              <p className="mt-2 text-sm md:text-base font-bold uppercase tracking-[0.3em] text-slate-500">{laneText} · 💤 ЭКО-РЕЖИМ ОЖИДАНИЯ</p>
            </motion.div>
          )}
                    {/* ЭКРАН 11: ПРАВИЛА ИГРЫ И ПОДСЧЁТА ОЧКОВ */}
          {scene === 10 && (
            <motion.div
              key="s10"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-[94%] max-w-6xl px-4 text-center"
            >
              <p className="text-lg md:text-2xl font-black uppercase tracking-[0.35em] text-amber-300 mb-3">
                {displayClub} · {laneText}
              </p>
              <h2 className={`text-6xl md:text-8xl font-black uppercase mb-8 ${conf.textClass} drop-shadow leading-none`}>
                🎳 КАК СЧИТАЮТСЯ ОЧКИ
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left">
                {[
                  { badge: "10 ФРЕЙМОВ", icon: "📋", title: "Структура партии", desc: "В каждом из 10 фреймов у игрока 2 броска. В 10-м фрейме при страйке или спэре даётся бонусный 3-й бросок." },
                  { badge: "X · СТРАЙК", icon: "⚡", title: "Все 10 кегль первым шаром", desc: "10 очков плюс бонус за два следующих броска. Серия из 12 страйков даёт максимум — 300 очков!" },
                  { badge: "/ · СПЭР", icon: "🎯", title: "Все 10 кегль за два броска", desc: "10 очков плюс очки за следующий первый бросок в новом фрейме." },
                  { badge: "F · ЗАСТУП", icon: "🚫", title: "Пересечение линии фола", desc: "Бросок засчитывается как 0 сбитых кегль. При заступе на первом броске кегли выставляются заново." },
                ].map((rule) => (
                  <div key={rule.badge} className="bg-black/70 border border-white/20 rounded-2xl p-6 md:p-7 shadow-xl">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-5xl md:text-6xl">{rule.icon}</span>
                      <span className="px-4 py-1.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-300 font-mono text-base md:text-lg font-black">
                        {rule.badge}
                      </span>
                    </div>
                    <h3 className="text-2xl md:text-3xl font-black text-white uppercase mb-2 leading-tight">{rule.title}</h3>
                    <p className="text-lg md:text-xl text-slate-200 leading-snug">{rule.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ЭКРАН 12: ЭТИКЕТ И БЕЗОПАСНОСТЬ НА ДОРОЖКЕ */}
          {scene === 11 && (
            <motion.div
              key="s11"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.03 }}
              className="w-[94%] max-w-6xl px-4 text-center"
            >
              <p className="text-lg md:text-2xl font-black uppercase tracking-[0.35em] text-emerald-300 mb-3">
                {displayClub} · {laneText}
              </p>
              <h2 className={`text-6xl md:text-8xl font-black uppercase mb-8 ${conf.textClass} drop-shadow leading-none`}>
                🛡️ ПРАВИЛА ПОВЕДЕНИЯ
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left">
                {[
                  { icon: "👟", title: "Только в сменной обуви", desc: "Выход в зону разбега разрешён строго в специальной обуви для боулинга со скользящей подошвой." },
                  { icon: "🤝", title: "Уступите игроку справа", desc: "Если вы и сосед на дорожке справа вышли на линию броска одновременно — первым бросает игрок справа." },
                  { icon: "⚠️", title: "Не переступайте линию фола", desc: "Покрытие дорожки за линией натёрто маслом — выход на дорожку крайне травмоопасен." },
                  { icon: "🧹", title: "Дождитесь подъёма грабель", desc: "Не катите шар, пока пинсеттер не выставил кегли и не поднял защитные грабли." },
                ].map((item) => (
                  <div key={item.title} className="bg-black/70 border border-white/20 rounded-2xl p-6 md:p-7 shadow-xl flex items-start gap-5">
                    <div className="text-6xl md:text-7xl shrink-0 leading-none">{item.icon}</div>
                    <div>
                      <h3 className="text-2xl md:text-3xl font-black text-white uppercase mb-2 leading-tight">{item.title}</h3>
                      <p className="text-lg md:text-xl text-slate-200 leading-snug">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ЭКРАН 13: ПОДБОР ШАРА И ТЕХНИКА БРОСКА */}
          {scene === 12 && (
            <motion.div
              key="s12"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-[94%] max-w-6xl px-4 text-center"
            >
              <p className="text-lg md:text-2xl font-black uppercase tracking-[0.35em] text-cyan-300 mb-3">
                {displayClub} · {laneText}
              </p>
              <h2 className={`text-6xl md:text-8xl font-black uppercase mb-8 ${conf.textClass} drop-shadow leading-none`}>
                💡 КАК ВЫБИТЬ СТРАЙК
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left">
                {[
                  { num: "6–16", unit: "фунтов", title: "Вес шара по силам", desc: "Оптимальный вес — около 10% от веса игрока. Слишком лёгкий шар отскакивает от кегль." },
                  { num: "3", unit: "пальца", title: "Правильный хват", desc: "Большой палец входит свободно до основания, средний и безымянный — до второй фаланги." },
                  { num: "1–3", unit: "карман", title: "Цельтесь в «карман»", desc: "Для правши лучший удар — между 1-й и 3-й кеглей, для левши — между 1-й и 2-й." },
                ].map((tip) => (
                  <div key={tip.title} className="bg-black/70 border border-white/20 rounded-3xl p-6 md:p-7 shadow-xl">
                    <div className="flex items-baseline gap-3 mb-4">
                      <span className="font-mono text-5xl md:text-6xl font-black text-amber-300 leading-none">{tip.num}</span>
                      <span className="text-base md:text-lg font-black uppercase tracking-widest text-slate-400">{tip.unit}</span>
                    </div>
                    <h3 className="text-2xl md:text-3xl font-black text-white uppercase mb-2 leading-tight">{tip.title}</h3>
                    <p className="text-lg md:text-xl text-slate-200 leading-snug">{tip.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

</AnimatePresence>
      </div>

      {/* Нижняя полоса */}
      <div className="absolute bottom-4 left-0 right-0 z-30 flex items-center justify-center gap-3 px-4">
        <span className="text-[10px] md:text-xs font-black uppercase tracking-widest text-white/40">{laneText}</span>
        <div className="flex items-center gap-1.5">
          {Array.from({ length: SCENE_COUNT }).map((_, idx) => (
            <span key={idx} className={`h-1.5 rounded-full transition-all ${idx === scene ? "w-5 bg-white/80" : "w-1.5 bg-white/25"}`} />
          ))}
        </div>
        <span className="text-[10px] md:text-xs font-black tabular-nums text-white/40">{timeStr}</span>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// SLEEP SHOW — тёмный режим глубокого ожидания
// ═══════════════════════════════════════════════════════════════
export function SleepShow({
  clubName, clubLogo, laneId, activeThemeId = "modern-dark",
}: {
  clubName?: string; clubLogo?: any; laneId?: number; activeThemeId?: string;
}) {
  const [clock, setClock] = useState(() => new Date());
  const [shift, setShift] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const t = setInterval(() => {
      setClock(new Date());
      setShift({ x: Math.round((Math.random() - 0.5) * 36), y: Math.round((Math.random() - 0.5) * 24) });
    }, 20000);
    return () => clearInterval(t);
  }, []);

  const conf = IDLE_THEMES[activeThemeId] || IDLE_THEMES["modern-dark"];
  const accent = getAccent(activeThemeId);

  return (
    <div className={`relative w-full h-full flex flex-col items-center justify-center text-center p-8 overflow-hidden ${conf.bgClass}`}>
      {conf.deco}
      <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ background: `radial-gradient(circle at 50% 50%, rgba(${accent.rgb},0.4), transparent 60%)` }} />
      <div
        className="relative z-10 flex flex-col items-center gap-3 transition-transform duration-1000 ease-out"
        style={{ transform: `translate3d(${shift.x}px, ${shift.y}px, 0)` }}
      >
        <div className="text-6xl" style={{ color: accent.accent, filter: `drop-shadow(0 0 24px rgba(${accent.rgb},0.5))` }}>{conf.emoji}</div>
        <LogoInline settings={{ clubLogo }} />
        <h1 className="text-4xl md:text-6xl font-black uppercase">
          <GradientText accent={accent}>{String(clubName || "БОУЛИНГ").toUpperCase()}</GradientText>
        </h1>
        <p className="text-xl font-bold opacity-80">● ДОРОЖКА {laneId || "?"} СВОБОДНА</p>
        <p className="text-lg opacity-70">{conf.phase2 || "ЖДЁМ ИГРОКОВ • ПРИЯТНОЙ ИГРЫ"}</p>
        <p className="text-3xl font-mono tabular-nums mt-3 text-white/80" style={{ textShadow: `0 0 30px rgba(${accent.rgb},0.4)` }}>
          {clock.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}
        </p>
        <p className="text-sm uppercase tracking-widest opacity-60">💤 ЭНЕРГОСБЕРЕГАЮЩИЙ РЕЖИМ</p>
      </div>
    </div>
  );
}
