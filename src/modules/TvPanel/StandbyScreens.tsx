import { PLUGIN_THEMES } from "../../themes";
import React, { useEffect, useMemo, useState, useId } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IDLE_THEMES, IDLE_CTAS, LogoInline } from "./IdleAnimation";

// ═══════════════════════════════════════════════════════════════
// STANDBY & SLEEP SHOW — 5 УРОВНЕЙ ДИНАМИЧНЫХ ПРОДАЮЩИХ ЭФФЕКТОВ
// Q1: Статика + контраст | Q2: Перспектива дорожки + блики
// Q3: Шар + разлёт кегль + ударная волна | Q4: Прожекторы + искры
// Q5+: Двойные лазеры + парящие символы темы + золотой салют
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
  "minimal-light":    { color: "#38bdf8", rgb: "56,189,248",  second: "#818cf8", gradient: "from-sky-300 via-blue-400 to-indigo-400" },
  "retro-8bit":       { color: "#60ff8d", rgb: "96,255,141",  second: "#ffe45c", gradient: "from-green-300 via-green-500 to-emerald-600" },
  "royal-gold":       { color: "#ffd36a", rgb: "255,211,106", second: "#d58b23", gradient: "from-amber-200 via-yellow-400 to-amber-600" },
  "handoff":          { color: "#f9df4b", rgb: "249,223,75",  second: "#5de58b", gradient: "from-yellow-300 via-green-400 to-emerald-400" },
  "lego-classic":     { color: "#ffd500", rgb: "255,213,0",   second: "#1680ff", gradient: "from-yellow-300 via-blue-400 to-red-500" },
  "new-year":         { color: "#88dfff", rgb: "136,223,255", second: "#ffd16a", gradient: "from-sky-300 via-amber-300 to-emerald-400" },
  "labubu":           { color: "#70f0c2", rgb: "112,240,194", second: "#42b5ff", gradient: "from-emerald-300 via-teal-400 to-cyan-500" },
  "popit":            { color: "#ffdf45", rgb: "255,223,69",  second: "#ff5b91", gradient: "from-yellow-300 via-pink-400 to-cyan-400" },
  "leather":          { color: "#e6c27a", rgb: "230,194,122", second: "#9d5b29", gradient: "from-amber-200 via-amber-400 to-yellow-600" },
  "paper":            { color: "#d6c7b2", rgb: "214,199,178", second: "#a88f70", gradient: "from-amber-100 via-stone-300 to-amber-400" },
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
  if (pl.standby) ACCENTS[id] = pl.standby;
}
const accentFor = (id: string): Accent => ACCENTS[id] || ACCENTS["modern-dark"];

