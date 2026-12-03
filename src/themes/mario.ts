import type { ThemePlugin } from "./types";

const mario_theme: ThemePlugin = {
  id: "mario",
  name: "Супер Марио",
  category: "games",
  emoji: "🍄",
  previewBg: "linear-gradient(135deg, #2563eb 0%, #dc2626 55%, #facc15 100%)",

  board: {
    bg: "bg-gradient-to-b from-[#3b82f6] via-[#60a5fa] to-[#93c5fd]",
    headerBg: "bg-[#b91c1c]/95",
    accent: "bg-[#facc15]",
    accentText: "text-[#facc15]",
    accentGlow: "shadow-[0_5px_0_#1e3a8a,0_0_30px_rgba(250,204,21,0.6)]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#1e3a8a]",
    textPrimary: "text-[#1e293b]",
    textSecondary: "text-[#1d4ed8]",
    tableHeaderBg: "bg-[#facc15]/40",
    tableRowHover: "hover:bg-[#3b82f6]/10",
    tableRowActive: "bg-[#facc15]/35",
    timerBg: "bg-[#16a34a]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#9a3412]",
    tickerText: "text-[#fef08a]",
    glowColor: "rgba(250,204,21,0.22)",
    fontFamily: "font-sans font-black",
  },

  idle: {
    bgClass: "bg-gradient-to-b from-[#2563eb] to-[#60a5fa]",
    textClass: "text-[#facc15] font-black uppercase",
    ballClass: "bg-[#dc2626] border-4 border-white",
    emoji: "🍄",
    phase2: "СУПЕР-ИГРА НАЧИНАЕТСЯ!",
  },

  standby: {
    color: "#ffd43b",
    rgb: "255,212,59",
    second: "#ef4a3b",
    gradient: "from-yellow-300 via-red-500 to-blue-500",
  },

  postGame: {
    bg: "bg-[#2563eb]",
    trophy: "⭐",
    title: "COURSE CLEAR!",
    titleClass: "text-[#facc15] font-black uppercase",
  },

  banners: {
    border: "#facc15",
    glow: "rgba(59,130,246,0.65)",
    anim: "pulse" as any,
    badge: "🍄 SUPER MARIO",
    emojis: { STRIKE: ["🍄", "⭐", "🪙", "🔥"], TURKEY: ["⭐", "🍄", "🔥", "🪙"], PERFECT: ["⭐", "👑", "🍄", "🏆"], _any: ["🪙", "🍄"] },
  },

  mascots: [{ emoji: "🍄", anim: "jump-spin", quotes: ["Мамма миа! Пора прыгать за страйком!"] }, { emoji: "⭐", anim: "dance", quotes: ["Супер-звезда активирована — вперёд!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default mario_theme;
