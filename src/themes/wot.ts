import type { ThemePlugin } from "./types";

const wot_theme: ThemePlugin = {
  id: "wot",
  name: "Мир Танков",
  category: "games",
  emoji: "🪖",
  previewBg: "linear-gradient(135deg, #141a11 0%, #4d7c0f 60%, #f97316 100%)",

  board: {
    bg: "bg-gradient-to-b from-[#1a2216] via-[#242e1e] to-[#121710]",
    headerBg: "bg-[#141a11]/90",
    accent: "bg-[#f97316]",
    accentText: "text-[#fb923c]",
    accentGlow: "shadow-[0_0_30px_rgba(249,115,22,0.45)]",
    cardBg: "bg-[#1f281a]/85",
    cardBorder: "border-[#65a30d]/40",
    textPrimary: "text-[#ecfccb]",
    textSecondary: "text-[#a3e635]/80",
    tableHeaderBg: "bg-[#3f6212]/40",
    tableRowHover: "hover:bg-[#65a30d]/15",
    tableRowActive: "bg-[#f97316]/25",
    timerBg: "bg-[#ea580c]",
    timerBorder: "border-[#bef264]/40",
    timerText: "text-white",
    tickerBg: "bg-[#141a11]",
    tickerText: "text-[#fb923c]",
    glowColor: "rgba(101,163,13,0.16)",
    fontFamily: "font-mono uppercase",
  },

  idle: {
    bgClass: "bg-[#1a2216]",
    textClass: "text-[#fb923c] font-mono uppercase",
    ballClass: "bg-[#4d7c0f]/40 border-2 border-[#f97316]",
    emoji: "🪖",
    phase2: "К БОЮ ГОТОВ!",
  },

  standby: {
    color: "#ffab5d",
    rgb: "255,171,93",
    second: "#c43d2d",
    gradient: "from-orange-300 via-amber-500 to-red-600",
  },

  postGame: {
    bg: "bg-[#1a2216]",
    trophy: "🪖",
    title: "БОЙ ОКОНЧЕН! ПОБЕДА!",
    titleClass: "text-[#fb923c] font-mono uppercase",
  },

  banners: {
    border: "#fb923c",
    glow: "rgba(249,115,22,0.65)",
    anim: "spark" as any,
    badge: "🪖 ТАНКОВЫЙ БОЙ",
    emojis: { STRIKE: ["🪖", "💥", "🎯", "🔥"], TURKEY: ["🪖", "💥", "🔥", "🏆"], PERFECT: ["🪖", "👑", "💥", "🏆"], _any: ["🪖", "💥"] },
  },

  mascots: [{ emoji: "🪖", anim: "salute", quotes: ["Орудие заряжено! Ждём выстрел!"] }, { emoji: "🎯", anim: "pulse", quotes: ["Сведение полное — пора пробивать!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default wot_theme;
