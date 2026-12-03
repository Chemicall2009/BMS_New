import type { ThemePlugin } from "./types";

const mortal_kombat_theme: ThemePlugin = {
  id: "mortal-kombat",
  name: "Мортал Комбат",
  category: "games",
  emoji: "🐉",
  previewBg: "linear-gradient(135deg, #090505 0%, #991b1b 60%, #f59e0b 100%)",

  board: {
    bg: "bg-gradient-to-b from-[#090505] via-[#1f0707] to-[#090505]",
    headerBg: "bg-[#140404]/95",
    accent: "bg-[#dc2626]",
    accentText: "text-[#f59e0b]",
    accentGlow: "shadow-[0_0_40px_rgba(220,38,38,0.7)]",
    cardBg: "bg-[#170606]/85",
    cardBorder: "border-[#dc2626]/45",
    textPrimary: "text-[#fef2f2]",
    textSecondary: "text-[#fca5a5]",
    tableHeaderBg: "bg-[#dc2626]/20",
    tableRowHover: "hover:bg-[#dc2626]/10",
    tableRowActive: "bg-[#dc2626]/30",
    timerBg: "bg-[#b91c1c]",
    timerBorder: "border-[#f59e0b]",
    timerText: "text-[#fef08a]",
    tickerBg: "bg-[#090505]",
    tickerText: "text-[#f59e0b]",
    glowColor: "rgba(220,38,38,0.25)",
    fontFamily: "font-serif uppercase",
  },

  idle: {
    bgClass: "bg-[#090505]",
    textClass: "text-[#f59e0b] font-serif uppercase",
    ballClass: "bg-[#991b1b]/50 border-2 border-[#f59e0b]",
    emoji: "🐉",
    phase2: "ИСПЫТАЙ СВОЮ СИЛУ!",
  },

  standby: {
    color: "#ffab44",
    rgb: "255,171,68",
    second: "#e6383b",
    gradient: "from-amber-400 via-red-500 to-orange-600",
  },

  postGame: {
    bg: "bg-[#090505]",
    trophy: "🐉",
    title: "FLAWLESS VICTORY!",
    titleClass: "text-[#f59e0b] font-serif uppercase",
  },

  banners: {
    border: "#f59e0b",
    glow: "rgba(220,38,38,0.70)",
    anim: "spark" as any,
    badge: "🐉 MORTAL KOMBAT",
    emojis: { STRIKE: ["🐉", "🔥", "⚡", "💀"], TURKEY: ["🐉", "🔥", "💀", "🏆"], PERFECT: ["🐉", "👑", "🔥", "🏆"], _any: ["🐉", "🔥"] },
  },

  mascots: [{ emoji: "🐉", anim: "pulse", quotes: ["Иди сюда! Кегли ждут фаталити!"] }, { emoji: "🔥", anim: "dance", quotes: ["Битва за страйк продолжается!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default mortal_kombat_theme;
