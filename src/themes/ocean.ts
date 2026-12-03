import type { ThemePlugin } from "./types";

const ocean_theme: ThemePlugin = {
  id: "ocean",
  name: "Океан",
  category: "custom",
  emoji: "🌊",
  previewBg: "linear-gradient(135deg, #083344 0%, #22d3ee 100%)",
  board: {
    bg: "bg-[#083344]", headerBg: "bg-[#155e75]/60", accent: "bg-[#06b6d4]", accentText: "text-[#22d3ee]",
    accentGlow: "shadow-[0_0_30px_rgba(6,182,212,0.3)]", cardBg: "bg-[#155e75]/30", cardBorder: "border-white/10",
    textPrimary: "text-[#ecfeff]", textSecondary: "text-[#22d3ee]/60",
    tableHeaderBg: "bg-[#164e63]/50", tableRowHover: "hover:bg-white/5", tableRowActive: "bg-[#06b6d4]/20",
    timerBg: "bg-[#06b6d4]", timerBorder: "border-[#083344]", timerText: "text-white",
    tickerBg: "bg-[#155e75]", tickerText: "text-white", glowColor: "rgba(6,182,212,0.1)",
    fontFamily: "font-sans",
  },
  idle: {
    bgClass: "bg-[#083344]", textClass: "text-cyan-200", ballClass: "bg-cyan-600/30 border-2 border-cyan-400",
    emoji: "🌊", phase2: "ПОЙМАЙ ВОЛНУ СТРАЙКОВ!",
  },
  standby: { color: "#55d8ff", rgb: "85,216,255", second: "#1768e8", gradient: "from-cyan-200 via-blue-400 to-indigo-600" },
  postGame: { bg: "bg-[#083344]", trophy: "🐚", title: "ЗАПЛЫВ ЗАВЕРШЁН", titleClass: "text-cyan-200" },
  banners: {
    border: "#06b6d4", glow: "rgba(6,182,212,0.65)", anim: "spark", badge: "🌊 ОКЕАН",
    emojis: { STRIKE: ["🌊","🔥","⚡","🎳"], _any: ["🌊","✨"] },
    phrases: { good: ["ОТЛИЧНЫЙ БРОСОК, {NAME}!", "{NAME} МОЛОДЕЦ!"], bad: ["НЕ СДАВАЙСЯ, {NAME}!", "СЛЕДУЮЩИЙ ТОЧНО В ЦЕЛЬ!"] },
  },
  mascots: [
    { emoji: "🌊", anim: "pulse", quotes: ["Дорожка ждёт твой бросок!", "Время выбить страйк!"] },
  ],
  audio: {
    leadWave: "sine", subWave: "sine", fx: "bubble_pop",
    reverbMix: 0.24, rhythmStyle: "warm", scale: [262,330,392,494,587,659,784,988],
  },
};
export default ocean_theme;
