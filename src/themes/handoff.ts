/**
 * ═══ ТЕМА BoWSys v5.33+ · «Арена» (Американский Футбол ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const handoff_theme: ThemePlugin = {
  id: "handoff",
  name: "Арена",
  category: "sport",
  genre: "Амер. футбол",
  styleLabel: "ULTRA+",
  emoji: "🏈",
  previewBg: "linear-gradient(135deg,#064E3B 0%,#15803D 55%,#FBBF24 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#0C7C3F] via-[#15803D] to-[#064E3B]",
    headerBg: "bg-[#064E3B]/95 text-white border-b-4 border-[#FBBF24]",
    accent: "bg-[#FBBF24]",
    accentText: "text-[#FCD34D]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#064E3B]/90",
    cardBorder: "border-[#FBBF24]/55 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#FEF3C7]",
    tableHeaderBg: "bg-[#FBBF24]/22",
    tableRowHover: "hover:bg-[#FBBF24]/15",
    tableRowActive: "bg-[#FBBF24]/30 border-l-4 border-[#DC2626]",
    timerBg: "bg-[#DC2626]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#064E3B]",
    tickerText: "text-[#FEF3C7]",
    glowColor: "rgba(251,191,36,0.24)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--handoff",
    customCss: `.tv-theme-handoff{background:#064E3B}\n.tv-theme-handoff td[data-active-frame="true"]{background:rgba(251,191,36,.18);box-shadow:inset 0 0 0 1.5px #FBBF24}\n.tv-theme-handoff [data-pin-state="fallen"]{animation:hoPinTd .45s ease-out 1}\n.tv-theme-fx--handoff{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}\n[data-quality="1"] .tv-theme-fx--handoff{display:none!important}\n[data-quality="2"] .tv-theme-fx--handoff{border:3px solid #15803D8c}\n[data-quality="3"] .tv-theme-fx--handoff{border:3px solid #FBBF24a6;background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.18) 0px,rgba(255,255,255,.18) 2px,transparent 2px,transparent 64px),radial-gradient(3px 3px at 20% 40%,#fde047 62%,transparent 76%),radial-gradient(3px 3px at 72% 72%,#fff 62%,transparent 76%);background-size:256px 256px;opacity:.45}\n[data-quality="4"] .tv-theme-fx--handoff,[data-quality="5"] .tv-theme-fx--handoff,[data-quality="6"] .tv-theme-fx--handoff{border:3px solid #FBBF24d9;background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.22) 0px,rgba(255,255,255,.22) 2px,transparent 2px,transparent 64px),radial-gradient(4px 4px at 18% 38%,#fef9c3 45%,#fde047 70%,transparent 80%),radial-gradient(4px 4px at 70% 70%,#fff 45%,#f97316 70%,transparent 80%);background-size:256px 256px;opacity:.5}\n[data-quality="4"] .tv-theme-fx--handoff::before,[data-quality="5"] .tv-theme-fx--handoff::before,[data-quality="6"] .tv-theme-fx--handoff::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 18px at 10% 18%,#fef9c3 24%,#fbbf24 62%,transparent 78%),radial-gradient(4px 5px at 28% 58%,#fff 28%,#f97316 66%,transparent 78%),radial-gradient(3px 20px at 46% 28%,#fef9c3 24%,#dc2626 62%,transparent 78%),radial-gradient(4px 5px at 64% 74%,#fde047 28%,#fbbf24 66%,transparent 78%),radial-gradient(3px 18px at 80% 22%,#fef9c3 24%,#f97316 62%,transparent 78%),radial-gradient(3.5px 4px at 92% 62%,#fff 28%,#dc2626 66%,transparent 78%);background-size:256px 256px;opacity:.62;animation:hoA 3.6s linear infinite}\n[data-quality="5"] .tv-theme-fx--handoff,[data-quality="6"] .tv-theme-fx--handoff{border:4px solid #FBBF24}\n[data-quality="5"] .tv-theme-fx--handoff::after,[data-quality="6"] .tv-theme-fx--handoff::after{content:"";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(22px 3px at 16% 26%,#fff 26%,#FBBF24 62%,transparent 76%),radial-gradient(18px 2.5px at 38% 68%,#fef9c3 28%,#DC2626 64%,transparent 76%),radial-gradient(24px 3px at 60% 22%,#fff 26%,#FBBF24 62%,transparent 76%),radial-gradient(18px 2.5px at 82% 64%,#fef9c3 28%,#f97316 64%,transparent 76%);background-size:256px 256px;opacity:.52;animation:hoB 5.4s ease-in-out infinite alternate}\n[data-quality="4"].tv-theme-handoff::after,[data-quality="5"].tv-theme-handoff::after,[data-quality="6"].tv-theme-handoff::after{content:"🏈 TOUCHDOWN! ЗАЧЁТНАЯ ЗОНА! 🔥";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:8px;background:linear-gradient(90deg,#064E3B,#15803D,#B45309);border:3px solid #FBBF24;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:hoBanner 18s ease-in-out infinite}\n@keyframes hoA{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}\n@keyframes hoB{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}\n@keyframes hoBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}\n@keyframes hoPinTd{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(5px,-5px,0) rotate(16deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.4}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#0C7C3F] via-[#15803D] to-[#064E3B]",
    textClass: "text-[#FCD34D]",
    ballClass: "bg-white/15 border-2 border-current",
    emoji: "🏈",
    phase2: "К БОЮ ГОТОВ! ТАЧДАУН ЖДЁТ!",
    cta: "Прорвись в зачётную зону!",
  },

  standby: {
    color: "#fbbf24",
    rgb: "251,191,36",
    second: "#10b981",
    gradient: "from-amber-200 via-yellow-400 to-emerald-400",
  },

  welcome: {
    title: "К БОЮ ГОТОВ · ЗАЧЁТНАЯ ЗОНА ЖДЁТ!",
    subtitle: "Розыгрыш начинается · Прорвись через все 10 кеглей на тачдаун!",
    badge: "🏈 SUPER BOWL · ARENA",
    borderColor: "#FBBF24",
    glowColor: "rgba(251,191,36,0.75)",
    emojis: ["🏈", "🏆", "🔥", "🏃"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#0C7C3F] via-[#15803D] to-[#064E3B]",
    trophy: "🏆",
    title: "ТАЧДАУН! МАТЧ ЗАВЕРШЁН!",
    subtitle: "ПОБЕДНЫЙ ПРОРЫВ В ЗАЧЁТНУЮ ЗОНУ!",
    winnerBadge: "🏈 MVP МАТЧА",
    titleClass: "text-[#FCD34D]",
  },

  banners: {
    border: "#fbbf24",
    glow: "rgba(251,191,36,0.8)",
    badge: "🏈 Арена ULTRA+",
    anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#064E3B] via-[#15803D] to-[#B45309]",
      border: "border-[#FBBF24]",
      text: "text-white",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🏈", "🔥", "🏆", "🎉", "💥"],
      DOUBLE: ["🏈", "🔥", "⚡"],
      TRIPLE: ["🏆", "🏈", "🔥", "🏃"],
      TURKEY: ["👑", "🏈", "🔥", "🏆", "🎉"],
      QUAD: ["🏆", "👑", "🏈", "🔥"],
      FIVE_PLUS: ["🌟", "👑", "🏈", "🏆"],
      PERFECT: ["👑", "💎", "🏈", "🌟", "🏆"],
      SPARE: ["🏈", "⚡", "✨", "👏"],
      SPLIT: ["🔀", "🏈", "🏃"],
      FOUL: ["🚩", "⚠️", "🏈"],
      GUTTER: ["💨", "🚩", "🏈"],
      MISS: ["🚩", "💨", "🏈"],
      PLAYER_JOINED: ["🏈", "🏃", "🏆", "✨"],
      PLAYER_LEFT: ["👋", "🏈", "🏃"],
      PLAYER_ELIMINATED: ["🚩", "🏈", "🏟️"],
      PLAYER_LIFE_LOST: ["💔", "🚩", "⚠️"],
      _any: ["🏈", "🔥", "🏆"],
    },
    phrases: {
      good: [
        "ТАЧДАУН! {NAME} ПРОРВАЛ ВСЮ ЗАЩИТУ!",
        "МОЩНЫЙ ПАС И СТРАЙК ОТ {NAME}!",
        "ЗАЧЁТНАЯ ЗОНА ПОКОРЕНА, {NAME}!",
      ],
      bad: [
        "ТАЙМ-АУТ! СЛЕДУЮЩИЙ РОЗЫГРЫШ ЗА {NAME}!",
        "ФЛАГ СУДЬИ — ПОВТОРИ РОЗЫГРЫШ, {NAME}!",
      ],
      welcome: [
        "НОВЫЙ КВОТЕРБЕК НА ПОЛЕ — ВСТРЕЧАЕМ {NAME}!",
        "{NAME} ВЫХОДИТ НА РЕШАЮЩИЙ РОЗЫГРЫШ!",
      ],
      farewell: [
        "ОВАЦИИ СТАДИОНА ДЛЯ {NAME} · ОТЛИЧНЫЙ МАТЧ!",
        "ДО НОВОГО СЕЗОНА НА АРЕНЕ, {NAME}!",
      ],
      eliminated: [
        "ФИНАЛЬНЫЙ СВИСТОК ДЛЯ {NAME} — БРАВО ЗА БОРЬБУ!",
        "{NAME} ЗАВЕРШАЕТ ВЫСТУПЛЕНИЕ НА АРЕНЕ!",
      ],
    },
  },

  mascots: [
    { name: "Чемпион", role: "Лидер дорожки", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23064E3B%22%20stroke%3D%22%2315803D%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%2315803D%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M38%2042%20C42%2024%2078%2024%2082%2042%20Z%22%20fill%3D%22%231e293b%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpolygon%20points%3D%2244%2C28%2052%2C18%2060%2C26%2068%2C18%2076%2C28%22%20fill%3D%22%23facc15%22%2F%3E%3C%2Fsvg%3E", emoji: "🏈", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
    { name: "Снайпер", role: "Мастер страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23064E3B%22%20stroke%3D%22%2315803D%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%2315803D%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M36%2048%20C38%2022%2082%2022%2084%2048%20Z%22%20fill%3D%22%237c2d12%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2242%22%20y%3D%2246%22%20width%3D%2236%22%20height%3D%227%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%2F%3E%3C%2Fsvg%3E", emoji: "🏈", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
    { name: "Капитан", role: "Звезда клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23064E3B%22%20stroke%3D%22%2315803D%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%2315803D%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M38%2042%20C42%2024%2078%2024%2082%2042%20Z%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E", emoji: "🏈", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
    { name: "Талисман", role: "Душа команды", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23064E3B%22%20stroke%3D%22%2315803D%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%2315803D%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M36%2044%20C40%2022%2080%2022%2084%2044%20Z%22%20fill%3D%22%23ca8a04%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
  ],

  ballIndicator: {
    style: "handoff-yards",
    custom: {
      frameBg: "bg-[#064E3B]/95",
      frameBorder: "border-[#FBBF24]",
      closedCls: "bg-[#FBBF24] border-white text-[#064E3B] scale-105",
      missCls: "bg-[#04392b] border-[#DC2626] text-[#fca5a5]",
      aimCls: "bg-[#DC2626] border-white text-white animate-pulse",
      readyCls: "bg-[#032b20] border-[#FBBF24]/35 text-[#FEF3C7]/55",
      bonusCls: "bg-gradient-to-br from-[#FBBF24] via-[#DC2626] to-[#15803D] border-white text-white scale-105",
      closedIcon: "🔥",
      missIcon: "🚩",
      aimIcon: "🏈",
      bonusIcon: "🏆",
      label: "🏈 DOWN",
      labelColor: "text-[#FCD34D]",
      shape: "rounded-lg",
    },
  },

  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#15803D",
    stripeColor: "#DC2626",
    numberColor: "#064E3B",
    fallenFill: "#064E3B",
    fallenStroke: "#FBBF24",
    fallenNumberColor: "#FCD34D",
    deckBorder: "rgba(251,191,36,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(21,128,61,0.32), rgba(251,191,36,0.38))",
    strikeText: "🏈 ТАЧДАУН! СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "sawtooth",
    subWave: "triangle",
    fx: "stadium_horn",
    reverbMix: 0.20,
    rhythmStyle: "royal",
    tempoBpm: 126,
    scale: Array.of(261.63, 329.63, 392.0, 493.88, 523.25, 659.25, 783.99, 987.77),
    strikeJingle: {
      notes: [261.63, 392.0, 523.25, 659.25, 987.77, 659.25, 523.25, 392.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sawtooth",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [261.63, 493.88, 659.25, 987.77, 659.25, 493.88, 261.63, 392.0, 523.25, 783.99, 987.77, 783.99, 523.25, 392.0, 261.63, 493.88, 659.25, 987.77, 329.63, 987.77, 659.25, 493.88, 261.63, 392.0, 523.25, 659.25, 987.77, 329.63, 987.77, 659.25, 523.25, 392.0],
      durs: [0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.42],
      wave: "sawtooth",
    },
    missJingle: {
      notes: [493.88, 392.0, 329.63, 261.63],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "triangle",
    },
    bgLoop: {
      notes: [261.63, 493.88, 659.25, 987.77, 659.25, 493.88, 261.63, 392.0, 523.25, 783.99, 987.77, 783.99, 523.25, 392.0, 261.63, 493.88],
      bass: [130.81, 246.94, 329.62, 493.88, 329.62, 246.94, 130.81, 196.0, 261.62, 392.0, 493.88, 392.0, 261.62, 196.0, 130.81, 246.94],
      stepMs: 190,
      wave: "sawtooth",
    },
    sfx: {
      strike: "handoff_strike",
      spare: "handoff_spare",
      miss: "handoff_miss",
      foul: "handoff_foul",
    },
  },
};

export default handoff_theme;
