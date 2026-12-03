import type { ThemePlugin } from "./types";

const pacman_theme: ThemePlugin = {
  id: "pacman",
  name: "Пакман",
  category: "games",
  emoji: "🟡",
  previewBg: "linear-gradient(135deg, #000000 0%, #2563eb 55%, #facc15 100%)",

  board: {
    bg: "bg-black",
    headerBg: "bg-[#05081c]/95",
    accent: "bg-[#facc15]",
    accentText: "text-[#facc15]",
    accentGlow: "shadow-[0_0_32px_rgba(250,204,21,0.55)]",
    cardBg: "bg-[#05081c]/90",
    cardBorder: "border-[#2563eb]",
    textPrimary: "text-white",
    textSecondary: "text-[#60a5fa]",
    tableHeaderBg: "bg-[#1d4ed8]/30",
    tableRowHover: "hover:bg-[#1d4ed8]/20",
    tableRowActive: "bg-[#facc15]/20",
    timerBg: "bg-[#2563eb]",
    timerBorder: "border-[#facc15]",
    timerText: "text-[#facc15]",
    tickerBg: "bg-[#05081c]",
    tickerText: "text-[#facc15]",
    glowColor: "rgba(37,99,235,0.22)",
    fontFamily: "font-mono uppercase",
  },

  idle: {
    bgClass: "bg-black",
    textClass: "text-[#facc15] font-mono uppercase",
    ballClass: "bg-[#facc15]/20 border-4 border-[#2563eb]",
    emoji: "🟡",
    phase2: "ИГРОК 1, НА СТАРТ!",
  },

  standby: {
    color: "#ffdb4a",
    rgb: "255,219,74",
    second: "#3e6fff",
    gradient: "from-yellow-300 via-blue-400 to-amber-500",
  },

  postGame: {
    bg: "bg-black",
    trophy: "🟡",
    title: "HIGH SCORE! GAME OVER",
    titleClass: "text-[#facc15] font-mono uppercase",
  },

  banners: {
    border: "#facc15",
    glow: "rgba(29,78,216,0.65)",
    anim: "pulse" as any,
    badge: "🟡 PAC-MAN",
    emojis: { STRIKE: ["🟡", "🍒", "👻", "⭐"], TURKEY: ["🟡", "🍒", "🔥", "👻"], PERFECT: ["🟡", "👑", "🍒", "🏆"], _any: ["🟡", "👻"] },
  },

  mascots: [{ emoji: "🟡", anim: "roll", quotes: ["Вака-вака! Пора съесть все кегли!"] }, { emoji: "👻", anim: "patrol", quotes: ["Призраки уже рядом — кати шар!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default pacman_theme;
