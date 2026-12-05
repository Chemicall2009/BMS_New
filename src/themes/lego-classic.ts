import type { ThemePlugin } from "./types";

const lego_classic_theme: ThemePlugin = {
  id: "lego-classic", name: "Лего Классик ULTRA+", category: "kids", emoji: "🧱",
  previewBg: "linear-gradient(135deg, #38bdf8, #f472b6)",
  board: {
    bg: "bg-[#FFF8E7]",
    headerBg: "bg-[#E3000B] text-white border-b-4 border-[#1A1A1A]",
    accent: "bg-[#FFD500]",
    accentText: "text-[#0057A8]",
    cardBg: "bg-white",
    cardBorder: "border-[#1A1A1A] border-[3px]",
    textPrimary: "text-[#1A1A1A]",
    textSecondary: "text-[#4A4A4A]",
    tableHeaderBg: "bg-[#0057A8] text-white",
    tableRowHover: "hover:bg-[#FFD500]/20",
    tableRowActive: "bg-[#FFD500]/45",
    timerBg: "bg-[#0057A8]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#1A1A1A]",
    tickerText: "text-[#FFD500]",
    glowColor: "rgba(255,213,0,0.2)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--lego-classic",
    accentGlow: "shadow-lg",
    customCss: `.tv-theme-fx--lego-classic{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--lego-classic{display:none!important}
[data-quality="2"] .tv-theme-fx--lego-classic{background-image:radial-gradient(ellipse at 50% 50%,#38bdf822 0%,transparent 55%)}
[data-quality="3"] .tv-theme-fx--lego-classic,[data-quality="4"] .tv-theme-fx--lego-classic,[data-quality="5"] .tv-theme-fx--lego-classic, [data-quality="6"] .tv-theme-fx--lego-classic {background-image:radial-gradient(3px 3px at 14% 25%,#38bdf8 75%,transparent),radial-gradient(3px 3px at 48% 64%,#f472b6 75%,transparent),radial-gradient(3px 3px at 82% 38%,#fde047 75%,transparent);background-size:256px 256px}
[data-quality="4"] .tv-theme-fx--lego-classic,[data-quality="5"] .tv-theme-fx--lego-classic,[data-quality="6"] .tv-theme-fx--lego-classic{animation:tvFx_lego_classic 2.4s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--lego-classic::before,[data-quality="6"] .tv-theme-fx--lego-classic::before{content:"";position:absolute;inset:0;transform:translateZ(0);backface-visibility:hidden;will-change:opacity;background-image:radial-gradient(3px 3px at 20% 30%,#ef4444 75%,transparent),radial-gradient(3px 3px at 55% 70%,#facc15 75%,transparent),radial-gradient(3px 3px at 82% 25%,#3b82f6 75%,transparent);background-size:256px 256px;animation:tvFx_lego_classic 1.8s ease-in-out infinite reverse}
@keyframes tvFx_lego_classic{0%,100%{opacity:.45}50%{opacity:1}}`,
  },
  idle: { bgClass: "bg-[#FFF8E7]", textClass: "text-[#0057A8]", ballClass: "bg-white/20 border-2 border-white/50", emoji: "🧱", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#38bdf8", rgb: "56,189,248", second: "#f472b6", gradient: "from-cyan-300 via-blue-400 to-indigo-500" },
  postGame: {
    bg: "bg-[#FFF8E7]",
    trophy: "🧱",
    title: "ПОСТРОЙКА ЗАВЕРШЕНА!",
    subtitle: "МАСТЕР-СТРОИТЕЛЬ СОБРАЛ МАКСИМУМ!",
    winnerBadge: "👷 MASTER BUILDER",
    titleClass: "text-[#FFD500]",
  },
  banners: {
    border: "#38bdf8", glow: "rgba(56,189,248,0.7)", anim: "spark", badge: "🧱 Лего Классик",
    emojis: { STRIKE: ["🧱","👷","🏆","⭐"], _any: ["🧱","👷"] },
    phrases: { good: ["СОБРАНО ПО ИНСТРУКЦИИ! БРАВО, {NAME}!"], bad: ["ПЕРЕСТРОИМ, {NAME}!"] },
  },
  mascots: [{ emoji: "🧱", anim: "pulse", quotes: ["СОБРАНО ПО ИНСТРУКЦИИ! БРАВО, {NAME}!"] }],
  ballIndicator: { style: "lego-bricks" },
  audio: {
    leadWave: "square", subWave: "triangle", fx: "mario_coin",
    reverbMix: 0.12, rhythmStyle: "arcade", scale: [523,587,659,784,880,1047,1175,1319],
  },
};
export default lego_classic_theme;
