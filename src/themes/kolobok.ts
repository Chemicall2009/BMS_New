import type { ThemePlugin } from "./types";

const kolobok_theme: ThemePlugin = {
  id: "kolobok", name: "Колобок · Сказка ULTRA+", category: "kids", emoji: "🥯",
  previewBg: "linear-gradient(135deg, #38bdf8, #f472b6)",
  board: {
    bg: "bg-gradient-to-br from-[#fef9c3] via-[#fde047] to-[#f59e0b]",
    headerBg: "bg-[#b45309]/95 text-[#fef3c7] border-b-4 border-[#15803d]",
    accent: "bg-[#d97706]",
    accentText: "text-[#92400e]",
    cardBg: "bg-[#fffbeb]/95",
    cardBorder: "border-[#f59e0b] border-2",
    textPrimary: "text-[#451a03]",
    textSecondary: "text-[#78350f]",
    tableHeaderBg: "bg-[#fef08a]",
    tableRowHover: "hover:bg-[#fef9c3]",
    tableRowActive: "bg-[#fde047]/70",
    timerBg: "bg-[#15803d]",
    timerBorder: "border-[#fef08a]",
    timerText: "text-white",
    tickerBg: "bg-[#78350f]",
    tickerText: "text-[#fef3c7]",
    glowColor: "rgba(217,119,6,0.22)",
    fontFamily: "font-serif font-bold",
    fxClass: "tv-theme-fx--kolobok",
    accentGlow: "shadow-lg",
    customCss: `.tv-theme-fx--kolobok{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--kolobok{display:none!important}
[data-quality="2"] .tv-theme-fx--kolobok{background-image:radial-gradient(ellipse at 50% 50%,#38bdf822 0%,transparent 55%)}
[data-quality="3"] .tv-theme-fx--kolobok,[data-quality="4"] .tv-theme-fx--kolobok,[data-quality="5"] .tv-theme-fx--kolobok, [data-quality="6"] .tv-theme-fx--kolobok {background-image:radial-gradient(3px 3px at 14% 25%,#38bdf8 75%,transparent),radial-gradient(3px 3px at 48% 64%,#f472b6 75%,transparent),radial-gradient(3px 3px at 82% 38%,#fde047 75%,transparent);background-size:256px 256px}
[data-quality="4"] .tv-theme-fx--kolobok,[data-quality="5"] .tv-theme-fx--kolobok,[data-quality="6"] .tv-theme-fx--kolobok{animation:tvFx_kolobok 2.4s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--kolobok::before,[data-quality="6"] .tv-theme-fx--kolobok::before{content:"";position:absolute;inset:0;transform:translateZ(0);backface-visibility:hidden;will-change:opacity;background-image:radial-gradient(3px 3px at 20% 30%,#facc15 75%,transparent),radial-gradient(3px 3px at 55% 70%,#fb923c 75%,transparent),radial-gradient(3px 3px at 82% 25%,#fef08a 75%,transparent);background-size:256px 256px;animation:tvFx_kolobok 1.8s ease-in-out infinite reverse}
@keyframes tvFx_kolobok{0%,100%{opacity:.45}50%{opacity:1}}`,
  },
  idle: { bgClass: "bg-gradient-to-br from-[#fef9c3] via-[#fde047] to-[#f59e0b]", textClass: "text-[#92400e]", ballClass: "bg-white/20 border-2 border-white/50", emoji: "🥯", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#38bdf8", rgb: "56,189,248", second: "#f472b6", gradient: "from-cyan-300 via-blue-400 to-indigo-500" },
  postGame: {
    bg: "bg-gradient-to-br from-[#fef9c3] via-[#fde047] to-[#f59e0b]",
    trophy: "🥯",
    title: "ВОТ И СКАЗОЧКЕ КОНЕЦ!",
    subtitle: "КТО ВЫБИЛ БОЛЬШЕ — ТОТ МОЛОДЕЦ!",
    winnerBadge: "🥯 ГЕРОЙ СКАЗКИ",
    titleClass: "text-[#fef08a]",
  },
  banners: {
    border: "#38bdf8", glow: "rgba(56,189,248,0.7)", anim: "spark", badge: "🥯 Колобок · Сказка",
    emojis: { STRIKE: ["🥯","🦊","🐻","🌟"], _any: ["🥯","🦊"] },
    phrases: { good: ["И ОТ БАБУШКИ УШЁЛ, И СТРАЙК ВЫБИЛ {NAME}!"], bad: ["НЕ ПОПАДИСЬ ЛИСЕ, {NAME}!"] },
  },
  mascots: [{ emoji: "🥯", anim: "pulse", quotes: ["И ОТ БАБУШКИ УШЁЛ, И СТРАЙК ВЫБИЛ {NAME}!"] }],
  ballIndicator: { style: "kolobok-buns" },
  audio: {
    leadWave: "triangle", subWave: "sine", fx: "wood_knock",
    reverbMix: 0.14, rhythmStyle: "warm", scale: [392,440,494,523,587,659,784,880],
  },
};
export default kolobok_theme;
