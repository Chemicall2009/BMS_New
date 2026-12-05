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

      /* Уровень 1 (Эконом): отключение всех эффектов */
      [data-quality="1"] .tv-theme-fx--tokyo-drift-2088 { display: none !important; }

      /* Уровень 2 (Базовый): статичный неоновый контур */
      [data-quality="2"] .tv-theme-fx--tokyo-drift-2088 {
        border: 2px solid rgba(34, 211, 238, 0.45);
      }

      /* Уровень 3 (Стандарт): базовое мерцание световых узлов (POT-тайл 256x256) */
      [data-quality="3"] .tv-theme-fx--tokyo-drift-2088 {
        border: 2px solid rgba(217, 70, 239, 0.55);
        background-image:
          radial-gradient(2.5px 2.5px at 16% 22%, #22d3ee 75%, transparent),
          radial-gradient(2.5px 2.5px at 52% 66%, #e879f9 75%, transparent),
          radial-gradient(2px 2px at 84% 34%, #38bdf8 75%, transparent);
        background-size: 256px 256px;
        animation: tkGlowPulse 3.0s ease-in-out infinite;
      }

      /* Уровень 4 (Высокий): вертикальный дрейф лазерных штрихов (::before, 10 частиц в 256KB VRAM) */
      [data-quality="4"] .tv-theme-fx--tokyo-drift-2088,
      [data-quality="5"] .tv-theme-fx--tokyo-drift-2088,
      [data-quality="6"] .tv-theme-fx--tokyo-drift-2088 {
        border: 3px solid rgba(34, 211, 238, 0.78);
        background-image:
          radial-gradient(2.5px 2.5px at 12% 18%, #67e8f9 75%, transparent),
          radial-gradient(2.5px 2.5px at 44% 72%, #f0abfc 75%, transparent),
          radial-gradient(2.5px 2.5px at 78% 28%, #7dd3fc 75%, transparent),
          radial-gradient(2px 2px at 92% 82%, #e879f9 75%, transparent);
        background-size: 256px 256px;
        animation: tkGlowPulse 2.4s ease-in-out infinite;
      }
      [data-quality="4"] .tv-theme-fx--tokyo-drift-2088::before,
      [data-quality="5"] .tv-theme-fx--tokyo-drift-2088::before,
      [data-quality="6"] .tv-theme-fx--tokyo-drift-2088::before {
        content: "";
        position: absolute;
        inset: -64px 0;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        background-image:
          radial-gradient(2px 14px at 8% 15%, #ffffff 35%, #22d3ee 75%, transparent),
          radial-gradient(2.5px 18px at 22% 58%, #fae8ff 35%, #d946ef 75%, transparent),
          radial-gradient(2px 12px at 36% 32%, #cffafe 40%, #06b6d4 78%, transparent),
          radial-gradient(2.5px 16px at 50% 80%, #ffffff 35%, #e879f9 75%, transparent),
          radial-gradient(2px 14px at 64% 22%, #e0f2fe 40%, #38bdf8 78%, transparent),
          radial-gradient(2.5px 18px at 78% 64%, #fae8ff 35%, #c026d3 75%, transparent),
          radial-gradient(2px 13px at 91% 40%, #ffffff 35%, #22d3ee 75%, transparent);
        background-size: 256px 256px;
        animation: tkRainDrift 3.6s linear infinite;
      }

      /* Уровень 5 и 6 (ULTRA+): плотный рой из 12 диагональных искр и боке-частиц (::after, pure GPU translate3d) */
      [data-quality="5"] .tv-theme-fx--tokyo-drift-2088,
      [data-quality="6"] .tv-theme-fx--tokyo-drift-2088 {
        border: 3px solid #22d3ee;
      }
      [data-quality="5"] .tv-theme-fx--tokyo-drift-2088::after,
      [data-quality="6"] .tv-theme-fx--tokyo-drift-2088::after {
        content: "";
        position: absolute;
        inset: -48px;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        background-image:
          radial-gradient(4px 4px at 10% 24%, #ffffff 35%, #22d3ee 70%, transparent),
          radial-gradient(3px 3px at 19% 68%, #fde047 45%, #f59e0b 80%, transparent),
          radial-gradient(4.5px 4.5px at 29% 40%, #ffffff 30%, #e879f9 72%, transparent),
          radial-gradient(2.5px 2.5px at 38% 84%, #67e8f9 65%, transparent),
          radial-gradient(4px 4px at 47% 16%, #ffffff 35%, #d946ef 70%, transparent),
          radial-gradient(3.5px 3.5px at 56% 54%, #a5f3fc 45%, #06b6d4 78%, transparent),
          radial-gradient(3px 3px at 66% 78%, #fef08a 45%, #eab308 80%, transparent),
          radial-gradient(4.5px 4.5px at 74% 30%, #ffffff 30%, #38bdf8 72%, transparent),
          radial-gradient(3px 3px at 83% 62%, #f5d0fe 50%, #c026d3 80%, transparent),
          radial-gradient(4px 4px at 93% 14%, #ffffff 35%, #22d3ee 70%, transparent);
        background-size: 256px 256px;
        animation: tkSparkSwarm 3.2s ease-in-out infinite alternate;
      }

      @keyframes tkGlowPulse {
        0%, 100% { opacity: 0.55; }
        50%      { opacity: 1; }
      }
      @keyframes tkRainDrift {
        0%   { transform: translate3d(0, -64px, 0); opacity: 0.72; }
        50%  { opacity: 1; }
        100% { transform: translate3d(0, 0, 0); opacity: 0.72; }
      }
      @keyframes tkSparkSwarm {
        0%   { transform: translate3d(-24px, 24px, 0); opacity: 0.52; }
        50%  { opacity: 1; }
        100% { transform: translate3d(24px, -24px, 0); opacity: 0.68; }
      }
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
