/**
 * ═══ ТЕМА BoWSys v5.33+ · «Единороги» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const kids_pop_theme: ThemePlugin = {
  id: "kids-pop", name: "Единороги", category: "kids",
  genre: "Детская", styleLabel: "ULTRA+", emoji: "🦄",
  previewBg: "linear-gradient(135deg,#ec4899 0%,#facc15 52%,#38bdf8 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]",
    headerBg: "bg-white/90 text-slate-900 border-b-2 border-fuchsia-400",
    accent: "bg-gradient-to-r from-fuchsia-500 to-amber-400",
    accentText: "text-fuchsia-700",
    cardBg: "bg-white/90",
    cardBorder: "border-fuchsia-400/60 border-2",
    textPrimary: "text-slate-900",
    textSecondary: "text-slate-700",
    tableHeaderBg: "bg-fuchsia-100/90",
    tableRowHover: "hover:bg-white/75",
    tableRowActive: "bg-fuchsia-200/85 border-l-4 border-fuchsia-600",
    timerBg: "bg-fuchsia-500",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-fuchsia-600",
    tickerText: "text-white",
    glowColor: "rgba(236,72,153,0.32)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--kids-pop",
    customCss: `.tv-theme-kids-pop{background:#ff9ad5}
.tv-theme-kids-pop td[data-active-frame="true"]{background:rgba(236,72,153,.16);box-shadow:inset 0 0 0 1.5px rgba(217,70,239,.65)}
.tv-theme-kids-pop [data-pin-state="fallen"]{animation:kpPinRainbow .48s ease-out 1}
.tv-theme-fx--kids-pop{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--kids-pop{display:none!important}
[data-quality="2"] .tv-theme-fx--kids-pop{border:3px solid rgba(236,72,153,.55)}
[data-quality="3"] .tv-theme-fx--kids-pop{border:3px solid rgba(236,72,153,.7);background-image:radial-gradient(circle 6px at 14% 22%,#ec4899 70%,transparent),radial-gradient(circle 6px at 48% 62%,#facc15 70%,transparent),radial-gradient(circle 6px at 82% 34%,#06b6d4 70%,transparent);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--kids-pop,[data-quality="5"] .tv-theme-fx--kids-pop,[data-quality="6"] .tv-theme-fx--kids-pop{border:3px solid rgba(236,72,153,.85);background-image:radial-gradient(circle 6px at 14% 22%,#ec4899 70%,transparent),radial-gradient(circle 6px at 48% 62%,#facc15 70%,transparent),radial-gradient(circle 6px at 82% 34%,#06b6d4 70%,transparent);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--kids-pop::before,[data-quality="5"] .tv-theme-fx--kids-pop::before,[data-quality="6"] .tv-theme-fx--kids-pop::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 8px at 16% 20%,#fff 30%,#ec4899 70%,transparent),radial-gradient(circle 8px at 44% 58%,#fff 30%,#f59e0b 70%,transparent),radial-gradient(circle 8px at 74% 30%,#fff 30%,#06b6d4 70%,transparent),radial-gradient(circle 7px at 88% 76%,#fff 30%,#a855f7 70%,transparent);background-size:256px 256px;opacity:.65;animation:kpStarsFall 4.8s linear infinite}
[data-quality="5"] .tv-theme-fx--kids-pop,[data-quality="6"] .tv-theme-fx--kids-pop{border:4px solid #ec4899}
[data-quality="5"] .tv-theme-fx--kids-pop::after,[data-quality="6"] .tv-theme-fx--kids-pop::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 12px at 24% 38%,transparent 52%,#ec4899 56%,#f472b6 64%,transparent 68%),radial-gradient(circle 12px at 78% 68%,transparent 52%,#38bdf8 56%,#0284c7 64%,transparent 68%);background-size:256px 256px;opacity:.55;animation:kpRainbowDrift 6s ease-in-out infinite alternate}
[data-quality="5"].tv-theme-kids-pop::after,[data-quality="6"].tv-theme-kids-pop::after{content:"🦄 ВОЛШЕБНАЯ РАДУГА · ВРЕМЯ ЧУДЕС! 🌈";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#db2777,#f59e0b,#06b6d4);border:2px solid #fff;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:kpBanner 18s ease-in-out infinite}
@keyframes kpStarsFall{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes kpRainbowDrift{0%{transform:translate3d(-24px,-16px,0)}100%{transform:translate3d(24px,16px,0)}}
@keyframes kpBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes kpPinRainbow{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-6px,0) rotate(16deg) scale(.85);opacity:.75}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.4}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]", textClass: "text-fuchsia-700", ballClass: "bg-white/70 border-2 border-fuchsia-400",
    emoji: "🦄", phase2: "ВОЛШЕБНАЯ ИГРА НАЧИНАЕТСЯ!", cta: "Сделай свой самый сказочный бросок!",
  },
  standby: { color: "#ec4899", rgb: "236,72,153", second: "#facc15", gradient: "from-pink-400 via-amber-300 to-cyan-400" },
  welcome: {
    title: "УРА! ВОЛШЕБНАЯ ИГРА НАЧИНАЕТСЯ!",
    subtitle: "Радуга удачи с тобой · Сбивай все кегли!",
    badge: "🦄 ЕДИНОРОГИ · ПОП",
    borderColor: "#ec4899",
    glowColor: "rgba(236,72,153,0.75)",
    emojis: ["🦄","🌈","⭐","🎉"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]",
    trophy: "🦄",
    title: "УРА! ВОЛШЕБНАЯ ПОБЕДА!",
    subtitle: "САЛЮТ ИЗ ЗВЁЗДОЧЕК И РАДУЖНОГО КОНФЕТТИ!",
    winnerBadge: "🦄 СУПЕР-ЗВЕЗДА",
    titleClass: "text-fuchsia-700",
  },
  banners: {
    border: "#ec4899", glow: "rgba(236,72,153,0.75)", badge: "🦄 Единороги ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-fuchsia-600 via-pink-500 to-amber-500",
      border: "border-white",
      text: "text-white",
      font: "font-sans font-black tracking-wide",
    },
    emojis: {
      STRIKE: ["🦄","🌈","⭐","🎉","✨"],
      DOUBLE: ["🦄","⭐","🌈"],
      TRIPLE: ["🌈","🦄","⭐","🎉"],
      TURKEY: ["👑","🦄","🌈","⭐","🎉"],
      QUAD: ["⭐","👑","🦄","🌈"],
      FIVE_PLUS: ["🌟","👑","🦄","🌈"],
      PERFECT: ["👑","🦄","🌈","🏆","⭐"],
      SPARE: ["🌈","✨","🦄","👏"],
      SPLIT: ["🎀","🦄","✨"],
      FOUL: ["🙈","🌈","✨"],
      GUTTER: ["☁️","🦄","🌈"],
      MISS: ["🎈","✨","🦄"],
      PLAYER_JOINED: ["🦄","🌈","🎉","✨"],
      PLAYER_LEFT: ["👋","🦄","🌈"],
      PLAYER_ELIMINATED: ["🌈","🦄","⭐"],
      PLAYER_LIFE_LOST: ["💖","🦄","✨"],
      _any: ["🦄","🌈","⭐"],
    },
    phrases: {
      good: ["УРА! {NAME} ВЫБИЛ ВОЛШЕБНЫЙ СТРАЙК!","СУПЕР-ЗВЕЗДА {NAME} — ВСЕ КЕГЛИ УПАЛИ!","РАДУЖНЫЙ УДАР ОТ {NAME}!"],
      bad: ["ЕЩЁ ЧУТЬ-ЧУТЬ, {NAME} — У ТЕБЯ ВСЁ ПОЛУЧИТСЯ!","ВОЛШЕБНЫЙ ШАР ГОТОВ К НОВОМУ БРОСКУ, {NAME}!"],
      welcome: ["УРА! К НАМ ПРИСОЕДИНЯЕТСЯ {NAME}!","ПРИВЕТСТВУЕМ СУПЕР-ИГРОКА {NAME}!"],
      farewell: ["СПАСИБО ЗА ВЕСЁЛУЮ ИГРУ, {NAME}!","ДО НОВЫХ ВСТРЕЧ НА РАДУГЕ, {NAME}!"],
      eliminated: ["СПАСИБО ЗА ОТЛИЧНУЮ ИГРУ, {NAME}!","{NAME} ЗАВЕРШАЕТ ВОЛШЕБНЫЙ ТУРНИР!"],
    },
  },
  mascots: [
    { emoji: "🦄", anim: "float", quotes: ["Ура, {NAME}! Давай выбьем волшебный страйк!","Твой шар заряжен магией радуги, {NAME}!"] },
    { emoji: "🌈", anim: "patrol", quotes: ["Кто тут самый меткий, {NAME}?"] },
    { emoji: "⭐", anim: "pulse", quotes: ["Звёздочки болеют за тебя, {NAME}!"] },
  ],
  ballIndicator: {
    style: "unicorn-stars",
    custom: {
      frameBg: "bg-white/95",
      frameBorder: "border-fuchsia-500",
      closedCls: "bg-gradient-to-br from-fuchsia-500 to-amber-400 border-white text-white scale-105",
      missCls: "bg-slate-100 border-slate-300 text-slate-500",
      aimCls: "bg-fuchsia-100 border-fuchsia-500 text-fuchsia-700 animate-pulse",
      readyCls: "bg-pink-50 border-pink-300 text-pink-400",
      bonusCls: "bg-gradient-to-br from-amber-300 via-fuchsia-500 to-cyan-400 border-white text-white scale-105",
      closedIcon: "🦄",
      missIcon: "☁️",
      aimIcon: "⭐",
      bonusIcon: "👑",
      label: "🦄 РАДУГА",
      labelColor: "text-fuchsia-600",
      shape: "rounded-full",
    },
  },
  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#ec4899",
    stripeColor: "#f59e0b",
    numberColor: "#831843",
    fallenFill: "#fce7f3",
    fallenStroke: "#f472b6",
    fallenNumberColor: "#be185d",
    deckBorder: "rgba(236,72,153,0.55)",
    deckGlow: "linear-gradient(to bottom, rgba(236,72,153,0.25), rgba(250,204,21,0.35))",
    strikeText: "🦄 ВОЛШЕБНЫЙ СТРАЙК!",
    fallEffect: "sparks",
  },
  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "cartoon_boing",
    reverbMix: 0.20,
    rhythmStyle: "playful",
    tempoBpm: 122,
    scale: Array.of(523.0, 587.0, 659.0, 784.0, 880.0, 1047.0, 1175.0, 1319.0),
    strikeJingle: {
      notes: [523.0, 659.0, 880.0, 1047.0, 1319.0, 1047.0, 880.0, 659.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "triangle",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [523.0, 659.0, 880.0, 1175.0, 1319.0, 1175.0, 880.0, 659.0, 523.0, 659.0, 880.0, 1047.0, 1319.0, 1047.0, 880.0, 659.0, 523.0, 784.0, 1047.0, 1319.0, 587.0, 1319.0, 1047.0, 784.0, 523.0, 659.0, 880.0, 1175.0, 1319.0, 1175.0, 880.0, 659.0],
      durs: [0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.42],
      wave: "triangle",
    },
    missJingle: {
      notes: [784.0, 659.0, 587.0, 523.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [523.0, 659.0, 880.0, 1175.0, 1319.0, 1175.0, 880.0, 659.0, 523.0, 659.0, 880.0, 1047.0, 1319.0, 1047.0, 880.0, 659.0],
      bass: [261.5, 329.5, 440.0, 587.5, 659.5, 587.5, 440.0, 329.5, 261.5, 329.5, 440.0, 523.5, 659.5, 523.5, 440.0, 329.5],
      stepMs: 197,
      wave: "triangle",
    },
    sfx: {
      strike: "kids-pop_strike",
      spare: "kids-pop_spare",
      miss: "kids-pop_miss",
      foul: "kids-pop_foul",
    },
  },
};
export default kids_pop_theme;
