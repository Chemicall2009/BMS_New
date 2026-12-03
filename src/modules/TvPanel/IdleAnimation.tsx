import { PLUGIN_THEMES } from "../../themes";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";

export type IdleThemeStyle = {
  bgClass: string;
  textClass: string;
  ballClass: string;
  emoji: string;
  deco: React.ReactNode;
  phase2?: string;
};

const radial = (from: string) => (
  <div className={`absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] ${from}`} />
);
const stripes = (cls: string) => (
  <div className={`absolute inset-0 ${cls}`} />
);

export const IDLE_THEMES: Record<string, IdleThemeStyle> = {
  "modern-dark":    { bgClass: "bg-slate-950", textClass: "text-cyan-300", ballClass: "bg-blue-600/30 border-2 border-blue-400", emoji: "🎳", deco: radial("from-blue-900/30 via-slate-950 to-black"), phase2: "ВРЕМЯ ВЫБИТЬ СТРАЙК!" },
  "classic-wood":   { bgClass: "bg-[#2a1b0a]", textClass: "text-amber-200 font-serif", ballClass: "bg-amber-700/30 border-2 border-amber-500", emoji: "🎳", deco: stripes("bg-[repeating-linear-gradient(90deg,transparent,transparent_40px,rgba(0,0,0,0.3)_40px,rgba(0,0,0,0.3)_42px)]"), phase2: "КЛАССИКА БОУЛИНГА!" },
  "neon-night":     { bgClass: "bg-black", textClass: "text-fuchsia-400", ballClass: "bg-fuchsia-600/30 border-2 border-fuchsia-500", emoji: "⚡", deco: radial("from-fuchsia-900/40 via-black to-black"), phase2: "НОЧНОЙ ДРАЙВ!" },
  "cyber-neon":     { bgClass: "bg-[#050818]", textClass: "text-cyan-300 font-mono", ballClass: "bg-cyan-600/30 border-2 border-cyan-400", emoji: "⚡", deco: stripes("bg-[linear-gradient(rgba(34,211,238,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.1)_1px,transparent_1px)] bg-[size:30px_30px]"), phase2: "КИБЕР-АРЕНА ОТКРЫТА!" },
  "cosmic":         { bgClass: "bg-[#020617]", textClass: "text-indigo-300", ballClass: "bg-indigo-600/30 border-2 border-indigo-400", emoji: "🚀", deco: radial("from-indigo-900/40 via-transparent to-transparent"), phase2: "ЗАПУСК НА ОРБИТУ!" },
  "ocean":          { bgClass: "bg-[#083344]", textClass: "text-cyan-200", ballClass: "bg-cyan-600/30 border-2 border-cyan-400", emoji: "🌊", deco: radial("from-cyan-900/40 via-transparent to-transparent"), phase2: "ПОЙМАЙ ВОЛНУ СТРАЙКОВ!" },
  "kids-pop":       { bgClass: "bg-gradient-to-br from-pink-300 to-yellow-200", textClass: "text-pink-700 font-black", ballClass: "bg-white/60 border-2 border-pink-400", emoji: "🌈", deco: radial("from-white/30 to-transparent"), phase2: "ПОГНАЛИ КАТАТЬ!" },
  "kids-cartoon":   { bgClass: "bg-gradient-to-b from-sky-300 to-yellow-200", textClass: "text-orange-700 font-black", ballClass: "bg-white/60 border-2 border-orange-400", emoji: "🦄", deco: radial("from-white/35 to-transparent"), phase2: "ВЕСЁЛЫЙ БОУЛИНГ!" },
  "cartoon-modern": { bgClass: "bg-gradient-to-br from-[#FFF5E1] via-[#FFE0F0] to-[#E0F7FF]", textClass: "text-[#FF3D7F] font-black", ballClass: "bg-white border-2 border-[#FF3D7F]", emoji: "🎨", deco: radial("from-[#FF6B9D]/20 to-transparent"), phase2: "ВРЕМЯ СУПЕР-ИГРЫ!" },
  "minecraft":      { bgClass: "bg-[#27272A]", textClass: "text-[#AEEA00] font-mono uppercase", ballClass: "bg-[#558B2F]/50 border-4 border-black", emoji: "⛏️", deco: stripes("bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:20px_20px]"), phase2: "ДОБЫВАЕМ АЛМАЗНЫЙ СТРАЙК!" },
  "russia":         { bgClass: "bg-white", textClass: "text-[#0039A6] font-sans", ballClass: "bg-white/90 border-2 border-[#D52B1E]", emoji: "🪆", deco: <><div className="absolute top-[33%] w-full h-[33%] bg-[#0039A6]/10" /><div className="absolute bottom-0 w-full h-[33%] bg-[#D52B1E]/10" /></>, phase2: "ВПЕРЁД К ПОБЕДЕ!" },
  "matrix-green":   { bgClass: "bg-black", textClass: "text-green-400 font-mono", ballClass: "bg-green-900/50 border-2 border-green-500", emoji: "💊", deco: stripes("bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(0,255,0,0.1)_2px,rgba(0,255,0,0.1)_4px)]"), phase2: "СЛЕДУЙ ЗА БЕЛЫМ ШАРОМ…" },
  "pro-league":     { bgClass: "bg-slate-100", textClass: "text-slate-800 font-sans", ballClass: "bg-white border-2 border-slate-300 shadow-md", emoji: "🏆", deco: radial("from-white to-slate-200"), phase2: "ТУРНИРНАЯ АРЕНА!" },
  "minimal-light":  { bgClass: "bg-slate-50", textClass: "text-slate-900 font-sans", ballClass: "bg-white border border-slate-200 shadow-sm", emoji: "⚪", deco: radial("from-white to-slate-100"), phase2: "ТОЧНОСТЬ И СТИЛЬ!" },
  "retro-8bit":     { bgClass: "bg-black", textClass: "text-green-400 font-mono tracking-widest", ballClass: "bg-transparent border-4 border-green-400", emoji: "👾", deco: stripes("bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(255,255,255,0.08)_2px,rgba(255,255,255,0.08)_4px)]"), phase2: "НАЖМИ СТАРТ!" },
  "royal-gold":     { bgClass: "bg-[#0b0805]", textClass: "text-amber-300 font-serif tracking-widest", ballClass: "bg-amber-900/30 border-2 border-amber-500", emoji: "👑", deco: radial("from-amber-900/25 via-[#0b0805] to-black"), phase2: "КОРОЛЕВСКАЯ ПАРТИЯ!" },
  "handoff":        { bgClass: "bg-[#0C7C3F]", textClass: "text-yellow-300 font-sans", ballClass: "bg-green-800/50 border-2 border-yellow-400", emoji: "⚽", deco: stripes("bg-[linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px]"), phase2: "ЗАБИВАЙ ГОЛЫ!" },
  "lego-classic":   { bgClass: "bg-[#FFF8E7]", textClass: "text-[#0057A8] font-black", ballClass: "bg-[#FFD500] border-2 border-[#1A1A1A]", emoji: "🧱", deco: radial("from-[#E3000B]/15 to-transparent"), phase2: "СОБЕРИ СВОЙ СТРАЙК!" },
  "new-year":       { bgClass: "bg-[#0a0e1a]", textClass: "text-amber-200 font-serif", ballClass: "bg-sky-900/40 border-2 border-sky-300", emoji: "🎄", deco: radial("from-sky-400/20 to-transparent"), phase2: "ПРАЗДНИЧНЫЙ БРОСОК!" },
  "labubu":         { bgClass: "bg-gradient-to-br from-[#2b1810] via-[#4a2c1d] to-[#1f130d]", textClass: "text-[#6ee7b7] font-serif", ballClass: "bg-[#3b2216] border-2 border-[#34d399]", emoji: "🧸", deco: radial("from-emerald-400/20 to-transparent"), phase2: "ПЛЮШЕВЫЙ СТРАЙК!" },
  "popit":          { bgClass: "bg-gradient-to-br from-[#1e1b4b] via-[#311042] to-[#0f172a]", textClass: "text-[#facc15] font-black", ballClass: "bg-[#f43f5e]/30 border-2 border-[#38bdf8]", emoji: "🫧", deco: radial("from-rose-400/25 to-transparent"), phase2: "ЛОПНИ ВСЕ 10 КЕГЛЬ!" },
  "leather":        { bgClass: "bg-[#1a120b]", textClass: "text-[#e6c27a] font-serif", ballClass: "bg-[#2a1b0a] border-2 border-[#c8944a]", emoji: "🥃", deco: stripes("bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(0,0,0,0.2)_10px,rgba(0,0,0,0.2)_12px)]"), phase2: "ВАШ ВЫХОД, СЭР!" },
  "paper":          { bgClass: "bg-[#fafaf9]", textClass: "text-[#78716c] font-serif", ballClass: "bg-white border-2 border-[#a8a29e]", emoji: "📜", deco: radial("from-stone-400/15 to-transparent"), phase2: "ЗАПИШЕМ НОВЫЙ РЕКОРД!" },
  "circuit":        { bgClass: "bg-[#020617]", textClass: "text-[#22d3ee] font-mono", ballClass: "bg-cyan-900/30 border border-cyan-500", emoji: "🔌", deco: stripes("bg-[linear-gradient(rgba(34,211,238,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.1)_1px,transparent_1px)] bg-[size:20px_20px]"), phase2: "ЦЕПЬ ЗАМКНУТА НА СТРАЙК!" },
  "mechanism":      { bgClass: "bg-[#0b0f14]", textClass: "text-[#fbbf24] font-mono", ballClass: "bg-amber-900/30 border-2 border-amber-500", emoji: "⚙️", deco: radial("from-amber-500/15 to-transparent"), phase2: "ЗАПУСКАЕМ МЕХАНИЗМ!" },
  "fixies":         { bgClass: "bg-[#fffbeb]", textClass: "text-[#ea580c] font-sans", ballClass: "bg-[#fed7aa] border-2 border-[#ea580c]", emoji: "🔧", deco: radial("from-orange-500/15 to-transparent"), phase2: "ТЫДЫЩ! ПОРА ИГРАТЬ!" },
  "military":       { bgClass: "bg-[#1c1917]", textClass: "text-[#a3e635] font-mono uppercase", ballClass: "bg-[#3f6212] border-2 border-[#65a30d]", emoji: "🎖️", deco: stripes("bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(0,0,0,0.4)_10px,rgba(0,0,0,0.4)_20px)]"), phase2: "ОГОНЬ ПО КЕГЛЯМ!" },
  "kolobok":        { bgClass: "bg-[#fef08a]", textClass: "text-[#b45309] font-serif font-bold", ballClass: "bg-[#fde047] border-2 border-[#d97706]", emoji: "🥯", deco: radial("from-amber-600/15 to-transparent"), phase2: "КАТИМСЯ К ПОБЕДЕ!" },
  "avatar":         { bgClass: "bg-[#020617]", textClass: "text-[#67e8f9] font-sans", ballClass: "bg-[#0891b2] border-2 border-[#06b6d4]", emoji: "🌿", deco: radial("from-cyan-500/25 to-transparent"), phase2: "ЭЙВА НАПРАВИТ ШАР!" },
  "football":       { bgClass: "bg-gradient-to-br from-[#052e16] via-[#14532d] to-[#022c22]", textClass: "text-[#4ade80] font-black", ballClass: "bg-white/20 border-2 border-white", emoji: "⚽", deco: radial("from-green-500/20 to-transparent"), phase2: "УДАР В ДЕВЯТКУ!" },
  "kuban":          { bgClass: "bg-gradient-to-b from-[#075985] via-[#0369a1] to-[#78350f]", textClass: "text-[#fde047] font-black", ballClass: "bg-[#f59e0b]/30 border-2 border-[#fde047]", emoji: "🌻", deco: radial("from-amber-400/25 to-transparent"), phase2: "КУБАНЬ — ЧЕМПИОН!" },
  "gta6":           { bgClass: "bg-gradient-to-br from-[#190826] via-[#4c0519] to-[#082f49]", textClass: "text-[#00f0ff] font-black italic", ballClass: "bg-[#ff2a85]/30 border-2 border-[#00f0ff]", emoji: "🌴", deco: radial("from-pink-500/25 to-transparent"), phase2: "ВАЙС-СИТИ БОУЛИНГ!" },
  "kill-bill":      { bgClass: "bg-[#facc15]", textClass: "text-[#09090b] font-black uppercase", ballClass: "bg-[#09090b] border-2 border-[#dc2626]", emoji: "⚔️", deco: <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent,transparent_92%,#09090b_92%,#09090b_100%)]" />, phase2: "РЕШАЮЩИЙ УДАР!" },
  "jdm":            { bgClass: "bg-[#090d16]", textClass: "text-[#f87171] font-mono uppercase", ballClass: "bg-[#ef4444]/30 border-2 border-[#ef4444]", emoji: "🏎️", deco: radial("from-red-500/25 to-transparent"), phase2: "НОЧНОЙ ДРИФТ ТОКИО!" },
  "japan":          { bgClass: "bg-[#1e1024]", textClass: "text-[#fbcfe8] font-serif", ballClass: "bg-[#f472b6]/30 border-2 border-[#f472b6]", emoji: "🌸", deco: radial("from-pink-300/20 to-transparent"), phase2: "ПУТЬ САМУРАЯ!" },
  "wot":            { bgClass: "bg-[#1a2216]", textClass: "text-[#fb923c] font-mono uppercase", ballClass: "bg-[#4d7c0f]/40 border-2 border-[#f97316]", emoji: "🪖", deco: radial("from-orange-600/20 to-transparent"), phase2: "К БОЮ ГОТОВ!" },
  "prince-of-persia": { bgClass: "bg-[#231206]", textClass: "text-[#fcd34d] font-serif", ballClass: "bg-[#d97706]/30 border-2 border-[#2dd4bf]", emoji: "⏳", deco: radial("from-amber-500/20 to-transparent"), phase2: "ПЕСКИ ВРЕМЕНИ ЖДУТ!" },
  "mario":          { bgClass: "bg-gradient-to-b from-[#2563eb] to-[#60a5fa]", textClass: "text-[#facc15] font-black uppercase", ballClass: "bg-[#dc2626] border-4 border-white", emoji: "🍄", deco: radial("from-red-500/15 to-transparent"), phase2: "СУПЕР-ИГРА НАЧИНАЕТСЯ!" },
  "mortal-kombat":  { bgClass: "bg-[#090505]", textClass: "text-[#f59e0b] font-serif uppercase", ballClass: "bg-[#991b1b]/50 border-2 border-[#f59e0b]", emoji: "🐉", deco: radial("from-red-600/30 to-transparent"), phase2: "ИСПЫТАЙ СВОЮ СИЛУ!" },
  "zohan":          { bgClass: "bg-gradient-to-br from-[#0284c7] via-[#06b6d4] to-[#be185d]", textClass: "text-[#fde047] font-black italic", ballClass: "bg-[#ec4899]/40 border-2 border-[#fde047]", emoji: "✂️", deco: radial("from-pink-500/35 to-transparent"), phase2: "ШЁЛКОВО-ГЛАДКО! ДИСКО!" },
  "pacman":         { bgClass: "bg-black", textClass: "text-[#facc15] font-mono uppercase", ballClass: "bg-[#facc15]/20 border-4 border-[#2563eb]", emoji: "🟡", deco: <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(37,99,235,0.25),transparent_70%)]" />, phase2: "ИГРОК 1, НА СТАРТ!" },
};

