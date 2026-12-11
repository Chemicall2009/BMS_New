/**
 * ═══ ТЕМА BoWSys v5.33+ · «Кубань» (Золотой Колос ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const kuban_theme: ThemePlugin = {
  id: "kuban",
  name: "Кубань",
  category: "sport",
  genre: "Кубань",
  styleLabel: "ULTRA+",
  emoji: "🌻",
  previewBg: "linear-gradient(135deg,#0369a1 0%,#f59e0b 55%,#be123c 100%)",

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
    customCss: `.tv-theme-kuban{background:#075985}\n.tv-theme-kuban td[data-active-frame="true"]{background:rgba(251,191,36,.18);box-shadow:inset 0 0 0 1.5px #fde047}\n.tv-theme-kuban [data-pin-state="fallen"]{animation:kbnPinSun .48s ease-out 1}\n.tv-theme-fx--kuban{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}\n[data-quality="1"] .tv-theme-fx--kuban{display:none!important}\n[data-quality="2"] .tv-theme-fx--kuban{border:3px solid rgba(251,191,36,.58)}\n[data-quality="3"] .tv-theme-fx--kuban{border:3px solid rgba(56,189,248,.68);background-image:radial-gradient(3.5px 16px at 18% 24%,#fde047 65%,transparent 76%),radial-gradient(3.5px 16px at 54% 68%,#38bdf8 65%,transparent 76%),radial-gradient(3px 14px at 84% 32%,#fb7185 65%,transparent 76%);background-size:256px 256px;opacity:.45}\n[data-quality="4"] .tv-theme-fx--kuban,[data-quality="5"] .tv-theme-fx--kuban,[data-quality="6"] .tv-theme-fx--kuban{border:3px solid rgba(251,191,36,.85);background-image:radial-gradient(4px 18px at 14% 20%,#fff 28%,#fde047 68%,transparent 78%),radial-gradient(4px 18px at 46% 68%,#fff 28%,#38bdf8 68%,transparent 78%),radial-gradient(3.5px 16px at 78% 28%,#fef08a 32%,#f59e0b 70%,transparent 80%),radial-gradient(3.5px 16px at 88% 78%,#fecdd3 35%,#e11d48 70%,transparent 80%);background-size:256px 256px;opacity:.48}\n[data-quality="4"] .tv-theme-fx--kuban::before,[data-quality="5"] .tv-theme-fx--kuban::before,[data-quality="6"] .tv-theme-fx--kuban::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3.5px 24px at 10% 18%,#fff 24%,#fde047 64%,transparent 78%),radial-gradient(4px 22px at 28% 58%,#fef08a 28%,#f59e0b 66%,transparent 78%),radial-gradient(3.5px 26px at 46% 28%,#fff 24%,#fbbf24 64%,transparent 78%),radial-gradient(4px 22px at 64% 74%,#fecdd3 28%,#e11d48 66%,transparent 78%),radial-gradient(3.5px 24px at 80% 22%,#fff 24%,#fde047 64%,transparent 78%),radial-gradient(4px 20px at 92% 62%,#fff 28%,#f59e0b 66%,transparent 78%);background-size:256px 256px;opacity:.65;animation:kbnWheatRise 3.4s linear infinite}\n[data-quality="5"] .tv-theme-fx--kuban,[data-quality="6"] .tv-theme-fx--kuban{border:4px solid #fde047}\n[data-quality="5"] .tv-theme-fx--kuban::after,[data-quality="6"] .tv-theme-fx--kuban::after{content:"";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(26px 2.5px at 16% 24%,#fff 24%,#38bdf8 64%,transparent 76%),radial-gradient(22px 2.5px at 34% 68%,#fef08a 28%,#f59e0b 66%,transparent 76%),radial-gradient(28px 3px at 52% 18%,#fff 24%,#0ea5e9 64%,transparent 76%),radial-gradient(22px 2.5px at 70% 62%,#fecdd3 28%,#e11d48 66%,transparent 76%),radial-gradient(26px 2.5px at 86% 30%,#fff 24%,#38bdf8 64%,transparent 76%),radial-gradient(20px 2px at 94% 78%,#fff 28%,#fde047 66%,transparent 76%);background-size:256px 256px;opacity:.55;animation:kbnSeaBreeze 3.8s linear infinite}\n[data-quality="4"].tv-theme-kuban::after,[data-quality="5"].tv-theme-kuban::after,[data-quality="6"].tv-theme-kuban::after{content:"🌻 КУБАНЬ ЧЕМПИОН · ЮЖНЫЙ ДРАЙВ! ☀️";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#0369a1,#d97706,#be123c);border:2px solid #fde047;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:kbnBannerSlide 18s ease-in-out infinite}\n@keyframes kbnWheatRise{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}\n@keyframes kbnSeaBreeze{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}\n@keyframes kbnBannerSlide{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}\n@keyframes kbnPinSun{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(5px,-5px,0) rotate(16deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.4}}`,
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

  welcome: {
    title: "ДОБРО ПОЖАЛОВАТЬ НА КУБАНЬ!",
    subtitle: "Южное солнце с тобой · Собери щедрый урожай страйков!",
    badge: "🌻 КУБАНЬ · ЗОЛОТОЙ КОЛОС",
    borderColor: "#fbbf24",
    glowColor: "rgba(251,191,36,0.75)",
    emojis: ["🌻", "🌾", "☀️", "🏆"],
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
    badge: "🌻 Кубань ULTRA+",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#0c4a6e] via-[#b45309] to-[#be123c]",
      border: "border-[#fde047]",
      text: "text-white",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🌻", "🌾", "☀️", "🏆", "🔥"],
      DOUBLE: ["🌻", "🌾", "☀️"],
      TRIPLE: ["☀️", "🌻", "🌾", "🔥"],
      TURKEY: ["👑", "🌻", "☀️", "🏆", "🌾"],
      QUAD: ["🌾", "👑", "🌻", "☀️"],
      FIVE_PLUS: ["🌟", "👑", "🌻", "🏆"],
      PERFECT: ["👑", "💎", "🌻", "☀️", "🏆"],
      SPARE: ["🌾", "✨", "🌻", "☀️"],
      SPLIT: ["🌾", "🌻", "✨"],
      FOUL: ["⚠️", "🚫", "🌻"],
      GUTTER: ["💨", "🌾", "🌻"],
      MISS: ["🌤️", "💨", "🌻"],
      PLAYER_JOINED: ["🌻", "🌾", "☀️", "✨"],
      PLAYER_LEFT: ["👋", "🌻", "🌾"],
      PLAYER_ELIMINATED: ["🌾", "🌻", "☀️"],
      PLAYER_LIFE_LOST: ["💔", "🌻", "⚠️"],
      _any: ["🌻", "🌾", "☀️"],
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
      welcome: [
        "ДОБРО ПОЖАЛОВАТЬ В СТАНИЦУ ЧЕМПИОНОВ, {NAME}!",
        "С ХЛЕБОМ-СОЛЬЮ ВСТРЕЧАЕМ {NAME}!",
      ],
      farewell: [
        "ДО НОВОЙ ВСТРЕЧИ НА КУБАНИ, {NAME}!",
        "СЛАВНАЯ БЫЛА ИГРА, {NAME}!",
      ],
      eliminated: [
        "КАЗАЧИЙ ТУРНИР ДЛЯ {NAME} ЗАВЕРШЁН — БРАВО ЗА БОРЬБУ!",
        "{NAME} ПОКИДАЕТ ДОРОЖКУ С ПОЧЁТОМ!",
      ],
    },
  },

  mascots: [
    { name: "Чемпион", role: "Лидер дорожки", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%230369a1%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%23f59e0b%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M38%2042%20C42%2024%2078%2024%2082%2042%20Z%22%20fill%3D%22%231e293b%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpolygon%20points%3D%2244%2C28%2052%2C18%2060%2C26%2068%2C18%2076%2C28%22%20fill%3D%22%23facc15%22%2F%3E%3C%2Fsvg%3E", emoji: "🌻", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
    { name: "Снайпер", role: "Мастер страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%230369a1%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%23f59e0b%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M36%2048%20C38%2022%2082%2022%2084%2048%20Z%22%20fill%3D%22%237c2d12%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2242%22%20y%3D%2246%22%20width%3D%2236%22%20height%3D%227%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%2F%3E%3C%2Fsvg%3E", emoji: "🌻", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
    { name: "Капитан", role: "Звезда клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%230369a1%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%23f59e0b%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M38%2042%20C42%2024%2078%2024%2082%2042%20Z%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E", emoji: "🌻", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
    { name: "Талисман", role: "Душа команды", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%230369a1%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%23f59e0b%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M36%2044%20C40%2022%2080%2022%2084%2044%20Z%22%20fill%3D%22%23ca8a04%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E", emoji: "🌾", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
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
      bonusCls: "bg-gradient-to-br from-[#fde047] via-[#f59e0b] to-[#be123c] border-white text-white scale-105",
      closedIcon: "🌻",
      missIcon: "💨",
      aimIcon: "☀️",
      bonusIcon: "👑",
      label: "🌻 КУБАНЬ",
      labelColor: "text-[#fde047]",
      shape: "rounded-full",
    },
  },

  pinDeck: {
    standFill: "#fffbeb",
    standStroke: "#f59e0b",
    stripeColor: "#be123c",
    numberColor: "#0c4a6e",
    fallenFill: "#082f49",
    fallenStroke: "#fbbf24",
    fallenNumberColor: "#fde047",
    deckBorder: "rgba(251,191,36,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(245,158,11,0.3), rgba(190,18,60,0.35))",
    strikeText: "🌻 КАЗАЧИЙ РАЗМАХ!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "wood_knock",
    reverbMix: 0.20,
    rhythmStyle: "folk",
    tempoBpm: 120,
    scale: Array.of(294.0, 330.0, 370.0, 440.0, 494.0, 587.0, 659.0, 880.0),
    strikeJingle: {
      notes: [294.0, 370.0, 494.0, 587.0, 880.0, 587.0, 494.0, 370.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "triangle",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [294.0, 330.0, 370.0, 440.0, 494.0, 440.0, 370.0, 330.0, 294.0, 330.0, 370.0, 494.0, 587.0, 494.0, 370.0, 330.0, 294.0, 370.0, 494.0, 587.0, 880.0, 587.0, 494.0, 370.0, 294.0, 330.0, 370.0, 440.0, 494.0, 587.0, 880.0, 880.0],
      durs: [0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.42],
      wave: "triangle",
    },
    missJingle: {
      notes: [440.0, 370.0, 330.0, 294.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [294.0, 330.0, 370.0, 440.0, 494.0, 440.0, 370.0, 330.0, 294.0, 330.0, 370.0, 494.0, 587.0, 494.0, 370.0, 330.0],
      bass: [147.0, 165.0, 185.0, 220.0, 247.0, 220.0, 185.0, 165.0, 147.0, 165.0, 185.0, 247.0, 293.5, 247.0, 185.0, 165.0],
      stepMs: 200,
      wave: "triangle",
    },
    sfx: {
      strike: "kuban_strike",
      spare: "kuban_spare",
      miss: "kuban_miss",
      foul: "kuban_foul",
    },
  },
};

export default kuban_theme;
