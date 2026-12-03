import type { ThemePlugin } from "./types";

const japan_theme: ThemePlugin = {
  id: "japan",
  name: "Япония · Сакура",
  category: "movies",
  emoji: "🌸",
  previewBg: "linear-gradient(135deg, #2d1436 0%, #f472b6 65%, #fbcfe8 100%)",

  board: {
    bg: "bg-gradient-to-b from-[#1e1024] via-[#2d1436] to-[#1a0d1f]",
    headerBg: "bg-[#1a0d1f]/85 backdrop-blur-xl",
    accent: "bg-[#f472b6]",
    accentText: "text-[#fbcfe8]",
    accentGlow: "shadow-[0_0_35px_rgba(244,114,182,0.5)]",
    cardBg: "bg-[#2a1333]/75",
    cardBorder: "border-[#f472b6]/30",
    textPrimary: "text-[#fdf2f8]",
    textSecondary: "text-[#f9a8d4]",
    tableHeaderBg: "bg-[#f472b6]/15",
    tableRowHover: "hover:bg-[#f472b6]/10",
    tableRowActive: "bg-[#f472b6]/25",
    timerBg: "bg-[#db2777]",
    timerBorder: "border-[#fbcfe8]/50",
    timerText: "text-white",
    tickerBg: "bg-[#1a0d1f]",
    tickerText: "text-[#fbcfe8]",
    glowColor: "rgba(244,114,182,0.18)",
    fontFamily: "font-serif",
  },

  idle: {
    bgClass: "bg-[#1e1024]",
    textClass: "text-[#fbcfe8] font-serif",
    ballClass: "bg-[#f472b6]/30 border-2 border-[#f472b6]",
    emoji: "🌸",
    phase2: "ПУТЬ САМУРАЯ!",
  },

  standby: {
    color: "#ffc4e5",
    rgb: "255,196,229",
    second: "#e46bc5",
    gradient: "from-pink-200 via-rose-300 to-fuchsia-400",
  },

  postGame: {
    bg: "bg-[#1e1024]",
    trophy: "⛩️",
    title: "ПОЧЁТ И УВАЖЕНИЕ",
    titleClass: "text-[#fbcfe8] font-serif",
  },

  banners: {
    border: "#f472b6",
    glow: "rgba(244,114,182,0.65)",
    anim: "float" as any,
    badge: "🌸 САКУРА",
    emojis: { STRIKE: ["🌸", "⛩️", "🎴", "✨"], TURKEY: ["🌸", "⛩️", "🔥", "🐉"], PERFECT: ["🌸", "👑", "⛩️", "🏆"], _any: ["🌸", "✨"] },
  },

  mascots: [{ emoji: "🌸", anim: "fall", quotes: ["Лепестки сакуры шепчут: «Страйк!»"] }, { emoji: "⛩️", anim: "pulse", quotes: ["Духи Фудзи благословляют бросок!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default japan_theme;
