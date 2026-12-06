import type { ThemePlugin } from "./types";

const lego_classic_theme: ThemePlugin = {
  id: "lego-classic", name: "LEGO", category: "kids",
  genre: "Конструктор", styleLabel: "ULTRA+",
  emoji: "🧱",
  previewBg: "linear-gradient(135deg,#E3000B 0%,#FFD500 50%,#0057A8 100%)",
  board: {
    bg: "bg-[#FFF8E7]",
    headerBg: "bg-[#E3000B] text-white border-b-4 border-[#1A1A1A]",
    accent: "bg-[#FFD500]",
    accentText: "text-[#0057A8]",
    accentGlow: "shadow-none",
    cardBg: "bg-white",
    cardBorder: "border-[#1A1A1A] border-[3px]",
    textPrimary: "text-[#1A1A1A]",
    textSecondary: "text-[#4A4A4A]",
    tableHeaderBg: "bg-[#0057A8] text-white",
    tableRowHover: "hover:bg-[#FFD500]/20",
    tableRowActive: "bg-[#FFD500]/45 border-l-4 border-[#E3000B]",
    timerBg: "bg-[#0057A8]",
    timerBorder: "border-[#1A1A1A]",
    timerText: "text-white",
    tickerBg: "bg-[#1A1A1A]",
    tickerText: "text-[#FFD500]",
    glowColor: "rgba(255,213,0,0.20)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--lego-classic",
    customCss: `.tv-theme-lego-classic{background:#FFF8E7}
.tv-theme-fx--lego-classic{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--lego-classic{display:none!important}
[data-quality="2"] .tv-theme-fx--lego-classic{border:4px solid rgba(227,0,11,.5)}
[data-quality="3"] .tv-theme-fx--lego-classic{border:4px solid rgba(255,213,0,.7);background-image:radial-gradient(circle 5px at 18% 24%,transparent 48%,#FFD500 56%,transparent 70%),radial-gradient(circle 5px at 52% 66%,transparent 48%,#E3000B 56%,transparent 70%),radial-gradient(circle 5px at 84% 32%,transparent 48%,#0057A8 56%,transparent 70%),radial-gradient(9px 9px at 34% 48%,rgba(26,26,26,.10) 88%,transparent),radial-gradient(9px 9px at 68% 82%,rgba(26,26,26,.10) 88%,transparent);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--lego-classic,[data-quality="5"] .tv-theme-fx--lego-classic,[data-quality="6"] .tv-theme-fx--lego-classic{border:4px solid rgba(227,0,11,.85);background-image:radial-gradient(circle 6px at 14% 20%,transparent 46%,#fff 54%,#FFD500 66%,transparent 76%),radial-gradient(circle 6px at 46% 66%,transparent 46%,#fff 54%,#E3000B 66%,transparent 76%),radial-gradient(circle 5px at 78% 28%,transparent 46%,#dbeafe 54%,#0057A8 66%,transparent 76%),radial-gradient(circle 5px at 88% 78%,transparent 46%,#fef9c3 54%,#f59e0b 66%,transparent 76%),radial-gradient(10px 10px at 30% 44%,rgba(26,26,26,.12) 88%,transparent),radial-gradient(10px 10px at 64% 86%,rgba(26,26,26,.12) 88%,transparent);background-size:256px 256px;opacity:.52}
[data-quality="4"] .tv-theme-fx--lego-classic::before,[data-quality="5"] .tv-theme-fx--lego-classic::before,[data-quality="6"] .tv-theme-fx--lego-classic::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(11px 9px at 10% 18%,#FFD500 82%,#1A1A1A 88%,transparent),radial-gradient(9px 8px at 28% 58%,#E3000B 82%,#1A1A1A 88%,transparent),radial-gradient(12px 10px at 46% 28%,#0057A8 82%,#1A1A1A 88%,transparent),radial-gradient(9px 8px at 64% 74%,#FFD500 82%,#1A1A1A 88%,transparent),radial-gradient(11px 9px at 80% 22%,#E3000B 82%,#1A1A1A 88%,transparent),radial-gradient(8px 7px at 92% 62%,#0057A8 82%,#1A1A1A 88%,transparent);background-size:256px 256px;opacity:.6;animation:legoBrickFall 4.6s linear infinite}
[data-quality="5"] .tv-theme-fx--lego-classic,[data-quality="6"] .tv-theme-fx--lego-classic{border:5px solid #FFD500}
[data-quality="5"] .tv-theme-fx--lego-classic::after,[data-quality="6"] .tv-theme-fx--lego-classic::after{content:"";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(26px 7px at 16% 26%,#FFD500 80%,#1A1A1A 88%,transparent),radial-gradient(22px 6px at 34% 68%,#E3000B 80%,#1A1A1A 88%,transparent),radial-gradient(30px 8px at 52% 20%,#0057A8 80%,#1A1A1A 88%,transparent),radial-gradient(22px 6px at 70% 62%,#FFD500 80%,#1A1A1A 88%,transparent),radial-gradient(26px 7px at 86% 32%,#E3000B 80%,#1A1A1A 88%,transparent),radial-gradient(18px 5px at 94% 78%,#0057A8 80%,#1A1A1A 88%,transparent);background-size:256px 256px;opacity:.5;animation:legoPlateSlide 6.2s linear infinite}
[data-quality="4"].tv-theme-lego-classic::after,[data-quality="5"].tv-theme-lego-classic::after,[data-quality="6"].tv-theme-lego-classic::after{content:"🧱 MASTER BUILDER · ВСЁ СОБРАНО! 👷";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:8px;background:linear-gradient(90deg,#E3000B,#FFD500,#0057A8);border:3px solid #1A1A1A;color:#1A1A1A;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:legoBanner 18s ease-in-out infinite}
@keyframes legoBrickFall{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes legoPlateSlide{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}
@keyframes legoBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },
  idle: {
    bgClass: "bg-[#FFF8E7]", textClass: "text-[#0057A8] font-black",
    ballClass: "bg-[#FFD500]/30 border-[3px] border-[#1A1A1A]",
    emoji: "🧱", phase2: "СТРОИМ РЕКОРД ПО ИНСТРУКЦИИ!", cta: "Собери свой идеальный страйк!",
  },
  standby: { color: "#FFD500", rgb: "255,213,0", second: "#0057A8", gradient: "from-yellow-300 via-red-500 to-blue-600" },
  postGame: {
    bg: "bg-[#FFF8E7]", trophy: "🧱",
    title: "ПОСТРОЙКА ЗАВЕРШЕНА!", subtitle: "МАСТЕР-СТРОИТЕЛЬ СОБРАЛ МАКСИМУМ!",
    winnerBadge: "👷 MASTER BUILDER", titleClass: "text-[#0057A8] font-black",
  },
  banners: {
    border: "#E3000B", glow: "rgba(255,213,0,0.8)", anim: "spark", badge: "🧱 LEGO",
    emojis: {
      STRIKE: ["🧱","👷","🏆","⭐"], SPARE: ["🧱","🔧","✨"],
      TURKEY: ["👷","🧱","🏆","👑"], PERFECT: ["👑","🧱","💎","🏆"],
      FOUL: ["⚠️","🚫"], _any: ["🧱","👷"],
    },
    phrases: {
      good: ["СОБРАНО ПО ИНСТРУКЦИИ! БРАВО, {NAME}!","ИДЕАЛЬНАЯ КОНСТРУКЦИЯ, {NAME}!","MASTER BUILDER {NAME} В ДЕЛЕ!"],
      bad: ["ПЕРЕСТРОИМ, {NAME}!","НЕ ХВАТАЕТ ДЕТАЛИ — ПОПРОБУЙ СНОВА, {NAME}!"],
    },
  },
  mascots: [
    { emoji: "🧱", anim: "pulse", quotes: ["СОБРАНО ПО ИНСТРУКЦИИ, {NAME}!","КУБИК К КУБИКУ — К СТРАЙКУ, {NAME}!"] },
    { emoji: "👷", anim: "float", quotes: ["МАСТЕР-СТРОИТЕЛЬ НА СВЯЗИ, {NAME}!"] },
  ],
  ballIndicator: {
    style: "lego-bricks",
    custom: {
      frameBg: "bg-[#E3000B]", frameBorder: "border-[#1A1A1A]",
      closedCls: "bg-[#FFD500] border-[#1A1A1A] text-[#1A1A1A] scale-105",
      missCls: "bg-[#4A4A4A] border-[#1A1A1A] text-[#FFF8E7]",
      aimCls: "bg-[#0057A8] border-[#FFD500] text-white animate-pulse",
      readyCls: "bg-[#FFF8E7] border-[#1A1A1A]/40 text-[#4A4A4A]/60",
      closedIcon: "🧱", missIcon: "🔩", aimIcon: "👷",
      label: "🧱 BUILD", labelColor: "text-[#FFD500]", shape: "rounded-md",
    },
  },
  audio: {
    leadWave: "square", subWave: "triangle", fx: "mario_coin",
    reverbMix: 0.10, rhythmStyle: "arcade", tempoBpm: 132,
    scale: Array.of(523.25,587.33,659.25,783.99,880.0,1046.5,1174.66,1318.51),
  },
};
export default lego_classic_theme;
