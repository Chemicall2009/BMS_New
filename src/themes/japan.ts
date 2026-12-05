import type { ThemePlugin } from "./types";

const japan_theme: ThemePlugin = {
  id: "japan",
  name: "Япония · Сакура ULTRA+",
  category: "movies",
  emoji: "🌸",
  previewBg: "linear-gradient(135deg, #2d1436 0%, #f472b6 55%, #fbcfe8 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#1f0d26] via-[#3b1542] to-[#1a0b24]",
    headerBg: "bg-[#240f2c]/95 text-pink-50 border-b-2 border-pink-400/70",
    accent: "bg-gradient-to-r from-pink-500 to-rose-300",
    accentText: "text-pink-200",
    cardBg: "bg-[#2a1233]/90",
    cardBorder: "border-pink-400/50 border-2",
    textPrimary: "text-pink-50",
    textSecondary: "text-pink-200/85",
    tableHeaderBg: "bg-pink-500/20",
    tableRowHover: "hover:bg-pink-400/15",
    tableRowActive: "bg-pink-500/25 border-l-4 border-pink-300",
    timerBg: "bg-pink-600",
    timerBorder: "border-pink-200",
    timerText: "text-white",
    tickerBg: "bg-[#381340]",
    tickerText: "text-pink-100",
    glowColor: "rgba(244,114,182,0.26)",
    fontFamily: "font-serif font-bold",
    fxClass: "tv-theme-fx--japan",
    accentGlow: "shadow-none",
    customCss: `
      .tv-theme-japan { background: #1f0d26; }
      /* Строго z-index: 1 — ПОД таблицей счёта, чтобы цифры и имена читались идеально */
      .tv-theme-fx--japan {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        z-index: 1;
        transform: translateZ(0);
        backface-visibility: hidden;
        will-change: opacity, transform;
      }

      /* Уровень 1 (Эконом): отключение всех эффектов */
      [data-quality="1"] .tv-theme-fx--japan { display: none !important; }

      /* Уровень 2 (Базовый): нежный розовый контур сада сакуры */
      [data-quality="2"] .tv-theme-fx--japan {
        border: 3px solid rgba(244, 114, 182, 0.55);
      }

      /* Уровень 3 (Стандарт): лёгкие вытянутые лепестки сакуры (POT-тайл 256x256) */
      [data-quality="3"] .tv-theme-fx--japan {
        border: 3px solid rgba(251, 207, 232, 0.65);
        background-image:
          radial-gradient(7px 3.5px at 18% 24%, #fbcfe8 60%, #f472b6 75%, transparent),
          radial-gradient(6px 3px at 54% 68%, #ffffff 55%, #f9a8d4 75%, transparent),
          radial-gradient(7px 3.5px at 84% 32%, #f472b6 65%, transparent);
        background-size: 256px 256px;
        opacity: 0.45;
      }

      /* Уровень 4 (Высокий): плавное маятниковое падение лепестков сакуры на ветру (::before, GPU translate3d) */
      [data-quality="4"] .tv-theme-fx--japan,
      [data-quality="5"] .tv-theme-fx--japan,
      [data-quality="6"] .tv-theme-fx--japan {
        border: 3px solid rgba(244, 114, 182, 0.85);
        background-image:
          radial-gradient(8px 4px at 14% 20%, #ffffff 30%, #f9a8d4 72%, transparent),
          radial-gradient(7px 3.5px at 46% 68%, #fbcfe8 35%, #ec4899 74%, transparent),
          radial-gradient(8px 4px at 78% 28%, #ffffff 30%, #f472b6 72%, transparent),
          radial-gradient(6px 3px at 88% 78%, #fde68a 40%, #f59e0b 76%, transparent);
        background-size: 256px 256px;
        opacity: 0.48;
      }
      [data-quality="4"] .tv-theme-fx--japan::before,
      [data-quality="5"] .tv-theme-fx--japan::before,
      [data-quality="6"] .tv-theme-fx--japan::before {
        content: "";
        position: absolute;
        inset: -64px -32px;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform;
        /* Вытянутые лепестки сакуры (9x4.5px), покачивающиеся влево-вправо при падении */
        background-image:
          radial-gradient(9px 4.5px at 12% 18%, #ffffff 28%, #f9a8d4 70%, transparent),
          radial-gradient(8px 4px at 28% 56%, #fbcfe8 32%, #ec4899 72%, transparent),
          radial-gradient(10px 5px at 46% 28%, #ffffff 28%, #f472b6 70%, transparent),
          radial-gradient(8px 4px at 64% 74%, #fce7f3 32%, #db2777 72%, transparent),
          radial-gradient(9px 4.5px at 80% 22%, #ffffff 28%, #f9a8d4 70%, transparent),
          radial-gradient(7px 3.5px at 92% 62%, #fbcfe8 32%, #f472b6 72%, transparent);
        background-size: 256px 256px;
        opacity: 0.65;
        animation: jpSakuraSwayFall 5.2s ease-in-out infinite;
      }

      /* Уровень 5 и 6 (ULTRA+): тёплые золотые фонарики и встречный ветер лепестков (::after) + свиток-баннер */
      [data-quality="5"] .tv-theme-fx--japan,
      [data-quality="6"] .tv-theme-fx--japan {
        border: 4px solid #fbcfe8;
      }
      [data-quality="5"] .tv-theme-fx--japan::after,
      [data-quality="6"] .tv-theme-fx--japan::after {
        content: "";
        position: absolute;
        inset: -48px -32px;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform;
        background-image:
          radial-gradient(7px 9px at 16% 24%, #ffffff 25%, #fde047 62%, transparent 72%),
          radial-gradient(4.5px 9px at 34% 68%, #ffffff 28%, #f472b6 68%, transparent 76%),
          radial-gradient(7px 9px at 52% 18%, #fef08a 30%, #f59e0b 65%, transparent 74%),
          radial-gradient(4.5px 9px at 70% 62%, #ffffff 28%, #ec4899 68%, transparent 76%),
          radial-gradient(7px 9px at 86% 30%, #ffffff 25%, #fde047 62%, transparent 72%),
          radial-gradient(4.5px 8px at 94% 78%, #fbcfe8 30%, #f472b6 68%, transparent 76%);
        background-size: 256px 256px;
        opacity: 0.55;
        animation: jpLanternDrift 6.4s ease-in-out infinite alternate;
      }

      [data-quality="4"].tv-theme-japan::after,
      [data-quality="5"].tv-theme-japan::after,
      [data-quality="6"].tv-theme-japan::after {
        content: "🌸 ГАРМОНИЯ И ТОЧНОСТЬ · БАНЗАЙ! 🏮";
        position: absolute;
        top: 66px;
        right: 22px;
        z-index: 45;
        pointer-events: none;
        padding: 6px 16px;
        border-radius: 999px;
        background: linear-gradient(90deg, #831843 0%, #db2777 50%, #f472b6 100%);
        border: 2px solid #fbcfe8;
        color: #ffffff;
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        transform: translate3d(130%, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        animation: jpBannerSlide 18s ease-in-out infinite;
      }

      @keyframes jpSakuraSwayFall {
        0%   { transform: translate3d(-26px, -64px, 0); }
        50%  { transform: translate3d(26px, -32px, 0); }
        100% { transform: translate3d(-26px, 0, 0); }
      }
      @keyframes jpLanternDrift {
        0%   { transform: translate3d(22px, 24px, 0); }
        100% { transform: translate3d(-22px, -24px, 0); }
      }
      @keyframes jpBannerSlide {
        0%, 70%   { transform: translate3d(130%, 0, 0); opacity: 0; }
        75%       { transform: translate3d(0, 0, 0); opacity: 1; }
        91%       { transform: translate3d(0, 0, 0); opacity: 1; }
        96%, 100% { transform: translate3d(130%, 0, 0); opacity: 0; }
      }
    `,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#1f0d26] via-[#3b1542] to-[#1a0b24]",
    textClass: "text-pink-200",
    ballClass: "bg-pink-400/20 border-2 border-pink-300/60",
    emoji: "🌸",
    phase2: "САД САКУРЫ · ВРЕМЯ ПОБЕЖДАТЬ!",
    cta: "Сделай свой идеальный бросок дзен!",
  },
  standby: {
    color: "#f472b6",
    rgb: "244,114,182",
    second: "#fbcfe8",
    gradient: "from-pink-300 via-rose-400 to-fuchsia-600",
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#1f0d26] via-[#3b1542] to-[#1a0b24]",
    trophy: "🏮",
    title: "БАНЗАЙ! ВЕЛИКАЯ ПОБЕДА!",
    subtitle: "ГАРМОНИЯ ДУХА И ТОЧНОСТИ БРОСКА!",
    winnerBadge: "🌸 МАСТЕР САКУРЫ",
    titleClass: "text-pink-200",
  },
  banners: {
    border: "#f472b6",
    glow: "rgba(244,114,182,0.75)",
    anim: "spark",
    badge: "🌸 Япония · Сакура ULTRA+",
    emojis: {
      STRIKE: ["🌸", "🏮", "✨", "🏆"],
      SPARE: ["🌸", "🏮", "✨"],
      TURKEY: ["👑", "🌸", "🏮", "🏆"],
      _any: ["🌸", "🏮"],
    },
    phrases: {
      good: [
        "БАНЗАЙ! ИДЕАЛЬНЫЙ СТРАЙК ОТ {NAME}!",
        "ГАРМОНИЯ И ТОЧНОСТЬ, {NAME}!",
        "ЛЕПЕСТКИ САКУРЫ В ЧЕСТЬ {NAME}!",
      ],
      bad: [
        "СПОКОЙСТВИЕ ДЗЕН, {NAME}!",
        "СЛЕДУЮЩИЙ БРОСОК ПРИНЕСЁТ УДАЧУ, {NAME}!",
      ],
    },
  },
  mascots: [
    {
      emoji: "🌸",
      anim: "pulse",
      quotes: ["БАНЗАЙ! ИДЕАЛЬНЫЙ СТРАЙК, {NAME}!", "ГАРМОНИЯ И ТОЧНОСТЬ, {NAME}!"],
    },
  ],
  ballIndicator: { style: "japan-lanterns" },
  audio: {
    leadWave: "sine",
    subWave: "sine",
    fx: "crystal_chime",
    reverbMix: 0.24,
    rhythmStyle: "oriental",
    scale: Array.of(293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 880.0),
  },
};

export default japan_theme;
