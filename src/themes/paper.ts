import type { ThemePlugin } from "./types";

const paper_theme: ThemePlugin = {
  id: "paper",
  name: "Пергамент",
  category: "classic",
  emoji: "📜",
  previewBg: "linear-gradient(135deg, #fafaf9 0%, #a8a29e 100%)",
  board: {
    bg: "bg-slate-950", headerBg: "bg-slate-900/50", accent: "bg-blue-600", accentText: "text-blue-500",
    accentGlow: "shadow-[0_0_30px_rgba(37,99,235,0.3)]", cardBg: "bg-slate-900/40", cardBorder: "border-white/5",
    textPrimary: "text-white", textSecondary: "text-slate-400",
    tableHeaderBg: "bg-white/5", tableRowHover: "hover:bg-white/[0.02]", tableRowActive: "bg-blue-600/10",
    timerBg: "bg-blue-600", timerBorder: "border-slate-950", timerText: "text-white",
    tickerBg: "bg-blue-600", tickerText: "text-white", glowColor: "rgba(37,99,235,0.1)",
    fontFamily: "font-serif",
  },
  idle: {
    bgClass: "bg-[#fafaf9]", textClass: "text-[#78716c] font-serif", ballClass: "bg-white border-2 border-[#a8a29e]",
    emoji: "📜", phase2: "ЗАПИШЕМ НОВЫЙ РЕКОРД!",
  },
  standby: { color: "#b6aaa0", rgb: "182,170,160", second: "#70675f", gradient: "from-stone-300 via-stone-400 to-stone-600" },
  postGame: { bg: "bg-slate-950", trophy: "📜", title: "Игра завершена", titleClass: "text-[#78716c] font-serif" },
  banners: {
    border: "#a16207", glow: "rgba(161,98,7,0.45)", anim: "spark", badge: "📜 VINTAGE PAPER",
    emojis: { STRIKE: ["📜","🔥","⚡","🎳"], _any: ["📜","✨"] },
    phrases: { good: ["ОТЛИЧНЫЙ БРОСОК, {NAME}!", "{NAME} МОЛОДЕЦ!"], bad: ["НЕ СДАВАЙСЯ, {NAME}!", "СЛЕДУЮЩИЙ ТОЧНО В ЦЕЛЬ!"] },
  },
  mascots: [
    { emoji: "📜", anim: "pulse", quotes: ["Дорожка ждёт твой бросок!", "Время выбить страйк!"] },
  ],
  audio: {
    leadWave: "sine", subWave: "sine", fx: "crystal_chime",
    reverbMix: 0.12, rhythmStyle: "warm", scale: [523,587,659,698,784,880,988,1047],
  },
};
export default paper_theme;
