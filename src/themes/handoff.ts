import type { ThemePlugin } from "./types";

const handoff_theme: ThemePlugin = {
  id: "handoff",
  name: "Матч-болл",
  category: "sport",
  emoji: "⚽",
  previewBg: "linear-gradient(135deg, #0c7c3f 0%, #fbbf24 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#0C7C3F] via-[#15803D] to-[#064E3B]",
    headerBg: "bg-[#064E3B]/85 backdrop-blur-xl",
    accent: "bg-[#FBBF24]",
    accentText: "text-[#FCD34D]",
    accentGlow: "shadow-[0_4px_0_#B45309,0_0_34px_rgba(251,191,36,0.45)]",
    cardBg: "bg-[#064E3B]/55",
    cardBorder: "border-[#FBBF24]/35",
    textPrimary: "text-white",
    textSecondary: "text-[#FEF3C7]",
    tableHeaderBg: "bg-[#FBBF24]/15",
    tableRowHover: "hover:bg-[#FBBF24]/8",
    tableRowActive: "bg-[#FBBF24]/25",
    timerBg: "bg-[#DC2626]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#064E3B]",
    tickerText: "text-[#FEF3C7]",
    glowColor: "rgba(251, 191, 36, 0.18)",
    fontFamily: "font-['Bebas_Neue',_'Anton',sans-serif]",
  },

  idle: {
    bgClass: "bg-[#0C7C3F]",
    textClass: "text-yellow-300 font-sans",
    ballClass: "bg-green-800/50 border-2 border-yellow-400",
    emoji: "⚽",
    phase2: "ЗАБИВАЙ ГОЛЫ!",
  },

  standby: {
    color: "#f9df4b",
    rgb: "249,223,75",
    second: "#5de58b",
    gradient: "from-yellow-300 via-green-400 to-emerald-400",
  },

  postGame: {
    bg: "bg-[#0C7C3F]",
    trophy: "⚽",
    title: "МАТЧ ЗАВЕРШЁН",
    titleClass: "text-yellow-300",
  },

  banners: {
    border: "#f59e0b",
    glow: "rgba(245,158,11,0.65)",
    anim: "spark" as any,
    badge: "🏈 HANDOFF",
    emojis: { STRIKE: ["🎳", "🔥", "⚡"], _any: ["🎳", "✨"] },
  },

  mascots: [{ emoji: "⚽", anim: "roll", quotes: ["Мяч в игре! Бей по воротам!", "Ждём победный гол-страйк!"] }, { emoji: "🏃", anim: "patrol", quotes: ["Выход один на один с кеглями!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default handoff_theme;
