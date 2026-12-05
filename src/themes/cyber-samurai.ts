import type { ThemePlugin } from "./types";

const cyber_samurai_theme: ThemePlugin = {
  id: "cyber-samurai",
  name: "Кибер-Самурай · Клинок ULTRA+",
  category: "cyber",
  emoji: "🥷",
  previewBg: "linear-gradient(135deg, #090612 0%, #9f1239 52%, #06b6d4 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#080510] via-[#1c091c] to-[#061824]",
    headerBg: "bg-[#0e0718]/95 text-rose-50 border-b-2 border-rose-500",
    accent: "bg-gradient-to-r from-rose-600 to-cyan-400",
    accentText: "text-cyan-300",
    cardBg: "bg-[#12091e]/90",
    cardBorder: "border-rose-500/50 border-2",
    textPrimary: "text-slate-50",
    textSecondary: "text-rose-300/85",
    tableHeaderBg: "bg-rose-600/20",
    tableRowHover: "hover:bg-cyan-400/15",
    tableRowActive: "bg-rose-600/25 border-l-4 border-cyan-400",
    timerBg: "bg-rose-600",
    timerBorder: "border-cyan-300",
    timerText: "text-white",
    tickerBg: "bg-[#220a20]",
    tickerText: "text-cyan-300",
    glowColor: "rgba(244,63,94,0.26)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--cyber-samurai",
    accentGlow: "shadow-none",
    customCss: `
      .tv-theme-cyber-samurai { background: #080510; }
      /* Строго z-index: 1 — ПОД таблицей счёта, чтобы цифры и имена читались идеально */
      .tv-theme-fx--cyber-samurai {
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
      [data-quality="1"] .tv-theme-fx--cyber-samurai { display: none !important; }

      /* Уровень 2 (Базовый): статичный ало-лазурный контур додзё */
      [data-quality="2"] .tv-theme-fx--cyber-samurai {
        border: 3px solid rgba(244, 63, 94, 0.55);
      }

      /* Уровень 3 (Стандарт): тонкие лазерные штрихи катаны (POT-тайл 256x256) */
      [data-quality="3"] .tv-theme-fx--cyber-samurai {
        border: 3px solid rgba(34, 211, 238, 0.65);
        background-image:
          radial-gradient(14px 2px at 18% 24%, #22d3ee 60%, transparent 72%),
          radial-gradient(14px 2px at 54% 68%, #f43f5e 60%, transparent 72%),
          radial-gradient(12px 2px at 84% 32%, #38bdf8 60%, transparent 72%);
        background-size: 256px 256px;
        opacity: 0.45;
      }

      /* Уровень 4 (Высокий): косой диагональный пролёт энергетических лезвий катаны (::before, GPU translate3d) */
      [data-quality="4"] .tv-theme-fx--cyber-samurai,
      [data-quality="5"] .tv-theme-fx--cyber-samurai,
      [data-quality="6"] .tv-theme-fx--cyber-samurai {
        border: 3px solid rgba(34, 211, 238, 0.85);
        background-image:
          radial-gradient(16px 2.5px at 14% 20%, #ffffff 30%, #22d3ee 68%, transparent 76%),
          radial-gradient(16px 2.5px at 46% 68%, #ffffff 30%, #f43f5e 68%, transparent 76%),
          radial-gradient(14px 2px at 78% 28%, #cffafe 35%, #06b6d4 70%, transparent 78%),
          radial-gradient(14px 2px at 88% 78%, #fecdd3 35%, #e11d48 70%, transparent 78%);
        background-size: 256px 256px;
        opacity: 0.48;
      }
      [data-quality="4"] .tv-theme-fx--cyber-samurai::before,
      [data-quality="5"] .tv-theme-fx--cyber-samurai::before,
      [data-quality="6"] .tv-theme-fx--cyber-samurai::before {
        content: "";
        position: absolute;
        inset: -64px;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform;
        /* Длинные рассекающие лазерные клинки (22x2px) в 256x256 POT-тайле */
        background-image:
          radial-gradient(22px 2.5px at 12% 18%, #ffffff 28%, #22d3ee 66%, transparent 75%),
          radial-gradient(20px 2.5px at 30% 56%, #ffe4e6 30%, #f43f5e 66%, transparent 75%),
          radial-gradient(24px 3px at 48% 28%, #ffffff 28%, #06b6d4 66%, transparent 75%),
          radial-gradient(20px 2.5px at 66% 74%, #ffe4e6 30%, #e11d48 66%, transparent 75%),
          radial-gradient(22px 2.5px at 82% 22%, #ffffff 28%, #38bdf8 66%, transparent 75%),
          radial-gradient(18px 2px at 92% 62%, #ffe4e6 30%, #f43f5e 66%, transparent 75%);
        background-size: 256px 256px;
        opacity: 0.65;
        animation: csKatanaSlashA 3.4s linear infinite;
      }

      /* Уровень 5 и 6 (ULTRA+): встречный перекрёстный росчерк клинков (::after) + периодический баннер */
      [data-quality="5"] .tv-theme-fx--cyber-samurai,
      [data-quality="6"] .tv-theme-fx--cyber-samurai {
        border: 4px solid #f43f5e;
      }
      [data-quality="5"] .tv-theme-fx--cyber-samurai::after,
      [data-quality="6"] .tv-theme-fx--cyber-samurai::after {
        content: "";
        position: absolute;
        inset: -64px;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform;
        background-image:
          radial-gradient(2px 22px at 16% 24%, #ffffff 28%, #f43f5e 66%, transparent 75%),
          radial-gradient(2.5px 20px at 34% 68%, #cffafe 30%, #22d3ee 66%, transparent 75%),
          radial-gradient(2px 24px at 52% 18%, #ffffff 28%, #e11d48 66%, transparent 75%),
          radial-gradient(2.5px 20px at 70% 62%, #cffafe 30%, #06b6d4 66%, transparent 75%),
          radial-gradient(2px 22px at 86% 30%, #ffffff 28%, #f43f5e 66%, transparent 75%),
          radial-gradient(2px 18px at 94% 78%, #cffafe 30%, #38bdf8 66%, transparent 75%);
        background-size: 256px 256px;
        opacity: 0.55;
        animation: csKatanaSlashB 3.8s linear infinite;
      }

      [data-quality="4"].tv-theme-cyber-samurai::after,
      [data-quality="5"].tv-theme-cyber-samurai::after,
      [data-quality="6"].tv-theme-cyber-samurai::after {
        content: "🥷 ПУТЬ САМУРАЯ · ТОЧНЫЙ УДАР! ⚔️";
        position: absolute;
        top: 66px;
        right: 22px;
        z-index: 45;
        pointer-events: none;
        padding: 6px 16px;
        border-radius: 999px;
        background: linear-gradient(90deg, #9f1239 0%, #e11d48 50%, #0891b2 100%);
        border: 2px solid #67e8f9;
        color: #ffffff;
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        transform: translate3d(130%, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        animation: csBannerSlide 18s ease-in-out infinite;
      }

      @keyframes csKatanaSlashA {
        0%   { transform: translate3d(-64px, -64px, 0); }
        100% { transform: translate3d(0, 0, 0); }
      }
      @keyframes csKatanaSlashB {
        0%   { transform: translate3d(64px, -64px, 0); }
        100% { transform: translate3d(0, 0, 0); }
      }
      @keyframes csBannerSlide {
        0%, 70%   { transform: translate3d(130%, 0, 0); opacity: 0; }
        75%       { transform: translate3d(0, 0, 0); opacity: 1; }
        91%       { transform: translate3d(0, 0, 0); opacity: 1; }
        96%, 100% { transform: translate3d(130%, 0, 0); opacity: 0; }
      }
    `,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#080510] via-[#1c091c] to-[#061824]",
    textClass: "text-cyan-300",
    ballClass: "bg-rose-500/20 border-2 border-cyan-400/60",
    emoji: "🥷",
    phase2: "КЛИНОК НЕОНА ГОТОВ К УДАРУ!",
    cta: "Рассеки все 10 кегль одним броском!",
  },
  standby: {
    color: "#22d3ee",
    rgb: "34,211,238",
    second: "#f43f5e",
    gradient: "from-rose-500 via-fuchsia-500 to-cyan-400",
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#080510] via-[#1c091c] to-[#061824]",
    trophy: "⚔️",
    title: "МАСТЕР НЕОНОВОЙ КАТАНЫ!",
    subtitle: "БЕЗУПРЕЧНАЯ ТОЧНОСТЬ САМУРАЯ!",
    winnerBadge: "🥷 CYBER SHOGUN",
    titleClass: "text-cyan-300",
  },
  banners: {
    border: "#22d3ee",
    glow: "rgba(244,63,94,0.75)",
    anim: "spark",
    badge: "🥷 Кибер-Самурай · ULTRA+",
    emojis: {
      STRIKE: ["⚔️", "🥷", "⚡", "🔥"],
      SPARE: ["⚔️", "✨", "💠"],
      TURKEY: ["🐉", "⚔️", "🥷", "🏆"],
      _any: ["🥷", "⚔️"],
    },
    phrases: {
      good: [
        "МОЛНИЕНОСНЫЙ РОСЧЕРК КАТАНЫ, {NAME}!",
        "БЕЗУПРЕЧНЫЙ УДАР САМУРАЯ, {NAME}!",
        "КИБЕР-ЧЕСТЬ И СЛАВА, {NAME}!",
      ],
      bad: [
        "СОСРЕДОТОЧЬ ДУХ И КЛИНОК, {NAME}!",
        "СЛЕДУЮЩИЙ УДАР БУДЕТ ТОЧНЫМ, {NAME}!",
      ],
    },
  },
  mascots: [
    {
      emoji: "🥷",
      anim: "pulse",
      quotes: ["МОЛНИЕНОСНЫЙ РОСЧЕРК КАТАНЫ, {NAME}!", "БЕЗУПРЕЧНЫЙ УДАР, {NAME}!"],
    },
  ],
  ballIndicator: { style: "cyber-katanas" },
  audio: {
    leadWave: "sawtooth",
    subWave: "sine",
    fx: "cyber_synth",
    reverbMix: 0.25,
    rhythmStyle: "synthwave",
    scale: Array.of(220, 246.94, 293.66, 329.63, 392.0, 440.0, 493.88, 659.25),
  },
};

export default cyber_samurai_theme;
