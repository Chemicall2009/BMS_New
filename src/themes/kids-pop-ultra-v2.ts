/**
 * ═══ ТЕМА BoWSys v5.33+ · «Детский Поп v2» (Волшебная Арена ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const kids_pop_theme: ThemePlugin = {
  id: "kids-pop-ultra-v2",
  name: "Детский Поп v2",
  category: "kids",
  genre: "Волшебная арена",
  styleLabel: "ULTRA+",
  emoji: "🦄",
  previewBg: "linear-gradient(135deg,#ec4899 0%,#facc15 52%,#5ee7ff 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]",
    headerBg: "bg-white/90 text-slate-900 border-b-2 border-fuchsia-400",
    accent: "bg-gradient-to-r from-fuchsia-500 via-pink-400 to-cyan-400",
    accentText: "text-fuchsia-700",
    accentGlow: "shadow-none",
    cardBg: "bg-white/90",
    cardBorder: "border-fuchsia-300 border-2",
    textPrimary: "text-slate-900",
    textSecondary: "text-slate-700",
    tableHeaderBg: "bg-white/85",
    tableRowHover: "hover:bg-white/75",
    tableRowActive: "bg-fuchsia-200/85 border-l-4 border-fuchsia-500",
    timerBg: "bg-fuchsia-500",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-fuchsia-600",
    tickerText: "text-white",
    glowColor: "rgba(236,72,153,0.28)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--kids-pop-ultra-v2",
    customCss: `.tv-theme-kids-pop-ultra-v2{background-color:#ff9ad5}
.tv-theme-kids-pop-ultra-v2 td[data-active-frame="true"]{background:rgba(236,72,153,.16);box-shadow:inset 0 0 0 1.5px #ec4899}
.tv-theme-kids-pop-ultra-v2 [data-pin-state="fallen"]{animation:kp2PinRainbow .48s ease-out 1}
.tv-theme-fx--kids-pop-ultra-v2{position:absolute;inset:0;z-index:1;overflow:hidden;pointer-events:none;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--kids-pop-ultra-v2{display:none!important}
[data-quality="2"] .tv-theme-fx--kids-pop-ultra-v2{border:2px solid rgba(236,72,153,.55)}
[data-quality="3"] .tv-theme-fx--kids-pop-ultra-v2{border:2px solid rgba(250,204,21,.8);background-image:radial-gradient(3px 3px at 14% 22%,#fff 60%,transparent 75%),radial-gradient(4px 4px at 38% 72%,#ec4899 60%,transparent 75%),radial-gradient(3px 3px at 68% 34%,#38bdf8 60%,transparent 75%),radial-gradient(3px 3px at 88% 78%,#facc15 60%,transparent 75%);background-size:256px 256px;opacity:.55}
[data-quality="4"] .tv-theme-fx--kids-pop-ultra-v2,[data-quality="5"] .tv-theme-fx--kids-pop-ultra-v2,[data-quality="6"] .tv-theme-fx--kids-pop-ultra-v2{border:3px solid rgba(236,72,153,.72);background-image:radial-gradient(3px 3px at 12% 18%,#fff 55%,transparent 76%),radial-gradient(4px 4px at 34% 64%,#facc15 55%,transparent 76%),radial-gradient(3px 3px at 61% 28%,#38bdf8 55%,transparent 76%),radial-gradient(4px 4px at 86% 76%,#ec4899 55%,transparent 76%);background-size:256px 256px;opacity:.52}
[data-quality="4"] .tv-theme-fx--kids-pop-ultra-v2::before,[data-quality="5"] .tv-theme-fx--kids-pop-ultra-v2::before,[data-quality="6"] .tv-theme-fx--kids-pop-ultra-v2::before{content:"";position:absolute;inset:-56px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 12px at 12% 18%,#fff 25%,#f9a8d4 70%,transparent 80%),radial-gradient(4px 4px at 31% 58%,#fff 25%,#38bdf8 70%,transparent 80%),radial-gradient(3px 12px at 52% 32%,#fff 25%,#facc15 70%,transparent 80%),radial-gradient(4px 4px at 72% 76%,#fff 25%,#c084fc 70%,transparent 80%),radial-gradient(3px 12px at 89% 24%,#fff 25%,#fb7185 70%,transparent 80%);background-size:256px 256px;opacity:.62;animation:kidsPopDrift 7s linear infinite}
[data-quality="5"] .tv-theme-fx--kids-pop-ultra-v2::after,[data-quality="6"] .tv-theme-fx--kids-pop-ultra-v2::after{content:"";position:absolute;inset:-42px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(5px 5px at 18% 25%,#fff 25%,#facc15 68%,transparent 78%),radial-gradient(4px 4px at 42% 72%,#fff 25%,#ec4899 68%,transparent 78%),radial-gradient(5px 5px at 67% 18%,#fff 25%,#38bdf8 68%,transparent 78%),radial-gradient(4px 4px at 88% 62%,#fff 25%,#c084fc 68%,transparent 78%);background-size:256px 256px;opacity:.48;animation:kidsPopFloat 9s ease-in-out infinite alternate}
[data-quality="5"].tv-theme-kids-pop-ultra-v2::after,[data-quality="6"].tv-theme-kids-pop-ultra-v2::after{content:"🌈 MAGIC BOWLING · SUPER STAR! 🦄";position:absolute;top:66px;right:18px;z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:linear-gradient(90deg,#db2777,#9333ea,#0891b2);border:2px solid #fde047;color:#fff;font-size:12px;font-weight:900;letter-spacing:.04em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:kidsPopBanner 20s ease-in-out infinite}
@keyframes kidsPopDrift{0%{transform:translate3d(0,54px,0)}100%{transform:translate3d(0,-8px,0)}}
@keyframes kidsPopFloat{0%{transform:translate3d(-16px,-12px,0)}100%{transform:translate3d(16px,12px,0)}}
@keyframes kidsPopBanner{0%,72%{transform:translate3d(130%,0,0);opacity:0}77%,91%{transform:translate3d(0,0,0);opacity:1}97%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes kp2PinRainbow{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-6px,0) rotate(-16deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(-12deg) scale(.75);opacity:.4}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]",
    textClass: "text-fuchsia-700",
    ballClass: "bg-white/30 border-2 border-white/70",
    emoji: "🦄",
    phase2: "ВОЛШЕБНАЯ АРЕНА ЖДЁТ ТЕБЯ!",
    cta: "Поймай волну удачи и выбей страйк!",
  },

  standby: {
    color: "#ec4899",
    rgb: "236,72,153",
    second: "#38bdf8",
    gradient: "from-fuchsia-400 via-pink-300 to-cyan-300",
  },

  welcome: {
    title: "ВОЛШЕБНАЯ АРЕНА · ДОБРО ПОЖАЛОВАТЬ!",
    subtitle: "Радужный портал открыт · Поймай волну удачи и выбей страйк!",
    badge: "🦄 MAGIC BOWLING · V2",
    borderColor: "#ec4899",
    glowColor: "rgba(236,72,153,0.75)",
    emojis: ["🦄", "🌈", "⭐", "💖"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]",
    trophy: "🏆",
    title: "УРА! ТЫ СУПЕРЗВЕЗДА!",
    subtitle: "РАДУГА, САЛЮТ И МОРЕ ПОЗИТИВА!",
    winnerBadge: "🦄 ЧЕМПИОН ВОЛШЕБНОЙ АРЕНЫ",
    titleClass: "text-fuchsia-700",
  },

  banners: {
    border: "#ec4899",
    glow: "rgba(56,189,248,0.75)",
    anim: "spark",
    badge: "🌈 Детский Поп v2 ULTRA+",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#db2777] via-[#9333ea] to-[#0891b2]",
      border: "border-[#fde047]",
      text: "text-white",
      font: "font-sans font-black tracking-wide",
    },
    emojis: {
      STRIKE: ["🦄", "🌈", "⭐", "🎉", "💖"],
      DOUBLE: ["🦄", "🌈", "⭐"],
      TRIPLE: ["🌈", "🦄", "⭐", "💖"],
      TURKEY: ["👑", "🦄", "💎", "🔥", "🌈"],
      QUAD: ["💎", "👑", "🦄", "🌈"],
      FIVE_PLUS: ["🌟", "👑", "🦄", "🏆"],
      PERFECT: ["🏆", "👑", "🌈", "💖", "🦄"],
      SPARE: ["✨", "🎯", "🌟", "👏"],
      SPLIT: ["🎀", "🦄", "✨"],
      FOUL: ["🙈", "💫", "🍀"],
      GUTTER: ["☁️", "🦄", "🌈"],
      MISS: ["🎈", "✨", "🦄"],
      PLAYER_JOINED: ["🦄", "🌈", "🎉", "✨"],
      PLAYER_LEFT: ["👋", "🦄", "🌈"],
      PLAYER_ELIMINATED: ["🌈", "🦄", "⭐"],
      PLAYER_LIFE_LOST: ["💖", "🦄", "✨"],
      _any: ["🦄", "🌈", "⭐", "✨"],
    },
    phrases: {
      good: [
        "УРА! {NAME}, ЭТО ВОЛШЕБНЫЙ СТРАЙК!",
        "ВАУ! {NAME}, ТЫ СЕГОДНЯ ЗВЕЗДА!",
        "РАДУГА АПЛОДИРУЕТ ТЕБЕ, {NAME}!",
      ],
      bad: [
        "НИЧЕГО, {NAME}! ВПЕРЁД К НОВОМУ БРОСКУ!",
        "ЕЩЁ ОДНА ПОПЫТКА, {NAME}! ТЫ СМОЖЕШЬ!",
      ],
      welcome: [
        "УРА! НА ВОЛШЕБНУЮ АРЕНУ ВЫХОДИТ {NAME}!",
        "РАДУГА ВСТРЕЧАЕТ СУПЕРЗВЕЗДУ {NAME}!",
      ],
      farewell: [
        "СПАСИБО ЗА ВОЛШЕБНУЮ ИГРУ, {NAME}!",
        "ДО НОВОЙ ВСТРЕЧИ НА РАДУГЕ, {NAME}!",
      ],
      eliminated: [
        "СПАСИБО ЗА ЯРКУЮ ИГРУ, {NAME}!",
        "{NAME} ЗАВЕРШАЕТ ВОЛШЕБНЫЙ ТУРНИР!",
      ],
    },
  },

  mascots: [
    {
      emoji: "🦄",
      anim: "float",
      quotes: [
        "Ты суперзвезда, {NAME}!",
        "Поймай радугу и сделай страйк, {NAME}!",
      ],
    },
    {
      emoji: "🌈",
      anim: "patrol",
      quotes: [
        "Пусть твой бросок будет ярким, {NAME}!",
      ],
    },
    {
      emoji: "💖",
      anim: "pulse",
      quotes: [
        "Волшебство на твоей стороне, {NAME}!",
      ],
    },
  ],

  ballIndicator: {
    style: "kids-stars",
    custom: {
      frameBg: "bg-white/95",
      frameBorder: "border-fuchsia-500",
      closedCls: "bg-gradient-to-br from-fuchsia-500 to-cyan-400 border-white text-white scale-105",
      missCls: "bg-pink-50 border-pink-300 text-pink-500",
      aimCls: "bg-amber-300 border-fuchsia-600 text-slate-950 animate-pulse",
      readyCls: "bg-white/80 border-fuchsia-300 text-fuchsia-400",
      bonusCls: "bg-gradient-to-br from-amber-300 via-fuchsia-500 to-cyan-400 border-white text-white scale-105",
      closedIcon: "🦄",
      missIcon: "☁️",
      aimIcon: "⭐",
      bonusIcon: "👑",
      label: "🦄 MAGIC",
      labelColor: "text-fuchsia-700",
      shape: "rounded-full",
    },
  },

  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#ec4899",
    stripeColor: "#38bdf8",
    numberColor: "#831843",
    fallenFill: "#fce7f3",
    fallenStroke: "#f472b6",
    fallenNumberColor: "#be185d",
    deckBorder: "rgba(236,72,153,0.6)",
    deckGlow: "linear-gradient(to bottom, rgba(236,72,153,0.28), rgba(56,189,248,0.35))",
    strikeText: "🦄 ВОЛШЕБНЫЙ СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "cartoon_boing",
    reverbMix: 0.20,
    rhythmStyle: "playful",
    tempoBpm: 124,
    scale: Array.of(523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51),
    strikeJingle: {
      notes: [523.25, 659.25, 880.0, 1046.5, 1318.51, 1046.5, 880.0, 659.25],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "triangle",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 880.0, 1046.5, 880.0, 659.25, 587.33, 523.25, 659.25, 880.0, 1046.5, 1318.51, 1046.5, 880.0, 659.25, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1318.51, 1318.51],
      durs: [0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.42],
      wave: "triangle",
    },
    missJingle: {
      notes: [783.99, 659.25, 587.33, 523.25],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 880.0, 1046.5, 880.0, 659.25, 587.33],
      bass: [261.62, 293.67, 329.62, 392.0, 440.0, 392.0, 329.62, 293.67, 261.62, 293.67, 329.62, 440.0, 523.25, 440.0, 329.62, 293.67],
      stepMs: 194,
      wave: "triangle",
    },
    sfx: {
      strike: "kids-pop-ultra-v2_strike",
      spare: "kids-pop-ultra-v2_spare",
      miss: "kids-pop-ultra-v2_miss",
      foul: "kids-pop-ultra-v2_foul",
    },
  },
};

export default kids_pop_theme;
