import type { ThemePlugin } from "./types";

const retro_8bit_theme: ThemePlugin = {
  id: "retro-8bit",
  name: "Ретро 8-Bit",
  category: "games",
  emoji: "👾",
  previewBg: "linear-gradient(135deg, #0f172a, #1e293b)",
  board: {
    bg: "bg-black", headerBg: "bg-slate-900/80", accent: "bg-blue-600", accentText: "text-blue-400",
    accentGlow: "shadow-lg", cardBg: "bg-slate-900/60", cardBorder: "border-white/10",
    textPrimary: "text-white", textSecondary: "text-slate-300",
    tableHeaderBg: "bg-white/10", tableRowHover: "hover:bg-white/5", tableRowActive: "bg-blue-600/20",
    timerBg: "bg-blue-600", timerBorder: "border-white", timerText: "text-white",
    tickerBg: "bg-slate-900", tickerText: "text-white", glowColor: "rgba(37,99,235,0.2)",
    fontFamily: "font-sans",
  },
  idle: {
    bgClass: "bg-black", textClass: "text-green-400 font-mono tracking-widest", ballClass: "bg-transparent border-4 border-green-400",
    emoji: "👾", phase2: "НАЖМИ СТАРТ!",
  },
  standby: { color: "#60ff8d", rgb: "96,255,141", second: "#ffe45c", gradient: "from-green-300 via-green-500 to-emerald-600" },
  postGame: { bg: "bg-black", trophy: "👾", title: "GAME OVER", titleClass: "text-green-400 font-mono tracking-widest" },
  banners: {
    border: "#f43f5e", glow: "rgba(244,63,94,0.65)", anim: "spark", badge: "👾 8-BIT",
    emojis: { STRIKE: ["👾","🔥","⚡","🎳"], _any: ["👾","✨"] },
    phrases: { good: ["ОТЛИЧНЫЙ БРОСОК, {NAME}!", "{NAME} МОЛОДЕЦ!"], bad: ["НЕ СДАВАЙСЯ, {NAME}!", "СЛЕДУЮЩИЙ ТОЧНО В ЦЕЛЬ!"] },
  },
  mascots: [
    { emoji: "👾", anim: "pulse", quotes: ["Дорожка ждёт твой бросок!", "Время выбить страйк!"] },
  ],
  audio: {
    leadWave: "square", subWave: "square", fx: "arcade_fanfare",
    reverbMix: 0.1, rhythmStyle: "arcade", scale: [262,294,330,392,440,523,587,659],
  },
};
export default retro_8bit_theme;
