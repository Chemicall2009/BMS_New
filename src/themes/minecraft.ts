import type { ThemePlugin } from "./types";

const minecraft_theme: ThemePlugin = {
  id: "minecraft",
  name: "Майнкрафт",
  category: "games",
  emoji: "⛏️",
  previewBg: "linear-gradient(135deg, #4d7c0f 0%, #713f12 100%)",

  board: {
    bg: "bg-gradient-to-b from-[#3F3F46] via-[#27272A] to-[#1E1B4B]",
    headerBg: "bg-[#1E1E1E]/90 backdrop-blur-sm",
    accent: "bg-[#7CB342]",
    accentText: "text-[#AEEA00]",
    accentGlow: "shadow-[0_4px_0_#558B2F,0_0_28px_rgba(124,179,66,0.55)]",
    cardBg: "bg-[#3C3C3C]/85",
    cardBorder: "border-[#8BC34A]/35",
    textPrimary: "text-[#F5F5F5]",
    textSecondary: "text-[#A3E635]",
    tableHeaderBg: "bg-[#7CB342]/20",
    tableRowHover: "hover:bg-[#7CB342]/10",
    tableRowActive: "bg-[#7CB342]/30",
    timerBg: "bg-[#558B2F]",
    timerBorder: "border-[#1A1A1A]",
    timerText: "text-white",
    tickerBg: "bg-[#1A1A1A]",
    tickerText: "text-[#AEEA00]",
    glowColor: "rgba(124, 179, 66, 0.15)",
    fontFamily: "font-['Press_Start_2P',_'VT323',monospace]",
  },

  idle: {
    bgClass: "bg-[#27272A]",
    textClass: "text-[#AEEA00] font-mono uppercase",
    ballClass: "bg-[#558B2F]/50 border-4 border-black",
    emoji: "⛏️",
    phase2: "ДОБЫВАЕМ АЛМАЗНЫЙ СТРАЙК!",
  },

  standby: {
    color: "#a9ee42",
    rgb: "169,238,66",
    second: "#42d681",
    gradient: "from-lime-300 via-green-400 to-emerald-500",
  },

  postGame: {
    bg: "bg-[#27272A]",
    trophy: "⛏️",
    title: "УРОВЕНЬ ПРОЙДЕН!",
    titleClass: "text-[#AEEA00] font-mono uppercase",
  },

  banners: {
    border: "#4ade80",
    glow: "rgba(34,197,94,0.65)",
    anim: "pulse" as any,
    badge: "⛏️ MINECRAFT",
    emojis: { STRIKE: ["⛏️", "💎", "🧱", "🟩"], TURKEY: ["⛏️", "💎", "🔥"], PERFECT: ["💎", "👑", "⛏️", "🏆"], FOUL: ["💀", "🧱"], _any: ["🧱", "💎"] },
  },

  mascots: [{ emoji: "⛏️", anim: "mine", quotes: ["Добываем алмазный страйк!", "Крипер не ждёт — бросай шар!"] }, { emoji: "💎", anim: "bounce", quotes: ["+100 к опыту за точный бросок!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default minecraft_theme;
