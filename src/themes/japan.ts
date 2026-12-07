/**
 * ═══ ТЕМА BoWSys v5.33+ · «Сакура» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const japan_theme: ThemePlugin = {
  id: "japan", name: "Сакура", category: "movies",
  genre: "Япония", styleLabel: "ULTRA+", emoji: "🌸",
  previewBg: "linear-gradient(135deg,#2d1436 0%,#f472b6 55%,#fbcfe8 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#1f0d26] via-[#3b1542] to-[#1a0b24]",
    headerBg: "bg-[#240f2c]/95 text-pink-50 border-b-2 border-pink-400/70",
    accent: "bg-gradient-to-r from-pink-500 to-rose-300",
    accentText: "text-pink-200",
    cardBg: "bg-[#2a1233]/90",
    cardBorder: "border-pink-400/50 border-2",
    textPrimary: "text-pink-50",
    textSecondary: "text-pink-200/85",
    tableHeaderBg: "bg-pink-500/20",
    tableRowHover: "hover:bg-pink-400/15",
    tableRowActive: "bg-pink-500/25 border-l-4 border-pink-300",
    timerBg: "bg-pink-600",
    timerBorder: "border-pink-200",
    timerText: "text-white",
    tickerBg: "bg-[#381340]",
    tickerText: "text-pink-100",
    glowColor: "rgba(244,114,182,0.26)",
    fontFamily: "font-serif font-bold",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--japan",
    customCss: `.tv-theme-japan{background:#1f0d26}
.tv-theme-japan td[data-active-frame="true"]{background:rgba(244,114,182,.16);box-shadow:inset 0 0 0 1.5px rgba(251,207,232,.65)}
.tv-theme-japan [data-pin-state="fallen"]{animation:jpPinPetal .5s ease-out 1}
.tv-theme-fx--japan{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--japan{display:none!important}
[data-quality="2"] .tv-theme-fx--japan{border:3px solid rgba(244,114,182,.55)}
[data-quality="3"] .tv-theme-fx--japan{border:3px solid rgba(251,207,232,.65);background-image:radial-gradient(7px 3.5px at 18% 24%,#fbcfe8 60%,#f472b6 75%,transparent),radial-gradient(6px 3px at 54% 68%,#fff 55%,#f9a8d4 75%,transparent),radial-gradient(7px 3.5px at 84% 32%,#f472b6 65%,transparent);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--japan,[data-quality="5"] .tv-theme-fx--japan,[data-quality="6"] .tv-theme-fx--japan{border:3px solid rgba(244,114,182,.85);background-image:radial-gradient(8px 4px at 14% 20%,#fff 30%,#f9a8d4 72%,transparent),radial-gradient(7px 3.5px at 46% 68%,#fbcfe8 35%,#ec4899 74%,transparent),radial-gradient(8px 4px at 78% 28%,#fff 30%,#f472b6 72%,transparent),radial-gradient(6px 3px at 88% 78%,#fde68a 40%,#f59e0b 76%,transparent);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--japan::before,[data-quality="5"] .tv-theme-fx--japan::before,[data-quality="6"] .tv-theme-fx--japan::before{content:"";position:absolute;inset:-64px -32px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(9px 4.5px at 12% 18%,#fff 28%,#f9a8d4 70%,transparent),radial-gradient(8px 4px at 28% 56%,#fbcfe8 32%,#ec4899 72%,transparent),radial-gradient(10px 5px at 46% 28%,#fff 28%,#f472b6 70%,transparent),radial-gradient(8px 4px at 64% 74%,#fce7f3 32%,#db2777 72%,transparent),radial-gradient(9px 4.5px at 80% 22%,#fff 28%,#f9a8d4 70%,transparent),radial-gradient(7px 3.5px at 92% 62%,#fbcfe8 32%,#f472b6 72%,transparent);background-size:256px 256px;opacity:.65;animation:jpSakura 5.2s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--japan,[data-quality="6"] .tv-theme-fx--japan{border:4px solid #fbcfe8}
[data-quality="5"] .tv-theme-fx--japan::after,[data-quality="6"] .tv-theme-fx--japan::after{content:"";position:absolute;inset:-48px -32px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(7px 9px at 16% 24%,#fff 25%,#fde047 62%,transparent 72%),radial-gradient(4.5px 9px at 34% 68%,#fff 28%,#f472b6 68%,transparent 76%),radial-gradient(7px 9px at 52% 18%,#fef08a 30%,#f59e0b 65%,transparent 74%),radial-gradient(4.5px 9px at 70% 62%,#fff 28%,#ec4899 68%,transparent 76%),radial-gradient(7px 9px at 86% 30%,#fff 25%,#fde047 62%,transparent 72%),radial-gradient(4.5px 8px at 94% 78%,#fbcfe8 30%,#f472b6 68%,transparent 76%);background-size:256px 256px;opacity:.55;animation:jpLantern 6.4s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-japan::after,[data-quality="5"].tv-theme-japan::after,[data-quality="6"].tv-theme-japan::after{content:"🌸 ГАРМОНИЯ И ТОЧНОСТЬ · БАНЗАЙ! 🏮";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#831843,#db2777,#f472b6);border:2px solid #fbcfe8;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:jpBanner 18s ease-in-out infinite}
@keyframes jpSakura{0%{transform:translate3d(-26px,-64px,0)}50%{transform:translate3d(26px,-32px,0)}100%{transform:translate3d(-26px,0,0)}}
@keyframes jpLantern{0%{transform:translate3d(22px,24px,0)}100%{transform:translate3d(-22px,-24px,0)}}
@keyframes jpBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes jpPinPetal{0%{transform:translate3d(0,0,0) scale(1);opacity:1}50%{transform:translate3d(-5px,-4px,0) rotate(-14deg) scale(.84);opacity:.7}100%{transform:translate3d(0,0,0) rotate(-10deg) scale(.75);opacity:.38}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#1f0d26] via-[#3b1542] to-[#1a0b24]", textClass: "text-pink-200", ballClass: "bg-pink-400/20 border-2 border-pink-300/60",
    emoji: "🌸", phase2: "САД САКУРЫ · ПУТЬ ТОЧНОСТИ!", cta: "Сделай свой идеальный бросок дзен!",
  },
  standby: { color: "#f472b6", rgb: "244,114,182", second: "#fbcfe8", gradient: "from-pink-300 via-rose-400 to-fuchsia-600" },
  welcome: {
    title: "ДОБРО ПОЖАЛОВАТЬ В САД САКУРЫ!",
    subtitle: "Гармония духа и точности · Пусть каждый бросок станет искусством!",
    badge: "🌸 ЯПОНИЯ · САКУРА",
    borderColor: "#f472b6",
    glowColor: "rgba(244,114,182,0.75)",
    emojis: ["🌸","🏮","⛩️","🎴"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#1f0d26] via-[#3b1542] to-[#1a0b24]",
    trophy: "🏮",
    title: "БАНЗАЙ! ВЕЛИКАЯ ПОБЕДА!",
    subtitle: "ГАРМОНИЯ ДУХА И ТОЧНОСТИ БРОСКА!",
    winnerBadge: "🌸 МАСТЕР САКУРЫ",
    titleClass: "text-pink-200",
  },
  banners: {
    border: "#f472b6", glow: "rgba(244,114,182,0.75)", badge: "🌸 Сакура ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#240f2c] via-[#831843] to-[#3b1542]",
      border: "border-pink-200",
      text: "text-pink-50",
      font: "font-serif font-black tracking-wide",
    },
    emojis: {
      STRIKE: ["🌸","🏮","✨","🏆","💥"],
      DOUBLE: ["🌸","🏮","✨"],
      TRIPLE: ["⛩️","🌸","🏮","🔥"],
      TURKEY: ["👑","🌸","🏮","🏆","⛩️"],
      QUAD: ["🎴","👑","🌸","🏮"],
      FIVE_PLUS: ["🌟","👑","🌸","⛩️"],
      PERFECT: ["👑","⛩️","🌸","🏆","💎"],
      SPARE: ["🌸","🏮","✨","🎴"],
      SPLIT: ["🎋","🌸","✨"],
      FOUL: ["⚠️","🚫","🏮"],
      GUTTER: ["🍃","💨","🌸"],
      MISS: ["🌬️","💨","🌸"],
      PLAYER_JOINED: ["🌸","🏮","⛩️","✨"],
      PLAYER_LEFT: ["👋","🌸","💫"],
      PLAYER_ELIMINATED: ["🌑","🍂","🌸"],
      PLAYER_LIFE_LOST: ["💔","🏮","⚠️"],
      _any: ["🌸","🏮","✨"],
    },
    phrases: {
      good: ["БАНЗАЙ! ИДЕАЛЬНЫЙ СТРАЙК ОТ {NAME}!","ГАРМОНИЯ И ТОЧНОСТЬ, {NAME}!","ЛЕПЕСТКИ САКУРЫ В ЧЕСТЬ {NAME}!","ПУТЬ МАСТЕРА — ВЕЛИКОЛЕПНЫЙ УДАР {NAME}!"],
      bad: ["СПОКОЙСТВИЕ ДЗЕН, {NAME}!","СЛЕДУЮЩИЙ БРОСОК ПРИНЕСЁТ УДАЧУ, {NAME}!","ВЕТЕР С ФУДЗИ УНЁС ШАР {NAME} — ДЕРЖИ РАВНОВЕСИЕ!"],
      welcome: ["ДОБРО ПОЖАЛОВАТЬ В ХРАМ ТОЧНОСТИ, {NAME}!","САКУРА РАСЦВЕТАЕТ В ЧЕСТЬ НОВОГО ИГРОКА: {NAME}!"],
      farewell: ["ПОЧЁТ И УВАЖЕНИЕ, {NAME} — ДО НОВОЙ ВСТРЕЧИ!","ПУТЬ ВОИНА {NAME} НА СЕГОДНЯ ЗАВЕРШЁН!"],
      eliminated: ["ИСПЫТАНИЕ ДЛЯ {NAME} ЗАВЕРШЕНО — ДОСТОЙНАЯ БОРЬБА!","{NAME} ПОКИДАЕТ ТУРНИР ПОД ЛЕПЕСТКАМИ САКУРЫ!"],
    },
  },
  mascots: [
    { emoji: "🌸", anim: "float", quotes: ["Лепестки сакуры шепчут: Страйк, {NAME}!","Гармония и точность, {NAME}!"] },
    { emoji: "🏮", anim: "patrol", quotes: ["Свет фонарей указывает путь шару {NAME}!"] },
    { emoji: "⛩️", anim: "pulse", quotes: ["Духи Фудзи благословляют твой бросок, {NAME}!"] },
  ],
  ballIndicator: {
    style: "japan-lanterns",
    custom: {
      frameBg: "bg-[#240f2c]/95",
      frameBorder: "border-pink-400",
      closedCls: "bg-gradient-to-br from-pink-500 to-rose-300 border-white text-slate-950 scale-105",
      missCls: "bg-slate-950 border-rose-900 text-rose-400",
      aimCls: "bg-[#4a154b] border-pink-200 text-pink-100 animate-pulse",
      readyCls: "bg-[#1a0b24] border-pink-500/40 text-pink-200/55",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-pink-400 to-rose-300 border-white text-slate-950 scale-105",
      closedIcon: "🌸",
      missIcon: "🍃",
      aimIcon: "🏮",
      bonusIcon: "⛩️",
      label: "🌸 ДЗЕН",
      labelColor: "text-pink-200",
      shape: "rounded-full",
    },
  },
  pinDeck: {
    standFill: "#fdf2f8",
    standStroke: "#f472b6",
    stripeColor: "#db2777",
    numberColor: "#240f2c",
    fallenFill: "#2d1436",
    fallenStroke: "#f472b6",
    fallenNumberColor: "#fbcfe8",
    deckBorder: "rgba(251,207,232,0.55)",
    deckGlow: "linear-gradient(to bottom, rgba(244,114,182,0.28), rgba(251,207,232,0.38))",
    strikeText: "🌸 БАНЗАЙ! СТРАЙК!",
    fallEffect: "sparks",
  },
  audio: {
    leadWave: "sine", subWave: "sine", fx: "crystal_chime", reverbMix: 0.24, rhythmStyle: "oriental", tempoBpm: 102, scale: Array.of(293.66,329.63,392.0,440.0,523.25,587.33,659.25,880.0),
  },
};
export default japan_theme;
