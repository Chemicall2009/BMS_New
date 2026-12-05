import type { ThemePlugin } from "./types";

const tokyo_drift_2088_theme: ThemePlugin = {
  id: "tokyo-drift-2088",
  name: "Токио 2088 · Неон ULTRA+",
  category: "cyber",
  emoji: "🌆",
  previewBg: "linear-gradient(135deg, #090514 0%, #3b0764 48%, #06b6d4 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#070410] via-[#16082c] to-[#05131d]",
    headerBg: "bg-[#0d061c] text-cyan-50 border-b-2 border-fuchsia-500/60",
    accent: "bg-gradient-to-r from-fuchsia-500 via-purple-500 to-cyan-400",
    accentText: "text-cyan-300",
    cardBg: "bg-[#100822]",
    cardBorder: "border-cyan-400/45 border-2",
    textPrimary: "text-cyan-50",
    textSecondary: "text-fuchsia-300/80",
    tableHeaderBg: "bg-fuchsia-500/15",
    tableRowHover: "hover:bg-cyan-400/10",
    tableRowActive: "bg-fuchsia-500/20 border-l-4 border-cyan-400",
    timerBg: "bg-gradient-to-r from-fuchsia-500 to-cyan-400",
    timerBorder: "border-cyan-200",
    timerText: "text-[#070410]",
    tickerBg: "bg-[#1a0b36]",
    tickerText: "text-cyan-200",
    glowColor: "rgba(6, 182, 212, 0.28)",
    fontFamily: "font-sans",
    fxClass: "tv-theme-fx--tokyo-drift-2088",
    accentGlow: "shadow-none",
    customCss: `
      .tv-theme-tokyo-drift-2088 { background: #070410; }
      .tv-theme-fx--tokyo-drift-2088 {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        z-index: 1;
        transform: translateZ(0);
        backface-visibility: hidden;
        will-change: opacity, transform;
      }

      /* Уровень 1 (Эконом): полное отключение эффектов для максимального FPS */
      [data-quality="1"] .tv-theme-fx--tokyo-drift-2088 { display: none !important; }

      /* Уровень 2 (Базовый): статичный неоново-лазурный контур табло без перерисовки */
      [data-quality="2"] .tv-theme-fx--tokyo-drift-2088 {
        border: 2px solid rgba(34, 211, 238, 0.45);
      }

      /* Уровень 3 (Стандарт): голографические световые узлы (256x256 POT-тайл, GPU opacity) */
      [data-quality="3"] .tv-theme-fx--tokyo-drift-2088 {
        border: 2px solid rgba(217, 70, 239, 0.55);
        background-image:
          radial-gradient(2.5px 2.5px at 18% 24%, #22d3ee 75%, transparent),
          radial-gradient(2.5px 2.5px at 54% 68%, #e879f9 75%, transparent),
          radial-gradient(2px 2px at 84% 32%, #38bdf8 75%, transparent);
        background-size: 256px 256px;
        animation: tkPulseA 3.0s ease-in-out infinite;
      }

      /* Уровень 4 (Высокий): встречный каскад футуристических огней Токио (::before) */
      [data-quality="4"] .tv-theme-fx--tokyo-drift-2088,
      [data-quality="5"] .tv-theme-fx--tokyo-drift-2088,
      [data-quality="6"] .tv-theme-fx--tokyo-drift-2088 {
        border: 3px solid rgba(34, 211, 238, 0.75);
        background-image:
          radial-gradient(3px 8px at 14% 20%, #cffafe 45%, #06b6d4 80%, transparent),
          radial-gradient(2.5px 10px at 46% 62%, #fae8ff 45%, #d946ef 80%, transparent),
          radial-gradient(3px 8px at 78% 28%, #e0f2fe 45%, #38bdf8 80%, transparent);
        background-size: 256px 256px;
        animation: tkPulseA 2.2s ease-in-out infinite;
      }
      [data-quality="4"] .tv-theme-fx--tokyo-drift-2088::before,
      [data-quality="5"] .tv-theme-fx--tokyo-drift-2088::before,
      [data-quality="6"] .tv-theme-fx--tokyo-drift-2088::before {
        content: "";
        position: absolute;
        inset: 0;
        transform: translateZ(0);
        backface-visibility: hidden;
        will-change: opacity;
        background-image:
          radial-gradient(3px 3px at 26% 42%, #f0abfc 75%, transparent),
          radial-gradient(3px 3px at 64% 18%, #67e8f9 75%, transparent),
          radial-gradient(3px 3px at 88% 74%, #ffffff 75%, transparent);
        background-size: 256px 256px;
        animation: tkPulseB 1.8s ease-in-out infinite;
      }

      /* Уровень 5 и 6 (ULTRA+): третий хромированный лазерный слой (::after) и усиленный контур */
      [data-quality="5"] .tv-theme-fx--tokyo-drift-2088,
      [data-quality="6"] .tv-theme-fx--tokyo-drift-2088 {
        border: 3px solid #22d3ee;
      }
      [data-quality="5"] .tv-theme-fx--tokyo-drift-2088::after,
      [data-quality="6"] .tv-theme-fx--tokyo-drift-2088::after {
        content: "";
        position: absolute;
        inset: 0;
        transform: translateZ(0);
        backface-visibility: hidden;
        will-change: opacity;
        background-image:
          radial-gradient(3.5px 12px at 10% 52%, #ffffff 40%, #22d3ee 80%, transparent),
          radial-gradient(3.5px 12px at 52% 14%, #ffffff 40%, #e879f9 80%, transparent),
          radial-gradient(3.5px 12px at 90% 48%, #ffffff 40%, #38bdf8 80%, transparent);
        background-size: 256px 256px;
        animation: tkPulseA 1.4s ease-in-out infinite reverse;
      }

      @keyframes tkPulseA { 0%, 100% { opacity: 0.42; } 50% { opacity: 1; } }
      @keyframes tkPulseB { 0%, 100% { opacity: 1; } 50% { opacity: 0.38; } }
    `,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#070410] via-[#16082c] to-[#05131d]",
    textClass: "text-cyan-300",
    ballClass: "bg-cyan-400/20 border-2 border-fuchsia-400/60",
    emoji: "🌆",
    phase2: "ТОКИО 2088 · КИБЕР-АРЕНА!",
    cta: "Запусти шар в неоновый поток!",
  },
  standby: {
    color: "#22d3ee",
    rgb: "34,211,238",
    second: "#e879f9",
    gradient: "from-fuchsia-400 via-purple-400 to-cyan-300",
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#070410] via-[#16082c] to-[#05131d]",
    trophy: "🏆",
    title: "ЧЕМПИОН ТОКИО 2088!",
    subtitle: "АБСОЛЮТНЫЙ РЕКОРД КИБЕР-КЛУБА!",
    winnerBadge: "🌆 НЕОН-ЛЕГЕНДА",
    titleClass: "text-cyan-300",
  },
  banners: {
    border: "#22d3ee",
    glow: "rgba(232,121,249,0.75)",
    anim: "spark",
    badge: "🌆 Токио 2088 · ULTRA+",
    emojis: {
      STRIKE: ["🌆", "⚡", "💠", "🔥"],
      SPARE: ["✨", "💠", "⚡"],
      TURKEY: ["🐉", "⚡", "🏆", "🌆"],
      _any: ["🌆", "💠"],
    },
    phrases: {
      good: [
        "КИБЕР-СТРАЙК ТОКИО, {NAME}!",
        "НЕОНОВЫЙ РАЗГРОМ ОТ {NAME}!",
        "СКОРОСТЬ СВЕТА, {NAME}!",
      ],
      bad: [
        "ПЕРЕЗАГРУЗКА ПРИЦЕЛА, {NAME}!",
        "СЛЕДУЮЩИЙ БРОСОК — ТОЧНО В ЦЕЛЬ, {NAME}!",
      ],
    },
  },
  mascots: [
    {
      emoji: "🌆",
      anim: "pulse",
      quotes: ["НЕОНОВЫЙ СТРАЙК, {NAME}!", "ТОКИО 2088 В ВОСТОРГЕ, {NAME}!"],
    },
  ],
  ballIndicator: { style: "cyber-ring" },
  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "cyber_synth",
    reverbMix: 0.28,
    rhythmStyle: "synthwave",
    scale: [220, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 659.25],
  },
};

export default tokyo_drift_2088_theme;
