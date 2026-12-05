import type { ThemePlugin } from "./types";

const kuban_theme: ThemePlugin = {
  id: "kuban", name: "Кубань · Золотой Колос ULTRA+", category: "custom", emoji: "🌻",
  previewBg: "linear-gradient(135deg, #38bdf8, #f472b6)",
  board: {
    bg: "bg-gradient-to-b from-[#075985] via-[#0369a1] to-[#78350f]",
    headerBg: "bg-[#0c4a6e]/95 text-white border-b-4 border-[#fbbf24]",
    accent: "bg-[#f59e0b]",
    accentText: "text-[#fde047]",
    cardBg: "bg-[#0c4a6e]/85",
    cardBorder: "border-[#fbbf24]/55 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#fef08a]",
    tableHeaderBg: "bg-[#be123c]/45",
    tableRowHover: "hover:bg-[#fbbf24]/15",
    tableRowActive: "bg-[#f59e0b]/35",
    timerBg: "bg-[#be123c]",
    timerBorder: "border-[#fde047]",
    timerText: "text-[#fef08a]",
    tickerBg: "bg-[#78350f]",
    tickerText: "text-[#fde047]",
    glowColor: "rgba(251,191,36,0.25)",
    fontFamily: "font-sans font-bold",
    fxClass: "tv-theme-fx--kuban",
    accentGlow: "shadow-lg",
    customCss: `.tv-theme-fx--kuban{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--kuban{display:none!important}
[data-quality="2"] .tv-theme-fx--kuban{background-image:radial-gradient(ellipse at 50% 50%,#38bdf822 0%,transparent 55%)}
[data-quality="3"] .tv-theme-fx--kuban,[data-quality="4"] .tv-theme-fx--kuban,[data-quality="5"] .tv-theme-fx--kuban, [data-quality="6"] .tv-theme-fx--kuban {background-image:radial-gradient(3px 3px at 14% 25%,#38bdf8 75%,transparent),radial-gradient(3px 3px at 48% 64%,#f472b6 75%,transparent),radial-gradient(3px 3px at 82% 38%,#fde047 75%,transparent);background-size:256px 256px}
[data-quality="4"] .tv-theme-fx--kuban,[data-quality="5"] .tv-theme-fx--kuban,[data-quality="6"] .tv-theme-fx--kuban{animation:tvFx_kuban 2.4s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--kuban::before,[data-quality="6"] .tv-theme-fx--kuban::before{content:"";position:absolute;inset:0;transform:translateZ(0);backface-visibility:hidden;will-change:opacity;background-image:radial-gradient(3px 3px at 20% 30%,#f59e0b 75%,transparent),radial-gradient(3px 3px at 55% 70%,#0ea5e9 75%,transparent),radial-gradient(3px 3px at 82% 25%,#f43f5e 75%,transparent);background-size:256px 256px;animation:tvFx_kuban 1.8s ease-in-out infinite reverse}
@keyframes tvFx_kuban{0%,100%{opacity:.45}50%{opacity:1}}`,
  },
  idle: { bgClass: "bg-gradient-to-b from-[#075985] via-[#0369a1] to-[#78350f]", textClass: "text-[#fde047]", ballClass: "bg-white/20 border-2 border-white/50", emoji: "🌻", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#38bdf8", rgb: "56,189,248", second: "#f472b6", gradient: "from-cyan-300 via-blue-400 to-indigo-500" },
  postGame: {
    bg: "bg-gradient-to-b from-[#075985] via-[#0369a1] to-[#78350f]",
    trophy: "🌻",
    title: "СЛАВА КУБАНИ — ПОБЕДА!",
    subtitle: "ЩЕДРЫЙ УРОЖАЙ СТРАЙКОВ!",
    winnerBadge: "🌻 АТАМАН ДОРОЖКИ",
    titleClass: "text-[#fde047]",
  },
  banners: {
    border: "#38bdf8", glow: "rgba(56,189,248,0.7)", anim: "spark", badge: "🌻 Кубань · Золотой Колос",
    emojis: { STRIKE: ["🌻","🌾","☀️","🏆"], _any: ["🌻","🌾"] },
    phrases: { good: ["КАЗАЧИЙ РАЗМАХ У {NAME}!"], bad: ["СОЛНЦЕ КУБАНИ СВЕТИТ, {NAME}!"] },
  },
  mascots: [{ emoji: "🌻", anim: "pulse", quotes: ["КАЗАЧИЙ РАЗМАХ У {NAME}!"] }],
  ballIndicator: { style: "kuban-sunflowers" },
  audio: {
    leadWave: "triangle", subWave: "sine", fx: "wood_knock",
    reverbMix: 0.18, rhythmStyle: "warm", scale: [294,330,370,440,494,587,659,880],
  },
};
export default kuban_theme;
