import type { ThemePlugin } from "./types";

const matrix_green_theme: ThemePlugin = {
  id: "matrix-green",
  name: "Матрица",
  category: "movies",
  emoji: "💊",
  previewBg: "linear-gradient(135deg, #000 0%, #16a34a 100%)",
  board: {
    bg: "bg-[#020a04]", headerBg: "bg-black/70", accent: "bg-emerald-500", accentText: "text-emerald-300",
    accentGlow: "shadow-[0_0_36px_rgba(16,185,129,0.45)]", cardBg: "bg-[#04170a]/70", cardBorder: "border-emerald-500/25",
    textPrimary: "text-emerald-100", textSecondary: "text-emerald-300/55",
    tableHeaderBg: "bg-emerald-500/10", tableRowHover: "hover:bg-emerald-400/5", tableRowActive: "bg-emerald-500/20",
    timerBg: "bg-emerald-600", timerBorder: "border-emerald-300/40", timerText: "text-white",
    tickerBg: "bg-emerald-700", tickerText: "text-emerald-50", glowColor: "rgba(16,185,129,0.16)",
    fontFamily: "font-mono",
  },
  idle: {
    bgClass: "bg-black", textClass: "text-green-400 font-mono", ballClass: "bg-green-900/50 border-2 border-green-500",
    emoji: "💊", phase2: "СЛЕДУЙ ЗА БЕЛЫМ ШАРОМ…",
  },
  standby: { color: "#4bff94", rgb: "75,255,148", second: "#12b981", gradient: "from-green-300 via-emerald-400 to-green-600" },
  postGame: { bg: "bg-[#020a04]", trophy: "💊", title: "СИМУЛЯЦИЯ ЗАВЕРШЕНА", titleClass: "text-green-400 font-mono" },
  banners: {
    border: "#22c55e", glow: "rgba(34,197,94,0.75)", anim: "spark", badge: "💊 MATRIX",
    emojis: { STRIKE: ["💊","🔥","⚡","🎳"], _any: ["💊","✨"] },
    phrases: { good: ["ОТЛИЧНЫЙ БРОСОК, {NAME}!", "{NAME} МОЛОДЕЦ!"], bad: ["НЕ СДАВАЙСЯ, {NAME}!", "СЛЕДУЮЩИЙ ТОЧНО В ЦЕЛЬ!"] },
  },
  mascots: [
    { emoji: "💊", anim: "pulse", quotes: ["Дорожка ждёт твой бросок!", "Время выбить страйк!"] },
  ],
  audio: {
    leadWave: "sawtooth", subWave: "sine", fx: "matrix_blip",
    reverbMix: 0.14, rhythmStyle: "synth", scale: [220,262,330,392,440,523,659,784],
  },
};
export default matrix_green_theme;
