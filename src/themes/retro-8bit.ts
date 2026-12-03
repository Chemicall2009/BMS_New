import type { ThemePlugin } from "./types";

const retro_8bit_theme: ThemePlugin = {
  id: "retro-8bit",
  name: "Ретро 8-бит ULTRA+",
  category: "games",
  emoji: "👾",
  previewBg: "linear-gradient(135deg, #000000 0%, #052e16 55%, #22c55e 100%)",
  board: {
    bg: "bg-black", headerBg: "bg-[#041409]/95 text-[#4ade80] border-b-2 border-[#4ade80]", accent: "bg-[#4ade80]", accentText: "text-[#4ade80]",
    accentGlow: "shadow-[0_0_28px_rgba(74,222,128,0.65)]", cardBg: "bg-[#051a0c]/90", cardBorder: "border-[#4ade80]/50 border-2",
    textPrimary: "text-[#dcfce7]", textSecondary: "text-[#4ade80]/80",
    tableHeaderBg: "bg-[#22c55e]/20", tableRowHover: "hover:bg-[#4ade80]/10", tableRowActive: "bg-[#4ade80]/20",
    timerBg: "bg-[#16a34a]", timerBorder: "border-[#4ade80]", timerText: "text-white",
    tickerBg: "bg-[#052e16]", tickerText: "text-[#4ade80]", glowColor: "rgba(74,222,128,0.25)",
    fontFamily: "font-mono uppercase",
  },
  idle: {
    bgClass: "bg-black", textClass: "text-green-400 font-mono tracking-widest", ballClass: "bg-transparent border-4 border-green-400",
    emoji: "👾", phase2: "INSERT COIN • PRESS START!", cta: "Побей аркадный рекорд!",
  },
  standby: { color: "#4ade80", rgb: "74,222,128", second: "#facc15", gradient: "from-green-300 via-emerald-400 to-yellow-400" },
  postGame: { bg: "bg-black", trophy: "👾", title: "NEW HIGH SCORE • GAME OVER", titleClass: "text-green-400 font-mono tracking-widest" },
  banners: {
    border: "#4ade80", glow: "rgba(74,222,128,0.85)", anim: "spark", badge: "👾 8-BIT COMBO",
    emojis: { STRIKE: ["👾","🕹️","❤️","⚡"], _any: ["👾","🕹️"] },
    phrases: { good: ["CRITICAL HIT! {NAME} ВЫБИЛ +1000 PTS!","COMBO X10 ОТ {NAME}!"], bad: ["TRY AGAIN, {NAME}! ЖИЗНИ ЕЩЁ ЕСТЬ!"] },
  },
  mascots: [
    { emoji: "👾", anim: "patrol", quotes: ["INSERT COIN • ВРЕМЯ СТРАЙКА!","8-BIT POWER НА МАКСИМУМ!"] },
    { emoji: "🕹️", anim: "pulse", quotes: ["Жми на старт и сбивай все 10!"] },
  ],
  ballIndicator: { style: "retro-hearts" },
  audio: {
    leadWave: "square", subWave: "square", fx: "laser_zap",
    reverbMix: 0.1, rhythmStyle: "arcade", scale: [262,294,330,392,440,523,587,659],
  },
};
export default retro_8bit_theme;
