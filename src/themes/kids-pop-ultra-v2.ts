import type { ThemePlugin } from "./types";

/**
 * Kids Pop ULTRA+ v2.0
 * Яркая детская тема: единорог, радуга, звёзды и конфетти.
 *
 * Оптимизация эффектов для слабых TV-приставок:
 * • Quality 1 — эффекты отключены
 * • Quality 2 — только статическая рамка
 * • Quality 3 — статические частицы
 * • Quality 4 — один анимированный слой
 * • Quality 5–6 — второй слой и тематический баннер
 * • Анимации используют transform + opacity
 * • Фоновые тайлы 256×256
 */

const kids_pop_theme: ThemePlugin = {
  id: "kids-pop-ultra-v2",
  name: "Детский Поп v2",
  category: "kids",
  emoji: "🦄",
  previewBg: "linear-gradient(135deg, #ec4899 0%, #facc15 52%, #5ee7ff 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]",
    headerBg: "bg-white/75 text-slate-900 border-b-2 border-fuchsia-400",
    accent: "bg-gradient-to-r from-fuchsia-500 via-pink-400 to-cyan-400",
    accentText: "text-fuchsia-700",
    accentGlow: "shadow-none",
    cardBg: "bg-white/85",
    cardBorder: "border-fuchsia-200 border-2",
    textPrimary: "text-slate-900",
    textSecondary: "text-slate-700",
    tableHeaderBg: "bg-white/75",
    tableRowHover: "hover:bg-white/65",
    tableRowActive: "bg-fuchsia-200/80 border-l-4 border-fuchsia-500",
    timerBg: "bg-fuchsia-500",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-fuchsia-600",
    tickerText: "text-white",
    glowColor: "rgba(236,72,153,0.28)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--kids-pop-ultra-v2",

    customCss: `
      .tv-theme-kids-pop-ultra-v2 {
        background-color: #ff9ad5;
      }

      .tv-theme-fx--kids-pop-ultra-v2 {
        position: absolute;
        inset: 0;
        z-index: 1;
        overflow: hidden;
        pointer-events: none;
        transform: translateZ(0);
        backface-visibility: hidden;
        will-change: opacity, transform;
      }

      /* Quality 1: полностью отключаем декор */
      [data-quality="1"] .tv-theme-fx--kids-pop-ultra-v2 {
        display: none !important;
      }

      /* Quality 2: только лёгкая статическая рамка */
      [data-quality="2"] .tv-theme-fx--kids-pop-ultra-v2 {
        border: 2px solid rgba(236, 72, 153, 0.55);
      }

      /* Quality 3: неподвижные звёздочки */
      [data-quality="3"] .tv-theme-fx--kids-pop-ultra-v2 {
        border: 2px solid rgba(250, 204, 21, 0.8);
        background-image:
          radial-gradient(3px 3px at 14% 22%, #fff 60%, transparent 75%),
          radial-gradient(4px 4px at 38% 72%, #ec4899 60%, transparent 75%),
          radial-gradient(3px 3px at 68% 34%, #38bdf8 60%, transparent 75%),
          radial-gradient(3px 3px at 88% 78%, #facc15 60%, transparent 75%);
        background-size: 256px 256px;
        opacity: 0.55;
      }

      /* Quality 4: один слой мягко летящих конфетти */
      [data-quality="4"] .tv-theme-fx--kids-pop-ultra-v2,
      [data-quality="5"] .tv-theme-fx--kids-pop-ultra-v2,
      [data-quality="6"] .tv-theme-fx--kids-pop-ultra-v2 {
        border: 3px solid rgba(236, 72, 153, 0.72);
        background-image:
          radial-gradient(3px 3px at 12% 18%, #fff 55%, transparent 76%),
          radial-gradient(4px 4px at 34% 64%, #facc15 55%, transparent 76%),
          radial-gradient(3px 3px at 61% 28%, #38bdf8 55%, transparent 76%),
          radial-gradient(4px 4px at 86% 76%, #ec4899 55%, transparent 76%);
        background-size: 256px 256px;
        opacity: 0.52;
      }

      [data-quality="4"] .tv-theme-fx--kids-pop-ultra-v2::before,
      [data-quality="5"] .tv-theme-fx--kids-pop-ultra-v2::before,
      [data-quality="6"] .tv-theme-fx--kids-pop-ultra-v2::before {
        content: "";
        position: absolute;
        inset: -56px 0;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform;
        background-image:
          radial-gradient(3px 12px at 12% 18%, #fff 25%, #f9a8d4 70%, transparent 80%),
          radial-gradient(4px 4px at 31% 58%, #fff 25%, #38bdf8 70%, transparent 80%),
          radial-gradient(3px 12px at 52% 32%, #fff 25%, #facc15 70%, transparent 80%),
          radial-gradient(4px 4px at 72% 76%, #fff 25%, #c084fc 70%, transparent 80%),
          radial-gradient(3px 12px at 89% 24%, #fff 25%, #fb7185 70%, transparent 80%);
        background-size: 256px 256px;
        opacity: 0.62;
        animation: kidsPopDrift 7s linear infinite;
      }

      /* Quality 5–6: дополнительный редкий слой конфетти */
      [data-quality="5"] .tv-theme-fx--kids-pop-ultra-v2::after,
      [data-quality="6"] .tv-theme-fx--kids-pop-ultra-v2::after {
        content: "";
        position: absolute;
        inset: -42px;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform;
        background-image:
          radial-gradient(5px 5px at 18% 25%, #fff 25%, #facc15 68%, transparent 78%),
          radial-gradient(4px 4px at 42% 72%, #fff 25%, #ec4899 68%, transparent 78%),
          radial-gradient(5px 5px at 67% 18%, #fff 25%, #38bdf8 68%, transparent 78%),
          radial-gradient(4px 4px at 88% 62%, #fff 25%, #c084fc 68%, transparent 78%);
        background-size: 256px 256px;
        opacity: 0.48;
        animation: kidsPopFloat 9s ease-in-out infinite alternate;
      }

      /* Тематический баннер включается только на высоких настройках */
      [data-quality="5"].tv-theme-kids-pop-ultra-v2::after,
      [data-quality="6"].tv-theme-kids-pop-ultra-v2::after {
        content: "🌈 MAGIC BOWLING · SUPER STAR! 🦄";
        position: absolute;
        top: 66px;
        right: 18px;
        z-index: 45;
        pointer-events: none;
        padding: 6px 14px;
        border-radius: 999px;
        background: linear-gradient(90deg, #db2777, #9333ea, #0891b2);
        border: 2px solid #fde047;
        color: #fff;
        font-size: 12px;
        font-weight: 900;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        transform: translate3d(130%, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        animation: kidsPopBanner 20s ease-in-out infinite;
      }

      @keyframes kidsPopDrift {
        0% { transform: translate3d(0, 54px, 0); }
        100% { transform: translate3d(0, -8px, 0); }
      }

      @keyframes kidsPopFloat {
        0% { transform: translate3d(-16px, -12px, 0); }
        100% { transform: translate3d(16px, 12px, 0); }
      }

      @keyframes kidsPopBanner {
        0%, 72% { transform: translate3d(130%, 0, 0); opacity: 0; }
        77%, 91% { transform: translate3d(0, 0, 0); opacity: 1; }
        97%, 100% { transform: translate3d(130%, 0, 0); opacity: 0; }
      }

      @media (prefers-reduced-motion: reduce) {
        .tv-theme-fx--kids-pop-ultra-v2::before,
        .tv-theme-fx--kids-pop-ultra-v2::after,
        .tv-theme-kids-pop-ultra-v2::after {
          animation: none !important;
        }
      }
    `,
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
    glow: "rgba(56,189,248,0.7)",
    anim: "spark",
    badge: "🌈 Kids Pop · Волшебная арена",
    emojis: {
      STRIKE: ["🦄", "🌈", "⭐", "🎉", "💖"],
      SPARE: ["✨", "🎯", "🌟", "👏"],
      TURKEY: ["👑", "🦄", "💎", "🔥"],
      PERFECT: ["🏆", "👑", "🌈", "💖"],
      FOUL: ["🙈", "💫", "🍀"],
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
    },
  },

  mascots: [
    {
      emoji: "🦄",
      anim: "pulse",
      quotes: [
        "ТЫ СУПЕРЗВЕЗДА, {NAME}!",
        "ПОЙМАЙ РАДУГУ И СДЕЛАЙ СТРАЙК, {NAME}!",
        "ВОЛШЕБСТВО НА ТВОЕЙ СТОРОНЕ, {NAME}!",
      ],
    },
    {
      emoji: "🌈",
      anim: "pulse",
      quotes: [
        "ПУСТЬ ТВОЙ БРОСОК БУДЕТ ЯРКИМ!",
        "УЛЫБНИСЬ — И ВПЕРЁД К ПОБЕДЕ!",
      ],
    },
  ],

  ballIndicator: {
    style: "kids-stars",
  },

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "cartoon_boing",
    reverbMix: 0.12,
    rhythmStyle: "playful",
    scale: Array.of(523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51),
  },
};

export default kids_pop_theme;
