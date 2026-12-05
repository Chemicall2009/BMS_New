import type { ThemePlugin } from "./types";

const popit_theme: ThemePlugin = {
  id: "popit",
  name: "Поп-Ит · Антистресс ULTRA+",
  category: "kids",
  emoji: "🫧",
  previewBg: "linear-gradient(135deg, #1e1b4b 0%, #ec4899 52%, #facc15 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#1e1b4b] via-[#311042] to-[#0f172a]",
    headerBg: "bg-[#17143b]/95 text-white border-b-2 border-[#facc15]",
    accent: "bg-gradient-to-r from-[#f43f5e] to-[#facc15]",
    accentText: "text-[#facc15]",
    cardBg: "bg-[#252159]/85",
    cardBorder: "border-[#38bdf8]/50 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#7dd3fc]",
    tableHeaderBg: "bg-[#f43f5e]/25",
    tableRowHover: "hover:bg-[#38bdf8]/15",
    tableRowActive: "bg-[#f43f5e]/30 border-l-4 border-[#facc15]",
    timerBg: "bg-[#ec4899]",
    timerBorder: "border-[#facc15]",
    timerText: "text-white",
    tickerBg: "bg-[#0f172a]",
    tickerText: "text-[#facc15]",
    glowColor: "rgba(244,63,94,0.28)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--popit",
    accentGlow: "shadow-none",
    customCss: `
      .tv-theme-popit { background: #1e1b4b; }
      .tv-theme-fx--popit {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        z-index: 35;
        transform: translateZ(0);
        backface-visibility: hidden;
        will-change: opacity, transform;
      }

      /* Уровень 1 (Эконом): отключение всех эффектов */
      [data-quality="1"] .tv-theme-fx--popit { display: none !important; }

      /* Уровень 2 (Базовый): статичный радужный контур */
      [data-quality="2"] .tv-theme-fx--popit {
        border: 3px solid rgba(56, 189, 248, 0.55);
      }

      /* Уровень 3 (Стандарт): мягкое мерцание радужных пупырок (POT-тайл 256x256) */
      [data-quality="3"] .tv-theme-fx--popit {
        border: 3px solid rgba(244, 114, 182, 0.7);
        background-image:
          radial-gradient(4px 4px at 14% 25%, #38bdf8 75%, transparent),
          radial-gradient(4px 4px at 48% 64%, #f472b6 75%, transparent),
          radial-gradient(4px 4px at 82% 38%, #fde047 75%, transparent);
        background-size: 256px 256px;
        animation: popitPulseGlow 2.4s ease-in-out infinite;
      }

      /* Уровень 4 (Высокий): восходящий поток радужных пузырьков Поп-Ит (::before, GPU translate3d) */
      [data-quality="4"] .tv-theme-fx--popit,
      [data-quality="5"] .tv-theme-fx--popit,
      [data-quality="6"] .tv-theme-fx--popit {
        border: 3px solid rgba(250, 204, 21, 0.85);
        background-image:
          radial-gradient(5px 5px at 12% 20%, #ffffff 30%, #38bdf8 75%, transparent),
          radial-gradient(5px 5px at 44% 68%, #ffffff 30%, #ec4899 75%, transparent),
          radial-gradient(5px 5px at 78% 28%, #ffffff 30%, #facc15 75%, transparent),
          radial-gradient(4.5px 4.5px at 90% 78%, #ffffff 35%, #4ade80 78%, transparent);
        background-size: 256px 256px;
        animation: popitPulseGlow 1.9s ease-in-out infinite;
      }
      [data-quality="4"] .tv-theme-fx--popit::before,
      [data-quality="5"] .tv-theme-fx--popit::before,
      [data-quality="6"] .tv-theme-fx--popit::before {
        content: "";
        position: absolute;
        inset: -64px 0;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        background-image:
          radial-gradient(6px 6px at 10% 18%, #ffffff 28%, #f43f5e 74%, transparent),
          radial-gradient(5.5px 5.5px at 26% 58%, #ffffff 28%, #38bdf8 74%, transparent),
          radial-gradient(6.5px 6.5px at 42% 30%, #ffffff 28%, #facc15 74%, transparent),
          radial-gradient(5.5px 5.5px at 58% 76%, #ffffff 28%, #a855f7 74%, transparent),
          radial-gradient(6px 6px at 74% 22%, #ffffff 28%, #4ade80 74%, transparent),
          radial-gradient(5.5px 5.5px at 88% 64%, #ffffff 28%, #ec4899 74%, transparent);
        background-size: 256px 256px;
        animation: popitBubblesUp 3.1s linear infinite;
      }

      /* Уровень 5 и 6 (ULTRA+): встречный рой радужных пузырей (::after) + периодический баннер "ЧПОК-ЧПОК!" */
      [data-quality="5"] .tv-theme-fx--popit,
      [data-quality="6"] .tv-theme-fx--popit {
        border: 4px solid #facc15;
      }
      [data-quality="5"] .tv-theme-fx--popit::after,
      [data-quality="6"] .tv-theme-fx--popit::after {
        content: "";
        position: absolute;
        inset: -48px;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        background-image:
          radial-gradient(5.5px 5.5px at 14% 28%, #ffffff 30%, #22d3ee 72%, transparent),
          radial-gradient(5px 5px at 32% 70%, #ffffff 30%, #facc15 72%, transparent),
          radial-gradient(6px 6px at 50% 18%, #ffffff 30%, #ec4899 72%, transparent),
          radial-gradient(5px 5px at 68% 64%, #ffffff 30%, #4ade80 72%, transparent),
          radial-gradient(5.5px 5.5px at 84% 34%, #ffffff 30%, #f43f5e 72%, transparent),
          radial-gradient(5px 5px at 94% 80%, #ffffff 30%, #38bdf8 72%, transparent);
        background-size: 256px 256px;
        animation: popitSwarmBounce 2.5s ease-in-out infinite alternate;
      }

      [data-quality="4"].tv-theme-popit::after,
      [data-quality="5"].tv-theme-popit::after,
      [data-quality="6"].tv-theme-popit::after {
        content: "🫧 ЧПОК-ЧПОК! ПОП-ИТ ДРАЙВ! 🌈";
        position: absolute;
        top: 66px;
        right: 22px;
        z-index: 45;
        pointer-events: none;
        padding: 6px 16px;
        border-radius: 999px;
        background: linear-gradient(90deg, #f43f5e 0%, #facc15 50%, #38bdf8 100%);
        border: 2px solid #ffffff;
        color: #1e1b4b;
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        transform: translate3d(130%, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        animation: popitBannerPop 16s ease-in-out infinite;
      }

      @keyframes popitPulseGlow {
        0%, 100% { opacity: 0.55; }
        50%      { opacity: 1; }
      }
      @keyframes popitBubblesUp {
        0%   { transform: translate3d(0, 64px, 0); opacity: 0.72; }
        50%  { opacity: 1; }
        100% { transform: translate3d(0, 0, 0); opacity: 0.72; }
      }
      @keyframes popitSwarmBounce {
        0%   { transform: translate3d(-24px, -18px, 0); opacity: 0.55; }
        50%  { opacity: 1; }
        100% { transform: translate3d(24px, 18px, 0); opacity: 0.75; }
      }
      @keyframes popitBannerPop {
        0%, 68%   { transform: translate3d(130%, 0, 0); opacity: 0; }
        73%       { transform: translate3d(0, 0, 0); opacity: 1; }
        91%       { transform: translate3d(0, 0, 0); opacity: 1; }
        96%, 100% { transform: translate3d(130%, 0, 0); opacity: 0; }
      }
    `,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#1e1b4b] via-[#311042] to-[#0f172a]",
    textClass: "text-[#facc15]",
    ballClass: "bg-white/20 border-2 border-white/50",
    emoji: "🫧",
    phase2: "ЧПОК-ЧПОК! ВРЕМЯ ПОБЕЖДАТЬ!",
    cta: "Лопни все 10 кегль одним броском!",
  },
  standby: {
    color: "#38bdf8",
    rgb: "56,189,248",
    second: "#f472b6",
    gradient: "from-cyan-300 via-pink-400 to-yellow-300",
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#1e1b4b] via-[#311042] to-[#0f172a]",
    trophy: "🫧",
    title: "ВСЕ ПУПЫРКИ ЛОПНУЛИ!",
    subtitle: "МАКСИМАЛЬНЫЙ АНТИСТРЕСС!",
    winnerBadge: "🫧 POP-IT ЧЕМПИОН",
    titleClass: "text-[#facc15]",
  },
  banners: {
    border: "#facc15",
    glow: "rgba(244,63,94,0.75)",
    anim: "spark",
    badge: "🫧 Поп-Ит · Антистресс ULTRA+",
    emojis: {
      STRIKE: ["🫧", "🎈", "🌈", "⭐"],
      SPARE: ["🫧", "✨", "🎈"],
      TURKEY: ["🫧", "👑", "🌈", "🔥"],
      _any: ["🫧", "🎈"],
    },
    phrases: {
      good: [
        "ЧПОК! {NAME} ЛОПНУЛ ВСЕ 10!",
        "РАДУЖНЫЙ СТРАЙК ОТ {NAME}!",
        "СУПЕР-АНТИСТРЕСС, {NAME}!",
      ],
      bad: [
        "ЛОПНИ ЕЩЁ ОДНУ, {NAME}!",
        "СЛЕДУЮЩИЙ БРОСОК — ТОЧНО ЧПОК, {NAME}!",
      ],
    },
  },
  mascots: [
    {
      emoji: "🫧",
      anim: "pulse",
      quotes: ["ЧПОК! {NAME} ЛОПНУЛ ВСЕ 10!", "РАДУЖНЫЙ СТРАЙК, {NAME}!"],
    },
  ],
  ballIndicator: { style: "popit-bubbles" },
  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "bubble_pop",
    reverbMix: 0.12,
    rhythmStyle: "playful",
    scale: Array.of(523, 587, 659, 784, 880, 1047, 1175, 1319),
  },
};
export default popit_theme;
