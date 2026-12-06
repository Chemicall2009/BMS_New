import type { ThemePlugin } from "./types";

const beer_pub_theme: ThemePlugin = {
  id: "beer-pub",
  name: "Пивной Паб",
  category: "classic",
  genre: "Паб и бар",
  styleLabel: "ULTRA+",
  emoji: "🍺",
  previewBg: "linear-gradient(135deg, #1c0e05 0%, #d97706 52%, #065f46 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#1c0e05] via-[#2d1a08] to-[#052e16]",
    headerBg: "bg-[#241305]/95 text-amber-50 border-b-2 border-amber-600",
    accent: "bg-gradient-to-r from-amber-600 to-emerald-600",
    accentText: "text-amber-300",
    accentGlow: "shadow-none",
    cardBg: "bg-[#2a1708]/90",
    cardBorder: "border-amber-500/50 border-2",
    textPrimary: "text-slate-50",
    textSecondary: "text-amber-300/85",
    tableHeaderBg: "bg-amber-600/20",
    tableRowHover: "hover:bg-emerald-500/15",
    tableRowActive: "bg-amber-600/25 border-l-4 border-emerald-500",
    timerBg: "bg-amber-600",
    timerBorder: "border-emerald-400",
    timerText: "text-white",
    tickerBg: "bg-[#2d1a08]",
    tickerText: "text-emerald-300",
    glowColor: "rgba(217,119,6,0.28)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--beer-pub",
    customCss: `.tv-theme-beer-pub{background:#1c0e05}
.tv-theme-fx--beer-pub{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
/* Уровень 1 (Эконом): полное отключение эффектов */
[data-quality="1"] .tv-theme-fx--beer-pub{display:none!important}
/* Уровень 2 (Базовый): статичный янтарный контур бара */
[data-quality="2"] .tv-theme-fx--beer-pub{border:3px solid rgba(217,119,6,.55)}
/* Уровень 3 (Стандарт): пенные брызги и хмель (POT-тайл 256x256) */
[data-quality="3"] .tv-theme-fx--beer-pub{border:3px solid rgba(52,211,153,.65);background-image:radial-gradient(4px 4px at 18% 24%,#fef3c7 65%,transparent 76%),radial-gradient(3px 3px at 54% 68%,#34d399 65%,transparent 76%),radial-gradient(2.5px 2.5px at 84% 32%,#fbbf24 65%,transparent 76%);background-size:256px 256px;opacity:.45}
/* Уровень 4 (Высокий): восходящие пузырьки пены (::before, аппаратный translate3d) */
[data-quality="4"] .tv-theme-fx--beer-pub,[data-quality="5"] .tv-theme-fx--beer-pub,[data-quality="6"] .tv-theme-fx--beer-pub{border:3px solid rgba(52,211,153,.85);background-image:radial-gradient(5px 5px at 14% 20%,#fff 30%,#fef3c7 70%,transparent 78%),radial-gradient(4px 4px at 46% 68%,#fff 30%,#34d399 70%,transparent 78%),radial-gradient(3.5px 3.5px at 78% 28%,#fde68a 35%,#d97706 72%,transparent 80%),radial-gradient(3px 3px at 88% 78%,#a7f3d0 35%,#059669 72%,transparent 80%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--beer-pub::before,[data-quality="5"] .tv-theme-fx--beer-pub::before,[data-quality="6"] .tv-theme-fx--beer-pub::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 18px at 12% 18%,#fff 25%,#fef3c7 65%,transparent 78%),radial-gradient(4px 4px at 30% 56%,#fde68a 30%,#fbbf24 68%,transparent 78%),radial-gradient(3px 20px at 48% 28%,#fff 25%,#d97706 65%,transparent 78%),radial-gradient(4px 4px at 66% 74%,#a7f3d0 30%,#34d399 68%,transparent 78%),radial-gradient(3px 18px at 82% 22%,#fff 25%,#fef3c7 65%,transparent 78%),radial-gradient(3.5px 3.5px at 92% 62%,#fff 30%,#fbbf24 68%,transparent 78%);background-size:256px 256px;opacity:.65;animation:beerBubbles 3.2s linear infinite}
/* Уровень 5 и 6 (ULTRA+): встречный хмельной вихрь (::after) + периодический баннер */
[data-quality="5"] .tv-theme-fx--beer-pub,[data-quality="6"] .tv-theme-fx--beer-pub{border:4px solid #fbbf24}
[data-quality="5"] .tv-theme-fx--beer-pub::after,[data-quality="6"] .tv-theme-fx--beer-pub::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(6px 6px at 16% 24%,#fff 25%,#fef3c7 62%,transparent 74%),radial-gradient(5px 5px at 34% 68%,#fde68a 30%,#fbbf24 65%,transparent 76%),radial-gradient(6px 6px at 52% 18%,#fff 25%,#d97706 62%,transparent 74%),radial-gradient(5px 5px at 70% 62%,#a7f3d0 30%,#059669 65%,transparent 76%),radial-gradient(6px 6px at 86% 30%,#fff 25%,#34d399 62%,transparent 74%),radial-gradient(5px 5px at 94% 78%,#fff 30%,#fef3c7 65%,transparent 76%);background-size:256px 256px;opacity:.55;animation:beerHops 4.2s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-beer-pub::after,[data-quality="5"].tv-theme-beer-pub::after,[data-quality="6"].tv-theme-beer-pub::after{content:"🍺 ПЕННАЯ ВОЛНА · ЗА ТВОЁ ЗДОРОВЬЕ! 🍻";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#92400e,#d97706,#065f46);border:2px solid #fde047;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:beerBanner 18s ease-in-out infinite}
@keyframes beerBubbles{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes beerHops{0%{transform:translate3d(-22px,-18px,0)}100%{transform:translate3d(22px,18px,0)}}
@keyframes beerBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#1c0e05] via-[#2d1a08] to-[#052e16]",
    textClass: "text-amber-300",
    ballClass: "bg-amber-500/20 border-2 border-emerald-500/60",
    emoji: "🍺",
    phase2: "БАР ОТКРЫТ!",
    cta: "Разлей пенную победу по кеглям!",
  },

  standby: {
    color: "#fbbf24",
    rgb: "251,191,36",
    second: "#34d399",
    gradient: "from-amber-600 via-yellow-500 to-emerald-500",
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#1c0e05] via-[#2d1a08] to-[#052e16]",
    trophy: "🏆",
    title: "КОРОЛЬ ПАБА!",
    subtitle: "ЗА ТВОЁ ЗДОРОВЬЕ, ЧЕМПИОН!",
    winnerBadge: "🍺 BEER CHAMPION",
    titleClass: "text-amber-300",
  },

  banners: {
    border: "#fbbf24",
    glow: "rgba(217,119,6,0.75)",
    anim: "spark",
    badge: "🍺 Пивной Паб",
    emojis: {
      STRIKE: ["🍺", "🎉", "🔥", "🍻"],
      SPARE: ["🍻", "✨", "🎯"],
      TURKEY: ["👑", "🍺", "🎉", "🏆"],
      PERFECT: ["💎", "🏆", "🍺", "🌟"],
      FOUL: ["⚠️", "🚫"],
      _any: ["🍺", "🍻"],
    },
    phrases: {
      good: [
        "ПЕННАЯ ВОЛНА ОТ {NAME}!",
        "ЗА ТВОЁ ЗДОРОВЬЕ, {NAME}!",
        "ИДЕАЛЬНЫЙ РАЗЛИВ, {NAME}!",
      ],
      bad: [
        "НЕ РАЗЛЕЙ ПЕНУ, {NAME}!",
        "ЕЩЕ ПО ПИВКУ, {NAME}!",
      ],
    },
  },

  mascots: [
    {
      emoji: "🍺",
      anim: "pulse",
      quotes: ["ПЕННАЯ ВОЛНА, {NAME}!", "ЗА ТВОЁ ЗДОРОВЬЕ, {NAME}!"],
    },
  ],

  ballIndicator: {
    style: "proleague-broadcast",
    custom: {
      frameBg: "bg-[#241305]/95",
      frameBorder: "border-amber-500",
      closedCls: "bg-gradient-to-br from-amber-600 to-emerald-600 border-amber-300 text-white scale-105",
      missCls: "bg-slate-900 border-slate-700 text-slate-400",
      aimCls: "bg-amber-900 border-emerald-400 text-emerald-300 animate-pulse",
      readyCls: "bg-slate-950 border-amber-500/35 text-amber-200/45",
      closedIcon: "🍺",
      missIcon: "💨",
      aimIcon: "🎯",
      label: "🍺 PUB",
      labelColor: "text-amber-300",
      shape: "rounded-xl",
    },
  },

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "pub_cheer",
    reverbMix: 0.28,
    rhythmStyle: "folk",
    tempoBpm: 118,
    scale: Array.of(196, 246.94, 293.66, 392, 440, 493.88, 587.33, 783.99),
  },
};

export default beer_pub_theme;