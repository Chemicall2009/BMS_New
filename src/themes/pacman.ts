import type { ThemePlugin } from "./types";

const pacman_theme: ThemePlugin = {
  id: "pacman",
  name: "Пакман ULTRA+",
  category: "games",
  emoji: "🟡",
  previewBg: "linear-gradient(135deg, #000000 0%, #1d4ed8 65%, #facc15 100%)",
  board: {
    bg: "bg-black", headerBg: "bg-[#05081c]/95 text-white border-b-2 border-[#2563eb]", accent: "bg-[#facc15]", accentText: "text-[#facc15]",
    accentGlow: "shadow-[0_0_34px_rgba(250,204,21,0.65)]", cardBg: "bg-[#05081c]/90", cardBorder: "border-[#2563eb] border-2",
    textPrimary: "text-white", textSecondary: "text-[#60a5fa]",
    tableHeaderBg: "bg-[#1d4ed8]/30", tableRowHover: "hover:bg-[#1d4ed8]/20", tableRowActive: "bg-[#facc15]/20",
    timerBg: "bg-[#2563eb]", timerBorder: "border-[#facc15]", timerText: "text-[#facc15]",
    tickerBg: "bg-[#05081c]", tickerText: "text-[#facc15]", glowColor: "rgba(37,99,235,0.28)",
    fontFamily: "font-mono uppercase",
  },
  idle: {
    bgClass: "bg-black", textClass: "text-[#facc15] font-mono uppercase", ballClass: "bg-[#facc15]/20 border-4 border-[#2563eb]",
    emoji: "🟡", phase2: "READY! PLAYER 1", cta: "Съешь все кегли на дорожке!",
  },
  standby: { color: "#facc15", rgb: "250,204,21", second: "#2563eb", gradient: "from-yellow-300 via-amber-400 to-blue-600" },
  postGame: { bg: "bg-black", trophy: "🟡", title: "HIGH SCORE! GAME OVER", titleClass: "text-[#facc15] font-mono uppercase" },
  banners: {
    border: "#facc15", glow: "rgba(250,204,21,0.85)", anim: "spark", badge: "🟡 WAKA-WAKA",
    emojis: { STRIKE: ["🟡","🍒","👻","⭐"], _any: ["🟡","👻"] },
    phrases: { good: ["WAKA-WAKA! {NAME} СЪЕЛ ВСЕ КЕГЛИ!","{NAME} ПОЛУЧАЕТ БОНУСНУЮ ВИШЕНКУ!"], bad: ["ПРИЗРАК БЛИЗКО, {NAME} — УСКОРЯЙСЯ!"] },
  },
  mascots: [
    { emoji: "🟡", anim: "roll", quotes: ["Вака-вака! Пора съесть все кегли!","Энерджайзер заряжен — в атаку!"] },
    { emoji: "👻", anim: "patrol", quotes: ["Призраки уже рядом — кати шар!"] },
  ],
  ballIndicator: { style: "pacman-maze" },
  audio: {
    leadWave: "square", subWave: "triangle", fx: "pacman_waka",
    reverbMix: 0.12, rhythmStyle: "arcade", scale: [494,523,622,659,740,784,988,1046],
  },
};
export default pacman_theme;
