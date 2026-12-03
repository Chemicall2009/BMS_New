import type { ThemePlugin } from "./types";

const royal_gold_theme: ThemePlugin = {
  id: "royal-gold",
  name: "Королевское Золото",
  category: "classic",
  emoji: "👑",
  previewBg: "linear-gradient(135deg, #0b0805 0%, #fbbf24 100%)",
  board: {
    bg: "bg-[#0b0805]", headerBg: "bg-[#1a1206]/80", accent: "bg-amber-500", accentText: "text-amber-300",
    accentGlow: "shadow-[0_0_36px_rgba(251,191,36,0.4)]", cardBg: "bg-[#1a1206]/65", cardBorder: "border-amber-400/25",
    textPrimary: "text-[#fef3c7]", textSecondary: "text-amber-200/55",
    tableHeaderBg: "bg-amber-500/10", tableRowHover: "hover:bg-amber-400/5", tableRowActive: "bg-amber-500/15",
    timerBg: "bg-amber-500", timerBorder: "border-amber-300/40", timerText: "text-[#1c1206]",
    tickerBg: "bg-[#3a2708]", tickerText: "text-amber-200", glowColor: "rgba(251,191,36,0.14)",
    fontFamily: "font-serif",
  },
  idle: {
    bgClass: "bg-[#0b0805]", textClass: "text-amber-300 font-serif tracking-widest", ballClass: "bg-amber-900/30 border-2 border-amber-500",
    emoji: "👑", phase2: "КОРОЛЕВСКАЯ ПАРТИЯ!",
  },
  standby: { color: "#ffd36a", rgb: "255,211,106", second: "#d58b23", gradient: "from-amber-200 via-yellow-400 to-amber-600" },
  postGame: { bg: "bg-[#0b0805]", trophy: "👑", title: "ВЕЛИЧЕСТВЕННАЯ ПОБЕДА!", titleClass: "text-amber-300 font-serif" },
  banners: {
    border: "#fbbf24", glow: "rgba(251,191,36,0.75)", anim: "spark", badge: "👑 ROYAL GOLD",
    emojis: { STRIKE: ["👑","🔥","⚡","🎳"], _any: ["👑","✨"] },
    phrases: { good: ["ОТЛИЧНЫЙ БРОСОК, {NAME}!", "{NAME} МОЛОДЕЦ!"], bad: ["НЕ СДАВАЙСЯ, {NAME}!", "СЛЕДУЮЩИЙ ТОЧНО В ЦЕЛЬ!"] },
  },
  mascots: [
    { emoji: "👑", anim: "pulse", quotes: ["Дорожка ждёт твой бросок!", "Время выбить страйк!"] },
  ],
  audio: {
    leadWave: "triangle", subWave: "sine", fx: "royal_brass",
    reverbMix: 0.26, rhythmStyle: "royal", scale: [392,494,587,784,988,1175,1319,1568],
  },
};
export default royal_gold_theme;
