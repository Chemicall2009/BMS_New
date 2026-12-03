import type { ThemePlugin } from "./types";

const fixies_theme: ThemePlugin = {
  id: "fixies",
  name: "Фиксики",
  category: "kids",
  emoji: "🔧",
  previewBg: "linear-gradient(135deg, #fffbeb 0%, #f97316 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#fffbeb] via-[#fef3c7] to-[#fed7aa]",
    headerBg: "bg-[#ea580c]/95 text-white",
    accent: "bg-[#ea580c]",
    accentText: "text-[#c2410c]",
    accentGlow: "shadow-[0_0_28px_rgba(234,88,12,0.45)]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#fb923c] border-2",
    textPrimary: "text-[#431407]",
    textSecondary: "text-[#9a3412]",
    tableHeaderBg: "bg-[#ffedd5]",
    tableRowHover: "hover:bg-[#fff7ed]",
    tableRowActive: "bg-[#fdba74]/55",
    timerBg: "bg-[#0284c7]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#9a3412]",
    tickerText: "text-[#fef3c7]",
    glowColor: "rgba(234,88,12,0.18)",
    fontFamily: "font-sans font-bold",
  },

  idle: {
    bgClass: "bg-[#fffbeb]",
    textClass: "text-[#ea580c] font-sans",
    ballClass: "bg-[#fed7aa] border-2 border-[#ea580c]",
    emoji: "🔧",
    phase2: "ТЫДЫЩ! ПОРА ИГРАТЬ!",
  },

  standby: {
    color: "#ff9a54",
    rgb: "255,154,84",
    second: "#ef493b",
    gradient: "from-orange-300 via-orange-400 to-red-500",
  },

  postGame: {
    bg: "bg-[#fffbeb]",
    trophy: "🛠️",
    title: "РЕМОНТ ЗАВЕРШЁН!",
    titleClass: "text-[#c2410c] font-sans",
  },

  banners: {
    border: "#f97316",
    glow: "rgba(249,115,22,0.65)",
    anim: "spark" as any,
    badge: "🔧 ФИКСИКИ",
    emojis: { STRIKE: ["🔧", "⚙️", "🔩", "💡"], TURKEY: ["🔧", "⚙️", "🔥", "💡"], PERFECT: ["⚙️", "👑", "🏆", "🔧"], _any: ["⚙️", "🔩"] },
  },

  mascots: [{ emoji: "🔧", anim: "wobble", quotes: ["Тыдыщ! Пора чинить счёт страйком!"] }, { emoji: "💡", anim: "bounce", quotes: ["Есть идея: выбить все 10!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default fixies_theme;
