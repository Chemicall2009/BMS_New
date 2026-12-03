import type { ThemePlugin } from "./types";

const mechanism_theme: ThemePlugin = {
  id: "mechanism",
  name: "Стимпанк Механизм",
  category: "custom",
  emoji: "⚙️",
  previewBg: "linear-gradient(135deg, #0b0f14 0%, #a16207 100%)",
  board: {
    bg: "bg-slate-950", headerBg: "bg-slate-900/50", accent: "bg-blue-600", accentText: "text-blue-500",
    accentGlow: "shadow-[0_0_30px_rgba(37,99,235,0.3)]", cardBg: "bg-slate-900/40", cardBorder: "border-white/5",
    textPrimary: "text-white", textSecondary: "text-slate-400",
    tableHeaderBg: "bg-white/5", tableRowHover: "hover:bg-white/[0.02]", tableRowActive: "bg-blue-600/10",
    timerBg: "bg-blue-600", timerBorder: "border-slate-950", timerText: "text-white",
    tickerBg: "bg-blue-600", tickerText: "text-white", glowColor: "rgba(37,99,235,0.1)",
    fontFamily: "font-mono",
  },
  idle: {
    bgClass: "bg-[#0b0f14]", textClass: "text-[#fbbf24] font-mono", ballClass: "bg-amber-900/30 border-2 border-amber-500",
    emoji: "⚙️", phase2: "ЗАПУСКАЕМ МЕХАНИЗМ!",
  },
  standby: { color: "#f7bd4c", rgb: "247,189,76", second: "#e56b28", gradient: "from-amber-300 via-orange-400 to-amber-600" },
  postGame: { bg: "bg-slate-950", trophy: "⚙️", title: "МЕХАНИЗМ ОСТАНОВЛЕН", titleClass: "text-[#fbbf24] font-mono" },
  banners: {
    border: "#38bdf8", glow: "rgba(56,189,248,0.60)", anim: "spark", badge: "⚙️ MECHANISM",
    emojis: { STRIKE: ["⚙️","🔥","⚡","🎳"], _any: ["⚙️","✨"] },
    phrases: { good: ["ОТЛИЧНЫЙ БРОСОК, {NAME}!", "{NAME} МОЛОДЕЦ!"], bad: ["НЕ СДАВАЙСЯ, {NAME}!", "СЛЕДУЮЩИЙ ТОЧНО В ЦЕЛЬ!"] },
  },
  mascots: [
    { emoji: "⚙️", anim: "pulse", quotes: ["Дорожка ждёт твой бросок!", "Время выбить страйк!"] },
  ],
  audio: {
    leadWave: "square", subWave: "sawtooth", fx: "gear_click",
    reverbMix: 0.16, rhythmStyle: "action", scale: [220,277,330,440,554,659,880,1109],
  },
};
export default mechanism_theme;
