import type { ThemePlugin } from "./types";

const military_theme: ThemePlugin = {
  id: "military",
  name: "Милитари",
  category: "custom",
  emoji: "🎖️",
  previewBg: "linear-gradient(135deg, #1c1917 0%, #4d7c0f 100%)",
  board: {
    bg: "#1c1917", headerBg: "rgba(63, 98, 18, 0.85)", accent: "#65a30d", accentText: "#a3e635",
    accentGlow: "shadow-[0_0_30px_rgba(101,163,13,0.4)]", cardBg: "rgba(41, 37, 36, 0.9)", cardBorder: "border-[#4d7c0f]",
    textPrimary: "text-[#f5f5f4]", textSecondary: "text-[#a8a29e]",
    tableHeaderBg: "bg-[#3f6212]/50", tableRowHover: "hover:bg-[#65a30d]/10", tableRowActive: "bg-[#65a30d]/30",
    timerBg: "bg-[#4d7c0f]", timerBorder: "border-[#1c1917]", timerText: "text-[#ecfccb]",
    tickerBg: "bg-[#1c1917]", tickerText: "text-[#a3e635]", glowColor: "rgba(101,163,13,0.1)",
    fontFamily: "font-mono uppercase tracking-widest",
  },
  idle: {
    bgClass: "bg-[#1c1917]", textClass: "text-[#a3e635] font-mono uppercase", ballClass: "bg-[#3f6212] border-2 border-[#65a30d]",
    emoji: "🎖️", phase2: "ОГОНЬ ПО КЕГЛЯМ!",
  },
  standby: { color: "#a7ed46", rgb: "167,237,70", second: "#5c9d22", gradient: "from-lime-300 via-green-400 to-green-600" },
  postGame: { bg: "#1c1917", trophy: "🎖️", title: "ЗАДАЧА ВЫПОЛНЕНА", titleClass: "text-[#a3e635] font-mono" },
  banners: {
    border: "#84cc16", glow: "rgba(132,204,22,0.60)", anim: "spark", badge: "🎖️ МИЛИТАРИ",
    emojis: { STRIKE: ["🎖️","🔥","⚡","🎳"], _any: ["🎖️","✨"] },
    phrases: { good: ["ОТЛИЧНЫЙ БРОСОК, {NAME}!", "{NAME} МОЛОДЕЦ!"], bad: ["НЕ СДАВАЙСЯ, {NAME}!", "СЛЕДУЮЩИЙ ТОЧНО В ЦЕЛЬ!"] },
  },
  mascots: [
    { emoji: "🎖️", anim: "pulse", quotes: ["Дорожка ждёт твой бросок!", "Время выбить страйк!"] },
  ],
  audio: {
    leadWave: "triangle", subWave: "sine", fx: "tank_cannon",
    reverbMix: 0.16, rhythmStyle: "action", scale: [262,330,349,392,440,523,659,698],
  },
};
export default military_theme;
