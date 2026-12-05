import type { ThemePlugin } from "./types";

const paper_theme: ThemePlugin = {
  id: "paper", name: "Пергамент · Классика ULTRA+", category: "classic", emoji: "📜",
  previewBg: "linear-gradient(135deg, #38bdf8, #f472b6)",
  board: {
    bg: "bg-[#fafaf9]",
    headerBg: "bg-white/95 text-[#292524] border-b-2 border-[#a8a29e]",
    accent: "bg-[#78716c]",
    accentText: "text-[#57534e]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#d6d3d1] border-2",
    textPrimary: "text-[#292524]",
    textSecondary: "text-[#78716c]",
    tableHeaderBg: "bg-[#f5f5f4]",
    tableRowHover: "hover:bg-[#fafaf9]",
    tableRowActive: "bg-[#e7e5e4]/70",
    timerBg: "bg-[#57534e]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#44403c]",
    tickerText: "text-[#fafaf9]",
    glowColor: "rgba(168,162,158,0.14)",
    fontFamily: "font-serif",
    fxClass: "tv-theme-fx--paper",
    accentGlow: "shadow-lg",
    customCss: `.tv-theme-fx--paper{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--paper{display:none!important}
[data-quality="2"] .tv-theme-fx--paper{background-image:radial-gradient(ellipse at 50% 50%,#38bdf822 0%,transparent 55%)}
[data-quality="3"] .tv-theme-fx--paper,[data-quality="4"] .tv-theme-fx--paper,[data-quality="5"] .tv-theme-fx--paper, [data-quality="6"] .tv-theme-fx--paper {background-image:radial-gradient(3px 3px at 14% 25%,#38bdf8 75%,transparent),radial-gradient(3px 3px at 48% 64%,#f472b6 75%,transparent),radial-gradient(3px 3px at 82% 38%,#fde047 75%,transparent);background-size:256px 256px}
[data-quality="4"] .tv-theme-fx--paper,[data-quality="5"] .tv-theme-fx--paper,[data-quality="6"] .tv-theme-fx--paper{animation:tvFx_paper 2.4s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--paper::before,[data-quality="6"] .tv-theme-fx--paper::before{content:"";position:absolute;inset:0;transform:translateZ(0);backface-visibility:hidden;will-change:opacity;background-image:radial-gradient(3px 3px at 20% 30%,#78716c 75%,transparent),radial-gradient(3px 3px at 55% 70%,#d6d3d1 75%,transparent),radial-gradient(3px 3px at 82% 25%,#f59e0b 75%,transparent);background-size:256px 256px;animation:tvFx_paper 1.8s ease-in-out infinite reverse}
@keyframes tvFx_paper{0%,100%{opacity:.45}50%{opacity:1}}`,
  },
  idle: { bgClass: "bg-[#fafaf9]", textClass: "text-[#57534e]", ballClass: "bg-white/20 border-2 border-white/50", emoji: "📜", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#38bdf8", rgb: "56,189,248", second: "#f472b6", gradient: "from-cyan-300 via-blue-400 to-indigo-500" },
  postGame: {
    bg: "bg-[#fafaf9]",
    trophy: "📜",
    title: "ЛЕТОПИСЬ ЗАВЕРШЕНА!",
    subtitle: "РЕЗУЛЬТАТ В АРХИВЕ!",
    winnerBadge: "✒️ МАСТЕР КЛАССИКИ",
    titleClass: "text-[#57534e]",
  },
  banners: {
    border: "#38bdf8", glow: "rgba(56,189,248,0.7)", anim: "spark", badge: "📜 Пергамент · Классика",
    emojis: { STRIKE: ["📜","✒️","🏆","✨"], _any: ["📜","✒️"] },
    phrases: { good: ["ВПИСАНО ЗОЛОТЫМИ БУКВАМИ: {NAME}!"], bad: ["ПРОДОЛЖАЕМ ЛЕТОПИСЬ, {NAME}!"] },
  },
  mascots: [{ emoji: "📜", anim: "pulse", quotes: ["ВПИСАНО ЗОЛОТЫМИ БУКВАМИ: {NAME}!"] }],
  ballIndicator: { style: "royal-crest" },
  audio: {
    leadWave: "sine", subWave: "sine", fx: "crystal_chime",
    reverbMix: 0.12, rhythmStyle: "warm", scale: [523,587,659,698,784,880,988,1047],
  },
};
export default paper_theme;
