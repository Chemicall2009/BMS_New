import type { ThemePlugin } from "./types";

const kids_cartoon_theme: ThemePlugin = {
  id: "kids-cartoon",
  name: "Мультяшки",
  category: "kids",
  emoji: "🐻",
  previewBg: "linear-gradient(135deg, #7dd3fc 0%, #fde047 100%)",

  board: {
    bg: "bg-gradient-to-b from-[#7DD3FC] via-[#BAE6FD] to-[#FEF3C7]",
    headerBg: "bg-white/85 backdrop-blur-xl",
    accent: "bg-[#F59E0B]",
    accentText: "text-[#EA580C]",
    accentGlow: "shadow-[0_6px_0_#B45309,0_0_50px_rgba(245,158,11,0.6)]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#FB923C]/25",
    textPrimary: "text-[#451A03]",
    textSecondary: "text-[#78350F]",
    tableHeaderBg: "bg-[#FBBF24]/30",
    tableRowHover: "hover:bg-[#FBBF24]/15",
    tableRowActive: "bg-[#FBBF24]/40",
    timerBg: "bg-[#EC4899]",
    timerBorder: "border-[#FBCFE8]",
    timerText: "text-white",
    tickerBg: "bg-[#7C2D12]",
    tickerText: "text-[#FEF3C7]",
    glowColor: "rgba(251, 191, 36, 0.18)",
    fontFamily: "font-['Fredoka',_'Baloo_2',_'Comic_Sans_MS',cursive]",
  },

  idle: {
    bgClass: "bg-gradient-to-b from-sky-300 to-yellow-200",
    textClass: "text-orange-700 font-black",
    ballClass: "bg-white/60 border-2 border-orange-400",
    emoji: "🦄",
    phase2: "ВЕСЁЛЫЙ БОУЛИНГ!",
  },

  standby: {
    color: "#ff9b45",
    rgb: "255,155,69",
    second: "#ffdf45",
    gradient: "from-orange-300 via-yellow-400 to-red-400",
  },

  postGame: {
    bg: "bg-gradient-to-b from-sky-300 to-yellow-200",
    trophy: "🦄",
    title: "МОЛОДЦЫ!",
    titleClass: "text-orange-700 font-black",
  },

  banners: {
    border: "#f59e0b",
    glow: "rgba(245,158,11,0.65)",
    anim: "pulse" as any,
    badge: "🦄 МУЛЬТЯШКИ",
    emojis: { STRIKE: ["⭐", "🦄", "🌟", "🎈"], PERFECT: ["🦄", "👑", "⭐", "🏆"], _any: ["⭐", "🎈"] },
  },

  mascots: [{ emoji: "🐻", anim: "patrol", quotes: ["Мишка ждёт супер-бросок!", "Давай собьём все-все кегли!"] }, { emoji: "🦁", anim: "roar", quotes: ["Р-р-р! Покажи силу чемпиона!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default kids_cartoon_theme;
