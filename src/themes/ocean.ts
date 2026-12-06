import type { ThemePlugin } from "./types";

const ocean_theme: ThemePlugin = {
  id: "ocean", name: "Океан · Глубины и Жемчуг ULTRA+", category: "custom", emoji: "🌊",
  previewBg: "linear-gradient(180deg,#083344 0%,#155e75 55%,#06b6d4 100%)",
  board: {
    bg: "bg-gradient-to-b from-[#083344] via-[#0e4f63] to-[#042f2e]",
    headerBg: "bg-[#083344]/90 backdrop-blur-xl text-cyan-50 border-b border-cyan-400/40",
    accent: "bg-gradient-to-r from-[#06b6d4] to-[#2dd4bf]",
    accentText: "text-[#67e8f9]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#0c4a6e]/55",
    cardBorder: "border-cyan-400/30 border-2",
    textPrimary: "text-cyan-50",
    textSecondary: "text-[#67e8f9]/80",
    tableHeaderBg: "bg-[#155e75]/50",
    tableRowHover: "hover:bg-cyan-400/10",
    tableRowActive: "tv-ocn-active-row bg-[#06b6d4]/25 border-l-4 border-[#22d3ee]",
    timerBg: "bg-[#0891b2]",
    timerBorder: "border-[#67e8f9]",
    timerText: "text-white",
    tickerBg: "bg-[#083344]",
    tickerText: "text-[#a5f3fc]",
    glowColor: "rgba(6,182,212,0.25)",
    fontFamily: "font-sans",
    fxClass: "tv-theme-fx--ocean",
    customCss: `.tv-theme-fx--ocean{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--ocean{display:none!important}
[data-quality="2"] .tv-theme-fx--ocean{border:3px solid rgba(6,182,212,.55);background-image:linear-gradient(170deg,rgba(103,232,249,.12) 0%,transparent 35%)}
[data-quality="3"] .tv-theme-fx--ocean{border:3px solid rgba(34,211,238,.65);background-image:radial-gradient(4px 4px at 16% 28%,rgba(165,243,252,.7) 60%,transparent),radial-gradient(6px 6px at 48% 62%,rgba(103,232,249,.6) 60%,transparent),radial-gradient(3px 3px at 82% 38%,rgba(207,250,254,.8) 60%,transparent),radial-gradient(5px 5px at 30% 76%,rgba(165,243,252,.5) 60%,transparent);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--ocean,[data-quality="5"] .tv-theme-fx--ocean,[data-quality="6"] .tv-theme-fx--ocean{border:3px solid rgba(6,182,212,.85);background-image:radial-gradient(5px 5px at 14% 22%,#fff 28%,rgba(34,211,238,.6) 68%,transparent 78%),radial-gradient(6px 6px at 46% 66%,#ecfeff 28%,rgba(6,182,212,.6) 68%,transparent 78%),radial-gradient(4px 4px at 78% 30%,#fff 28%,rgba(45,212,191,.6) 68%,transparent 78%),radial-gradient(5px 5px at 90% 76%,#cffafe 28%,rgba(34,211,238,.5) 68%,transparent 78%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--ocean::before,[data-quality="5"] .tv-theme-fx--ocean::before,[data-quality="6"] .tv-theme-fx--ocean::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(5px 14px at 12% 20%,#ecfeff 30%,rgba(34,211,238,.5) 65%,transparent 78%),radial-gradient(7px 7px at 28% 58%,#fff 25%,rgba(6,182,212,.5) 60%,transparent 75%),radial-gradient(4px 16px at 44% 30%,#cffafe 30%,rgba(45,212,191,.5) 65%,transparent 78%),radial-gradient(6px 6px at 62% 74%,#fff 25%,rgba(34,211,238,.5) 60%,transparent 75%),radial-gradient(5px 14px at 78% 22%,#ecfeff 30%,rgba(6,182,212,.5) 65%,transparent 78%),radial-gradient(7px 7px at 92% 64%,#fff 25%,rgba(45,212,191,.5) 60%,transparent 75%);background-size:256px 256px;opacity:.6;animation:ocnBubbleRise 4.2s linear infinite}
[data-quality="5"] .tv-theme-fx--ocean,[data-quality="6"] .tv-theme-fx--ocean{border:4px solid #22d3ee}
[data-quality="5"] .tv-theme-fx--ocean::after,[data-quality="6"] .tv-theme-fx--ocean::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(8px 8px at 18% 26%,rgba(165,243,252,.6) 30%,rgba(34,211,238,.2) 65%,transparent 78%),radial-gradient(10px 10px at 38% 70%,rgba(207,250,254,.5) 30%,rgba(6,182,212,.2) 65%,transparent 78%),radial-gradient(7px 7px at 58% 20%,rgba(236,254,255,.6) 30%,rgba(45,212,191,.2) 65%,transparent 78%),radial-gradient(9px 9px at 76% 64%,rgba(165,243,252,.5) 30%,rgba(34,211,238,.2) 65%,transparent 78%),radial-gradient(8px 8px at 92% 36%,rgba(207,250,254,.6) 30%,rgba(6,182,212,.2) 65%,transparent 78%);background-size:256px 256px;opacity:.5;animation:ocnCausticDrift 7s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-ocean::after,[data-quality="5"].tv-theme-ocean::after,[data-quality="6"].tv-theme-ocean::after{content:"🌊 ГЛУБИНЫ ОКЕАНА · ЖЕМЧУЖИНА! 🦪";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#0e7490,#06b6d4,#2dd4bf);border:2px solid #ecfeff;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:ocnBanner 18s ease-in-out infinite}
@keyframes ocnBubbleRise{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes ocnCausticDrift{0%{transform:translate3d(18px,22px,0)}100%{transform:translate3d(-18px,-22px,0)}}
@keyframes ocnBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%{transform:translate3d(0,0,0);opacity:1}91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },
  idle: { bgClass: "bg-gradient-to-b from-[#083344] via-[#0e4f63] to-[#042f2e]", textClass: "text-cyan-200", ballClass: "bg-cyan-600/30 border-2 border-cyan-400", emoji: "🌊", phase2: "ПОЙМАЙ ВОЛНУ СТРАЙКОВ!", cta: "Нырни в бездну идеального броска!" },
  standby: { color: "#22d3ee", rgb: "34,211,238", second: "#2dd4bf", gradient: "from-cyan-300 via-teal-400 to-blue-500" },
  postGame: { bg: "bg-gradient-to-b from-[#083344] via-[#0e4f63] to-[#042f2e]", trophy: "🌊", title: "ВОЛНА ПОБЕДЫ!", subtitle: "ПОВЕЛИТЕЛЬ МОРСКИХ ГЛУБИН!", winnerBadge: "🔱 ВЛАДЫКА ОКЕАНА", titleClass: "text-cyan-200" },
  banners: {
    border: "#22d3ee", glow: "rgba(6,182,212,0.85)", badge: "🌊 Океан · Глубины ULTRA+", anim: "spark",
    emojis: { STRIKE: ["🌊","🐬","🦪","🫧"], _any: ["🌊","🐠"] },
    phrases: { good: ["ЦУНАМИ ОТ {NAME}! ВСЕ КЕГЛИ СМЫТЫ!","ЖЕМЧУЖНЫЙ БРОСОК {NAME}!","ПОВЕЛИТЕЛЬ ОКЕАНА, {NAME}!"], bad: ["ОТЛИВ, {NAME} — СЛЕДУЮЩАЯ ВОЛНА ПРИНЕСЁТ СТРАЙК!","ГЛУБИНЫ ЖДУТ ТВОЕГО БРОСКА, {NAME}!"] },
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
