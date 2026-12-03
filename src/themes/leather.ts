import type { ThemePlugin } from "./types";

const leather_theme: ThemePlugin = {
  id: "leather",
  name: "Кожа · Клуб",
  category: "classic",
  emoji: "🥃",
  previewBg: "linear-gradient(135deg, #3d2b1f 0%, #1a120b 100%)",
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
    bgClass: "bg-[#1a120b]", textClass: "text-[#e6c27a] font-serif", ballClass: "bg-[#2a1b0a] border-2 border-[#c8944a]",
    emoji: "🥃", phase2: "ВАШ ВЫХОД, СЭР!",
  },
  standby: { color: "#e6c27a", rgb: "230,194,122", second: "#9d5b29", gradient: "from-amber-200 via-amber-400 to-yellow-600" },
  postGame: { bg: "bg-slate-950", trophy: "🥃", title: "Забег завершён, сэр", titleClass: "text-[#e6c27a] font-serif" },
  banners: {
    border: "#c8944a", glow: "rgba(200,148,74,0.55)", anim: "spark", badge: "🥃 CLUB LEATHER",
    emojis: { STRIKE: ["🥃","🔥","⚡","🎳"], _any: ["🥃","✨"] },
    phrases: { good: ["ОТЛИЧНЫЙ БРОСОК, {NAME}!", "{NAME} МОЛОДЕЦ!"], bad: ["НЕ СДАВАЙСЯ, {NAME}!", "СЛЕДУЮЩИЙ ТОЧНО В ЦЕЛЬ!"] },
  },
  mascots: [
    { emoji: "🥃", anim: "pulse", quotes: ["Дорожка ждёт твой бросок!", "Время выбить страйк!"] },
  ],
  audio: {
    leadWave: "triangle", subWave: "sine", fx: "wood_knock",
    reverbMix: 0.18, rhythmStyle: "warm", scale: [294,330,370,440,494,554,659,740],
  },
};
export default leather_theme;
