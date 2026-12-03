import { PLUGIN_THEMES } from "../../themes";
import React, { useEffect, useMemo, useState, useId } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IDLE_THEMES, IDLE_CTAS, LogoInline } from "./IdleAnimation";

// ═══════════════════════════════════════════════════════════════
// STANDBY UNIFIED — кинематографический дизайн v2 + карточки правил
// ═══════════════════════════════════════════════════════════════

type Accent = { color: string; rgb: string; second: string; gradient: string };

const ACCENTS: Record<string, Accent> = {
  "modern-dark":      { color: "#53e4ff", rgb: "83,228,255",  second: "#6b7cff", gradient: "from-cyan-300 via-sky-400 to-indigo-400" },
  "classic-wood":     { color: "#f6bd58", rgb: "246,189,88",  second: "#d66b28", gradient: "from-yellow-200 via-amber-400 to-orange-500" },
  "neon-night":       { color: "#f56bff", rgb: "245,107,255", second: "#7b61ff", gradient: "from-fuchsia-300 via-pink-400 to-violet-500" },
  "cyber-neon":       { color: "#38f5d0", rgb: "56,245,208",  second: "#20a8ff", gradient: "from-teal-300 via-cyan-400 to-blue-500" },
  "cosmic":           { color: "#b59aff", rgb: "181,154,255", second: "#fb70d8", gradient: "from-violet-300 via-purple-400 to-pink-400" },
  "ocean":            { color: "#55d8ff", rgb: "85,216,255",  second: "#1768e8", gradient: "from-cyan-200 via-blue-400 to-indigo-600" },
  "kids-pop":         { color: "#ff78c7", rgb: "255,120,199", second: "#ffe55c", gradient: "from-pink-400 via-yellow-300 to-purple-400" },
  "kids-cartoon":     { color: "#ff9b45", rgb: "255,155,69",  second: "#ffdf45", gradient: "from-orange-300 via-yellow-400 to-red-400" },
  "cartoon-modern":   { color: "#ff4e8d", rgb: "255,78,141",  second: "#ffb35b", gradient: "from-pink-500 via-rose-400 to-fuchsia-500" },
  "minecraft":        { color: "#a9ee42", rgb: "169,238,66",  second: "#42d681", gradient: "from-lime-300 via-green-400 to-emerald-500" },
  "russia":           { color: "#73aaff", rgb: "115,170,255", second: "#ff6666", gradient: "from-blue-400 via-slate-100 to-red-400" },
  "matrix-green":     { color: "#4bff94", rgb: "75,255,148",  second: "#12b981", gradient: "from-green-300 via-emerald-400 to-green-600" },
  "pro-league":       { color: "#c2d3e8", rgb: "194,211,232", second: "#627c9e", gradient: "from-slate-100 via-slate-400 to-slate-600" },
  "minimal-light":    { color: "#172b45", rgb: "23,43,69",    second: "#7892ad", gradient: "from-slate-700 via-slate-500 to-slate-300" },
  "retro-8bit":       { color: "#60ff8d", rgb: "96,255,141",  second: "#ffe45c", gradient: "from-green-300 via-green-500 to-emerald-600" },
  "royal-gold":       { color: "#ffd36a", rgb: "255,211,106", second: "#d58b23", gradient: "from-amber-200 via-yellow-400 to-amber-600" },
  "handoff":          { color: "#f9df4b", rgb: "249,223,75",  second: "#5de58b", gradient: "from-yellow-300 via-green-400 to-emerald-400" },
  "lego-classic":     { color: "#ffd500", rgb: "255,213,0",   second: "#1680ff", gradient: "from-yellow-300 via-blue-400 to-red-500" },
  "new-year":         { color: "#88dfff", rgb: "136,223,255", second: "#ffd16a", gradient: "from-sky-300 via-amber-300 to-emerald-400" },
  "labubu":           { color: "#70f0c2", rgb: "112,240,194", second: "#42b5ff", gradient: "from-emerald-300 via-teal-400 to-cyan-500" },
  "popit":            { color: "#ffdf45", rgb: "255,223,69",  second: "#ff5b91", gradient: "from-yellow-300 via-pink-400 to-cyan-400" },
  "leather":          { color: "#e6c27a", rgb: "230,194,122", second: "#9d5b29", gradient: "from-amber-200 via-amber-400 to-yellow-600" },
  "paper":            { color: "#b6aaa0", rgb: "182,170,160", second: "#70675f", gradient: "from-stone-300 via-stone-400 to-stone-600" },
  "circuit":          { color: "#38d9ff", rgb: "56,217,255",  second: "#3678ff", gradient: "from-cyan-300 via-sky-400 to-blue-600" },
  "mechanism":        { color: "#f7bd4c", rgb: "247,189,76",  second: "#e56b28", gradient: "from-amber-300 via-orange-400 to-amber-600" },
  "fixies":           { color: "#ff9a54", rgb: "255,154,84",  second: "#ef493b", gradient: "from-orange-300 via-orange-400 to-red-500" },
  "military":         { color: "#a7ed46", rgb: "167,237,70",  second: "#5c9d22", gradient: "from-lime-300 via-green-400 to-green-600" },
  "kolobok":          { color: "#e3a23a", rgb: "227,162,58",  second: "#b95d19", gradient: "from-amber-300 via-orange-400 to-yellow-500" },
  "avatar":           { color: "#7af3ff", rgb: "122,243,255", second: "#23b9df", gradient: "from-cyan-200 via-sky-400 to-teal-500" },
  "football":         { color: "#65f99c", rgb: "101,249,156", second: "#b8ef43", gradient: "from-green-300 via-emerald-400 to-lime-400" },
  "kuban":            { color: "#ffe15a", rgb: "255,225,90",  second: "#e99528", gradient: "from-yellow-200 via-amber-400 to-orange-500" },
  "gta6":             { color: "#00f0ff", rgb: "0,240,255",   second: "#ff2a85", gradient: "from-cyan-300 via-pink-400 to-purple-500" },
  "kill-bill":        { color: "#ffdc38", rgb: "255,220,56",  second: "#e52d38", gradient: "from-yellow-300 via-red-500 to-yellow-400" },
  "jdm":              { color: "#ff7676", rgb: "255,118,118", second: "#e72d43", gradient: "from-red-400 via-rose-500 to-orange-500" },
  "japan":            { color: "#ffc4e5", rgb: "255,196,229", second: "#e46bc5", gradient: "from-pink-200 via-rose-300 to-fuchsia-400" },
  "wot":              { color: "#ffab5d", rgb: "255,171,93",  second: "#c43d2d", gradient: "from-orange-300 via-amber-500 to-red-600" },
  "prince-of-persia": { color: "#ffd75e", rgb: "255,215,94",  second: "#36d5bd", gradient: "from-amber-300 via-teal-400 to-cyan-400" },
  "mario":            { color: "#ffd43b", rgb: "255,212,59",  second: "#ef4a3b", gradient: "from-yellow-300 via-red-500 to-blue-500" },
  "mortal-kombat":    { color: "#ffab44", rgb: "255,171,68",  second: "#e6383b", gradient: "from-amber-400 via-red-500 to-orange-600" },
  "zohan":            { color: "#ff68d3", rgb: "255,104,211", second: "#37d5ff", gradient: "from-cyan-400 via-pink-500 to-yellow-300" },
  "pacman":           { color: "#ffdb4a", rgb: "255,219,74",  second: "#3e6fff", gradient: "from-yellow-300 via-blue-400 to-amber-500" },
};

