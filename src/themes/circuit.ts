import type { ThemePlugin } from "./types";

const circuit_theme: ThemePlugin = {
  id: "circuit", name: "Микросхема · Плата ULTRA+", category: "custom", emoji: "🔌",
  previewBg: "linear-gradient(135deg, #22d3ee, #d946ef)",
  board: {
    bg: "bg-[#020617]",
    headerBg: "bg-[#0a1230]/90 text-cyan-50 border-b-2 border-cyan-400/50",
    accent: "bg-cyan-500",
    accentText: "text-cyan-300",
    cardBg: "bg-[#0b122b]/75",
    cardBorder: "border-cyan-400/35 border-2",
    textPrimary: "text-cyan-50",
    textSecondary: "text-cyan-200/75",
    tableHeaderBg: "bg-cyan-500/15",
    tableRowHover: "hover:bg-cyan-400/10",
    tableRowActive: "bg-cyan-500/20",
    timerBg: "bg-cyan-600",
    timerBorder: "border-cyan-400/60",
    timerText: "text-white",
    tickerBg: "bg-[#08122e]",
    tickerText: "text-cyan-300",
    glowColor: "rgba(34,211,238,0.25)",
    fontFamily: "font-sans",
    fxClass: "tv-theme-fx--circuit",
    accentGlow: "shadow-lg",
    customCss: `.tv-theme-fx--circuit{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--circuit{display:none!important}
[data-quality="2"] .tv-theme-fx--circuit{background-image:radial-gradient(ellipse at 50% 50%,#22d3ee22 0%,transparent 55%)}
[data-quality="3"] .tv-theme-fx--circuit,[data-quality="4"] .tv-theme-fx--circuit,[data-quality="5"] .tv-theme-fx--circuit, [data-quality="6"] .tv-theme-fx--circuit {background-image:radial-gradient(3px 3px at 14% 25%,#22d3ee 75%,transparent),radial-gradient(3px 3px at 48% 64%,#d946ef 75%,transparent),radial-gradient(3px 3px at 82% 38%,#fde047 75%,transparent);background-size:256px 256px}
[data-quality="4"] .tv-theme-fx--circuit,[data-quality="5"] .tv-theme-fx--circuit,[data-quality="6"] .tv-theme-fx--circuit{animation:tvFx_circuit 2.4s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--circuit::before,[data-quality="6"] .tv-theme-fx--circuit::before{content:"";position:absolute;inset:0;transform:translateZ(0);backface-visibility:hidden;will-change:opacity;background-image:radial-gradient(3px 3px at 20% 30%,#22c55e 75%,transparent),radial-gradient(3px 3px at 55% 70%,#4ade80 75%,transparent),radial-gradient(3px 3px at 82% 25%,#86efac 75%,transparent);background-size:256px 256px;animation:tvFx_circuit 1.8s ease-in-out infinite reverse}
@keyframes tvFx_circuit{0%,100%{opacity:.45}50%{opacity:1}}`,
  },
  idle: { bgClass: "bg-[#020617]", textClass: "text-cyan-300", ballClass: "bg-white/20 border-2 border-white/50", emoji: "🔌", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#22d3ee", rgb: "56,189,248", second: "#d946ef", gradient: "from-cyan-300 via-blue-400 to-indigo-500" },
  postGame: {
    bg: "bg-[#020617]",
    trophy: "🔌",
    title: "ВЫЧИСЛЕНИЯ ЗАВЕРШЕНЫ • 100%!",
    subtitle: "ПРОЦЕССОР ПОБЕДЫ БЕЗ СБОЕВ!",
    winnerBadge: "⚡ ROOT АДМИН",
    titleClass: "text-cyan-300",
  },
  banners: {
    border: "#22d3ee", glow: "rgba(56,189,248,0.7)", anim: "spark", badge: "🔌 Микросхема · Плата",
    emojis: { STRIKE: ["🔌","🤖","💡","⚡"], _any: ["🔌","🤖"] },
    phrases: { good: ["СИГНАЛ ПРОШЁЛ! {NAME} ЗАМКНУЛ ЦЕПЬ!"], bad: ["ПЕРЕЗАГРУЗКА КОНТАКТОВ, {NAME}!"] },
  },
  mascots: [{ emoji: "🔌", anim: "pulse", quotes: ["СИГНАЛ ПРОШЁЛ! {NAME} ЗАМКНУЛ ЦЕПЬ!"] }],
  ballIndicator: { style: "cyber-hud" },
  audio: {
    leadWave: "square", subWave: "sine", fx: "matrix_blip",
    reverbMix: 0.14, rhythmStyle: "synth", scale: [440,523,659,880,1046,1318,1568,1760],
  },
};
export default circuit_theme;
