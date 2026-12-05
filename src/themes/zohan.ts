import type { ThemePlugin } from "./types";

const zohan_theme: ThemePlugin = {
  id: "zohan", name: "Не шути с Зоханом · Диско ULTRA+", category: "movies", emoji: "✂️",
  previewBg: "linear-gradient(135deg, #38bdf8, #f472b6)",
  board: {
    bg: "bg-gradient-to-br from-[#0284c7] via-[#0e7490] to-[#831843]",
    headerBg: "bg-[#082f49]/95 text-white border-b-2 border-[#fde047]",
    accent: "bg-gradient-to-r from-[#ec4899] to-[#facc15]",
    accentText: "text-[#fde047]",
    cardBg: "bg-[#0c4a6e]/85",
    cardBorder: "border-[#f472b6]/50 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#bae6fd]",
    tableHeaderBg: "bg-[#ec4899]/25",
    tableRowHover: "hover:bg-[#fde047]/15",
    tableRowActive: "bg-[#ec4899]/30",
    timerBg: "bg-[#ec4899]",
    timerBorder: "border-[#fde047]",
    timerText: "text-white",
    tickerBg: "bg-[#831843]",
    tickerText: "text-[#fde047]",
    glowColor: "rgba(236,72,153,0.28)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--zohan",
    accentGlow: "shadow-lg",
    customCss: `.tv-theme-fx--zohan{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--zohan{display:none!important}
[data-quality="2"] .tv-theme-fx--zohan{background-image:radial-gradient(ellipse at 50% 50%,#38bdf822 0%,transparent 55%)}
[data-quality="3"] .tv-theme-fx--zohan,[data-quality="4"] .tv-theme-fx--zohan,[data-quality="5"] .tv-theme-fx--zohan, [data-quality="6"] .tv-theme-fx--zohan {background-image:radial-gradient(3px 3px at 14% 25%,#38bdf8 75%,transparent),radial-gradient(3px 3px at 48% 64%,#f472b6 75%,transparent),radial-gradient(3px 3px at 82% 38%,#fde047 75%,transparent);background-size:256px 256px}
[data-quality="4"] .tv-theme-fx--zohan,[data-quality="5"] .tv-theme-fx--zohan,[data-quality="6"] .tv-theme-fx--zohan{animation:tvFx_zohan 2.4s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--zohan::before,[data-quality="6"] .tv-theme-fx--zohan::before{content:"";position:absolute;inset:0;transform:translateZ(0);backface-visibility:hidden;will-change:opacity;background-image:radial-gradient(3px 3px at 20% 30%,#ec4899 75%,transparent),radial-gradient(3px 3px at 55% 70%,#38bdf8 75%,transparent),radial-gradient(3px 3px at 82% 25%,#facc15 75%,transparent);background-size:256px 256px;animation:tvFx_zohan 1.8s ease-in-out infinite reverse}
@keyframes tvFx_zohan{0%,100%{opacity:.45}50%{opacity:1}}`,
  },
  idle: { bgClass: "bg-gradient-to-br from-[#0284c7] via-[#0e7490] to-[#831843]", textClass: "text-[#fde047]", ballClass: "bg-white/20 border-2 border-white/50", emoji: "✂️", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#38bdf8", rgb: "56,189,248", second: "#f472b6", gradient: "from-cyan-300 via-blue-400 to-indigo-500" },
  postGame: {
    bg: "bg-gradient-to-br from-[#0284c7] via-[#0e7490] to-[#831843]",
    trophy: "🪩",
    title: "DISCO DISCO GOOD GOOD!",
    subtitle: "ВЕЧЕРИНКА 80-Х ЗАВЕРШИЛАСЬ ТРИУМФОМ!",
    winnerBadge: "✂️ КОРОЛЬ ДИСКО",
    titleClass: "text-[#fde047]",
  },
  banners: {
    border: "#38bdf8", glow: "rgba(56,189,248,0.7)", anim: "spark", badge: "✂️ Не шути с Зоханом · Диско",
    emojis: { STRIKE: ["✂️","🪩","🥤","🔥"], _any: ["✂️","🪩"] },
    phrases: { good: ["ШЁЛКОВО-ГЛАДКИЙ СТРАЙК ОТ {NAME}!"], bad: ["ГЛОТОК ФИЗЗИ-БУББЛЕХ, {NAME}!"] },
  },
  mascots: [{ emoji: "✂️", anim: "pulse", quotes: ["ШЁЛКОВО-ГЛАДКИЙ СТРАЙК ОТ {NAME}!"] }],
  ballIndicator: { style: "zohan-disco" },
  audio: {
    leadWave: "sawtooth", subWave: "sine", fx: "zohan_disco",
    reverbMix: 0.24, rhythmStyle: "disco", scale: [330,392,440,494,587,659,784,988],
  },
};
export default zohan_theme;