for (const [id, pl] of Object.entries(PLUGIN_THEMES)) {
  if (pl.standby) {
    ACCENTS[id] = pl.standby;
  }
}
const accentFor = (id: string): Accent => ACCENTS[id] || ACCENTS["modern-dark"];

function BowlingPin({ index = 0, topple = false }: { index?: number; topple?: boolean }) {
  const delay = index * 0.12;
  const uid = useId().replace(/:/g, "");
  const pinPath = "M50 6 C35 6 31 19 33 35 C35 49 38 58 37 72 C36 86 29 102 22 124 C13 152 13 188 21 220 C26 239 33 250 38 253 C44 255 56 255 62 253 C67 250 74 239 79 220 C87 188 87 152 78 124 C71 102 64 86 63 72 C62 58 65 49 67 35 C69 19 65 6 50 6 Z";
  return (
    <motion.div
      className="relative"
      animate={
        topple
          ? {
              rotate: [0, index % 2 ? 82 : -76, index % 2 ? 104 : -94],
              x: [0, index % 2 ? 38 : -32, index % 2 ? 60 : -50],
              y: Array.of(0, 20, 55),
              opacity: Array.of(0, 20, 55),
            }
          : { y: [0, -5, 0], rotate: [0, index % 2 ? 1.8 : -1.8, 0] }
      }
      transition={
        topple
          ? { duration: 1.15, delay, ease: "easeIn" }
          : { duration: 2.8 + index * 0.2, repeat: Infinity, delay, ease: "easeInOut" }
      }
    >
      <svg viewBox="0 0 100 262" className="w-[clamp(20px,3.1vw,46px)] max-h-[14vh] h-auto drop-shadow-[0_12px_18px_rgba(0,0,0,.48)]" aria-hidden="true">
        <defs>
          <linearGradient id={`pinBody-${uid}`} x1="0" x2="1">
            <stop offset="0" stopColor="#b8c3d1" />
            <stop offset=".20" stopColor="#f8fafc" />
            <stop offset=".48" stopColor="#ffffff" />
            <stop offset=".80" stopColor="#d5dde8" />
            <stop offset="1" stopColor="#8d99aa" />
          </linearGradient>
          <clipPath id={`pinClip-${uid}`}>
            <path d={pinPath} />
          </clipPath>
        </defs>
        <ellipse cx="50" cy="256" rx="18" ry="4" fill="rgba(0,0,0,0.45)" />
        <path
          d={pinPath}
          fill={`url(#pinBody-${uid})`}
          stroke="#e2e8f0"
          strokeWidth="1.2"
        />
        <g clipPath={`url(#pinClip-${uid})`}>
          <path d="M33 61 Q50 65 67 61 L67 70 Q50 74 33 70 Z" fill="#dc2626" />
          <path d="M33 77 Q50 81 67 77 L67 86 Q50 90 33 86 Z" fill="#dc2626" />
          <rect x="25" y="245" width="50" height="12" fill="#d6cfc2" opacity="0.9" />
          <path d="M40 16 Q37 45 36 85 Q24 140 28 215" fill="none" stroke="white" strokeWidth="6" strokeLinecap="round" opacity="0.58" />
        </g>
      </svg>
    </motion.div>
  );
}

