/**
 * ═══ ТЕМА BoWSys v5.33+ · «Матрица» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const matrix_green_theme: ThemePlugin = {
  id: "matrix-green", name: "Матрица", category: "movies",
  genre: "Кибер-код", styleLabel: "ULTRA+", emoji: "💊",
  previewBg: "linear-gradient(135deg,#010a04 0%,#052e16 55%,#10b981 100%)",
  board: {
    bg: "bg-gradient-to-b from-[#010804] via-[#03170b] to-[#010a04]",
    headerBg: "bg-[#021208]/95 text-emerald-50 border-b-2 border-emerald-500/55",
    accent: "bg-gradient-to-r from-emerald-600 to-green-400",
    accentText: "text-emerald-300",
    cardBg: "bg-[#03170b]/90",
    cardBorder: "border-emerald-500/45 border-2",
    textPrimary: "text-emerald-50",
    textSecondary: "text-emerald-400/85",
    tableHeaderBg: "bg-[#042411]",
    tableRowHover: "hover:bg-emerald-500/12",
    tableRowActive: "bg-emerald-950/90 border-l-4 border-emerald-400",
    timerBg: "bg-emerald-600",
    timerBorder: "border-emerald-300",
    timerText: "text-white",
    tickerBg: "bg-[#042411]",
    tickerText: "text-emerald-200",
    glowColor: "rgba(16,185,129,0.24)",
    fontFamily: "font-mono font-bold",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--matrix-green",
    customCss: `.tv-theme-matrix-green{background:#010804}
.tv-theme-matrix-green td[data-active-frame="true"]{background:rgba(16,185,129,.16);box-shadow:inset 0 0 0 1.5px rgba(52,211,153,.7)}
.tv-theme-matrix-green [data-pin-state="fallen"]{animation:mxPinDecode .45s steps(2,end) 1}
.tv-theme-fx--matrix-green{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--matrix-green{display:none!important}
[data-quality="2"] .tv-theme-fx--matrix-green{border:3px solid rgba(16,185,129,.5)}
[data-quality="3"] .tv-theme-fx--matrix-green{border:3px solid rgba(52,211,153,.65);background-image:radial-gradient(2px 10px at 16% 24%,#34d399 65%,transparent 78%),radial-gradient(2px 12px at 52% 68%,#10b981 65%,transparent 78%),radial-gradient(2px 10px at 84% 32%,#6ee7b7 65%,transparent 78%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--matrix-green,[data-quality="5"] .tv-theme-fx--matrix-green,[data-quality="6"] .tv-theme-fx--matrix-green{border:3px solid rgba(52,211,153,.85);background-image:radial-gradient(2.5px 14px at 12% 20%,#ecfdf5 30%,#34d399 72%,transparent 80%),radial-gradient(2.5px 16px at 44% 68%,#a7f3d0 30%,#10b981 72%,transparent 80%),radial-gradient(2.5px 14px at 78% 28%,#ecfdf5 30%,#34d399 72%,transparent 80%),radial-gradient(2px 12px at 88% 78%,#6ee7b7 35%,#059669 75%,transparent 82%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--matrix-green::before,[data-quality="5"] .tv-theme-fx--matrix-green::before,[data-quality="6"] .tv-theme-fx--matrix-green::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(2.5px 24px at 8% 16%,#fff 22%,#34d399 65%,transparent 78%),radial-gradient(3px 26px at 22% 54%,#d1fae5 25%,#10b981 68%,transparent 80%),radial-gradient(2.5px 22px at 38% 28%,#fff 22%,#34d399 65%,transparent 78%),radial-gradient(3px 28px at 54% 72%,#a7f3d0 25%,#059669 68%,transparent 80%),radial-gradient(2.5px 24px at 70% 20%,#fff 22%,#34d399 65%,transparent 78%),radial-gradient(3px 26px at 84% 60%,#d1fae5 25%,#10b981 68%,transparent 80%),radial-gradient(2px 20px at 94% 38%,#fff 25%,#6ee7b7 68%,transparent 80%);background-size:256px 256px;opacity:.68;animation:mxRain 2.8s linear infinite}
[data-quality="5"] .tv-theme-fx--matrix-green,[data-quality="6"] .tv-theme-fx--matrix-green{border:4px solid #34d399}
[data-quality="5"] .tv-theme-fx--matrix-green::after,[data-quality="6"] .tv-theme-fx--matrix-green::after{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 20px at 15% 30%,#fff 25%,#6ee7b7 65%,transparent 78%),radial-gradient(3.5px 24px at 33% 70%,#fff 25%,#34d399 65%,transparent 78%),radial-gradient(3px 22px at 50% 18%,#fff 25%,#10b981 65%,transparent 78%),radial-gradient(3.5px 24px at 68% 64%,#fff 25%,#6ee7b7 65%,transparent 78%),radial-gradient(3px 20px at 86% 34%,#fff 25%,#34d399 65%,transparent 78%);background-size:256px 256px;opacity:.55;animation:mxFast 2.1s linear infinite}
[data-quality="4"].tv-theme-matrix-green::after,[data-quality="5"].tv-theme-matrix-green::after,[data-quality="6"].tv-theme-matrix-green::after{content:"💊 СИСТЕМА ВЗЛОМАНА · ТЫ ИЗБРАННЫЙ! 🟢";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#022c22,#059669,#10b981);border:2px solid #6ee7b7;color:#ecfdf5;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:mxBanner 18s ease-in-out infinite}
@keyframes mxRain{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes mxFast{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes mxBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes mxPinDecode{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(-4px,2px,0) skewX(-16deg) scale(.86);opacity:.8}100%{transform:translate3d(0,0,0) skewX(-10deg) scale(.75);opacity:.38}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-b from-[#010804] via-[#03170b] to-[#010a04]", textClass: "text-emerald-300 font-mono", ballClass: "bg-emerald-500/20 border-2 border-emerald-400/60",
    emoji: "💊", phase2: "СЛЕДУЙ ЗА БЕЛЫМ ШАРОМ…", cta: "Ты Избранный — выбей страйк!",
  },
  standby: { color: "#34d399", rgb: "52,211,153", second: "#10b981", gradient: "from-emerald-300 via-green-400 to-emerald-600" },
  welcome: {
    title: "ПРОСНИСЬ · ДОБРО ПОЖАЛОВАТЬ В МАТРИЦУ!",
    subtitle: "Ложки нет, есть только шар · Следуй за белым кроликом!",
    badge: "💊 МАТРИЦА · КОД 01",
    borderColor: "#34d399",
    glowColor: "rgba(16,185,129,0.75)",
    emojis: ["💊","🕶️","🟢","⚡"],
  },
  postGame: {
    bg: "bg-gradient-to-b from-[#010804] via-[#03170b] to-[#010a04]",
    trophy: "💊",
    title: "СИМУЛЯЦИЯ ПРОЙДЕНА!",
    subtitle: "КОД ПОБЕДЫ РАСШИФРОВАН!",
    winnerBadge: "🕶️ ИЗБРАННЫЙ",
    titleClass: "text-emerald-300 font-mono",
  },
  banners: {
    border: "#34d399", glow: "rgba(16,185,129,0.75)", badge: "💊 Матрица ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#010804] via-[#064e3b] to-[#022c22]",
      border: "border-emerald-300",
      text: "text-emerald-100",
      font: "font-mono font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["💊","🕶️","🟢","⚡","💥"],
      DOUBLE: ["🟢","🟢","⚡"],
      TRIPLE: ["🕶️","💊","🟢","🔥"],
      TURKEY: ["👑","🕶️","💊","🟢","⚡"],
      QUAD: ["🟢","👑","🕶️","💊"],
      FIVE_PLUS: ["🚀","🟢","🕶️","👑"],
      PERFECT: ["👑","🕶️","💊","🏆","🟢"],
      SPARE: ["🟢","✨","💊","⚡"],
      SPLIT: ["🔀","🟢","🕶️"],
      FOUL: ["⚠️","🚫","🔴"],
      GUTTER: ["💨","🟢","💊"],
      MISS: ["📟","💨","🟢"],
      PLAYER_JOINED: ["🕶️","💊","🟢","✨"],
      PLAYER_LEFT: ["👋","🟢","💫"],
      PLAYER_ELIMINATED: ["💀","🔴","🕶️"],
      PLAYER_LIFE_LOST: ["💔","⚠️","🟢"],
      _any: ["💊","🟢","🕶️"],
    },
    phrases: {
      good: ["СИСТЕМА ВЗЛОМАНА, {NAME}!","ТЫ ИЗБРАННЫЙ, {NAME}!","ИДЕАЛЬНЫЙ КОД СТРАЙКА, {NAME}!","{NAME} ОСТАНОВИЛ ПУЛИ И ВЫБИЛ ВСЕ 10!"],
      bad: ["ЛОЖКИ НЕТ, {NAME} — ПОВТОРИ!","ПЕРЕЗАГРУЗКА МАТРИЦЫ ДЛЯ {NAME}!","СБОЙ КОДА, {NAME} — СЛЕДУЮЩИЙ БРОСОК ТОЧНЫЙ!"],
      welcome: ["НОВЫЙ ОПЕРАТОР В СЕТИ — ПРИВЕТСТВУЕМ {NAME}!","{NAME} ПОДКЛЮЧИЛСЯ К МАТРИЦЕ!"],
      farewell: ["ВЫХОД ИЗ МАТРИЦЫ ВЫПОЛНЕН · ДО ВСТРЕЧИ, {NAME}!","СЕАНС {NAME} ЗАВЕРШЁН — ОТЛИЧНЫЙ КОД!"],
      eliminated: ["АГЕНТЫ ПЕРЕХВАТИЛИ {NAME} — ВЫБЫВАЕТ ИЗ СИМУЛЯЦИИ!","СИМУЛЯЦИЯ ДЛЯ {NAME} ОКОНЧЕНА!"],
    },
  },
  mascots: [
    { emoji: "💊", anim: "float", quotes: ["Синяя или красная пилюля, {NAME}? Выбирай страйк!","Проснись, {NAME}… кегли ждут тебя!"] },
    { emoji: "🕶️", anim: "patrol", quotes: ["Ты Избранный для этого страйка, {NAME}!"] },
    { emoji: "🟢", anim: "pulse", quotes: ["Код траектории расшифрован на 100%, {NAME}!"] },
  ],
  ballIndicator: {
    style: "matrix-code",
    custom: {
      frameBg: "bg-[#021208]/95",
      frameBorder: "border-emerald-400",
      closedCls: "bg-emerald-500/30 border-emerald-300 text-emerald-100 scale-105",
      missCls: "bg-slate-950 border-red-700 text-red-400",
      aimCls: "bg-emerald-950 border-emerald-300 text-emerald-200 animate-pulse",
      readyCls: "bg-[#010804] border-emerald-500/40 text-emerald-300/50",
      bonusCls: "bg-gradient-to-br from-emerald-400 to-lime-300 border-white text-slate-950 scale-105",
      closedIcon: "🟢",
      missIcon: "🔴",
      aimIcon: "🎯",
      bonusIcon: "🕶️",
      label: "💊 CODE",
      labelColor: "text-emerald-300",
      shape: "rounded-none",
    },
  },
  pinDeck: {
    standFill: "#ecfdf5",
    standStroke: "#34d399",
    stripeColor: "#059669",
    numberColor: "#022c22",
    fallenFill: "#022c22",
    fallenStroke: "#10b981",
    fallenNumberColor: "#6ee7b7",
    deckBorder: "rgba(52,211,153,0.6)",
    deckGlow: "linear-gradient(to bottom, rgba(16,185,129,0.28), rgba(52,211,153,0.38))",
    strikeText: "💊 СИСТЕМА ВЗЛОМАНА!",
    fallEffect: "glitch",
  },
  audio: {
    leadWave: "sawtooth", subWave: "sine", fx: "matrix_blip", reverbMix: 0.25, rhythmStyle: "synth", tempoBpm: 126, scale: Array.of(220,261.63,293.66,329.63,392.0,440.0,523.25,659.25),
  },
};
export default matrix_green_theme;
