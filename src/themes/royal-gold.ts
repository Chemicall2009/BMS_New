import type { ThemePlugin } from "./types";

const royal_gold_theme: ThemePlugin = {
  id: "royal-gold", name: "Королевское Золото ULTRA+", category: "classic", emoji: "👑",
  previewBg: "linear-gradient(135deg, #fbbf24, #f59e0b)",
  board: {
    bg: "bg-gradient-to-br from-[#0b0805] via-[#1c1306] to-[#0b0805]",
    headerBg: "bg-[#1a1206]/95 text-[#fef3c7] border-b-2 border-amber-400/60",
    accent: "bg-gradient-to-r from-amber-500 to-yellow-300",
    accentText: "text-amber-300",
    cardBg: "bg-[#1a1206]/80",
    cardBorder: "border-amber-400/40 border-2",
    textPrimary: "text-[#fef3c7]",
    textSecondary: "text-amber-200/75",
    tableHeaderBg: "bg-amber-500/15",
    tableRowHover: "hover:bg-amber-400/10",
    tableRowActive: "bg-amber-500/20",
    timerBg: "bg-amber-500",
    timerBorder: "border-amber-200",
    timerText: "text-[#1c1206]",
    tickerBg: "bg-[#3a2708]",
    tickerText: "text-amber-200",
    glowColor: "rgba(251,191,36,0.2)",
    fontFamily: "font-serif",
    fxClass: "tv-theme-fx--royal-gold",
    accentGlow: "shadow-lg",
    customCss: `.tv-theme-fx--royal-gold{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--royal-gold{display:none!important}
[data-quality="2"] .tv-theme-fx--royal-gold{background-image:radial-gradient(ellipse at 50% 50%,#fbbf2422 0%,transparent 55%)}
[data-quality="3"] .tv-theme-fx--royal-gold,[data-quality="4"] .tv-theme-fx--royal-gold,[data-quality="5"] .tv-theme-fx--royal-gold, [data-quality="6"] .tv-theme-fx--royal-gold {background-image:radial-gradient(3px 3px at 14% 25%,#fbbf24 75%,transparent),radial-gradient(3px 3px at 48% 64%,#f59e0b 75%,transparent),radial-gradient(3px 3px at 82% 38%,#fde047 75%,transparent);background-size:256px 256px}
[data-quality="4"] .tv-theme-fx--royal-gold,[data-quality="5"] .tv-theme-fx--royal-gold,[data-quality="6"] .tv-theme-fx--royal-gold{animation:tvFx_royal_gold 2.4s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--royal-gold::before,[data-quality="6"] .tv-theme-fx--royal-gold::before{content:"";position:absolute;inset:0;transform:translateZ(0);backface-visibility:hidden;will-change:opacity;background-image:radial-gradient(3px 3px at 20% 30%,#fbbf24 75%,transparent),radial-gradient(3px 3px at 55% 70%,#fde047 75%,transparent),radial-gradient(3px 3px at 82% 25%,#ffffff 75%,transparent);background-size:256px 256px;animation:tvFx_royal_gold 1.8s ease-in-out infinite reverse}
@keyframes tvFx_royal_gold{0%,100%{opacity:.45}50%{opacity:1}}`,
  },
  idle: { bgClass: "bg-gradient-to-br from-[#0b0805] via-[#1c1306] to-[#0b0805]", textClass: "text-amber-300", ballClass: "bg-white/20 border-2 border-white/50", emoji: "👑", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#fbbf24", rgb: "56,189,248", second: "#f59e0b", gradient: "from-cyan-300 via-blue-400 to-indigo-500" },
  postGame: {
    bg: "bg-gradient-to-br from-[#0b0805] via-[#1c1306] to-[#0b0805]",
    trophy: "👑",
    title: "КОРОЛЕВСКИЙ ТРИУМФ!",
    subtitle: "КОРОНА И КУБОК — ПОБЕДИТЕЛЮ!",
    winnerBadge: "👑 ЕГО ВЕЛИЧЕСТВО",
    titleClass: "text-amber-300",
  },
  banners: {
    border: "#fbbf24", glow: "rgba(56,189,248,0.7)", anim: "spark", badge: "👑 Королевское Золото",
    emojis: { STRIKE: ["👑","💎","✨","🏆"], _any: ["👑","💎"] },
    phrases: { good: ["КОРОЛЕВСКИЙ БРОСОК {NAME}!"], bad: ["УДАЧА БЛАГОВОЛИТ КОРОЛЯМ, {NAME}!"] },
  },
  mascots: [{ emoji: "👑", anim: "pulse", quotes: ["КОРОЛЕВСКИЙ БРОСОК {NAME}!"] }],
  ballIndicator: { style: "royal-crest" },
  audio: {
    leadWave: "triangle", subWave: "sine", fx: "royal_brass",
    reverbMix: 0.26, rhythmStyle: "royal", scale: [262,330,392,494,523,659,784,988],
  },
};
export default royal_gold_theme;
