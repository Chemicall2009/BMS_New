import type { ThemePlugin } from "./types";

const retro_8bit_theme: ThemePlugin = {
  id: "retro-8bit", name: "Ретро 8-бит ULTRA+", category: "games", emoji: "👾",
  previewBg: "linear-gradient(135deg,#000 0%,#052e16 55%,#22c55e 100%)",
  board: {
    bg: "bg-black",
    headerBg: "bg-[#041409]/95 text-[#4ade80] border-b-2 border-[#4ade80]",
    accent: "bg-[#4ade80]",
    accentText: "text-[#4ade80]",
    accentGlow: "shadow-[0_0_28px_rgba(74,222,128,0.65)]",
    cardBg: "bg-[#051a0c]/90",
    cardBorder: "border-[#4ade80]/50 border-2",
    textPrimary: "text-[#dcfce7]",
    textSecondary: "text-[#4ade80]/80",
    tableHeaderBg: "bg-[#22c55e]/20",
    tableRowHover: "hover:bg-[#4ade80]/10",
    tableRowActive: "bg-[#4ade80]/20",
    timerBg: "bg-[#16a34a]",
    timerBorder: "border-[#4ade80]",
    timerText: "text-white",
    tickerBg: "bg-[#052e16]",
    tickerText: "text-[#4ade80]",
    glowColor: "rgba(74,222,128,0.25)",
    fontFamily: "font-mono uppercase",
    fxClass: "tv-theme-fx--retro-8bit",
    customCss: `@keyframes retroStars{0%{background-position:0% 0%,25% 0%,60% 0%,85% 0%}100%{background-position:0% 100%,25% 100%,60% 100%,85% 100%}}
.tv-theme-fx--retro-8bit{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--retro-8bit{display:none!important}
[data-quality="2"] .tv-theme-fx--retro-8bit{background-image:repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(74,222,128,.12) 3px,rgba(74,222,128,.12) 4px)}
[data-quality="3"] .tv-theme-fx--retro-8bit,[data-quality="4"] .tv-theme-fx--retro-8bit,[data-quality="5"] .tv-theme-fx--retro-8bit, [data-quality="6"] .tv-theme-fx--retro-8bit {background-image:radial-gradient(2.5px 2.5px at 14% 20%,#4ade80 80%,transparent),radial-gradient(2.5px 2.5px at 42% 55%,#facc15 80%,transparent),radial-gradient(2.5px 2.5px at 72% 35%,#38bdf8 80%,transparent),radial-gradient(2.5px 2.5px at 88% 78%,#f43f5e 80%,transparent);background-size:200px 260px,260px 300px,220px 280px,280px 320px;animation:retroStars 10s linear infinite}
[data-quality="4"] .tv-theme-fx--retro-8bit::before,[data-quality="5"] .tv-theme-fx--retro-8bit::before, [data-quality="6"] .tv-theme-fx--retro-8bit::before {content:"";position:absolute;inset:0;background-image:repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(74,222,128,.14) 3px,rgba(74,222,128,.14) 4px)}
[data-quality="5"] .tv-theme-fx--retro-8bit::after, [data-quality="6"] .tv-theme-fx--retro-8bit::after {content:"";position:absolute;inset:0;background-image:radial-gradient(8px 8px at 22% 30%,#4ade80 40%,transparent),radial-gradient(8px 8px at 78% 70%,#facc15 40%,transparent);background-size:480px 480px,540px 540px;animation:retroStars 6s linear infinite}`,
  },
  idle: { bgClass: "bg-black",
    textClass: "text-green-400 font-mono tracking-widest",
    ballClass: "bg-transparent border-4 border-green-400",
    phase2: "INSERT COIN • PRESS START!",
    cta: "Побей аркадный рекорд!",
    emoji: "👾" },
  standby: { color: "#4ade80", rgb: "74,222,128", second: "#facc15", gradient: "from-green-300 via-emerald-400 to-yellow-400" },
  postGame: {
    bg: "bg-black",
    trophy: "👾",
    title: "GAME OVER • NEW HIGH SCORE!",
    subtitle: "ВПИШИ ИМЯ В ЗАЛ СЛАВЫ 8-BIT!",
    winnerBadge: "🕹️ ARCADE LEGEND",
    titleClass: "text-[#4ade80]",
  },
  banners: {
    border: "#4ade80", glow: "rgba(74,222,128,0.85)", badge: "👾 8-BIT COMBO", anim: "spark",
    emojis: { STRIKE: ["👾","🕹️","❤️","⚡"], _any: ["👾","🕹️"] },
    phrases: { good: ["CRITICAL HIT! {NAME} +1000 PTS!","COMBO X10 ОТ {NAME}!"], bad: ["TRY AGAIN, {NAME}! ЖИЗНИ ЕЩЁ ЕСТЬ!"] },
  },
  mascots: [
    { emoji: "👾", anim: "patrol", quotes: ["INSERT COIN • ВРЕМЯ СТРАЙКА!"] },
    { emoji: "🕹️", anim: "pulse", quotes: ["Жми на старт!"] },
  ],
  ballIndicator: { style: "retro-hearts" },
  audio: {
    leadWave: "square", subWave: "square", fx: "laser_zap",
    reverbMix: 0.1, rhythmStyle: "arcade", scale: [262,294,330,392,440,523,587,659],
  },
};
export default retro_8bit_theme;
