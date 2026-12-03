import type { ThemePlugin } from "./types";

const gta6_theme: ThemePlugin = {
  id: "gta6",
  name: "GTA VI · Вайс-Сити",
  category: "games",
  emoji: "🌴",
  previewBg: "linear-gradient(135deg, #190826 0%, #ff2a85 55%, #00f0ff 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#190826] via-[#3b0d4c] to-[#082f49]",
    headerBg: "bg-[#240a36]/85 backdrop-blur-xl",
    accent: "bg-[#ff2a85]",
    accentText: "text-[#00f0ff]",
    accentGlow: "shadow-[0_0_38px_rgba(255,42,133,0.65)]",
    cardBg: "bg-[#1c092b]/75",
    cardBorder: "border-[#ff2a85]/40",
    textPrimary: "text-white",
    textSecondary: "text-[#f9a8d4]",
    tableHeaderBg: "bg-[#ff2a85]/20",
    tableRowHover: "hover:bg-[#00f0ff]/10",
    tableRowActive: "bg-gradient-to-r from-[#ff2a85]/30 to-[#00f0ff]/20",
    timerBg: "bg-[#ff2a85]",
    timerBorder: "border-[#00f0ff]",
    timerText: "text-white",
    tickerBg: "bg-[#240a36]",
    tickerText: "text-[#00f0ff]",
    glowColor: "rgba(255,42,133,0.22)",
    fontFamily: "font-sans",
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#190826] via-[#4c0519] to-[#082f49]",
    textClass: "text-[#00f0ff] font-black italic",
    ballClass: "bg-[#ff2a85]/30 border-2 border-[#00f0ff]",
    emoji: "🌴",
    phase2: "ВАЙС-СИТИ БОУЛИНГ!",
  },

  standby: {
    color: "#00f0ff",
    rgb: "0,240,255",
    second: "#ff2a85",
    gradient: "from-cyan-300 via-pink-400 to-purple-500",
  },

  postGame: {
    bg: "bg-[#190826]",
    trophy: "🌴",
    title: "MISSION PASSED! +RESPECT",
    titleClass: "text-[#00f0ff] font-black italic",
  },

  banners: {
    border: "#00f0ff",
    glow: "rgba(255,42,133,0.65)",
    anim: "disco" as any,
    badge: "🌴 VICE CITY",
    emojis: { STRIKE: ["🌴", "🦩", "🏎️", "💵"], TURKEY: ["🌴", "🔥", "🦩", "💵"], PERFECT: ["👑", "🌴", "🏎️", "💎"], _any: ["🌴", "✨"] },
  },

  mascots: [{ emoji: "🌴", anim: "sway", quotes: ["Вайс-Сити не спит — кати шар!"] }, { emoji: "🦩", anim: "dance", quotes: ["Миссия сама себя не пройдёт!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default gta6_theme;
