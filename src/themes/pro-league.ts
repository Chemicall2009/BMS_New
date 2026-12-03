import type { ThemePlugin } from "./types";

const pro_league_theme: ThemePlugin = {
  id: "pro-league",
  name: "Pro League",
  category: "sport",
  emoji: "🏆",
  previewBg: "linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#eef2f6] via-[#f8fafc] to-[#e2e8f0]",
    headerBg: "bg-[#0f172a]/95 text-white",
    accent: "bg-[#e11d48]",
    accentText: "text-[#e11d48]",
    accentGlow: "shadow-[0_0_24px_rgba(225,29,72,0.45)]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#cbd5e1]",
    textPrimary: "text-[#0f172a]",
    textSecondary: "text-[#475569]",
    tableHeaderBg: "bg-[#e2e8f0]/80",
    tableRowHover: "hover:bg-[#f1f5f9]",
    tableRowActive: "bg-[#e11d48]/12",
    timerBg: "bg-[#e11d48]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#0f172a]",
    tickerText: "text-white",
    glowColor: "rgba(225,29,72,0.12)",
    fontFamily: "font-sans",
  },

  idle: {
    bgClass: "bg-slate-100",
    textClass: "text-slate-800 font-sans",
    ballClass: "bg-white border-2 border-slate-300 shadow-md",
    emoji: "🏆",
    phase2: "ТУРНИРНАЯ АРЕНА!",
  },

  standby: {
    color: "#c2d3e8",
    rgb: "194,211,232",
    second: "#627c9e",
    gradient: "from-slate-100 via-slate-400 to-slate-600",
  },

  postGame: {
    bg: "bg-slate-100",
    trophy: "🏆",
    title: "МАТЧ ОКОНЧЕН",
    titleClass: "text-slate-800",
  },

  banners: {
    border: "#38bdf8",
    glow: "rgba(56,189,248,0.65)",
    anim: "spark" as any,
    badge: "🏆 PRO LEAGUE",
    emojis: { STRIKE: ["🎳", "🔥", "⚡"], _any: ["🎳", "✨"] },
  },

  mascots: [{ emoji: "🏆", anim: "pulse", quotes: ["Кубок ждёт победителя!", "Время показать класс профи!"] }, { emoji: "🎯", anim: "salute", quotes: ["Точность решает исход матча!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default pro_league_theme;
