import type { ThemePlugin } from "./types";

const kuban_theme: ThemePlugin = {
  id: "kuban",
  name: "Кубань",
  category: "custom",
  emoji: "🌻",
  previewBg: "linear-gradient(135deg, #0369a1 0%, #f59e0b 65%, #be123c 100%)",

  board: {
    bg: "bg-gradient-to-b from-[#075985] via-[#0369a1] to-[#78350f]",
    headerBg: "bg-[#0c4a6e]/90 backdrop-blur-xl",
    accent: "bg-[#f59e0b]",
    accentText: "text-[#fde047]",
    accentGlow: "shadow-[0_0_35px_rgba(245,158,11,0.6)]",
    cardBg: "bg-[#0c4a6e]/80",
    cardBorder: "border-[#fbbf24]/55",
    textPrimary: "text-white",
    textSecondary: "text-[#fef08a]",
    tableHeaderBg: "bg-[#be123c]/45",
    tableRowHover: "hover:bg-[#fbbf24]/15",
    tableRowActive: "bg-gradient-to-r from-[#f59e0b]/40 to-[#be123c]/35",
    timerBg: "bg-[#be123c]",
    timerBorder: "border-[#fde047]",
    timerText: "text-[#fef08a]",
    tickerBg: "bg-[#78350f]",
    tickerText: "text-[#fde047]",
    glowColor: "rgba(251, 191, 36, 0.25)",
    fontFamily: "font-sans",
  },

  idle: {
    bgClass: "bg-gradient-to-b from-[#075985] via-[#0369a1] to-[#78350f]",
    textClass: "text-[#fde047] font-black",
    ballClass: "bg-[#f59e0b]/30 border-2 border-[#fde047]",
    emoji: "🌻",
    phase2: "КУБАНЬ — ЧЕМПИОН!",
  },

  standby: {
    color: "#ffe15a",
    rgb: "255,225,90",
    second: "#e99528",
    gradient: "from-yellow-200 via-amber-400 to-orange-500",
  },

  postGame: {
    bg: "bg-[#0d3d1f]",
    trophy: "🌾",
    title: "КУБАНЬ — ВПЕРЁД!",
    titleClass: "text-[#ffd700] font-black uppercase",
  },

  banners: {
    border: "#facc15",
    glow: "rgba(16,185,129,0.60)",
    anim: "float" as any,
    badge: "🌾 КУБАНЬ",
    emojis: { STRIKE: ["🌾", "🏆", "💛", "💚"], TURKEY: ["🌾", "🌾", "🌾", "🔥", "🏆"], _any: ["🌾", "🏆", "💛"] },
  },

  mascots: [{ emoji: "🌻", anim: "sway", quotes: ["Солнце Кубани светит чемпионам!"] }, { emoji: "🌾", anim: "dance", quotes: ["Собираем богатый урожай очков!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default kuban_theme;
