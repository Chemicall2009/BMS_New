import type { ThemePlugin } from "./types";

const cosmic_theme: ThemePlugin = {
  id: "cosmic",
  name: "Космос",
  category: "custom",
  emoji: "🚀",
  previewBg: "linear-gradient(135deg, #020617 0%, #4c1d95 100%)",
  board: {
    bg: "bg-[#020617]", headerBg: "bg-[#1e1b4b]/60", accent: "bg-[#6366f1]", accentText: "text-[#a5b4fc]",
    accentGlow: "shadow-[0_0_40px_rgba(99,102,241,0.3)]", cardBg: "bg-[#1e1b4b]/30", cardBorder: "border-white/10",
    textPrimary: "text-white", textSecondary: "text-[#818cf8]/60",
    tableHeaderBg: "bg-[#312e81]/40", tableRowHover: "hover:bg-white/5", tableRowActive: "bg-[#6366f1]/20",
    timerBg: "bg-[#6366f1]", timerBorder: "border-[#020617]", timerText: "text-white",
    tickerBg: "bg-[#312e81]", tickerText: "text-white", glowColor: "rgba(99,102,241,0.15)",
    fontFamily: "font-sans",
  },
  idle: {
    bgClass: "bg-[#020617]", textClass: "text-indigo-300", ballClass: "bg-indigo-600/30 border-2 border-indigo-400",
    emoji: "🚀", phase2: "ЗАПУСК НА ОРБИТУ!",
  },
  standby: { color: "#b59aff", rgb: "181,154,255", second: "#fb70d8", gradient: "from-violet-300 via-purple-400 to-pink-400" },
  postGame: { bg: "bg-[#020617]", trophy: "🚀", title: "ПОСАДКА ЗАВЕРШЕНА", titleClass: "text-indigo-300" },
  banners: {
    border: "#818cf8", glow: "rgba(129,140,248,0.70)", anim: "spark", badge: "🌌 КОСМОС",
    emojis: { STRIKE: ["🚀","🔥","⚡","🎳"], _any: ["🚀","✨"] },
    phrases: { good: ["ОТЛИЧНЫЙ БРОСОК, {NAME}!", "{NAME} МОЛОДЕЦ!"], bad: ["НЕ СДАВАЙСЯ, {NAME}!", "СЛЕДУЮЩИЙ ТОЧНО В ЦЕЛЬ!"] },
  },
  mascots: [
    { emoji: "🚀", anim: "pulse", quotes: ["Дорожка ждёт твой бросок!", "Время выбить страйк!"] },
  ],
  audio: {
    leadWave: "sine", subWave: "sine", fx: "cosmic_pad",
    reverbMix: 0.28, rhythmStyle: "warm", scale: [261,330,440,523,659,784,988,1318],
  },
};
export default cosmic_theme;
