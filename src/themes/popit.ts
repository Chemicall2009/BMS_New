import type { ThemePlugin } from "./types";

const popit_theme: ThemePlugin = {
  id: "popit", name: "Поп-Ит · Антистресс ULTRA+", category: "kids", emoji: "🫧",
  previewBg: "linear-gradient(135deg, #38bdf8, #f472b6)",
  board: {
    bg: "bg-gradient-to-br from-[#1e1b4b] via-[#311042] to-[#0f172a]",
    headerBg: "bg-[#17143b]/95 text-white border-b-2 border-[#facc15]",
    accent: "bg-gradient-to-r from-[#f43f5e] to-[#facc15]",
    accentText: "text-[#facc15]",
    cardBg: "bg-[#252159]/85",
    cardBorder: "border-[#38bdf8]/50 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#7dd3fc]",
    tableHeaderBg: "bg-[#f43f5e]/25",
    tableRowHover: "hover:bg-[#38bdf8]/15",
    tableRowActive: "bg-[#f43f5e]/30",
    timerBg: "bg-[#ec4899]",
    timerBorder: "border-[#facc15]",
    timerText: "text-white",
    tickerBg: "bg-[#0f172a]",
    tickerText: "text-[#facc15]",
    glowColor: "rgba(244,63,94,0.28)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--popit",
    accentGlow: "shadow-lg",
    customCss: `.tv-theme-fx--popit{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--popit{display:none!important}
[data-quality="2"] .tv-theme-fx--popit{background-image:radial-gradient(ellipse at 50% 50%,#38bdf822 0%,transparent 55%)}
[data-quality="3"] .tv-theme-fx--popit,[data-quality="4"] .tv-theme-fx--popit,[data-quality="5"] .tv-theme-fx--popit, [data-quality="6"] .tv-theme-fx--popit {background-image:radial-gradient(3px 3px at 14% 25%,#38bdf8 75%,transparent),radial-gradient(3px 3px at 48% 64%,#f472b6 75%,transparent),radial-gradient(3px 3px at 82% 38%,#fde047 75%,transparent);background-size:256px 256px}
[data-quality="4"] .tv-theme-fx--popit,[data-quality="5"] .tv-theme-fx--popit,[data-quality="6"] .tv-theme-fx--popit{animation:tvFx_popit 2.4s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--popit::before,[data-quality="6"] .tv-theme-fx--popit::before{content:"";position:absolute;inset:0;transform:translateZ(0);backface-visibility:hidden;will-change:opacity;background-image:radial-gradient(3px 3px at 20% 30%,#ec4899 75%,transparent),radial-gradient(3px 3px at 55% 70%,#facc15 75%,transparent),radial-gradient(3px 3px at 82% 25%,#22d3ee 75%,transparent);background-size:256px 256px;animation:tvFx_popit 1.8s ease-in-out infinite reverse}
@keyframes tvFx_popit{0%,100%{opacity:.45}50%{opacity:1}}`,
  },
  idle: { bgClass: "bg-gradient-to-br from-[#1e1b4b] via-[#311042] to-[#0f172a]", textClass: "text-[#facc15]", ballClass: "bg-white/20 border-2 border-white/50", emoji: "🫧", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#38bdf8", rgb: "56,189,248", second: "#f472b6", gradient: "from-cyan-300 via-blue-400 to-indigo-500" },
  postGame: {
    bg: "bg-gradient-to-br from-[#1e1b4b] via-[#311042] to-[#0f172a]",
    trophy: "🫧",
    title: "ВСЕ ПУПЫРКИ ЛОПНУЛИ!",
    subtitle: "МАКСИМАЛЬНЫЙ АНТИСТРЕСС!",
    winnerBadge: "🫧 POP-IT ЧЕМПИОН",
    titleClass: "text-[#facc15]",
  },
  banners: {
    border: "#38bdf8", glow: "rgba(56,189,248,0.7)", anim: "spark", badge: "🫧 Поп-Ит · Антистресс",
    emojis: { STRIKE: ["🫧","🎈","🌈","⭐"], _any: ["🫧","🎈"] },
    phrases: { good: ["ЧПОК! {NAME} ЛОПНУЛ ВСЕ 10!"], bad: ["ЛОПНИ ЕЩЁ ОДНУ, {NAME}!"] },
  },
  mascots: [{ emoji: "🫧", anim: "pulse", quotes: ["ЧПОК! {NAME} ЛОПНУЛ ВСЕ 10!"] }],
  ballIndicator: { style: "popit-bubbles" },
  audio: {
    leadWave: "triangle", subWave: "sine", fx: "bubble_pop",
    reverbMix: 0.12, rhythmStyle: "playful", scale: [523,587,659,784,880,1047,1175,1319],
  },
};
export default popit_theme;
