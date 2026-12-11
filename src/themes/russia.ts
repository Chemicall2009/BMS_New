/**
 * ═══ ТЕМА BoWSys v5.33+ · «Россия» (Триколор ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const russia_theme: ThemePlugin = {
  id: "russia",
  name: "Россия",
  category: "sport",
  genre: "Патриотика",
  styleLabel: "ULTRA+",
  emoji: "🇷🇺",
  previewBg: "linear-gradient(180deg,#ffffff 0%,#0039A6 50%,#D52B1E 100%)",

  board: {
    bg: "bg-gradient-to-b from-[#f8fafc] via-[#dbeafe] to-[#fee2e2]",
    headerBg: "bg-[#0039A6]/95 text-white border-b-4 border-[#D52B1E]",
    accent: "bg-gradient-to-r from-[#0039A6] to-[#D52B1E]",
    accentText: "text-[#D52B1E]",
    accentGlow: "shadow-none",
    cardBg: "bg-white/95",
    cardBorder: "border-[#0039A6]/45 border-2",
    textPrimary: "text-[#0f172a]",
    textSecondary: "text-[#0039A6]",
    tableHeaderBg: "bg-[#0039A6]/15",
    tableRowHover: "hover:bg-[#0039A6]/10",
    tableRowActive: "bg-[#D52B1E]/15 border-l-4 border-[#D52B1E]",
    timerBg: "bg-[#D52B1E]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#0039A6]",
    tickerText: "text-white",
    glowColor: "rgba(0,57,166,0.16)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--russia",
    customCss: `.tv-theme-russia{background:#0039A6}
.tv-theme-russia td[data-active-frame="true"]{background:rgba(0,57,166,.12);box-shadow:inset 0 0 0 1.5px #D52B1E}
.tv-theme-russia [data-pin-state="fallen"]{animation:ruPinStar .48s ease-out 1}
.tv-theme-fx--russia{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--russia{display:none!important}
[data-quality="2"] .tv-theme-fx--russia{border:3px solid #0039A68c}
[data-quality="3"] .tv-theme-fx--russia{border:3px solid #D52B1Ea6;background-image:radial-gradient(3px 14px at 16% 24%,#fff 60%,transparent 76%),radial-gradient(3px 14px at 52% 66%,#0039A6 60%,transparent 76%),radial-gradient(3px 14px at 84% 32%,#D52B1E 60%,transparent 76%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--russia,[data-quality="5"] .tv-theme-fx--russia,[data-quality="6"] .tv-theme-fx--russia{border:3px solid #D52B1Ed9;background-image:radial-gradient(3.5px 18px at 14% 20%,#fff 28%,#0039A6 68%,transparent 78%),radial-gradient(3.5px 18px at 46% 66%,#fff 28%,#D52B1E 68%,transparent 78%),radial-gradient(3px 16px at 78% 28%,#fef9c3 32%,#0039A6 70%,transparent 80%),radial-gradient(3px 16px at 88% 78%,#fff 32%,#D52B1E 70%,transparent 80%);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--russia::before,[data-quality="5"] .tv-theme-fx--russia::before,[data-quality="6"] .tv-theme-fx--russia::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 22px at 10% 18%,#fff 22%,#0039A6 62%,transparent 76%),radial-gradient(4px 5px at 28% 58%,#fff 28%,#D52B1E 66%,transparent 78%),radial-gradient(3px 24px at 46% 28%,#fff 22%,#2563eb 62%,transparent 76%),radial-gradient(4px 5px at 64% 74%,#fef08a 28%,#D52B1E 66%,transparent 78%),radial-gradient(3px 22px at 80% 22%,#fff 22%,#0039A6 62%,transparent 76%),radial-gradient(3.5px 4px at 92% 62%,#fff 28%,#ef4444 66%,transparent 78%);background-size:256px 256px;opacity:.62;animation:ruA 4.4s linear infinite}
[data-quality="5"] .tv-theme-fx--russia,[data-quality="6"] .tv-theme-fx--russia{border:4px solid #D52B1E}
[data-quality="5"] .tv-theme-fx--russia::after,[data-quality="6"] .tv-theme-fx--russia::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(6px 6px at 16% 24%,#fff 26%,#facc15 62%,transparent 74%),radial-gradient(5px 5px at 34% 68%,#fff 28%,#0039A6 64%,transparent 76%),radial-gradient(6px 6px at 52% 20%,#fff 26%,#D52B1E 62%,transparent 74%),radial-gradient(5px 5px at 70% 62%,#fef08a 28%,#f59e0b 64%,transparent 76%),radial-gradient(6px 6px at 86% 32%,#fff 26%,#0039A6 62%,transparent 74%),radial-gradient(5px 5px at 94% 78%,#fff 28%,#D52B1E 64%,transparent 76%);background-size:256px 256px;opacity:.52;animation:ruB 6.2s linear infinite}
[data-quality="4"].tv-theme-russia::after,[data-quality="5"].tv-theme-russia::after,[data-quality="6"].tv-theme-russia::after{content:"🇷🇺 ВПЕРЁД, РОССИЯ! К ПОБЕДЕ! ⭐";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#0039A6,#1d4ed8,#D52B1E);border:2px solid #fff;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:ruBanner 18s ease-in-out infinite}
@keyframes ruA{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes ruB{0%{transform:translate3d(-48px,-40px,0)}100%{transform:translate3d(0,8px,0)}}
@keyframes ruBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes ruPinStar{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-6px,0) rotate(16deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.4}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-b from-[#f8fafc] via-[#dbeafe] to-[#fee2e2]",
    textClass: "text-[#D52B1E]",
    ballClass: "bg-white/60 border-2 border-[#0039A6]",
    emoji: "🇷🇺",
    phase2: "ВПЕРЁД, РОССИЯ! ДОРОЖКА ЖДЁТ!",
    cta: "Богатырский бросок к победе!",
  },

  standby: {
    color: "#0039A6",
    rgb: "0,57,166",
    second: "#D52B1E",
    gradient: "from-white via-blue-600 to-red-600",
  },

  welcome: {
    title: "ВПЕРЁД, РОССИЯ · НА СТАРТ!",
    subtitle: "Богатырская сила и точность · Покажи чемпионский результат!",
    badge: "🇷🇺 РОССИЯ · ЧЕМПИОНАТ",
    borderColor: "#0039A6",
    glowColor: "rgba(213,43,30,0.75)",
    emojis: ["🇷🇺", "⭐", "🐻", "🏆"],
  },

  postGame: {
    bg: "bg-gradient-to-b from-[#0039A6] via-[#1e3a8a] to-[#991b1b]",
    trophy: "🇷🇺",
    title: "ПОБЕДА! СЛАВА ЧЕМПИОНАМ!",
    subtitle: "БОГАТЫРСКАЯ СИЛА И ТОЧНОСТЬ!",
    winnerBadge: "🇷🇺 ЧЕМПИОН РОССИИ",
    titleClass: "text-white",
  },

  banners: {
    border: "#0039A6",
    glow: "rgba(213,43,30,0.75)",
    badge: "🇷🇺 Россия ULTRA+",
    anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#0039A6] via-[#1d4ed8] to-[#D52B1E]",
      border: "border-white",
      text: "text-white",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🇷🇺", "🐻", "⭐", "🏆", "🔥"],
      DOUBLE: ["🇷🇺", "⭐", "🔥"],
      TRIPLE: ["⭐", "🇷🇺", "🐻", "🏆"],
      TURKEY: ["👑", "🇷🇺", "⭐", "🏆", "🐻"],
      QUAD: ["⭐", "👑", "🇷🇺", "🏆"],
      FIVE_PLUS: ["🌟", "👑", "🇷🇺", "🏆"],
      PERFECT: ["👑", "💎", "🇷🇺", "🌟", "🏆"],
      SPARE: ["⭐", "🇷🇺", "✨", "👏"],
      SPLIT: ["🐻", "🇷🇺", "⭐"],
      FOUL: ["⚠️", "🚫", "🇷🇺"],
      GUTTER: ["💨", "🐻", "🇷🇺"],
      MISS: ["🐻", "💨", "🇷🇺"],
      PLAYER_JOINED: ["🇷🇺", "⭐", "🐻", "✨"],
      PLAYER_LEFT: ["👋", "🇷🇺", "⭐"],
      PLAYER_ELIMINATED: ["🐻", "🇷🇺", "⭐"],
      PLAYER_LIFE_LOST: ["💔", "🇷🇺", "⚠️"],
      _any: ["🇷🇺", "⭐", "🐻"],
    },
    phrases: {
      good: [
        "БОГАТЫРСКИЙ УДАР ОТ {NAME}!",
        "ВПЕРЁД, РОССИЯ! СТРАЙК {NAME}!",
        "СЛАВА ЧЕМПИОНУ {NAME}!",
      ],
      bad: [
        "ТОЛЬКО ВПЕРЁД, {NAME}!",
        "СОБЕРИСЬ И ПОБЕЖДАЙ, {NAME}!",
      ],
      welcome: [
        "В НАШЕЙ КОМАНДЕ ПОПОЛНЕНИЕ — ВСТРЕЧАЕМ {NAME}!",
        "ДОБРО ПОЖАЛОВАТЬ НА ДОРОЖКУ, {NAME}!",
      ],
      farewell: [
        "СПАСИБО ЗА КРАСИВУЮ ИГРУ, {NAME}!",
        "ДО НОВЫХ ПОБЕД, {NAME}!",
      ],
      eliminated: [
        "ТУРНИР ДЛЯ {NAME} ЗАВЕРШЁН — БРАВО ЗА БОРЬБУ!",
        "{NAME} ПОКИДАЕТ АРЕНУ ПОД АПЛОДИСМЕНТЫ!",
      ],
    },
  },

  mascots: [
    { name: "Чемпион", role: "Лидер дорожки", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230039A6%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%230039A6%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M38%2042%20C42%2024%2078%2024%2082%2042%20Z%22%20fill%3D%22%231e293b%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpolygon%20points%3D%2244%2C28%2052%2C18%2060%2C26%2068%2C18%2076%2C28%22%20fill%3D%22%23facc15%22%2F%3E%3C%2Fsvg%3E", emoji: "🇷🇺", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
    { name: "Снайпер", role: "Мастер страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230039A6%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%230039A6%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M36%2048%20C38%2022%2082%2022%2084%2048%20Z%22%20fill%3D%22%237c2d12%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2242%22%20y%3D%2246%22%20width%3D%2236%22%20height%3D%227%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%2F%3E%3C%2Fsvg%3E", emoji: "🇷🇺", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
    { name: "Капитан", role: "Звезда клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230039A6%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%230039A6%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M38%2042%20C42%2024%2078%2024%2082%2042%20Z%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E", emoji: "🇷🇺", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
    { name: "Талисман", role: "Душа команды", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230039A6%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%230039A6%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M36%2044%20C40%2022%2080%2022%2084%2044%20Z%22%20fill%3D%22%23ca8a04%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E", emoji: "⭐", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
  ],

  ballIndicator: {
    style: "russia-stars",
    custom: {
      frameBg: "bg-[#0039A6]/95",
      frameBorder: "border-white",
      closedCls: "bg-gradient-to-br from-white via-[#0039A6] to-[#D52B1E] border-white text-white scale-105",
      missCls: "bg-[#0f172a] border-[#0039A6] text-[#93c5fd]",
      aimCls: "bg-[#D52B1E] border-white text-white animate-pulse",
      readyCls: "bg-[#001f5c] border-white/35 text-white/55",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-[#0039A6] to-[#D52B1E] border-white text-white scale-105",
      closedIcon: "⭐",
      missIcon: "🐻",
      aimIcon: "🇷🇺",
      bonusIcon: "👑",
      label: "🇷🇺 РУСЬ",
      labelColor: "text-white",
      shape: "rounded-full",
    },
  },

  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#0039A6",
    stripeColor: "#D52B1E",
    numberColor: "#0039A6",
    fallenFill: "#dbeafe",
    fallenStroke: "#D52B1E",
    fallenNumberColor: "#1e3a8a",
    deckBorder: "rgba(0,57,166,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(0,57,166,0.28), rgba(213,43,30,0.32))",
    strikeText: "🇷🇺 БОГАТЫРСКИЙ СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "stadium_horn",
    reverbMix: 0.20,
    rhythmStyle: "royal",
    tempoBpm: 118,
    scale: Array.of(261.63, 329.63, 392.0, 523.25, 587.33, 659.25, 783.99, 1046.5),
    strikeJingle: {
      notes: [261.63, 392.0, 587.33, 659.25, 1046.5, 659.25, 587.33, 392.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "triangle",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [261.63, 392.0, 587.33, 783.99, 1046.5, 783.99, 587.33, 392.0, 261.63, 392.0, 587.33, 659.25, 1046.5, 659.25, 587.33, 392.0, 261.63, 523.25, 659.25, 1046.5, 329.63, 1046.5, 659.25, 523.25, 261.63, 392.0, 587.33, 783.99, 1046.5, 783.99, 587.33, 392.0],
      durs: [0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.42],
      wave: "triangle",
    },
    missJingle: {
      notes: [523.25, 392.0, 329.63, 261.63],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [261.63, 392.0, 587.33, 783.99, 1046.5, 783.99, 587.33, 392.0, 261.63, 392.0, 587.33, 659.25, 1046.5, 659.25, 587.33, 392.0],
      bass: [130.81, 196.0, 293.67, 392.0, 523.25, 392.0, 293.67, 196.0, 130.81, 196.0, 293.67, 329.62, 523.25, 329.62, 293.67, 196.0],
      stepMs: 203,
      wave: "triangle",
    },
    sfx: {
      strike: "russia_strike",
      spare: "russia_spare",
      miss: "russia_miss",
      foul: "russia_foul",
    },
  },
};

export default russia_theme;
