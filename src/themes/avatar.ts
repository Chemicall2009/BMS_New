import type { ThemePlugin } from "./types";

const avatar_theme: ThemePlugin = {
  id: "avatar",
  name: "Аватар · Пандора",
  category: "movies",
  emoji: "🌿",
  previewBg: "linear-gradient(135deg, #0c4a6e 0%, #22d3ee 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#020617] via-[#061b33] to-[#042f2e]",
    headerBg: "bg-[#06203a]/90 backdrop-blur-xl text-[#ecfeff]",
    accent: "bg-[#22d3ee]",
    accentText: "text-[#67e8f9]",
    accentGlow: "shadow-[0_0_40px_rgba(34,211,238,0.65)]",
    cardBg: "bg-[#091c32]/80",
    cardBorder: "border-[#22d3ee]/45",
    textPrimary: "text-[#ecfeff]",
    textSecondary: "text-[#67e8f9]",
    tableHeaderBg: "bg-[#0891b2]/25",
    tableRowHover: "hover:bg-[#22d3ee]/12",
    tableRowActive: "bg-gradient-to-r from-[#06b6d4]/30 to-[#a855f7]/20",
    timerBg: "bg-[#0891b2]",
    timerBorder: "border-[#67e8f9]",
    timerText: "text-white",
    tickerBg: "bg-[#083344]",
    tickerText: "text-[#a5f3fc]",
    glowColor: "rgba(34,211,238,0.25)",
    fontFamily: "font-sans tracking-wide",
  },

  idle: {
    bgClass: "bg-[#020617]",
    textClass: "text-[#67e8f9] font-sans",
    ballClass: "bg-[#0891b2] border-2 border-[#06b6d4]",
    emoji: "🌿",
    phase2: "ЭЙВА НАПРАВИТ ШАР!",
  },

  standby: {
    color: "#7af3ff",
    rgb: "122,243,255",
    second: "#23b9df",
    gradient: "from-cyan-200 via-sky-400 to-teal-500",
  },

  postGame: {
    bg: "bg-[#020617]",
    trophy: "🐉",
    title: "ОХОТА ОКОНЧЕНА",
    titleClass: "text-[#67e8f9] font-sans",
  },

  banners: {
    border: "#22d3ee",
    glow: "rgba(6,182,212,0.70)",
    anim: "float" as any,
    badge: "🌿 ПАНДОРА",
    emojis: { STRIKE: ["🌿", "🐉", "💙", "✨"], TURKEY: ["🌿", "🐉", "🔥", "💙"], PERFECT: ["🐉", "👑", "🏆", "✨"], _any: ["🌿", "💙"] },
  },

  mascots: [{ emoji: "🌿", anim: "glow", quotes: ["Эйва направит твой шар…", "Я тебя вижу — время броска!"] }, { emoji: "🐉", anim: "float", quotes: ["Полёт над дорожкой начинается!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default avatar_theme;