export const IDLE_CTAS: Record<string, string[]> = {
  standard: [
    "ХВАТИТ СМОТРЕТЬ — ПОРА ИГРАТЬ!",
    "ЗАБРОНИРУЙ ДОРОЖКУ ПРЯМО СЕЙЧАС!",
    "ТВОЙ СТРАЙК ЖДЁТ ТЕБЯ!",
    "ЗАЖГИ ШОУ НА ПОЛНУЮ!",
    "КТО ТУТ ЧЕМПИОН? ВЫХОДИ НА ДОРОЖКУ!",
  ],
  kids: [
    "ПОГНАЛИ КАТАТЬ!",
    "КТО СОБЬЁТ БОЛЬШЕ ВСЕХ?!",
    "ЗОВИ РОДИТЕЛЕЙ — ИДЁМ ИГРАТЬ!",
    "ТВОЙ ШАР ЖДЁТ ТЕБЯ!",
    "ПОКАЖИ СВОЙ СУПЕР-БРОСОК!",
  ],
  adult: [
    "НЕ СТОЙ В СТОРОНКЕ — ПОРА КАТАТЬ!",
    "ХВАТИТ СМОТРЕТЬ — ВЫХОДИ НА ДОРОЖКУ!",
    "ПОКАЖИ, НА ЧТО ТЫ СПОСОБЕН!",
    "ТВОЙ СТРАЙК УЖЕ ЗАЖДАЛСЯ!",
    "ВРЕМЯ РАЗНЕСТИ ВСЕ КЕГЛИ!",
  ],
};

