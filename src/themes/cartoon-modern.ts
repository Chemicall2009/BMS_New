import type { ThemePlugin } from "./types";

const cartoon_modern_theme: ThemePlugin = {
  id: "cartoon-modern", name: "Современный Мульт ULTRA+", category: "kids", emoji: "🎨",
  previewBg: "linear-gradient(135deg, #38bdf8, #f472b6)",
  board: {
    bg: "bg-gradient-to-br from-[#FFF5E1] via-[#FFE0F0] to-[#E0F7FF]",
    headerBg: "bg-white/80 text-[#2A1B3D] border-b-2 border-[#FF6B9D]",
    accent: "bg-[#FF6B9D]",
    accentText: "text-[#FF3D7F]",
    cardBg: "bg-white/90",
    cardBorder: "border-[#FF6B9D]/30 border-2",
    textPrimary: "text-[#2A1B3D]",
    textSecondary: "text-[#7A6B8D]",
    tableHeaderBg: "bg-[#FF3D7F]/15",
    tableRowHover: "hover:bg-[#FF6B9D]/10",
    tableRowActive: "bg-[#FF6B9D]/20",
    timerBg: "bg-[#FF6B9D]",
    timerBorder: "border-[#FFF5E1]",
    timerText: "text-white",
    tickerBg: "bg-[#2A1B3D]",
    tickerText: "text-[#FFF5E1]",
    glowColor: "rgba(255,107,157,0.18)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--cartoon-modern",
    accentGlow: "shadow-lg",
    customCss: `@keyframes cartoonmodernFall{0%{background-position:10% -10%,45% -16%,80% -12%;opacity:.8}50%{background-position:18% 48%,38% 42%,86% 52%;opacity:1}100%{background-position:10% 108%,45% 112%,80% 106%;opacity:.8}}
.tv-theme-fx--cartoonmodern{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--cartoonmodern{display:none!important}
[data-quality="3"] .tv-theme-fx--cartoonmodern,[data-quality="4"] .tv-theme-fx--cartoonmodern,[data-quality="5"] .tv-theme-fx--cartoonmodern, [data-quality="6"] .tv-theme-fx--cartoonmodern {background-image:radial-gradient(4px 3px at 14% 22%,#38bdf8 75%,transparent),radial-gradient(4px 3px at 48% 62%,#f472b6 75%,transparent),radial-gradient(4px 3px at 82% 34%,#fde047 75%,transparent);background-size:240px 280px,300px 320px,260px 300px;animation:cartoonmodernFall 12s linear infinite}`,
  },
  idle: { bgClass: "bg-gradient-to-br from-[#FFF5E1] via-[#FFE0F0] to-[#E0F7FF]", textClass: "text-[#FF3D7F]", ballClass: "bg-white/20 border-2 border-white/50", emoji: "🎨", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#38bdf8", rgb: "56,189,248", second: "#f472b6", gradient: "from-cyan-300 via-blue-400 to-indigo-500" },
  postGame: {
    bg: "bg-gradient-to-br from-[#FFF5E1] via-[#FFE0F0] to-[#E0F7FF]",
    trophy: "🎨",
    title: "СУПЕР-ФИНАЛ! БРАВО!",
    subtitle: "САМАЯ ЯРКАЯ ПАРТИЯ СЕГОДНЯ!",
    winnerBadge: "🎨 ЗВЕЗДА ЭКРАНА",
    titleClass: "text-[#FF3D7F]",
  },
  banners: {
    border: "#38bdf8", glow: "rgba(56,189,248,0.7)", anim: "spark", badge: "🎨 Современный Мульт",
    emojis: { STRIKE: ["🎨","😎","✨","🎉"], _any: ["🎨","😎"] },
    phrases: { good: ["ЯРКИЙ РАЗГРОМ ОТ {NAME}!"], bad: ["ПОПРОБУЙ ЕЩЁ, {NAME}!"] },
  },
  mascots: [{ emoji: "🎨", anim: "pulse", quotes: ["ЯРКИЙ РАЗГРОМ ОТ {NAME}!"] }],
  ballIndicator: { style: "kids-stars" },
  audio: {
    leadWave: "triangle", subWave: "sine", fx: "cartoon_boing",
    reverbMix: 0.14, rhythmStyle: "playful", scale: [440,523,659,784,880,1047,1175,1319],
  },
};
export default cartoon_modern_theme;
