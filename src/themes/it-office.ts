/**
 * ═══ ТЕМА BoWSys v5.33+ · «Айти Офис» (Терминал Разработчика ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const it_office_theme: ThemePlugin = {
  id: "it-office",
  name: "Айти Офис",
  category: "cyber",
  genre: "IT и Офис",
  styleLabel: "ULTRA+",
  emoji: "💻",
  previewBg: "linear-gradient(135deg,#030d08 0%,#065f46 52%,#f59e0b 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#030d08] via-[#06170f] to-[#0a0f1e]",
    headerBg: "bg-[#04120b]/95 text-emerald-50 border-b-2 border-emerald-500",
    accent: "bg-gradient-to-r from-emerald-600 to-amber-400",
    accentText: "text-emerald-300",
    accentGlow: "shadow-none",
    cardBg: "bg-[#051510]/90",
    cardBorder: "border-emerald-500/50 border-2",
    textPrimary: "text-slate-50",
    textSecondary: "text-emerald-200/85",
    tableHeaderBg: "bg-emerald-900/30",
    tableRowHover: "hover:bg-emerald-500/15",
    tableRowActive: "bg-emerald-600/20 border-l-4 border-amber-400",
    timerBg: "bg-emerald-600",
    timerBorder: "border-amber-300",
    timerText: "text-white",
    tickerBg: "bg-[#04140c]",
    tickerText: "text-emerald-300",
    glowColor: "rgba(52,211,153,0.25)",
    fontFamily: "font-mono font-bold",
    fxClass: "tv-theme-fx--it-office",
    customCss: `.tv-theme-it-office{background:#030d08}\n.tv-theme-it-office td[data-active-frame="true"]{background:rgba(52,211,153,.16);box-shadow:inset 0 0 0 1.5px #fbbf24}\n.tv-theme-it-office [data-pin-state="fallen"]{animation:itoPinDeploy .42s steps(2,end) 1}\n.tv-theme-fx--it-office{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}\n[data-quality="1"] .tv-theme-fx--it-office{display:none!important}\n[data-quality="2"] .tv-theme-fx--it-office{border:3px solid rgba(52,211,153,.5)}\n[data-quality="3"] .tv-theme-fx--it-office{border:3px solid rgba(245,158,11,.6);background-image:radial-gradient(18px 12px at 16% 22%,transparent 58%,#34d399 62%,#34d399 70%,transparent 74%),radial-gradient(16px 10px at 56% 66%,transparent 58%,#f59e0b 62%,#f59e0b 70%,transparent 74%),radial-gradient(14px 4px at 86% 30%,#fbbf24 65%,transparent 76%);background-size:256px 256px;opacity:.45}\n[data-quality="4"] .tv-theme-fx--it-office,[data-quality="5"] .tv-theme-fx--it-office,[data-quality="6"] .tv-theme-fx--it-office{border:3px solid rgba(52,211,153,.8);background-image:radial-gradient(22px 14px at 14% 20%,transparent 58%,#34d399 62%,#065f46 70%,transparent 74%),radial-gradient(18px 12px at 46% 68%,transparent 58%,#fbbf24 62%,#b45309 70%,transparent 74%),radial-gradient(24px 16px at 78% 28%,transparent 58%,#6ee7b7 62%,#065f46 70%,transparent 74%),radial-gradient(16px 4px at 90% 76%,#fde68a 35%,#d97706 72%,transparent 80%);background-size:256px 256px;opacity:.48}\n[data-quality="4"] .tv-theme-fx--it-office::before,[data-quality="5"] .tv-theme-fx--it-office::before,[data-quality="6"] .tv-theme-fx--it-office::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(2.5px 26px at 10% 16%,#a7f3d0 30%,#065f46 70%,transparent 78%),radial-gradient(20px 13px at 26% 56%,transparent 58%,#6ee7b7 62%,#065f46 70%,transparent 74%),radial-gradient(2.5px 30px at 44% 26%,#fde68a 30%,#92400e 70%,transparent 78%),radial-gradient(18px 12px at 62% 72%,transparent 58%,#fbbf24 62%,#78350f 70%,transparent 74%),radial-gradient(2.5px 24px at 80% 20%,#a7f3d0 30%,#065f46 70%,transparent 78%),radial-gradient(22px 4px at 92% 60%,#fde68a 30%,#b45309 68%,transparent 76%);background-size:256px 256px;opacity:.6;animation:itoScroll 3.6s linear infinite}\n[data-quality="5"] .tv-theme-fx--it-office,[data-quality="6"] .tv-theme-fx--it-office{border:4px solid #34d399}\n[data-quality="5"] .tv-theme-fx--it-office::after,[data-quality="6"] .tv-theme-fx--it-office::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:linear-gradient(90deg,transparent 44%,rgba(251,191,36,.85) 47%,rgba(52,211,153,.85) 50%,transparent 53%),radial-gradient(16px 10px at 32% 66%,transparent 58%,#34d399 62%,#065f46 70%,transparent 74%),radial-gradient(18px 2.5px at 52% 16%,#fde68a 30%,#b45309 62%,transparent 75%),radial-gradient(15px 10px at 70% 60%,transparent 58%,#fbbf24 62%,#92400e 70%,transparent 74%),radial-gradient(16px 2.5px at 86% 28%,#a7f3d0 30%,#065f46 62%,transparent 75%),radial-gradient(14px 4px at 94% 78%,#fff 30%,#34d399 65%,transparent 76%);background-size:256px 256px;opacity:.55;animation:itoType 3s ease-in-out infinite alternate}\n[data-quality="5"].tv-theme-it-office::after,[data-quality="6"].tv-theme-it-office::after{content:"💻 АЙТИ-ОФИС · БИЛД ПРОШЁЛ ТЕСТЫ! 🚀";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#064e3b,#059669,#b45309);border:2px solid #fcd34d;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:itoBanner 18s ease-in-out infinite}\n@keyframes itoScroll{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}\n@keyframes itoType{0%{transform:translate3d(-28px,-14px,0)}100%{transform:translate3d(28px,14px,0)}}\n@keyframes itoBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}\n@keyframes itoPinDeploy{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(-5px,2px,0) skewX(-16deg) scale(.86);opacity:.8}100%{transform:translate3d(0,0,0) skewX(-10deg) scale(.75);opacity:.38}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#030d08] via-[#06170f] to-[#0a0f1e]",
    textClass: "text-emerald-300",
    ballClass: "bg-emerald-500/20 border-2 border-amber-400/60",
    emoji: "💻",
    phase2: "СБОРКА ЗАВЕРШЕНА, СЕРВЕР ЗАПУЩЕН!",
    cta: "Деплой кеглей начался — не словь баг!",
  },

  standby: {
    color: "#34d399",
    rgb: "52,211,153",
    second: "#f59e0b",
    gradient: "from-emerald-400 via-emerald-300 to-amber-400",
  },

  welcome: {
    title: "СБОРКА ЗАВЕРШЕНА · ЗАПУСК В ПРОД!",
    subtitle: "Все тесты зелёные · Закрой все 10 тасков одним релизом!",
    badge: "💻 IT-ОФИС · DEPLOY",
    borderColor: "#34d399",
    glowColor: "rgba(52,211,153,0.75)",
    emojis: ["💻", "🚀", "✅", "⌨️"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#030d08] via-[#06170f] to-[#0a0f1e]",
    trophy: "🏆",
    title: "РЕЛИЗ УСПЕШЕН · 100% ПОКРЫТИЕ!",
    subtitle: "КОД СКОМПИЛИРОВАН, ТЕСТЫ ЗЕЛЁНЫЕ!",
    winnerBadge: "💻 SENIOR BOWLER",
    titleClass: "text-emerald-300",
  },

  banners: {
    border: "#34d399",
    glow: "rgba(52,211,153,0.75)",
    anim: "spark",
    badge: "💻 Айти Офис ULTRA+",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#04120b] via-[#065f46] to-[#92400e]",
      border: "border-emerald-300",
      text: "text-emerald-50",
      font: "font-mono font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🚀", "💻", "✅", "🔥", "⚡"],
      DOUBLE: ["✅", "✅", "🚀"],
      TRIPLE: ["🚀", "💻", "✅", "🔥"],
      TURKEY: ["👑", "🚀", "💻", "🏆", "✅"],
      QUAD: ["🚀", "👑", "💻", "✅"],
      FIVE_PLUS: ["🌟", "👑", "🚀", "💻"],
      PERFECT: ["💎", "🏆", "✅", "🌟", "👑"],
      SPARE: ["🛠️", "✅", "💚", "💻"],
      SPLIT: ["🔀", "💻", "🛠️"],
      FOUL: ["🐛", "🚫", "❌"],
      GUTTER: ["💨", "🐛", "💻"],
      MISS: ["🐛", "💨", "⌨️"],
      PLAYER_JOINED: ["💻", "🚀", "✅", "✨"],
      PLAYER_LEFT: ["👋", "💻", "✅"],
      PLAYER_ELIMINATED: ["🐛", "❌", "💻"],
      PLAYER_LIFE_LOST: ["💔", "🐛", "⚠️"],
      _any: ["💻", "⌨️", "✅"],
    },
    phrases: {
      good: [
        "ЗАПУСК В ПРОД ОТ {NAME}!",
        "СТРАЙК БЕЗ БАГОВ ОТ {NAME}!",
        "{NAME} ЗАКОММИТИЛ ШЕДЕВР!",
        "КОД {NAME} ПРОШЁЛ ПРОВЕРКУ!",
        "СУПЕР-УДАР ОТ {NAME} ПРОШЁЛ!",
      ],
      bad: [
        "{NAME} ПОЙМАЛ БАГ НА ПРОДЕ!",
        "ТЕСТЫ УПАЛИ, {NAME}!",
        "{NAME}, ТЕБЯ ПИНГАНУЛ ДЕДЛАЙН!",
        "ОШИБКА 500, {NAME}! ПЕРЕЗАПУСК!",
      ],
      welcome: [
        "НОВЫЙ РАЗРАБОТЧИК В РЕПОЗИТОРИИ — {NAME}!",
        "GIT PULL ВЫПОЛНЕН · ДОБРО ПОЖАЛОВАТЬ, {NAME}!",
      ],
      farewell: [
        "РЕЛИЗ ЗАКРЫТ · ОТЛИЧНЫЙ СПРИНТ, {NAME}!",
        "ДО СЛЕДУЮЩЕГО СТЕНДАПА, {NAME}!",
      ],
      eliminated: [
        "ЗАДАЧА ДЛЯ {NAME} ЗАКРЫТА · СПАСИБО ЗА СПРИНТ!",
        "{NAME} ЗАВЕРШАЕТ ТЕСТИРОВАНИЕ!",
      ],
    },
  },

  mascots: [
    { name: "Чемпион", role: "Лидер дорожки", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23030d08%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%23065f46%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M38%2042%20C42%2024%2078%2024%2082%2042%20Z%22%20fill%3D%22%231e293b%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpolygon%20points%3D%2244%2C28%2052%2C18%2060%2C26%2068%2C18%2076%2C28%22%20fill%3D%22%23facc15%22%2F%3E%3C%2Fsvg%3E", emoji: "💻", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
    { name: "Снайпер", role: "Мастер страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23030d08%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%23065f46%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M36%2048%20C38%2022%2082%2022%2084%2048%20Z%22%20fill%3D%22%237c2d12%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2242%22%20y%3D%2246%22%20width%3D%2236%22%20height%3D%227%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%2F%3E%3C%2Fsvg%3E", emoji: "💻", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
    { name: "Капитан", role: "Звезда клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23030d08%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%23065f46%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M38%2042%20C42%2024%2078%2024%2082%2042%20Z%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E", emoji: "💻", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
    { name: "Талисман", role: "Душа команды", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23030d08%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%23065f46%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M36%2044%20C40%2022%2080%2022%2084%2044%20Z%22%20fill%3D%22%23ca8a04%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E", emoji: "🚀", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
  ],

  ballIndicator: {
    style: "it-commits",
    custom: {
      frameBg: "bg-[#04120b]/95",
      frameBorder: "border-emerald-400",
      closedCls: "bg-gradient-to-br from-emerald-600 to-amber-400 border-emerald-300 text-slate-950 scale-105",
      missCls: "bg-slate-900 border-slate-700 text-slate-400",
      aimCls: "bg-emerald-900/90 border-amber-300 text-amber-200 animate-pulse",
      readyCls: "bg-slate-950 border-emerald-500/45 text-emerald-200/55",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-emerald-400 to-cyan-400 border-white text-slate-950 scale-105",
      closedIcon: "✅",
      missIcon: "🐛",
      aimIcon: "⌨️",
      bonusIcon: "🚀",
      label: "💻 DEV",
      labelColor: "text-emerald-300",
      shape: "rounded-xl",
    },
  },

  pinDeck: {
    standFill: "#ecfdf5",
    standStroke: "#34d399",
    stripeColor: "#f59e0b",
    numberColor: "#030d08",
    fallenFill: "#051510",
    fallenStroke: "#059669",
    fallenNumberColor: "#6ee7b7",
    deckBorder: "rgba(52,211,153,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(16,185,129,0.3), rgba(245,158,11,0.35))",
    strikeText: "💻 ЗАПУСК БЕЗ БАГОВ!",
    fallEffect: "glitch",
  },

  audio: {
    leadWave: "square",
    subWave: "triangle",
    fx: "matrix_blip",
    reverbMix: 0.20,
    rhythmStyle: "arcade",
    tempoBpm: 118,
    scale: Array.of(261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25),
    strikeJingle: {
      notes: [261.63, 329.63, 440.0, 523.25, 659.25, 523.25, 440.0, 329.63],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "square",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [261.63, 392.0, 523.25, 659.25, 523.25, 392.0, 261.63, 329.63, 440.0, 587.33, 659.25, 587.33, 440.0, 329.63, 261.63, 392.0, 523.25, 659.25, 293.66, 659.25, 523.25, 392.0, 261.63, 329.63, 440.0, 523.25, 659.25, 293.66, 659.25, 523.25, 440.0, 329.63],
      durs: [0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.42],
      wave: "square",
    },
    missJingle: {
      notes: [392.0, 329.63, 293.66, 261.63],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "triangle",
    },
    bgLoop: {
      notes: [261.63, 392.0, 523.25, 659.25, 523.25, 392.0, 261.63, 329.63, 440.0, 587.33, 659.25, 587.33, 440.0, 329.63, 261.63, 392.0],
      bass: [130.81, 196.0, 261.62, 329.62, 261.62, 196.0, 130.81, 164.81, 220.0, 293.67, 329.62, 293.67, 220.0, 164.81, 130.81, 196.0],
      stepMs: 203,
      wave: "square",
    },
    sfx: {
      strike: "it-office_strike",
      spare: "it-office_spare",
      miss: "it-office_miss",
      foul: "it-office_foul",
    },
  },
};

export default it_office_theme;
