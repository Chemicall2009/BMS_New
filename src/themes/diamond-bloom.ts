import type { ThemePlugin } from "./types";

const diamond_bloom_theme: ThemePlugin = {
  id: "diamond-bloom",
  name: "Бриллианты",
  category: "glamour",
  emoji: "💎",
  previewBg: "linear-gradient(135deg, #0d0510 0%, #db2777 52%, #fbbf24 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#0d0510] via-[#1a0b1e] to-[#1c0a08]",
    headerBg: "bg-[#150818]/95 text-pink-50 border-b-2 border-pink-500",
    accent: "bg-gradient-to-r from-pink-600 to-amber-400",
    accentText: "text-amber-300",
    cardBg: "bg-[#170a1a]/90",
    cardBorder: "border-pink-500/50 border-2",
    textPrimary: "text-slate-50",
    textSecondary: "text-pink-300/85",
    tableHeaderBg: "bg-pink-600/20",
    tableRowHover: "hover:bg-amber-400/15",
    tableRowActive: "bg-pink-600/25 border-l-4 border-amber-400",
    timerBg: "bg-pink-600",
    timerBorder: "border-amber-300",
    timerText: "text-white",
    tickerBg: "bg-[#1f0a16]",
    tickerText: "text-amber-300",
    glowColor: "rgba(236,72,153,0.26)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--diamond-bloom",
    accentGlow: "shadow-none",
    customCss: `
      .tv-theme-diamond-bloom { background: #0d0510; }
      /* z-index: 1 — ПОД таблицей счёта */
      .tv-theme-fx--diamond-bloom {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        z-index: 1;
        transform: translateZ(0);
        backface-visibility: hidden;
        will-change: opacity, transform;
      }

      /* Уровень 1 (Эконом): отключение эффектов */
      [data-quality="1"] .tv-theme-fx--diamond-bloom { display: none !important; }

      /* Уровень 2 (Базовый): статичный розово-золотой контур бутика */
      [data-quality="2"] .tv-theme-fx--diamond-bloom {
        border: 3px solid rgba(236, 72, 153, 0.55);
      }

      /* Уровень 3 (Стандарт): рассыпанные бриллиантовые блики (POT-тайл 256x256) */
      [data-quality="3"] .tv-theme-fx--diamond-bloom {
        border: 3px solid rgba(251, 191, 36, 0.65);
        background-image:
          radial-gradient(3px 3px at 18% 24%, #fbbf24 60%, transparent 72%),
          radial-gradient(3px 3px at 54% 68%, #f472b6 60%, transparent 72%),
          radial-gradient(2.5px 2.5px at 84% 32%, #fff 60%, transparent 72%);
        background-size: 256px 256px;
        opacity: 0.45;
      }

      /* Уровень 4 (Высокий): падающие хрустальные искры (::before, GPU translate3d) */
      [data-quality="4"] .tv-theme-fx--diamond-bloom,
      [data-quality="5"] .tv-theme-fx--diamond-bloom,
      [data-quality="6"] .tv-theme-fx--diamond-bloom {
        border: 3px solid rgba(251, 191, 36, 0.85);
        background-image:
          radial-gradient(4px 4px at 14% 20%, #fff 30%, #fbbf24 68%, transparent 76%),
          radial-gradient(4px 4px at 46% 68%, #fff 30%, #f472b6 68%, transparent 76%),
          radial-gradient(3.5px 3.5px at 78% 28%, #fdf2f8 35%, #db2777 70%, transparent 78%),
          radial-gradient(3.5px 3.5px at 88% 78%, #fef3c7 35%, #f59e0b 70%, transparent 78%);
        background-size: 256px 256px;
        opacity: 0.48;
      }
      [data-quality="4"] .tv-theme-fx--diamond-bloom::before,
      [data-quality="5"] .tv-theme-fx--diamond-bloom::before,
      [data-quality="6"] .tv-theme-fx--diamond-bloom::before {
        content: "";
        position: absolute;
        inset: -64px 0;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform;
        /* Падающие бриллиантовые капли и золотая пыль в 256x256 POT-тайле */
        background-image:
          radial-gradient(3px 16px at 12% 18%, #fff 28%, #fbbf24 66%, transparent 75%),
          radial-gradient(4px 4px at 30% 56%, #fdf2f8 30%, #f472b6 66%, transparent 75%),
          radial-gradient(3px 18px at 48% 28%, #fff 28%, #db2777 66%, transparent 75%),
          radial-gradient(4px 4px at 66% 74%, #fef3c7 30%, #f59e0b 66%, transparent 75%),
          radial-gradient(3px 16px at 82% 22%, #fff 28%, #fbbf24 66%, transparent 75%),
          radial-gradient(3.5px 3.5px at 92% 62%, #fff 30%, #f472b6 66%, transparent 75%);
        background-size: 256px 256px;
        opacity: 0.65;
        animation: dbDiamondFall 3.4s linear infinite;
      }

      /* Уровень 5 и 6 (ULTRA+): встречное шелковое сияние (::after) + периодический баннер */
      [data-quality="5"] .tv-theme-fx--diamond-bloom,
      [data-quality="6"] .tv-theme-fx--diamond-bloom {
        border: 4px solid #fbbf24;
      }
      [data-quality="5"] .tv-theme-fx--diamond-bloom::after,
      [data-quality="6"] .tv-theme-fx--diamond-bloom::after {
        content: "";
        position: absolute;
        inset: -64px;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform;
        background-image:
          radial-gradient(6px 6px at 16% 24%, #fff 25%, #fbbf24 62%, transparent 74%),
          radial-gradient(5px 5px at 34% 68%, #fdf2f8 30%, #f472b6 65%, transparent 76%),
          radial-gradient(6px 6px at 52% 18%, #fff 25%, #db2777 62%, transparent 74%),
          radial-gradient(5px 5px at 70% 62%, #fef3c7 30%, #f59e0b 65%, transparent 76%),
          radial-gradient(6px 6px at 86% 30%, #fff 25%, #f472b6 62%, transparent 74%),
          radial-gradient(5px 5px at 94% 78%, #fff 30%, #fbbf24 65%, transparent 76%);
        background-size: 256px 256px;
        opacity: 0.55;
        animation: dbSilkShine 5.5s ease-in-out infinite alternate;
      }

      [data-quality="4"].tv-theme-diamond-bloom::after,
      [data-quality="5"].tv-theme-diamond-bloom::after,
      [data-quality="6"].tv-theme-diamond-bloom::after {
        content: "💎 БРИЛЛИАНТОВОЕ СОЦВЕТИЕ · РОСКОШЬ! ✨";
        position: absolute;
        top: 66px;
        right: 22px;
        z-index: 45;
        pointer-events: none;
        padding: 6px 16px;
        border-radius: 999px;
        background: linear-gradient(90deg, #9d174d 0%, #db2777 50%, #b45309 100%);
        border: 2px solid #fde047;
        color: #ffffff;
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        transform: translate3d(130%, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        animation: dbBannerSlide 18s ease-in-out infinite;
      }

      @keyframes dbDiamondFall {
        0%   { transform: translate3d(0, -64px, 0); }
        100% { transform: translate3d(0, 0, 0); }
      }
      @keyframes dbSilkShine {
        0%   { transform: translate3d(-22px, -18px, 0); }
        100% { transform: translate3d(22px, 18px, 0); }
      }
      @keyframes dbBannerSlide {
        0%, 70%   { transform: translate3d(130%, 0, 0); opacity: 0; }
        75%       { transform: translate3d(0, 0, 0); opacity: 1; }
        91%       { transform: translate3d(0, 0, 0); opacity: 1; }
        96%, 100% { transform: translate3d(130%, 0, 0); opacity: 0; }
      }
    `,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#0d0510] via-[#1a0b1e] to-[#1c0a08]",
    textClass: "text-amber-300",
    ballClass: "bg-pink-500/20 border-2 border-amber-400/60",
    emoji: "💎",
    phase2: "БУТИК ОТКРЫВАЕТ ДВЕРИ!",
    cta: "Сияй ярче бриллиантов на дорожке!",
  },
  standby: {
    color: "#fbbf24",
    rgb: "251,191,36",
    second: "#ec4899",
    gradient: "from-pink-500 via-rose-400 to-amber-300",
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#0d0510] via-[#1a0b1e] to-[#1c0a08]",
    trophy: "👑",
    title: "КОРОЛЕВА БРИЛЛИАНТОВ!",
    subtitle: "РОСКОШЬ И БЛЕСК ПОКОРЕНЫ!",
    winnerBadge: "💎 DIAMOND DIVA",
    titleClass: "text-amber-300",
  },
  banners: {
    border: "#fbbf24",
    glow: "rgba(236,72,153,0.75)",
    anim: "spark",
    badge: "💎 Бриллиантовое Соцветие · ULTRA+",
    emojis: {
      STRIKE: ["💎", "👑", "✨", "💖"],
      SPARE: ["💎", "✨", "🌸"],
      TURKEY: ["👑", "💎", "💖", "🌟"],
      _any: ["💎", "✨"],
    },
    phrases: {
      good: [
        "БРИЛЛИАНТОВЫЙ БЛЕСК, {NAME}!",
        "РОСКОШНЫЙ УДАР КОРОЛЕВЫ, {NAME}!",
        "СИЯНИЕ ВЫСШЕЙ ПРОБЫ, {NAME}!",
      ],
      bad: [
        "ПОЛИРУЙ БРИЛЛИАНТ, {NAME}!",
        "ТВОЙ БЛЕСК НЕ МОЖЕТ ПОБЛЕДНЕТЬ, {NAME}!",
      ],
    },
  },
  mascots: [
    {
      emoji: "💎",
      anim: "pulse",
      quotes: ["БРИЛЛИАНТОВЫЙ БЛЕСК, {NAME}!", "РОСКОШНЫЙ УДАР, {NAME}!"],
    },
  ],
  ballIndicator: { style: "diamond-sparkle" },
  audio: {
    leadWave: "sine",
    subWave: "triangle",
    fx: "crystal_chime",
    reverbMix: 0.32,
    rhythmStyle: "elegant",
    scale: Array.of(261.63, 329.63, 392.0, 493.88, 523.25, 659.25, 783.99, 1046.5),
  },
};

export default diamond_bloom_theme;