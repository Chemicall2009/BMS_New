import type { ThemePlugin } from "./types";

const zohan_theme: ThemePlugin = {
  id: "zohan",
  name: "Не шутите с Зоханом",
  category: "movies",
  emoji: "✂️",
  previewBg: "linear-gradient(135deg, #0284c7 0%, #ec4899 55%, #facc15 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#0284c7] via-[#0e7490] to-[#831843]", headerBg: "bg-[#082f49]/90 backdrop-blur-xl", accent: "bg-[#ec4899]", accentText: "text-[#fde047]",
    accentGlow: "shadow-[0_0_38px_rgba(236,72,153,0.65)]", cardBg: "bg-[#0c4a6e]/80", cardBorder: "border-[#f472b6]/45",
    textPrimary: "text-white", textSecondary: "text-[#bae6fd]",
    tableHeaderBg: "bg-[#ec4899]/25", tableRowHover: "hover:bg-[#fde047]/10", tableRowActive: "bg-gradient-to-r from-[#ec4899]/35 via-[#06b6d4]/25 to-[#facc15]/25",
    timerBg: "bg-[#ec4899]", timerBorder: "border-[#fde047]", timerText: "text-white",
    tickerBg: "bg-[#831843]", tickerText: "text-[#fde047]", glowColor: "rgba(236,72,153,0.28)",
    fontFamily: "font-sans",
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#0284c7] via-[#06b6d4] to-[#be185d]", textClass: "text-[#fde047] font-black italic", ballClass: "bg-[#ec4899]/40 border-2 border-[#fde047]",
    emoji: "✂️", phase2: "ШЁЛКОВО-ГЛАДКО! ДИСКО!",
  },
  standby: { color: "#ff68d3", rgb: "255,104,211", second: "#37d5ff", gradient: "from-cyan-400 via-pink-500 to-yellow-300" },
  postGame: { bg: "bg-gradient-to-br from-[#0284c7] via-[#0e7490] to-[#831843]", trophy: "✂️", title: "ШЁЛКОВЫЙ ФИНИШ! ДИСКО-ДИСКО!", titleClass: "text-[#fde047] font-black italic" },
  banners: {
    border: "#ec4899", glow: "rgba(236,72,153,0.65)", anim: "spark", badge: "✂️ ДИСКО-САЛОН",
    emojis: { STRIKE: ["✂️","🔥","⚡","🎳"], _any: ["✂️","✨"] },
    phrases: { good: ["ОТЛИЧНЫЙ БРОСОК, {NAME}!", "{NAME} МОЛОДЕЦ!"], bad: ["НЕ СДАВАЙСЯ, {NAME}!", "СЛЕДУЮЩИЙ ТОЧНО В ЦЕЛЬ!"] },
  },
  mascots: [
    { emoji: "✂️", anim: "pulse", quotes: ["Дорожка ждёт твой бросок!", "Время выбить страйк!"] },
  ],
  audio: {
    leadWave: "sawtooth", subWave: "sine", fx: "zohan_disco",
    reverbMix: 0.24, rhythmStyle: "disco", scale: [330,349,415,440,494,523,622,659],
  },
};
export default zohan_theme;
