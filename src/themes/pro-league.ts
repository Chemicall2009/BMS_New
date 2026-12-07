import type { ThemePlugin } from "./types";

const pro_league_theme: ThemePlugin = {
  id: "pro-league", name: "Про-лига", category: "sport",
  genre: "Турнир / ТВ", styleLabel: "ULTRA+",
  emoji: "🏆",
  previewBg: "linear-gradient(135deg,#0f172a 0%,#e11d48 55%,#f8fafc 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#eef2f6] via-[#f8fafc] to-[#e2e8f0]",
    headerBg: "bg-[#0f172a]/95 text-white border-b-4 border-[#e11d48]",
    accent: "bg-[#e11d48]",
    accentText: "text-[#e11d48]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#cbd5e1] border-2",
    textPrimary: "text-[#0f172a]",
    textSecondary: "text-[#475569]",
    tableHeaderBg: "bg-[#e2e8f0]/90",
    tableRowHover: "hover:bg-[#f1f5f9]",
    tableRowActive: "bg-[#e11d48]/14 border-l-4 border-[#e11d48]",
    timerBg: "bg-[#e11d48]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#0f172a]",
    tickerText: "text-white",
    glowColor: "rgba(225,29,72,0.16)",
    fontFamily: "font-sans",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--pro-league",
    customCss: `.tv-theme-fx--pro-league{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--pro-league{display:none!important}
[data-quality="2"] .tv-theme-fx--pro-league{border:3px solid #0f172a8c}
[data-quality="3"] .tv-theme-fx--pro-league{border:3px solid #e11d48a6;background-image:linear-gradient(90deg,rgba(15,23,42,.05) 1px,transparent 1px),linear-gradient(rgba(15,23,42,.05) 1px,transparent 1px),radial-gradient(3px 3px at 20% 24%,#e11d48 62%,transparent 76%),radial-gradient(3px 3px at 76% 68%,#f59e0b 62%,transparent 76%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--pro-league,[data-quality="5"] .tv-theme-fx--pro-league,[data-quality="6"] .tv-theme-fx--pro-league{border:3px solid #e11d48d9;background-image:linear-gradient(90deg,rgba(15,23,42,.06) 1px,transparent 1px),linear-gradient(rgba(15,23,42,.06) 1px,transparent 1px),radial-gradient(4px 4px at 18% 22%,#fff 40%,#e11d48 68%,transparent 78%),radial-gradient(4px 4px at 74% 66%,#fef9c3 40%,#f59e0b 68%,transparent 78%);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--pro-league::before,[data-quality="5"] .tv-theme-fx--pro-league::before,[data-quality="6"] .tv-theme-fx--pro-league::before{content:"";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(30px 2px at 12% 20%,rgba(225,29,72,.55) 60%,transparent 78%),radial-gradient(26px 2px at 34% 46%,rgba(15,23,42,.35) 60%,transparent 78%),radial-gradient(34px 2.5px at 56% 70%,rgba(225,29,72,.50) 60%,transparent 78%),radial-gradient(24px 2px at 78% 32%,rgba(245,158,11,.45) 60%,transparent 78%),radial-gradient(28px 2px at 92% 84%,rgba(15,23,42,.30) 60%,transparent 78%);background-size:256px 256px;opacity:.62;animation:plA 3.6s linear infinite}
[data-quality="5"] .tv-theme-fx--pro-league,[data-quality="6"] .tv-theme-fx--pro-league{border:4px solid #e11d48}
[data-quality="5"] .tv-theme-fx--pro-league::after,[data-quality="6"] .tv-theme-fx--pro-league::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(7px 7px at 16% 26%,#fff 32%,rgba(225,29,72,.35) 66%,transparent 78%),radial-gradient(6px 6px at 38% 68%,#fef9c3 32%,rgba(245,158,11,.35) 66%,transparent 78%),radial-gradient(8px 8px at 60% 22%,#fff 32%,rgba(225,29,72,.30) 66%,transparent 78%),radial-gradient(6px 6px at 82% 64%,#fef9c3 32%,rgba(245,158,11,.30) 66%,transparent 78%);background-size:256px 256px;opacity:.52;animation:plB 5.4s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-pro-league::after,[data-quality="5"].tv-theme-pro-league::after,[data-quality="6"].tv-theme-pro-league::after{content:"🏆 ПРО-ЛИГА · ПРЯМОЙ ЭФИР! 🥇";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:6px;background:linear-gradient(90deg,#0f172a,#9f1239,#b45309);border:2px solid #f8fafc;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:plBanner 18s ease-in-out infinite}
@keyframes plA{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}
@keyframes plB{0%{transform:translate3d(0,-18px,0)}100%{transform:translate3d(0,18px,0)}}
@keyframes plBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#eef2f6] via-[#f8fafc] to-[#e2e8f0]", textClass: "text-[#e11d48]",
    ballClass: "bg-white/15 border-2 border-current",
    emoji: "🏆", phase2: "ЭФИР НАЧАЛСЯ — ПОКАЖИ КЛАСС!", cta: "Поборись за Кубок Про-Лиги!",
  },
  standby: { color: "#e11d48", rgb: "225,29,72", second: "#f59e0b", gradient: "from-rose-400 via-red-500 to-amber-400" },
  welcome: {
    title: "ПРЯМОЙ ЭФИР: ЧЕМПИОНАТ ПРО-ЛИГИ!",
    subtitle: "Камеры включены — покажи чемпионскую точность на дорожке!",
    badge: "🏆 ПРО-ЛИГА · LIVE",
    borderColor: "#e11d48",
    glowColor: "rgba(225,29,72,0.75)",
    emojis: ["🏆", "🥇", "🎯", "🔥"],
  },
  postGame: { bg: "bg-gradient-to-br from-[#eef2f6] via-[#f8fafc] to-[#e2e8f0]", trophy: "🥇", title: "ФИНАЛ ПРО-ЛИГИ", subtitle: "ОФИЦИАЛЬНЫЙ ПРОТОКОЛ ЧЕМПИОНАТА", winnerBadge: "🥇 ЧЕМПИОН ПРО-ЛИГИ", titleClass: "text-[#0f172a]" },
  banners: {
    border: "#e11d48", glow: "rgba(225,29,72,0.75)", badge: "🏆 Про-лига", anim: "spark",
    emojis: { STRIKE: ["🏆","🎯","🥇","🔥"], SPARE: ["🎯","🥈","✨"], TURKEY: ["👑","🏆","🥇","🔥"], PERFECT: ["👑","💎","🏆","🌟"], FOUL: ["⚠️","🚫"], _any: ["🏆","🎯"] },
    phrases: { good: ["ЧЕМПИОНСКИЙ БРОСОК ОТ {NAME}!","ИДЕАЛЬНАЯ ТЕХНИКА ПРО-ЛИГИ, {NAME}!","ЭФИР АПЛОДИРУЕТ {NAME}!"], bad: ["КОНЦЕНТРАЦИЯ, {NAME} — РЕШАЮЩИЕ ФРЕЙМЫ!","ТАЙМ-АУТ И ПОВТОР, {NAME}!"] },
  },
  mascots: [
    { emoji: "🏆", anim: "pulse", quotes: ["ЧЕМПИОНСКИЙ БРОСОК ОТ {NAME}!"] },
    { emoji: "🎯", anim: "salute", quotes: ["ТОЧНОСТЬ РЕШАЕТ, {NAME}!"] },
  ],
  ballIndicator: {
    style: "proleague-trophy",
    custom: {
      frameBg: "bg-[#0f172a]/95",
      frameBorder: "border-[#e11d48]",
      closedCls: "bg-gradient-to-br from-[#e11d48] to-[#f59e0b] border-white text-white scale-105",
      missCls: "bg-slate-800 border-slate-600 text-slate-400",
      aimCls: "bg-[#e11d48]/30 border-[#fb7185] text-white animate-pulse",
      readyCls: "bg-slate-900 border-slate-700 text-slate-500",
      closedIcon: "🥇",
      missIcon: "📉",
      aimIcon: "🎯",
      label: "🏆 PRO",
      labelColor: "text-[#fb7185]",
      shape: "rounded-xl",
    },
  },
  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#0f172a",
    stripeColor: "#e11d48",
    numberColor: "#0f172a",
    fallenFill: "#e2e8f0",
    fallenStroke: "#94a3b8",
    fallenNumberColor: "#64748b",
    deckBorder: "border-[#e11d48]/70",
    deckGlow: "rgba(225,29,72,0.35)",
    strikeText: "🏆 ЧЕМПИОНСКИЙ СТРАЙК!",
    fallEffect: "sparks",
  },
  audio: {
    leadWave: "triangle", subWave: "sine", fx: "crystal_chime", reverbMix: 0.22, rhythmStyle: "royal", tempoBpm: 116, scale: Array.of(261.63,293.66,329.63,392.0,440.0,523.25,587.33,659.25),
  },
};
export default pro_league_theme;
