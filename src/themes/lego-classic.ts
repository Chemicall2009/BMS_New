import type { ThemePlugin } from "./types";

const lego_classic_theme: ThemePlugin = {
  id: "lego-classic",
  name: "Лего Классик",
  category: "kids",
  emoji: "🧱",
  previewBg: "linear-gradient(135deg, #fef08a 0%, #dc2626 100%)",

  board: {
    bg: "#FFF8E7",
    headerBg: "#E3000B",
    accent: "#FFD500",
    accentText: "#0057A8",
    accentGlow: "0 0 25px rgba(255,213,0,0.55)",
    cardBg: "#FFFFFF",
    cardBorder: "#1A1A1A",
    textPrimary: "#1A1A1A",
    textSecondary: "#5A5A5A",
    tableHeaderBg: "bg-[#5555ff]",
    tableRowHover: "hover:bg-[#ffffff]/10",
    tableRowActive: "bg-[#ffff55]/20",
    timerBg: "#0057A8",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "#1A1A1A",
    tickerText: "text-white",
    glowColor: "transparent",
    fontFamily: "system-ui, 'Segoe UI', sans-serif",
  },

  idle: {
    bgClass: "bg-[#FFF8E7]",
    textClass: "text-[#0057A8] font-black",
    ballClass: "bg-[#FFD500] border-2 border-[#1A1A1A]",
    emoji: "🧱",
    phase2: "СОБЕРИ СВОЙ СТРАЙК!",
  },

  standby: {
    color: "#ffd500",
    rgb: "255,213,0",
    second: "#1680ff",
    gradient: "from-yellow-300 via-blue-400 to-red-500",
  },

  postGame: {
    bg: "bg-[#FFF8E7]",
    trophy: "🧱",
    title: "ИГРА ЗАВЕРШЕНА",
    titleClass: "text-[#0057A8] font-sans",
  },

  banners: {
    border: "#ef4444",
    glow: "rgba(250,204,21,0.65)",
    anim: "pulse" as any,
    badge: "🧱 LEGO",
    emojis: { STRIKE: ["🎳", "🔥", "⚡"], _any: ["🎳", "✨"] },
  },

  mascots: [{ emoji: "🧱", anim: "bounce", quotes: ["Строим серию страйков!", "Блок за блоком к победе!"] }, { emoji: "👷", anim: "salute", quotes: ["Всё по инструкции: целься в центр!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default lego_classic_theme;
