import type { ThemePlugin } from "./types";

const prince_of_persia_theme: ThemePlugin = {
  id: "prince-of-persia",
  name: "Принц Персии",
  category: "games",
  emoji: "⏳",
  previewBg: "linear-gradient(135deg, #042f2e 0%, #0d9488 60%, #f59e0b 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#231206] via-[#3d210b] to-[#132a2e]",
    headerBg: "bg-[#1f1005]/90",
    accent: "bg-[#f59e0b]",
    accentText: "text-[#2dd4bf]",
    accentGlow: "shadow-[0_0_35px_rgba(245,158,11,0.5)]",
    cardBg: "bg-[#2b1708]/80",
    cardBorder: "border-[#f59e0b]/35",
    textPrimary: "text-[#fef3c7]",
    textSecondary: "text-[#fcd34d]/80",
    tableHeaderBg: "bg-[#f59e0b]/15",
    tableRowHover: "hover:bg-[#14b8a6]/10",
    tableRowActive: "bg-[#f59e0b]/25",
    timerBg: "bg-[#0d9488]",
    timerBorder: "border-[#fcd34d]",
    timerText: "text-white",
    tickerBg: "bg-[#1f1005]",
    tickerText: "text-[#fcd34d]",
    glowColor: "rgba(245,158,11,0.18)",
    fontFamily: "font-serif",
  },

  idle: {
    bgClass: "bg-[#231206]",
    textClass: "text-[#fcd34d] font-serif",
    ballClass: "bg-[#d97706]/30 border-2 border-[#2dd4bf]",
    emoji: "⏳",
    phase2: "ПЕСКИ ВРЕМЕНИ ЖДУТ!",
  },

  standby: {
    color: "#ffd75e",
    rgb: "255,215,94",
    second: "#36d5bd",
    gradient: "from-amber-300 via-teal-400 to-cyan-400",
  },

  postGame: {
    bg: "bg-[#231206]",
    trophy: "⏳",
    title: "ПЕСКИ ВРЕМЕНИ ПОКОРЕНЫ",
    titleClass: "text-[#fcd34d] font-serif",
  },

  banners: {
    border: "#fcd34d",
    glow: "rgba(245,158,11,0.65)",
    anim: "float" as any,
    badge: "⏳ ПЕСКИ ВРЕМЕНИ",
    emojis: { STRIKE: ["⏳", "🗡️", "🏜️", "✨"], TURKEY: ["⏳", "🗡️", "🔥", "👑"], PERFECT: ["⏳", "👑", "🗡️", "🏆"], _any: ["⏳", "✨"] },
  },

  mascots: [{ emoji: "⏳", anim: "spin", quotes: ["Пески времени утекают — бросай!"] }, { emoji: "🗡️", anim: "float", quotes: ["Кинжал Времени указывает на страйк!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default prince_of_persia_theme;
