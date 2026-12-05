import type { ThemePlugin } from "./types";

const russia_theme: ThemePlugin = {
  id: "russia", name: "Россия · Триколор ULTRA+", category: "custom", emoji: "🇷🇺",
  previewBg: "linear-gradient(135deg, #38bdf8, #f472b6)",
  board: {
    bg: "bg-gradient-to-b from-[#f8fafc] via-[#dbeafe] to-[#fee2e2]",
    headerBg: "bg-[#0039A6]/95 text-white border-b-4 border-[#D52B1E]",
    accent: "bg-[#0039A6]",
    accentText: "text-[#D52B1E]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#0039A6]/45 border-2",
    textPrimary: "text-[#0f172a]",
    textSecondary: "text-[#0039A6]",
    tableHeaderBg: "bg-[#0039A6]/15",
    tableRowHover: "hover:bg-[#0039A6]/10",
    tableRowActive: "bg-[#D52B1E]/15",
    timerBg: "bg-[#D52B1E]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#0039A6]",
    tickerText: "text-white",
    glowColor: "rgba(0,57,166,0.16)",
    fontFamily: "font-sans font-bold",
    fxClass: "tv-theme-fx--russia",
    accentGlow: "shadow-lg",
    customCss: `.tv-theme-fx--russia{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--russia{display:none!important}
[data-quality="2"] .tv-theme-fx--russia{background-image:radial-gradient(ellipse at 50% 50%,#38bdf822 0%,transparent 55%)}
[data-quality="3"] .tv-theme-fx--russia,[data-quality="4"] .tv-theme-fx--russia,[data-quality="5"] .tv-theme-fx--russia, [data-quality="6"] .tv-theme-fx--russia {background-image:radial-gradient(3px 3px at 14% 25%,#38bdf8 75%,transparent),radial-gradient(3px 3px at 48% 64%,#f472b6 75%,transparent),radial-gradient(3px 3px at 82% 38%,#fde047 75%,transparent);background-size:256px 256px}
[data-quality="4"] .tv-theme-fx--russia,[data-quality="5"] .tv-theme-fx--russia,[data-quality="6"] .tv-theme-fx--russia{animation:tvFx_russia 2.4s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--russia::before,[data-quality="6"] .tv-theme-fx--russia::before{content:"";position:absolute;inset:0;transform:translateZ(0);backface-visibility:hidden;will-change:opacity;background-image:radial-gradient(3px 3px at 20% 30%,#ffffff 75%,transparent),radial-gradient(3px 3px at 55% 70%,#3b82f6 75%,transparent),radial-gradient(3px 3px at 82% 25%,#ef4444 75%,transparent);background-size:256px 256px;animation:tvFx_russia 1.8s ease-in-out infinite reverse}
@keyframes tvFx_russia{0%,100%{opacity:.45}50%{opacity:1}}`,
  },
  idle: { bgClass: "bg-gradient-to-b from-[#f8fafc] via-[#dbeafe] to-[#fee2e2]", textClass: "text-[#D52B1E]", ballClass: "bg-white/20 border-2 border-white/50", emoji: "🇷🇺", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#38bdf8", rgb: "56,189,248", second: "#f472b6", gradient: "from-cyan-300 via-blue-400 to-indigo-500" },
  postGame: {
    bg: "bg-gradient-to-b from-[#f8fafc] via-[#dbeafe] to-[#fee2e2]",
    trophy: "🇷🇺",
    title: "ПОБЕДА! СЛАВА ЧЕМПИОНАМ!",
    subtitle: "БОГАТЫРСКАЯ СИЛА И ТОЧНОСТЬ!",
    winnerBadge: "🇷🇺 ЧЕМПИОН РОССИИ",
    titleClass: "text-[#0039A6]",
  },
  banners: {
    border: "#38bdf8", glow: "rgba(56,189,248,0.7)", anim: "spark", badge: "🇷🇺 Россия · Триколор",
    emojis: { STRIKE: ["🇷🇺","🐻","⭐","🏆"], _any: ["🇷🇺","🐻"] },
    phrases: { good: ["БОГАТЫРСКИЙ УДАР ОТ {NAME}!"], bad: ["ТОЛЬКО ВПЕРЁД, {NAME}!"] },
  },
  mascots: [{ emoji: "🇷🇺", anim: "pulse", quotes: ["БОГАТЫРСКИЙ УДАР ОТ {NAME}!"] }],
  ballIndicator: { style: "russia-stars" },
  audio: {
    leadWave: "triangle", subWave: "sine", fx: "stadium_horn",
    reverbMix: 0.2, rhythmStyle: "royal", scale: [262,330,392,523,587,659,784,1047],
  },
};
export default russia_theme;
