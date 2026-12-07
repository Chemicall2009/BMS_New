/**
 * ═══ ТЕМА BoWSys v5.33+ · «Убить Билла» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const kill_bill_theme: ThemePlugin = {
  id: "kill-bill", name: "Убить Билла", category: "movies",
  genre: "Боевик", styleLabel: "ULTRA+", emoji: "⚔️",
  previewBg: "linear-gradient(135deg,#facc15 0%,#eab308 50%,#09090b 50%,#dc2626 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#facc15] via-[#eab308] to-[#ca8a04]",
    headerBg: "bg-[#09090b]/95 text-[#facc15] border-b-4 border-[#dc2626]",
    accent: "bg-[#dc2626]",
    accentText: "text-[#dc2626]",
    cardBg: "bg-[#fef9c3]/95",
    cardBorder: "border-[#09090b] border-[3px]",
    textPrimary: "text-[#09090b]",
    textSecondary: "text-[#18181b]",
    tableHeaderBg: "bg-[#09090b] text-[#facc15]",
    tableRowHover: "hover:bg-black/10",
    tableRowActive: "bg-[#dc2626]/25 border-l-4 border-[#09090b]",
    timerBg: "bg-[#dc2626]",
    timerBorder: "border-[#09090b]",
    timerText: "text-white",
    tickerBg: "bg-[#09090b]",
    tickerText: "text-[#facc15]",
    glowColor: "rgba(220,38,38,0.25)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--kill-bill",
    customCss: `.tv-theme-kill-bill{background:#facc15}
.tv-theme-kill-bill td[data-active-frame="true"]{background:rgba(220,38,38,.18);box-shadow:inset 0 0 0 2px #09090b}
.tv-theme-kill-bill [data-pin-state="fallen"]{animation:kbPinSlash .42s steps(2,end) 1}
.tv-theme-fx--kill-bill{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--kill-bill{display:none!important}
[data-quality="2"] .tv-theme-fx--kill-bill{border:4px solid #09090b}
[data-quality="3"] .tv-theme-fx--kill-bill{border:4px solid #09090b;background-image:radial-gradient(ellipse 5px 12px at 14% 18%,#dc2626 65%,#7f1d1d 92%,transparent),radial-gradient(ellipse 5px 12px at 52% 24%,#b91c1c 65%,#7f1d1d 92%,transparent),radial-gradient(ellipse 5px 12px at 86% 16%,#dc2626 65%,#7f1d1d 92%,transparent);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--kill-bill,[data-quality="5"] .tv-theme-fx--kill-bill,[data-quality="6"] .tv-theme-fx--kill-bill{border:4px solid #09090b;background-image:radial-gradient(ellipse 5px 12px at 14% 18%,#dc2626 65%,#7f1d1d 92%,transparent),radial-gradient(ellipse 5px 12px at 52% 24%,#b91c1c 65%,#7f1d1d 92%,transparent),radial-gradient(ellipse 5px 12px at 86% 16%,#dc2626 65%,#7f1d1d 92%,transparent);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--kill-bill::before,[data-quality="5"] .tv-theme-fx--kill-bill::before,[data-quality="6"] .tv-theme-fx--kill-bill::before{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(30px 3px at 18% 22%,#09090b 30%,#dc2626 68%,transparent 78%),radial-gradient(26px 2.5px at 46% 58%,#09090b 30%,#b91c1c 68%,transparent 78%),radial-gradient(34px 3px at 74% 34%,#09090b 30%,#dc2626 68%,transparent 78%),radial-gradient(22px 2px at 90% 76%,#09090b 30%,#7f1d1d 68%,transparent 78%);background-size:256px 256px;opacity:.65;animation:kbKatanaSweep 3.4s linear infinite}
[data-quality="5"] .tv-theme-fx--kill-bill,[data-quality="6"] .tv-theme-fx--kill-bill{border:5px solid #09090b}
[data-quality="5"] .tv-theme-fx--kill-bill::after,[data-quality="6"] .tv-theme-fx--kill-bill::after{content:"";position:absolute;inset:-48px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 10px at 22% 34%,rgba(220,38,38,.5) 35%,transparent 75%),radial-gradient(circle 12px at 78% 68%,rgba(9,9,11,.35) 35%,transparent 75%);background-size:256px 256px;opacity:.55;animation:kbCrimsonFall 5.2s linear infinite}
[data-quality="5"].tv-theme-kill-bill::after,[data-quality="6"].tv-theme-kill-bill::after{content:"⚔️ КЛИНОК ХАТТОРИ ХАНЗО · ОДИН УДАР! 🔥";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#09090b,#991b1b,#dc2626);border:2px solid #facc15;color:#facc15;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:kbBanner 18s ease-in-out infinite}
@keyframes kbKatanaSweep{0%{transform:translate3d(-64px,-64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes kbCrimsonFall{0%{transform:translate3d(0,-48px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes kbBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes kbPinSlash{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(6px,2px,0) skewX(-22deg) scale(.85);opacity:.8}100%{transform:translate3d(0,0,0) skewX(-14deg) scale(.75);opacity:.38}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#facc15] via-[#eab308] to-[#ca8a04]", textClass: "text-[#09090b] font-black uppercase", ballClass: "bg-[#09090b] border-2 border-[#dc2626]",
    emoji: "⚔️", phase2: "ВЫХВАТИ КАТАНУ ХАТТОРИ ХАНЗО!", cta: "Рассеки все 10 кеглей!",
  },
  standby: { color: "#facc15", rgb: "250,204,21", second: "#dc2626", gradient: "from-yellow-300 via-amber-400 to-red-600" },
  welcome: {
    title: "КЛИНОК ОБНАЖЁН · В БОЙ!",
    subtitle: "Стальная выдержка и молниеносный удар катаны!",
    badge: "⚔️ HATTORI HANZO",
    borderColor: "#09090b",
    glowColor: "rgba(220,38,38,0.75)",
    emojis: ["⚔️","🐉","🔥","⚡"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#09090b] via-[#1f0707] to-[#7f1d1d]",
    trophy: "⚔️",
    title: "МЕСТЬ СВЕРШИЛАСЬ! ФИНАЛ!",
    subtitle: "МАСТЕР КАТАНЫ НЕ ЗНАЕТ ПОРАЖЕНИЙ!",
    winnerBadge: "⚔️ BLACK MAMBA",
    titleClass: "text-[#facc15]",
  },
  banners: {
    border: "#09090b", glow: "rgba(220,38,38,0.85)", badge: "⚔️ Убить Билла ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#09090b] via-[#7f1d1d] to-[#09090b]",
      border: "border-[#facc15]",
      text: "text-[#facc15]",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["⚔️","🩸","🐉","⚡","💥"],
      DOUBLE: ["⚔️","⚔️","🔥"],
      TRIPLE: ["🐉","⚔️","🔥","⚡"],
      TURKEY: ["👑","⚔️","🐉","🔥","🩸"],
      QUAD: ["🐉","👑","⚔️","🔥"],
      FIVE_PLUS: ["⚡","👑","⚔️","🐉"],
      PERFECT: ["👑","⚔️","🐉","🏆","🔥"],
      SPARE: ["🗡️","⚔️","⚡","✨"],
      SPLIT: ["🔀","⚔️","🎯"],
      FOUL: ["⚠️","🚫","🩸"],
      GUTTER: ["💨","⚔️","🌑"],
      MISS: ["🌫️","💨","⚔️"],
      PLAYER_JOINED: ["⚔️","🐉","⚡","✨"],
      PLAYER_LEFT: ["👋","⚔️","💫"],
      PLAYER_ELIMINATED: ["💀","⚔️","🩸"],
      PLAYER_LIFE_LOST: ["💔","⚔️","⚠️"],
      _any: ["⚔️","💛","🐉"],
    },
    phrases: {
      good: ["ОДИН УДАР КАТАНЫ ОТ {NAME}!","ТЕХНИКА {NAME} — ВСЕ 10 ПОВЕРЖЕНЫ!","СМЕРТЕЛЬНАЯ ТОЧНОСТЬ КЛИНКА {NAME}!"],
      bad: ["НЕ ОПУСКАЙ МЕЧ, {NAME} — СЛЕДУЮЩИЙ УДАР РЕШАЮЩИЙ!","СОБЕРИ ВОЛЮ В КУЛАК, {NAME}!"],
      welcome: ["НОВЫЙ ВОИН ВСТУПАЕТ В СХВАТКУ — {NAME}!","ПРИВЕТСТВУЕМ МАСТЕРА КЛИНКА {NAME}!"],
      farewell: ["КЛИНОК В НОЖНАХ · ДОСТОЙНЫЙ БОЙ, {NAME}!","ЧЕСТЬ И СЛАВА ВОИНУ {NAME}!"],
      eliminated: ["ПОЕДИНОК ДЛЯ {NAME} ОКОНЧЕН — СРАЖАЛСЯ КАК ЛЕВ!","{NAME} ВЫБЫВАЕТ ИЗ СХВАТКИ!"],
    },
  },
  mascots: [
    { emoji: "⚔️", anim: "patrol", quotes: ["Клинок Хаттори Ханзо ждёт удара, {NAME}!","Один точный разрез — и все 10 лягут, {NAME}!"] },
    { emoji: "🐉", anim: "pulse", quotes: ["Десять целей — один решающий бросок, {NAME}!"] },
    { emoji: "🔥", anim: "float", quotes: ["Ярость и хладнокровие принесут страйк, {NAME}!"] },
  ],
  ballIndicator: {
    style: "killbill-katana",
    custom: {
      frameBg: "bg-[#09090b]/95",
      frameBorder: "border-[#dc2626]",
      closedCls: "bg-[#dc2626] border-[#facc15] text-[#facc15] scale-105",
      missCls: "bg-zinc-900 border-zinc-700 text-zinc-400",
      aimCls: "bg-[#facc15] border-[#dc2626] text-[#09090b] animate-pulse",
      readyCls: "bg-[#18181b] border-[#facc15]/40 text-[#facc15]/60",
      bonusCls: "bg-gradient-to-br from-[#facc15] to-[#dc2626] border-white text-[#09090b] scale-105",
      closedIcon: "⚔️",
      missIcon: "💨",
      aimIcon: "🎯",
      bonusIcon: "🐉",
      label: "⚔️ HANZO",
      labelColor: "text-[#facc15]",
      shape: "rounded-none",
    },
  },
  pinDeck: {
    standFill: "#fef9c3",
    standStroke: "#09090b",
    stripeColor: "#dc2626",
    numberColor: "#09090b",
    fallenFill: "#18181b",
    fallenStroke: "#dc2626",
    fallenNumberColor: "#facc15",
    deckBorder: "rgba(9,9,11,0.75)",
    deckGlow: "linear-gradient(to bottom, rgba(220,38,38,0.35), rgba(9,9,11,0.45))",
    strikeText: "⚔️ ОДИН УДАР КАТАНЫ!",
    fallEffect: "shatter",
  },
  audio: {
    leadWave: "sawtooth", subWave: "triangle", fx: "katana_taiko", reverbMix: 0.25, rhythmStyle: "action", tempoBpm: 132, scale: Array.of(330,392,440,494,587,659,784,988),
  },
};
export default kill_bill_theme;
