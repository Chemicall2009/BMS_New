import type { ThemePlugin } from "./types";

const pro_league_theme: ThemePlugin = {
  id: "pro-league", name: "Про-Лига · Турнир ULTRA+", category: "sport", emoji: "🏆",
  previewBg: "linear-gradient(135deg,#0f172a 0%,#e11d48 55%,#f8fafc 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#eef2f6] via-[#f8fafc] to-[#e2e8f0]",
    headerBg: "bg-[#0f172a]/95 text-white border-b-4 border-[#e11d48]",
    accent: "bg-[#e11d48]",
    accentText: "text-[#e11d48]",
    accentGlow: "shadow-[0_0_28px_rgba(225,29,72,0.5)]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#cbd5e1] border-2",
    textPrimary: "text-[#0f172a]",
    textSecondary: "text-[#475569]",
    tableHeaderBg: "bg-[#e2e8f0]/90",
    tableRowHover: "hover:bg-[#f1f5f9]",
    tableRowActive: "tv-pl-active-row bg-[#e11d48]/14",
    timerBg: "bg-[#e11d48]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#0f172a]",
    tickerText: "text-white",
    glowColor: "rgba(225,29,72,0.16)",
    fontFamily: "font-sans",
    fxClass: "tv-theme-fx--pro-league",
    customCss: `@keyframes plSweep{0%{background-position:-240px 0%,0 0}100%{background-position:125% 0%,0 0}}
@keyframes plFlash{0%,100%{opacity:.4;transform:scale(.98)}50%{opacity:.95;transform:scale(1.03)}}
@keyframes plRow{0%,100%{box-shadow:inset 0 0 18px rgba(225,29,72,.22)}50%{box-shadow:inset 0 0 30px rgba(245,158,11,.28)}}
.tv-theme-fx--pro-league{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--pro-league{display:none!important}
[data-quality="2"] .tv-theme-fx--pro-league{background-image:linear-gradient(90deg,rgba(15,23,42,.04) 1px,transparent 1px),linear-gradient(rgba(15,23,42,.04) 1px,transparent 1px);background-size:48px 48px}
[data-quality="3"] .tv-theme-fx--pro-league,[data-quality="4"] .tv-theme-fx--pro-league,[data-quality="5"] .tv-theme-fx--pro-league, [data-quality="6"] .tv-theme-fx--pro-league {background-image:linear-gradient(115deg,transparent 0%,rgba(225,29,72,.14) 50%,transparent 100%),linear-gradient(90deg,rgba(15,23,42,.03) 1px,transparent 1px);background-size:280px 100%,48px 48px;background-repeat:no-repeat,repeat;animation:plSweep 5.5s linear infinite}
[data-quality="3"] .tv-pl-active-row,[data-quality="4"] .tv-pl-active-row,[data-quality="5"] .tv-pl-active-row, [data-quality="6"] .tv-pl-active-row {animation:plRow 2.8s ease-in-out infinite}
[data-quality="4"] .tv-theme-fx--pro-league::before,[data-quality="5"] .tv-theme-fx--pro-league::before, [data-quality="6"] .tv-theme-fx--pro-league::before {content:"";position:absolute;inset:0;background-image:radial-gradient(ellipse 220px 60px at 14% 96%,rgba(225,29,72,.22) 0%,transparent 70%),radial-gradient(ellipse 220px 60px at 86% 96%,rgba(245,158,11,.22) 0%,transparent 70%);animation:plFlash 3.8s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--pro-league::after, [data-quality="6"] .tv-theme-fx--pro-league::after {content:"";position:absolute;inset:0;background-image:radial-gradient(11px 11px at 20% 24%,#fff 30%,rgba(225,29,72,.35) 65%,transparent),radial-gradient(11px 11px at 80% 24%,#fef08a 30%,rgba(245,158,11,.35) 65%,transparent);animation:plFlash 2.6s ease-in-out infinite}`,
  },
  idle: { bgClass: "bg-slate-100",
    textClass: "text-slate-900 font-sans",
    ballClass: "bg-white border-2 border-slate-300 shadow-md",
    phase2: "ВРЕМЯ ПОКАЗАТЬ КЛАСС ПРОФИ!",
    cta: "Поборись за Кубок Про-Лиги!",
    emoji: "🏆" },
  standby: { color: "#e11d48", rgb: "225,29,72", second: "#f59e0b", gradient: "from-rose-400 via-red-500 to-amber-400" },
  postGame: {
    bg: "bg-slate-100",
    trophy: "🥇",
    title: "ФИНАЛ ПРО-ЛИГИ",
    subtitle: "ОФИЦИАЛЬНЫЙ ПРОТОКОЛ ЧЕМПИОНАТА",
    winnerBadge: "🥇 ЧЕМПИОН ПРО-ЛИГИ",
    titleClass: "text-white",
  },
  banners: {
    border: "#e11d48", glow: "rgba(225,29,72,0.75)", badge: "🏆 PRO TOURNAMENT", anim: "spark",
    emojis: { STRIKE: ["🏆","🎯","🥇","🔥"], _any: ["🏆","🎯"] },
    phrases: { good: ["ЧЕМПИОНСКИЙ БРОСОК ОТ {NAME}!","ИДЕАЛЬНАЯ ТЕХНИКА ПРО-ЛИГИ У {NAME}!"], bad: ["КОНЦЕНТРАЦИЯ, {NAME} — ВПЕРЕДИ РЕШАЮЩИЕ ФРЕЙМЫ!"] },
  },
  mascots: [
    { emoji: "🏆", anim: "pulse", quotes: ["Кубок ждёт победителя!"] },
    { emoji: "🎯", anim: "salute", quotes: ["Точность решает исход матча!"] },
  ],
  ballIndicator: { style: "proleague-broadcast" },
  audio: {
    leadWave: "triangle", subWave: "sine", fx: "crystal_chime",
    reverbMix: 0.22, rhythmStyle: "royal", scale: [262,294,330,392,440,523,587,659],
  },
};
export default pro_league_theme;
