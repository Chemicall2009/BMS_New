/**
 * Тема: Футурама 3000 (futurama) — Межпланетный экспресс
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const futurama_theme: ThemePlugin = {
  id: "futurama",
  name: "Футурама 3000",
  category: "movies",
  genre: "Фантастика 3000",
  styleLabel: "ULTRA+",
  emoji: "🚀",
  previewBg: "linear-gradient(135deg, #050a18 0%, #0e3a47 45%, #ef4444 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#050a18] via-[#0a2333] to-[#081526]",
    headerBg: "bg-[#071626]/95 border-b-2 border-[#22d3ee]/40",
    accent: "bg-gradient-to-r from-[#22d3ee] via-[#38bdf8] to-[#ef4444]",
    accentText: "text-[#22d3ee]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#081829]/90",
    cardBorder: "border-2 border-[#22d3ee]/35",
    textPrimary: "text-white",
    textSecondary: "text-[#a5f3fc]",
    tableHeaderBg: "bg-[#040d1a]/95",
    tableRowHover: "hover:bg-[#22d3ee]/10",
    tableRowActive: "bg-gradient-to-r from-[#22d3ee]/20 via-[#ef4444]/15 to-[#a3e635]/15",
    timerBg: "bg-[#040d1a]/95",
    timerBorder: "border-2 border-[#ef4444]/60",
    timerText: "text-[#a3e635]",
    tickerBg: "bg-[#040d1a]",
    tickerText: "text-[#22d3ee]",
    glowColor: "rgba(34,211,238,0.28)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--futurama",
    customCss: [
      ".tv-theme-futurama{background:radial-gradient(circle at 80% 18%,rgba(34,211,238,.16),transparent 45%),radial-gradient(circle at 15% 85%,rgba(239,68,68,.15),transparent 45%),#050a18}",
      ".tv-theme-futurama td[data-active-frame=\"true\"]{background:rgba(34,211,238,.22);box-shadow:inset 0 0 0 2px #ef4444}",
      ".tv-theme-futurama [data-pin-state=\"fallen\"]{animation:futPinBlast .45s ease-out 1}",
      ".tv-theme-fx--futurama{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-fx--futurama{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-fx--futurama{border:3px solid rgba(34,211,238,.55)}",
      "[data-quality=\"3\"] .tv-theme-fx--futurama{border:3px solid rgba(34,211,238,.72);background-image:radial-gradient(circle 4px at 18% 22%,#22d3ee 55%,transparent 72%),radial-gradient(circle 5px at 54% 64%,#a3e635 55%,transparent 72%),radial-gradient(circle 4px at 84% 30%,#ef4444 55%,transparent 72%),radial-gradient(circle 3px at 34% 78%,#ffffff 55%,transparent 72%);background-size:256px 256px;opacity:.48}",
      "[data-quality=\"4\"] .tv-theme-fx--futurama,[data-quality=\"5\"] .tv-theme-fx--futurama,[data-quality=\"6\"] .tv-theme-fx--futurama{border:3px solid rgba(34,211,238,.82);background-image:radial-gradient(circle 4px at 16% 24%,#22d3ee 55%,transparent 72%),radial-gradient(circle 5px at 52% 66%,#a3e635 55%,transparent 72%),radial-gradient(circle 4px at 82% 28%,#ef4444 55%,transparent 72%),radial-gradient(circle 3px at 36% 76%,#e0f2fe 55%,transparent 72%);background-size:256px 256px;opacity:.5}",
      "[data-quality=\"4\"] .tv-theme-fx--futurama::before,[data-quality=\"5\"] .tv-theme-fx--futurama::before,[data-quality=\"6\"] .tv-theme-fx--futurama::before{content:\"\";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(14px 3px at 14% 20%,#22d3ee 75%,transparent),radial-gradient(18px 3px at 46% 58%,#ef4444 75%,transparent),radial-gradient(12px 3px at 78% 34%,#a3e635 75%,transparent),radial-gradient(16px 3px at 28% 82%,#38bdf8 75%,transparent);background-size:256px 256px;opacity:.55;animation:futWarpDrive 4.2s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-fx--futurama,[data-quality=\"6\"] .tv-theme-fx--futurama{border:4px solid #22d3ee}",
      "[data-quality=\"5\"] .tv-theme-fx--futurama::after,[data-quality=\"6\"] .tv-theme-fx--futurama::after{content:\"\";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 6px at 22% 30%,transparent 48%,#a3e635 60%,transparent 74%),radial-gradient(circle 7px at 66% 72%,transparent 48%,#22d3ee 60%,transparent 74%),radial-gradient(circle 5px at 88% 24%,transparent 48%,#ef4444 60%,transparent 74%);background-size:256px 256px;opacity:.5;animation:futTubeDrift 6.4s linear infinite}",
      "[data-quality=\"4\"].tv-theme-futurama::after,[data-quality=\"5\"].tv-theme-futurama::after,[data-quality=\"6\"].tv-theme-futurama::after{content:\"🚀 МЕЖПЛАНЕТНЫЙ ЭКСПРЕСС · 3000 ГОД!\";position:absolute;top:68px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#082f49,#0e7490,#ef4444);border:2px solid #22d3ee;color:#ffffff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:futBanner 18s ease-in-out infinite}",
      "@keyframes futWarpDrive{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes futTubeDrift{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes futBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}",
      "@keyframes futPinBlast{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(6px,-8px,0) rotate(18deg) scale(.85);opacity:.8}100%{transform:translate3d(0,0,0) rotate(14deg) scale(.75);opacity:.38}}",
    ].join("\n"),
  },

  idle: {
    bgClass: "bg-[#050a18]",
    textClass: "text-[#22d3ee] font-sans font-black tracking-wider",
    ballClass: "bg-[#0e3a47] border-2 border-[#22d3ee]",
    emoji: "🚀",
    phase2: "ХОРОШИЕ НОВОСТИ, НАРОД!",
    cta: "ПНЕВМОПОЧТА ГОТОВА — БРОСАЙ ШАР!",
  },

  standby: {
    color: "#22d3ee",
    rgb: "34,211,238",
    second: "#ef4444",
    gradient: "from-[#22d3ee] via-[#38bdf8] to-[#ef4444]",
  },

  welcome: {
    title: "ХОРОШИЕ НОВОСТИ, НАРОД! ДОСТАВКА СТРАЙКОВ!",
    subtitle: "Корабль «Межпланетного экспресса» готов к запуску на орбиту!",
    badge: "🚀 МЕЖПЛАНЕТНЫЙ ЭКСПРЕСС · 3000",
    borderColor: "#22d3ee",
    glowColor: "rgba(34,211,238,0.75)",
    emojis: ["🚀", "🤖", "👽", "🧪"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#050a18] via-[#0a2333] to-[#081526]",
    trophy: "🏆",
    title: "ДОСТАВКА ВЫПОЛНЕНА НА 100%!",
    subtitle: "Профессор Фарнсворт одобряет этот космический счёт!",
    winnerBadge: "🚀 КАПИТАН ЭКСПРЕССА · 3000",
    titleClass: "text-[#22d3ee] font-black uppercase tracking-wider",
  },

  banners: {
    border: "#22d3ee",
    glow: "rgba(34,211,238,0.75)",
    anim: "spark",
    badge: "🚀 3000 ГОД",
    bannerStyle: {
      bg: "rgba(5, 15, 32, 0.94)",
      border: "#22d3ee",
      text: "#a5f3fc",
      font: "font-sans font-black",
    },
    emojis: {
      STRIKE: ["🚀", "💥", "🤖", "⚡"],
      DOUBLE: ["🚀", "🚀", "🧪", "✨"],
      TRIPLE: ["🔥", "🚀", "🤖", "🏆"],
      TURKEY: ["🛸", "🔥", "🚀", "💥"],
      QUAD: ["💥", "🚀", "👽", "🏆"],
      FIVE_PLUS: ["👑", "🚀", "🛸", "⚡"],
      PERFECT: ["🏆", "🚀", "👑", "✨"],
      SPARE: ["🧪", "🤖", "✨"],
      SPLIT: ["🔀", "🛸", "⚡"],
      FOUL: ["🚨", "🤖", "⚠️"],
      GUTTER: ["🕳️", "💨", "🛸"],
      MISS: ["👽", "💨", "🧪"],
      PLAYER_JOINED: ["🚀", "🤖", "🧪", "✨"],
      PLAYER_LEFT: ["👋", "🛸", "🚀"],
      PLAYER_ELIMINATED: ["🕳️", "🤖", "🚀"],
      PLAYER_LIFE_LOST: ["💔", "🚨", "🧪"],
      _any: ["🚀", "🤖", "🧪"],
    },
    phrases: {
      good: [
        "ХОРОШИЕ НОВОСТИ! {NAME} ВЫБИВАЕТ КОСМИЧЕСКИЙ СТРАЙК!",
        "ПОЦЕЛУЙТЕ МОЙ БЛЕСТЯЩИЙ СТРАЙК, {NAME} В ДЕЛЕ!",
        "ДОСТАВКА ОТ «МЕЖПЛАНЕТНОГО ЭКСПРЕССА» ОТ {NAME}!",
        "{NAME} ЗАПУСТИЛ ШАР НА ГИПЕРСКОРОСТИ 3000 ГОДА!",
      ],
      bad: [
        "ПЛОХИЕ НОВОСТИ, {NAME}: ШАР УЛЕТЕЛ В ЧЁРНУЮ ДЫРУ!",
        "БЕНДЕР ГОВОРИТ: {NAME}, ДАЖЕ Я БРОСАЮ ЛУЧШЕ!",
        "{NAME} ПРОМАХНУЛСЯ МИМО ГАЛАКТИКИ!",
        "ЗОЙДБЕРГ В ШОКЕ ОТ ТАКОГО БРОСКА {NAME}!",
      ],
      welcome: [
        "ДОБРО ПОЖАЛОВАТЬ В 3000 ГОД, {NAME}!",
        "НОВЫЙ ЧЛЕН ЭКИПАЖА — ПРИВЕТСТВУЕМ {NAME}!",
        "{NAME} ПРИБЫЛ ПО ПНЕВМОПОЧТЕ НА ДОРОЖКУ!",
      ],
      farewell: [
        "ДО ВСТРЕЧИ В 3000 ГОДУ, {NAME}!",
        "{NAME} ОТПРАВЛЯЕТСЯ В НОВЫЙ КОСМИЧЕСКИЙ РЕЙС!",
        "СПАСИБО ЗА ПОЛЁТ, КАПИТАН {NAME}!",
      ],
      eliminated: [
        "{NAME} ОТПРАВЛЯЕТСЯ В ПНЕВМОТРУБУ ВЫБЫВШИХ!",
        "МИССИЯ ЗАВЕРШЕНА ДЛЯ {NAME} — ДО НОВОГО ЗАПУСКА!",
      ],
    },
  },

  mascots: [
    {
      emoji: "🤖",
      anim: "dance",
      quotes: [
        "Поцелуйте мой блестящий шар для боулинга!",
        "Я построю свой боулинг! С блэкджеком и страйками!",
        "Эй, кожаные мешки, покажите класс!",
      ],
    },
    {
      emoji: "🚀",
      anim: "float",
      quotes: [
        "Хорошие новости, народ! Кегли сами не упадут!",
        "Курс на 10-ю кеглю, полный вперёд!",
        "Доставка страйков строго по расписанию!",
      ],
    },
    {
      emoji: "👽",
      anim: "patrol",
      quotes: [
        "Вуп-вуп-вуп! Доктор Зойдберг болеет за тебя!",
        "Мозговой слизень советует целиться в центр!",
      ],
    },
  ],

  ballIndicator: {
    custom: {
      frameBg: "bg-[#040d1a]/95",
      frameBorder: "border-2 border-[#22d3ee]/60",
      label: "ЭКСПРЕСС 3000",
      labelColor: "text-[#22d3ee]",
      shape: "rounded-xl",
      aimCls: "bg-[#22d3ee] text-slate-950 border-2 border-white animate-pulse",
      aimIcon: "🚀",
      closedCls: "bg-[#a3e635] text-slate-950 border-2 border-white",
      closedIcon: "💥",
      missCls: "bg-[#ef4444]/85 text-white border-2 border-red-200",
      missIcon: "🛸",
      readyCls: "bg-[#081829] text-[#a5f3fc]/60 border border-[#22d3ee]/30",
      bonusCls: "bg-gradient-to-r from-[#22d3ee] to-[#ef4444] text-white border-2 border-white",
      bonusIcon: "★",
    },
  },

  pinDeck: {
    standFill: "#e0f2fe",
    standStroke: "#22d3ee",
    stripeColor: "#ef4444",
    numberColor: "#040d1a",
    fallenFill: "#081829",
    fallenStroke: "#0e7490",
    fallenNumberColor: "#22d3ee",
    deckBorder: "border-[#22d3ee]/60",
    deckGlow: "rgba(34,211,238,0.45)",
    strikeText: "🚀 ДОСТАВКА СТРАЙКА ВЫПОЛНЕНА!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "sawtooth",
    subWave: "triangle",
    fx: "laser_zap",
    reverbMix: 0.22,
    rhythmStyle: "synth",
    tempoBpm: 124,
    scale: Array.of(261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25),
  },
};

export default futurama_theme;
