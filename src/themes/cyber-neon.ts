import type { ThemePlugin } from "./types";

const cyber_neon_theme: ThemePlugin = {
  id: "cyber-neon",
  name: "Кибер-Неон",
  category: "games",
  emoji: "⚡",
  previewBg: "linear-gradient(135deg, #050818 0%, #22d3ee 100%)",
  board: {
    bg: "bg-[#050818]", headerBg: "bg-[#0a1230]/70", accent: "bg-cyan-500", accentText: "text-cyan-300",
    accentGlow: "shadow-[0_0_40px_rgba(34,211,238,0.45)]", cardBg: "bg-[#0b122b]/60", cardBorder: "border-cyan-400/20",
    textPrimary: "text-cyan-50", textSecondary: "text-cyan-200/60",
    tableHeaderBg: "bg-cyan-500/10", tableRowHover: "hover:bg-cyan-400/5", tableRowActive: "bg-fuchsia-500/15",
    timerBg: "bg-fuchsia-600", timerBorder: "border-cyan-400/40", timerText: "text-white",
    tickerBg: "bg-cyan-600", tickerText: "text-white", glowColor: "rgba(34,211,238,0.18)",
    fontFamily: "font-sans",
  },
  idle: {
    bgClass: "bg-[#050818]", textClass: "text-cyan-300 font-mono", ballClass: "bg-cyan-600/30 border-2 border-cyan-400",
    emoji: "⚡", phase2: "КИБЕР-АРЕНА ОТКРЫТА!",
  },
  standby: { color: "#38f5d0", rgb: "56,245,208", second: "#20a8ff", gradient: "from-teal-300 via-cyan-400 to-blue-500" },
  postGame: { bg: "bg-[#050818]", trophy: "⚡", title: "РАУНД ЗАВЕРШЁН", titleClass: "text-cyan-300 font-mono" },
  banners: {
    border: "#22d3ee", glow: "rgba(217,70,239,0.70)", anim: "spark", badge: "⚡ CYBER NEON",
    emojis: { STRIKE: ["⚡","🔥","⚡","🎳"], _any: ["⚡","✨"] },
    phrases: { good: ["ОТЛИЧНЫЙ БРОСОК, {NAME}!", "{NAME} МОЛОДЕЦ!"], bad: ["НЕ СДАВАЙСЯ, {NAME}!", "СЛЕДУЮЩИЙ ТОЧНО В ЦЕЛЬ!"] },
  },
  mascots: [
    { emoji: "⚡", anim: "pulse", quotes: ["Дорожка ждёт твой бросок!", "Время выбить страйк!"] },
  ],
  audio: {
    leadWave: "sawtooth", subWave: "sine", fx: "laser_zap",
    reverbMix: 0.22, rhythmStyle: "synth", scale: [330,392,494,659,784,988,1175,1318],
  },
};
export default cyber_neon_theme;