export function PinVector() {
  return (
    <svg viewBox="0 0 60 200" className="w-12 h-auto" fill="currentColor">
      <ellipse cx="30" cy="30" rx="18" ry="20" />
      <rect x="22" y="50" width="16" height="100" rx="8" />
      <ellipse cx="30" cy="170" rx="22" ry="14" />
    </svg>
  );
}

export function LogoInline({ settings }: { settings?: any }) {
  const url = settings?.clubLogo?.url || settings?.clubLogo;
  if (!url) return null;
  return <img src={typeof url === "string" ? url : url.url} alt="" className="h-16 w-auto mx-auto mb-4 object-contain" />;
}

export function IdleShow({
  laneId, clubName, clubLogo, tone = "standard",
  activeThemeId = "modern-dark", quality = 3,
}: {
  laneId?: number; clubName?: string; clubLogo?: any;
  tone?: string; activeThemeId?: string; quality?: number;
}) {
  const [variant, setVariant] = useState(() => Math.floor(Math.random() * 6));
  const [ctaIndex, setCtaIndex] = useState(() => Math.floor(Math.random() * 5));
  useEffect(() => {
    const timer = setInterval(() => {
      setVariant((v) => (v + 1) % 6);
      setCtaIndex((c) => (c + 1) % 5);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  const safeTone = tone === "adult" ? "adult" : tone === "kids" ? "kids" : "standard";
  const ctaList = IDLE_CTAS[safeTone] || IDLE_CTAS.standard;
  const ctaText = ctaList[ctaIndex % ctaList.length];
  const conf = IDLE_THEMES[activeThemeId] || IDLE_THEMES["modern-dark"];
  const displayClub = clubName || "БОУЛИНГ ЦЕНТР";
  const laneText = `ДОРОЖКА ${laneId || "?"} СВОБОДНА`;
  const subSlogan = conf.phase2 || "ВРЕМЯ ВЫБИТЬ СТРАЙК!";
  const isHighQ = quality >= 4;
  const isAnimQ = quality >= 2;

  return (
    <div className={`relative w-full h-full flex flex-col items-center justify-center overflow-hidden ${conf.bgClass}`}>
      {conf.deco}
      {isHighQ && (
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.15),transparent_60%)]" />
      )}
      <AnimatePresence mode="wait">
        {variant === 0 && (
          <motion.div key="v0" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.06 }} className="text-center px-6 flex flex-col items-center justify-center h-full">
            <div className="text-7xl mb-4">{conf.emoji}</div>
            <h1 className={`text-6xl md:text-9xl font-black tracking-tighter ${conf.textClass} uppercase leading-none drop-shadow-[0_6px_24px_rgba(0,0,0,0.65)]`}>
              {displayClub}
            </h1>
            <p className="mt-6 text-2xl font-bold opacity-80">{laneText} · {subSlogan}</p>
          </motion.div>
        )}
        {variant === 1 && (
          <motion.div key="v1" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} className="relative w-full h-full flex flex-col items-center justify-center">
            <LogoInline settings={{ clubLogo }} />
            <h1 className={`text-5xl md:text-7xl font-black uppercase ${conf.textClass} drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]`}>{displayClub}</h1>
            <p className="mt-4 text-3xl font-bold">{ctaText}</p>
            <motion.div
              animate={isAnimQ ? { y: [0, -30, 0], rotate: [0, 360, 0] } : undefined}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="text-8xl mt-8 select-none"
            >
              {conf.emoji}
            </motion.div>
          </motion.div>
        )}
        {variant === 2 && (
          <motion.div key="v2" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.04 }} className="w-[90%] max-w-4xl bg-black/65 border-2 border-white/25 rounded-3xl p-8 shadow-2xl">
            <h1 className={`text-3xl md:text-4xl font-black uppercase ${conf.textClass}`}>{displayClub}</h1>
            <p className="text-white/70 font-bold mt-1">● {laneText}</p>
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-white/10 p-4 rounded-2xl"><div className="text-xs text-white/60 font-bold uppercase">🥇 Идеальная игра</div><div className="text-4xl text-white font-black mt-1">300</div></div>
              <div className="bg-white/10 p-4 rounded-2xl"><div className="text-xs text-white/60 font-bold uppercase">🔥 Серия страйков</div><div className="text-4xl text-white font-black mt-1">12×</div></div>
            </div>
            <div className={`mt-6 p-5 rounded-2xl border-2 border-white/40 ${conf.ballClass}`}>
              <div className="text-xs font-bold uppercase opacity-80">🎯 Твой счёт</div>
              <div className="text-5xl font-black mt-1">???</div>
            </div>
            <p className="text-center text-2xl font-black mt-6">{ctaText}</p>
          </motion.div>
        )}
        {variant === 3 && (
          <motion.div key="v3" initial={{ opacity: 0, scale: 1.15 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-center w-full px-6">
            <div className="text-7xl mb-3">{conf.emoji} <span className="text-4xl">· {subSlogan} ·</span></div>
            <h1 className={`text-5xl md:text-8xl font-black uppercase tracking-tight mb-6 ${conf.textClass} drop-shadow-[0_6px_20px_rgba(0,0,0,0.85)]`}>{displayClub}</h1>
            <div className="w-full max-w-md h-2 bg-white/20 rounded-full overflow-hidden mb-3">
              <motion.div animate={isAnimQ ? { x: ["-100%", "200%"] } : undefined} transition={{ repeat: Infinity, duration: 1.8, ease: "linear" }} className="w-1/2 h-full bg-amber-400 rounded-full" />
            </div>
            <p className="text-xl font-bold opacity-80">ОЖИДАЕМ НОВЫХ ИГРОКОВ… {laneText}</p>
          </motion.div>
        )}
        {variant === 4 && (
          <motion.div key="v4" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="relative w-full max-w-5xl mx-auto px-4 text-center">
            <p className="text-lg font-black tracking-widest opacity-70 mb-3">— СЕГОДНЯ В КЛУБЕ —</p>
            <h1 className={`text-5xl md:text-8xl font-black uppercase leading-none mb-5 ${conf.textClass} drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]`}>{displayClub}</h1>
            <p className="text-2xl font-bold mb-4">{laneText}</p>
            <div className="inline-block bg-white/10 border-2 border-white/30 px-6 py-3 rounded-2xl text-xl font-black">{ctaText}</div>
          </motion.div>
        )}
        {variant === 5 && (
          <motion.div key="v5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative w-full h-full flex items-center justify-center overflow-hidden">
            <motion.div animate={isAnimQ ? { rotate: 360 } : undefined} transition={{ repeat: Infinity, duration: 28, ease: "linear" }} className="absolute w-[76vmin] h-[76vmin] border border-white/15 rounded-full" />
            <motion.div animate={isAnimQ ? { rotate: -360 } : undefined} transition={{ repeat: Infinity, duration: 20, ease: "linear" }} className="absolute w-[56vmin] h-[56vmin] border-2 border-white/20 rounded-full border-dashed" />
            <div className="relative z-10 text-center">
              <div className="text-8xl mb-4">{conf.emoji}</div>
              <h1 className={`text-5xl md:text-8xl font-black uppercase tracking-wider ${conf.textClass} drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)]`}>{displayClub}</h1>
              <p className="mt-4 text-2xl font-bold">{ctaText}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function SleepShow({
  clubName, clubLogo, laneId, activeThemeId = "modern-dark",
}: { clubName?: string; clubLogo?: any; laneId?: number; activeThemeId?: string }) {
  const [clock, setClock] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 15000);
    return () => clearInterval(t);
  }, []);
  const conf = IDLE_THEMES[activeThemeId] || IDLE_THEMES["modern-dark"];
  return (
    <div className={`tv-sleep-root relative w-full h-full flex flex-col items-center justify-center text-center p-8 ${conf.bgClass}`}>
      {conf.deco}
      <div className={`relative z-10 flex flex-col items-center gap-3 ${conf.textClass}`}>
        <div className="text-6xl">{conf.emoji}</div>
        <LogoInline settings={{ clubLogo }} />
        <h1 className="text-4xl md:text-6xl font-black uppercase">{String(clubName || "БОУЛИНГ").toUpperCase()}</h1>
        <p className="text-xl font-bold opacity-80">ДОРОЖКА {laneId || "?"} СВОБОДНА</p>
        <p className="text-lg opacity-70">{conf.phase2 || "ЖДЁМ ИГРОКОВ • ПРИЯТНОЙ ИГРЫ"}</p>
        <p className="text-3xl font-mono tabular-nums mt-3">{clock.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}</p>
        <p className="text-sm uppercase tracking-widest opacity-60">💤 РЕЖИМ ОЖИДАНИЯ</p>
      </div>
    </div>
  );
}

const IDLE_CHARACTERS_MAP: Record<string, { emoji: string; anim: string; quotes: string[] }[]> = {
  "modern-dark": [{ emoji: "🎳", anim: "patrol", quotes: ["Эй, шар остывает!", "Кто выбьет страйк?", "Дорожка ждёт героя!"] }, { emoji: "🕶️", anim: "dance", quotes: ["Время бить рекорды!", "Пора сделать красивый бросок!"] }],
  "classic-wood": [{ emoji: "🍺", anim: "sway", quotes: ["За отличный бросок!", "Кегли уже заждались!"] }, { emoji: "🎳", anim: "roll", quotes: ["Классика боулинга в деле!", "Твой ход, чемпион!"] }],
  "neon-night": [{ emoji: "⚡", anim: "pulse", quotes: ["Зажги этот трек!", "Врубай ночной драйв!"] }, { emoji: "🎸", anim: "dance", quotes: ["Рок-н-ролл на дорожке!", "Покажи мастер-класс!"] }],
  "minimal-light": [{ emoji: "⚪", anim: "float", quotes: ["Спокойствие и точность", "Идеальная траектория ждёт"] }, { emoji: "🎳", anim: "pulse", quotes: ["Ваш ход на дорожке"] }],
  "lego-classic": [{ emoji: "🧱", anim: "bounce", quotes: ["Строим серию страйков!", "Блок за блоком к победе!"] }, { emoji: "👷", anim: "salute", quotes: ["Всё по инструкции: целься в центр!"] }],
  "new-year": [{ emoji: "🎅", anim: "patrol", quotes: ["Хо-хо-хо! Где мой подарок-страйк?", "С Новым годом и новым броском!"] }, { emoji: "🦌", anim: "bounce", quotes: ["Мчимся к 300 очкам!", "Ёлочка гори, кегли падай!"] }],
  "pro-league": [{ emoji: "🏆", anim: "pulse", quotes: ["Кубок ждёт победителя!", "Время показать класс профи!"] }, { emoji: "🎯", anim: "salute", quotes: ["Точность решает исход матча!"] }],
  "cosmic": [{ emoji: "🚀", anim: "float", quotes: ["Поехали! Обратный отсчёт…", "Запуск шара на орбиту!"] }, { emoji: "👽", anim: "dance", quotes: ["Мы прилетели посмотреть на страйк!", "Земляне, ваш ход!"] }],
  "ocean": [{ emoji: "🐠", anim: "swim", quotes: ["Буль-буль! Пора пустить волну!", "Плывём прямо к страйку!"] }, { emoji: "🐙", anim: "dance", quotes: ["Все 8 щупалец за твой успех!"] }],
  "cyber-neon": [{ emoji: "🤖", anim: "pulse", quotes: ["СИСТЕМА: ОЖИДАНИЕ БРОСКА…", "ТРАЕКТОРИЯ РАССЧИТАНА: 100% СТРАЙК"] }, { emoji: "⚡", anim: "flash", quotes: ["Активируй кибер-удар!"] }],
  "royal-gold": [{ emoji: "👑", anim: "pulse", quotes: ["Королевский бросок в студию!", "Ваше Величество, ваш выход!"] }, { emoji: "💎", anim: "float", quotes: ["Блестящая партия ждёт продолжения!"] }],
  "kids-pop": [{ emoji: "🦄", anim: "jump-spin", quotes: ["Ура! Давай сбивать кегли!", "Волшебный бросок уже близко!"] }, { emoji: "🌈", anim: "dance", quotes: ["Кто тут самый меткий?", "Погнали играть!"] }],
  "matrix-green": [{ emoji: "💊", anim: "float", quotes: ["Проснись… кегли ждут тебя", "Ложки нет, есть только шар!"] }, { emoji: "🕶️", anim: "patrol", quotes: ["Ты Избранный для этого страйка!"] }],
  "cartoon-modern": [{ emoji: "🎭", anim: "wobble", quotes: ["Ой-ой, кто-то задумался!", "Время устроить мультяшный разгром!"] }, { emoji: "😎", anim: "dance", quotes: ["Крутой бросок на подходе!"] }],
  "kids-cartoon": [{ emoji: "🐻", anim: "patrol", quotes: ["Мишка ждёт супер-бросок!", "Давай собьём все-все кегли!"] }, { emoji: "🦁", anim: "roar", quotes: ["Р-р-р! Покажи силу чемпиона!"] }],
  "minecraft": [{ emoji: "⛏️", anim: "mine", quotes: ["Добываем алмазный страйк!", "Крипер не ждёт — бросай шар!"] }, { emoji: "💎", anim: "bounce", quotes: ["+100 к опыту за точный бросок!"] }],
  "handoff": [{ emoji: "⚽", anim: "roll", quotes: ["Мяч в игре! Бей по воротам!", "Ждём победный гол-страйк!"] }, { emoji: "🏃", anim: "patrol", quotes: ["Выход один на один с кеглями!"] }],
  "russia": [{ emoji: "🪆", anim: "wobble", quotes: ["Эх, раз, да ещё раз!", "Покажем богатырский бросок!"] }, { emoji: "🐻", anim: "salute", quotes: ["Вперёд к победе!", "Дорожка ждёт чемпиона!"] }],
  "labubu": [{ emoji: "🧸", anim: "jump-spin", quotes: ["Лабубу болеет за тебя!", "Давай выбьем плюшевый страйк!"] }, { emoji: "💖", anim: "dance", quotes: ["Ты справишься, кати шар!"] }],
  "popit": [{ emoji: "🫧", anim: "bounce", quotes: ["Лопни все 10 кегль разом!", "Чпок! Время для нового броска!"] }, { emoji: "🎈", anim: "float", quotes: ["Яркий страйк на подходе!"] }],
  "leather": [{ emoji: "🥃", anim: "sway", quotes: ["Не спешите, сэр, но кегли ждут"] }, { emoji: "🎩", anim: "salute", quotes: ["Ваш выход, джентльмены!"] }],
  "paper": [{ emoji: "📜", anim: "pulse", quotes: ["Запишем новый рекорд в протокол?"] }, { emoji: "✒️", anim: "write", quotes: ["Ожидаем следующий ход…"] }],
  "circuit": [{ emoji: "🔌", anim: "flash", quotes: ["Сигнал на дорожку подан!", "Замыкаем цепь на страйк!"] }, { emoji: "⚡", anim: "pulse", quotes: ["Напряжение растёт — пора бросать!"] }],
  "mechanism": [{ emoji: "⚙️", anim: "spin", quotes: ["Шестерёнки крутятся, ждём шар!"] }, { emoji: "🔩", anim: "wobble", quotes: ["Точный расчёт принесёт страйк!"] }],
  "fixies": [{ emoji: "🔧", anim: "wobble", quotes: ["Тыдыщ! Пора чинить счёт страйком!"] }, { emoji: "💡", anim: "bounce", quotes: ["Есть идея: выбить все 10!"] }],
  "military": [{ emoji: "🎖️", anim: "salute", quotes: ["Боец, цель перед тобой!"] }, { emoji: "🪖", anim: "patrol", quotes: ["Ни шагу назад — только страйк!"] }],
  "kolobok": [{ emoji: "🥯", anim: "roll", quotes: ["Я от бабушки ушёл и к страйку пришёл!"] }, { emoji: "🦊", anim: "peek", quotes: ["Колобок-колобок, выбей-ка страйк!"] }],
  "avatar": [{ emoji: "🌿", anim: "glow", quotes: ["Эйва направит твой шар…", "Я тебя вижу — время броска!"] }, { emoji: "🐉", anim: "float", quotes: ["Полёт над дорожкой начинается!"] }],
  "football": [{ emoji: "⚽", anim: "roll", quotes: ["Судья смотрит на часы — пора бить!"] }, { emoji: "🥅", anim: "patrol", quotes: ["Удар в девятку принесёт страйк!"] }],
  "kuban": [{ emoji: "🌻", anim: "sway", quotes: ["Солнце Кубани светит чемпионам!"] }, { emoji: "🌾", anim: "dance", quotes: ["Собираем богатый урожай очков!"] }],
  "gta6": [{ emoji: "🌴", anim: "sway", quotes: ["Вайс-Сити не спит — кати шар!"] }, { emoji: "🦩", anim: "dance", quotes: ["Миссия сама себя не пройдёт!"] }],
  "kill-bill": [{ emoji: "⚔️", anim: "patrol", quotes: ["Клинок Хаттори Ханзо ждёт удара!"] }, { emoji: "🐉", anim: "pulse", quotes: ["Десять целей — один решающий бросок!"] }],
  "jdm": [{ emoji: "🏎️", anim: "patrol", quotes: ["Турбина прогрета! Жми на газ!"] }, { emoji: "💨", anim: "float", quotes: ["Ночной Токио ждёт новый рекорд!"] }],
  "japan": [{ emoji: "🌸", anim: "fall", quotes: ["Лепестки сакуры шепчут: «Страйк!»"] }, { emoji: "⛩️", anim: "pulse", quotes: ["Духи Фудзи благословляют бросок!"] }],
  "wot": [{ emoji: "🪖", anim: "salute", quotes: ["Орудие заряжено! Ждём выстрел!"] }, { emoji: "🎯", anim: "pulse", quotes: ["Сведение полное — пора пробивать!"] }],
  "prince-of-persia": [{ emoji: "⏳", anim: "spin", quotes: ["Пески времени утекают — бросай!"] }, { emoji: "🗡️", anim: "float", quotes: ["Кинжал Времени указывает на страйк!"] }],
  "mario": [{ emoji: "🍄", anim: "jump-spin", quotes: ["Мамма миа! Пора прыгать за страйком!"] }, { emoji: "⭐", anim: "dance", quotes: ["Супер-звезда активирована — вперёд!"] }],
  "mortal-kombat": [{ emoji: "🐉", anim: "pulse", quotes: ["Иди сюда! Кегли ждут фаталити!"] }, { emoji: "🔥", anim: "dance", quotes: ["Битва за страйк продолжается!"] }],
  "zohan":         [{ emoji: "✂️", anim: "dance", quotes: ["Сделаем кеглям шёлково-гладко!"] }, { emoji: "🥤", anim: "bounce", quotes: ["Физзи-Бубблех и хумус — залог страйка!"] }],
  "pacman": [{ emoji: "🟡", anim: "roll", quotes: ["Вака-вака! Пора съесть все кегли!"] }, { emoji: "👻", anim: "patrol", quotes: ["Призраки уже рядом — кати шар!"] }],
};

export function IdleCharacters({ lane, activeThemeId, settings }: { lane?: any; activeThemeId?: string; settings?: any }) {
  const [now, setNow] = useState(() => Date.now() / 1000);
  const [dismissing, setDismissing] = useState(false);
  const [mountKey, setMountKey] = useState(0);
  const [hasModal, setHasModal] = useState(false);
  const prevShouldShow = useRef(false);
  const lastActivityRef = useRef(Date.now() / 1000);

  const activitySig = useMemo(() => {
    const pSig = Array.isArray(lane?.players)
      ? lane.players.map((p: any) => `${p?.name}:${p?.totalScore}:${Array.isArray(p?.rolls) ? p.rolls.length : 0}`).join("|")
      : "";
    return `${lane?.id}|${lane?.status}|${lane?.currentPlayerIndex}|${lane?.currentFrame}|${pSig}|${lane?.last_event_time || lane?.lastEventTime || ""}`;
  }, [lane?.id, lane?.status, lane?.currentPlayerIndex, lane?.currentFrame, lane?.players, lane?.last_event_time, lane?.lastEventTime]);

  useEffect(() => { lastActivityRef.current = Date.now() / 1000; }, [activitySig]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now() / 1000), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const check = () => {
      const found = document.querySelector(".tv-welcome-card, .tv-ad-player, .tv-postgame, [data-tv-modal='true']");
      setHasModal(!!found);
    };
    const t = setInterval(check, 400);
    return () => clearInterval(t);
  }, []);

  const enabled = !(settings?.tvSettings?.idleCharactersEnabled === false);
  const delaySec = Math.max(5, Number(settings?.tvSettings?.idleCharactersDelaySec || 30));
  const intensity = settings?.tvSettings?.idleCharactersIntensity || "normal";
  const idleSec = Math.max(0, Math.floor(now - lastActivityRef.current));
  const themeKey = activeThemeId || "modern-dark";
  const chars = IDLE_CHARACTERS_MAP[themeKey] || IDLE_CHARACTERS_MAP["modern-dark"] || [];
  const statusOk = !!lane && (lane.status === "free" || lane.status === "busy" || lane.status === "time_expired");
  const noActiveShot = lane && !lane._shot_processing && !lane._shot_now_processing && !lane.gameOver;
  const shouldShow = enabled && idleSec >= delaySec && chars.length > 0 && statusOk && noActiveShot && !hasModal;

  useEffect(() => {
    if (prevShouldShow.current && !shouldShow) {
      setDismissing(true);
      const t = setTimeout(() => {
        setDismissing(false);
        setMountKey((k) => k + 1);
      }, 600);
      return () => clearTimeout(t);
    }
    prevShouldShow.current = shouldShow;
  }, [shouldShow]);

  if (!shouldShow && !dismissing) return null;

  const intensityCls =
    intensity === "subtle" ? "tv-idle-characters--subtle"
    : intensity === "active" ? "tv-idle-characters--active"
    : "";

  const quoteStep = Math.floor(idleSec / 5);
  const curIdx = typeof lane?.currentPlayerIndex === "number" ? lane.currentPlayerIndex : 0;
  const curPlayer = lane?.status === "busy" && Array.isArray(lane?.players) ? lane.players[curIdx] : null;
  const curPlayerName = curPlayer?.name || "";

  const card = (
    <div
      key={mountKey}
      className={`tv-idle-characters ${intensityCls} ${dismissing ? "tv-idle-characters--dismissing" : "tv-idle-characters--appearing"}`}
      aria-hidden="true"
    >
      {dismissing && Array.from({ length: 8 }).map((_, i) => {
        const angle = (i * Math.PI) / 4;
        return (
          <span
            key={`p-${i}`}
            className="tv-idle-char-particle"
            style={{
              left: `${50 + Math.cos(angle) * 30}%`,
              top: `${50 + Math.sin(angle) * 30}%`,
              animationDelay: `${i * 0.04}s`,
            }}
          >
            ✨
          </span>
        );
      })}

      {chars.map((c, i) => {
        const rawQuote = c.quotes.length > 0 ? c.quotes[(quoteStep + i) % c.quotes.length] : "";
        const quote = i === 0 && curPlayerName && quoteStep % 2 === 1
          ? `${curPlayerName}, твой выход!`
          : rawQuote;
        return (
          <div
            key={i}
            className={`tv-idle-char tv-idle-char--anim-${c.anim}`}
            style={{ animationDelay: `${i * 0.35}s` }}
          >
            {quote && <div className="tv-idle-char-bubble">{quote}</div>}
            <span className="tv-idle-char-emoji">{c.emoji}</span>
          </div>
        );
      })}

      <div className="tv-idle-char-status">
        {dismissing
          ? "🎳 Отличный бросок!"
          : `Пауза ${idleSec} с · ${lane?.status === "free" ? "дорожка свободна" : "ждём бросок"}`}
      </div>
    </div>
  );

  if (typeof document !== "undefined" && document.body) {
    return createPortal(card, document.body);
  }
  return card;
}

for (const [id, pl] of Object.entries(PLUGIN_THEMES)) {
  if (pl.idle) {
    IDLE_THEMES[id] = {
      bgClass: pl.idle.bgClass,
      textClass: pl.idle.textClass,
      ballClass: pl.idle.ballClass,
      emoji: pl.idle.emoji || pl.emoji,
      deco: <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/10 to-transparent" />,
      phase2: pl.idle.phase2,
    };
  }
  if (pl.mascots) {
    IDLE_CHARACTERS_MAP[id] = pl.mascots.map(m => ({ emoji: m.emoji, anim: m.anim, quotes: m.quotes }));
  }
}
