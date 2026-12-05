import type { ThemePlugin } from "./types";

const zohan_theme: ThemePlugin = {
  id: "zohan",
  name: "Не шути с Зоханом · Диско ULTRA+",
  category: "movies",
  emoji: "✂️",
  previewBg: "linear-gradient(135deg, #0284c7 0%, #ec4899 55%, #facc15 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#0284c7] via-[#0e7490] to-[#831843]",
    headerBg: "bg-[#082f49]/95 text-white border-b-2 border-[#fde047]",
    accent: "bg-gradient-to-r from-[#ec4899] to-[#facc15]",
    accentText: "text-[#fde047]",
    cardBg: "bg-[#0c4a6e]/85",
    cardBorder: "border-[#f472b6]/50 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#bae6fd]",
    tableHeaderBg: "bg-[#ec4899]/25",
    tableRowHover: "hover:bg-[#fde047]/15",
    tableRowActive: "bg-[#ec4899]/30 border-l-4 border-[#fde047]",
    timerBg: "bg-[#ec4899]",
    timerBorder: "border-[#fde047]",
    timerText: "text-white",
    tickerBg: "bg-[#831843]",
    tickerText: "text-[#fde047]",
    glowColor: "rgba(236,72,153,0.28)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--zohan",
    accentGlow: "shadow-none",
    customCss: `
      .tv-theme-zohan { background: #0284c7; }
      .tv-theme-fx--zohan {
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
      [data-quality="1"] .tv-theme-fx--zohan { display: none !important; }

      /* Уровень 2 (Базовый): статичный неоновый диско-контур */
      [data-quality="2"] .tv-theme-fx--zohan {
        border: 2px solid rgba(253, 224, 71, 0.5);
      }

      /* Уровень 3 (Стандарт): лёгкие диско-огни (POT-тайл 256x256) */
      [data-quality="3"] .tv-theme-fx--zohan {
        border: 2px solid rgba(244, 114, 182, 0.65);
        background-image:
          radial-gradient(3px 3px at 14% 25%, #38bdf8 75%, transparent),
          radial-gradient(3px 3px at 48% 64%, #f472b6 75%, transparent),
          radial-gradient(3px 3px at 82% 38%, #fde047 75%, transparent);
        background-size: 256px 256px;
        animation: zohanGlow 2.4s ease-in-out infinite;
      }

      /* Уровень 4 (Высокий): динамичный поток пузырьков Физзи-Бубблех и диско-лучей (::before, GPU translate3d) */
      [data-quality="4"] .tv-theme-fx--zohan,
      [data-quality="5"] .tv-theme-fx--zohan,
      [data-quality="6"] .tv-theme-fx--zohan {
        border: 3px solid rgba(253, 224, 71, 0.85);
        background-image:
          radial-gradient(3.5px 3.5px at 12% 20%, #ffffff 35%, #38bdf8 75%, transparent),
          radial-gradient(4px 4px at 42% 68%, #fef08a 35%, #ec4899 75%, transparent),
          radial-gradient(3.5px 3.5px at 76% 30%, #ffffff 35%, #facc15 75%, transparent),
          radial-gradient(3px 3px at 90% 80%, #bae6fd 65%, transparent);
        background-size: 256px 256px;
        animation: zohanGlow 1.9s ease-in-out infinite;
      }
      [data-quality="4"] .tv-theme-fx--zohan::before,
      [data-quality="5"] .tv-theme-fx--zohan::before,
      [data-quality="6"] .tv-theme-fx--zohan::before {
        content: "";
        position: absolute;
        inset: -64px 0;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        background-image:
          radial-gradient(3px 16px at 10% 18%, #ffffff 35%, #facc15 75%, transparent),
          radial-gradient(4px 4px at 24% 55%, #ffffff 35%, #ec4899 75%, transparent),
          radial-gradient(3px 18px at 38% 30%, #e0f2fe 35%, #38bdf8 75%, transparent),
          radial-gradient(4.5px 4.5px at 54% 78%, #fef08a 35%, #f472b6 75%, transparent),
          radial-gradient(3px 16px at 68% 22%, #ffffff 35%, #fde047 75%, transparent),
          radial-gradient(4px 4px at 84% 62%, #ffffff 35%, #06b6d4 75%, transparent);
        background-size: 256px 256px;
        animation: zohanBubbleRise 3.2s linear infinite;
      }

      /* Уровень 5 и 6 (ULTRA+): встречный каскад диско-конфетти + периодический всплывающий баннер "ДИСКО-ДИСКО!" */
      [data-quality="5"] .tv-theme-fx--zohan,
      [data-quality="6"] .tv-theme-fx--zohan {
        border: 3px solid #fde047;
      }
      [data-quality="5"] .tv-theme-fx--zohan::after,
      [data-quality="6"] .tv-theme-fx--zohan::after {
        content: "";
        position: absolute;
        inset: -48px;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        background-image:
          radial-gradient(4.5px 4.5px at 14% 28%, #ffffff 30%, #facc15 72%, transparent),
          radial-gradient(4px 4px at 30% 70%, #ffffff 30%, #ec4899 72%, transparent),
          radial-gradient(5px 5px at 48% 18%, #ffffff 30%, #38bdf8 72%, transparent),
          radial-gradient(4px 4px at 66% 64%, #fef08a 35%, #f472b6 75%, transparent),
          radial-gradient(4.5px 4.5px at 82% 36%, #ffffff 30%, #fde047 72%, transparent),
          radial-gradient(4px 4px at 94% 82%, #ffffff 35%, #ec4899 75%, transparent);
        background-size: 256px 256px;
        animation: zohanDiscoSwarm 2.6s ease-in-out infinite alternate;
      }

      /* Периодический неоновый баннер "ДИСКО-ДИСКО!" на уровнях GPU 4, 5 и 6 (чистый GPU translate3d, 0 DOM-нагрузки) */
      [data-quality="4"].tv-theme-zohan::after,
      [data-quality="5"].tv-theme-zohan::after,
      [data-quality="6"].tv-theme-zohan::after {
        content: "🪩 ДИСКО-ДИСКО! GOOD GOOD! ✂️";
        position: absolute;
        top: 66px;
        right: 22px;
        z-index: 45;
        pointer-events: none;
        padding: 6px 16px;
        border-radius: 999px;
        background: linear-gradient(90deg, #ec4899 0%, #f59e0b 50%, #06b6d4 100%);
        border: 2px solid #fde047;
        color: #ffffff;
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        transform: translate3d(130%, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        animation: zohanDiscoBannerPop 16s ease-in-out infinite;
      }

      @keyframes zohanGlow {
        0%, 100% { opacity: 0.52; }
        50%      { opacity: 1; }
      }
      @keyframes zohanBubbleRise {
        0%   { transform: translate3d(0, 64px, 0); opacity: 0.72; }
        50%  { opacity: 1; }
        100% { transform: translate3d(0, 0, 0); opacity: 0.72; }
      }
      @keyframes zohanDiscoSwarm {
        0%   { transform: translate3d(-24px, -20px, 0); opacity: 0.55; }
        50%  { opacity: 1; }
        100% { transform: translate3d(24px, 20px, 0); opacity: 0.72; }
      }
      @keyframes zohanDiscoBannerPop {
        0%, 68%  { transform: translate3d(130%, 0, 0); opacity: 0; }
        73%      { transform: translate3d(0, 0, 0); opacity: 1; }
        91%      { transform: translate3d(0, 0, 0); opacity: 1; }
        96%, 100%{ transform: translate3d(130%, 0, 0); opacity: 0; }
      }
    `,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#0284c7] via-[#0e7490] to-[#831843]",
    textClass: "text-[#fde047]",
    ballClass: "bg-white/20 border-2 border-white/50",
    emoji: "✂️",
    phase2: "ДИСКО-ДИСКО! ВРЕМЯ ПОБЕЖДАТЬ!",
    cta: "Сделай шёлково-гладкий бросок!",
  },
  standby: {
    color: "#38bdf8",
    rgb: "56,189,248",
    second: "#f472b6",
    gradient: "from-cyan-300 via-pink-400 to-amber-300",
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#0284c7] via-[#0e7490] to-[#831843]",
    trophy: "🪩",
    title: "DISCO DISCO GOOD GOOD!",
    subtitle: "ВЕЧЕРИНКА 80-Х ЗАВЕРШИЛАСЬ ТРИУМФОМ!",
    winnerBadge: "✂️ КОРОЛЬ ДИСКО",
    titleClass: "text-[#fde047]",
  },
  banners: {
    border: "#fde047",
    glow: "rgba(236,72,153,0.75)",
    anim: "spark",
    badge: "🪩 Диско-Диско · Зохан ULTRA+",
    emojis: {
      STRIKE: ["✂️", "🪩", "🥤", "🔥"],
      SPARE: ["🪩", "✨", "✂️"],
      TURKEY: ["🪩", "👑", "🔥", "✂️"],
      _any: ["✂️", "🪩"],
    },
    phrases: {
      good: [
        "ДИСКО-ДИСКО! ХОРОШО-ХОРОШО, {NAME}!",
        "ШЁЛКОВО-ГЛАДКИЙ СТРАЙК ОТ {NAME}!",
        "ВОТ ЭТО ДИСКО-УДАР, {NAME}!",
      ],
      bad: [
        "ГЛОТОК ФИЗЗИ-БУББЛЕХ, {NAME}!",
        "СЛЕДУЮЩИЙ БРОСОК — ЧИСТОЕ ДИСКО, {NAME}!",
      ],
    },
  },
  mascots: [
    {
      emoji: "🪩",
      anim: "pulse",
      quotes: [
        "ДИСКО-ДИСКО! ХОРОШО-ХОРОШО, {NAME}!",
        "ШЁЛКОВО-ГЛАДКИЙ СТРАЙК ОТ {NAME}!",
      ],
    },
  ],
  ballIndicator: { style: "zohan-disco" },
  audio: {
    leadWave: "sawtooth",
    subWave: "sine",
    fx: "zohan_disco",
    reverbMix: 0.24,
    rhythmStyle: "disco",
    scale: [330, 392, 440, 494, 587, 659, 784, 988],
  },
};

export default zohan_theme;
