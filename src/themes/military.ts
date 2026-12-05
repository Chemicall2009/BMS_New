import type { ThemePlugin } from "./types";

const military_theme: ThemePlugin = {
  id: "military", name: "Милитари · Спецназ ULTRA+", category: "custom", emoji: "🎖️",
  previewBg: "linear-gradient(135deg, #38bdf8, #f472b6)",
  board: {
    bg: "bg-gradient-to-br from-[#141811] via-[#1f2618] to-[#11150e]",
    headerBg: "bg-[#283618]/95 text-[#ecfccb] border-b-2 border-[#84cc16]",
    accent: "bg-[#84cc16]",
    accentText: "text-[#a3e635]",
    cardBg: "bg-[#22291b]/90",
    cardBorder: "border-[#65a30d]/60 border-2",
    textPrimary: "text-[#f7fee7]",
    textSecondary: "text-[#bef264]",
    tableHeaderBg: "bg-[#3f6212]/60",
    tableRowHover: "hover:bg-[#84cc16]/15",
    tableRowActive: "bg-[#65a30d]/35",
    timerBg: "bg-[#4d7c0f]",
    timerBorder: "border-[#bef264]",
    timerText: "text-[#f7fee7]",
    tickerBg: "bg-[#141811]",
    tickerText: "text-[#a3e635]",
    glowColor: "rgba(132,204,22,0.22)",
    fontFamily: "font-mono uppercase",
    fxClass: "tv-theme-fx--military",
    accentGlow: "shadow-lg",
    customCss: `.tv-theme-fx--military{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--military{display:none!important}
[data-quality="2"] .tv-theme-fx--military{background-image:radial-gradient(ellipse at 50% 50%,#38bdf822 0%,transparent 55%)}
[data-quality="3"] .tv-theme-fx--military,[data-quality="4"] .tv-theme-fx--military,[data-quality="5"] .tv-theme-fx--military, [data-quality="6"] .tv-theme-fx--military {background-image:radial-gradient(3px 3px at 14% 25%,#38bdf8 75%,transparent),radial-gradient(3px 3px at 48% 64%,#f472b6 75%,transparent),radial-gradient(3px 3px at 82% 38%,#fde047 75%,transparent);background-size:256px 256px}
[data-quality="4"] .tv-theme-fx--military,[data-quality="5"] .tv-theme-fx--military,[data-quality="6"] .tv-theme-fx--military{animation:tvFx_military 2.4s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--military::before,[data-quality="6"] .tv-theme-fx--military::before{content:"";position:absolute;inset:0;transform:translateZ(0);backface-visibility:hidden;will-change:opacity;background-image:radial-gradient(3px 3px at 20% 30%,#84cc16 75%,transparent),radial-gradient(3px 3px at 55% 70%,#eab308 75%,transparent),radial-gradient(3px 3px at 82% 25%,#a3e635 75%,transparent);background-size:256px 256px;animation:tvFx_military 1.8s ease-in-out infinite reverse}
@keyframes tvFx_military{0%,100%{opacity:.45}50%{opacity:1}}`,
  },
  idle: { bgClass: "bg-gradient-to-br from-[#141811] via-[#1f2618] to-[#11150e]", textClass: "text-[#a3e635]", ballClass: "bg-white/20 border-2 border-white/50", emoji: "🎖️", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#38bdf8", rgb: "56,189,248", second: "#f472b6", gradient: "from-cyan-300 via-blue-400 to-indigo-500" },
  postGame: {
    bg: "bg-gradient-to-br from-[#141811] via-[#1f2618] to-[#11150e]",
    trophy: "🎖️",
    title: "БОЕВАЯ ЗАДАЧА ВЫПОЛНЕНА!",
    subtitle: "ВСЕ ЦЕЛИ ПОРАЖЕНЫ ТОЧНО В СРОК!",
    winnerBadge: "🎖️ ОТЛИЧНИК БОЕВОЙ",
    titleClass: "text-[#bef264]",
  },
  banners: {
    border: "#38bdf8", glow: "rgba(56,189,248,0.7)", anim: "spark", badge: "🎖️ Милитари · Спецназ",
    emojis: { STRIKE: ["🎖️","🪖","🎯","💥"], _any: ["🎖️","🪖"] },
    phrases: { good: ["ТОЧНО В ЦЕЛЬ! ЗАДАЧА ВЫПОЛНЕНА, {NAME}!"], bad: ["ПОПРАВКА НА ВЕТЕР, {NAME}!"] },
  },
  mascots: [{ emoji: "🎖️", anim: "pulse", quotes: ["ТОЧНО В ЦЕЛЬ! ЗАДАЧА ВЫПОЛНЕНА, {NAME}!"] }],
  ballIndicator: { style: "military-radar" },
  audio: {
    leadWave: "sawtooth", subWave: "triangle", fx: "tank_cannon",
    reverbMix: 0.16, rhythmStyle: "action", scale: [220,262,294,330,392,440,523,659],
  },
};
export default military_theme;
