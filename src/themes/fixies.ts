import type { ThemePlugin } from "./types";

const fixies_theme: ThemePlugin = {
  id: "fixies", name: "Фиксики · Тыдыщ ULTRA+", category: "kids", emoji: "🔧",
  previewBg: "linear-gradient(135deg, #38bdf8, #f472b6)",
  board: {
    bg: "bg-gradient-to-br from-[#fffbeb] via-[#fef3c7] to-[#fed7aa]",
    headerBg: "bg-[#ea580c]/95 text-white border-b-4 border-[#0284c7]",
    accent: "bg-[#ea580c]",
    accentText: "text-[#c2410c]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#fb923c] border-2",
    textPrimary: "text-[#431407]",
    textSecondary: "text-[#9a3412]",
    tableHeaderBg: "bg-[#ffedd5]",
    tableRowHover: "hover:bg-[#fff7ed]",
    tableRowActive: "bg-[#fdba74]/55",
    timerBg: "bg-[#0284c7]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#9a3412]",
    tickerText: "text-[#fef3c7]",
    glowColor: "rgba(234,88,12,0.22)",
    fontFamily: "font-sans font-bold",
    fxClass: "tv-theme-fx--fixies",
    accentGlow: "shadow-lg",
    customCss: `.tv-theme-fx--fixies{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--fixies{display:none!important}
[data-quality="2"] .tv-theme-fx--fixies{background-image:radial-gradient(ellipse at 50% 50%,#38bdf822 0%,transparent 55%)}
[data-quality="3"] .tv-theme-fx--fixies,[data-quality="4"] .tv-theme-fx--fixies,[data-quality="5"] .tv-theme-fx--fixies, [data-quality="6"] .tv-theme-fx--fixies {background-image:radial-gradient(3px 3px at 14% 25%,#38bdf8 75%,transparent),radial-gradient(3px 3px at 48% 64%,#f472b6 75%,transparent),radial-gradient(3px 3px at 82% 38%,#fde047 75%,transparent);background-size:256px 256px}
[data-quality="4"] .tv-theme-fx--fixies,[data-quality="5"] .tv-theme-fx--fixies,[data-quality="6"] .tv-theme-fx--fixies{animation:tvFx_fixies 2.4s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--fixies::before,[data-quality="6"] .tv-theme-fx--fixies::before{content:"";position:absolute;inset:0;transform:translateZ(0);backface-visibility:hidden;will-change:opacity;background-image:radial-gradient(3px 3px at 20% 30%,#f97316 75%,transparent),radial-gradient(3px 3px at 55% 70%,#38bdf8 75%,transparent),radial-gradient(3px 3px at 82% 25%,#facc15 75%,transparent);background-size:256px 256px;animation:tvFx_fixies 1.8s ease-in-out infinite reverse}
@keyframes tvFx_fixies{0%,100%{opacity:.45}50%{opacity:1}}`,
  },
  idle: { bgClass: "bg-gradient-to-br from-[#fffbeb] via-[#fef3c7] to-[#fed7aa]", textClass: "text-[#c2410c]", ballClass: "bg-white/20 border-2 border-white/50", emoji: "🔧", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#38bdf8", rgb: "56,189,248", second: "#f472b6", gradient: "from-cyan-300 via-blue-400 to-indigo-500" },
  postGame: {
    bg: "bg-gradient-to-br from-[#fffbeb] via-[#fef3c7] to-[#fed7aa]",
    trophy: "💡",
    title: "ТЫДЫЩ! ЗАДАЧА ВЫПОЛНЕНА!",
    subtitle: "ПОМОГАТОР ПОДТВЕРЖДАЕТ: ОТЛИЧНО!",
    winnerBadge: "🔧 ГЛАВНЫЙ ФИКСИК",
    titleClass: "text-[#fed7aa]",
  },
  banners: {
    border: "#38bdf8", glow: "rgba(56,189,248,0.7)", anim: "spark", badge: "🔧 Фиксики · Тыдыщ",
    emojis: { STRIKE: ["🔧","⚙️","💡","⚡"], _any: ["🔧","⚙️"] },
    phrases: { good: ["ТЫДЫЩ! {NAME} ПОЧИНИЛ СЧЁТ!"], bad: ["ПОМОГАТОР ЗАРЯЖАЕТСЯ, {NAME}!"] },
  },
  mascots: [{ emoji: "🔧", anim: "pulse", quotes: ["ТЫДЫЩ! {NAME} ПОЧИНИЛ СЧЁТ!"] }],
  ballIndicator: { style: "fixies-gears" },
  audio: {
    leadWave: "triangle", subWave: "sine", fx: "gear_click",
    reverbMix: 0.12, rhythmStyle: "playful", scale: [440,523,587,659,784,880,1047,1175],
  },
};
export default fixies_theme;
