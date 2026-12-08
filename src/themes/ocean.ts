/**
 * ═══ ТЕМА BoWSys v5.33+ · «Океан» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const ocean_theme: ThemePlugin = {
  id: "ocean", name: "Океан", category: "classic",
  genre: "Стихия", styleLabel: "ULTRA+", emoji: "🌊",
  previewBg: "linear-gradient(180deg,#083344 0%,#155e75 55%,#06b6d4 100%)",
  board: {
    bg: "bg-gradient-to-b from-[#083344] via-[#0e4f63] to-[#042f2e]",
    headerBg: "bg-[#083344]/95 text-cyan-50 border-b-2 border-cyan-400/50",
    accent: "bg-gradient-to-r from-[#06b6d4] to-[#2dd4bf]",
    accentText: "text-[#67e8f9]",
    cardBg: "bg-[#0c4a6e]/90",
    cardBorder: "border-cyan-400/45 border-2",
    textPrimary: "text-cyan-50",
    textSecondary: "text-[#a5f3fc]",
    tableHeaderBg: "bg-[#155e75]/65",
    tableRowHover: "hover:bg-cyan-400/15",
    tableRowActive: "bg-[#06b6d4]/25 border-l-4 border-[#22d3ee]",
    timerBg: "bg-[#0891b2]",
    timerBorder: "border-[#67e8f9]",
    timerText: "text-white",
    tickerBg: "bg-[#083344]",
    tickerText: "text-[#a5f3fc]",
    glowColor: "rgba(6,182,212,0.25)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--ocean",
    customCss: `.tv-theme-ocean{background:#083344}
.tv-theme-ocean td[data-active-frame="true"]{background:rgba(34,211,238,.16);box-shadow:inset 0 0 0 1.5px rgba(103,232,249,.65)}
.tv-theme-ocean [data-pin-state="fallen"]{animation:ocnPinWave .48s ease-out 1}
.tv-theme-fx--ocean{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--ocean{display:none!important}
[data-quality="2"] .tv-theme-fx--ocean{border:3px solid rgba(6,182,212,.55)}
[data-quality="3"] .tv-theme-fx--ocean{border:3px solid rgba(34,211,238,.65);background-image:radial-gradient(circle 5px at 16% 28%,transparent 50%,#a5f3fc 58%,transparent 72%),radial-gradient(circle 7px at 48% 62%,transparent 50%,#67e8f9 58%,transparent 72%),radial-gradient(circle 4px at 82% 38%,transparent 50%,#cffafe 58%,transparent 72%),radial-gradient(circle 6px at 30% 76%,transparent 50%,#a5f3fc 58%,transparent 72%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--ocean,[data-quality="5"] .tv-theme-fx--ocean,[data-quality="6"] .tv-theme-fx--ocean{border:3px solid rgba(6,182,212,.85);background-image:radial-gradient(circle 6px at 14% 22%,transparent 48%,#fff 56%,#22d3ee 66%,transparent 76%),radial-gradient(circle 8px at 46% 66%,transparent 48%,#ecfeff 56%,#06b6d4 66%,transparent 76%),radial-gradient(circle 5px at 78% 30%,transparent 48%,#fff 56%,#2dd4bf 66%,transparent 76%),radial-gradient(circle 7px at 90% 76%,transparent 48%,#cffafe 56%,#22d3ee 66%,transparent 76%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--ocean::before,[data-quality="5"] .tv-theme-fx--ocean::before,[data-quality="6"] .tv-theme-fx--ocean::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 7px at 12% 20%,transparent 46%,#ecfeff 54%,#22d3ee 66%,transparent 76%),radial-gradient(circle 9px at 28% 58%,transparent 46%,#fff 54%,#06b6d4 66%,transparent 76%),radial-gradient(circle 6px at 44% 30%,transparent 46%,#cffafe 54%,#2dd4bf 66%,transparent 76%),radial-gradient(circle 8px at 62% 74%,transparent 46%,#fff 54%,#22d3ee 66%,transparent 76%),radial-gradient(circle 7px at 78% 22%,transparent 46%,#ecfeff 54%,#06b6d4 66%,transparent 76%),radial-gradient(circle 10px at 92% 64%,transparent 46%,#fff 54%,#2dd4bf 66%,transparent 76%);background-size:256px 256px;opacity:.6;animation:ocnBubbleRise 4.2s linear infinite}
[data-quality="5"] .tv-theme-fx--ocean,[data-quality="6"] .tv-theme-fx--ocean{border:4px solid #22d3ee}
[data-quality="5"] .tv-theme-fx--ocean::after,[data-quality="6"] .tv-theme-fx--ocean::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(8px 8px at 18% 26%,rgba(165,243,252,.6) 30%,rgba(34,211,238,.2) 65%,transparent 78%),radial-gradient(10px 10px at 38% 70%,rgba(207,250,254,.5) 30%,rgba(6,182,212,.2) 65%,transparent 78%),radial-gradient(7px 7px at 58% 20%,rgba(236,254,255,.6) 30%,rgba(45,212,191,.2) 65%,transparent 78%),radial-gradient(9px 9px at 76% 64%,rgba(165,243,252,.5) 30%,rgba(34,211,238,.2) 65%,transparent 78%),radial-gradient(8px 8px at 92% 36%,rgba(207,250,254,.6) 30%,rgba(6,182,212,.2) 65%,transparent 78%);background-size:256px 256px;opacity:.5;animation:ocnCausticDrift 7s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-ocean::after,[data-quality="5"].tv-theme-ocean::after,[data-quality="6"].tv-theme-ocean::after{content:"🌊 ГЛУБИНЫ ОКЕАНА · ЖЕМЧУЖИНА! 🦪";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#0e7490,#06b6d4,#2dd4bf);border:2px solid #ecfeff;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:ocnBanner 18s ease-in-out infinite}
@keyframes ocnBubbleRise{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes ocnCausticDrift{0%{transform:translate3d(18px,22px,0)}100%{transform:translate3d(-18px,-22px,0)}}
@keyframes ocnBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes ocnPinWave{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(-5px,-4px,0) rotate(-14deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(-10deg) scale(.75);opacity:.4}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-b from-[#083344] via-[#0e4f63] to-[#042f2e]", textClass: "text-cyan-200", ballClass: "bg-cyan-600/30 border-2 border-cyan-400",
    emoji: "🌊", phase2: "ПОЙМАЙ ВОЛНУ СТРАЙКОВ!", cta: "Нырни в бездну идеального броска!",
  },
  standby: { color: "#22d3ee", rgb: "34,211,238", second: "#2dd4bf", gradient: "from-cyan-300 via-teal-400 to-blue-500" },
  welcome: {
    title: "ПОГРУЖЕНИЕ В ОКЕАН · НА СТАРТ!",
    subtitle: "Попутное течение с тобой · Поймай большую волну страйков!",
    badge: "🌊 ОКЕАН · ГЛУБИНЫ",
    borderColor: "#22d3ee",
    glowColor: "rgba(6,182,212,0.75)",
    emojis: ["🌊","🐬","🦪","🫧"],
  },
  postGame: {
    bg: "bg-gradient-to-b from-[#083344] via-[#0e4f63] to-[#042f2e]",
    trophy: "🔱",
    title: "ВОЛНА ПОБЕДЫ!",
    subtitle: "ПОВЕЛИТЕЛЬ МОРСКИХ ГЛУБИН!",
    winnerBadge: "🔱 ВЛАДЫКА ОКЕАНА",
    titleClass: "text-cyan-200",
  },
  banners: {
    border: "#22d3ee", glow: "rgba(6,182,212,0.85)", badge: "🌊 Океан ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#083344] via-[#0e7490] to-[#115e59]",
      border: "border-[#67e8f9]",
      text: "text-white",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🌊","🐬","🦪","🫧","💥"],
      DOUBLE: ["🌊","🫧","🐬"],
      TRIPLE: ["🔱","🌊","🐬","✨"],
      TURKEY: ["👑","🔱","🌊","🐬","🦪"],
      QUAD: ["🦪","👑","🔱","🌊"],
      FIVE_PLUS: ["🌟","👑","🔱","🌊"],
      PERFECT: ["👑","🔱","🌊","🏆","🦪"],
      SPARE: ["🫧","🐠","✨","🌊"],
      SPLIT: ["🐙","🌊","✨"],
      FOUL: ["⚠️","🚫","🦈"],
      GUTTER: ["💨","🌊","🐠"],
      MISS: ["🫧","💨","🌊"],
      PLAYER_JOINED: ["🐬","🌊","🫧","✨"],
      PLAYER_LEFT: ["👋","🌊","🐬"],
      PLAYER_ELIMINATED: ["🌑","🦈","🌊"],
      PLAYER_LIFE_LOST: ["💔","🫧","⚠️"],
      _any: ["🌊","🐠","🐬"],
    },
    phrases: {
      good: ["ЦУНАМИ ОТ {NAME}! ВСЕ КЕГЛИ СМЫТЫ!","ЖЕМЧУЖНЫЙ БРОСОК {NAME}!","ПОВЕЛИТЕЛЬ ОКЕАНА, {NAME}!"],
      bad: ["ОТЛИВ, {NAME} — СЛЕДУЮЩАЯ ВОЛНА ПРИНЕСЁТ СТРАЙК!","ГЛУБИНЫ ЖДУТ ТВОЕГО БРОСКА, {NAME}!"],
      welcome: ["ДОБРО ПОЖАЛОВАТЬ НА БОРТ, {NAME}!","НОВЫЙ ИССЛЕДОВАТЕЛЬ ГЛУБИН — {NAME}!"],
      farewell: ["ПОПУТНОГО ВЕТРА, {NAME} · ДО НОВЫХ ВСТРЕЧ!","ПЛАВАНИЕ ЗАВЕРШЕНО ДЛЯ {NAME}!"],
      eliminated: ["ВОЛНА УНЕСЛА {NAME} С АРЕНЫ — СПАСИБО ЗА ИГРУ!","{NAME} ЗАВЕРШАЕТ МОРСКОЙ ТУРНИР!"],
    },
  },
  mascots: [
    { emoji: "🐬", anim: "patrol", quotes: ["Плывём к страйку, {NAME}!","Попутная волна несёт твой шар, {NAME}!"] },
    { emoji: "🦪", anim: "float", quotes: ["Жемчужина победы ждёт тебя, {NAME}!"] },
    { emoji: "🐙", anim: "pulse", quotes: ["Все восемь щупалец болеют за {NAME}!"] },
  ],
  ballIndicator: {
    style: "ocean-pearls",
    custom: {
      frameBg: "bg-[#083344]/95",
      frameBorder: "border-cyan-400",
      closedCls: "bg-gradient-to-br from-[#06b6d4] to-[#2dd4bf] border-white text-slate-950 scale-105",
      missCls: "bg-slate-950 border-cyan-900 text-cyan-500",
      aimCls: "bg-[#155e75] border-[#67e8f9] text-[#ecfeff] animate-pulse",
      readyCls: "bg-[#042f2e] border-cyan-500/40 text-cyan-200/55",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-[#22d3ee] to-[#2dd4bf] border-white text-slate-950 scale-105",
      closedIcon: "🫧",
      missIcon: "💨",
      aimIcon: "🦪",
      bonusIcon: "🔱",
      label: "🌊 ВОЛНА",
      labelColor: "text-[#67e8f9]",
      shape: "rounded-full",
    },
  },
  pinDeck: {
    standFill: "#ecfeff",
    standStroke: "#22d3ee",
    stripeColor: "#0891b2",
    numberColor: "#083344",
    fallenFill: "#0c4a6e",
    fallenStroke: "#06b6d4",
    fallenNumberColor: "#a5f3fc",
    deckBorder: "rgba(103,232,249,0.55)",
    deckGlow: "linear-gradient(to bottom, rgba(6,182,212,0.28), rgba(45,212,191,0.38))",
    strikeText: "🌊 ЦУНАМИ СТРАЙКА!",
    fallEffect: "sparks",
  },
  audio: {
    leadWave: "sine",
    subWave: "triangle",
    fx: "bubble_pop",
    reverbMix: 0.20,
    rhythmStyle: "warm",
    tempoBpm: 110,
    scale: Array.of(262.0, 330.0, 392.0, 494.0, 587.0, 659.0, 784.0, 988.0),
    strikeJingle: {
      notes: [262.0, 392.0, 587.0, 659.0, 988.0, 659.0, 587.0, 392.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sine",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [262.0, 494.0, 659.0, 988.0, 659.0, 494.0, 262.0, 392.0, 587.0, 784.0, 988.0, 784.0, 587.0, 392.0, 262.0, 494.0, 659.0, 988.0, 330.0, 988.0, 659.0, 494.0, 262.0, 392.0, 587.0, 659.0, 988.0, 330.0, 988.0, 659.0, 587.0, 392.0],
      durs: [0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.42],
      wave: "sine",
    },
    missJingle: {
      notes: [494.0, 392.0, 330.0, 262.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "triangle",
    },
    bgLoop: {
      notes: [262.0, 494.0, 659.0, 988.0, 659.0, 494.0, 262.0, 392.0, 587.0, 784.0, 988.0, 784.0, 587.0, 392.0, 262.0, 494.0],
      bass: [131.0, 247.0, 329.5, 494.0, 329.5, 247.0, 131.0, 196.0, 293.5, 392.0, 494.0, 392.0, 293.5, 196.0, 131.0, 247.0],
      stepMs: 218,
      wave: "sine",
    },
    sfx: {
      strike: "ocean_strike",
      spare: "ocean_spare",
      miss: "ocean_miss",
      foul: "ocean_foul",
    },
  },
};
export default ocean_theme;
