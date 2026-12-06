import type { ThemePlugin } from "./types";

const kuban_theme: ThemePlugin = {
  id: "kuban",
  name: "Кубань",
  category: "sport",
  genre: "Кубань",
  styleLabel: "ULTRA+",
  emoji: "🌻",
  previewBg: "linear-gradient(135deg, #0369a1 0%, #f59e0b 55%, #be123c 100%)",

  board: {
    bg: "bg-gradient-to-b from-[#075985] via-[#0369a1] to-[#78350f]",
    headerBg: "bg-[#0c4a6e]/95 text-white border-b-2 border-[#fbbf24]",
    accent: "bg-gradient-to-r from-[#f59e0b] to-[#be123c]",
    accentText: "text-[#fde047]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#0c4a6e]/90",
    cardBorder: "border-[#fbbf24]/55 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#fef08a]",
    tableHeaderBg: "bg-[#be123c]/45",
    tableRowHover: "hover:bg-[#fbbf24]/15",
    tableRowActive: "bg-[#f59e0b]/35 border-l-4 border-[#fde047]",
    timerBg: "bg-[#be123c]",
    timerBorder: "border-[#fde047]",
    timerText: "text-[#fef08a]",
    tickerBg: "bg-[#78350f]",
    tickerText: "text-[#fde047]",
    glowColor: "rgba(251,191,36,0.26)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--kuban",
    customCss: `.tv-theme-kuban{background:#075985}
.tv-theme-fx--kuban{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
/* Уровень 1 (Эконом): отключение всех эффектов */
[data-quality="1"] .tv-theme-fx--kuban{display:none!important}
/* Уровень 2 (Базовый): статичный золотой контур Кубани */
[data-quality="2"] .tv-theme-fx--kuban{border:3px solid rgba(251,191,36,.58)}
/* Уровень 3 (Стандарт): золотые колосья и лазурные блики (POT-тайл 256x256) */
[data-quality="3"] .tv-theme-fx--kuban{border:3px solid rgba(56,189,248,.68);background-image:radial-gradient(3.5px 16px at 18% 24%,#fde047 65%,transparent 76%),radial-gradient(3.5px 16px at 54% 68%,#38bdf8 65%,transparent 76%),radial-gradient(3px 14px at 84% 32%,#fb7185 65%,transparent 76%);background-size:256px 256px;opacity:.45}
/* Уровень 4 (Высокий): восходящие золотые колосья пшеницы и лучи солнца (::before, 3x24px, GPU translate3d) */
[data-quality="4"] .tv-theme-fx--kuban,[data-quality="5"] .tv-theme-fx--kuban,[data-quality="6"] .tv-theme-fx--kuban{border:3px solid rgba(251,191,36,.85);background-image:radial-gradient(4px 18px at 14% 20%,#fff 28%,#fde047 68%,transparent 78%),radial-gradient(4px 18px at 46% 68%,#fff 28%,#38bdf8 68%,transparent 78%),radial-gradient(3.5px 16px at 78% 28%,#fef08a 32%,#f59e0b 70%,transparent 80%),radial-gradient(3.5px 16px at 88% 78%,#fecdd3 35%,#e11d48 70%,transparent 80%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--kuban::before,[data-quality="5"] .tv-theme-fx--kuban::before,[data-quality="6"] .tv-theme-fx--kuban::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3.5px 24px at 10% 18%,#fff 24%,#fde047 64%,transparent 78%),radial-gradient(4px 22px at 28% 58%,#fef08a 28%,#f59e0b 66%,transparent 78%),radial-gradient(3.5px 26px at 46% 28%,#fff 24%,#fbbf24 64%,transparent 78%),radial-gradient(4px 22px at 64% 74%,#fecdd3 28%,#e11d48 66%,transparent 78%),radial-gradient(3.5px 24px at 80% 22%,#fff 24%,#fde047 64%,transparent 78%),radial-gradient(4px 20px at 92% 62%,#fff 28%,#f59e0b 66%,transparent 78%);background-size:256px 256px;opacity:.65;animation:kbnWheatRise 3.4s linear infinite}
/* Уровень 5 и 6 (ULTRA+): встречный лазурный бриз Чёрного моря (::after, 26x2.5px) + периодический баннер */
[data-quality="5"] .tv-theme-fx--kuban,[data-quality="6"] .tv-theme-fx--kuban{border:4px solid #fde047}
[data-quality="5"] .tv-theme-fx--kuban::after,[data-quality="6"] .tv-theme-fx--kuban::after{content:"";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(26px 2.5px at 16% 24%,#fff 24%,#38bdf8 64%,transparent 76%),radial-gradient(22px 2.5px at 34% 68%,#fef08a 28%,#f59e0b 66%,transparent 76%),radial-gradient(28px 3px at 52% 18%,#fff 24%,#0ea5e9 64%,transparent 76%),radial-gradient(22px 2.5px at 70% 62%,#fecdd3 28%,#e11d48 66%,transparent 76%),radial-gradient(26px 2.5px at 86% 30%,#fff 24%,#38bdf8 64%,transparent 76%),radial-gradient(20px 2px at 94% 78%,#fff 28%,#fde047 66%,transparent 76%);background-size:256px 256px;opacity:.55;animation:kbnSeaBreeze 3.8s linear infinite}
[data-quality="4"].tv-theme-kuban::after,[data-quality="5"].tv-theme-kuban::after,[data-quality="6"].tv-theme-kuban::after{content:"🌻 КУБАНЬ ЧЕМПИОН · ЮЖНЫЙ ДРАЙВ! ☀️";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#0369a1,#d97706,#be123c);border:2px solid #fde047;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:kbnBannerSlide 18s ease-in-out infinite}
@keyframes kbnWheatRise{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes kbnSeaBreeze{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}
@keyframes kbnBannerSlide{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-b from-[#075985] via-[#0369a1] to-[#78350f]",
    textClass: "text-[#fde047]",
    ballClass: "bg-[#f59e0b]/25 border-2 border-[#fde047]/70",
    emoji: "🌻",
    phase2: "ЩЕДРЫЙ КРАЙ · ВРЕМЯ ПОБЕЖДАТЬ!",
    cta: "Сделай свой казачий удар по кеглям!",
  },

  standby: {
    color: "#fbbf24",
    rgb: "251,191,36",
    second: "#38bdf8",
    gradient: "from-sky-300 via-amber-300 to-rose-500",
  },

  postGame: {
    bg: "bg-gradient-to-b from-[#075985] via-[#0369a1] to-[#78350f]",
    trophy: "🌻",
    title: "СЛАВА КУБАНИ — ПОБЕДА!",
    subtitle: "ЩЕДРЫЙ УРОЖАЙ СТРАЙКОВ!",
    winnerBadge: "🌻 АТАМАН ДОРОЖКИ",
    titleClass: "text-[#fde047]",
  },

  banners: {
    border: "#fbbf24",
    glow: "rgba(251,191,36,0.75)",
    anim: "spark",
    badge: "🌻 Кубань · Золотой Колос",
    emojis: {
      STRIKE: ["🌻", "🌾", "☀️", "🏆"],
      SPARE: ["🌾", "✨", "🌻"],
      TURKEY: ["👑", "🌻", "☀️", "🏆"],
      PERFECT: ["👑", "💎", "🌻", "☀️"],
      FOUL: ["⚠️", "🚫"],
      _any: ["🌻", "🌾"],
    },
    phrases: {
      good: [
        "КАЗАЧИЙ РАЗМАХ У {NAME}!",
        "ЩЕДРЫЙ УРОЖАЙ СТРАЙКОВ, {NAME}!",
        "ЮЖНОЕ СОЛНЦЕ СВЕТИТ ДЛЯ {NAME}!",
      ],
      bad: [
        "НЕ ВЕШАЙ ЧУБ, {NAME} — СЛЕДУЮЩИЙ В ЦЕЛЬ!",
        "СОЛНЦЕ КУБАНИ ПОМОЖЕТ, {NAME}!",
      ],
    },
  },

  mascots: [
    {
      emoji: "🌻",
      anim: "pulse",
      quotes: ["КАЗАЧИЙ РАЗМАХ У {NAME}!", "ЩЕДРЫЙ УРОЖАЙ СТРАЙКОВ, {NAME}!"],
    },
  ],

  ballIndicator: {
    style: "kuban-sunflowers",
    custom: {
      frameBg: "bg-[#0c4a6e]/95",
      frameBorder: "border-[#fbbf24]",
      closedCls: "bg-gradient-to-br from-[#f59e0b] to-[#be123c] border-[#fde047] text-white scale-105",
      missCls: "bg-slate-900 border-slate-700 text-slate-300",
      aimCls: "bg-[#0369a1] border-[#fde047] text-[#fde047] animate-pulse",
      readyCls: "bg-[#082f49] border-[#38bdf8]/45 text-sky-200/65",
      closedIcon: "🌻",
      missIcon: "💨",
      aimIcon: "☀️",
      label: "🌻 КУБАНЬ",
      labelColor: "text-[#fde047]",
      shape: "rounded-full",
    },
  },

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "wood_knock",
    reverbMix: 0.18,
    rhythmStyle: "folk",
    tempoBpm: 120,
    scale: Array.of(294, 330, 370, 440, 494, 587, 659, 880),
  },
};

export default kuban_theme;
