import type { ThemePlugin } from "./types";

const new_year_theme: ThemePlugin = {
  id: "new-year", name: "Новый Год · Сказка ULTRA+", category: "custom", emoji: "🎄",
  previewBg: "linear-gradient(135deg, #38bdf8, #f472b6)",
  board: {
    bg: "bg-gradient-to-br from-[#060b19] via-[#0d1f3d] to-[#081226]",
    headerBg: "bg-[#09152b]/95 text-[#f8fafc] border-b-2 border-[#fbbf24]/60",
    accent: "bg-gradient-to-r from-[#38bdf8] to-[#fbbf24]",
    accentText: "text-[#fbbf24]",
    cardBg: "bg-[#0f2142]/85",
    cardBorder: "border-[#7dd3fc]/40 border-2",
    textPrimary: "text-[#f8fafc]",
    textSecondary: "text-[#bae6fd]",
    tableHeaderBg: "bg-[#38bdf8]/20",
    tableRowHover: "hover:bg-[#38bdf8]/12",
    tableRowActive: "bg-[#38bdf8]/25",
    timerBg: "bg-[#0284c7]",
    timerBorder: "border-[#fde047]",
    timerText: "text-white",
    tickerBg: "bg-[#09152b]",
    tickerText: "text-[#fde047]",
    glowColor: "rgba(56,189,248,0.24)",
    fontFamily: "font-serif",
    fxClass: "tv-theme-fx--new-year",
    accentGlow: "shadow-lg",
    customCss: `.tv-theme-fx--new-year{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--new-year{display:none!important}
[data-quality="2"] .tv-theme-fx--new-year{background-image:radial-gradient(ellipse at 50% 50%,#38bdf822 0%,transparent 55%)}
[data-quality="3"] .tv-theme-fx--new-year,[data-quality="4"] .tv-theme-fx--new-year,[data-quality="5"] .tv-theme-fx--new-year, [data-quality="6"] .tv-theme-fx--new-year {background-image:radial-gradient(3px 3px at 14% 25%,#38bdf8 75%,transparent),radial-gradient(3px 3px at 48% 64%,#f472b6 75%,transparent),radial-gradient(3px 3px at 82% 38%,#fde047 75%,transparent);background-size:256px 256px}
[data-quality="4"] .tv-theme-fx--new-year,[data-quality="5"] .tv-theme-fx--new-year,[data-quality="6"] .tv-theme-fx--new-year{animation:tvFx_new_year 2.4s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--new-year::before,[data-quality="6"] .tv-theme-fx--new-year::before{content:"";position:absolute;inset:0;transform:translateZ(0);backface-visibility:hidden;will-change:opacity;background-image:radial-gradient(3px 3px at 20% 30%,#7dd3fc 75%,transparent),radial-gradient(3px 3px at 55% 70%,#ffffff 75%,transparent),radial-gradient(3px 3px at 82% 25%,#fde047 75%,transparent);background-size:256px 256px;animation:tvFx_new_year 1.8s ease-in-out infinite reverse}
@keyframes tvFx_new_year{0%,100%{opacity:.45}50%{opacity:1}}`,
  },
  idle: { bgClass: "bg-gradient-to-br from-[#060b19] via-[#0d1f3d] to-[#081226]", textClass: "text-[#fbbf24]", ballClass: "bg-white/20 border-2 border-white/50", emoji: "🎄", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#38bdf8", rgb: "56,189,248", second: "#f472b6", gradient: "from-cyan-300 via-blue-400 to-indigo-500" },
  postGame: {
    bg: "bg-gradient-to-br from-[#060b19] via-[#0d1f3d] to-[#081226]",
    trophy: "🎄",
    title: "С НОВЫМ ГОДОМ И ПОБЕДОЙ!",
    subtitle: "ДЕД МОРОЗ ВРУЧАЕТ КУБОК!",
    winnerBadge: "🎅 ЧЕМПИОН ЗИМЫ",
    titleClass: "text-[#fde047]",
  },
  banners: {
    border: "#38bdf8", glow: "rgba(56,189,248,0.7)", anim: "spark", badge: "🎄 Новый Год · Сказка",
    emojis: { STRIKE: ["🎅","🎄","❄️","✨"], _any: ["🎅","🎄"] },
    phrases: { good: ["НОВОГОДНЕЕ ЧУДО ОТ {NAME}!"], bad: ["ДЕД МОРОЗ ЗА {NAME}!"] },
  },
  mascots: [{ emoji: "🎄", anim: "pulse", quotes: ["НОВОГОДНЕЕ ЧУДО ОТ {NAME}!"] }],
  ballIndicator: { style: "newyear-ornaments" },
  audio: {
    leadWave: "sine", subWave: "triangle", fx: "sleigh_bell",
    reverbMix: 0.2, rhythmStyle: "royal", scale: [392,440,494,523,587,659,784,988],
  },
};
export default new_year_theme;
