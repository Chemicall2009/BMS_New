import type { ThemePlugin } from "./types";

const new_year_theme: ThemePlugin = {
  id: "new-year",
  name: "Новый год",
  category: "custom",
  emoji: "🎅",
  previewBg: "linear-gradient(135deg, #0a0e1a 0%, #7dd3fc 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#060b19] via-[#0d1f3d] to-[#081226]",
    headerBg: "bg-[#09152b]/90 backdrop-blur-xl",
    accent: "bg-[#38bdf8]",
    accentText: "text-[#fbbf24]",
    accentGlow: "shadow-[0_0_32px_rgba(56,189,248,0.6),0_0_52px_rgba(251,191,36,0.25)]",
    cardBg: "bg-[#0f2142]/80",
    cardBorder: "border-[#7dd3fc]/30",
    textPrimary: "text-[#f8fafc]",
    textSecondary: "text-[#bae6fd]",
    tableHeaderBg: "bg-[#38bdf8]/15",
    tableRowHover: "hover:bg-[#38bdf8]/10",
    tableRowActive: "bg-gradient-to-r from-[#38bdf8]/25 to-[#fbbf24]/20",
    timerBg: "bg-[#0284c7]",
    timerBorder: "border-[#fde047]",
    timerText: "text-white",
    tickerBg: "bg-[#09152b]",
    tickerText: "text-[#fde047]",
    glowColor: "rgba(56,189,248,0.22)",
    fontFamily: "font-serif",
  },

  idle: {
    bgClass: "bg-[#0a0e1a]",
    textClass: "text-amber-200 font-serif",
    ballClass: "bg-sky-900/40 border-2 border-sky-300",
    emoji: "🎄",
    phase2: "ПРАЗДНИЧНЫЙ БРОСОК!",
  },

  standby: {
    color: "#88dfff",
    rgb: "136,223,255",
    second: "#ffd16a",
    gradient: "from-sky-300 via-amber-300 to-emerald-400",
  },

  postGame: {
    bg: "bg-[#0a0e1a]",
    trophy: "🎄",
    title: "С НОВЫМ ГОДОМ!",
    titleClass: "text-amber-200 font-serif",
  },

  banners: {
    border: "#38bdf8",
    glow: "rgba(56,189,248,0.70)",
    anim: "float" as any,
    badge: "🎄 НОВЫЙ ГОД",
    emojis: { STRIKE: ["🎄", "❄️", "🎁", "⭐"], PERFECT: ["🎄", "🎁", "👑", "🏆"], _any: ["❄️", "🎁"] },
  },

  mascots: [{ emoji: "🎅", anim: "patrol", quotes: ["Хо-хо-хо! Где мой подарок-страйк?", "С Новым годом и новым броском!"] }, { emoji: "🦌", anim: "bounce", quotes: ["Мчимся к 300 очкам!", "Ёлочка гори, кегли падай!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default new_year_theme;
