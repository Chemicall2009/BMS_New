import type { ThemePlugin } from "./types";

const handoff_theme: ThemePlugin = {
  id: "handoff", name: "Арена", category: "sport",
  genre: "Амер. футбол", styleLabel: "ULTRA+",
  emoji: "🏈",
  previewBg: "linear-gradient(135deg,#064E3B 0%,#15803D 55%,#FBBF24 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#0C7C3F] via-[#15803D] to-[#064E3B]",
    headerBg: "bg-[#064E3B]/95 text-white border-b-4 border-[#FBBF24]",
    accent: "bg-[#FBBF24]",
    accentText: "text-[#FCD34D]",
    cardBg: "bg-[#064E3B]/75",
    cardBorder: "border-[#FBBF24]/50 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#FEF3C7]",
    tableHeaderBg: "bg-[#FBBF24]/20",
    tableRowHover: "hover:bg-[#FBBF24]/12",
    tableRowActive: "bg-[#FBBF24]/30 border-l-4 border-[#DC2626]",
    timerBg: "bg-[#DC2626]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#064E3B]",
    tickerText: "text-[#FEF3C7]",
    glowColor: "rgba(251,191,36,0.24)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--handoff",
    customCss: `.tv-theme-fx--handoff{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--handoff{display:none!important}
[data-quality="2"] .tv-theme-fx--handoff{border:3px solid #15803D8c}
[data-quality="3"] .tv-theme-fx--handoff{border:3px solid #FBBF24a6;background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.18) 0px,rgba(255,255,255,.18) 2px,transparent 2px,transparent 64px),radial-gradient(3px 3px at 20% 40%,#fde047 62%,transparent 76%),radial-gradient(3px 3px at 72% 72%,#fff 62%,transparent 76%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--handoff,[data-quality="5"] .tv-theme-fx--handoff,[data-quality="6"] .tv-theme-fx--handoff{border:3px solid #FBBF24d9;background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.22) 0px,rgba(255,255,255,.22) 2px,transparent 2px,transparent 64px),radial-gradient(4px 4px at 18% 38%,#fef9c3 45%,#fde047 70%,transparent 80%),radial-gradient(4px 4px at 70% 70%,#fff 45%,#f97316 70%,transparent 80%);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--handoff::before,[data-quality="5"] .tv-theme-fx--handoff::before,[data-quality="6"] .tv-theme-fx--handoff::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 18px at 10% 18%,#fef9c3 24%,#fbbf24 62%,transparent 78%),radial-gradient(4px 5px at 28% 58%,#fff 28%,#f97316 66%,transparent 78%),radial-gradient(3px 20px at 46% 28%,#fef9c3 24%,#dc2626 62%,transparent 78%),radial-gradient(4px 5px at 64% 74%,#fde047 28%,#fbbf24 66%,transparent 78%),radial-gradient(3px 18px at 80% 22%,#fef9c3 24%,#f97316 62%,transparent 78%),radial-gradient(3.5px 4px at 92% 62%,#fff 28%,#dc2626 66%,transparent 78%);background-size:256px 256px;opacity:.62;animation:hoA 3.6s linear infinite}
[data-quality="5"] .tv-theme-fx--handoff,[data-quality="6"] .tv-theme-fx--handoff{border:4px solid #FBBF24}
[data-quality="5"] .tv-theme-fx--handoff::after,[data-quality="6"] .tv-theme-fx--handoff::after{content:"";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(22px 3px at 16% 26%,#fff 26%,#FBBF24 62%,transparent 76%),radial-gradient(18px 2.5px at 38% 68%,#fef9c3 28%,#DC2626 64%,transparent 76%),radial-gradient(24px 3px at 60% 22%,#fff 26%,#FBBF24 62%,transparent 76%),radial-gradient(18px 2.5px at 82% 64%,#fef9c3 28%,#f97316 64%,transparent 76%);background-size:256px 256px;opacity:.52;animation:hoB 5.4s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-handoff::after,[data-quality="5"].tv-theme-handoff::after,[data-quality="6"].tv-theme-handoff::after{content:"🏈 TOUCHDOWN! ЗАЧЁТНАЯ ЗОНА! 🔥";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:8px;background:linear-gradient(90deg,#064E3B,#15803D,#B45309);border:3px solid #FBBF24;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:hoBanner 18s ease-in-out infinite}
@keyframes hoA{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes hoB{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}
@keyframes hoBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#0C7C3F] via-[#15803D] to-[#064E3B]", textClass: "text-[#FCD34D]",
    ballClass: "bg-white/15 border-2 border-current",
    emoji: "🏈", phase2: "К БОЮ ГОТОВ! TOUCHDOWN ЖДЁТ!", cta: "Прорвись в зачётную зону!",
  },
  standby: { color: "#fbbf24", rgb: "251,191,36", second: "#10b981", gradient: "from-amber-200 via-yellow-400 to-emerald-400" },
  postGame: { bg: "bg-gradient-to-br from-[#0C7C3F] via-[#15803D] to-[#064E3B]", trophy: "🏆", title: "TOUCHDOWN! МАТЧ ЗАВЕРШЁН!", subtitle: "ПОБЕДНЫЙ ПРОРЫВ В ЗАЧЁТНУЮ ЗОНУ!", winnerBadge: "🏈 MVP МАТЧА", titleClass: "text-[#FCD34D]" },
  banners: {
    border: "#fbbf24", glow: "rgba(251,191,36,0.8)", badge: "🏈 Арена", anim: "spark",
    emojis: { STRIKE: ["🏈","🔥","🏆","🎉"], SPARE: ["🏈","⚡","✨"], TURKEY: ["👑","🏈","🔥","🏆"], PERFECT: ["👑","💎","🏈","🌟"], FOUL: ["⚠️","🚩"], _any: ["🏈","🔥"] },
    phrases: { good: ["TOUCHDOWN! {NAME} ПРОРВАЛ ВСЮ ЗАЩИТУ!","МОЩНЫЙ ПАС И СТРАЙК ОТ {NAME}!","ЗАЧЁТНАЯ ЗОНА ПОКОРЕНА, {NAME}!"], bad: ["ТАЙМ-АУТ! СЛЕДУЮЩИЙ РОЗЫГРЫШ ЗА {NAME}!","ФЛАГ СУДЬИ — ПОВТОРИ РОЗЫГРЫШ, {NAME}!"] },
  },
  mascots: [
    { emoji: "🏈", anim: "roll", quotes: ["TOUCHDOWN! {NAME} ПРОРВАЛ ЗАЩИТУ!"] },
    { emoji: "🏃", anim: "patrol", quotes: ["ПРОРЫВ В ЗАЧЁТНУЮ ЗОНУ, {NAME}!"] },
  ],
  ballIndicator: {
    style: "handoff-yards",
    custom: {
      frameBg: "bg-[#064E3B]/95",
      frameBorder: "border-[#FBBF24]",
      closedCls: "bg-[#FBBF24] border-white text-[#064E3B] scale-105",
      missCls: "bg-[#04392b] border-[#DC2626] text-[#fca5a5]",
      aimCls: "bg-[#DC2626] border-white text-white animate-pulse",
      readyCls: "bg-[#032b20] border-[#FBBF24]/35 text-[#FEF3C7]/45",
      closedIcon: "🔥",
      missIcon: "🚩",
      aimIcon: "🏈",
      label: "🏈 DOWN",
      labelColor: "text-[#FCD34D]",
      shape: "rounded-lg",
    },
  },
  audio: {
    leadWave: "sawtooth", subWave: "triangle", fx: "stadium_horn", reverbMix: 0.25, rhythmStyle: "royal", tempoBpm: 126, scale: Array.of(261.63,329.63,392.0,493.88,523.25,659.25,783.99,987.77),
  },
};
export default handoff_theme;
