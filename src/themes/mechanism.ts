import type { ThemePlugin } from "./types";

const mechanism_theme: ThemePlugin = {
  id: "mechanism", name: "Механизм", category: "classic",
  genre: "Стимпанк", styleLabel: "ULTRA+",
  emoji: "⚙️",
  previewBg: "linear-gradient(135deg,#0b0f14 0%,#78350f 50%,#fbbf24 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#0b0f14] via-[#1c1917] to-[#0b0f14]",
    headerBg: "bg-[#1a1206]/95 text-[#fef3c7] border-b-2 border-amber-500/60",
    accent: "bg-gradient-to-r from-[#b45309] to-[#fbbf24]",
    accentText: "text-amber-300",
    cardBg: "bg-[#1a1206]/80",
    cardBorder: "border-amber-500/40 border-2",
    textPrimary: "text-[#fef3c7]",
    textSecondary: "text-amber-200/75",
    tableHeaderBg: "bg-amber-500/15",
    tableRowHover: "hover:bg-amber-400/10",
    tableRowActive: "bg-amber-500/22 border-l-4 border-amber-300",
    timerBg: "bg-amber-600",
    timerBorder: "border-amber-300",
    timerText: "text-white",
    tickerBg: "bg-[#0b0f14]",
    tickerText: "text-amber-300",
    glowColor: "rgba(245,158,11,0.20)",
    fontFamily: "font-mono",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--mechanism",
    customCss: `.tv-theme-mechanism{background:#78350f}
.tv-theme-fx--mechanism{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--mechanism{display:none!important}
[data-quality="2"] .tv-theme-fx--mechanism{border:3px solid #78350f8c}
[data-quality="3"] .tv-theme-fx--mechanism{border:3px solid #fbbf24a6;background-image:radial-gradient(circle 5px at 18% 24%,transparent 46%,#fbbf24 56%,transparent 70%),radial-gradient(circle 5px at 52% 66%,transparent 46%,#b45309 56%,transparent 70%),radial-gradient(circle 4px at 84% 32%,transparent 46%,#94a3b8 56%,transparent 70%),repeating-linear-gradient(60deg,rgba(245,158,11,.07) 0px,rgba(245,158,11,.07) 1px,transparent 1px,transparent 32px);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--mechanism,[data-quality="5"] .tv-theme-fx--mechanism,[data-quality="6"] .tv-theme-fx--mechanism{border:3px solid #fbbf24d9;background-image:radial-gradient(circle 6px at 14% 20%,transparent 44%,#fef3c7 52%,#fbbf24 64%,transparent 76%),radial-gradient(circle 6px at 46% 66%,transparent 44%,#fff 52%,#b45309 64%,transparent 76%),radial-gradient(circle 5px at 78% 28%,transparent 44%,#fde68a 52%,#78716c 64%,transparent 76%),repeating-linear-gradient(60deg,rgba(245,158,11,.09) 0px,rgba(245,158,11,.09) 1px,transparent 1px,transparent 32px);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--mechanism::before,[data-quality="5"] .tv-theme-fx--mechanism::before,[data-quality="6"] .tv-theme-fx--mechanism::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(14px 20px at 10% 18%,rgba(254,243,199,.55) 40%,rgba(180,83,9,.22) 68%,transparent 78%),radial-gradient(11px 16px at 28% 58%,rgba(255,255,255,.45) 40%,rgba(120,113,108,.20) 68%,transparent 78%),radial-gradient(16px 24px at 46% 28%,rgba(254,243,199,.50) 40%,rgba(245,158,11,.20) 68%,transparent 78%),radial-gradient(12px 18px at 64% 74%,rgba(255,255,255,.42) 40%,rgba(120,113,108,.18) 68%,transparent 78%),radial-gradient(14px 20px at 80% 22%,rgba(254,243,199,.48) 40%,rgba(180,83,9,.20) 68%,transparent 78%),radial-gradient(10px 14px at 92% 62%,rgba(255,255,255,.40) 40%,transparent 78%);background-size:256px 256px;opacity:.62;animation:mechA 4.4s linear infinite}
[data-quality="5"] .tv-theme-fx--mechanism,[data-quality="6"] .tv-theme-fx--mechanism{border:4px solid #fbbf24}
[data-quality="5"] .tv-theme-fx--mechanism::after,[data-quality="6"] .tv-theme-fx--mechanism::after{content:"";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(5px 5px at 16% 26%,#fef3c7 30%,#b45309 66%,transparent 76%),radial-gradient(4px 4px at 34% 68%,#fff 30%,#fbbf24 66%,transparent 76%),radial-gradient(5px 5px at 52% 20%,#fde68a 30%,#78350f 66%,transparent 76%),radial-gradient(4px 4px at 70% 62%,#fef3c7 30%,#94a3b8 66%,transparent 76%),radial-gradient(5px 5px at 86% 32%,#fff 30%,#b45309 66%,transparent 76%),radial-gradient(4px 4px at 94% 78%,#fde68a 30%,#fbbf24 66%,transparent 76%);background-size:256px 256px;opacity:.52;animation:mechB 6.2s linear infinite}
[data-quality="4"].tv-theme-mechanism::after,[data-quality="5"].tv-theme-mechanism::after,[data-quality="6"].tv-theme-mechanism::after{content:"⚙️ ПАР ПОД ДАВЛЕНИЕМ · МЕХАНИЗМ ГОТОВ! 🔧";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:8px;background:linear-gradient(90deg,#0b0f14,#78350f,#b45309);border:2px solid #fbbf24;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:mechBanner 18s ease-in-out infinite}
@keyframes mechA{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes mechB{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}
@keyframes mechBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#0b0f14] via-[#1c1917] to-[#0b0f14]", textClass: "text-amber-300",
    ballClass: "bg-white/15 border-2 border-current",
    emoji: "⚙️", phase2: "ПАР ПОД ДАВЛЕНИЕМ — ЗАПУСК!", cta: "Приведи механизм победы в движение!",
  },
  standby: { color: "#fbbf24", rgb: "251,191,36", second: "#78716c", gradient: "from-amber-300 via-orange-500 to-stone-500" },
  postGame: { bg: "bg-gradient-to-br from-[#0b0f14] via-[#1c1917] to-[#0b0f14]", trophy: "⚙️", title: "МЕХАНИЗМ ОТРАБОТАЛ ИДЕАЛЬНО!", subtitle: "ВСЕ ШЕСТЕРЁНКИ СОШЛИСЬ!", winnerBadge: "⚙️ ГРАНД-ИНЖЕНЕР", titleClass: "text-amber-300" },
  banners: {
    border: "#fbbf24", glow: "rgba(245,158,11,0.75)", badge: "⚙️ Механизм", anim: "spark",
    emojis: { STRIKE: ["⚙️","🔧","🚂","💡"], SPARE: ["🔩","⚙️","✨"], TURKEY: ["👑","⚙️","🔧","🏆"], PERFECT: ["👑","💎","⚙️","🌟"], FOUL: ["⚠️","🚫"], _any: ["⚙️","🔧"] },
    phrases: { good: ["МЕХАНИЗМ СРАБОТАЛ! {NAME} ЗАПУСТИЛ МАШИНУ!","ВСЕ ШЕСТЕРЁНКИ В ТАКТ, {NAME}!","ПАР ПОД ДАВЛЕНИЕМ, {NAME}!"], bad: ["ШЕСТЕРЁНКИ ЗАЕЛО, {NAME} — СМАЗКА И ПОВТОР!","СБРОСЬ ДАВЛЕНИЕ И ПОВТОРИ, {NAME}!"] },
  },
  mascots: [
    { emoji: "⚙️", anim: "spin", quotes: ["МЕХАНИЗМ СРАБОТАЛ, {NAME}!","ШЕСТЕРЁНКИ КРУТЯТСЯ, {NAME}!"] },
    { emoji: "🚂", anim: "float", quotes: ["ПАРОВОЗ ГОТОВ К ОТПРАВЛЕНИЮ, {NAME}!"] },
  ],
  ballIndicator: {
    style: "fixies-gears",
    custom: {
      frameBg: "bg-[#1a1206]/95",
      frameBorder: "border-amber-500",
      closedCls: "bg-gradient-to-br from-[#b45309] to-[#fbbf24] border-[#fef3c7] text-[#0b0f14] scale-105",
      missCls: "bg-[#0b0f14] border-stone-600 text-stone-400",
      aimCls: "bg-[#78350f] border-amber-300 text-[#fef3c7] animate-pulse",
      readyCls: "bg-[#080b0f] border-amber-500/35 text-amber-200/45",
      closedIcon: "⚙️",
      missIcon: "🔩",
      aimIcon: "🔧",
      label: "⚙️ STEAM",
      labelColor: "text-amber-300",
      shape: "rounded-full",
    },
  },
  audio: {
    leadWave: "square", subWave: "sawtooth", fx: "gear_click", reverbMix: 0.16, rhythmStyle: "action", tempoBpm: 110, scale: Array.of(220.0,277.18,329.63,440.0,554.37,659.25,880.0,1108.73),
  },
};
export default mechanism_theme;
