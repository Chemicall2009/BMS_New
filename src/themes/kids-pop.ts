import type { ThemePlugin } from "./types";

const kids_pop_theme: ThemePlugin = {
  id: "kids-pop",
  name: "Детский Поп",
  category: "kids",
  emoji: "🦄",
  previewBg: "linear-gradient(135deg, #f9a8d4 0%, #fde047 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]",
    headerBg: "bg-white/50",
    accent: "bg-fuchsia-500",
    accentText: "text-fuchsia-600",
    accentGlow: "shadow-[0_10px_40px_rgba(236,72,153,0.35)]",
    cardBg: "bg-white/70",
    cardBorder: "border-white/80",
    textPrimary: "text-slate-900",
    textSecondary: "text-slate-700/70",
    tableHeaderBg: "bg-white/60",
    tableRowHover: "hover:bg-white/50",
    tableRowActive: "bg-fuchsia-200/60",
    timerBg: "bg-fuchsia-500",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-fuchsia-500",
    tickerText: "text-white",
    glowColor: "rgba(255,255,255,0.35)",
    fontFamily: "font-sans",
  },

  idle: {
    bgClass: "bg-gradient-to-br from-pink-300 to-yellow-200",
    textClass: "text-pink-700 font-black",
    ballClass: "bg-white/60 border-2 border-pink-400",
    emoji: "🌈",
    phase2: "ПОГНАЛИ КАТАТЬ!",
  },

  standby: {
    color: "#ff78c7",
    rgb: "255,120,199",
    second: "#ffe55c",
    gradient: "from-pink-400 via-yellow-300 to-purple-400",
  },

  postGame: {
    bg: "bg-gradient-to-br from-pink-300 to-yellow-200",
    trophy: "🎉",
    title: "УРА! ИГРА ОКОНЧЕНА!",
    titleClass: "text-pink-700 font-black",
  },

  banners: {
    border: "#ec4899",
    glow: "rgba(236,72,153,0.65)",
    anim: "pulse" as any,
    badge: "🌈 KIDS POP",
    emojis: { STRIKE: ["🎳", "🔥", "⚡"], _any: ["🎳", "✨"] },
  },

  mascots: [{ emoji: "🦄", anim: "jump-spin", quotes: ["Ура! Давай сбивать кегли!", "Волшебный бросок уже близко!"] }, { emoji: "🌈", anim: "dance", quotes: ["Кто тут самый меткий?", "Погнали играть!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default kids_pop_theme;
