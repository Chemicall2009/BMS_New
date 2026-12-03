import type { ThemePlugin } from "./types";

const kolobok_theme: ThemePlugin = {
  id: "kolobok",
  name: "Колобок",
  category: "kids",
  emoji: "🥯",
  previewBg: "linear-gradient(135deg, #fef08a 0%, #d97706 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#fef9c3] via-[#fde047] to-[#f59e0b]",
    headerBg: "bg-[#b45309]/95 text-[#fef3c7]",
    accent: "bg-[#d97706]",
    accentText: "text-[#92400e]",
    accentGlow: "shadow-[0_0_28px_rgba(217,119,6,0.45)]",
    cardBg: "bg-[#fffbeb]/95",
    cardBorder: "border-[#f59e0b] border-2",
    textPrimary: "text-[#451a03]",
    textSecondary: "text-[#78350f]",
    tableHeaderBg: "bg-[#fef08a]",
    tableRowHover: "hover:bg-[#fef9c3]",
    tableRowActive: "bg-[#fde047]/70",
    timerBg: "bg-[#b45309]",
    timerBorder: "border-[#fef08a]",
    timerText: "text-white",
    tickerBg: "bg-[#78350f]",
    tickerText: "text-[#fef3c7]",
    glowColor: "rgba(217,119,6,0.22)",
    fontFamily: "font-serif font-bold",
  },

  idle: {
    bgClass: "bg-[#fef08a]",
    textClass: "text-[#b45309] font-serif font-bold",
    ballClass: "bg-[#fde047] border-2 border-[#d97706]",
    emoji: "🥯",
    phase2: "КАТИМСЯ К ПОБЕДЕ!",
  },

  standby: {
    color: "#e3a23a",
    rgb: "227,162,58",
    second: "#b95d19",
    gradient: "from-amber-300 via-orange-400 to-yellow-500",
  },

  postGame: {
    bg: "bg-[#fef08a]",
    trophy: "🥯",
    title: "СКАЗКЕ КОНЕЦ!",
    titleClass: "text-[#b45309] font-serif",
  },

  banners: {
    border: "#facc15",
    glow: "rgba(245,158,11,0.65)",
    anim: "float" as any,
    badge: "🥯 КОЛОБОК",
    emojis: { STRIKE: ["🥯", "🦊", "🐻", "🌟"], TURKEY: ["🥯", "🐺", "🔥", "🌟"], PERFECT: ["🥯", "👑", "🏆", "🦊"], _any: ["🥯", "🌟"] },
  },

  mascots: [{ emoji: "🥯", anim: "roll", quotes: ["Я от бабушки ушёл и к страйку пришёл!"] }, { emoji: "🦊", anim: "peek", quotes: ["Колобок-колобок, выбей-ка страйк!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default kolobok_theme;