function PinRack({ strike = false }: { strike?: boolean }) {
  const layout = [[0, 0], [1, 1], [2, 1], [3, 2], [4, 2], [5, 2], [6, 3], [7, 3], [8, 3], [9, 3]];
  return (
    <div className="flex items-end justify-center gap-[clamp(0px,1vw,12px)] relative">
      {layout.map(([n, row]) => (
        <div key={n} className="-ml-[clamp(0px,1vw,8px)]" style={{ transform: `translateY(${row * -5}px)` }}>
          <BowlingPin index={n} topple={strike} />
        </div>
      ))}
    </div>
  );
}

function Ball({ accent }: { accent: Accent }) {
  return (
    <motion.div
      className="absolute bottom-[6%] left-1/2 z-20"
      animate={{ x: ["-50%", "-50%", "-50%"], y: [0, -140, -480], scale: [1, 0.72, 0.3], rotate: [0, 360, 1080] }}
      transition={{ duration: 3.8, repeat: Infinity, ease: "easeIn" }}
    >
      <div
        className="w-[clamp(42px,5.8vw,80px)] aspect-square rounded-full relative shadow-2xl"
        style={{
          background: `radial-gradient(circle at 28% 22%, #d7f8ff, ${accent.color} 23%, #0c1937 78%)`,
          boxShadow: `0 0 45px rgba(${accent.rgb},.65)`,
        }}
      />
    </motion.div>
  );
}

