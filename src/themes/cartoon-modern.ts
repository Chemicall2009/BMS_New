import type { ThemePlugin } from "./types";

const cartoon_modern_theme: ThemePlugin = {
  id: "cartoon-modern",
  name: "Мульт-арт",
  category: "kids",
  emoji: "🎨",
  previewBg: "linear-gradient(135deg, #38bdf8 0%, #f472b6 55%, #facc15 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#FFF5E1] via-[#FFE0F0] to-[#E0F7FF]",
    headerBg: "bg-white/90 text-[#2A1B3D] border-b-2 border-[#FF6B9D]",
    accent: "bg-gradient-to-r from-[#FF3D7F] to-[#38bdf8]",
    accentText: "text-[#FF3D7F]",
    cardBg: "bg-white/92",
    cardBorder: "border-[#FF6B9D]/45 border-2",
    textPrimary: "text-[#2A1B3D]",
    textSecondary: "text-[#6D597A]",
    tableHeaderBg: "bg-[#FF3D7F]/15",
    tableRowHover: "hover:bg-[#FF6B9D]/10",
    tableRowActive: "bg-[#FF6B9D]/20 border-l-4 border-[#FF3D7F]",
    timerBg: "bg-[#FF3D7F]",
    timerBorder: "border-[#FFF5E1]",
    timerText: "text-white",
    tickerBg: "bg-[#2A1B3D]",
    tickerText: "text-[#FFF5E1]",
    glowColor: "rgba(255,107,157,0.22)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--cartoon-modern",
    accentGlow: "shadow-none",
    customCss: `
      .tv-theme-cartoon-modern { background: #FFF5E1; }
      /* Строго z-index: 1 — ПОД таблицей счёта, чтобы цифры и имена читались идеально */
      .tv-theme-fx--cartoon-modern {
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
      [data-quality="1"] .tv-theme-fx--cartoon-modern { display: none !important; }

      /* Уровень 2 (Базовый): яркая комикс-рамка без перерисовки кадров */
      [data-quality="2"] .tv-theme-fx--cartoon-modern {
        border: 3px solid rgba(255, 61, 127, 0.55);
      }

      /* Уровень 3 (Стандарт): поп-арт брызги и штрихи в POT-тайле 256x256 */
      [data-quality="3"] .tv-theme-fx--cartoon-modern {
        border: 3px solid rgba(56, 189, 248, 0.7);
        background-image:
          radial-gradient(12px 3.5px at 18% 24%, #38bdf8 65%, transparent 78%),
          radial-gradient(12px 3.5px at 54% 68%, #ff3d7f 65%, transparent 78%),
          radial-gradient(10px 3.5px at 84% 32%, #facc15 65%, transparent 78%);
        background-size: 256px 256px;
        opacity: 0.45;
      }

      /* Уровень 4 (Высокий): диагональные комикс-молнии и мазки краски (::before, 18x4px, GPU translate3d) */
      [data-quality="4"] .tv-theme-fx--cartoon-modern,
      [data-quality="5"] .tv-theme-fx--cartoon-modern,
      [data-quality="6"] .tv-theme-fx--cartoon-modern {
        border: 3px solid rgba(255, 61, 127, 0.85);
        background-image:
          radial-gradient(14px 4px at 14% 20%, #ffffff 28%, #38bdf8 70%, transparent 78%),
          radial-gradient(14px 4px at 46% 68%, #ffffff 28%, #ff3d7f 70%, transparent 78%),
          radial-gradient(12px 3.5px at 78% 28%, #fef08a 32%, #f59e0b 72%, transparent 80%),
          radial-gradient(12px 3.5px at 88% 78%, #bbf7d0 32%, #22c55e 72%, transparent 80%);
        background-size: 256px 256px;
        opacity: 0.48;
      }
      [data-quality="4"] .tv-theme-fx--cartoon-modern::before,
      [data-quality="5"] .tv-theme-fx--cartoon-modern::before,
      [data-quality="6"] .tv-theme-fx--cartoon-modern::before {
        content: "";
        position: absolute;
        inset: -64px;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform;
        /* Яркие комикс-штрихи и брызги краски (18x4px) */
        background-image:
          radial-gradient(18px 4px at 12% 18%, #ffffff 25%, #ff3d7f 66%, transparent 76%),
          radial-gradient(16px 4px at 30% 56%, #ffffff 25%, #38bdf8 66%, transparent 76%),
          radial-gradient(20px 4.5px at 48% 28%, #ffffff 25%, #facc15 66%, transparent 76%),
          radial-gradient(16px 4px at 66% 74%, #ffffff 25%, #a855f7 66%, transparent 76%),
          radial-gradient(18px 4px at 82% 22%, #ffffff 25%, #22c55e 66%, transparent 76%),
          radial-gradient(15px 3.5px at 92% 62%, #ffffff 25%, #ff3d7f 66%, transparent 76%);
        background-size: 256px 256px;
        opacity: 0.65;
        animation: cmPaintStreaks 3.4s linear infinite;
      }

      /* Уровень 5 и 6 (ULTRA+): встречный поп-арт каскад звёзд и конфетти (::after) + комикс-баннер */
      [data-quality="5"] .tv-theme-fx--cartoon-modern,
      [data-quality="6"] .tv-theme-fx--cartoon-modern {
        border: 4px solid #ff3d7f;
      }
      [data-quality="5"] .tv-theme-fx--cartoon-modern::after,
      [data-quality="6"] .tv-theme-fx--cartoon-modern::after {
        content: "";
        position: absolute;
        inset: -48px;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform;
        background-image:
          radial-gradient(6px 6px at 16% 24%, #ffffff 25%, #facc15 62%, transparent 74%),
          radial-gradient(5.5px 5.5px at 34% 68%, #ffffff 25%, #ff3d7f 62%, transparent 74%),
          radial-gradient(6.5px 6.5px at 52% 18%, #ffffff 25%, #38bdf8 62%, transparent 74%),
          radial-gradient(5.5px 5.5px at 70% 62%, #ffffff 25%, #4ade80 62%, transparent 74%),
          radial-gradient(6px 6px at 86% 30%, #ffffff 25%, #a855f7 62%, transparent 74%),
          radial-gradient(5px 5px at 94% 78%, #ffffff 25%, #f97316 62%, transparent 74%);
        background-size: 256px 256px;
        opacity: 0.55;
        animation: cmPopConfetti 5.0s ease-in-out infinite alternate;
      }

      [data-quality="4"].tv-theme-cartoon-modern::after,
      [data-quality="5"].tv-theme-cartoon-modern::after,
      [data-quality="6"].tv-theme-cartoon-modern::after {
        content: "🎨 БАБАХ! ВОТ ЭТО БРОСОК! 💥";
        position: absolute;
        top: 66px;
        right: 22px;
        z-index: 45;
        pointer-events: none;
        padding: 6px 16px;
        border-radius: 999px;
        background: linear-gradient(90deg, #ff3d7f 0%, #f59e0b 50%, #0284c7 100%);
        border: 2px solid #2A1B3D;
        color: #ffffff;
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        transform: translate3d(130%, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        animation: cmBannerPop 18s ease-in-out infinite;
      }

      @keyframes cmPaintStreaks {
        0%   { transform: translate3d(-64px, 48px, 0); }
        100% { transform: translate3d(0, 0, 0); }
      }
      @keyframes cmPopConfetti {
        0%   { transform: translate3d(24px, -20px, 0); }
        100% { transform: translate3d(-24px, 20px, 0); }
      }
      @keyframes cmBannerPop {
        0%, 70%   { transform: translate3d(130%, 0, 0); opacity: 0; }
        75%       { transform: translate3d(0, 0, 0); opacity: 1; }
        91%       { transform: translate3d(0, 0, 0); opacity: 1; }
        96%, 100% { transform: translate3d(130%, 0, 0); opacity: 0; }
      }
    `,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#FFF5E1] via-[#FFE0F0] to-[#E0F7FF]",
    textClass: "text-[#FF3D7F]",
    ballClass: "bg-white/60 border-2 border-[#FF3D7F]",
    emoji: "🎨",
    phase2: "ВРЕМЯ СУПЕР-ИГРЫ!",
    cta: "Сделай свой самый яркий бросок!",
  },
  standby: {
    color: "#ff4e8d",
    rgb: "255,78,141",
    second: "#38bdf8",
    gradient: "from-pink-500 via-amber-400 to-sky-400",
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#FFF5E1] via-[#FFE0F0] to-[#E0F7FF]",
    trophy: "🎨",
    title: "СУПЕР-ФИНАЛ! БРАВО!",
    subtitle: "САМАЯ ЯРКАЯ ПАРТИЯ СЕГОДНЯ!",
    winnerBadge: "🎨 ЗВЕЗДА ЭКРАНА",
    titleClass: "text-[#FF3D7F]",
  },
  banners: {
    border: "#FF3D7F",
    glow: "rgba(56,189,248,0.7)",
    anim: "spark",
    badge: "🎨 Мульт-арт",
    emojis: {
      STRIKE: ["🎨", "💥", "😎", "🎉"],
      SPARE: ["✨", "🎨", "🌟"],
      TURKEY: ["👑", "🎨", "💥", "🏆"],
      _any: ["🎨", "😎"],
    },
    phrases: {
      good: [
        "БАБАХ! ЯРКИЙ РАЗГРОМ ОТ {NAME}!",
        "МУЛЬТ-СУПЕРУДАР ОТ {NAME}!",
        "ВОТ ЭТО КРАСОТА, {NAME}!",
      ],
      bad: [
        "ОЙ-ОЙ! ПОПРОБУЙ ЕЩЁ РАЗ, {NAME}!",
        "СЛЕДУЮЩИЙ БРОСОК БУДЕТ СУПЕР, {NAME}!",
      ],
    },
  },
  mascots: [
    {
      emoji: "🎨",
      anim: "pulse",
      quotes: ["БАБАХ! ЯРКИЙ РАЗГРОМ ОТ {NAME}!", "ВОТ ЭТО КРАСОТА, {NAME}!"],
    },
  ],
  ballIndicator: { style: "kids-stars" },
  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "cartoon_boing",
    reverbMix: 0.14,
    rhythmStyle: "playful",
    scale: Array.of(440, 523, 659, 784, 880, 1047, 1175, 1319),
  },
};

export default cartoon_modern_theme;
