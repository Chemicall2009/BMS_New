/**
 * ═══ ТЕМА BoWSys v5.33+ · «Марио» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const mario_theme: ThemePlugin = {
  id: "mario", name: "Марио", category: "games",
  genre: "Аркада", styleLabel: "ULTRA+", emoji: "🍄",
  previewBg: "linear-gradient(180deg,#2563eb 0%,#60a5fa 68%,#16a34a 68%,#b45309 100%)",
  board: {
    bg: "bg-gradient-to-b from-[#1d4ed8] via-[#3b82f6] to-[#60a5fa]",
    headerBg: "bg-[#b91c1c]/95 text-white border-b-4 border-[#facc15]",
    accent: "bg-[#facc15]",
    accentText: "text-[#facc15]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#1e3a8a] border-2",
    textPrimary: "text-[#0f172a]",
    textSecondary: "text-[#1d4ed8]",
    tableHeaderBg: "bg-[#facc15]/55",
    tableRowHover: "hover:bg-[#3b82f6]/10",
    tableRowActive: "bg-[#facc15]/40 border-l-4 border-[#dc2626]",
    timerBg: "bg-[#16a34a]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#9a3412]",
    tickerText: "text-[#fef08a]",
    glowColor: "rgba(250,204,21,0.28)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--mario",
    customCss: `.tv-theme-mario{background:#1d4ed8}
.tv-theme-mario td[data-active-frame="true"]{background:rgba(250,204,21,.22);box-shadow:inset 0 0 0 2px #dc2626}
.tv-theme-mario [data-pin-state="fallen"]{animation:marioPinCoin .45s ease-out 1}
.tv-theme-fx--mario{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--mario{display:none!important}
[data-quality="2"] .tv-theme-fx--mario{border:4px solid #facc15}
[data-quality="3"] .tv-theme-fx--mario{border:4px solid #facc15;background-image:radial-gradient(ellipse 6px 9px at 18% 26%,#fef08a 40%,#eab308 75%,transparent),radial-gradient(ellipse 6px 9px at 54% 64%,#fef08a 40%,#eab308 75%,transparent),radial-gradient(ellipse 6px 9px at 84% 32%,#fef08a 40%,#eab308 75%,transparent);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--mario,[data-quality="5"] .tv-theme-fx--mario,[data-quality="6"] .tv-theme-fx--mario{border:4px solid #facc15;background-image:radial-gradient(ellipse 6px 9px at 18% 26%,#fef08a 40%,#eab308 75%,transparent),radial-gradient(ellipse 6px 9px at 54% 64%,#fef08a 40%,#eab308 75%,transparent),radial-gradient(ellipse 6px 9px at 84% 32%,#fef08a 40%,#eab308 75%,transparent);background-size:256px 256px;opacity:.52}
[data-quality="4"] .tv-theme-fx--mario::before,[data-quality="5"] .tv-theme-fx--mario::before,[data-quality="6"] .tv-theme-fx--mario::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(ellipse 7px 10px at 18% 60%,#fff 30%,#facc15 70%,transparent),radial-gradient(ellipse 7px 10px at 54% 35%,#fff 30%,#eab308 70%,transparent),radial-gradient(ellipse 7px 10px at 82% 72%,#fff 30%,#facc15 70%,transparent);background-size:256px 256px;opacity:.68;animation:marioCoinRise 4.2s linear infinite}
[data-quality="5"] .tv-theme-fx--mario,[data-quality="6"] .tv-theme-fx--mario{border:4px solid #fde047}
[data-quality="5"] .tv-theme-fx--mario::after,[data-quality="6"] .tv-theme-fx--mario::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 12px at 24% 34%,#fff 25%,#facc15 55%,transparent 75%),radial-gradient(circle 12px at 76% 62%,#fff 25%,#ef4444 55%,transparent 75%);background-size:256px 256px;opacity:.55;animation:marioStarHop 5.5s ease-in-out infinite alternate}
[data-quality="5"].tv-theme-mario::after,[data-quality="6"].tv-theme-mario::after{content:"🍄 SUPER STAR · СОБЕРИ ВСЕ МОНЕТКИ! ⭐";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#b91c1c,#f59e0b,#16a34a);border:2px solid #fff;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:marioBanner 18s ease-in-out infinite}
@keyframes marioCoinRise{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes marioStarHop{0%{transform:translate3d(-24px,18px,0)}100%{transform:translate3d(24px,-18px,0)}}
@keyframes marioBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes marioPinCoin{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-7px,0) rotate(18deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.4}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-b from-[#1d4ed8] via-[#3b82f6] to-[#60a5fa]", textClass: "text-[#facc15] font-black uppercase", ballClass: "bg-[#dc2626] border-4 border-white",
    emoji: "🍄", phase2: "МАММА МИА, ПОГНАЛИ В БОУЛИНГ!", cta: "Собери все золотые монетки!",
  },
  standby: { color: "#facc15", rgb: "250,204,21", second: "#ef4444", gradient: "from-yellow-300 via-amber-400 to-red-500" },
  welcome: {
    title: "ВПЕРЁД! СТАРТ УРОВНЯ!",
    subtitle: "Выбивай бонус-блоки и собирай золотые монетки!",
    badge: "🍄 СУПЕР-БОУЛИНГ",
    borderColor: "#facc15",
    glowColor: "rgba(250,204,21,0.75)",
    emojis: ["🍄","⭐","🪙","🔥"],
  },
  postGame: {
    bg: "bg-gradient-to-b from-[#1d4ed8] to-[#1e3a8a]",
    trophy: "⭐",
    title: "ПОБЕДА! УРОВЕНЬ ПРОЙДЕН!",
    subtitle: "ВСЕ ЗОЛОТЫЕ ЗВЁЗДЫ СОБРАНЫ!",
    winnerBadge: "🍄 SUPER CHAMPION",
    titleClass: "text-[#facc15]",
  },
  banners: {
    border: "#facc15", glow: "rgba(250,204,21,0.85)", badge: "🍄 Марио ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#b91c1c] via-[#d97706] to-[#15803d]",
      border: "border-[#facc15]",
      text: "text-white",
      font: "font-sans font-black tracking-wide",
    },
    emojis: {
      STRIKE: ["🍄","⭐","🪙","🔥","💥"],
      DOUBLE: ["🪙","🪙","⭐"],
      TRIPLE: ["⭐","🍄","🔥","🪙"],
      TURKEY: ["👑","⭐","🍄","🔥","🪙"],
      QUAD: ["⭐","👑","🍄","🪙"],
      FIVE_PLUS: ["🌟","👑","🍄","⭐"],
      PERFECT: ["👑","⭐","🍄","🏆","🪙"],
      SPARE: ["🪙","🍄","✨","👏"],
      SPLIT: ["❓","🍄","🪙"],
      FOUL: ["🐢","⚠️","🍄"],
      GUTTER: ["🕳️","💨","🍄"],
      MISS: ["🐢","💨","🪙"],
      PLAYER_JOINED: ["🍄","⭐","🪙","✨"],
      PLAYER_LEFT: ["👋","🍄","⭐"],
      PLAYER_ELIMINATED: ["🕳️","🐢","🍄"],
      PLAYER_LIFE_LOST: ["💔","🍄","⚠️"],
      _any: ["🪙","🍄","⭐"],
    },
    phrases: {
      good: ["БОНУС-ЖИЗНЬ! {NAME} ВЫБИВАЕТ СУПЕР-УДАР!","{NAME} СОБИРАЕТ ВСЕ ЗОЛОТЫЕ ЗВЁЗДЫ!","МАММА МИА! ВОТ ЭТО БРОСОК ОТ {NAME}!"],
      bad: ["НЕ СДАВАЙСЯ, {NAME} — ПРЫГАЙ ЗА СЛЕДУЮЩИМ ШАРОМ!","БОНУС-БЛОК ЖДЁТ СЛЕДУЮЩЕГО БРОСКА, {NAME}!"],
      welcome: ["ИГРОК ГОТОВ! ПРИВЕТСТВУЕМ {NAME}!","{NAME} ВЫХОДИТ НА УРОВЕНЬ!"],
      farewell: ["СПАСИБО ЗА СУПЕР-ИГРУ, {NAME}!","УРОВЕНЬ ЗАВЕРШЁН ДЛЯ {NAME} · ДО НОВОЙ ИГРЫ!"],
      eliminated: ["ИГРА ОКОНЧЕНА ДЛЯ {NAME} — ОТЛИЧНАЯ ПОПЫТКА!","{NAME} ЗАВЕРШАЕТ ПРОХОЖДЕНИЕ ТУРНИРА!"],
    },
  },
  mascots: [
    { emoji: "🍄", anim: "float", quotes: ["Мамма миа, {NAME}! Пора прыгать за страйком!","Время собрать все золотые монетки, {NAME}!"] },
    { emoji: "⭐", anim: "patrol", quotes: ["Супер-звезда активирована — вперёд, {NAME}!"] },
    { emoji: "🪙", anim: "pulse", quotes: ["+100 монеток за точный бросок, {NAME}!"] },
  ],
  ballIndicator: {
    style: "mario-blocks",
    custom: {
      frameBg: "bg-[#b91c1c]/95",
      frameBorder: "border-[#facc15]",
      closedCls: "bg-[#facc15] border-white text-[#0f172a] scale-105",
      missCls: "bg-slate-800 border-slate-500 text-slate-300",
      aimCls: "bg-[#16a34a] border-[#facc15] text-white animate-pulse",
      readyCls: "bg-[#7f1d1d] border-[#facc15]/50 text-[#fef08a]/70",
      bonusCls: "bg-gradient-to-br from-[#facc15] via-[#ef4444] to-[#16a34a] border-white text-white scale-105",
      closedIcon: "🪙",
      missIcon: "🐢",
      aimIcon: "❓",
      bonusIcon: "⭐",
      label: "🍄 1-UP",
      labelColor: "text-[#facc15]",
      shape: "rounded-xl",
    },
  },
  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#1e3a8a",
    stripeColor: "#dc2626",
    numberColor: "#1e3a8a",
    fallenFill: "#fef08a",
    fallenStroke: "#d97706",
    fallenNumberColor: "#9a3412",
    deckBorder: "rgba(250,204,21,0.7)",
    deckGlow: "linear-gradient(to bottom, rgba(250,204,21,0.35), rgba(22,163,74,0.35))",
    strikeText: "🍄 БОНУС-ЖИЗНЬ! УРОВЕНЬ ПРОЙДЕН!",
    fallEffect: "sparks",
  },
  audio: {
    leadWave: "square", subWave: "triangle", fx: "mario_coin", reverbMix: 0.14, rhythmStyle: "arcade", tempoBpm: 130, scale: Array.of(523,659,784,1047,1319,1568,2093,2637),
  },
};
export default mario_theme;
