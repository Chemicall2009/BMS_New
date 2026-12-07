import type { ThemePlugin } from "./types";

const jdm_theme: ThemePlugin = {
  id: "jdm", name: "JDM Дрифт", category: "games",
  genre: "Автоспорт", styleLabel: "ULTRA+",
  emoji: "🏎️",
  previewBg: "linear-gradient(135deg,#090d16 0%,#991b1b 55%,#38bdf8 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#090d16] via-[#171923] to-[#240b36]",
    headerBg: "bg-[#090d16]/95 text-slate-100 border-b-2 border-[#ef4444]",
    accent: "bg-gradient-to-r from-[#ef4444] to-[#f97316]",
    accentText: "text-[#f87171]",
    cardBg: "bg-[#111827]/85",
    cardBorder: "border-[#ef4444]/45 border-2",
    textPrimary: "text-slate-100",
    textSecondary: "text-slate-300",
    tableHeaderBg: "bg-[#ef4444]/20",
    tableRowHover: "hover:bg-[#a855f7]/12",
    tableRowActive: "bg-[#ef4444]/25 border-l-4 border-[#38bdf8]",
    timerBg: "bg-[#ef4444]",
    timerBorder: "border-white/30",
    timerText: "text-white",
    tickerBg: "bg-[#090d16]",
    tickerText: "text-[#f87171]",
    glowColor: "rgba(239,68,68,0.25)",
    fontFamily: "font-mono",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--jdm",
    customCss: `.tv-theme-fx--jdm{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--jdm{display:none!important}
[data-quality="2"] .tv-theme-fx--jdm{border:3px solid #991b1b8c}
[data-quality="3"] .tv-theme-fx--jdm{border:3px solid #ef4444a6;background-image:repeating-linear-gradient(90deg,rgba(239,68,68,.18) 0px,rgba(239,68,68,.18) 32px,transparent 32px,transparent 72px),radial-gradient(20px 2px at 22% 34%,#ef4444 62%,transparent 78%),radial-gradient(18px 2px at 68% 68%,#38bdf8 62%,transparent 78%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--jdm,[data-quality="5"] .tv-theme-fx--jdm,[data-quality="6"] .tv-theme-fx--jdm{border:3px solid #ef4444d9;background-image:repeating-linear-gradient(90deg,rgba(239,68,68,.22) 0px,rgba(239,68,68,.22) 32px,transparent 32px,transparent 72px),radial-gradient(24px 2.5px at 20% 32%,#fff 30%,#ef4444 68%,transparent 80%),radial-gradient(22px 2.5px at 66% 66%,#fff 30%,#38bdf8 68%,transparent 80%);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--jdm::before,[data-quality="5"] .tv-theme-fx--jdm::before,[data-quality="6"] .tv-theme-fx--jdm::before{content:"";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(38px 2.5px at 10% 16%,#fff 22%,#ef4444 62%,transparent 76%),radial-gradient(32px 2px at 28% 40%,#fef9c3 26%,#f97316 64%,transparent 78%),radial-gradient(42px 3px at 46% 64%,#fff 22%,#38bdf8 62%,transparent 76%),radial-gradient(30px 2px at 64% 26%,#fef9c3 26%,#a855f7 64%,transparent 78%),radial-gradient(36px 2.5px at 82% 80%,#fff 22%,#ef4444 62%,transparent 76%),radial-gradient(26px 2px at 94% 50%,#e0f2fe 26%,#38bdf8 64%,transparent 78%);background-size:256px 256px;opacity:.62;animation:jdA 3.6s linear infinite}
[data-quality="5"] .tv-theme-fx--jdm,[data-quality="6"] .tv-theme-fx--jdm{border:4px solid #ef4444}
[data-quality="5"] .tv-theme-fx--jdm::after,[data-quality="6"] .tv-theme-fx--jdm::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(16px 12px at 16% 78%,rgba(148,163,184,.42) 42%,transparent 74%),radial-gradient(20px 14px at 38% 86%,rgba(203,213,225,.36) 42%,transparent 74%),radial-gradient(14px 11px at 60% 76%,rgba(148,163,184,.40) 42%,transparent 74%),radial-gradient(18px 13px at 82% 88%,rgba(203,213,225,.34) 42%,transparent 74%);background-size:256px 256px;opacity:.52;animation:jdB 5.4s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-jdm::after,[data-quality="5"].tv-theme-jdm::after,[data-quality="6"].tv-theme-jdm::after{content:"🏎️ NITRO BOOST · ТОКИЙСКИЙ ДРИФТ! 💨";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:6px;background:linear-gradient(90deg,#090d16,#991b1b,#0369a1);border:2px solid #ef4444;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:jdBanner 18s ease-in-out infinite}
@keyframes jdA{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}
@keyframes jdB{0%{transform:translate3d(-24px,6px,0)}100%{transform:translate3d(24px,-6px,0)}}
@keyframes jdBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#090d16] via-[#171923] to-[#240b36]", textClass: "text-[#f87171]",
    ballClass: "bg-white/15 border-2 border-current",
    emoji: "🏎️", phase2: "НОЧНОЙ ДРИФТ ТОКИО — ГАЗ В ПОЛ!", cta: "Врубай закись азота на дорожке!",
  },
  standby: { color: "#ef4444", rgb: "239,68,68", second: "#38bdf8", gradient: "from-red-400 via-orange-500 to-sky-400" },
  welcome: {
    title: "НОЧНОЙ ТОКИО: СТАРТ ЗАЕЗДА!",
    subtitle: "Прогревай резину и сноси все 10 кеглей на полной скорости!",
    badge: "🏎️ JDM ДРИФТ · NITRO",
    borderColor: "#ef4444",
    glowColor: "rgba(239,68,68,0.8)",
    emojis: ["🏎️", "💨", "🔥", "🇯🇵"],
  },
  postGame: { bg: "bg-gradient-to-br from-[#090d16] via-[#171923] to-[#240b36]", trophy: "🏎️", title: "ФИНИШ! РЕКОРД ТРАССЫ!", subtitle: "БЕЗУПРЕЧНЫЙ ДРИФТ И МАКСИМАЛЬНЫЙ БУСТ!", winnerBadge: "🏎️ DRIFT KING", titleClass: "text-[#f87171]" },
  banners: {
    border: "#ef4444", glow: "rgba(239,68,68,0.8)", badge: "🏎️ JDM Дрифт", anim: "spark",
    emojis: { STRIKE: ["🏎️","💨","🔥","🇯🇵"], SPARE: ["🏎️","⚡","✨"], TURKEY: ["👑","🏎️","🔥","🏆"], PERFECT: ["👑","💎","🏎️","🌟"], FOUL: ["⚠️","🚫"], _any: ["🏎️","💨"] },
    phrases: { good: ["НИТРО-СТРАЙК! {NAME} В ИДЕАЛЬНОМ ДРИФТЕ!","КРАСНАЯ ОТСЕЧКА! СКОРОСТЬ {NAME}!","ТОКИО ПОКОРЁН, {NAME}!"], bad: ["СБРОСЬ ГАЗ И НА ПОВТОРНЫЙ ВИРАЖ, {NAME}!","ЗАНОС! ВЫРУЛИВАЙ, {NAME}!"] },
  },
  mascots: [
    { emoji: "🏎️", anim: "patrol", quotes: ["НИТРО-СТРАЙК! {NAME} В ДРИФТЕ!"] },
    { emoji: "💨", anim: "float", quotes: ["ДЫМ ПОКРЫШЕК ДЛЯ {NAME}!"] },
  ],
  ballIndicator: {
    style: "jdm-tachometer",
    custom: {
      frameBg: "bg-[#090d16]/95",
      frameBorder: "border-[#ef4444]",
      closedCls: "bg-gradient-to-tr from-[#ef4444] to-[#f97316] border-[#fde047] text-white scale-105",
      missCls: "bg-[#111827] border-slate-600 text-slate-400",
      aimCls: "bg-[#38bdf8]/25 border-[#38bdf8] text-[#e0f2fe] animate-pulse",
      readyCls: "bg-[#060910] border-[#ef4444]/35 text-[#f87171]/45",
      closedIcon: "🔥",
      missIcon: "💨",
      aimIcon: "🏎️",
      label: "🏎️ RPM",
      labelColor: "text-[#f87171]",
      shape: "rounded-full",
    },
  },
  pinDeck: {
    standFill: "#f8fafc",
    standStroke: "#ef4444",
    stripeColor: "#38bdf8",
    numberColor: "#090d16",
    fallenFill: "#111827",
    fallenStroke: "#991b1b",
    fallenNumberColor: "#f87171",
    deckBorder: "border-[#ef4444]/65",
    deckGlow: "rgba(239,68,68,0.45)",
    strikeText: "🏎️ NITRO STRIKE!",
    fallEffect: "sparks",
  },
  audio: {
    leadWave: "sawtooth", subWave: "sawtooth", fx: "jdm_turbo", reverbMix: 0.24, rhythmStyle: "racing", tempoBpm: 140, scale: Array.of(246.94,293.66,329.63,369.99,440.0,493.88,587.33,739.99),
  },
};
export default jdm_theme;
