/**
 * ═══ ТЕМА BoWSys v5.33+ · «Драконий Кузнец» (Фэнтези Кузница ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const dragon_forge_theme: ThemePlugin = {
  id: "dragon-forge",
  name: "Драконий Кузнец",
  category: "games",
  genre: "Фэнтези",
  styleLabel: "ULTRA+",
  emoji: "🐉",
  previewBg: "linear-gradient(135deg,#0c0a09 0%,#ea580c 52%,#10b981 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#0c0a09] via-[#1c0e05] to-[#052014]",
    headerBg: "bg-[#140b06]/95 text-orange-50 border-b-2 border-orange-500",
    accent: "bg-gradient-to-r from-orange-600 to-emerald-500",
    accentText: "text-emerald-300",
    accentGlow: "shadow-none",
    cardBg: "bg-[#160c07]/90",
    cardBorder: "border-orange-500/50 border-2",
    textPrimary: "text-slate-50",
    textSecondary: "text-orange-300/85",
    tableHeaderBg: "bg-orange-600/20",
    tableRowHover: "hover:bg-emerald-400/15",
    tableRowActive: "bg-orange-600/25 border-l-4 border-emerald-400",
    timerBg: "bg-orange-600",
    timerBorder: "border-emerald-300",
    timerText: "text-white",
    tickerBg: "bg-[#1f0e04]",
    tickerText: "text-emerald-300",
    glowColor: "rgba(249,115,22,0.26)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--dragon-forge",
    customCss: `.tv-theme-dragon-forge{background:#0c0a09}
.tv-theme-dragon-forge td[data-active-frame="true"]{background:rgba(249,115,22,.16);box-shadow:inset 0 0 0 1.5px #34d399}
.tv-theme-dragon-forge [data-pin-state="fallen"]{animation:dfPinEmber .46s ease-out 1}
.tv-theme-fx--dragon-forge{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--dragon-forge{display:none!important}
[data-quality="2"] .tv-theme-fx--dragon-forge{border:3px solid rgba(249,115,22,.55)}
[data-quality="3"] .tv-theme-fx--dragon-forge{border:3px solid rgba(52,211,153,.65);background-image:radial-gradient(3px 3px at 18% 24%,#fbbf24 60%,transparent 72%),radial-gradient(3px 3px at 54% 68%,#34d399 60%,transparent 72%),radial-gradient(2.5px 2.5px at 84% 32%,#fb923c 60%,transparent 72%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--dragon-forge,[data-quality="5"] .tv-theme-fx--dragon-forge,[data-quality="6"] .tv-theme-fx--dragon-forge{border:3px solid rgba(52,211,153,.85);background-image:radial-gradient(4px 4px at 14% 20%,#fff 30%,#fbbf24 68%,transparent 76%),radial-gradient(4px 4px at 46% 68%,#fff 30%,#34d399 68%,transparent 76%),radial-gradient(3.5px 3.5px at 78% 28%,#fed7aa 35%,#ea580c 70%,transparent 78%),radial-gradient(3.5px 3.5px at 88% 78%,#a7f3d0 35%,#059669 70%,transparent 78%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--dragon-forge::before,[data-quality="5"] .tv-theme-fx--dragon-forge::before,[data-quality="6"] .tv-theme-fx--dragon-forge::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 16px at 12% 18%,#fff 28%,#fbbf24 66%,transparent 75%),radial-gradient(4px 4px at 30% 56%,#ffedd5 30%,#fb923c 66%,transparent 75%),radial-gradient(3px 18px at 48% 28%,#fff 28%,#ea580c 66%,transparent 75%),radial-gradient(4px 4px at 66% 74%,#a7f3d0 30%,#10b981 66%,transparent 75%),radial-gradient(3px 16px at 82% 22%,#fff 28%,#34d399 66%,transparent 75%),radial-gradient(3.5px 3.5px at 92% 62%,#fff 30%,#fbbf24 66%,transparent 75%);background-size:256px 256px;opacity:.65;animation:dfEmberRise 3.4s linear infinite}
[data-quality="5"] .tv-theme-fx--dragon-forge,[data-quality="6"] .tv-theme-fx--dragon-forge{border:4px solid #f97316}
[data-quality="5"] .tv-theme-fx--dragon-forge::after,[data-quality="6"] .tv-theme-fx--dragon-forge::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(6px 6px at 16% 24%,#fff 25%,#fbbf24 62%,transparent 74%),radial-gradient(5px 5px at 34% 68%,#d1fae5 30%,#34d399 65%,transparent 76%),radial-gradient(6px 6px at 52% 18%,#fff 25%,#ea580c 62%,transparent 74%),radial-gradient(5px 5px at 70% 62%,#a7f3d0 30%,#059669 65%,transparent 76%),radial-gradient(6px 6px at 86% 30%,#fff 25%,#fb923c 62%,transparent 74%),radial-gradient(5px 5px at 94% 78%,#fff 30%,#fbbf24 65%,transparent 76%);background-size:256px 256px;opacity:.55;animation:dfLavaFlow 5.5s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-dragon-forge::after,[data-quality="5"].tv-theme-dragon-forge::after,[data-quality="6"].tv-theme-dragon-forge::after{content:"🐉 ДРАКОНЬЯ КУЗНИЦА · ИСКРЫ ПОБЕДЫ! 🔥";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#9a3412 0%,#ea580c 50%,#047857 100%);border:2px solid #6ee7b7;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:dfBannerSlide 18s ease-in-out infinite}
@keyframes dfEmberRise{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes dfLavaFlow{0%{transform:translate3d(-22px,-18px,0)}100%{transform:translate3d(22px,18px,0)}}
@keyframes dfBannerSlide{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes dfPinEmber{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(5px,-5px,0) rotate(16deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.4}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#0c0a09] via-[#1c0e05] to-[#052014]",
    textClass: "text-emerald-300",
    ballClass: "bg-orange-500/20 border-2 border-emerald-400/60",
    emoji: "🐉",
    phase2: "КУЗНИЦА РАЗГОРАЕТСЯ!",
    cta: "Выкуй победу в драконьем пламени!",
  },

  standby: {
    color: "#34d399",
    rgb: "52,211,153",
    second: "#f97316",
    gradient: "from-orange-500 via-amber-500 to-emerald-400",
  },

  welcome: {
    title: "ДРАКОНЬЯ КУЗНИЦА · ГОРН ЗАЖЖЁН!",
    subtitle: "Молот судьбы поднят · Выкуй серию раскалённых страйков!",
    badge: "🐉 DRAGON FORGE · ULTRA+",
    borderColor: "#f97316",
    glowColor: "rgba(52,211,153,0.75)",
    emojis: ["🐉", "🔥", "⚒️", "💚"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#0c0a09] via-[#1c0e05] to-[#052014]",
    trophy: "🏆",
    title: "МАСТЕР ДРАКОНЬЕЙ КУЗНИЦЫ!",
    subtitle: "ИСКРЫ ПОБЕДЫ ОСВЕЩАЮТ АРЕНУ!",
    winnerBadge: "🐉 DRAGON FORGE MASTER",
    titleClass: "text-emerald-300",
  },

  banners: {
    border: "#34d399",
    glow: "rgba(249,115,22,0.75)",
    anim: "spark",
    badge: "🐉 Драконий Кузнец ULTRA+",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#140b06] via-[#9a3412] to-[#065f46]",
      border: "border-emerald-300",
      text: "text-orange-50",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🔥", "🐉", "⚡", "💚", "💥"],
      DOUBLE: ["🔥", "🐉", "⚒️"],
      TRIPLE: ["🐲", "🔥", "👑", "💎"],
      TURKEY: ["🐲", "🔥", "👑", "💎", "🏆"],
      QUAD: ["💎", "👑", "🐉", "🔥"],
      FIVE_PLUS: ["🌟", "👑", "🐉", "🏆"],
      PERFECT: ["👑", "💎", "🐉", "🌟", "🔥"],
      SPARE: ["⚒️", "✨", "🔥", "💚"],
      SPLIT: ["⚒️", "🐉", "🔥"],
      FOUL: ["⚠️", "🚫", "🔥"],
      GUTTER: ["💨", "⚒️", "🐉"],
      MISS: ["🌫️", "💨", "🐉"],
      PLAYER_JOINED: ["🐉", "⚒️", "🔥", "✨"],
      PLAYER_LEFT: ["👋", "🐉", "⚒️"],
      PLAYER_ELIMINATED: ["💀", "🐉", "🔥"],
      PLAYER_LIFE_LOST: ["💔", "🔥", "⚠️"],
      _any: ["🐉", "⚒️", "🔥"],
    },
    phrases: {
      good: [
        "ДРАКОНЬЕ ПЛАМЯ ОЧИСТИЛО ДОРОГУ, {NAME}!",
        "КУЗНИЧНЫЙ МОЛОТ СУДЬБЫ, {NAME}!",
        "ИСКРЫ ПОБЕДЫ ВЫКОВАНЫ, {NAME}!",
      ],
      bad: [
        "НАКАЛИ КЛИНОК ЗАНОВО, {NAME}!",
        "ДРАКОН ЖДЁТ ТВОЕГО ВОЗВРАЩЕНИЯ, {NAME}!",
      ],
      welcome: [
        "НОВЫЙ КУЗНЕЦ У ГОРНА — ПРИВЕТСТВУЕМ {NAME}!",
        "ДРАКОН ПРИВЕТСТВУЕТ МАСТЕРА {NAME}!",
      ],
      farewell: [
        "КЛИНОК ЗАКАЛЁН · СЛАВА МАСТЕРУ {NAME}!",
        "ДО НОВОЙ КОВКИ В КУЗНИЦЕ, {NAME}!",
      ],
      eliminated: [
        "ГОРН ОСТЫЛ ДЛЯ {NAME} — ДОСТОЙНАЯ БИТВА!",
        "{NAME} ЗАВЕРШАЕТ ИСПЫТАНИЕ ОГНЁМ!",
      ],
    },
  },

  mascots: [
    { name: "Чемпион", role: "Лидер дорожки", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%230c0a09%22%20stroke%3D%22%23ea580c%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%23ea580c%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M38%2042%20C42%2024%2078%2024%2082%2042%20Z%22%20fill%3D%22%231e293b%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpolygon%20points%3D%2244%2C28%2052%2C18%2060%2C26%2068%2C18%2076%2C28%22%20fill%3D%22%23facc15%22%2F%3E%3C%2Fsvg%3E", emoji: "🐉", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
    { name: "Снайпер", role: "Мастер страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%230c0a09%22%20stroke%3D%22%23ea580c%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%23ea580c%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M36%2048%20C38%2022%2082%2022%2084%2048%20Z%22%20fill%3D%22%237c2d12%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2242%22%20y%3D%2246%22%20width%3D%2236%22%20height%3D%227%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%2F%3E%3C%2Fsvg%3E", emoji: "🐉", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
    { name: "Капитан", role: "Звезда клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%230c0a09%22%20stroke%3D%22%23ea580c%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%23ea580c%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M38%2042%20C42%2024%2078%2024%2082%2042%20Z%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E", emoji: "🐉", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
    { name: "Талисман", role: "Душа команды", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%230c0a09%22%20stroke%3D%22%23ea580c%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%23ea580c%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M36%2044%20C40%2022%2080%2022%2084%2044%20Z%22%20fill%3D%22%23ca8a04%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
  ],

  ballIndicator: {
    style: "dragon-flame",
    custom: {
      frameBg: "bg-[#140b06]/95",
      frameBorder: "border-orange-500",
      closedCls: "bg-gradient-to-br from-orange-600 to-emerald-500 border-emerald-200 text-white scale-105",
      missCls: "bg-stone-950 border-orange-950 text-orange-400",
      aimCls: "bg-[#431407] border-emerald-300 text-emerald-200 animate-pulse",
      readyCls: "bg-[#0c0a09] border-orange-500/40 text-orange-200/55",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-orange-500 to-emerald-400 border-white text-slate-950 scale-105",
      closedIcon: "🔥",
      missIcon: "💨",
      aimIcon: "⚒️",
      bonusIcon: "🐉",
      label: "🐉 FORGE",
      labelColor: "text-emerald-300",
      shape: "rounded-xl",
    },
  },

  pinDeck: {
    standFill: "#fff7ed",
    standStroke: "#ea580c",
    stripeColor: "#10b981",
    numberColor: "#140b06",
    fallenFill: "#1c0e05",
    fallenStroke: "#f97316",
    fallenNumberColor: "#6ee7b7",
    deckBorder: "rgba(52,211,153,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(234,88,12,0.32), rgba(16,185,129,0.38))",
    strikeText: "🐉 ДРАКОНИЙ СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "sawtooth",
    subWave: "triangle",
    fx: "forge_hammer",
    reverbMix: 0.20,
    rhythmStyle: "action",
    tempoBpm: 120,
    scale: Array.of(233.08, 293.66, 349.23, 392.0, 466.16, 587.33, 698.46, 932.33),
    strikeJingle: {
      notes: [233.08, 349.23, 466.16, 587.33, 932.33, 587.33, 466.16, 349.23],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sawtooth",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [233.08, 349.23, 466.16, 698.46, 932.33, 698.46, 466.16, 349.23, 233.08, 349.23, 466.16, 587.33, 932.33, 587.33, 466.16, 349.23, 233.08, 392.0, 587.33, 932.33, 293.66, 932.33, 587.33, 392.0, 233.08, 349.23, 466.16, 698.46, 932.33, 698.46, 466.16, 349.23],
      durs: [0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.42],
      wave: "sawtooth",
    },
    missJingle: {
      notes: [392.0, 349.23, 293.66, 233.08],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "triangle",
    },
    bgLoop: {
      notes: [233.08, 349.23, 466.16, 698.46, 932.33, 698.46, 466.16, 349.23, 233.08, 349.23, 466.16, 587.33, 932.33, 587.33, 466.16, 349.23],
      bass: [116.54, 174.62, 233.08, 349.23, 466.17, 349.23, 233.08, 174.62, 116.54, 174.62, 233.08, 293.67, 466.17, 293.67, 233.08, 174.62],
      stepMs: 200,
      wave: "sawtooth",
    },
    sfx: {
      strike: "dragon-forge_strike",
      spare: "dragon-forge_spare",
      miss: "dragon-forge_miss",
      foul: "dragon-forge_foul",
    },
  },
};

export default dragon_forge_theme;
