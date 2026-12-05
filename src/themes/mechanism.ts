import type { ThemePlugin } from "./types";

const mechanism_theme: ThemePlugin = {
  id: "mechanism", name: "Стимпанк · Механизм ULTRA+", category: "custom", emoji: "⚙️",
  previewBg: "linear-gradient(135deg, #fbbf24, #f59e0b)",
  board: {
    bg: "bg-[#0b0f14]",
    headerBg: "bg-[#1a1206]/90 text-[#fef3c7] border-b-2 border-amber-500/50",
    accent: "bg-amber-500",
    accentText: "text-amber-300",
    cardBg: "bg-[#1a1206]/70",
    cardBorder: "border-amber-500/35 border-2",
    textPrimary: "text-[#fef3c7]",
    textSecondary: "text-amber-200/75",
    tableHeaderBg: "bg-amber-500/15",
    tableRowHover: "hover:bg-amber-400/10",
    tableRowActive: "bg-amber-500/20",
    timerBg: "bg-amber-600",
    timerBorder: "border-amber-300",
    timerText: "text-white",
    tickerBg: "bg-[#0b0f14]",
    tickerText: "text-amber-300",
    glowColor: "rgba(245,158,11,0.2)",
    fontFamily: "font-sans",
    fxClass: "tv-theme-fx--mechanism",
    accentGlow: "shadow-lg",
    customCss: `.tv-theme-fx--mechanism{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--mechanism{display:none!important}
[data-quality="2"] .tv-theme-fx--mechanism{background-image:radial-gradient(ellipse at 50% 50%,#fbbf2422 0%,transparent 55%)}
[data-quality="3"] .tv-theme-fx--mechanism,[data-quality="4"] .tv-theme-fx--mechanism,[data-quality="5"] .tv-theme-fx--mechanism, [data-quality="6"] .tv-theme-fx--mechanism {background-image:radial-gradient(3px 3px at 14% 25%,#fbbf24 75%,transparent),radial-gradient(3px 3px at 48% 64%,#f59e0b 75%,transparent),radial-gradient(3px 3px at 82% 38%,#fde047 75%,transparent);background-size:256px 256px}
[data-quality="4"] .tv-theme-fx--mechanism,[data-quality="5"] .tv-theme-fx--mechanism,[data-quality="6"] .tv-theme-fx--mechanism{animation:tvFx_mechanism 2.4s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--mechanism::before,[data-quality="6"] .tv-theme-fx--mechanism::before{content:"";position:absolute;inset:0;transform:translateZ(0);backface-visibility:hidden;will-change:opacity;background-image:radial-gradient(3px 3px at 20% 30%,#eab308 75%,transparent),radial-gradient(3px 3px at 55% 70%,#f97316 75%,transparent),radial-gradient(3px 3px at 82% 25%,#94a3b8 75%,transparent);background-size:256px 256px;animation:tvFx_mechanism 1.8s ease-in-out infinite reverse}
@keyframes tvFx_mechanism{0%,100%{opacity:.45}50%{opacity:1}}`,
  },
  idle: { bgClass: "bg-[#0b0f14]", textClass: "text-amber-300", ballClass: "bg-white/20 border-2 border-white/50", emoji: "⚙️", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#fbbf24", rgb: "56,189,248", second: "#f59e0b", gradient: "from-cyan-300 via-blue-400 to-indigo-500" },
  postGame: {
    bg: "bg-[#0b0f14]",
    trophy: "⚙️",
    title: "МЕХАНИЗМ ОТРАБОТАЛ ИДЕАЛЬНО!",
    subtitle: "ВСЕ ШЕСТЕРЁНКИ СОШЛИСЬ!",
    winnerBadge: "⚙️ ГРАНД-ИНЖЕНЕР",
    titleClass: "text-amber-300",
  },
  banners: {
    border: "#fbbf24", glow: "rgba(56,189,248,0.7)", anim: "spark", badge: "⚙️ Стимпанк · Механизм",
    emojis: { STRIKE: ["⚙️","🔧","🚂","💡"], _any: ["⚙️","🔧"] },
    phrases: { good: ["МЕХАНИЗМ СРАБОТАЛ! {NAME} ЗАПУСТИЛ МАШИНУ!"], bad: ["ШЕСТЕРЁНКИ ЗАЕЛО, {NAME} — СМАЗКА И ПОВТОР!"] },
  },
  mascots: [{ emoji: "⚙️", anim: "pulse", quotes: ["МЕХАНИЗМ СРАБОТАЛ! {NAME} ЗАПУСТИЛ МАШИНУ!"] }],
  ballIndicator: { style: "fixies-gears" },
  audio: {
    leadWave: "square", subWave: "sawtooth", fx: "gear_click",
    reverbMix: 0.16, rhythmStyle: "action", scale: [220,277,330,440,554,659,880,1109],
  },
};
export default mechanism_theme;
