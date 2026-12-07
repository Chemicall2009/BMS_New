/**
 * ═══ ТЕМА BoWSys v5.33+ · «Зохан» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const zohan_theme: ThemePlugin = {
  id: "zohan", name: "Зохан", category: "movies",
  genre: "Диско", styleLabel: "ULTRA+", emoji: "✂️",
  previewBg: "linear-gradient(135deg,#0284c7 0%,#ec4899 55%,#facc15 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#0284c7] via-[#0e7490] to-[#831843]",
    headerBg: "bg-[#082f49]/95 text-white border-b-2 border-[#fde047]",
    accent: "bg-gradient-to-r from-[#ec4899] to-[#facc15]",
    accentText: "text-[#fde047]",
    cardBg: "bg-[#0c4a6e]/90",
    cardBorder: "border-[#f472b6]/55 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#bae6fd]",
    tableHeaderBg: "bg-[#ec4899]/25",
    tableRowHover: "hover:bg-[#fde047]/15",
    tableRowActive: "bg-[#ec4899]/30 border-l-4 border-[#fde047]",
    timerBg: "bg-[#ec4899]",
    timerBorder: "border-[#fde047]",
    timerText: "text-white",
    tickerBg: "bg-[#831843]",
    tickerText: "text-[#fde047]",
    glowColor: "rgba(236,72,153,0.28)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--zohan",
    customCss: `.tv-theme-zohan{background:#0284c7}
.tv-theme-zohan td[data-active-frame="true"]{background:rgba(253,224,71,.18);box-shadow:inset 0 0 0 1.5px #fde047}
.tv-theme-zohan [data-pin-state="fallen"]{animation:zohanPinDisco .46s ease-out 1}
.tv-theme-fx--zohan{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--zohan{display:none!important}
[data-quality="2"] .tv-theme-fx--zohan{border:3px solid rgba(253,224,71,.5)}
[data-quality="3"] .tv-theme-fx--zohan{border:3px solid rgba(244,114,182,.65);background-image:radial-gradient(3.5px 3.5px at 14% 25%,#38bdf8 75%,transparent),radial-gradient(3.5px 3.5px at 48% 64%,#f472b6 75%,transparent),radial-gradient(3.5px 3.5px at 82% 38%,#fde047 75%,transparent);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--zohan,[data-quality="5"] .tv-theme-fx--zohan,[data-quality="6"] .tv-theme-fx--zohan{border:3px solid rgba(253,224,71,.85);background-image:radial-gradient(4px 4px at 12% 20%,#fff 35%,#38bdf8 75%,transparent),radial-gradient(4.5px 4.5px at 42% 68%,#fef08a 35%,#ec4899 75%,transparent),radial-gradient(4px 4px at 76% 30%,#fff 35%,#facc15 75%,transparent),radial-gradient(3.5px 3.5px at 90% 80%,#bae6fd 65%,transparent);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--zohan::before,[data-quality="5"] .tv-theme-fx--zohan::before,[data-quality="6"] .tv-theme-fx--zohan::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 16px at 10% 18%,#fff 35%,#facc15 75%,transparent),radial-gradient(4px 4px at 24% 55%,#fff 35%,#ec4899 75%,transparent),radial-gradient(3px 18px at 38% 30%,#e0f2fe 35%,#38bdf8 75%,transparent),radial-gradient(4.5px 4.5px at 54% 78%,#fef08a 35%,#f472b6 75%,transparent),radial-gradient(3px 16px at 68% 22%,#fff 35%,#fde047 75%,transparent),radial-gradient(4px 4px at 84% 62%,#fff 35%,#06b6d4 75%,transparent);background-size:256px 256px;opacity:.68;animation:zohanBubbleRise 3.6s linear infinite}
[data-quality="5"] .tv-theme-fx--zohan,[data-quality="6"] .tv-theme-fx--zohan{border:4px solid #fde047}
[data-quality="5"] .tv-theme-fx--zohan::after,[data-quality="6"] .tv-theme-fx--zohan::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(4.5px 4.5px at 14% 28%,#fff 30%,#facc15 72%,transparent),radial-gradient(4px 4px at 30% 70%,#fff 30%,#ec4899 72%,transparent),radial-gradient(5px 5px at 48% 18%,#fff 30%,#38bdf8 72%,transparent),radial-gradient(4px 4px at 66% 64%,#fef08a 35%,#f472b6 75%,transparent),radial-gradient(4.5px 4.5px at 82% 36%,#fff 30%,#fde047 72%,transparent),radial-gradient(4px 4px at 94% 82%,#fff 35%,#ec4899 75%,transparent);background-size:256px 256px;opacity:.55;animation:zohanDiscoSwarm 5.2s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-zohan::after,[data-quality="5"].tv-theme-zohan::after,[data-quality="6"].tv-theme-zohan::after{content:"🪩 ДИСКО-ДИСКО! GOOD GOOD! ✂️";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#ec4899,#f59e0b,#06b6d4);border:2px solid #fde047;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:zohanBanner 18s ease-in-out infinite}
@keyframes zohanBubbleRise{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes zohanDiscoSwarm{0%{transform:translate3d(-24px,-20px,0)}100%{transform:translate3d(24px,20px,0)}}
@keyframes zohanBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes zohanPinDisco{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-6px,0) rotate(18deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.38}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#0284c7] via-[#0e7490] to-[#831843]", textClass: "text-[#fde047]", ballClass: "bg-[#ec4899]/25 border-2 border-[#fde047]/60",
    emoji: "✂️", phase2: "ДИСКО-ДИСКО! ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай шёлково-гладкий бросок!",
  },
  standby: { color: "#38bdf8", rgb: "56,189,248", second: "#f472b6", gradient: "from-cyan-300 via-pink-400 to-amber-300" },
  welcome: {
    title: "ДИСКО-ДИСКО! ДОБРО ПОЖАЛОВАТЬ!",
    subtitle: "Глоток Физзи-Бубблех — и делаем шёлково-гладкий страйк!",
    badge: "🪩 ДИСКО · ЗОХАН",
    borderColor: "#fde047",
    glowColor: "rgba(236,72,153,0.75)",
    emojis: ["✂️","🪩","🥤","🔥"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#0284c7] via-[#0e7490] to-[#831843]",
    trophy: "🪩",
    title: "ДИСКО-ДИСКО! ХОРОШО-ХОРОШО!",
    subtitle: "ВЕЧЕРИНКА 80-Х ЗАВЕРШИЛАСЬ ТРИУМФОМ!",
    winnerBadge: "✂️ КОРОЛЬ ДИСКО",
    titleClass: "text-[#fde047]",
  },
  banners: {
    border: "#fde047", glow: "rgba(236,72,153,0.75)", badge: "🪩 Зохан ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#831843] via-[#be185d] to-[#0284c7]",
      border: "border-[#fde047]",
      text: "text-white",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["✂️","🪩","🥤","🔥","💥"],
      DOUBLE: ["🪩","✂️","🔥"],
      TRIPLE: ["🪩","👑","🔥","✂️"],
      TURKEY: ["🪩","👑","🔥","✂️","🥤"],
      QUAD: ["👑","🪩","✂️","🔥"],
      FIVE_PLUS: ["🌟","👑","🪩","✂️"],
      PERFECT: ["👑","🪩","✂️","🏆","🥤"],
      SPARE: ["🪩","✨","✂️","🥤"],
      SPLIT: ["✂️","🪩","✨"],
      FOUL: ["⚠️","🚫","🥤"],
      GUTTER: ["💨","🥤","🪩"],
      MISS: ["🥤","💨","🪩"],
      PLAYER_JOINED: ["🪩","✂️","🥤","✨"],
      PLAYER_LEFT: ["👋","🪩","✂️"],
      PLAYER_ELIMINATED: ["🥤","🪩","✂️"],
      PLAYER_LIFE_LOST: ["💔","🥤","⚠️"],
      _any: ["✂️","🪩","🥤"],
    },
    phrases: {
      good: ["ДИСКО-ДИСКО! ХОРОШО-ХОРОШО, {NAME}!","ШЁЛКОВО-ГЛАДКИЙ СТРАЙК ОТ {NAME}!","ВОТ ЭТО ДИСКО-УДАР, {NAME}!"],
      bad: ["ГЛОТОК СЛАДКОЙ ГАЗИРОВКИ, {NAME}!","СЛЕДУЮЩИЙ БРОСОК — ЧИСТОЕ ДИСКО, {NAME}!"],
      welcome: ["ДИСКО-ДИСКО! ВСТРЕЧАЕМ {NAME}!","НОВЫЙ КОРОЛЬ ТАНЦПОЛА — {NAME}!"],
      farewell: ["ГУД-ГУД, {NAME} · ДО НОВОЙ ДИСКОТЕКИ!","СПАСИБО ЗА СТИЛЬНУЮ ИГРУ, {NAME}!"],
      eliminated: ["{NAME} ЗАВЕРШАЕТ ДИСКО-МАРАФОН · ГУД-ГУД!","ВЕЧЕРИНКА ДЛЯ {NAME} ОКОНЧЕНА!"],
    },
  },
  mascots: [
    { emoji: "🪩", anim: "float", quotes: ["ДИСКО-ДИСКО! ХОРОШО-ХОРОШО, {NAME}!","Шёлково-гладкий страйк ждёт тебя, {NAME}!"] },
    { emoji: "✂️", anim: "patrol", quotes: ["Подравняем все 10 кеглей одним броском, {NAME}!"] },
    { emoji: "🥤", anim: "pulse", quotes: ["Зарядись Физзи-Бубблех и выбей страйк, {NAME}!"] },
  ],
  ballIndicator: {
    style: "zohan-disco",
    custom: {
      frameBg: "bg-[#082f49]/95",
      frameBorder: "border-[#fde047]",
      closedCls: "bg-gradient-to-br from-[#ec4899] to-[#facc15] border-white text-slate-950 scale-105",
      missCls: "bg-slate-950 border-pink-900 text-pink-400",
      aimCls: "bg-[#831843] border-[#fde047] text-[#fde047] animate-pulse",
      readyCls: "bg-[#0c4a6e] border-[#38bdf8]/45 text-[#bae6fd]/60",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-[#ec4899] to-[#38bdf8] border-white text-slate-950 scale-105",
      closedIcon: "🪩",
      missIcon: "🥤",
      aimIcon: "✂️",
      bonusIcon: "👑",
      label: "🪩 DISCO",
      labelColor: "text-[#fde047]",
      shape: "rounded-full",
    },
  },
  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#ec4899",
    stripeColor: "#facc15",
    numberColor: "#831843",
    fallenFill: "#0c4a6e",
    fallenStroke: "#f472b6",
    fallenNumberColor: "#fde047",
    deckBorder: "rgba(253,224,71,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(236,72,153,0.3), rgba(250,204,21,0.38))",
    strikeText: "🪩 ДИСКО-ДИСКО! СТРАЙК!",
    fallEffect: "sparks",
  },
  audio: {
    leadWave: "sawtooth", subWave: "sine", fx: "zohan_disco", reverbMix: 0.24, rhythmStyle: "disco", tempoBpm: 126, scale: Array.of(330,392,440,494,587,659,784,988),
  },
};
export default zohan_theme;
