import type { ThemePlugin } from "./types";

const labubu_theme: ThemePlugin = {
  id: "labubu", name: "Лабубу", category: "kids",
  genre: "Арт-той / Плюш", styleLabel: "ULTRA+",
  emoji: "🧸",
  previewBg: "linear-gradient(135deg,#2b1810 0%,#4a2c1d 45%,#34d399 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#2b1810] via-[#4a2c1d] to-[#1f130d]",
    headerBg: "bg-[#23120b]/95 text-[#fef3c7] border-b-2 border-[#34d399]/60",
    accent: "bg-gradient-to-r from-[#059669] to-[#6ee7b7]",
    accentText: "text-[#6ee7b7]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#3b2216]/88",
    cardBorder: "border-[#e6b88a]/50 border-2",
    textPrimary: "text-[#fef3c7]",
    textSecondary: "text-[#f3cfa8]",
    tableHeaderBg: "bg-[#34d399]/20",
    tableRowHover: "hover:bg-[#e6b88a]/12",
    tableRowActive: "bg-[#34d399]/25 border-l-4 border-[#6ee7b7]",
    timerBg: "bg-[#059669]",
    timerBorder: "border-[#fef3c7]",
    timerText: "text-white",
    tickerBg: "bg-[#1f130d]",
    tickerText: "text-[#f3cfa8]",
    glowColor: "rgba(52,211,153,0.22)",
    fontFamily: "font-sans font-bold",
    fxClass: "tv-theme-fx--labubu",
    customCss: `.tv-theme-labubu{background:#2b1810}
.tv-theme-fx--labubu{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--labubu{display:none!important}
[data-quality="2"] .tv-theme-fx--labubu{border:3px solid rgba(52,211,153,.5)}
[data-quality="3"] .tv-theme-labubu .tv-theme-fx--labubu,[data-quality="3"] .tv-theme-fx--labubu{border:3px solid rgba(230,184,138,.6);background-image:radial-gradient(circle 5px at 15% 22%,#f472b6 62%,transparent 74%),radial-gradient(circle 5px at 21% 22%,#f472b6 62%,transparent 74%),radial-gradient(circle 5px at 51% 64%,#34d399 62%,transparent 74%),radial-gradient(circle 5px at 57% 64%,#34d399 62%,transparent 74%),radial-gradient(circle 4px at 83% 32%,#fbbf24 62%,transparent 74%),radial-gradient(circle 4px at 88% 32%,#fbbf24 62%,transparent 74%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--labubu,[data-quality="5"] .tv-theme-fx--labubu,[data-quality="6"] .tv-theme-fx--labubu{border:3px solid rgba(52,211,153,.85);background-image:radial-gradient(circle 6px at 13% 19%,#fdf2f8 55%,#f472b6 68%,transparent 78%),radial-gradient(circle 6px at 20% 19%,#fdf2f8 55%,#f472b6 68%,transparent 78%),radial-gradient(circle 6px at 45% 65%,#ecfdf5 55%,#34d399 68%,transparent 78%),radial-gradient(circle 6px at 52% 65%,#ecfdf5 55%,#34d399 68%,transparent 78%),radial-gradient(circle 5px at 77% 27%,#fef3c7 55%,#fbbf24 68%,transparent 78%),radial-gradient(circle 5px at 83% 27%,#fef3c7 55%,#fbbf24 68%,transparent 78%);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--labubu::before,[data-quality="5"] .tv-theme-fx--labubu::before,[data-quality="6"] .tv-theme-fx--labubu::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 7px at 9% 16%,#fff 50%,#f472b6 66%,transparent 78%),radial-gradient(circle 7px at 17% 16%,#fff 50%,#f472b6 66%,transparent 78%),radial-gradient(9px 7px at 13% 23%,#f472b6 78%,transparent),radial-gradient(circle 6px at 31% 56%,#ecfdf5 50%,#34d399 66%,transparent 78%),radial-gradient(circle 6px at 38% 56%,#ecfdf5 50%,#34d399 66%,transparent 78%),radial-gradient(8px 6px at 34.5% 62%,#34d399 78%,transparent),radial-gradient(circle 7px at 55% 26%,#fff 50%,#fbbf24 66%,transparent 78%),radial-gradient(circle 7px at 63% 26%,#fff 50%,#fbbf24 66%,transparent 78%),radial-gradient(9px 7px at 59% 33%,#fbbf24 78%,transparent),radial-gradient(circle 6px at 79% 70%,#fdf2f8 50%,#e6b88a 66%,transparent 78%),radial-gradient(circle 6px at 86% 70%,#fdf2f8 50%,#e6b88a 66%,transparent 78%),radial-gradient(8px 6px at 82.5% 76%,#e6b88a 78%,transparent);background-size:256px 256px;opacity:.62;animation:lbHeartFall 5.2s linear infinite}
[data-quality="5"] .tv-theme-fx--labubu,[data-quality="6"] .tv-theme-fx--labubu{border:4px solid #34d399}
[data-quality="5"] .tv-theme-fx--labubu::after,[data-quality="6"] .tv-theme-fx--labubu::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(11px 11px at 16% 26%,rgba(230,184,138,.55) 45%,transparent 72%),radial-gradient(13px 13px at 34% 68%,rgba(52,211,153,.42) 45%,transparent 72%),radial-gradient(10px 10px at 52% 20%,rgba(244,114,182,.45) 45%,transparent 72%),radial-gradient(12px 12px at 70% 62%,rgba(251,191,36,.40) 45%,transparent 72%),radial-gradient(11px 11px at 86% 32%,rgba(230,184,138,.50) 45%,transparent 72%),radial-gradient(9px 9px at 94% 78%,rgba(110,231,183,.45) 45%,transparent 72%);background-size:256px 256px;opacity:.5;animation:lbPlushDrift 7.5s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-labubu::after,[data-quality="5"].tv-theme-labubu::after,[data-quality="6"].tv-theme-labubu::after{content:"🧸 ЛАБУБУ В ВОСТОРГЕ · ОБНИМАШКИ! 💖";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#4a2c1d,#059669,#34d399);border:2px solid #e6b88a;color:#fef3c7;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:lbBanner 18s ease-in-out infinite}
@keyframes lbHeartFall{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes lbPlushDrift{0%{transform:translate3d(-20px,-16px,0)}100%{transform:translate3d(20px,16px,0)}}
@keyframes lbBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#2b1810] via-[#4a2c1d] to-[#1f130d]", textClass: "text-[#6ee7b7] font-bold",
    ballClass: "bg-[#34d399]/20 border-2 border-[#e6b88a]/60",
    emoji: "🧸", phase2: "ЛАБУБУ ЖДЁТ ТВОЙ БРОСОК!", cta: "Обними дорожку идеальным страйком!",
  },
  standby: { color: "#34d399", rgb: "52,211,153", second: "#e6b88a", gradient: "from-emerald-300 via-teal-400 to-amber-300" },
  postGame: {
    bg: "bg-gradient-to-br from-[#2b1810] via-[#4a2c1d] to-[#1f130d]", trophy: "🧸",
    title: "ОБНИМАШКИ ПОБЕДИТЕЛЮ!", subtitle: "ЛАБУБУ В ВОСТОРГЕ ОТ ИГРЫ!",
    winnerBadge: "🧸 ЛЮБИМЧИК ЛАБУБУ", titleClass: "text-[#6ee7b7]",
  },
  banners: {
    border: "#34d399", glow: "rgba(52,211,153,0.75)", anim: "spark", badge: "🧸 Лабубу",
    emojis: {
      STRIKE: ["🧸","💖","✨","🌟"], SPARE: ["🧸","💚","✨"],
      TURKEY: ["👑","🧸","💖","🏆"], PERFECT: ["👑","💎","🧸","🌟"],
      FOUL: ["⚠️","🚫"], _any: ["🧸","💖"],
    },
    phrases: {
      good: ["ПЛЮШЕВЫЙ СТРАЙК ОТ {NAME}!","ЛАБУБУ ОБНИМАЕТ {NAME}!","САМЫЙ МИЛЫЙ УДАР, {NAME}!"],
      bad: ["ОБНИМАШКИ НА УДАЧУ, {NAME}!","ЛАБУБУ ВЕРИТ В ТЕБЯ, {NAME}!"],
    },
  },
  mascots: [
    { emoji: "🧸", anim: "pulse", quotes: ["ПЛЮШЕВЫЙ СТРАЙК ОТ {NAME}!","ЛАБУБУ БОЛЕЕТ ЗА {NAME}!"] },
    { emoji: "💖", anim: "float", quotes: ["СТО СЕРДЕЧЕК ДЛЯ {NAME}!"] },
  ],
  ballIndicator: {
    style: "kids-stars",
    custom: {
      frameBg: "bg-[#23120b]/95", frameBorder: "border-[#34d399]",
      closedCls: "bg-gradient-to-br from-[#34d399] to-[#f472b6] border-[#fef3c7] text-[#1f130d] scale-105",
      missCls: "bg-[#1f130d] border-[#6b4a2b] text-[#f3cfa8]",
      aimCls: "bg-[#3b2216] border-[#6ee7b7] text-[#fef3c7] animate-pulse",
      readyCls: "bg-[#1a0f08] border-[#e6b88a]/35 text-[#f3cfa8]/45",
      closedIcon: "🧸", missIcon: "🍂", aimIcon: "💖",
      label: "🧸 PLUSH", labelColor: "text-[#6ee7b7]", shape: "rounded-full",
    },
  },
  audio: {
    leadWave: "sine", subWave: "triangle", fx: "bubble_pop",
    reverbMix: 0.16, rhythmStyle: "playful", tempoBpm: 112,
    scale: Array.of(440.0,523.25,659.25,783.99,880.0,1046.5,1174.66,1318.51),
  },
};
export default labubu_theme;
