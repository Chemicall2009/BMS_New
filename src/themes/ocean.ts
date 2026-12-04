import type { ThemePlugin } from "./types";

const ocean_theme: ThemePlugin = {
  id: "ocean", name: "Океан · Бездна ULTRA+", category: "custom", emoji: "🌊",
  previewBg: "linear-gradient(180deg,#083344 0%,#155e75 55%,#06b6d4 100%)",
  board: {
    bg: "bg-gradient-to-b from-[#083344] via-[#0e4f63] to-[#042f2e]",
    headerBg: "bg-[#083344]/90 backdrop-blur-xl text-cyan-50 border-b border-cyan-400/40",
    accent: "bg-gradient-to-r from-[#06b6d4] to-[#2dd4bf]",
    accentText: "text-[#67e8f9]",
    accentGlow: "shadow-[0_0_38px_rgba(6,182,212,0.55)]",
    cardBg: "bg-[#0c4a6e]/55",
    cardBorder: "border-cyan-400/30 border-2",
    textPrimary: "text-cyan-50",
    textSecondary: "text-[#67e8f9]/80",
    tableHeaderBg: "bg-[#155e75]/50",
    tableRowHover: "hover:bg-cyan-400/10",
    tableRowActive: "tv-ocn-active-row bg-[#06b6d4]/25",
    timerBg: "bg-[#0891b2]",
    timerBorder: "border-[#67e8f9]",
    timerText: "text-white",
    tickerBg: "bg-[#083344]",
    tickerText: "text-[#a5f3fc]",
    glowColor: "rgba(6,182,212,0.25)",
    fontFamily: "font-sans",
    fxClass: "tv-theme-fx--ocean",
    customCss: `@keyframes ocnBubbles{0%{background-position:16% 108%,48% 96%,82% 112%,30% 102%;opacity:.6}50%{background-position:20% 44%,42% 36%,78% 50%,34% 28%;opacity:1}100%{background-position:16% -16%,48% -22%,82% -14%,30% -26%;opacity:.6}}
@keyframes ocnCaustics{0%,100%{opacity:.35;transform:scale(.98)}50%{opacity:.7;transform:scale(1.02)}}
@keyframes ocnRow{0%,100%{box-shadow:inset 0 0 20px rgba(6,182,212,.35)}50%{box-shadow:inset 0 0 34px rgba(45,212,191,.45)}}
.tv-theme-fx--ocean{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--ocean{display:none!important}
[data-quality="2"] .tv-theme-fx--ocean{background-image:linear-gradient(170deg,rgba(103,232,249,.18) 0%,transparent 35%),linear-gradient(190deg,rgba(34,211,238,.12) 0%,transparent 40%)}
[data-quality="3"] .tv-theme-fx--ocean,[data-quality="4"] .tv-theme-fx--ocean,[data-quality="5"] .tv-theme-fx--ocean, [data-quality="6"] .tv-theme-fx--ocean {background-image:radial-gradient(4px 4px at 16% 28%,rgba(165,243,252,.7) 60%,transparent),radial-gradient(6px 6px at 48% 62%,rgba(103,232,249,.6) 60%,transparent),radial-gradient(3px 3px at 82% 38%,rgba(207,250,254,.8) 60%,transparent),radial-gradient(5px 5px at 30% 76%,rgba(165,243,252,.5) 60%,transparent);background-size:260px 300px,320px 360px,240px 280px,300px 340px;animation:ocnBubbles 12s ease-in-out infinite}
[data-quality="3"] .tv-ocn-active-row,[data-quality="4"] .tv-ocn-active-row,[data-quality="5"] .tv-ocn-active-row, [data-quality="6"] .tv-ocn-active-row {animation:ocnRow 3s ease-in-out infinite}
[data-quality="4"] .tv-theme-fx--ocean::before,[data-quality="5"] .tv-theme-fx--ocean::before, [data-quality="6"] .tv-theme-fx--ocean::before {content:"";position:absolute;inset:0;background-image:radial-gradient(ellipse 180px 40px at 25% 92%,rgba(45,212,191,.2) 0%,transparent 70%),radial-gradient(ellipse 220px 50px at 75% 95%,rgba(6,182,212,.18) 0%,transparent 70%);animation:ocnCaustics 6s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--ocean::after, [data-quality="6"] .tv-theme-fx--ocean::after {content:"";position:absolute;inset:0;background-image:radial-gradient(10px 14px at 22% 40%,rgba(165,243,252,.6) 30%,rgba(34,211,238,.3) 60%,transparent),radial-gradient(12px 16px at 78% 65%,rgba(207,250,254,.5) 30%,rgba(45,212,191,.3) 60%,transparent);animation:ocnBubbles 16s ease-in-out infinite}`,
  },
  idle: { bgClass: "bg-[#083344]",
    textClass: "text-cyan-200",
    ballClass: "bg-cyan-600/30 border-2 border-cyan-400",
    phase2: "ПОЙМАЙ ВОЛНУ СТРАЙКОВ!",
    cta: "Нырни в бездну идеального броска!",
    emoji: "🌊" },
  standby: { color: "#22d3ee", rgb: "34,211,238", second: "#2dd4bf", gradient: "from-cyan-300 via-teal-400 to-blue-500" },
  postGame: {
    bg: "bg-[#083344]",
    trophy: "🦪",
    title: "ЖЕМЧУЖИНА ОКЕАНА НАЙДЕНА!",
    subtitle: "ПОВЕЛИТЕЛЬ МОРСКИХ ГЛУБИН!",
    winnerBadge: "🔱 ВЛАДЫКА ОКЕАНА",
    titleClass: "text-cyan-200",
  },
  banners: {
    border: "#22d3ee", glow: "rgba(6,182,212,0.85)", badge: "🌊 DEEP STRIKE", anim: "spark",
    emojis: { STRIKE: ["🌊","🐬","🦪","🫧"], _any: ["🌊","🐠"] },
    phrases: { good: ["ЦУНАМИ ОТ {NAME}! ВСЕ КЕГЛИ СМЫТЫ!","ЖЕМЧУЖНЫЙ БРОСОК {NAME}!"], bad: ["ОТЛИВ, {NAME} — СЛЕДУЮЩАЯ ВОЛНА ПРИНЕСЁТ СТРАЙК!"] },
  },
  mascots: [
    { emoji: "🐬", anim: "swim", quotes: ["Плывём к страйку!"] },
    { emoji: "🦪", anim: "float", quotes: ["Жемчужина ждёт тебя!"] },
  ],
  ballIndicator: { style: "ocean-pearls" },
  audio: {
    leadWave: "sine", subWave: "triangle", fx: "bubble_pop",
    reverbMix: 0.24, rhythmStyle: "warm", scale: [262,330,392,494,587,659,784,988],
  },
};
export default ocean_theme;
