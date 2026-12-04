import type { ThemePlugin } from "./types";

const pacman_theme: ThemePlugin = {
  id: "pacman", name: "Пакман ULTRA+", category: "games", emoji: "🟡",
  previewBg: "linear-gradient(135deg,#000 0%,#1d4ed8 65%,#facc15 100%)",
  board: {
    bg: "bg-black",
    headerBg: "bg-[#05081c]/95 text-white border-b-2 border-[#2563eb]",
    accent: "bg-[#facc15]",
    accentText: "text-[#facc15]",
    accentGlow: "shadow-[0_0_34px_rgba(250,204,21,0.65)]",
    cardBg: "bg-[#05081c]/90",
    cardBorder: "border-[#2563eb] border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#60a5fa]",
    tableHeaderBg: "bg-[#1d4ed8]/30",
    tableRowHover: "hover:bg-[#1d4ed8]/20",
    tableRowActive: "bg-[#facc15]/20",
    timerBg: "bg-[#2563eb]",
    timerBorder: "border-[#facc15]",
    timerText: "text-[#facc15]",
    tickerBg: "bg-[#05081c]",
    tickerText: "text-[#facc15]",
    glowColor: "rgba(37,99,235,0.28)",
    fontFamily: "font-mono uppercase",
    fxClass: "tv-theme-fx--pacman",
    customCss: `@keyframes pacDots{0%{background-position:0px 22%,0px 78%,0 0}100%{background-position:240px 22%,-240px 78%,0 0}}
@keyframes pacPower{0%,100%{opacity:.6;transform:scale(.95)}50%{opacity:1;transform:scale(1.06)}}
.tv-theme-fx--pacman{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--pacman{display:none!important}
[data-quality="2"] .tv-theme-fx--pacman{background-image:linear-gradient(90deg,rgba(37,99,235,.22) 1px,transparent 1px),linear-gradient(rgba(37,99,235,.22) 1px,transparent 1px);background-size:64px 64px}
[data-quality="3"] .tv-theme-fx--pacman,[data-quality="4"] .tv-theme-fx--pacman,[data-quality="5"] .tv-theme-fx--pacman, [data-quality="6"] .tv-theme-fx--pacman {background-image:radial-gradient(3px 3px at 20px 22%,#fde047 80%,transparent),radial-gradient(3px 3px at 60px 78%,#fde047 80%,transparent),linear-gradient(90deg,rgba(37,99,235,.16) 1px,transparent 1px);background-size:120px 100%,120px 100%,80px 80px;animation:pacDots 7s linear infinite}
[data-quality="4"] .tv-theme-fx--pacman::before,[data-quality="5"] .tv-theme-fx--pacman::before, [data-quality="6"] .tv-theme-fx--pacman::before {content:"";position:absolute;inset:0;background-image:radial-gradient(5px 5px at 18% 32%,#f43f5e 60%,transparent),radial-gradient(5px 5px at 52% 68%,#38bdf8 60%,transparent),radial-gradient(5px 5px at 84% 28%,#fb923c 60%,transparent);background-size:380px 380px,440px 440px,360px 360px;animation:pacPower 2.8s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--pacman::after, [data-quality="6"] .tv-theme-fx--pacman::after {content:"";position:absolute;inset:0;background-image:radial-gradient(12px 12px at 12% 20%,#fef08a 30%,rgba(250,204,21,.35) 70%,transparent),radial-gradient(12px 12px at 88% 80%,#fef08a 30%,rgba(250,204,21,.35) 70%,transparent);animation:pacPower 1.5s ease-in-out infinite}`,
  },
  idle: { bgClass: "bg-black",
    textClass: "text-[#facc15] font-mono uppercase",
    ballClass: "bg-[#facc15]/20 border-4 border-[#2563eb]",
    phase2: "READY! PLAYER 1",
    cta: "Съешь все кегли!",
    emoji: "🟡" },
  standby: { color: "#facc15", rgb: "250,204,21", second: "#2563eb", gradient: "from-yellow-300 via-amber-400 to-blue-600" },
  postGame: {
    bg: "bg-black",
    trophy: "🟡",
    title: "NEW HIGH SCORE! STAGE CLEAR!",
    subtitle: "ВСЕ ПРИЗРАКИ ПОВЕРЖЕНЫ!",
    winnerBadge: "🟡 PAC-MASTER",
    titleClass: "text-[#facc15]",
  },
  banners: {
    border: "#facc15", glow: "rgba(250,204,21,0.85)", badge: "🟡 WAKA-WAKA", anim: "spark",
    emojis: { STRIKE: ["🟡","🍒","👻","⭐"], _any: ["🟡","👻"] },
    phrases: { good: ["WAKA-WAKA! {NAME} СЪЕЛ ВСЕ КЕГЛИ!","{NAME} ПОЛУЧАЕТ БОНУСНУЮ ВИШЕНКУ!"], bad: ["ПРИЗРАК БЛИЗКО, {NAME} — УСКОРЯЙСЯ!"] },
  },
  mascots: [
    { emoji: "🟡", anim: "roll", quotes: ["Вака-вака! Пора съесть все кегли!"] },
    { emoji: "👻", anim: "patrol", quotes: ["Призраки уже рядом!"] },
  ],
  ballIndicator: { style: "pacman-maze" },
  audio: {
    leadWave: "square", subWave: "triangle", fx: "pacman_waka",
    reverbMix: 0.12, rhythmStyle: "arcade", scale: [494,523,622,659,740,784,988,1046],
  },
};
export default pacman_theme;
