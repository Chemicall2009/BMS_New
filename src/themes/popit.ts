import type { ThemePlugin } from "./types";

const popit_theme: ThemePlugin = {
  id: "popit",
  name: "Поп-ит",
  category: "kids",
  emoji: "🫧",
  previewBg: "linear-gradient(135deg, #1e1b4b 0%, #ec4899 50%, #facc15 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#1e1b4b] via-[#311042] to-[#0f172a]",
    headerBg: "bg-[#17143b]/90 backdrop-blur-xl",
    accent: "bg-[#f43f5e]",
    accentText: "text-[#facc15]",
    accentGlow: "shadow-[0_6px_0_#881337,0_0_40px_rgba(244,63,94,0.6)]",
    cardBg: "bg-[#252159]/85",
    cardBorder: "border-[#38bdf8]/45",
    textPrimary: "text-white",
    textSecondary: "text-[#7dd3fc]",
    tableHeaderBg: "bg-[#f43f5e]/20",
    tableRowHover: "hover:bg-[#38bdf8]/15",
    tableRowActive: "bg-gradient-to-r from-[#f43f5e]/35 via-[#facc15]/25 to-[#10b981]/30",
    timerBg: "bg-[#ec4899]",
    timerBorder: "border-[#facc15]",
    timerText: "text-white",
    tickerBg: "bg-[#0f172a]",
    tickerText: "text-[#facc15]",
    glowColor: "rgba(244, 63, 94, 0.25)",
    fontFamily: "font-['Fredoka_One',_'Bubblegum_Sans',cursive]",
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#1e1b4b] via-[#311042] to-[#0f172a]",
    textClass: "text-[#facc15] font-black",
    ballClass: "bg-[#f43f5e]/30 border-2 border-[#38bdf8]",
    emoji: "🫧",
    phase2: "ЛОПНИ ВСЕ 10 КЕГЛЬ!",
  },

  standby: {
    color: "#ffdf45",
    rgb: "255,223,69",
    second: "#ff5b91",
    gradient: "from-yellow-300 via-pink-400 to-cyan-400",
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#A78BFA] to-[#38BDF8]",
    trophy: "🫧",
    title: "ИГРА ОКОНЧЕНА!",
    titleClass: "text-purple-900 font-black",
  },

  banners: {
    border: "#a855f7",
    glow: "rgba(168,85,247,0.65)",
    anim: "pulse" as any,
    badge: "🫧 POP IT",
    emojis: { STRIKE: ["🫧", "🎈", "🌈", "✨"], PERFECT: ["🫧", "🌈", "👑", "🏆"], _any: ["🫧", "🌈"] },
  },

  mascots: [{ emoji: "🫧", anim: "bounce", quotes: ["Лопни все 10 кегль разом!", "Чпок! Время для нового броска!"] }, { emoji: "🎈", anim: "float", quotes: ["Яркий страйк на подходе!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default popit_theme;
