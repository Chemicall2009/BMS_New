import type { ThemePlugin } from "./types";

const leather_theme: ThemePlugin = {
  id: "leather", name: "Кожа и Виски · Клуб ULTRA+", category: "classic", emoji: "🥃",
  previewBg: "linear-gradient(135deg, #38bdf8, #f472b6)",
  board: {
    bg: "bg-[#1a120b]",
    headerBg: "bg-[#291c12]/90 text-[#f5e6cf] border-b-2 border-[#c8944a]/45",
    accent: "bg-[#c8944a]",
    accentText: "text-[#e6c27a]",
    cardBg: "bg-[#291c12]/70",
    cardBorder: "border-[#c8944a]/35 border-2",
    textPrimary: "text-[#f5e6cf]",
    textSecondary: "text-[#b99b75]",
    tableHeaderBg: "bg-[#291c12]/85",
    tableRowHover: "hover:bg-[#c8944a]/10",
    tableRowActive: "bg-[#c8944a]/20",
    timerBg: "bg-[#6b4a2b]",
    timerBorder: "border-[#e6c27a]",
    timerText: "text-[#f5e6cf]",
    tickerBg: "bg-[#2a1c12]",
    tickerText: "text-[#e6c27a]",
    glowColor: "rgba(200,148,74,0.16)",
    fontFamily: "font-serif",
    fxClass: "tv-theme-fx--leather",
    accentGlow: "shadow-lg",
    customCss: `.tv-theme-fx--leather{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--leather{display:none!important}
[data-quality="2"] .tv-theme-fx--leather{background-image:radial-gradient(ellipse at 50% 50%,#38bdf822 0%,transparent 55%)}
[data-quality="3"] .tv-theme-fx--leather,[data-quality="4"] .tv-theme-fx--leather,[data-quality="5"] .tv-theme-fx--leather, [data-quality="6"] .tv-theme-fx--leather {background-image:radial-gradient(3px 3px at 14% 25%,#38bdf8 75%,transparent),radial-gradient(3px 3px at 48% 64%,#f472b6 75%,transparent),radial-gradient(3px 3px at 82% 38%,#fde047 75%,transparent);background-size:256px 256px}
[data-quality="4"] .tv-theme-fx--leather,[data-quality="5"] .tv-theme-fx--leather,[data-quality="6"] .tv-theme-fx--leather{animation:tvFx_leather 2.4s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--leather::before,[data-quality="6"] .tv-theme-fx--leather::before{content:"";position:absolute;inset:0;transform:translateZ(0);backface-visibility:hidden;will-change:opacity;background-image:radial-gradient(3px 3px at 20% 30%,#d97706 75%,transparent),radial-gradient(3px 3px at 55% 70%,#f59e0b 75%,transparent),radial-gradient(3px 3px at 82% 25%,#fef3c7 75%,transparent);background-size:256px 256px;animation:tvFx_leather 1.8s ease-in-out infinite reverse}
@keyframes tvFx_leather{0%,100%{opacity:.45}50%{opacity:1}}`,
  },
  idle: { bgClass: "bg-[#1a120b]", textClass: "text-[#e6c27a]", ballClass: "bg-white/20 border-2 border-white/50", emoji: "🥃", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#38bdf8", rgb: "56,189,248", second: "#f472b6", gradient: "from-cyan-300 via-blue-400 to-indigo-500" },
  postGame: {
    bg: "bg-[#1a120b]",
    trophy: "🥃",
    title: "ДЖЕНТЛЬМЕНСКАЯ ПОБЕДА!",
    subtitle: "ИМЯ В КЛУБНОЙ КНИГЕ ПОЧЁТА!",
    winnerBadge: "🎩 ПОЧЁТНЫЙ ЧЛЕН КЛУБА",
    titleClass: "text-[#e6c27a]",
  },
  banners: {
    border: "#38bdf8", glow: "rgba(56,189,248,0.7)", anim: "spark", badge: "🥃 Кожа и Виски · Клуб",
    emojis: { STRIKE: ["🥃","🎩","✨","🏆"], _any: ["🥃","🎩"] },
    phrases: { good: ["БЛАГОРОДНЫЙ УДАР, СЭР {NAME}!"], bad: ["НЕ СПЕШИТЕ, СЭР {NAME}!"] },
  },
  mascots: [{ emoji: "🥃", anim: "pulse", quotes: ["БЛАГОРОДНЫЙ УДАР, СЭР {NAME}!"] }],
  ballIndicator: { style: "royal-crest" },
  audio: {
    leadWave: "sine", subWave: "sine", fx: "wood_knock",
    reverbMix: 0.18, rhythmStyle: "warm", scale: [220,262,330,392,440,523,659,784],
  },
};
export default leather_theme;
