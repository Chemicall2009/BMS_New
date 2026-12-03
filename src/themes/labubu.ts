import type { ThemePlugin } from "./types";

const labubu_theme: ThemePlugin = {
  id: "labubu",
  name: "Лабубу",
  category: "kids",
  emoji: "🧸",
  previewBg: "linear-gradient(135deg, #4a2c18 0%, #d9a066 60%, #34d399 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#2b1810] via-[#4a2c1d] to-[#1f130d]",
    headerBg: "bg-[#23120b]/90 backdrop-blur-xl",
    accent: "bg-[#34d399]",
    accentText: "text-[#6ee7b7]",
    accentGlow: "shadow-[0_6px_0_#065f46,0_0_36px_rgba(52,211,153,0.45)]",
    cardBg: "bg-[#3b2216]/85",
    cardBorder: "border-[#e6b88a]/40",
    textPrimary: "text-[#fef3c7]",
    textSecondary: "text-[#f3cfa8]",
    tableHeaderBg: "bg-[#34d399]/15",
    tableRowHover: "hover:bg-[#e6b88a]/10",
    tableRowActive: "bg-gradient-to-r from-[#34d399]/25 to-[#f59e0b]/20",
    timerBg: "bg-[#059669]",
    timerBorder: "border-[#fef3c7]",
    timerText: "text-white",
    tickerBg: "bg-[#1f130d]",
    tickerText: "text-[#f3cfa8]",
    glowColor: "rgba(52, 211, 153, 0.18)",
    fontFamily: "font-['Baloo_2',_'Fredoka_One',cursive]",
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#2b1810] via-[#4a2c1d] to-[#1f130d]",
    textClass: "text-[#6ee7b7] font-serif",
    ballClass: "bg-[#3b2216] border-2 border-[#34d399]",
    emoji: "🧸",
    phase2: "ПЛЮШЕВЫЙ СТРАЙК!",
  },

  standby: {
    color: "#70f0c2",
    rgb: "112,240,194",
    second: "#42b5ff",
    gradient: "from-emerald-300 via-teal-400 to-cyan-500",
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#FFE4E6] to-[#FBCFE8]",
    trophy: "🧸",
    title: "ПОИГРАЛИ И ХВАТИТ!",
    titleClass: "text-pink-700 font-serif",
  },

  banners: {
    border: "#f472b6",
    glow: "rgba(236,72,153,0.65)",
    anim: "float" as any,
    badge: "🧸 LABUBU",
    emojis: { STRIKE: ["🧸", "💖", "🌸", "✨"], TURKEY: ["🧸", "💖", "🌸", "⭐"], PERFECT: ["🧸", "👑", "💖", "🏆"], _any: ["💖", "🌸"] },
  },

  mascots: [{ emoji: "🧸", anim: "jump-spin", quotes: ["Лабубу болеет за тебя!", "Давай выбьем плюшевый страйк!"] }, { emoji: "💖", anim: "dance", quotes: ["Ты справишься, кати шар!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default labubu_theme;
