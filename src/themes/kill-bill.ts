import type { ThemePlugin } from "./types";

const kill_bill_theme: ThemePlugin = {
  id: "kill-bill",
  name: "Убить Билла",
  category: "movies",
  emoji: "⚔️",
  previewBg: "linear-gradient(135deg, #facc15 0%, #eab308 75%, #09090b 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#facc15] via-[#eab308] to-[#ca8a04]",
    headerBg: "bg-[#09090b]/95 text-[#facc15]",
    accent: "bg-[#dc2626]",
    accentText: "text-[#dc2626]",
    accentGlow: "shadow-[0_5px_0_#09090b,0_0_28px_rgba(220,38,38,0.55)]",
    cardBg: "bg-[#fef9c3]/95",
    cardBorder: "border-[#09090b] border-2",
    textPrimary: "text-[#09090b]",
    textSecondary: "text-[#18181b]",
    tableHeaderBg: "bg-[#09090b] text-[#facc15]",
    tableRowHover: "hover:bg-black/10",
    tableRowActive: "bg-[#dc2626]/25",
    timerBg: "bg-[#dc2626]",
    timerBorder: "border-[#09090b]",
    timerText: "text-white",
    tickerBg: "bg-[#09090b]",
    tickerText: "text-[#facc15]",
    glowColor: "rgba(220,38,38,0.22)",
    fontFamily: "font-sans font-black",
  },

  idle: {
    bgClass: "bg-[#facc15]",
    textClass: "text-[#09090b] font-black uppercase",
    ballClass: "bg-[#09090b] border-2 border-[#dc2626]",
    emoji: "⚔️",
    phase2: "РЕШАЮЩИЙ УДАР!",
  },

  standby: {
    color: "#ffdc38",
    rgb: "255,220,56",
    second: "#e52d38",
    gradient: "from-yellow-300 via-red-500 to-yellow-400",
  },

  postGame: {
    bg: "bg-[#facc15]",
    trophy: "⚔️",
    title: "МЕСТЬ СВЕРШИЛАСЬ!",
    titleClass: "text-[#09090b] font-black uppercase",
  },

  banners: {
    border: "#facc15",
    glow: "rgba(220,38,38,0.70)",
    anim: "spark" as any,
    badge: "⚔️ KILL BILL",
    emojis: { STRIKE: ["⚔️", "🩸", "🐉", "⚡"], TURKEY: ["⚔️", "🩸", "🔥", "🐉"], PERFECT: ["⚔️", "👑", "🐉", "🏆"], _any: ["⚔️", "💛"] },
  },

  mascots: [{ emoji: "⚔️", anim: "patrol", quotes: ["Клинок Хаттори Ханзо ждёт удара!"] }, { emoji: "🐉", anim: "pulse", quotes: ["Десять целей — один решающий бросок!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default kill_bill_theme;
