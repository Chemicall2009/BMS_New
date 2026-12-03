import type { ThemePlugin } from "./types";

const circuit_theme: ThemePlugin = {
  id: "circuit",
  name: "Микросхема",
  category: "custom",
  emoji: "🔌",
  previewBg: "linear-gradient(135deg, #020617 0%, #16a34a 100%)",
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
    bgClass: "bg-[#020617]", textClass: "text-[#22d3ee] font-mono", ballClass: "bg-cyan-900/30 border border-cyan-500",
    emoji: "🔌", phase2: "ЦЕПЬ ЗАМКНУТА НА СТРАЙК!",
  },
  standby: { color: "#38d9ff", rgb: "56,217,255", second: "#3678ff", gradient: "from-cyan-300 via-sky-400 to-blue-600" },
  postGame: { bg: "bg-slate-950", trophy: "⚡", title: "ПРОТОКОЛ ЗАВЕРШЁН", titleClass: "text-[#22d3ee] font-mono" },
  banners: {
    border: "#10b981", glow: "rgba(16,185,129,0.65)", anim: "spark", badge: "🔌 CIRCUIT",
    emojis: { STRIKE: ["🔌","🔥","⚡","🎳"], _any: ["🔌","✨"] },
    phrases: { good: ["ОТЛИЧНЫЙ БРОСОК, {NAME}!", "{NAME} МОЛОДЕЦ!"], bad: ["НЕ СДАВАЙСЯ, {NAME}!", "СЛЕДУЮЩИЙ ТОЧНО В ЦЕЛЬ!"] },
  },
  mascots: [
    { emoji: "🔌", anim: "pulse", quotes: ["Дорожка ждёт твой бросок!", "Время выбить страйк!"] },
  ],
  audio: {
    leadWave: "square", subWave: "sine", fx: "matrix_blip",
    reverbMix: 0.14, rhythmStyle: "synth", scale: [440,523,659,880,1046,1318,1568,1760],
  },
};
export default circuit_theme;
