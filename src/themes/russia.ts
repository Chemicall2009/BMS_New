import type { ThemePlugin } from "./types";

const russia_theme: ThemePlugin = {
  id: "russia",
  name: "Россия",
  category: "custom",
  emoji: "🪆",
  previewBg: "linear-gradient(135deg, #fff 0%, #0039a6 50%, #d52b1e 100%)",

  board: {
    bg: "bg-[linear-gradient(180deg,#FFFFFF_0%,#FFFFFF_33%,#0039A6_33%,#0039A6_66%,#D52B1E_66%,#D52B1E_100%)]",
    headerBg: "bg-white/95 backdrop-blur-md",
    accent: "bg-[#0039A6]",
    accentText: "text-[#D52B1E]",
    accentGlow: "shadow-[0_4px_0_#002766,0_0_34px_rgba(0,57,166,0.45)]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#0039A6]/30",
    textPrimary: "text-[#0A0A0A]",
    textSecondary: "text-[#0039A6]",
    tableHeaderBg: "bg-[#0039A6]/12",
    tableRowHover: "hover:bg-[#0039A6]/5",
    tableRowActive: "bg-[#D52B1E]/15",
    timerBg: "bg-[#D52B1E]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#0039A6]",
    tickerText: "text-white",
    glowColor: "rgba(0, 57, 166, 0.10)",
    fontFamily: "font-['PT_Sans','Roboto',sans-serif]",
  },

  idle: {
    bgClass: "bg-white",
    textClass: "text-[#0039A6] font-sans",
    ballClass: "bg-white/90 border-2 border-[#D52B1E]",
    emoji: "🪆",
    phase2: "ВПЕРЁД К ПОБЕДЕ!",
  },

  standby: {
    color: "#73aaff",
    rgb: "115,170,255",
    second: "#ff6666",
    gradient: "from-blue-400 via-slate-100 to-red-400",
  },

  postGame: {
    bg: "bg-white",
    trophy: "🏅",
    title: "ИГРА ОКОНЧЕНА",
    titleClass: "text-[#0039A6] font-sans",
  },

  banners: {
    border: "#3b82f6",
    glow: "rgba(239,68,68,0.60)",
    anim: "float" as any,
    badge: "🇷🇺 РОССИЯ",
    emojis: { STRIKE: ["🪆", "❄️", "⭐", "🇷🇺"], PERFECT: ["🪆", "❄️", "👑", "🏆"], FOUL: ["❄️", "🥶"], _any: ["❄️", "🪆"] },
  },

  mascots: [{ emoji: "🪆", anim: "wobble", quotes: ["Эх, раз, да ещё раз!", "Покажем богатырский бросок!"] }, { emoji: "🐻", anim: "salute", quotes: ["Вперёд к победе!", "Дорожка ждёт чемпиона!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default russia_theme;
