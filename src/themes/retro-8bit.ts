/**
 * ═══ ТЕМА BoWSys v5.33+ · «Ретро 8-Бит» (8-Bit Аркада ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const retro_8bit_theme: ThemePlugin = {
  id: "retro-8bit",
  name: "Ретро 8-Бит",
  category: "games",
  genre: "8-Bit Аркада",
  styleLabel: "ULTRA+",
  emoji: "👾",
  previewBg: "linear-gradient(135deg,#000000 0%,#052e16 50%,#4ade80 100%)",

  board: {
    bg: "bg-black",
    headerBg: "bg-[#041409]/95 text-[#4ade80] border-b-2 border-[#4ade80]",
    accent: "bg-[#4ade80]",
    accentText: "text-[#4ade80]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#051a0c]/95",
    cardBorder: "border-[#4ade80]/55 border-2",
    textPrimary: "text-[#dcfce7]",
    textSecondary: "text-[#4ade80]/85",
    tableHeaderBg: "bg-[#22c55e]/20",
    tableRowHover: "hover:bg-[#4ade80]/12",
    tableRowActive: "bg-[#4ade80]/22 border-l-4 border-[#facc15]",
    timerBg: "bg-[#16a34a]",
    timerBorder: "border-[#4ade80]",
    timerText: "text-white",
    tickerBg: "bg-[#052e16]",
    tickerText: "text-[#4ade80]",
    glowColor: "rgba(74,222,128,0.25)",
    fontFamily: "font-mono font-bold uppercase",
    fxClass: "tv-theme-fx--retro-8bit",
    customCss: `.tv-theme-retro-8bit{background:#000}
.tv-theme-retro-8bit td[data-active-frame="true"]{background:rgba(74,222,128,.16);box-shadow:inset 0 0 0 1.5px #facc15}
.tv-theme-retro-8bit [data-pin-state="fallen"]{animation:r8PinPixel .42s steps(2,end) 1}
.tv-theme-fx--retro-8bit{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--retro-8bit{display:none!important}
[data-quality="2"] .tv-theme-fx--retro-8bit{border:3px solid rgba(74,222,128,.5)}
[data-quality="3"] .tv-theme-fx--retro-8bit{border:3px solid rgba(74,222,128,.7);background-image:repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(74,222,128,.10) 3px,rgba(74,222,128,.10) 4px),radial-gradient(2px 2px at 16% 24%,#4ade80 78%,transparent),radial-gradient(2px 2px at 52% 66%,#facc15 78%,transparent),radial-gradient(2px 2px at 84% 32%,#38bdf8 78%,transparent);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--retro-8bit,[data-quality="5"] .tv-theme-fx--retro-8bit,[data-quality="6"] .tv-theme-fx--retro-8bit{border:3px solid rgba(74,222,128,.7);background-image:repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(74,222,128,.13) 3px,rgba(74,222,128,.13) 4px),radial-gradient(2.5px 2.5px at 14% 20%,#4ade80 76%,transparent),radial-gradient(2.5px 2.5px at 46% 66%,#facc15 76%,transparent),radial-gradient(2px 2px at 78% 28%,#38bdf8 76%,transparent),radial-gradient(2px 2px at 88% 78%,#f43f5e 76%,transparent);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--retro-8bit::before,[data-quality="5"] .tv-theme-fx--retro-8bit::before,[data-quality="6"] .tv-theme-fx--retro-8bit::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(2px 2px at 10% 18%,#fff 72%,transparent),radial-gradient(3px 3px at 28% 58%,#4ade80 72%,transparent),radial-gradient(2px 2px at 46% 28%,#facc15 72%,transparent),radial-gradient(2.5px 2.5px at 64% 74%,#38bdf8 72%,transparent),radial-gradient(2px 2px at 80% 22%,#fff 72%,transparent),radial-gradient(3px 3px at 92% 62%,#f43f5e 72%,transparent);background-size:256px 256px;opacity:.62;animation:r8A 4.6s linear infinite}
[data-quality="5"] .tv-theme-fx--retro-8bit,[data-quality="6"] .tv-theme-fx--retro-8bit{border:4px solid rgba(74,222,128,.7)}
[data-quality="5"] .tv-theme-fx--retro-8bit::after,[data-quality="6"] .tv-theme-fx--retro-8bit::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(2.5px 16px at 16% 26%,#fff 24%,#4ade80 62%,transparent 76%),radial-gradient(2.5px 18px at 34% 68%,#fff 24%,#facc15 62%,transparent 76%),radial-gradient(2.5px 16px at 52% 20%,#fff 24%,#38bdf8 62%,transparent 76%),radial-gradient(2.5px 18px at 70% 62%,#fff 24%,#4ade80 62%,transparent 76%),radial-gradient(2.5px 16px at 86% 32%,#fff 24%,#f43f5e 62%,transparent 76%),radial-gradient(2px 14px at 94% 78%,#fff 24%,#facc15 62%,transparent 76%);background-size:256px 256px;opacity:.52;animation:r8B 6.4s linear infinite}
[data-quality="4"].tv-theme-retro-8bit::after,[data-quality="5"].tv-theme-retro-8bit::after,[data-quality="6"].tv-theme-retro-8bit::after{content:"👾 НОВЫЙ РЕКОРД · БОНУС-ЖИЗНЬ! 🕹️";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:4px;background:linear-gradient(90deg,#052e16,#16a34a,#4ade80);border:2px solid #4ade80;color:#000;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:r8C 18s ease-in-out infinite}
@keyframes r8A{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes r8B{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes r8C{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes r8PinPixel{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(-5px,2px,0) skewX(-18deg) scale(.86);opacity:.8}100%{transform:translate3d(0,0,0) skewX(-12deg) scale(.75);opacity:.38}}`,
  },

  idle: {
    bgClass: "bg-black",
    textClass: "text-[#4ade80]",
    ballClass: "bg-white/15 border-2 border-current",
    emoji: "👾",
    phase2: "ВСТАВЬ МОНЕТУ • НАЖМИ СТАРТ!",
    cta: "Побей аркадный рекорд!",
  },

  standby: {
    color: "#4ade80",
    rgb: "74,222,128",
    second: "#facc15",
    gradient: "from-green-300 via-emerald-400 to-yellow-400",
  },

  welcome: {
    title: "ВСТАВЬ МОНЕТУ · НАЖМИ СТАРТ!",
    subtitle: "8-битный картридж загружен · Выбей комбо x10 и БОНУС-ЖИЗНЬ!",
    badge: "👾 8-БИТ АРКАДА",
    borderColor: "#4ade80",
    glowColor: "rgba(74,222,128,0.8)",
    emojis: ["👾", "🕹️", "❤️", "⚡"],
  },

  postGame: {
    bg: "bg-black",
    trophy: "👾",
    title: "ИГРА ОКОНЧЕНА • НОВЫЙ РЕКОРД!",
    subtitle: "ВПИШИ ИМЯ В ЗАЛ СЛАВЫ 8-BIT!",
    winnerBadge: "🕹️ ARCADE LEGEND",
    titleClass: "text-[#4ade80]",
  },

  banners: {
    border: "#4ade80",
    glow: "rgba(74,222,128,0.85)",
    badge: "👾 Ретро 8-Бит ULTRA+",
    anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#000000] via-[#052e16] to-[#14532d]",
      border: "border-[#4ade80]",
      text: "text-[#4ade80]",
      font: "font-mono font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["👾", "🕹️", "❤️", "⚡", "💥"],
      DOUBLE: ["👾", "⚡", "❤️"],
      TRIPLE: ["🕹️", "👾", "⚡", "🔥"],
      TURKEY: ["👑", "👾", "⚡", "🏆", "❤️"],
      QUAD: ["⚡", "👑", "👾", "🕹️"],
      FIVE_PLUS: ["🌟", "👑", "👾", "🏆"],
      PERFECT: ["👑", "💎", "👾", "🌟", "🕹️"],
      SPARE: ["🕹️", "💚", "✨", "👾"],
      SPLIT: ["🔀", "👾", "🕹️"],
      FOUL: ["⚠️", "🚫", "💔"],
      GUTTER: ["💨", "💔", "👾"],
      MISS: ["💔", "💨", "👾"],
      PLAYER_JOINED: ["👾", "🕹️", "❤️", "✨"],
      PLAYER_LEFT: ["👋", "👾", "🕹️"],
      PLAYER_ELIMINATED: ["💀", "💔", "👾"],
      PLAYER_LIFE_LOST: ["💔", "👾", "⚠️"],
      _any: ["👾", "🕹️", "❤️"],
    },
    phrases: {
      good: [
        "КРИТИЧЕСКИЙ УДАР! {NAME} +1000 ОЧКОВ!",
        "СУПЕР-КОМБО Х10 ОТ {NAME}!",
        "БОНУС-ЖИЗНЬ ДЛЯ {NAME}!",
      ],
      bad: [
        "TRY AGAIN, {NAME}! ЖИЗНИ ЕЩЁ ЕСТЬ!",
        "CONTINUE? ЖМИ СТАРТ, {NAME}!",
      ],
      welcome: [
        "НОВЫЙ ИГРОК В ИГРЕ! ПРИВЕТСТВУЕМ {NAME}!",
        "НОВЫЙ ПРЕТЕНДЕНТ ВСТУПИЛ В ИГРУ — {NAME}!",
      ],
      farewell: [
        "РЕКОРД ЗАПИСАН! ДО ВСТРЕЧИ, {NAME}!",
        "ОТЛИЧНАЯ ПАРТИЯ, {NAME}!",
      ],
      eliminated: [
        "ИГРА ОКОНЧЕНА ДЛЯ {NAME} · ОТЛИЧНАЯ ПОПЫТКА!",
        "ПОПЫТКИ ЗАКОНЧИЛИСЬ — {NAME} ЗАВЕРШАЕТ ИГРУ!",
      ],
    },
  },

  mascots: [
    {
      emoji: "👾",
      anim: "patrol",
      quotes: [
        "ВСТАВЬ МОНЕТУ, {NAME}! Жми на БОНУС-ЖИЗНЬ!",
        "8-BIT POWER заряжен для {NAME}!",
      ],
    },
    {
      emoji: "🕹️",
      anim: "float",
      quotes: [
        "Джойстик наведён на страйк, {NAME}!",
      ],
    },
    {
      emoji: "❤️",
      anim: "pulse",
      quotes: [
        "+1 жизнь за точный бросок, {NAME}!",
      ],
    },
  ],

  ballIndicator: {
    style: "retro-hearts",
    custom: {
      frameBg: "bg-black/95",
      frameBorder: "border-[#4ade80]",
      closedCls: "bg-[#4ade80]/25 border-[#4ade80] text-[#4ade80] scale-105",
      missCls: "bg-[#1a0505] border-[#f43f5e] text-[#f43f5e]",
      aimCls: "bg-[#facc15]/20 border-[#facc15] text-[#facc15] animate-pulse",
      readyCls: "bg-[#050a05] border-[#4ade80]/35 text-[#4ade80]/55",
      bonusCls: "bg-gradient-to-br from-[#facc15] to-[#4ade80] border-white text-black scale-105",
      closedIcon: "❤️",
      missIcon: "💔",
      aimIcon: "👾",
      bonusIcon: "🕹️",
      label: "👾 1UP",
      labelColor: "text-[#4ade80]",
      shape: "rounded-md",
    },
  },

  pinDeck: {
    standFill: "#dcfce7",
    standStroke: "#4ade80",
    stripeColor: "#facc15",
    numberColor: "#000000",
    fallenFill: "#052e16",
    fallenStroke: "#16a34a",
    fallenNumberColor: "#4ade80",
    deckBorder: "rgba(74,222,128,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(74,222,128,0.3), rgba(250,204,21,0.35))",
    strikeText: "👾 БОНУС! КРИТИЧЕСКИЙ УДАР!",
    fallEffect: "glitch",
  },

  audio: {
    leadWave: "square",
    subWave: "square",
    fx: "laser_zap",
    reverbMix: 0.20,
    rhythmStyle: "arcade",
    tempoBpm: 140,
    scale: Array.of(261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25),
    strikeJingle: {
      notes: [261.63, 329.63, 440.0, 523.25, 659.25, 523.25, 440.0, 329.63],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "square",
      subWave: "square",
    },
    welcomeJingle: {
      notes: [261.63, 329.63, 440.0, 523.25, 659.25, 523.25, 440.0, 329.63, 261.63, 329.63, 440.0, 587.33, 659.25, 587.33, 440.0, 329.63, 261.63, 329.63, 440.0, 523.25, 659.25, 293.66, 659.25, 523.25, 440.0, 523.25, 659.25, 293.66, 392.0, 293.66, 659.25, 523.25],
      durs: [0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.171, 0.42],
      wave: "square",
    },
    missJingle: {
      notes: [392.0, 329.63, 293.66, 261.63],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "square",
    },
    bgLoop: {
      notes: [261.63, 329.63, 440.0, 523.25, 659.25, 523.25, 440.0, 329.63, 261.63, 329.63, 440.0, 587.33, 659.25, 587.33, 440.0, 329.63],
      bass: [130.81, 164.81, 220.0, 261.62, 329.62, 261.62, 220.0, 164.81, 130.81, 164.81, 220.0, 293.67, 329.62, 293.67, 220.0, 164.81],
      stepMs: 171,
      wave: "square",
    },
    sfx: {
      strike: "retro-8bit_strike",
      spare: "retro-8bit_spare",
      miss: "retro-8bit_miss",
      foul: "retro-8bit_foul",
    },
  },
};

export default retro_8bit_theme;
