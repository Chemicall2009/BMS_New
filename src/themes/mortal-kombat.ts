/**
 * ═══ ТЕМА BoWSys v5.33+ · «Mortal Kombat» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const mortal_kombat_theme: ThemePlugin = {
  id: "mortal-kombat", name: "Mortal Kombat", category: "games",
  genre: "Файтинг", styleLabel: "ULTRA+", emoji: "🐉",
  previewBg: "linear-gradient(135deg,#090505 0%,#991b1b 55%,#f59e0b 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#090404] via-[#260707] to-[#120704]",
    headerBg: "bg-[#140505]/95 text-amber-100 border-b-2 border-red-600",
    accent: "bg-gradient-to-r from-red-600 to-amber-500",
    accentText: "text-amber-400",
    cardBg: "bg-[#1a0707]/90",
    cardBorder: "border-red-600/55 border-2",
    textPrimary: "text-amber-50",
    textSecondary: "text-red-300/85",
    tableHeaderBg: "bg-red-600/20",
    tableRowHover: "hover:bg-amber-500/15",
    tableRowActive: "bg-red-600/25 border-l-4 border-amber-400",
    timerBg: "bg-red-600",
    timerBorder: "border-amber-300",
    timerText: "text-white",
    tickerBg: "bg-[#2b0808]",
    tickerText: "text-amber-300",
    glowColor: "rgba(220,38,38,0.28)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--mortal-kombat",
    customCss: `.tv-theme-mortal-kombat{background:#090404}
.tv-theme-mortal-kombat td[data-active-frame="true"]{background:rgba(220,38,38,.18);box-shadow:inset 0 0 0 1.5px rgba(245,158,11,.7)}
.tv-theme-mortal-kombat [data-pin-state="fallen"]{animation:mkPinBurn .45s ease-out 1}
.tv-theme-fx--mortal-kombat{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--mortal-kombat{display:none!important}
[data-quality="2"] .tv-theme-fx--mortal-kombat{border:3px solid rgba(220,38,38,.55)}
[data-quality="3"] .tv-theme-fx--mortal-kombat{border:3px solid rgba(245,158,11,.65);background-image:radial-gradient(3px 14px at 18% 24%,#f59e0b 55%,#dc2626 75%,transparent),radial-gradient(3px 14px at 54% 68%,#ef4444 55%,#991b1b 75%,transparent),radial-gradient(3px 12px at 84% 32%,#fbbf24 55%,#ea580c 75%,transparent);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--mortal-kombat,[data-quality="5"] .tv-theme-fx--mortal-kombat,[data-quality="6"] .tv-theme-fx--mortal-kombat{border:3px solid rgba(239,68,68,.85);background-image:radial-gradient(3.5px 18px at 14% 20%,#fef08a 28%,#ef4444 70%,transparent 78%),radial-gradient(3.5px 18px at 46% 68%,#fff 28%,#f59e0b 70%,transparent 78%),radial-gradient(3px 16px at 78% 28%,#fde047 32%,#dc2626 72%,transparent 80%),radial-gradient(3px 16px at 88% 78%,#fb923c 35%,#b91c1c 72%,transparent 80%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--mortal-kombat::before,[data-quality="5"] .tv-theme-fx--mortal-kombat::before,[data-quality="6"] .tv-theme-fx--mortal-kombat::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(4px 26px at 10% 18%,#fff 22%,#f59e0b 55%,#dc2626 78%,transparent),radial-gradient(3.5px 22px at 28% 58%,#fef08a 25%,#ef4444 65%,transparent 80%),radial-gradient(4.5px 28px at 46% 28%,#fff 22%,#fbbf24 55%,#b91c1c 78%,transparent),radial-gradient(3.5px 22px at 64% 74%,#fde047 25%,#ea580c 65%,transparent 80%),radial-gradient(4px 26px at 80% 22%,#fff 22%,#f59e0b 55%,#dc2626 78%,transparent),radial-gradient(3.5px 20px at 92% 62%,#fef08a 25%,#ef4444 65%,transparent 80%);background-size:256px 256px;opacity:.65;animation:mkFlame 3.2s linear infinite}
[data-quality="5"] .tv-theme-fx--mortal-kombat,[data-quality="6"] .tv-theme-fx--mortal-kombat{border:4px solid #f59e0b}
[data-quality="5"] .tv-theme-fx--mortal-kombat::after,[data-quality="6"] .tv-theme-fx--mortal-kombat::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(26px 2.5px at 14% 24%,#fff 25%,#f59e0b 65%,transparent 76%),radial-gradient(24px 2.5px at 32% 68%,#fef08a 28%,#ef4444 68%,transparent 78%),radial-gradient(28px 3px at 50% 18%,#fff 25%,#dc2626 65%,transparent 76%),radial-gradient(24px 2.5px at 68% 62%,#fde047 28%,#f97316 68%,transparent 78%),radial-gradient(26px 2.5px at 84% 30%,#fff 25%,#f59e0b 65%,transparent 76%),radial-gradient(22px 2px at 94% 78%,#fef08a 28%,#ef4444 68%,transparent 78%);background-size:256px 256px;opacity:.55;animation:mkClaws 3.6s linear infinite}
[data-quality="4"].tv-theme-mortal-kombat::after,[data-quality="5"].tv-theme-mortal-kombat::after,[data-quality="6"].tv-theme-mortal-kombat::after{content:"🐉 FINISH HIM! · FATALITY! 🔥";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#7f1d1d,#dc2626,#d97706);border:2px solid #fde047;color:#fef3c7;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:mkBanner 18s ease-in-out infinite}
@keyframes mkFlame{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes mkClaws{0%{transform:translate3d(-64px,32px,0)}100%{transform:translate3d(0,-32px,0)}}
@keyframes mkBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes mkPinBurn{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-6px,0) rotate(16deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.38}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#090404] via-[#260707] to-[#120704]", textClass: "text-amber-400", ballClass: "bg-red-600/20 border-2 border-amber-400/60",
    emoji: "🐉", phase2: "TEST YOUR MIGHT!", cta: "Покажи сокрушительный удар!",
  },
  standby: { color: "#dc2626", rgb: "220,38,38", second: "#f59e0b", gradient: "from-red-600 via-orange-600 to-amber-400" },
  welcome: {
    title: "TEST YOUR MIGHT · ROUND 1 — FIGHT!",
    subtitle: "Арена огня открыта · Покажи сокрушительное комбо!",
    badge: "🐉 MORTAL KOMBAT",
    borderColor: "#dc2626",
    glowColor: "rgba(245,158,11,0.75)",
    emojis: ["🐉","🔥","⚔️","💀"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#090404] via-[#260707] to-[#120704]",
    trophy: "🐉",
    title: "FLAWLESS VICTORY!",
    subtitle: "ЧИСТАЯ ПОБЕДА В СМЕРТЕЛЬНОЙ БИТВЕ!",
    winnerBadge: "🐉 ЧЕМПИОН ТУРНИРА",
    titleClass: "text-amber-400",
  },
  banners: {
    border: "#dc2626", glow: "rgba(245,158,11,0.75)", badge: "🐉 Mortal Kombat ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#140505] via-[#7f1d1d] to-[#92400e]",
      border: "border-amber-400",
      text: "text-amber-100",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🐉","🔥","⚔️","💀","💥"],
      DOUBLE: ["🔥","🔥","🐉"],
      TRIPLE: ["🐉","🔥","⚔️","⚡"],
      TURKEY: ["👑","🐉","🔥","💀","⚔️"],
      QUAD: ["🐉","👑","🔥","⚔️"],
      FIVE_PLUS: ["⚡","👑","🐉","🔥"],
      PERFECT: ["👑","🐉","🔥","🏆","💀"],
      SPARE: ["⚔️","🔥","✨","🐉"],
      SPLIT: ["🔀","🔥","🐉"],
      FOUL: ["💀","⚠️","🔥"],
      GUTTER: ["💨","🔥","🐉"],
      MISS: ["🌫️","💨","🐉"],
      PLAYER_JOINED: ["🐉","🔥","⚔️","✨"],
      PLAYER_LEFT: ["👋","🐉","🔥"],
      PLAYER_ELIMINATED: ["💀","🐉","🔥"],
      PLAYER_LIFE_LOST: ["💔","🔥","⚠️"],
      _any: ["🐉","🔥","⚔️"],
    },
    phrases: {
      good: ["FATALITY! ЧИСТЫЙ СТРАЙК ОТ {NAME}!","FLAWLESS VICTORY, {NAME}!","СОКРУШИТЕЛЬНЫЙ УДАР ОТ {NAME}!"],
      bad: ["ROUND 2 — FIGHT, {NAME}!","СОБЕРИСЬ И ДОБЕЙ КЕГЛИ, {NAME}!"],
      welcome: ["НОВЫЙ БОЕЦ ВЫХОДИТ НА АРЕНУ — {NAME}!","CHOOSE YOUR FIGHTER: {NAME}!"],
      farewell: ["ДОСТОЙНАЯ БИТВА, {NAME} · ДО ВСТРЕЧИ НА АРЕНЕ!","ПОЕДИНОК ДЛЯ {NAME} ЗАВЕРШЁН!"],
      eliminated: ["FATALITY! {NAME} ВЫБЫВАЕТ ИЗ ТУРНИРА!","FINISH HIM! {NAME} ПОКИДАЕТ АРЕНУ!"],
    },
  },
  mascots: [
    { emoji: "🐉", anim: "pulse", quotes: ["FATALITY! СТРАЙК ОТ {NAME}!","FLAWLESS VICTORY, {NAME}!"] },
    { emoji: "🔥", anim: "float", quotes: ["Испытай свою силу в этом броске, {NAME}!"] },
    { emoji: "⚔️", anim: "patrol", quotes: ["ROUND 1 — FIGHT, {NAME}!"] },
  ],
  ballIndicator: {
    style: "mk-dragon",
    custom: {
      frameBg: "bg-[#140505]/95",
      frameBorder: "border-red-600",
      closedCls: "bg-gradient-to-br from-red-600 to-amber-500 border-amber-200 text-white scale-105",
      missCls: "bg-stone-950 border-red-950 text-red-400",
      aimCls: "bg-[#450a0a] border-amber-400 text-amber-300 animate-pulse",
      readyCls: "bg-[#090404] border-red-700/50 text-red-200/55",
      bonusCls: "bg-gradient-to-br from-amber-400 via-red-600 to-amber-500 border-white text-slate-950 scale-105",
      closedIcon: "🔥",
      missIcon: "💀",
      aimIcon: "🎯",
      bonusIcon: "🐉",
      label: "🐉 KOMBAT",
      labelColor: "text-amber-400",
      shape: "rounded-xl",
    },
  },
  pinDeck: {
    standFill: "#fef3c7",
    standStroke: "#dc2626",
    stripeColor: "#f59e0b",
    numberColor: "#450a0a",
    fallenFill: "#1c1917",
    fallenStroke: "#dc2626",
    fallenNumberColor: "#fca5a5",
    deckBorder: "rgba(220,38,38,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(220,38,38,0.35), rgba(245,158,11,0.38))",
    strikeText: "🐉 FATALITY! СТРАЙК!",
    fallEffect: "sparks",
  },
  audio: {
    leadWave: "sawtooth", subWave: "sine", fx: "mk_gong", reverbMix: 0.28, rhythmStyle: "action", tempoBpm: 134, scale: Array.of(220,247,262,330,349,440,494,523),
  },
};
export default mortal_kombat_theme;
