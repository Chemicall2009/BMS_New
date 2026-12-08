/**
 * ═══ ТЕМА BoWSys v5.33+ · «Кожа VIP» (Лаунж и Клуб ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const leather_theme: ThemePlugin = {
  id: "leather",
  name: "Кожа VIP",
  category: "classic",
  genre: "Лаунж / Клуб",
  styleLabel: "ULTRA+",
  emoji: "🥃",
  previewBg: "linear-gradient(135deg,#1a120b 0%,#6b4a2b 52%,#e6c27a 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#1a120b] via-[#241811] to-[#120c07]",
    headerBg: "bg-[#291c12]/95 text-[#f5e6cf] border-b-2 border-[#c8944a]/55",
    accent: "bg-gradient-to-r from-[#6b4a2b] to-[#e6c27a]",
    accentText: "text-[#e6c27a]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#291c12]/90",
    cardBorder: "border-[#c8944a]/45 border-2",
    textPrimary: "text-[#f5e6cf]",
    textSecondary: "text-[#b99b75]",
    tableHeaderBg: "bg-[#3a2817]/75",
    tableRowHover: "hover:bg-[#c8944a]/15",
    tableRowActive: "bg-[#c8944a]/25 border-l-4 border-[#e6c27a]",
    timerBg: "bg-[#6b4a2b]",
    timerBorder: "border-[#e6c27a]",
    timerText: "text-[#f5e6cf]",
    tickerBg: "bg-[#2a1c12]",
    tickerText: "text-[#e6c27a]",
    glowColor: "rgba(200,148,74,0.20)",
    fontFamily: "font-serif font-bold",
    fxClass: "tv-theme-fx--leather",
    customCss: `.tv-theme-leather{background:#1a120b}
.tv-theme-leather td[data-active-frame="true"]{background:rgba(200,148,74,.16);box-shadow:inset 0 0 0 1.5px #e6c27a}
.tv-theme-leather [data-pin-state="fallen"]{animation:lthPinOak .48s ease-out 1}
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
@keyframes lthBanner{0%,72%{transform:translate3d(130%,0,0);opacity:0}77%,92%{transform:translate3d(0,0,0);opacity:1}97%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes lthPinOak{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-5px,0) rotate(14deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(10deg) scale(.75);opacity:.4}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#1a120b] via-[#241811] to-[#120c07]",
    textClass: "text-[#e6c27a] font-serif",
    ballClass: "bg-[#c8944a]/20 border-2 border-[#e6c27a]/60",
    emoji: "🥃",
    phase2: "КЛУБ ОТКРЫВАЕТ ДВЕРИ!",
    cta: "Ваш выход, джентльмен!",
  },

  standby: {
    color: "#c8944a",
    rgb: "200,148,74",
    second: "#e6c27a",
    gradient: "from-amber-200 via-amber-400 to-yellow-700",
  },

  welcome: {
    title: "КЛУБ ДЖЕНТЛЬМЕНОВ ОТКРЫТ · ДОБРО ПОЖАЛОВАТЬ!",
    subtitle: "Камин зажжён · Сделайте безупречный бросок в клубном стиле!",
    badge: "🥃 LEATHER VIP · CLUB",
    borderColor: "#c8944a",
    glowColor: "rgba(200,148,74,0.7)",
    emojis: ["🥃", "🎩", "✨", "🏆"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#1a120b] via-[#241811] to-[#120c07]",
    trophy: "🥃",
    title: "ДЖЕНТЛЬМЕНСКАЯ ПОБЕДА!",
    subtitle: "ИМЯ ВПИСАНО В КЛУБНУЮ КНИГУ ПОЧЁТА!",
    winnerBadge: "🎩 ПОЧЁТНЫЙ ЧЛЕН КЛУБА",
    titleClass: "text-[#e6c27a] font-serif",
  },

  banners: {
    border: "#c8944a",
    glow: "rgba(200,148,74,0.75)",
    anim: "spark",
    badge: "🥃 Кожа VIP ULTRA+",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#1a120b] via-[#4a3219] to-[#6b4a2b]",
      border: "border-[#e6c27a]",
      text: "text-[#f5e6cf]",
      font: "font-serif font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🥃", "🎩", "✨", "🏆", "🔥"],
      DOUBLE: ["🥃", "🎩", "✨"],
      TRIPLE: ["🎩", "🥃", "🏆", "💎"],
      TURKEY: ["🎩", "🥃", "🏆", "💎", "👑"],
      QUAD: ["💎", "🎩", "🥃", "🏆"],
      FIVE_PLUS: ["🌟", "👑", "🎩", "🥃"],
      PERFECT: ["👑", "🥃", "💎", "🌟", "🎩"],
      SPARE: ["🥃", "✨", "🎩", "🕯️"],
      SPLIT: ["🕯️", "🥃", "🎩"],
      FOUL: ["⚠️", "🚫", "🕯️"],
      GUTTER: ["🍂", "🥃", "🎩"],
      MISS: ["🍂", "💨", "🥃"],
      PLAYER_JOINED: ["🎩", "🥃", "✨", "🏆"],
      PLAYER_LEFT: ["👋", "🎩", "🥃"],
      PLAYER_ELIMINATED: ["🕯️", "🎩", "🥃"],
      PLAYER_LIFE_LOST: ["💔", "🕯️", "⚠️"],
      _any: ["🥃", "🎩", "✨"],
    },
    phrases: {
      good: [
        "БЛАГОРОДНЫЙ УДАР, СЭР {NAME}!",
        "БЕЗУПРЕЧНЫЙ СТИЛЬ, {NAME}!",
        "ВЫДЕРЖКА ВЫСШЕЙ ПРОБЫ, {NAME}!",
      ],
      bad: [
        "НЕ СПЕШИТЕ, СЭР {NAME}!",
        "СОХРАНЯЙТЕ ХЛАДНОКРОВИЕ, {NAME}!",
      ],
      welcome: [
        "КЛУБ ДЖЕНТЛЬМЕНОВ ПРИВЕТСТВУЕТ {NAME}!",
        "ПОЧЁТНЫЙ ГОСТЬ ЗА КАМИНОМ — {NAME}!",
      ],
      farewell: [
        "БРАВО, ДЖЕНТЛЬМЕН {NAME} · ДО НОВОГО ВЕЧЕРА В КЛУБЕ!",
        "СПАСИБО ЗА БЛАГОРОДНУЮ ИГРУ, {NAME}!",
      ],
      eliminated: [
        "КЛУБНАЯ ПАРТИЯ ДЛЯ {NAME} ЗАВЕРШЕНА · ДОСТОЙНЫЙ СТИЛЬ!",
        "{NAME} ПОКИДАЕТ ТУРНИР С ПОЧЁТОМ!",
      ],
    },
  },

  mascots: [
    {
      emoji: "🥃",
      anim: "float",
      quotes: [
        "Благородный удар ждёт вас, сэр {NAME}!",
        "Выдержка высшей пробы, {NAME}!",
      ],
    },
    {
      emoji: "🎩",
      anim: "patrol",
      quotes: [
        "Ваш выход, джентльмен {NAME}!",
      ],
    },
    {
      emoji: "✨",
      anim: "pulse",
      quotes: [
        "Превосходная техника на дорожке, {NAME}!",
      ],
    },
  ],

  ballIndicator: {
    style: "leather-whiskey",
    custom: {
      frameBg: "bg-[#291c12]/95",
      frameBorder: "border-[#c8944a]",
      closedCls: "bg-gradient-to-br from-[#e6c27a] to-[#6b4a2b] border-[#f5e6cf] text-[#1a120b] scale-105",
      missCls: "bg-[#1a120b] border-[#6b4a2b] text-[#b99b75]",
      aimCls: "bg-[#3a2817] border-[#e6c27a] text-[#f5e6cf] animate-pulse",
      readyCls: "bg-[#120c07] border-[#c8944a]/35 text-[#b99b75]/55",
      bonusCls: "bg-gradient-to-br from-[#fef3c7] via-[#e6c27a] to-[#854d0e] border-white text-[#1a120b] scale-105",
      closedIcon: "🥃",
      missIcon: "🍂",
      aimIcon: "✨",
      bonusIcon: "🎩",
      label: "🎩 CLUB",
      labelColor: "text-[#e6c27a]",
      shape: "rounded-xl",
    },
  },

  pinDeck: {
    standFill: "#f5e6cf",
    standStroke: "#c8944a",
    stripeColor: "#6b4a2b",
    numberColor: "#1a120b",
    fallenFill: "#291c12",
    fallenStroke: "#a9713a",
    fallenNumberColor: "#e6c27a",
    deckBorder: "rgba(230,194,122,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(200,148,74,0.3), rgba(107,74,43,0.38))",
    strikeText: "🥃 БЛАГОРОДНЫЙ СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "sine",
    subWave: "triangle",
    fx: "wood_knock",
    reverbMix: 0.20,
    rhythmStyle: "warm",
    tempoBpm: 98,
    scale: Array.of(220.0, 261.63, 329.63, 392.0, 440.0, 523.25, 659.25, 783.99),
    strikeJingle: {
      notes: [220.0, 329.63, 440.0, 523.25, 783.99, 523.25, 440.0, 329.63],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sine",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [220.0, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 261.63, 220.0, 261.63, 329.63, 440.0, 523.25, 440.0, 329.63, 261.63, 220.0, 329.63, 440.0, 523.25, 783.99, 523.25, 440.0, 329.63, 220.0, 261.63, 329.63, 392.0, 440.0, 523.25, 783.99, 783.99],
      durs: [0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.42],
      wave: "sine",
    },
    missJingle: {
      notes: [392.0, 329.63, 261.63, 220.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "triangle",
    },
    bgLoop: {
      notes: [220.0, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 261.63, 220.0, 261.63, 329.63, 440.0, 523.25, 440.0, 329.63, 261.63],
      bass: [110.0, 130.81, 164.81, 196.0, 220.0, 196.0, 164.81, 130.81, 110.0, 130.81, 164.81, 220.0, 261.62, 220.0, 164.81, 130.81],
      stepMs: 240,
      wave: "sine",
    },
    sfx: {
      strike: "leather_strike",
      spare: "leather_spare",
      miss: "leather_miss",
      foul: "leather_foul",
    },
  },
};

export default leather_theme;
