import type { ThemePlugin } from "./types";

const kids_cartoon_theme: ThemePlugin = {
  id: "kids-cartoon", name: "Мультфильмы ULTRA+", category: "kids", emoji: "🐻",
  previewBg: "linear-gradient(135deg, #38bdf8, #f472b6)",
  board: {
    bg: "bg-gradient-to-b from-[#7DD3FC] via-[#BAE6FD] to-[#FEF3C7]",
    headerBg: "bg-white/85 text-[#451A03] border-b-2 border-orange-400",
    accent: "bg-[#F59E0B]",
    accentText: "text-[#EA580C]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#FB923C]/45 border-2",
    textPrimary: "text-[#451A03]",
    textSecondary: "text-[#78350F]",
    tableHeaderBg: "bg-[#FBBF24]/35",
    tableRowHover: "hover:bg-[#FBBF24]/15",
    tableRowActive: "bg-[#FBBF24]/45",
    timerBg: "bg-[#EC4899]",
    timerBorder: "border-[#FBCFE8]",
    timerText: "text-white",
    tickerBg: "bg-[#7C2D12]",
    tickerText: "text-[#FEF3C7]",
    glowColor: "rgba(251,191,36,0.25)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--kids-cartoon",
    accentGlow: "shadow-lg",
    customCss: `.tv-theme-fx--kids-cartoon{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--kids-cartoon{display:none!important}
[data-quality="2"] .tv-theme-fx--kids-cartoon{background-image:radial-gradient(ellipse at 50% 50%,#38bdf822 0%,transparent 55%)}
[data-quality="3"] .tv-theme-fx--kids-cartoon,[data-quality="4"] .tv-theme-fx--kids-cartoon,[data-quality="5"] .tv-theme-fx--kids-cartoon, [data-quality="6"] .tv-theme-fx--kids-cartoon {background-image:radial-gradient(3px 3px at 14% 25%,#38bdf8 75%,transparent),radial-gradient(3px 3px at 48% 64%,#f472b6 75%,transparent),radial-gradient(3px 3px at 82% 38%,#fde047 75%,transparent);background-size:256px 256px}
[data-quality="4"] .tv-theme-fx--kids-cartoon,[data-quality="5"] .tv-theme-fx--kids-cartoon,[data-quality="6"] .tv-theme-fx--kids-cartoon{animation:tvFx_kids_cartoon 2.4s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--kids-cartoon::before,[data-quality="6"] .tv-theme-fx--kids-cartoon::before{content:"";position:absolute;inset:0;transform:translateZ(0);backface-visibility:hidden;will-change:opacity;background-image:radial-gradient(3px 3px at 20% 30%,#fde047 75%,transparent),radial-gradient(3px 3px at 55% 70%,#38bdf8 75%,transparent),radial-gradient(3px 3px at 82% 25%,#f472b6 75%,transparent);background-size:256px 256px;animation:tvFx_kids_cartoon 1.8s ease-in-out infinite reverse}
@keyframes tvFx_kids_cartoon{0%,100%{opacity:.45}50%{opacity:1}}`,
  },
  idle: { bgClass: "bg-gradient-to-b from-[#7DD3FC] via-[#BAE6FD] to-[#FEF3C7]", textClass: "text-[#EA580C]", ballClass: "bg-white/20 border-2 border-white/50", emoji: "🐻", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#38bdf8", rgb: "56,189,248", second: "#f472b6", gradient: "from-cyan-300 via-blue-400 to-indigo-500" },
  postGame: {
    bg: "bg-gradient-to-b from-[#7DD3FC] via-[#BAE6FD] to-[#FEF3C7]",
    trophy: "🐻",
    title: "МУЛЬТ-ТУРНИР ЗАВЕРШЁН!",
    subtitle: "ДРУЖБА И МЕТКОСТЬ ПОБЕДИЛИ!",
    winnerBadge: "🌟 ГЛАВНЫЙ ГЕРОЙ",
    titleClass: "text-[#FEF3C7]",
  },
  banners: {
    border: "#38bdf8", glow: "rgba(56,189,248,0.7)", anim: "spark", badge: "🐻 Мультфильмы",
    emojis: { STRIKE: ["🐻","🦁","⭐","🎈"], _any: ["🐻","🦁"] },
    phrases: { good: ["МОЛОДЕЦ, {NAME}! ВСЕ КЕГЛИ УПАЛИ!"], bad: ["МИШКА ВЕРИТ В ТЕБЯ, {NAME}!"] },
  },
  mascots: [{ emoji: "🐻", anim: "pulse", quotes: ["МОЛОДЕЦ, {NAME}! ВСЕ КЕГЛИ УПАЛИ!"] }],
  ballIndicator: { style: "kids-stars" },
  audio: {
    leadWave: "triangle", subWave: "sine", fx: "cartoon_boing",
    reverbMix: 0.12, rhythmStyle: "playful", scale: [523,659,784,880,1047,1175,1319,1568],
  },
};
export default kids_cartoon_theme;
