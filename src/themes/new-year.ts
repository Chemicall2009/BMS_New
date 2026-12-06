import type { ThemePlugin } from "./types";

const new_year_theme: ThemePlugin = {
  id: "new-year", name: "Новый год", category: "classic",
  genre: "Праздник / Зима", styleLabel: "ULTRA+",
  emoji: "🎄",
  previewBg: "linear-gradient(135deg,#060b19 0%,#0d1f3d 50%,#fbbf24 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#060b19] via-[#0d1f3d] to-[#081226]",
    headerBg: "bg-[#09152b]/95 text-[#f8fafc] border-b-2 border-[#fbbf24]/60",
    accent: "bg-gradient-to-r from-[#38bdf8] to-[#fbbf24]",
    accentText: "text-[#fbbf24]",
    cardBg: "bg-[#0f2142]/85",
    cardBorder: "border-[#7dd3fc]/40 border-2",
    textPrimary: "text-[#f8fafc]",
    textSecondary: "text-[#bae6fd]",
    tableHeaderBg: "bg-[#38bdf8]/20",
    tableRowHover: "hover:bg-[#38bdf8]/12",
    tableRowActive: "bg-[#38bdf8]/25 border-l-4 border-[#fbbf24]",
    timerBg: "bg-[#0284c7]",
    timerBorder: "border-[#fde047]",
    timerText: "text-white",
    tickerBg: "bg-[#09152b]",
    tickerText: "text-[#fde047]",
    glowColor: "rgba(56,189,248,0.24)",
    fontFamily: "font-serif",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--new-year",
    customCss: `.tv-theme-new-year{background:#0284c7}
.tv-theme-fx--new-year{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--new-year{display:none!important}
[data-quality="2"] .tv-theme-fx--new-year{border:3px solid #0284c78c}
[data-quality="3"] .tv-theme-fx--new-year{border:3px solid #fbbf24a6;background-image:radial-gradient(2.5px 2.5px at 16% 24%,#fff 70%,transparent 80%),radial-gradient(3px 3px at 52% 66%,#bae6fd 70%,transparent 80%),radial-gradient(2px 2px at 84% 32%,#fde047 70%,transparent 80%),radial-gradient(4px 4px at 34% 88%,#fbbf24 60%,transparent 76%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--new-year,[data-quality="5"] .tv-theme-fx--new-year,[data-quality="6"] .tv-theme-fx--new-year{border:3px solid #fbbf24d9;background-image:radial-gradient(3px 3px at 14% 20%,#fff 66%,transparent 78%),radial-gradient(3.5px 3.5px at 46% 66%,#e0f2fe 66%,transparent 78%),radial-gradient(2.5px 2.5px at 78% 28%,#fff 66%,transparent 78%),radial-gradient(3px 3px at 88% 78%,#bae6fd 66%,transparent 78%),radial-gradient(5px 5px at 30% 90%,#fde047 56%,transparent 76%);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--new-year::before,[data-quality="5"] .tv-theme-fx--new-year::before,[data-quality="6"] .tv-theme-fx--new-year::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 3px at 10% 18%,#fff 62%,transparent 78%),radial-gradient(4px 4px at 28% 58%,#e0f2fe 62%,transparent 78%),radial-gradient(2.5px 2.5px at 46% 28%,#fff 62%,transparent 78%),radial-gradient(3.5px 3.5px at 64% 74%,#bae6fd 62%,transparent 78%),radial-gradient(3px 3px at 80% 22%,#fff 62%,transparent 78%),radial-gradient(2px 2px at 92% 62%,#e0f2fe 62%,transparent 78%);background-size:256px 256px;opacity:.62;animation:nyA 4.4s linear infinite}
[data-quality="5"] .tv-theme-fx--new-year,[data-quality="6"] .tv-theme-fx--new-year{border:4px solid #fbbf24}
[data-quality="5"] .tv-theme-fx--new-year::after,[data-quality="6"] .tv-theme-fx--new-year::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(6px 6px at 16% 26%,#fef08a 34%,rgba(251,191,36,.30) 66%,transparent 76%),radial-gradient(6px 6px at 34% 68%,#fecdd3 34%,rgba(220,38,38,.28) 66%,transparent 76%),radial-gradient(6px 6px at 52% 20%,#cffafe 34%,rgba(56,189,248,.30) 66%,transparent 76%),radial-gradient(6px 6px at 70% 62%,#bbf7d0 34%,rgba(22,163,74,.28) 66%,transparent 76%),radial-gradient(6px 6px at 86% 32%,#fef08a 34%,rgba(251,191,36,.30) 66%,transparent 76%),radial-gradient(5px 5px at 94% 78%,#e9d5ff 34%,rgba(168,85,247,.28) 66%,transparent 76%);background-size:256px 256px;opacity:.52;animation:nyB 6.2s linear infinite}
[data-quality="4"].tv-theme-new-year::after,[data-quality="5"].tv-theme-new-year::after,[data-quality="6"].tv-theme-new-year::after{content:"🎄 С НОВЫМ ГОДОМ! ПОДАРОК-СТРАЙК! 🎅";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#09152b,#0284c7,#b45309);border:2px solid #fde047;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:nyBanner 18s ease-in-out infinite}
@keyframes nyA{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes nyB{0%{transform:translate3d(-32px,-12px,0)}100%{transform:translate3d(32px,12px,0)}}
@keyframes nyBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#060b19] via-[#0d1f3d] to-[#081226]", textClass: "text-[#fbbf24]",
    ballClass: "bg-white/15 border-2 border-current",
    emoji: "🎄", phase2: "ЁЛКА ЗАЖГЛАСЬ — ДОРОЖКА ЖДЁТ!", cta: "Загадай страйк под бой курантов!",
  },
  standby: { color: "#38bdf8", rgb: "56,189,248", second: "#fbbf24", gradient: "from-sky-300 via-blue-400 to-amber-300" },
  postGame: { bg: "bg-gradient-to-br from-[#060b19] via-[#0d1f3d] to-[#081226]", trophy: "🎄", title: "С НОВЫМ ГОДОМ И ПОБЕДОЙ!", subtitle: "ДЕД МОРОЗ ВРУЧАЕТ КУБОК!", winnerBadge: "🎅 ЧЕМПИОН ЗИМЫ", titleClass: "text-[#fde047]" },
  banners: {
    border: "#fbbf24", glow: "rgba(56,189,248,0.75)", badge: "🎄 Новый год", anim: "spark",
    emojis: { STRIKE: ["🎅","🎄","❄️","✨"], SPARE: ["⛄","🎁","✨"], TURKEY: ["👑","🎄","❄️","🏆"], PERFECT: ["👑","💎","🎄","🌟"], FOUL: ["⚠️","🚫"], _any: ["🎄","❄️"] },
    phrases: { good: ["НОВОГОДНЕЕ ЧУДО ОТ {NAME}!","ПОДАРОК ПОД ЁЛОЧКУ — СТРАЙК {NAME}!","СНЕЖНАЯ ТОЧНОСТЬ, {NAME}!"], bad: ["ДЕД МОРОЗ ДЕРЖИТ КУЛАЧКИ ЗА {NAME}!","ЗАГАДАЙ ЖЕЛАНИЕ И ПОВТОРИ, {NAME}!"] },
  },
  mascots: [
    { emoji: "🎅", anim: "pulse", quotes: ["ХО-ХО-ХО! СТРАЙК ОТ {NAME}!","ПОДАРОК ДЛЯ {NAME}!"] },
    { emoji: "❄️", anim: "float", quotes: ["СНЕЖИНКИ АПЛОДИРУЮТ {NAME}!"] },
  ],
  ballIndicator: {
    style: "newyear-ornaments",
    custom: {
      frameBg: "bg-[#09152b]/95",
      frameBorder: "border-[#fbbf24]",
      closedCls: "bg-gradient-to-br from-[#fbbf24] to-[#dc2626] border-[#f8fafc] text-white scale-105",
      missCls: "bg-[#060b19] border-[#0284c7] text-[#bae6fd]",
      aimCls: "bg-[#0284c7] border-[#fde047] text-white animate-pulse",
      readyCls: "bg-[#040814] border-[#7dd3fc]/35 text-[#bae6fd]/45",
      closedIcon: "🎄",
      missIcon: "⛄",
      aimIcon: "❄️",
      label: "🎅 НГ",
      labelColor: "text-[#fde047]",
      shape: "rounded-full",
    },
  },
  audio: {
    leadWave: "sine", subWave: "triangle", fx: "sleigh_bell", reverbMix: 0.2, rhythmStyle: "royal", tempoBpm: 108, scale: Array.of(392.0,440.0,493.88,523.25,587.33,659.25,783.99,987.77),
  },
};
export default new_year_theme;
