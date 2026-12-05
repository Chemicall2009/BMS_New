import type { ThemePlugin } from "./types";

const mortal_kombat_theme: ThemePlugin = {
  id: "mortal-kombat",
  name: "Mortal Kombat · Турнир ULTRA+",
  category: "games",
  emoji: "🐉",
  previewBg: "linear-gradient(135deg, #090505 0%, #991b1b 55%, #f59e0b 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#090404] via-[#260707] to-[#120704]",
    headerBg: "bg-[#140505]/95 text-amber-100 border-b-2 border-red-600",
    accent: "bg-gradient-to-r from-red-600 to-amber-500",
    accentText: "text-amber-400",
    cardBg: "bg-[#1a0707]/85",
    cardBorder: "border-red-600/55 border-2",
    textPrimary: "text-amber-50",
    textSecondary: "text-red-300/80",
    tableHeaderBg: "bg-red-600/20",
    tableRowHover: "hover:bg-amber-500/15",
    tableRowActive: "bg-red-600/25 border-l-4 border-amber-400",
    timerBg: "bg-red-600",
    timerBorder: "border-amber-300",
    timerText: "text-white",
    tickerBg: "bg-[#2b0808]",
    tickerText: "text-amber-300",
    glowColor: "rgba(220,38,38,0.28)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--mortal-kombat",
    accentGlow: "shadow-none",
    customCss: `
      .tv-theme-mortal-kombat { background: #090404; }
      .tv-theme-fx--mortal-kombat {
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
      [data-quality="1"] .tv-theme-fx--mortal-kombat { display: none !important; }

      /* Уровень 2 (Базовый): статичный багровый контур арены */
      [data-quality="2"] .tv-theme-fx--mortal-kombat {
        border: 3px solid rgba(220, 38, 38, 0.55);
      }

      /* Уровень 3 (Стандарт): тлеющие угольки преисподней (POT-тайл 256x256) */
      [data-quality="3"] .tv-theme-fx--mortal-kombat {
        border: 3px solid rgba(245, 158, 11, 0.65);
        background-image:
          radial-gradient(3.5px 3.5px at 15% 24%, #ef4444 75%, transparent),
          radial-gradient(3.5px 3.5px at 50% 66%, #f59e0b 75%, transparent),
          radial-gradient(3px 3px at 84% 34%, #dc2626 75%, transparent);
        background-size: 256px 256px;
        animation: mkEmberPulse 2.4s ease-in-out infinite;
      }

      /* Уровень 4 (Высокий): поднимающиеся раскалённые искры и пламя арены (::before, GPU translate3d) */
      [data-quality="4"] .tv-theme-fx--mortal-kombat,
      [data-quality="5"] .tv-theme-fx--mortal-kombat,
      [data-quality="6"] .tv-theme-fx--mortal-kombat {
        border: 3px solid rgba(239, 68, 68, 0.85);
        background-image:
          radial-gradient(4px 4px at 14% 20%, #fef08a 35%, #ef4444 75%, transparent),
          radial-gradient(4px 4px at 44% 68%, #ffffff 35%, #f59e0b 75%, transparent),
          radial-gradient(3.5px 3.5px at 78% 28%, #fde047 40%, #dc2626 78%, transparent),
          radial-gradient(3.5px 3.5px at 90% 80%, #f97316 65%, transparent);
        background-size: 256px 256px;
        animation: mkEmberPulse 1.8s ease-in-out infinite;
      }
      [data-quality="4"] .tv-theme-fx--mortal-kombat::before,
      [data-quality="5"] .tv-theme-fx--mortal-kombat::before,
      [data-quality="6"] .tv-theme-fx--mortal-kombat::before {
        content: "";
        position: absolute;
        inset: -64px 0;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        background-image:
          radial-gradient(3px 16px at 10% 18%, #fef08a 30%, #ef4444 75%, transparent),
          radial-gradient(4.5px 4.5px at 26% 56%, #ffffff 35%, #f59e0b 75%, transparent),
          radial-gradient(3px 18px at 42% 30%, #fde047 35%, #dc2626 75%, transparent),
          radial-gradient(4.5px 4.5px at 58% 76%, #fef08a 35%, #ea580c 75%, transparent),
          radial-gradient(3px 16px at 74% 22%, #ffffff 30%, #ef4444 75%, transparent),
          radial-gradient(4px 4px at 88% 64%, #fde047 35%, #b91c1c 75%, transparent);
        background-size: 256px 256px;
        animation: mkHellfireRise 3.0s linear infinite;
      }

      /* Уровень 5 и 6 (ULTRA+): встречный вихрь багровых искр и клинков (::after) + баннер FINISH HIM */
      [data-quality="5"] .tv-theme-fx--mortal-kombat,
      [data-quality="6"] .tv-theme-fx--mortal-kombat {
        border: 4px solid #f59e0b;
      }
      [data-quality="5"] .tv-theme-fx--mortal-kombat::after,
      [data-quality="6"] .tv-theme-fx--mortal-kombat::after {
        content: "";
        position: absolute;
        inset: -48px;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        background-image:
          radial-gradient(5px 5px at 14% 26%, #ffffff 30%, #f59e0b 72%, transparent),
          radial-gradient(4.5px 4.5px at 32% 70%, #fef08a 30%, #ef4444 72%, transparent),
          radial-gradient(5px 5px at 50% 18%, #ffffff 30%, #dc2626 72%, transparent),
          radial-gradient(4.5px 4.5px at 68% 64%, #fde047 35%, #f97316 75%, transparent),
          radial-gradient(5px 5px at 84% 34%, #ffffff 30%, #f59e0b 72%, transparent),
          radial-gradient(4px 4px at 94% 80%, #fef08a 35%, #ef4444 75%, transparent);
        background-size: 256px 256px;
        animation: mkBladeVortex 2.4s ease-in-out infinite alternate;
      }

      [data-quality="4"].tv-theme-mortal-kombat::after,
      [data-quality="5"].tv-theme-mortal-kombat::after,
      [data-quality="6"].tv-theme-mortal-kombat::after {
        content: "🐉 FINISH HIM! · FATALITY! 🔥";
        position: absolute;
        top: 66px;
        right: 22px;
        z-index: 45;
        pointer-events: none;
        padding: 6px 16px;
        border-radius: 999px;
        background: linear-gradient(90deg, #7f1d1d 0%, #dc2626 50%, #d97706 100%);
        border: 2px solid #fde047;
        color: #fef3c7;
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        transform: translate3d(130%, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        animation: mkBannerSlide 16s ease-in-out infinite;
      }

      @keyframes mkEmberPulse {
        0%, 100% { opacity: 0.55; }
        50%      { opacity: 1; }
      }
      @keyframes mkHellfireRise {
        0%   { transform: translate3d(0, 64px, 0); opacity: 0.75; }
        50%  { opacity: 1; }
        100% { transform: translate3d(0, 0, 0); opacity: 0.75; }
      }
      @keyframes mkBladeVortex {
        0%   { transform: translate3d(-24px, -20px, 0); opacity: 0.55; }
        50%  { opacity: 1; }
        100% { transform: translate3d(24px, 20px, 0); opacity: 0.78; }
      }
      @keyframes mkBannerSlide {
        0%, 68%   { transform: translate3d(130%, 0, 0); opacity: 0; }
        73%       { transform: translate3d(0, 0, 0); opacity: 1; }
        91%       { transform: translate3d(0, 0, 0); opacity: 1; }
        96%, 100% { transform: translate3d(130%, 0, 0); opacity: 0; }
      }
    `,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#090404] via-[#260707] to-[#120704]",
    textClass: "text-amber-400",
    ballClass: "bg-red-600/20 border-2 border-amber-400/60",
    emoji: "🐉",
    phase2: "TEST YOUR MIGHT · ВРЕМЯ БИТВЫ!",
    cta: "Сокруши все 10 кегль!",
  },
  standby: {
    color: "#dc2626",
    rgb: "220,38,38",
    second: "#f59e0b",
    gradient: "from-red-600 via-orange-600 to-amber-400",
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#090404] via-[#260707] to-[#120704]",
    trophy: "🐉",
    title: "FLAWLESS VICTORY!",
    subtitle: "ЧИСТАЯ ПОБЕДА В СМЕРТЕЛЬНОЙ БИТВЕ!",
    winnerBadge: "🐉 ЧЕМПИОН ТУРНИРА",
    titleClass: "text-amber-400",
  },
  banners: {
    border: "#dc2626",
    glow: "rgba(245,158,11,0.75)",
    anim: "spark",
    badge: "🐉 Mortal Kombat · ULTRA+",
    emojis: {
      STRIKE: ["🐉", "🔥", "⚔️", "💀"],
      SPARE: ["⚔️", "🔥", "🐉"],
      TURKEY: ["🐉", "👑", "🔥", "🏆"],
      _any: ["🐉", "🔥"],
    },
    phrases: {
      good: [
        "FATALITY! ЧИСТЫЙ СТРАЙК ОТ {NAME}!",
        "FLAWLESS VICTORY, {NAME}!",
        "СОКРУШИТЕЛЬНЫЙ УДАР ОТ {NAME}!",
      ],
      bad: [
        "ROUND 2 — FIGHT, {NAME}!",
        "СОБЕРИСЬ И ДОБЕЙ КЕГЛИ, {NAME}!",
      ],
    },
  },
  mascots: [
    {
      emoji: "🐉",
      anim: "pulse",
      quotes: ["FATALITY! СТРАЙК ОТ {NAME}!", "FLAWLESS VICTORY, {NAME}!"],
    },
  ],
  ballIndicator: { style: "cyber-ring" },
  audio: {
    leadWave: "sawtooth",
    subWave: "sine",
    fx: "stadium_horn",
    reverbMix: 0.28,
    rhythmStyle: "epic",
    scale: Array.of(220, 246.94, 261.63, 329.63, 349.23, 440.0, 493.88, 523.25),
  },
};

export default mortal_kombat_theme;
