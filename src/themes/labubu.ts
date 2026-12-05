import type { ThemePlugin } from "./types";

const labubu_theme: ThemePlugin = {
  id: "labubu", name: "Лабубу · Плюш ULTRA+", category: "kids", emoji: "🧸",
  previewBg: "linear-gradient(135deg, #38bdf8, #f472b6)",
  board: {
    bg: "bg-gradient-to-br from-[#2b1810] via-[#4a2c1d] to-[#1f130d]",
    headerBg: "bg-[#23120b]/95 text-[#fef3c7] border-b-2 border-[#34d399]/60",
    accent: "bg-[#34d399]",
    accentText: "text-[#6ee7b7]",
    cardBg: "bg-[#3b2216]/88",
    cardBorder: "border-[#e6b88a]/50 border-2",
    textPrimary: "text-[#fef3c7]",
    textSecondary: "text-[#f3cfa8]",
    tableHeaderBg: "bg-[#34d399]/20",
    tableRowHover: "hover:bg-[#e6b88a]/12",
    tableRowActive: "bg-[#34d399]/25",
    timerBg: "bg-[#059669]",
    timerBorder: "border-[#fef3c7]",
    timerText: "text-white",
    tickerBg: "bg-[#1f130d]",
    tickerText: "text-[#f3cfa8]",
    glowColor: "rgba(52,211,153,0.22)",
    fontFamily: "font-sans font-bold",
    fxClass: "tv-theme-fx--labubu",
    accentGlow: "shadow-lg",
    customCss: `.tv-theme-fx--labubu{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--labubu{display:none!important}
[data-quality="2"] .tv-theme-fx--labubu{background-image:radial-gradient(ellipse at 50% 50%,#38bdf822 0%,transparent 55%)}
[data-quality="3"] .tv-theme-fx--labubu,[data-quality="4"] .tv-theme-fx--labubu,[data-quality="5"] .tv-theme-fx--labubu, [data-quality="6"] .tv-theme-fx--labubu {background-image:radial-gradient(3px 3px at 14% 25%,#38bdf8 75%,transparent),radial-gradient(3px 3px at 48% 64%,#f472b6 75%,transparent),radial-gradient(3px 3px at 82% 38%,#fde047 75%,transparent);background-size:256px 256px}
[data-quality="4"] .tv-theme-fx--labubu,[data-quality="5"] .tv-theme-fx--labubu,[data-quality="6"] .tv-theme-fx--labubu{animation:tvFx_labubu 2.4s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--labubu::before,[data-quality="6"] .tv-theme-fx--labubu::before{content:"";position:absolute;inset:0;transform:translateZ(0);backface-visibility:hidden;will-change:opacity;background-image:radial-gradient(3px 3px at 20% 30%,#34d399 75%,transparent),radial-gradient(3px 3px at 55% 70%,#fbbf24 75%,transparent),radial-gradient(3px 3px at 82% 25%,#f472b6 75%,transparent);background-size:256px 256px;animation:tvFx_labubu 1.8s ease-in-out infinite reverse}
@keyframes tvFx_labubu{0%,100%{opacity:.45}50%{opacity:1}}`,
  },
  idle: { bgClass: "bg-gradient-to-br from-[#2b1810] via-[#4a2c1d] to-[#1f130d]", textClass: "text-[#6ee7b7]", ballClass: "bg-white/20 border-2 border-white/50", emoji: "🧸", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#38bdf8", rgb: "56,189,248", second: "#f472b6", gradient: "from-cyan-300 via-blue-400 to-indigo-500" },
  postGame: {
    bg: "bg-gradient-to-br from-[#2b1810] via-[#4a2c1d] to-[#1f130d]",
    trophy: "🧸",
    title: "ОБНИМАШКИ ПОБЕДИТЕЛЮ!",
    subtitle: "ЛАБУБУ В ВОСТОРГЕ ОТ ИГРЫ!",
    winnerBadge: "🧸 ЛЮБИМЧИК ЛАБУБУ",
    titleClass: "text-[#6ee7b7]",
  },
  banners: {
    border: "#38bdf8", glow: "rgba(56,189,248,0.7)", anim: "spark", badge: "🧸 Лабубу · Плюш",
    emojis: { STRIKE: ["🧸","💖","✨","🌟"], _any: ["🧸","💖"] },
    phrases: { good: ["ПЛЮШЕВЫЙ СТРАЙК ОТ {NAME}!"], bad: ["ОБНИМАШКИ НА УДАЧУ, {NAME}!"] },
  },
  mascots: [{ emoji: "🧸", anim: "pulse", quotes: ["ПЛЮШЕВЫЙ СТРАЙК ОТ {NAME}!"] }],
  ballIndicator: { style: "kids-stars" },
  audio: {
    leadWave: "sine", subWave: "triangle", fx: "bubble_pop",
    reverbMix: 0.16, rhythmStyle: "playful", scale: [440,523,659,784,880,1047,1175,1319],
  },
};
export default labubu_theme;