function Atmosphere({ accent, low = false }: { accent: Accent; low?: boolean }) {
  return (
    <>
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 18% 18%, rgba(${accent.rgb},.20), transparent 42%), radial-gradient(ellipse at 85% 70%, rgba(${accent.second},.14), transparent 48%), linear-gradient(130deg,#070b16 0%,#11192b 52%,#05070d 100%)`,
        }}
      />
      <div
        className="absolute inset-0 opacity-[.14]"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,.13) 1px, transparent 1px),linear-gradient(90deg,rgba(255,255,255,.13) 1px,transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      {!low && (
        <>
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={i}
              className="absolute rounded-full blur-3xl pointer-events-none"
              style={{
                width: "25vw",
                height: "25vw",
                background: `rgba(${i % 2 === 0 ? accent.rgb : accent.second},.10)`,
                left: `${i * 28 - 5}%`,
                top: `${(i % 2) * 45 + 5}%`,
              }}
              animate={{ x: [0, 20, -10, 0], y: [0, -15, 10, 0], scale: [1, 1.15, 0.9, 1] }}
              transition={{ duration: 13 + i * 3, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
        </>
      )}
    </>
  );
}

function Clock({ date, accent }: { date: Date; accent: Accent }) {
  return (
    <div className="font-mono tabular-nums tracking-tight" style={{ textShadow: `0 0 30px rgba(${accent.rgb},.35)` }}>
      {date.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// DYNAMIC_ATMOSPHERE — прожекторы, 3D-дорожка и восходящие искры
// ═══════════════════════════════════════════════════════════════
function DynamicAtmosphere({ accent, low = false }: { accent: { color: string; rgb: string; second: string }; low?: boolean }) {
  const sparks = React.useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        left: `${(i * 7.3 + 4) % 94}%`,
        size: 3 + (i % 4) * 2,
        dur: 4.5 + (i % 5) * 1.1,
        delay: (i % 6) * 0.65,
      })),
    []
  );

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 20% 15%, rgba(${accent.rgb},.24), transparent 46%), radial-gradient(ellipse at 82% 78%, rgba(${accent.second},.18), transparent 50%), linear-gradient(135deg,#050811 0%,#0d1526 52%,#04060b 100%)`,
        }}
      />
      {!low && (
        <motion.div
          className="absolute -inset-[40%] opacity-25"
          style={{
            background: `conic-gradient(from 0deg at 50% 50%, transparent 0deg, rgba(${accent.rgb},0.35) 25deg, transparent 55deg, rgba(${accent.second},0.3) 180deg, transparent 215deg)`,
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
        />
      )}
      <motion.div
        className="absolute inset-x-[-15%] bottom-[-10%] h-[52%] opacity-25"
        style={{
          backgroundImage: `linear-gradient(rgba(${accent.rgb},0.32) 1px, transparent 1px), linear-gradient(90deg, rgba(${accent.rgb},0.32) 1px, transparent 1px)`,
          backgroundSize: "52px 52px",
          transform: "perspective(520px) rotateX(62deg)",
          transformOrigin: "bottom center",
        }}
        animate={low ? undefined : { backgroundPositionY: ["0px", "52px"] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
      />
      {!low &&
        sparks.map((sp) => (
          <motion.span
            key={sp.id}
            className="absolute bottom-[-20px] rounded-full"
            style={{
              left: sp.left,
              width: sp.size,
              height: sp.size,
              backgroundColor: sp.id % 2 === 0 ? accent.color : accent.second,
              boxShadow: `0 0 12px ${sp.id % 2 === 0 ? accent.color : accent.second}`,
            }}
            animate={{ y: [0, -680], opacity: [0, 0.85, 0], scale: [0.6, 1.2, 0.4] }}
            transition={{ duration: sp.dur, delay: sp.delay, repeat: Infinity, ease: "easeOut" }}
          />
        ))}
    </div>
  );
}

export function StandbyShow({
  laneId,
  clubName,
  clubLogo,
  tone = "standard",
  activeThemeId = "modern-dark",
  quality = 3,
  standbyMode = "all",
  slideSec = 9,
  burnInProtection = true,
}: {
  laneId?: number;
  clubName?: string;
  clubLogo?: any;
  tone?: string;
  activeThemeId?: string;
  quality?: number;
  standbyMode?: string;
  slideSec?: number;
  burnInProtection?: boolean;
}) {
  const SCENE_COUNT = 8;
  const [scene, setScene] = useState(() => (Number(laneId || 1) - 1) % SCENE_COUNT);
  const [ctaIdx, setCtaIdx] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const accent = accentFor(activeThemeId);
  const conf = IDLE_THEMES[activeThemeId] || IDLE_THEMES["modern-dark"];
  const lane = laneId ?? 1;
  const name = clubName || "БОУЛИНГ";
  const ctas = IDLE_CTAS[tone === "adult" ? "adult" : tone === "kids" ? "kids" : "standard"] || IDLE_CTAS.standard;
  
  const scenes = useMemo(() => {
    if (standbyMode === "eco") return Array.of(4);
    if (standbyMode === "rules") return Array.of(3, 5, 6, 7);
    if (standbyMode === "promo") return Array.of(0, 1, 2);
    return Array.of(0, 1, 2, 3, 4, 5, 6, 7);
  }, [standbyMode]);

  useEffect(() => {
    if (!scenes.includes(scene)) setScene(scenes[0] ?? 0);
  }, [scene, scenes]);

  useEffect(() => {
    const slide = setInterval(() => {
      setScene((s) => {
        const ix = scenes.indexOf(s);
        return scenes[(ix < 0 ? 0 : ix + 1) % scenes.length] ?? 0;
      });
      setCtaIdx((v) => (v + 1) % Math.max(1, ctas.length));
    }, Math.max(5, Number(slideSec) || 9) * 1000);

    const ticker = setInterval(() => {
      setNow(new Date());
      setOffset(
        burnInProtection
          ? { x: Math.round((Math.random() - 0.5) * 24), y: Math.round((Math.random() - 0.5) * 16) }
          : { x: 0, y: 0 }
      );
    }, 20000);

    return () => {
      clearInterval(slide);
      clearInterval(ticker);
    };
  }, [scenes, slideSec, burnInProtection, ctas.length]);

  const isLow = quality <= 1;
  const isEcoScene = scene === 4;
  const cta = ctas[ctaIdx % ctas.length] || "СДЕЛАЙ СВОЙ СТРАЙК";
  const laneTag = `ДОРОЖКА ${lane}`;

  return (
    <div className="fixed inset-0 z-40 flex flex-col overflow-hidden bg-slate-950 text-white select-none">
      <Atmosphere accent={accent} low={isLow || isEcoScene} />
      
      {/* Верхняя линия акцента */}
      <DynamicAtmosphere accent={accent} low={isLow} />
      <div
        className="absolute top-0 left-0 right-0 h-[3px] z-50"
        style={{ background: `linear-gradient(90deg,transparent,${accent.color},${accent.second},transparent)` }}
      />

      <motion.div
        className="relative z-10 w-full h-full flex flex-col justify-between px-[clamp(16px,2.8vw,44px)] py-[clamp(8px,1.6vh,22px)] box-border overflow-hidden"
        animate={{ x: offset.x, y: offset.y }}
        transition={{ duration: 1.2 }}
      >
        {/* Верхняя панель статуса и времени */}
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <div
              className="size-3 rounded-full animate-pulse"
              style={{ background: accent.color, boxShadow: `0 0 18px ${accent.color}` }}
            />
            <span className="text-sm md:text-base font-bold tracking-widest uppercase opacity-80">
              {laneTag} · СВОБОДНА
            </span>
          </div>
          <Clock date={now} accent={accent} />
        </div>

        {/* Индикаторы сцен */}
        <div className="absolute top-[clamp(60px,8vh,90px)] left-1/2 -translate-x-1/2 flex gap-2 z-50">
          {scenes.map((scId) => (
            <span
              key={scId}
              className="h-1.5 rounded-full transition-all"
              style={{
                width: scId === scene ? "22px" : "6px",
                backgroundColor: scId === scene ? accent.color : "rgba(255,255,255,0.25)",
              }}
            />
          ))}
        </div>

        {/* Центральная сцена */}
        <div className="flex-1 flex items-center justify-center w-full overflow-hidden">
          <AnimatePresence mode="wait">
            {/* СЦЕНА 0: ПРИВЕТСТВИЕ И 10 КЕГЛЬ */}
            {scene === 0 && (
              <motion.section
                key="welcome"
                className="w-full text-center flex flex-col items-center"
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.6 }}
              >
                <LogoInline settings={{ clubLogo }} />
                <p className="text-xs md:text-sm font-black tracking-[0.4em] uppercase mt-[1.5vh] opacity-70">ДОБРО ПОЖАЛОВАТЬ В ИГРУ</p>
                <h1
                  className={`font-black leading-[.92] uppercase text-[clamp(28px,min(6.4vw,9.5vh),98px)] bg-gradient-to-r ${accent.gradient} text-transparent bg-clip-text`}
                >
                  {name}
                </h1>
                <div className="mt-6 md:mt-10 scale-75 md:scale-100 origin-top">
                  <PinRack />
                </div>
                <p className="mt-6 text-lg md:text-2xl font-bold tracking-wide">
                  {laneTag} <span style={{ color: accent.color }}>· ЖДЁМ ТЕБЯ</span>
                </p>
              </motion.section>
            )}

            {/* СЦЕНА 1: КИНЕМАТОГРАФИЧЕСКИЙ ПОСТЕР */}
            {scene === 1 && (
              <motion.section
                key="poster"
                className="text-center w-full"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.04 }}
                transition={{ duration: 0.65 }}
              >
                <div
                  className="inline-flex px-5 py-2 rounded-full border text-xs md:text-lg tracking-[.35em] uppercase mb-[1.8vh]"
                  style={{ borderColor: `rgba(${accent.rgb},.45)`, background: `rgba(${accent.rgb},.08)`, color: accent.color }}
                >
                  Твоя лучшая партия начинается здесь
                </div>
                <h1 className={`text-[clamp(48px,10vw,160px)] font-black leading-none uppercase bg-gradient-to-r ${accent.gradient} text-transparent bg-clip-text`}>
                  {name}
                </h1>
                <div className="w-32 h-1 mx-auto my-6 rounded-full" style={{ background: accent.color }} />
                <p className="text-xl md:text-3xl font-bold tracking-widest uppercase opacity-90">
                  КАТИ. ИГРАЙ. ПОБЕЖДАЙ.
                </p>
                <p className="mt-8 text-sm md:text-base font-mono opacity-60">
                  {laneTag} — <span style={{ color: accent.color }}>СВОБОДНА</span>
                </p>
              </motion.section>
            )}

            {/* СЦЕНА 2: КАТЯЩИЙСЯ ШАР И РАЗЛЁТ КЕГЛЬ */}
            {scene === 2 && (
              <motion.section
                key="strike"
                className="w-full h-full flex flex-col items-center justify-center relative"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div
                  className="absolute inset-x-0 bottom-0 h-[65%]"
                  style={{
                    background: `linear-gradient(0deg,rgba(${accent.rgb},.16),transparent)`,
                    clipPath: "polygon(18% 0,82% 0,100% 100%,0 100%)",
                  }}
                />
                <p className="text-xs md:text-sm font-black tracking-[0.4em] uppercase mb-2 opacity-70 z-30">ГОТОВ К ИДЕАЛЬНОЙ ИГРЕ?</p>
                <h2
                  className="font-black text-[clamp(34px,min(7.5vw,10.5vh),104px)] uppercase leading-none mt-[1vh] z-30"
                  style={{ color: accent.color, textShadow: `0 0 40px rgba(${accent.rgb},.35)` }}
                >
                  STRIKE!
                </h2>
                <div className="mt-8 z-30 scale-75 md:scale-100 origin-top">
                  <PinRack strike />
                </div>
                {!isLow && <Ball accent={accent} />}
              </motion.section>
            )}

            {/* СЦЕНА 3: БЫСТРЫЙ СТАРТ — 3 ШАГА ДО СТРАЙКА */}
            {scene === 3 && (
              <motion.section
                key="steps"
                className="w-full max-w-5xl"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
              >
                <p className="text-xs md:text-sm font-black tracking-[0.4em] uppercase mb-1 opacity-70 text-center">ИГРАЙ КАК ЧЕМПИОН</p>
                <h2 className="text-[clamp(32px,6vw,80px)] font-black uppercase leading-none text-center mb-[2.2vh]">
                  3 ШАГА <span style={{ color: accent.color }}>ДО СТРАЙКА</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                  {[
                    { num: "01", title: "ВЫБЕРИ ШАР", desc: "Подбери шар комфортного веса (6–16 фунтов)" },
                    { num: "02", title: "ЦЕЛЬСЯ", desc: "Дождись зелёного сигнала и выбери линию" },
                    { num: "03", title: "БРОСАЙ!", desc: "Плавный разбег и точный бросок в карман" },
                  ].map((st) => (
                    <div
                      key={st.num}
                      className="rounded-2xl md:rounded-3xl border bg-white/[.04] backdrop-blur p-[clamp(14px,2.4vw,30px)] text-center"
                      style={{ borderColor: `rgba(${accent.rgb},0.35)` }}
                    >
                      <div className="font-black text-[clamp(28px,min(4.6vw,6.5vh),64px)] leading-none mb-2" style={{ color: accent.color }}>
                        {st.num}
                      </div>
                      <h3 className="text-lg md:text-xl font-black uppercase tracking-wide mb-2">{st.title}</h3>
                      <p className="text-xs md:text-sm opacity-80 leading-snug">{st.desc}</p>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}

            {/* СЦЕНА 4: ЭКО-РЕЖИМ С ЧАСАМИ */}
            {scene === 4 && (
              <motion.section
                key="eco"
                className="text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <p className="text-xs md:text-sm font-bold tracking-[0.3em] uppercase opacity-50 mb-4">
                  {laneTag} · ЭКО-РЕЖИМ ОЖИДАНИЯ
                </p>
                <div className="font-mono font-black text-[clamp(64px,15vw,210px)] leading-none" style={{ color: accent.color }}>
                  <Clock date={now} accent={accent} />
                </div>
                <h2 className="text-2xl md:text-4xl font-black uppercase tracking-tight mt-6 opacity-90">{name}</h2>
                <p className="text-sm md:text-base opacity-60 mt-2">{conf.phase2 || "ПРИЯТНОЙ ИГРЫ · ЖДЁМ ВАС"}</p>
              </motion.section>
            )}

            {/* СЦЕНА 5: ПРАВИЛА ИГРЫ И ПОДСЧЁТА ОЧКОВ */}
            {scene === 5 && (
              <motion.section
                key="scoring"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="w-[95%] max-w-6xl text-center"
              >
                <h2 className="text-[clamp(28px,5vw,64px)] font-black uppercase leading-none mb-[1.8vh]">
                  🎳 КАК СЧИТАЮТСЯ <span style={{ color: accent.color }}>ОЧКИ</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { badge: "10 ФРЕЙМОВ", icon: "📋", title: "Структура партии", desc: "В каждом из 10 фреймов у игрока 2 броска. В 10-м фрейме при страйке или спэре даётся бонусный 3-й бросок." },
                    { badge: "X · СТРАЙК", icon: "⚡", title: "Все 10 кегль первым шаром", desc: "10 очков плюс бонус за два следующих броска. Серия из 12 страйков даёт максимум — 300 очков!" },
                    { badge: "/ · СПЭР", icon: "🎯", title: "Все 10 кегль за два броска", desc: "10 очков плюс очки за следующий первый бросок в новом фрейме." },
                    { badge: "F · ЗАСТУП", icon: "🚫", title: "Пересечение линии фола", desc: "Бросок засчитывается как 0 сбитых кегль. При заступе на первом броске кегли выставляются заново." },
                  ].map((rule) => (
                    <div
                      key={rule.badge}
                      className="bg-white/[.05] backdrop-blur-md border rounded-2xl p-[clamp(8px,1.2vh,15px)] shadow-xl text-left flex gap-4 items-start"
                      style={{ borderColor: `rgba(${accent.rgb},0.30)` }}
                    >
                      <div className="text-3xl md:text-4xl shrink-0">{rule.icon}</div>
                      <div>
                        <span
                          className="inline-block px-3 py-1 rounded-full border font-mono text-xs md:text-sm font-black mb-2"
                          style={{
                            borderColor: `rgba(${accent.rgb},0.5)`,
                            background: `rgba(${accent.rgb},0.14)`,
                            color: accent.color,
                          }}
                        >
                          {rule.badge}
                        </span>
                        <h3 className="text-base md:text-lg font-black uppercase tracking-wide mb-1">{rule.title}</h3>
                        <p className="text-xs md:text-sm opacity-80 leading-snug">{rule.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}

            {/* СЦЕНА 6: ЭТИКЕТ И БЕЗОПАСНОСТЬ НА ДОРОЖКЕ */}
            {scene === 6 && (
              <motion.section
                key="etiquette"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.03 }}
                className="w-[95%] max-w-6xl text-center"
              >
                <h2 className="text-[clamp(28px,5vw,64px)] font-black uppercase leading-none mb-[1.8vh]">
                  🛡️ ПРАВИЛА <span style={{ color: accent.color }}>ПОВЕДЕНИЯ</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { icon: "👟", title: "Только в сменной обуви", desc: "Выход в зону разбега разрешён строго в специальной обуви для боулинга со скользящей подошвой." },
                    { icon: "🤝", title: "Уступите игроку справа", desc: "Если вы и сосед на дорожке справа вышли на линию броска одновременно — первым бросает игрок справа." },
                    { icon: "⚠️", title: "Не переступайте линию фола", desc: "Покрытие дорожки за линией натёрто маслом — выход на дорожку крайне травмоопасен." },
                    { icon: "🧹", title: "Дождитесь подъёма грабель", desc: "Не катите шар, пока пинсеттер не выставил кегли и не поднял защитные грабли." },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="bg-white/[.05] backdrop-blur-md border rounded-2xl p-[clamp(8px,1.2vh,15px)] shadow-xl flex items-start gap-4 text-left"
                      style={{ borderColor: `rgba(${accent.rgb},0.30)` }}
                    >
                      <div className="text-3xl md:text-4xl shrink-0">{item.icon}</div>
                      <div>
                        <h3 className="text-base md:text-lg font-black uppercase tracking-wide mb-1">{item.title}</h3>
                        <p className="text-xs md:text-sm opacity-80 leading-snug">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}

            {/* СЦЕНА 7: ПОДБОР ШАРА И ТЕХНИКА БРОСКА */}
            {scene === 7 && (
              <motion.section
                key="tips"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="w-[95%] max-w-6xl text-center"
              >
                <h2 className="text-[clamp(28px,5vw,64px)] font-black uppercase leading-none mb-[1.8vh]">
                  💡 КАК ВЫБИТЬ <span style={{ color: accent.color }}>СТРАЙК</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                  {[
                    { num: "6–16", unit: "фунтов", title: "Вес шара по силам", desc: "Оптимальный вес — около 10% от веса игрока. Слишком лёгкий шар отскакивает от кегль." },
                    { num: "3", unit: "пальца", title: "Правильный хват", desc: "Большой палец входит свободно до основания, средний и безымянный — до второй фаланги." },
                    { num: "1–3", unit: "карман", title: "Цельтесь в «карман»", desc: "Для правши лучший удар — между 1-й и 3-й кеглей, для левши — между 1-й и 2-й." },
                  ].map((tip) => (
                    <div
                      key={tip.title}
                      className="bg-white/[.05] backdrop-blur-md border rounded-2xl p-[clamp(10px,1.5vh,18px)] shadow-xl text-center"
                      style={{ borderColor: `rgba(${accent.rgb},0.35)` }}
                    >
                      <div className="mb-3">
                        <span className="font-mono text-[clamp(24px,min(3vw,4.2vh),40px)] font-black leading-none" style={{ color: accent.color }}>
                          {tip.num}
                        </span>
                        <span className="text-xs md:text-sm font-bold opacity-70 ml-1 uppercase">{tip.unit}</span>
                      </div>
                      <h3 className="text-base md:text-lg font-black uppercase tracking-wide mb-2">{tip.title}</h3>
                      <p className="text-xs md:text-sm opacity-80 leading-snug">{tip.desc}</p>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>

        {/* Нижняя строка */}
        <div className="flex items-end justify-between w-full mt-[1.5vh] z-50">
          <p className="text-[10px] md:text-xs font-bold tracking-[0.3em] uppercase opacity-40">БОУЛИНГ · ДРАЙВ · ДРУЗЬЯ</p>
          <div className="text-[clamp(14px,2vw,28px)] font-black uppercase" style={{ color: accent.color }}>
            {cta}
          </div>
          <p className="text-[10px] md:text-xs font-bold tracking-[0.3em] uppercase opacity-40">{laneTag} — ЖДЁМ НОВЫХ ИГРОКОВ</p>
        </div>
      </motion.div>
    </div>
  );
}

export function SleepShow({
  clubName,
  clubLogo,
  laneId,
  activeThemeId = "modern-dark",
}: {
  clubName?: string;
  clubLogo?: any;
  laneId?: number;
  activeThemeId?: string;
}) {
  const [now, setNow] = useState(() => new Date());
  const [shift, setShift] = useState({ x: 0, y: 0 });
  const accent = accentFor(activeThemeId);
  const conf = IDLE_THEMES[activeThemeId] || IDLE_THEMES["modern-dark"];

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
      setShift({
        x: Math.round((Math.random() - 0.5) * 22),
        y: Math.round((Math.random() - 0.5) * 14),
      });
    }, 20000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950 overflow-hidden select-none">
      <Atmosphere accent={accent} low />
      <motion.div
        className="relative z-10 text-center px-6"
        animate={{ x: shift.x, y: shift.y }}
        transition={{ duration: 1.5 }}
      >
        <LogoInline settings={{ clubLogo }} />
        <div className="font-mono text-[clamp(48px,min(13vw,20vh),170px)] font-black leading-none mt-[1.5vh]" style={{ color: accent.color }}>
          <Clock date={now} accent={accent} />
        </div>
        <h2 className="text-2xl md:text-4xl font-black uppercase tracking-tight mt-6 opacity-90">{clubName || "БОУЛИНГ"}</h2>
        <p className="text-sm md:text-lg font-bold tracking-widest uppercase opacity-60 mt-2">
          ДОРОЖКА {laneId || "?"} · СВОБОДНА
        </p>
        <div className="mt-8 scale-50 md:scale-75 origin-top opacity-80">
          <PinRack />
        </div>
        <p className="mt-6 text-xs md:text-sm font-bold opacity-50">{conf.phase2 || "💤 ЭКО-РЕЖИМ · ЖДЁМ ВАС"}</p>
      </motion.div>
    </div>
  );
}