const hexToRgb = (hex: string): string => {
  const h = hex.replace("#", "");
  const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(f, 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
};

function BowlingPin({
  index = 0,
  topple = false,
  accent,
  level = 3,
}: {
  index?: number;
  topple?: boolean;
  accent: Accent;
  level?: number;
}) {
  const delay = 0.8 + index * 0.055;
  const uid = useId().replace(/:/g, "");
  const pinPath = "M50 6 C35 6 31 19 33 35 C35 49 38 58 37 72 C36 86 29 102 22 124 C13 152 13 188 21 220 C26 239 33 250 38 253 C44 255 56 255 62 253 C67 250 74 239 79 220 C87 188 87 152 78 124 C71 102 64 86 63 72 C62 58 65 49 67 35 C69 19 65 6 50 6 Z";
  const canAnimate = level >= 2;
  return (
    <motion.div
      className="relative"
      animate={
        !canAnimate
          ? undefined
          : topple && level >= 3
          ? {
              rotate: [0, index % 2 ? 84 : -78, index % 2 ? 112 : -104],
              x: [0, index % 2 ? 36 : -32, index % 2 ? 64 : -58],
              y: [0, -18, 42],
              opacity: [1, 1, 0.2],
            }
          : { y: [0, -6, 0], rotate: [0, index % 2 ? 2.2 : -2.2, 0] }
      }
      transition={
        topple && level >= 3
          ? { duration: 0.95, delay, repeat: Infinity, repeatDelay: 2.05, ease: "easeOut" }
          : { duration: 2.6 + index * 0.16, repeat: Infinity, delay: index * 0.09, ease: "easeInOut" }
      }
    >
      <svg viewBox="0 0 100 262" className="w-[clamp(22px,3.2vw,48px)] max-h-[14vh] h-auto drop-shadow-[0_12px_18px_rgba(0,0,0,.55)]" aria-hidden="true">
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
        <path d={pinPath} fill={`url(#pinBody-${uid})`} stroke="#e2e8f0" strokeWidth="1.2" />
        <g clipPath={`url(#pinClip-${uid})`}>
          <path d="M33 61 Q50 65 67 61 L67 70 Q50 74 33 70 Z" fill={accent.color} />
          <path d="M33 77 Q50 81 67 77 L67 86 Q50 90 33 86 Z" fill={accent.second} />
          <rect x="25" y="245" width="50" height="12" fill="#d6cfc2" opacity="0.9" />
          <path d="M40 16 Q37 45 36 85 Q24 140 28 215" fill="none" stroke="white" strokeWidth="6" strokeLinecap="round" opacity="0.58" />
        </g>
      </svg>
    </motion.div>
  );
}

function PinRack({ strike = false, accent, level = 3 }: { strike?: boolean; accent: Accent; level?: number }) {
  const layout = [[0, 0], [1, 1], [2, 1], [3, 2], [4, 2], [5, 2], [6, 3], [7, 3], [8, 3], [9, 3]];
  return (
    <div className="flex items-end justify-center gap-[clamp(0px,1vw,12px)] relative">
      {layout.map(([n, row]) => (
        <div key={n} className="-ml-[clamp(0px,1vw,8px)]" style={{ transform: `translateY(${row * -5}px)` }}>
          <BowlingPin index={n} topple={strike} accent={accent} level={level} />
        </div>
      ))}
    </div>
  );
}

function BallWithTrail({ accent, level = 3 }: { accent: Accent; level?: number }) {
  if (level < 3) return null;
  return (
    <>
      {/* Ударная волна при попадании в кегли */}
      <motion.div
        className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 pointer-events-none z-20"
        style={{ borderColor: accent.color, width: 120, height: 120 }}
        animate={{ scale: [0.2, 3.2], opacity: [0, 0.9, 0] }}
        transition={{ duration: 1.1, delay: 0.78, repeat: Infinity, repeatDelay: 1.9, ease: "easeOut" }}
      />
      {/* Катящийся шар со световым шлейфом */}
      <motion.div
        className="absolute bottom-[4%] left-1/2 z-20"
        animate={{ x: ["-50%", "-50%", "-50%"], y: [0, -140, -440], scale: [1, 0.72, 0.34], rotate: [0, 360, 1080] }}
        transition={{ duration: 3.0, repeat: Infinity, ease: "easeIn" }}
      >
        <div
          className="w-[clamp(44px,5.8vw,82px)] aspect-square rounded-full relative shadow-2xl"
          style={{
            background: `radial-gradient(circle at 28% 22%, #ffffff, ${accent.color} 28%, #0c1937 82%)`,
            boxShadow: `0 0 45px rgba(${accent.rgb},.8)`,
          }}
        >
          {/* Три отверстия на шаре */}
          <span className="absolute w-[13%] h-[13%] rounded-full bg-black/60" style={{ top: "22%", left: "40%" }} />
          <span className="absolute w-[13%] h-[13%] rounded-full bg-black/60" style={{ top: "36%", left: "28%" }} />
          <span className="absolute w-[13%] h-[13%] rounded-full bg-black/60" style={{ top: "36%", left: "52%" }} />
          {/* Световой шлейф за шаром */}
          <span
            className="absolute left-1/2 top-[70%] -translate-x-1/2 w-[45%] h-[220%] rounded-full blur-md pointer-events-none"
            style={{ background: `linear-gradient(180deg, rgba(${accent.rgb},0.55), transparent)` }}
          />
        </div>
      </motion.div>
    </>
  );
}

// 5-уровневая динамическая атмосфера экрана ожидания
function StageAtmosphere({
  accent,
  level = 3,
  themeEmoji = "🎳",
}: {
  accent: Accent;
  level?: number;
  themeEmoji?: string;
}) {
  const secRgb = hexToRgb(accent.second);
  const sparks = useMemo(
    () =>
      Array.from({ length: level >= 5 ? 18 : 10 }, (_, i) => ({
        id: i,
        left: `${(i * 5.7 + 4) % 94}%`,
        size: 3 + (i % 4) * 2,
        dur: 4.2 + (i % 5) * 0.9,
        delay: (i % 6) * 0.55,
      })),
    [level]
  );
  const floaters = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => ({
        id: i,
        left: `${10 + i * 16}%`,
        top: `${16 + (i % 3) * 26}%`,
        dur: 6 + i * 1.1,
      })),
    []
  );
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Уровень 1+: Базовый насыщенный градиент темы */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 18% 16%, rgba(${accent.rgb},.26), transparent 48%), radial-gradient(ellipse at 84% 80%, rgba(${secRgb},.22), transparent 52%), linear-gradient(135deg,#050811 0%,#0d1526 52%,#04060b 100%)`,
        }}
      />
      {/* Уровень 4+: Вращающийся клубный прожектор */}
      {level >= 4 && (
        <motion.div
          className="absolute -inset-[45%] opacity-30 will-change-transform"
          style={{
            background: `conic-gradient(from 0deg at 50% 50%, transparent 0deg, rgba(${accent.rgb},0.42) 22deg, transparent 50deg, rgba(${secRgb},0.35) 180deg, transparent 210deg)`,
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
        />
      )}
      {/* Уровень 5+: Встречный лазерный луч */}
      {level >= 5 && (
        <motion.div
          className="absolute -inset-[45%] opacity-20 will-change-transform"
          style={{
            background: `conic-gradient(from 90deg at 50% 50%, transparent 0deg, rgba(${secRgb},0.45) 14deg, transparent 36deg, rgba(${accent.rgb},0.35) 200deg, transparent 225deg)`,
          }}
          animate={{ rotate: -360 }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        />
      )}
      {/* Уровень 2+: Перспективная 3D-дорожка боулинга */}
      {level >= 2 && (
        <motion.div
          className="absolute inset-x-[-18%] bottom-[-10%] h-[52%] opacity-25"
          style={{
            backgroundImage: `linear-gradient(rgba(${accent.rgb},0.36) 1px, transparent 1px), linear-gradient(90deg, rgba(${accent.rgb},0.36) 1px, transparent 1px)`,
            backgroundSize: "52px 52px",
            transform: "perspective(520px) rotateX(62deg)",
            transformOrigin: "bottom center",
          }}
          animate={level >= 3 ? { backgroundPositionY: ["0px", "52px"] } : undefined}
          transition={{ duration: 1.35, repeat: Infinity, ease: "linear" }}
        />
      )}
      {/* Уровень 4+: Восходящие искры и огни */}
      {level >= 4 &&
        sparks.map((sp) => (
          <motion.span
            key={sp.id}
            className="absolute bottom-[-16px] rounded-full"
            style={{
              left: sp.left,
              width: sp.size,
              height: sp.size,
              backgroundColor: sp.id % 2 === 0 ? accent.color : accent.second,
              boxShadow: `0 0 12px ${sp.id % 2 === 0 ? accent.color : accent.second}`,
            }}
            animate={{ y: [0, -680], opacity: [0, 0.9, 0], scale: [0.7, 1.25, 0.5] }}
            transition={{ duration: sp.dur, delay: sp.delay, repeat: Infinity, ease: "easeOut" }}
          />
        ))}
      {/* Уровень 5+: Парящие тематические эмблемы на заднем плане */}
      {level >= 5 &&
        floaters.map((fl) => (
          <motion.span
            key={fl.id}
            className="absolute text-3xl md:text-5xl opacity-15 select-none"
            style={{ left: fl.left, top: fl.top }}
            animate={{ y: [0, -24, 0], rotate: [-8, 8, -8], scale: [0.95, 1.08, 0.95] }}
            transition={{ duration: fl.dur, repeat: Infinity, ease: "easeInOut" }}
          >
            {themeEmoji}
          </motion.span>
        ))}
    </div>
  );
}

function Clock({ date, accent }: { date: Date; accent: Accent }) {
  return (
    <div className="font-mono tabular-nums tracking-tight" style={{ textShadow: `0 0 30px rgba(${accent.rgb},.4)` }}>
      {date.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}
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
  currency = "₽",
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
  currency?: string;
}) {
  const [clubRecords, setClubRecords] = useState<{ name: string; score: number; date?: string }[]>([]);
  const [tariffs, setTariffs] = useState<{ id: string; name: string; price: number }[]>([]);

  useEffect(() => {
    let alive = true;
    const loadHallData = async () => {
      try {
        const [rRec, rTar] = await Promise.all([
          fetch("/api/club/records").then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch("/api/tariffs").then((r) => (r.ok ? r.json() : null)).catch(() => null),
        ]);
        if (!alive) return;
        const best = rRec?.records?.best || rRec?.best || [];
        if (Array.isArray(best)) setClubRecords(best.slice(0, 5));
        const tList = rTar?.tariffs || [];
        if (Array.isArray(tList)) setTariffs(tList.slice(0, 4));
      } catch {}
    };
    loadHallData();
    const iv = setInterval(loadHallData, 60000);
    return () => { alive = false; clearInterval(iv); };
  }, []);

  const scenes = useMemo(() => {
    if (standbyMode === "eco") return [4];
    if (standbyMode === "rules") return [5, 6, 7];
    if (standbyMode === "promo") {
      const base = [0, 1, 2];
      if (tariffs.length > 0) base.splice(1, 0, 9);
      if (clubRecords.length > 0) base.splice(2, 0, 8);
      return base;
    }
    const all = [0, 1, 2, 3, 4, 5, 6, 7];
    if (tariffs.length > 0) all.splice(1, 0, 9);     // Продающие тарифы сразу вторым слайдом
    if (clubRecords.length > 0) all.splice(3, 0, 8); // Рекорды клуба
    return all;
  }, [standbyMode, clubRecords.length, tariffs.length]);

  const [scene, setScene] = useState(() => scenes[(Number(laneId || 1) - 1) % scenes.length] ?? 0);
  const [ctaIdx, setCtaIdx] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const accent = accentFor(activeThemeId);
  const conf = IDLE_THEMES[activeThemeId] || IDLE_THEMES["modern-dark"];
  const pluginMeta = PLUGIN_THEMES[activeThemeId];
  const themeEmoji = conf.emoji || pluginMeta?.emoji || "🎳";
  const themeName = pluginMeta?.name || "";
  const lane = laneId ?? 1;
  const name = clubName || "БОУЛИНГ";
  const ctas = IDLE_CTAS[tone === "adult" ? "adult" : tone === "kids" ? "kids" : "standard"] || IDLE_CTAS.standard;
  const durSec = Math.max(5, Number(slideSec) || 9);
  const effLevel = Math.max(1, Math.min(5, Number(quality) || 3));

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
    }, durSec * 1000);
    const ticker = setInterval(() => {
      setNow(new Date());
      setOffset(
        burnInProtection
          ? { x: Math.round((Math.random() - 0.5) * 18), y: Math.round((Math.random() - 0.5) * 12) }
          : { x: 0, y: 0 }
      );
    }, 20000);
    return () => {
      clearInterval(slide);
      clearInterval(ticker);
    };
  }, [scenes, durSec, burnInProtection, ctas.length]);

  const isEcoScene = scene === 4;
  const cta = ctas[ctaIdx % ctas.length] || "СДЕЛАЙ СВОЙ СТРАЙК";
  const laneTag = `ДОРОЖКА ${String(lane).padStart(2, "0")}`;

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#04060b] text-white select-none">
      <StageAtmosphere accent={accent} level={isEcoScene ? 1 : effLevel} themeEmoji={themeEmoji} />

      {/* Прогресс-полоса смены слайда сверху */}
      <div className="absolute top-0 left-0 right-0 h-[4px] z-50 bg-white/10 overflow-hidden">
        <motion.div
          key={`bar-${scene}-${ctaIdx}`}
          className="h-full"
          style={{ background: `linear-gradient(90deg, ${accent.color}, ${accent.second})` }}
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: durSec, ease: "linear" }}
        />
      </div>

      <motion.div
        className="relative z-10 w-full h-full flex flex-col justify-between px-[clamp(16px,2.8vw,44px)] py-[clamp(12px,2vh,26px)] box-border overflow-hidden"
        animate={{ x: offset.x, y: offset.y }}
        transition={{ duration: 1.2 }}
      >
        {/* Верхняя панель статуса, темы, уровня FX и часов */}
        <header className="flex items-center justify-between gap-4 text-white/85">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border text-xs md:text-base font-black tracking-[0.2em] uppercase"
              style={{
                borderColor: `rgba(${accent.rgb},0.55)`,
                background: `rgba(${accent.rgb},0.14)`,
                boxShadow: effLevel >= 3 ? `0 0 20px rgba(${accent.rgb},0.3)` : undefined,
              }}
            >
              <span className="size-2.5 rounded-full animate-pulse" style={{ background: accent.color }} />
              <span className="truncate">{laneTag} · СВОБОДНА</span>
            </span>
            {themeName && (
              <span
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider bg-slate-900/60"
                style={{ borderColor: `rgba(${accent.rgb},0.3)`, color: accent.color }}
              >
                <span>{themeEmoji}</span>
                <span>{themeName}</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span
              className="hidden md:inline-flex px-2.5 py-0.5 rounded-full border text-[10px] font-black uppercase tracking-widest"
              style={{ borderColor: `rgba(${accent.rgb},0.35)`, color: accent.color }}
            >
              FX {effLevel}/5
            </span>
            <div className="text-[clamp(14px,1.8vw,24px)] font-black">
              <Clock date={now} accent={accent} />
            </div>
          </div>
        </header>

        {/* Индикаторы сцен */}
        <div className="flex items-center justify-center gap-2 py-1">
          {scenes.map((scId) => (
            <span
              key={scId}
              className="h-1.5 rounded-full transition-all duration-300"
              style={{
                width: scId === scene ? "28px" : "7px",
                backgroundColor: scId === scene ? accent.color : "rgba(255,255,255,0.22)",
              }}
            />
          ))}
        </div>

        {/* Центральная сцена */}
        <main className="flex-1 min-h-0 flex items-center justify-center relative">
          <AnimatePresence mode="wait">
            {/* СЦЕНА 0: ПРИВЕТСТВИЕ, ТЕМАТИЧЕСКИЙ МЕДАЛЬОН И 10 КЕГЛЬ */}
            {scene === 0 && (
              <motion.section
                key="welcome"
                className="w-full text-center flex flex-col items-center"
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.5 }}
              >
                <LogoInline settings={{ clubLogo }} />
                <div
                  className="inline-flex items-center gap-2.5 px-5 py-1.5 rounded-full border mb-3"
                  style={{
                    borderColor: `rgba(${accent.rgb},0.5)`,
                    background: `rgba(${accent.rgb},0.14)`,
                    boxShadow: effLevel >= 4 ? `0 0 28px rgba(${accent.rgb},0.35)` : undefined,
                  }}
                >
                  <span className="text-xl md:text-2xl">{themeEmoji}</span>
                  <span className="text-xs md:text-base font-black tracking-[0.26em] uppercase" style={{ color: accent.color }}>
                    {conf.phase2 || "ДОБРО ПОЖАЛОВАТЬ В ИГРУ"}
                  </span>
                </div>
                <h1
                  className={`font-black leading-[.94] uppercase text-[clamp(34px,min(7vw,10.5vh),108px)] bg-gradient-to-r ${accent.gradient} text-transparent bg-clip-text`}
                >
                  {name}
                </h1>
                <div className="mt-4">
                  <PinRack accent={accent} level={effLevel} />
                </div>
                <div
                  className="mt-5 inline-flex items-center gap-3 px-6 py-2 rounded-2xl border bg-slate-900/75"
                  style={{ borderColor: `rgba(${accent.rgb},0.4)` }}
                >
                  <span className="text-xl md:text-2xl">🎳</span>
                  <span className="text-sm md:text-lg font-black uppercase tracking-[0.25em]">
                    {laneTag} <span style={{ color: accent.color }}>· ГОТОВА К БРОСКУ!</span>
                  </span>
                </div>
              </motion.section>
            )}

            {/* СЦЕНА 1: КИНЕМАТОГРАФИЧЕСКИЙ ПРОДАЮЩИЙ ПОСТЕР */}
            {scene === 1 && (
              <motion.section
                key="poster"
                className="text-center w-full flex flex-col items-center"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.04 }}
                transition={{ duration: 0.55 }}
              >
                <motion.div
                  className="text-[clamp(52px,7.5vw,98px)] mb-2 drop-shadow-[0_12px_28px_rgba(0,0,0,0.65)]"
                  animate={effLevel >= 3 ? { scale: [1, 1.1, 1], rotate: [-4, 4, -4] } : undefined}
                  transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                >
                  {themeEmoji}
                </motion.div>
                <div
                  className="inline-flex px-5 py-1.5 rounded-full border text-xs md:text-base tracking-[.3em] uppercase mb-3 font-black"
                  style={{ borderColor: `rgba(${accent.rgb},.5)`, background: `rgba(${accent.rgb},.12)`, color: accent.color }}
                >
                  <span>Твоя лучшая партия начинается прямо сейчас</span>
                </div>
                <h1 className={`text-[clamp(44px,9.2vw,148px)] font-black leading-none uppercase bg-gradient-to-r ${accent.gradient} text-transparent bg-clip-text`}>
                  {name}
                </h1>
                <div className="w-40 h-1.5 mx-auto my-5 rounded-full" style={{ background: `linear-gradient(90deg, ${accent.color}, ${accent.second})` }} />
                <div className="text-sm md:text-xl font-bold uppercase tracking-[0.35em] text-white/75">КАТИ. ВЫБИВАЙ СТРАЙК. ПОБЕЖДАЙ.</div>
              </motion.section>
            )}

            {/* СЦЕНА 2: КАТЯЩИЙСЯ ШАР И РАЗЛЁТ 10 КЕГЛЬ */}
            {scene === 2 && (
              <motion.section
                key="strike"
                className="w-full h-full flex flex-col items-center justify-center relative"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div
                  className="absolute inset-x-0 bottom-0 h-[66%]"
                  style={{
                    background: `linear-gradient(0deg,rgba(${accent.rgb},.18),transparent)`,
                    clipPath: "polygon(18% 0,82% 0,100% 100%,0 100%)",
                  }}
                />
                <div className="text-xs md:text-base font-bold uppercase tracking-[0.35em] text-white/70 z-30">ГОТОВ К ИДЕАЛЬНОЙ ИГРЕ?</div>
                <h2
                  className="font-black text-[clamp(42px,min(8.5vw,11.5vh),118px)] uppercase leading-none mt-1 z-30 italic"
                  style={{ color: accent.color, textShadow: `0 0 45px rgba(${accent.rgb},.5)` }}
                >
                  STRIKE!
                </h2>
                <div className="mt-6 z-10">
                  <PinRack strike={effLevel >= 3} accent={accent} level={effLevel} />
                </div>
                {effLevel >= 3 && <BallWithTrail accent={accent} level={effLevel} />}
                {/* Уровень 5+: Золотой салют частиц на STRIKE! */}
                {effLevel >= 5 && (
                  <div className="absolute inset-0 pointer-events-none z-20">
                    {Array.from({ length: 14 }, (_, i) => (
                      <motion.span
                        key={i}
                        className="absolute left-1/2 top-[42%] w-2 h-2 rounded-full"
                        style={{ backgroundColor: i % 2 ? "#fde047" : accent.color, boxShadow: `0 0 10px #fde047` }}
                        animate={{
                          x: [0, Math.cos((i / 14) * Math.PI * 2) * 260],
                          y: [0, Math.sin((i / 14) * Math.PI * 2) * 200],
                          opacity: [0, 1, 0],
                          scale: [0.4, 1.2, 0.3],
                        }}
                        transition={{ duration: 1.4, delay: 0.85, repeat: Infinity, repeatDelay: 1.6, ease: "easeOut" }}
                      />
                    ))}
                  </div>
                )}
              </motion.section>
            )}

            {/* СЦЕНА 3: БЫСТРЫЙ СТАРТ — 3 ШАГА ДО СТРАЙКА */}
            {scene === 3 && (
              <motion.section
                key="steps"
                className="w-full max-w-5xl"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
              >
                <div className="text-center text-xs md:text-sm font-bold uppercase tracking-[0.3em] text-white/60 mb-1">ИГРАЙ КАК ЧЕМПИОН</div>
                <h2 className="text-center text-[clamp(26px,4.5vw,56px)] font-black uppercase mb-6">
                  3 ШАГА <span style={{ color: accent.color }}>ДО СТРАЙКА</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { num: "01", title: "ВЫБЕРИ ШАР", desc: "Подбери шар комфортного веса (6–16 фунтов)" },
                    { num: "02", title: "ЦЕЛЬСЯ", desc: "Дождись зелёного сигнала и выбери линию" },
                    { num: "03", title: "БРОСАЙ!", desc: "Плавный разбег и точный бросок в карман" },
                  ].map((st, idx) => (
                    <motion.div
                      key={st.num}
                      initial={effLevel >= 3 ? { opacity: 0, y: 20 } : undefined}
                      animate={effLevel >= 3 ? { opacity: 1, y: 0 } : undefined}
                      transition={{ delay: idx * 0.12 }}
                      className="rounded-2xl md:rounded-3xl border-2 bg-slate-900/80 p-[clamp(16px,2.4vw,30px)] text-center shadow-xl"
                      style={{
                        borderColor: `rgba(${accent.rgb},0.42)`,
                        boxShadow: effLevel >= 4 ? `0 12px 35px rgba(${accent.rgb},0.16)` : undefined,
                      }}
                    >
                      <div className="font-black text-[clamp(30px,min(4.8vw,6.8vh),66px)] leading-none mb-2" style={{ color: accent.color }}>
                        {st.num}
                      </div>
                      <div className="font-black uppercase text-lg md:text-xl mb-1">{st.title}</div>
                      <div className="text-sm md:text-base text-white/70">{st.desc}</div>
                    </motion.div>
                  ))}
                </div>
              </motion.section>
            )}

            {/* СЦЕНА 4: ЭКО-РЕЖИМ С КРУПНЫМИ ЧАСАМИ */}
            {scene === 4 && (
              <motion.section
                key="eco"
                className="text-center flex flex-col items-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="text-[clamp(40px,6vw,80px)] leading-none mb-2">{themeEmoji}</div>
                <div className="text-xs md:text-sm font-bold uppercase tracking-[0.3em] text-white/60 mb-3">{laneTag} · ЭКО-РЕЖИМ ОЖИДАНИЯ</div>
                <div className="font-mono font-black text-[clamp(64px,15vw,210px)] leading-none" style={{ color: accent.color }}>
                  <Clock date={now} accent={accent} />
                </div>
                <div className="mt-4 text-xl md:text-3xl font-black uppercase tracking-wider">{name}</div>
                <div className="mt-2 text-sm md:text-base text-white/60 uppercase tracking-widest">{conf.phase2 || "ПРИЯТНОЙ ИГРЫ · ЖДЁМ ВАС"}</div>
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
                <h2 className="text-[clamp(26px,4.5vw,56px)] font-black uppercase mb-5">
                  🎳 КАК СЧИТАЮТСЯ <span style={{ color: accent.color }}>ОЧКИ</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                  {[
                    { badge: "10 ФРЕЙМОВ", icon: "📋", title: "Структура партии", desc: "В каждом из 10 фреймов у игрока 2 броска. В 10-м фрейме при страйке или спэре даётся бонусный 3-й бросок." },
                    { badge: "X · СТРАЙК", icon: "⚡", title: "Все 10 кегль первым шаром", desc: "10 очков плюс бонус за два следующих броска. Серия из 12 страйков даёт максимум — 300 очков!" },
                    { badge: "/ · СПЭР", icon: "🎯", title: "Все 10 кегль за два броска", desc: "10 очков плюс очки за следующий первый бросок в новом фрейме." },
                    { badge: "F · ЗАСТУП", icon: "🚫", title: "Пересечение линии фола", desc: "Бросок засчитывается как 0 сбитых кегль. При заступе на первом броске кегли выставляются заново." },
                  ].map((rule) => (
                    <div
                      key={rule.badge}
                      className="bg-slate-900/80 border rounded-2xl p-4 shadow-xl text-left flex gap-4 items-start"
                      style={{ borderColor: `rgba(${accent.rgb},0.35)` }}
                    >
                      <div className="text-3xl md:text-4xl shrink-0">{rule.icon}</div>
                      <div>
                        <span
                          className="inline-block px-3 py-0.5 rounded-full border font-mono text-xs md:text-sm font-black mb-1.5"
                          style={{
                            borderColor: `rgba(${accent.rgb},0.55)`,
                            background: `rgba(${accent.rgb},0.16)`,
                            color: accent.color,
                          }}
                        >
                          {rule.badge}
                        </span>
                        <div className="font-black uppercase text-base md:text-lg">{rule.title}</div>
                        <div className="text-sm md:text-base text-white/70">{rule.desc}</div>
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
                <h2 className="text-[clamp(26px,4.5vw,56px)] font-black uppercase mb-5">
                  🛡️ ПРАВИЛА <span style={{ color: accent.color }}>ПОВЕДЕНИЯ</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                  {[
                    { icon: "👟", title: "Только в сменной обуви", desc: "Выход в зону разбега разрешён строго в специальной обуви для боулинга со скользящей подошвой." },
                    { icon: "🤝", title: "Уступите игроку справа", desc: "Если вы и сосед на дорожке справа вышли на линию броска одновременно — первым бросает игрок справа." },
                    { icon: "⚠️", title: "Не переступайте линию фола", desc: "Покрытие дорожки за линией натёрто маслом — выход на дорожку крайне травмоопасен." },
                    { icon: "🧹", title: "Дождитесь подъёма грабель", desc: "Не катите шар, пока пинсеттер не выставил кегли и не поднял защитные грабли." },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="bg-slate-900/80 border rounded-2xl p-4 shadow-xl flex items-start gap-4 text-left"
                      style={{ borderColor: `rgba(${accent.rgb},0.35)` }}
                    >
                      <div className="text-3xl md:text-4xl shrink-0">{item.icon}</div>
                      <div>
                        <div className="font-black uppercase text-base md:text-lg mb-1">{item.title}</div>
                        <div className="text-sm md:text-base text-white/70">{item.desc}</div>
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
                <h2 className="text-[clamp(26px,4.5vw,56px)] font-black uppercase mb-5">
                  💡 КАК ВЫБИТЬ <span style={{ color: accent.color }}>СТРАЙК</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { num: "6–16", unit: "фунтов", title: "Вес шара по силам", desc: "Оптимальный вес — около 10% от веса игрока. Слишком лёгкий шар отскакивает от кегль." },
                    { num: "3", unit: "пальца", title: "Правильный хват", desc: "Большой палец входит свободно до основания, средний и безымянный — до второй фаланги." },
                    { num: "1–3", unit: "карман", title: "Цельтесь в «карман»", desc: "Для правши лучший удар — между 1-й и 3-й кеглей, для левши — между 1-й и 2-й." },
                  ].map((tip) => (
                    <div
                      key={tip.title}
                      className="bg-slate-900/80 border rounded-2xl p-5 shadow-xl text-center"
                      style={{ borderColor: `rgba(${accent.rgb},0.38)` }}
                    >
                      <div className="flex items-baseline justify-center gap-2 mb-2">
                        <span className="font-mono text-[clamp(26px,min(3.4vw,4.5vh),44px)] font-black leading-none" style={{ color: accent.color }}>
                          {tip.num}
                        </span>
                        <span className="text-xs uppercase tracking-widest text-white/60">{tip.unit}</span>
                      </div>
                      <div className="font-black uppercase text-lg mb-1">{tip.title}</div>
                      <div className="text-sm md:text-base text-white/70">{tip.desc}</div>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}

            {/* СЦЕНА 8: ЗАЛ СЛАВЫ · РЕКОРДЫ КЛУБА */}
            {scene === 8 && (
              <motion.section
                key="records"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.03 }}
                className="w-[95%] max-w-4xl text-center"
              >
                <div className="text-xs md:text-sm font-bold uppercase tracking-[0.3em] text-white/60 mb-1">СМОЖЕШЬ ПОБИТЬ РЕКОРД ЗАЛА?</div>
                <h2 className="text-[clamp(26px,4.5vw,56px)] font-black uppercase mb-5">
                  🏆 ЗАЛ СЛАВЫ <span style={{ color: accent.color }}>КЛУБА</span>
                </h2>
                <div
                  className="rounded-3xl bg-slate-900/85 border-2 p-4 md:p-6 space-y-2.5 shadow-2xl"
                  style={{
                    borderColor: `rgba(${accent.rgb},0.5)`,
                    boxShadow: effLevel >= 4 ? `0 0 45px rgba(${accent.rgb},0.22)` : undefined,
                  }}
                >
                  {clubRecords.slice(0, 5).map((rec, idx) => (
                    <motion.div
                      key={`${rec.name}-${idx}`}
                      initial={effLevel >= 3 ? { opacity: 0, x: -24 } : undefined}
                      animate={effLevel >= 3 ? { opacity: 1, x: 0 } : undefined}
                      transition={{ delay: idx * 0.08 }}
                      className="flex items-center justify-between px-4 py-3 rounded-2xl border"
                      style={{
                        borderColor: idx === 0 ? `rgba(${accent.rgb},0.55)` : "rgba(255,255,255,0.06)",
                        backgroundColor: idx === 0 ? `rgba(${accent.rgb},0.20)` : "rgba(255,255,255,0.04)",
                      }}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <span className="text-2xl md:text-3xl w-10 text-center shrink-0">
                          {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`}
                        </span>
                        <span className="text-lg md:text-2xl font-black uppercase truncate">{rec.name}</span>
                      </div>
                      <span className="text-2xl md:text-4xl font-mono font-black tabular-nums shrink-0" style={{ color: accent.color }}>
                        {rec.score}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </motion.section>
            )}

            {/* СЦЕНА 9: ПРОДАЮЩАЯ ВИТРИНА ТАРИФОВ */}
            {scene === 9 && (
              <motion.section
                key="tariffs"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="w-[95%] max-w-5xl text-center"
              >
                <div className="text-xs md:text-sm font-bold uppercase tracking-[0.3em] text-white/60 mb-1">ДОРОЖКА ОТКРЫТА ДЛЯ БРОНИРОВАНИЯ</div>
                <h2 className="text-[clamp(26px,4.5vw,56px)] font-black uppercase mb-5">
                  🎟️ ТАРИФЫ <span style={{ color: accent.color }}>НА ИГРУ</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {tariffs.map((t, idx) => (
                    <motion.div
                      key={t.id}
                      initial={effLevel >= 3 ? { opacity: 0, scale: 0.94 } : undefined}
                      animate={effLevel >= 3 ? { opacity: 1, scale: 1 } : undefined}
                      transition={{ delay: idx * 0.1 }}
                      className="relative rounded-3xl bg-slate-900/85 border-2 p-6 flex items-center justify-between gap-4 shadow-2xl overflow-hidden"
                      style={{
                        borderColor: idx === 0 ? accent.color : `rgba(${accent.rgb},0.35)`,
                        boxShadow: idx === 0 && effLevel >= 4 ? `0 0 35px rgba(${accent.rgb},0.28)` : undefined,
                      }}
                    >
                      {idx === 0 && (
                        <span
                          className="absolute top-0 right-0 px-3 py-0.5 text-[10px] font-black uppercase tracking-widest rounded-bl-xl text-slate-950"
                          style={{ backgroundColor: accent.color }}
                        >
                          🔥 ПОПУЛЯРНЫЙ
                        </span>
                      )}
                      <div className="text-left min-w-0">
                        <div className="text-[10px] uppercase tracking-widest text-white/50">Тариф дорожки</div>
                        <div className="text-lg md:text-2xl font-black uppercase truncate">{t.name}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-2xl md:text-4xl font-mono font-black tabular-nums" style={{ color: accent.color }}>
                          {Math.round(Number(t.price) || 0).toLocaleString("ru-RU")} {currency}
                        </div>
                        <div className="text-[10px] uppercase tracking-widest text-white/50">за 1 час</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
                <div className="mt-5 text-sm md:text-lg font-black uppercase tracking-[0.2em] text-white/75">
                  ✨ ДЛЯ ЗАПУСКА ДОРОЖКИ ОБРАТИТЕСЬ К АДМИНИСТРАТОРУ
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </main>

        {/* Нижняя продающая строка */}
        <footer className="flex items-center justify-between gap-4 pt-2">
          <div className="hidden md:block text-[10px] font-bold uppercase tracking-[0.3em] text-white/45">БОУЛИНГ · ДРАЙВ · ДРУЗЬЯ</div>
          <motion.div
            key={cta}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto text-[clamp(15px,2.2vw,32px)] font-black uppercase tracking-wide text-center"
            style={{ color: accent.color, textShadow: effLevel >= 3 ? `0 0 24px rgba(${accent.rgb},0.45)` : undefined }}
          >
            {cta}
          </motion.div>
          <div className="hidden md:block text-[10px] font-bold uppercase tracking-[0.3em] text-white/45">{laneTag} — СВОБОДНА</div>
        </footer>
      </motion.div>
    </div>
  );
}

export function SleepShow({
  clubName,
  clubLogo,
  laneId,
  activeThemeId = "modern-dark",
  quality = 3,
}: {
  clubName?: string;
  clubLogo?: any;
  laneId?: number;
  activeThemeId?: string;
  quality?: number;
}) {
  const [now, setNow] = useState(() => new Date());
  const [shift, setShift] = useState({ x: 0, y: 0 });
  const accent = accentFor(activeThemeId);
  const conf = IDLE_THEMES[activeThemeId] || IDLE_THEMES["modern-dark"];
  const pluginMeta = PLUGIN_THEMES[activeThemeId];
  const themeEmoji = conf.emoji || pluginMeta?.emoji || "🎳";
  const laneTag = `ДОРОЖКА ${String(laneId || 1).padStart(2, "0")}`;
  const effLevel = Math.max(1, Math.min(5, Number(quality) || 3));

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
      setShift({
        x: Math.round((Math.random() - 0.5) * 24),
        y: Math.round((Math.random() - 0.5) * 16),
      });
    }, 20000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#03050a] text-white select-none flex items-center justify-center">
      <StageAtmosphere accent={accent} level={Math.min(3, effLevel)} themeEmoji={themeEmoji} />
      <div
        className="absolute top-0 left-0 right-0 h-[3px] opacity-75"
        style={{ background: `linear-gradient(90deg,transparent,${accent.color},${accent.second},transparent)` }}
      />
      <motion.div
        className="relative z-10 text-center px-6 flex flex-col items-center max-w-4xl"
        animate={{ x: shift.x, y: shift.y }}
        transition={{ duration: 1.5 }}
      >
        <LogoInline settings={{ clubLogo }} />
        <div
          className="inline-flex items-center gap-2.5 px-5 py-1.5 rounded-full border mb-4"
          style={{
            borderColor: `rgba(${accent.rgb},0.45)`,
            background: `rgba(${accent.rgb},0.12)`,
            boxShadow: effLevel >= 3 ? `0 0 25px rgba(${accent.rgb},0.28)` : undefined,
          }}
        >
          <span className="relative inline-flex items-center justify-center text-xl">
            {effLevel >= 3 && (
              <motion.span
                className="absolute -inset-2 rounded-full border pointer-events-none"
                style={{ borderColor: accent.color }}
                animate={{ scale: [1, 1.25, 1], opacity: [0.7, 0.15, 0.7] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              />
            )}
            {themeEmoji}
          </span>
          <span className="text-xs md:text-base font-black uppercase tracking-[0.28em]" style={{ color: accent.color }}>
            {laneTag} · СВОБОДНА
          </span>
        </div>
        <div
          className="font-mono text-[clamp(68px,min(17vw,25vh),220px)] font-black leading-none tracking-tight"
          style={{ color: accent.color }}
        >
          <Clock date={now} accent={accent} />
        </div>
        <h2 className={`text-3xl md:text-5xl font-black uppercase tracking-tight mt-5 bg-gradient-to-r ${accent.gradient} text-transparent bg-clip-text`}>
          {clubName || "БОУЛИНГ"}
        </h2>
        <div className="mt-6">
          <PinRack accent={accent} level={Math.min(2, effLevel)} />
        </div>
        <div className="mt-3 text-xs md:text-sm uppercase tracking-[0.25em] text-white/55">
          {conf.phase2 || "💤 ЭКО-РЕЖИМ ОЖИДАНИЯ · ОБРАТИТЕСЬ К АДМИНИСТРАТОРУ"}
        </div>
      </motion.div>
    </div>
  );
}
