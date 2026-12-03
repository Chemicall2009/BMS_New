import type { ThemePlugin } from "./types";

const jdm_theme: ThemePlugin = {
  id: "jdm",
  name: "JDM · Ночной Токио",
  category: "sport",
  emoji: "🏎️",
  previewBg: "linear-gradient(135deg, #090d16 0%, #ef4444 60%, #a855f7 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#090d16] via-[#171923] to-[#240b36]",
    headerBg: "bg-[#090d16]/90 backdrop-blur-xl",
    accent: "bg-[#ef4444]",
    accentText: "text-[#f87171]",
    accentGlow: "shadow-[0_0_35px_rgba(239,68,68,0.55)]",
    cardBg: "bg-[#111827]/80",
    cardBorder: "border-[#ef4444]/35",
    textPrimary: "text-slate-100",
    textSecondary: "text-slate-400",
    tableHeaderBg: "bg-[#ef4444]/15",
    tableRowHover: "hover:bg-[#a855f7]/10",
    tableRowActive: "bg-[#ef4444]/25",
    timerBg: "bg-[#ef4444]",
    timerBorder: "border-white/20",
    timerText: "text-white",
    tickerBg: "bg-[#090d16]",
    tickerText: "text-[#f87171]",
    glowColor: "rgba(239,68,68,0.18)",
    fontFamily: "font-mono",
  },

  idle: {
    bgClass: "bg-[#090d16]",
    textClass: "text-[#f87171] font-mono uppercase",
    ballClass: "bg-[#ef4444]/30 border-2 border-[#ef4444]",
    emoji: "🏎️",
    phase2: "НОЧНОЙ ДРИФТ ТОКИО!",
  },

  standby: {
    color: "#ff7676",
    rgb: "255,118,118",
    second: "#e72d43",
    gradient: "from-red-400 via-rose-500 to-orange-500",
  },

  postGame: {
    bg: "bg-[#090d16]",
    trophy: "🏎️",
    title: "ФИНИШ! НОВЫЙ РЕКОРД ТРАССЫ",
    titleClass: "text-[#f87171] font-mono uppercase",
  },

  banners: {
    border: "#ef4444",
    glow: "rgba(168,85,247,0.65)",
    anim: "spark" as any,
    badge: "🏎️ JDM DRIFT",
    emojis: { STRIKE: ["🏎️", "💨", "🔥", "🇯🇵"], TURKEY: ["🏎️", "🔥", "💨", "🏆"], PERFECT: ["🏎️", "👑", "🔥", "🏆"], _any: ["🏎️", "💨"] },
  },

  mascots: [{ emoji: "🏎️", anim: "patrol", quotes: ["Турбина прогрета! Жми на газ!"] }, { emoji: "💨", anim: "float", quotes: ["Ночной Токио ждёт новый рекорд!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default jdm_theme;
