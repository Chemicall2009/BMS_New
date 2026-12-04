import type { ThemePlugin } from "./types";

const kids_pop_theme: ThemePlugin = {
  id: "kids-pop", name: "Детский Поп ULTRA+", category: "kids", emoji: "🦄",
  previewBg: "linear-gradient(135deg, #ec4899, #facc15)",
  board: {
    bg: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]",
    headerBg: "bg-white/65 text-slate-900 border-b-2 border-fuchsia-400",
    accent: "bg-fuchsia-500",
    accentText: "text-fuchsia-600",
    cardBg: "bg-white/80",
    cardBorder: "border-white border-2",
    textPrimary: "text-slate-900",
    textSecondary: "text-slate-700",
    tableHeaderBg: "bg-white/70",
    tableRowHover: "hover:bg-white/60",
    tableRowActive: "bg-fuchsia-200/75",
    timerBg: "bg-fuchsia-500",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-fuchsia-600",
    tickerText: "text-white",
    glowColor: "rgba(236,72,153,0.35)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--kids-pop",
    accentGlow: "shadow-lg",
    customCss: `@keyframes kidspopFall{0%{background-position:10% -10%,45% -16%,80% -12%;opacity:.8}50%{background-position:18% 48%,38% 42%,86% 52%;opacity:1}100%{background-position:10% 108%,45% 112%,80% 106%;opacity:.8}}
.tv-theme-fx--kidspop{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--kidspop{display:none!important}
[data-quality="3"] .tv-theme-fx--kidspop,[data-quality="4"] .tv-theme-fx--kidspop,[data-quality="5"] .tv-theme-fx--kidspop, [data-quality="6"] .tv-theme-fx--kidspop {background-image:radial-gradient(4px 3px at 14% 22%,#ec4899 75%,transparent),radial-gradient(4px 3px at 48% 62%,#facc15 75%,transparent),radial-gradient(4px 3px at 82% 34%,#fde047 75%,transparent);background-size:240px 280px,300px 320px,260px 300px;animation:kidspopFall 12s linear infinite}`,
  },
  idle: { bgClass: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]", textClass: "text-fuchsia-600", ballClass: "bg-white/20 border-2 border-white/50", emoji: "🦄", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#ec4899", rgb: "56,189,248", second: "#facc15", gradient: "from-cyan-300 via-blue-400 to-indigo-500" },
  postGame: {
    bg: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]",
    trophy: "🦄",
    title: "УРА! ВОЛШЕБНАЯ ПОБЕДА!",
    subtitle: "САЛЮТ ИЗ ЗВЁЗДОЧЕК И КОНФЕТТИ!",
    winnerBadge: "🦄 СУПЕР-ЗВЕЗДА",
    titleClass: "text-fuchsia-600",
  },
  banners: {
    border: "#ec4899", glow: "rgba(56,189,248,0.7)", anim: "spark", badge: "🦄 Детский Поп",
    emojis: { STRIKE: ["🦄","🌈","⭐","🎉"], _any: ["🦄","🌈"] },
    phrases: { good: ["УРА! {NAME} ВЫБИЛ ВОЛШЕБНЫЙ СТРАЙК!"], bad: ["ЕЩЁ ЧУТЬ-ЧУТЬ, {NAME}!"] },
  },
  mascots: [{ emoji: "🦄", anim: "pulse", quotes: ["УРА! {NAME} ВЫБИЛ ВОЛШЕБНЫЙ СТРАЙК!"] }],
  ballIndicator: { style: "kids-stars" },
  audio: {
    leadWave: "triangle", subWave: "sine", fx: "cartoon_boing",
    reverbMix: 0.12, rhythmStyle: "playful", scale: [523,587,659,784,880,1047,1175,1319],
  },
};
export default kids_pop_theme;
