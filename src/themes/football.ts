import type { ThemePlugin } from "./types";

const football_theme: ThemePlugin = {
  id: "football",
  name: "Футбол",
  category: "sport",
  emoji: "⚽",
  previewBg: "linear-gradient(135deg, #052e16 0%, #16a34a 65%, #ffffff 100%)",

  board: {
    bg: "linear-gradient(135deg, #0a2810 0%, #1a4d26 60%, #041408 100%)",
    headerBg: "rgba(10, 40, 16, 0.92)",
    accent: "#00e676",
    accentText: "#0a2810",
    accentGlow: "0 0 28px rgba(0, 230, 118, 0.55), 0 0 48px rgba(255, 215, 0, 0.15)",
    cardBg: "rgba(8, 32, 14, 0.8)",
    cardBorder: "rgba(0, 230, 118, 0.25)",
    textPrimary: "#ffffff",
    textSecondary: "#86efac",
    tableHeaderBg: "rgba(0, 230, 118, 0.08)",
    tableRowHover: "rgba(0, 230, 118, 0.06)",
    tableRowActive: "rgba(255, 215, 0, 0.14)",
    timerBg: "rgba(0, 60, 20, 0.7)",
    timerBorder: "border-slate-950",
    timerText: "text-white",
    tickerBg: "#0a2810",
    tickerText: "text-white",
    glowColor: "rgba(0, 230, 118, 0.15)",
    fontFamily: "font-sans",
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#052e16] via-[#14532d] to-[#022c22]",
    textClass: "text-[#4ade80] font-black",
    ballClass: "bg-white/20 border-2 border-white",
    emoji: "⚽",
    phase2: "УДАР В ДЕВЯТКУ!",
  },

  standby: {
    color: "#65f99c",
    rgb: "101,249,156",
    second: "#b8ef43",
    gradient: "from-green-300 via-emerald-400 to-lime-400",
  },

  postGame: {
    bg: "bg-[#0a2810]",
    trophy: "⚽",
    title: "МАТЧ ЗАВЕРШЁН",
    titleClass: "text-[#00e676] font-black uppercase",
  },

  banners: {
    border: "#22c55e",
    glow: "rgba(34,197,94,0.65)",
    anim: "pulse" as any,
    badge: "⚽ ФУТБОЛ",
    emojis: { STRIKE: ["⚽", "🥅", "🏆"], TURKEY: ["⚽", "⚽", "⚽", "🔥", "🏆"], FOUL: ["🟨", "🟥", "⚠️"], _any: ["⚽", "🥅", "🏆"] },
  },

  mascots: [{ emoji: "⚽", anim: "roll", quotes: ["Судья смотрит на часы — пора бить!"] }, { emoji: "🥅", anim: "patrol", quotes: ["Удар в девятку принесёт страйк!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default football_theme;
