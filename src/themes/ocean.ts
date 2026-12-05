import type { ThemePlugin } from "./types";

const ocean_theme: ThemePlugin = {
  id: "ocean", name: "Океан · Глубины и Жемчуг ULTRA+", category: "custom", emoji: "🌊",
  previewBg: "linear-gradient(180deg,#083344 0%,#155e75 55%,#06b6d4 100%)",
  board: {
    bg: "bg-gradient-to-b from-[#083344] via-[#0e4f63] to-[#042f2e]",
    headerBg: "bg-[#083344]/95 text-cyan-50 border-b-2 border-cyan-400/60",
    accent: "bg-gradient-to-r from-[#06b6d4] to-[#2dd4bf]",
    accentText: "text-[#67e8f9]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#0c4a6e]/60",
    cardBorder: "border-cyan-400/40 border-2",
    textPrimary: "text-cyan-50",
    textSecondary: "text-[#67e8f9]/80",
    tableHeaderBg: "bg-[#155e75]/50",
    tableRowHover: "hover:bg-cyan-400/12",
    tableRowActive: "bg-[#06b6d4]/25 border-l-4 border-[#2dd4bf]",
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
[data-quality="2"] .tv-theme-fx--ocean{border:3px solid rgba(6,182,212,.55)}
[data-quality="3"] .tv-theme-fx--ocean{border:3px solid rgba(45,212,191,.65);background-image:radial-gradient(circle 5px at 18% 24%,transparent 55%,#67e8f9 62%,transparent 72%),radial-gradient(circle 4px at 54% 68%,transparent 55%,#a5f3fc 62%,transparent 72%),radial-gradient(circle 6px at 84% 32%,transparent 55%,#2dd4bf 62%,transparent 72%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--ocean,[data-quality="5"] .tv-theme-fx--ocean,[data-quality="6"] .tv-theme-fx--ocean{border:3px solid rgba(34,211,238,.85);background-image:radial-gradient(circle 6px at 14% 20%,transparent 52%,#ecfeff 60%,#22d3ee 70%,transparent 78%),radial-gradient(circle 5px at 46% 68%,transparent 52%,#fff 60%,#06b6d4 70%,transparent 78%),radial-gradient(circle 7px at 78% 28%,transparent 52%,#cffafe 60%,#2dd4bf 70%,transparent 78%),radial-gradient(circle 4px at 88% 78%,transparent 52%,#a5f3fc 60%,#0891b2 70%,transparent 78%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--ocean::before,[data-quality="5"] .tv-theme-fx--ocean::before,[data-quality="6"] .tv-theme-fx--ocean::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 7px at 10% 18%,transparent 50%,#fff 58%,#67e8f9 68%,transparent 76%),radial-gradient(circle 5px at 28% 58%,transparent 50%,#ecfeff 58%,#22d3ee 68%,transparent 76%),radial-gradient(circle 9px at 46% 28%,transparent 50%,#fff 58%,#2dd4bf 68%,transparent 76%),radial-gradient(circle 6px at 64% 74%,transparent 50%,#cffafe 58%,#06b6d4 68%,transparent 76%),radial-gradient(circle 8px at 80% 22%,transparent 50%,#fff 58%,#a5f3fc 68%,transparent 76%),radial-gradient(circle 5px at 92% 62%,transparent 50%,#ecfeff 58%,#0891b2 68%,transparent 76%);background-size:256px 256px;opacity:.65;animation:ocnBubbleRise 4.2s linear infinite}
[data-quality="5"] .tv-theme-fx--ocean,[data-quality="6"] .tv-theme-fx--ocean{border:4px solid #22d3ee}
[data-quality="5"] .tv-theme-fx--ocean::after,[data-quality="6"] .tv-theme-fx--ocean::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(7px 7px at 16% 24%,#fff 28%,#a5f3fc 62%,transparent 74%),radial-gradient(6px 6px at 34% 68%,#ecfeff 30%,#2dd4bf 65%,transparent 76%),radial-gradient(8px 8px at 52% 18%,#fff 28%,#67e8f9 62%,transparent 74%),radial-gradient(6px 6px at 70% 62%,#cffafe 30%,#06b6d4 65%,transparent 76%),radial-gradient(7px 7px at 86% 30%,#fff 28%,#22d3ee 62%,transparent 74%),radial-gradient(5px 5px at 94% 78%,#fff 30%,#a5f3fc 65%,transparent 76%);background-size:256px 256px;opacity:.55;animation:ocnPearlDrift 6.5s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-ocean::after,[data-quality="5"].tv-theme-ocean::after,[data-quality="6"].tv-theme-ocean::after{content:"🌊 ГЛУБИНЫ ОКЕАНА · ЖЕМЧУГ! 🦪";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#083344,#0891b2,#2dd4bf);border:2px solid #ecfeff;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:ocnBanner 18s ease-in-out infinite}
@keyframes ocnBubbleRise{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes ocnPearlDrift{0%{transform:translate3d(-20px,-24px,0)}100%{transform:translate3d(20px,24px,0)}}
@keyframes ocnBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%{transform:translate3d(0,0,0);opacity:1}91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },
  idle: { bgClass: "bg-gradient-to-b from-[#083344] via-[#0e4f63] to-[#042f2e]", textClass: "text-[#67e8f9]", ballClass: "bg-white/10 border-2 border-current", emoji: "🌊", phase2: "ПОЙМАЙ ВОЛНУ СТРАЙКОВ!", cta: "Нырни в бездну идеального броска!" },
  standby: { color: "#22d3ee", rgb: "34,211,238", second: "#2dd4bf", gradient: "from-cyan-300 via-teal-400 to-blue-500" },
  postGame: { bg: "bg-gradient-to-b from-[#083344] via-[#0e4f63] to-[#042f2e]", trophy: "🦪", title: "ЖЕМЧУЖИНА ОКЕАНА НАЙДЕНА!", subtitle: "ПОВЕЛИТЕЛЬ МОРСКИХ ГЛУБИН!", winnerBadge: "🔱 ВЛАДЫКА ОКЕАНА", titleClass: "text-cyan-200" },
  banners: {
    border: "#22d3ee", glow: "rgba(6,182,212,0.8)", badge: "🌊 Океан · Глубины ULTRA+", anim: "spark",
    emojis: { STRIKE: ["🌊","🐬","🦪","🫧"], _any: ["🌊","🐠"] },
    phrases: { good: ["ЦУНАМИ ОТ {NAME}! ВСЕ КЕГЛИ СМЫТЫ!","ЖЕМЧУЖНЫЙ БРОСОК {NAME}!","ГЛУБИНЫ ПОКОРЕНЫ, {NAME}!"], bad: ["ОТЛИВ, {NAME} — СЛЕДУЮЩАЯ ВОЛНА ПРИНЕСЁТ СТРАЙК!","НЫРНИ ГЛУБЖЕ, {NAME}!"] },
  },
  mascots: [
    { emoji: "🐬", anim: "swim", quotes: ["Плывём к страйку, {NAME}!"] },
    { emoji: "🦪", anim: "float", quotes: ["Жемчужина ждёт тебя!"] },
  ],
  ballIndicator: { style: "ocean-pearls" },
  audio: {
    leadWave: "sine", subWave: "triangle", fx: "bubble_pop",
    reverbMix: 0.24, rhythmStyle: "warm", scale: Array.of(262,330,392,494,587,659,784,988),
  },
};
export default ocean_theme;
