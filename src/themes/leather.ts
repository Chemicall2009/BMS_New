import type { ThemePlugin } from "./types";

/**
 * 🥃 Кожа VIP — клубная тема «Кожа и Виски».
 * Геометрия частиц: вертикальные языки тёплого воздуха камина (::before, подъём)
 *                 + косые янтарные блики хрустального бокала (::after, встречный дрейф).
 * GPU: z-index 1 · POT 256×256 · только translate3d + opacity · shadow-none.
 */
const leather_theme: ThemePlugin = {
  id: "leather", name: "Кожа VIP", category: "classic",
  genre: "Лаунж / Клуб", styleLabel: "ULTRA+",
  emoji: "🥃",
  previewBg: "linear-gradient(135deg,#1a120b 0%,#6b4a2b 52%,#e6c27a 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#1a120b] via-[#241811] to-[#120c07]",
    headerBg: "bg-[#291c12]/95 text-[#f5e6cf] border-b-2 border-[#c8944a]/55",
    accent: "bg-gradient-to-r from-[#6b4a2b] to-[#e6c27a]",
    accentText: "text-[#e6c27a]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#291c12]/80",
    cardBorder: "border-[#c8944a]/40 border-2",
    textPrimary: "text-[#f5e6cf]",
    textSecondary: "text-[#b99b75]",
    tableHeaderBg: "bg-[#3a2817]/70",
    tableRowHover: "hover:bg-[#c8944a]/12",
    tableRowActive: "bg-[#c8944a]/22 border-l-4 border-[#e6c27a]",
    timerBg: "bg-[#6b4a2b]",
    timerBorder: "border-[#e6c27a]",
    timerText: "text-[#f5e6cf]",
    tickerBg: "bg-[#2a1c12]",
    tickerText: "text-[#e6c27a]",
    glowColor: "rgba(200,148,74,0.18)",
    fontFamily: "font-serif",
    fxClass: "tv-theme-fx--leather",
    customCss: `.tv-theme-leather{background:#1a120b}
.tv-theme-fx--leather{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--leather{display:none!important}
[data-quality="2"] .tv-theme-fx--leather{border:3px solid rgba(200,148,74,.5)}
[data-quality="3"] .tv-theme-fx--leather{border:3px solid rgba(230,194,122,.6);background-image:radial-gradient(2.5px 12px at 16% 26%,#c8944a 62%,transparent 76%),radial-gradient(2px 10px at 52% 66%,#e6c27a 62%,transparent 76%),radial-gradient(2.5px 14px at 84% 34%,#f5e6cf 62%,transparent 76%),repeating-linear-gradient(90deg,rgba(200,148,74,.05) 0px,rgba(200,148,74,.05) 1px,transparent 1px,transparent 32px);background-size:256px 256px,256px 256px;opacity:.42}
[data-quality="4"] .tv-theme-fx--leather,[data-quality="5"] .tv-theme-fx--leather,[data-quality="6"] .tv-theme-fx--leather{border:3px solid rgba(200,148,74,.8);background-image:radial-gradient(3px 16px at 14% 22%,#f5e6cf 28%,#c8944a 68%,transparent 78%),radial-gradient(3px 18px at 46% 68%,#fef3c7 28%,#e6c27a 68%,transparent 78%),radial-gradient(2.5px 14px at 78% 30%,#f5e6cf 30%,#a9713a 70%,transparent 80%),radial-gradient(2.5px 14px at 90% 76%,#fef3c7 32%,#6b4a2b 72%,transparent 80%);background-size:256px 256px;opacity:.46}
[data-quality="4"] .tv-theme-fx--leather::before,[data-quality="5"] .tv-theme-fx--leather::before,[data-quality="6"] .tv-theme-fx--leather::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 24px at 10% 20%,#fef3c7 24%,#c8944a 62%,transparent 76%),radial-gradient(2.5px 20px at 26% 58%,#f5e6cf 26%,#e6c27a 66%,transparent 78%),radial-gradient(3.5px 26px at 44% 30%,#fff 22%,#a9713a 62%,transparent 76%),radial-gradient(2.5px 22px at 62% 74%,#fef3c7 26%,#c8944a 66%,transparent 78%),radial-gradient(3px 24px at 80% 24%,#f5e6cf 24%,#6b4a2b 62%,transparent 76%),radial-gradient(2.5px 18px at 93% 62%,#fef3c7 28%,#e6c27a 66%,transparent 78%);background-size:256px 256px;opacity:.6;animation:lthEmber 4.6s linear infinite}
[data-quality="5"] .tv-theme-fx--leather,[data-quality="6"] .tv-theme-fx--leather{border:4px solid #e6c27a}
[data-quality="5"] .tv-theme-fx--leather::after,[data-quality="6"] .tv-theme-fx--leather::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(24px 2px at 16% 26%,#fef3c7 26%,#c8944a 62%,transparent 74%),radial-gradient(20px 2px at 34% 68%,#f5e6cf 28%,#e6c27a 64%,transparent 76%),radial-gradient(26px 2.5px at 52% 20%,#fff 24%,#a9713a 62%,transparent 74%),radial-gradient(20px 2px at 70% 62%,#fef3c7 28%,#c8944a 64%,transparent 76%),radial-gradient(24px 2px at 86% 32%,#f5e6cf 26%,#6b4a2b 62%,transparent 74%),radial-gradient(18px 1.5px at 94% 78%,#fef3c7 30%,#e6c27a 64%,transparent 76%);background-size:256px 256px;opacity:.5;animation:lthGlint 6.2s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-leather::after,[data-quality="5"].tv-theme-leather::after,[data-quality="6"].tv-theme-leather::after{content:"🥃 КЛУБ ДЖЕНТЛЬМЕНОВ · ВЫДЕРЖКА 12 ЛЕТ ✨";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#291c12,#6b4a2b,#c8944a);border:2px solid #e6c27a;color:#f5e6cf;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:lthBanner 20s ease-in-out infinite}
@keyframes lthEmber{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes lthGlint{0%{transform:translate3d(-20px,-14px,0)}100%{transform:translate3d(20px,14px,0)}}
@keyframes lthBanner{0%,72%{transform:translate3d(130%,0,0);opacity:0}77%,92%{transform:translate3d(0,0,0);opacity:1}97%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#1a120b] via-[#241811] to-[#120c07]",
    textClass: "text-[#e6c27a] font-serif",
    ballClass: "bg-[#c8944a]/20 border-2 border-[#e6c27a]/60",
    emoji: "🥃",
    phase2: "КЛУБ ОТКРЫВАЕТ ДВЕРИ!",
    cta: "Ваш выход, джентльмен!",
  },
  standby: { color: "#c8944a", rgb: "200,148,74", second: "#e6c27a", gradient: "from-amber-200 via-amber-400 to-yellow-700" },
  postGame: {
    bg: "bg-gradient-to-br from-[#1a120b] via-[#241811] to-[#120c07]",
    trophy: "🥃",
    title: "ДЖЕНТЛЬМЕНСКАЯ ПОБЕДА!",
    subtitle: "ИМЯ ВПИСАНО В КЛУБНУЮ КНИГУ ПОЧЁТА!",
    winnerBadge: "🎩 ПОЧЁТНЫЙ ЧЛЕН КЛУБА",
    titleClass: "text-[#e6c27a] font-serif",
  },
  banners: {
    border: "#c8944a", glow: "rgba(200,148,74,0.7)", anim: "spark", badge: "🥃 Кожа VIP",
    emojis: {
      STRIKE: ["🥃","🎩","✨","🏆"],
      SPARE: ["🥃","✨","🎩"],
      TURKEY: ["🎩","🥃","🏆","💎"],
      PERFECT: ["👑","🥃","💎","🌟"],
      FOUL: ["⚠️","🚫"],
      _any: ["🥃","🎩"],
    },
    phrases: { good: ["БЛАГОРОДНЫЙ УДАР, СЭР {NAME}!","БЕЗУПРЕЧНЫЙ СТИЛЬ, {NAME}!","ВЫДЕРЖКА ВЫСШЕЙ ПРОБЫ, {NAME}!"], bad: ["НЕ СПЕШИТЕ, СЭР {NAME}!","СОХРАНЯЙТЕ ХЛАДНОКРОВИЕ, {NAME}!"] },
  },
  mascots: [
    { emoji: "🥃", anim: "pulse", quotes: ["БЛАГОРОДНЫЙ УДАР, СЭР {NAME}!","ВАШ ВЫХОД, ДЖЕНТЛЬМЕН {NAME}!"] },
    { emoji: "🎩", anim: "float", quotes: ["ПРЕВОСХОДНАЯ ТЕХНИКА, {NAME}!"] },
  ],
  ballIndicator: {
    style: "royal-crest",
    custom: {
      frameBg: "bg-[#291c12]/95",
      frameBorder: "border-[#c8944a]",
      closedCls: "bg-gradient-to-br from-[#e6c27a] to-[#6b4a2b] border-[#f5e6cf] text-[#1a120b] scale-105",
      missCls: "bg-[#1a120b] border-[#6b4a2b] text-[#b99b75]",
      aimCls: "bg-[#3a2817] border-[#e6c27a] text-[#f5e6cf] animate-pulse",
      readyCls: "bg-[#120c07] border-[#c8944a]/35 text-[#b99b75]/45",
      closedIcon: "🥃", missIcon: "🍂", aimIcon: "✨",
      label: "🎩 CLUB", labelColor: "text-[#e6c27a]", shape: "rounded-xl",
    },
  },
  audio: {
    leadWave: "sine", subWave: "triangle", fx: "wood_knock",
    reverbMix: 0.18, rhythmStyle: "warm", tempoBpm: 96,
    scale: Array.of(220.0,261.63,329.63,392.0,440.0,523.25,659.25,783.99),
  },
};
export default leather_theme;
