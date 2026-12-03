import type { ThemePlugin } from "./types";

const mario_theme: ThemePlugin = {
  id: "mario",
  name: "Супер Марио ULTRA+",
  category: "games",
  emoji: "🍄",
  previewBg: "linear-gradient(180deg, #2563eb 0%, #60a5fa 68%, #16a34a 68%, #b45309 100%)",
  board: {
    bg: "bg-gradient-to-b from-[#2563eb] via-[#3b82f6] to-[#1d4ed8]", headerBg: "bg-[#b91c1c]/95 text-white border-b-4 border-[#facc15]", accent: "bg-[#facc15]", accentText: "text-[#facc15]",
    accentGlow: "shadow-[0_5px_0_#1e3a8a,0_0_32px_rgba(250,204,21,0.65)]", cardBg: "bg-white/95", cardBorder: "border-[#1e3a8a] border-2",
    textPrimary: "text-[#0f172a]", textSecondary: "text-[#1d4ed8]",
    tableHeaderBg: "bg-[#facc15]/45", tableRowHover: "hover:bg-[#3b82f6]/10", tableRowActive: "bg-[#facc15]/35",
    timerBg: "bg-[#16a34a]", timerBorder: "border-white", timerText: "text-white",
    tickerBg: "bg-[#9a3412]", tickerText: "text-[#fef08a]", glowColor: "rgba(250,204,21,0.28)",
    fontFamily: "font-sans font-black",
  },
  idle: {
    bgClass: "bg-gradient-to-b from-[#2563eb] to-[#60a5fa]", textClass: "text-[#facc15] font-black uppercase drop-shadow-[0_4px_0_#1e3a8a]", ballClass: "bg-[#dc2626] border-4 border-white",
    emoji: "🍄", phase2: "IT'S-A ME, BOWLING!", cta: "Собери все золотые монетки!",
  },
  standby: { color: "#facc15", rgb: "250,204,21", second: "#ef4444", gradient: "from-yellow-300 via-amber-400 to-red-500" },
  postGame: { bg: "bg-gradient-to-b from-[#1d4ed8] to-[#1e3a8a]", trophy: "⭐", title: "COURSE CLEAR! ПОБЕДА!", titleClass: "text-[#facc15] font-black uppercase" },
  banners: {
    border: "#facc15", glow: "rgba(250,204,21,0.85)", anim: "spark", badge: "🍄 SUPER BOWLING",
    emojis: { STRIKE: ["🍄","⭐","🪙","🔥"], _any: ["🪙","🍄","⭐"] },
    phrases: { good: ["1-UP! {NAME} ВЫБИВАЕТ СУПЕР-УДАР!","{NAME} СОБИРАЕТ ВСЕ ЗОЛОТЫЕ ЗВЁЗДЫ!"], bad: ["НЕ СДАВАЙСЯ, {NAME} — ПРЫГАЙ ЗА СЛЕДУЮЩИМ ШАРОМ!"] },
  },
  mascots: [
    { emoji: "🍄", anim: "jump-spin", quotes: ["Мамма миа! Пора прыгать за страйком!","Время собрать золотые монетки!"] },
    { emoji: "⭐", anim: "dance", quotes: ["Супер-звезда активирована — вперёд!"] },
  ],
  ballIndicator: { style: "mario-blocks" },
  audio: {
    leadWave: "square", subWave: "triangle", fx: "mario_coin",
    reverbMix: 0.14, rhythmStyle: "arcade", scale: [523,659,784,1047,1319,1568,2093,2637],
  },
};
export default mario_theme;
