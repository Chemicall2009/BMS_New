import type { ThemePlugin } from "./types";

const gta6_theme: ThemePlugin = {
  id: "gta6",
  name: "GTA 6 · Вайс-Сити ULTRA+",
  category: "games",
  emoji: "🌴",
  previewBg: "linear-gradient(135deg, #190826 0%, #ff2a85 55%, #00f0ff 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#140620] via-[#2b0b3d] to-[#091c2e]",
    headerBg: "bg-[#190826]/95 text-white border-b-2 border-[#ff2a85]",
    accent: "bg-gradient-to-r from-[#ff2a85] to-[#00f0ff]",
    accentText: "text-[#00f0ff]",
    cardBg: "bg-[#1d0a2e]/85",
    cardBorder: "border-[#ff2a85]/50 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#f9a8d4]",
    tableHeaderBg: "bg-[#ff2a85]/20",
    tableRowHover: "hover:bg-[#00f0ff]/15",
    tableRowActive: "bg-[#ff2a85]/25 border-l-4 border-[#00f0ff]",
    timerBg: "bg-[#ff2a85]",
    timerBorder: "border-[#00f0ff]",
    timerText: "text-white",
    tickerBg: "bg-[#2b0b3d]",
    tickerText: "text-[#00f0ff]",
    glowColor: "rgba(255,42,133,0.28)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--gta6",
    accentGlow: "shadow-none",
    customCss: `
      .tv-theme-gta6 { background: #140620; }
      .tv-theme-fx--gta6 {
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
      [data-quality="1"] .tv-theme-fx--gta6 { display: none !important; }

      /* Уровень 2 (Базовый): статичный неоновый контур Вайс-Сити */
      [data-quality="2"] .tv-theme-fx--gta6 {
        border: 3px solid rgba(255, 42, 133, 0.55);
      }

      /* Уровень 3 (Стандарт): огни ночного Майами (POT-тайл 256x256) */
      [data-quality="3"] .tv-theme-fx--gta6 {
        border: 3px solid rgba(0, 240, 255, 0.65);
        background-image:
          radial-gradient(3.5px 3.5px at 15% 24%, #ff2a85 75%, transparent),
          radial-gradient(3.5px 3.5px at 50% 66%, #00f0ff 75%, transparent),
          radial-gradient(3px 3px at 84% 34%, #facc15 75%, transparent);
        background-size: 256px 256px;
        animation: gtaSunsetGlow 2.5s ease-in-out infinite;
      }

      /* Уровень 4 (Высокий): восходящие закатные огни и неоновые пальмовые блики (::before, GPU translate3d) */
      [data-quality="4"] .tv-theme-fx--gta6,
      [data-quality="5"] .tv-theme-fx--gta6,
      [data-quality="6"] .tv-theme-fx--gta6 {
        border: 3px solid rgba(0, 240, 255, 0.85);
        background-image:
          radial-gradient(4px 4px at 14% 20%, #ffffff 35%, #ff2a85 75%, transparent),
          radial-gradient(4px 4px at 44% 68%, #ffffff 35%, #00f0ff 75%, transparent),
          radial-gradient(3.5px 3.5px at 78% 28%, #fef08a 40%, #f97316 78%, transparent),
          radial-gradient(3.5px 3.5px at 90% 80%, #fbcfe8 65%, transparent);
        background-size: 256px 256px;
        animation: gtaSunsetGlow 1.9s ease-in-out infinite;
      }
      [data-quality="4"] .tv-theme-fx--gta6::before,
      [data-quality="5"] .tv-theme-fx--gta6::before,
      [data-quality="6"] .tv-theme-fx--gta6::before {
        content: "";
        position: absolute;
        inset: -64px 0;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        background-image:
          radial-gradient(3px 16px at 10% 18%, #ffffff 30%, #ff2a85 75%, transparent),
          radial-gradient(4.5px 4.5px at 26% 56%, #cffafe 35%, #00f0ff 75%, transparent),
          radial-gradient(3px 18px at 42% 30%, #fef08a 35%, #f97316 75%, transparent),
          radial-gradient(4.5px 4.5px at 58% 76%, #ffffff 35%, #ec4899 75%, transparent),
          radial-gradient(3px 16px at 74% 22%, #ffffff 30%, #00f0ff 75%, transparent),
          radial-gradient(4px 4px at 88% 64%, #fde047 35%, #ff2a85 75%, transparent);
        background-size: 256px 256px;
        animation: gtaMiamiRise 3.1s linear infinite;
      }

      /* Уровень 5 и 6 (ULTRA+): встречный диагональный лазерный поток Вайс-Сити (::after) + периодический баннер */
      [data-quality="5"] .tv-theme-fx--gta6,
      [data-quality="6"] .tv-theme-fx--gta6 {
        border: 4px solid #ff2a85;
      }
      [data-quality="5"] .tv-theme-fx--gta6::after,
      [data-quality="6"] .tv-theme-fx--gta6::after {
        content: "";
        position: absolute;
        inset: -48px;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        background-image:
          radial-gradient(5px 5px at 14% 26%, #ffffff 30%, #00f0ff 72%, transparent),
          radial-gradient(4.5px 4.5px at 32% 70%, #ffffff 30%, #ff2a85 72%, transparent),
          radial-gradient(5px 5px at 50% 18%, #fef08a 35%, #f97316 75%, transparent),
          radial-gradient(4.5px 4.5px at 68% 64%, #ffffff 30%, #00f0ff 72%, transparent),
          radial-gradient(5px 5px at 84% 34%, #ffffff 30%, #ff2a85 72%, transparent),
          radial-gradient(4px 4px at 94% 80%, #fef08a 35%, #ec4899 75%, transparent);
        background-size: 256px 256px;
        animation: gtaViceLaserSwarm 2.5s ease-in-out infinite alternate;
      }

      [data-quality="4"].tv-theme-gta6::after,
      [data-quality="5"].tv-theme-gta6::after,
      [data-quality="6"].tv-theme-gta6::after {
        content: "🌴 VICE CITY · HOT STREAK! 🔥";
        position: absolute;
        top: 66px;
        right: 22px;
        z-index: 45;
        pointer-events: none;
        padding: 6px 16px;
        border-radius: 999px;
        background: linear-gradient(90deg, #ff2a85 0%, #9333ea 50%, #00f0ff 100%);
        border: 2px solid #ffffff;
        color: #ffffff;
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        transform: translate3d(130%, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        animation: gtaBannerSlide 16s ease-in-out infinite;
      }

      @keyframes gtaSunsetGlow {
        0%, 100% { opacity: 0.55; }
        50%      { opacity: 1; }
      }
      @keyframes gtaMiamiRise {
        0%   { transform: translate3d(0, 64px, 0); opacity: 0.75; }
        50%  { opacity: 1; }
        100% { transform: translate3d(0, 0, 0); opacity: 0.75; }
      }
      @keyframes gtaViceLaserSwarm {
        0%   { transform: translate3d(-26px, 20px, 0); opacity: 0.55; }
        50%  { opacity: 1; }
        100% { transform: translate3d(26px, -20px, 0); opacity: 0.78; }
      }
      @keyframes gtaBannerSlide {
        0%, 68%   { transform: translate3d(130%, 0, 0); opacity: 0; }
        73%       { transform: translate3d(0, 0, 0); opacity: 1; }
        91%       { transform: translate3d(0, 0, 0); opacity: 1; }
        96%, 100% { transform: translate3d(130%, 0, 0); opacity: 0; }
      }
    `,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#140620] via-[#2b0b3d] to-[#091c2e]",
    textClass: "text-[#00f0ff]",
    ballClass: "bg-[#ff2a85]/20 border-2 border-[#00f0ff]/60",
    emoji: "🌴",
    phase2: "VICE CITY · ВРЕМЯ ПОБЕЖДАТЬ!",
    cta: "Сделай свой легендарный бросок!",
  },
  standby: {
    color: "#ff2a85",
    rgb: "255,42,133",
    second: "#00f0ff",
    gradient: "from-pink-500 via-purple-500 to-cyan-400",
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#140620] via-[#2b0b3d] to-[#091c2e]",
    trophy: "🌴",
    title: "MISSION PASSED! RESPECT +",
    subtitle: "КОРОЛЬ НОЧНОГО ВАЙС-СИТИ!",
    winnerBadge: "🌴 VICE CITY LEGEND",
    titleClass: "text-[#00f0ff]",
  },
  banners: {
    border: "#ff2a85",
    glow: "rgba(0,240,255,0.75)",
    anim: "spark",
    badge: "🌴 GTA 6 · Вайс-Сити ULTRA+",
    emojis: {
      STRIKE: ["🌴", "🔥", "💎", "🚗"],
      SPARE: ["🌴", "✨", "⚡"],
      TURKEY: ["👑", "🌴", "🔥", "🏆"],
      _any: ["🌴", "⚡"],
    },
    phrases: {
      good: [
        "MISSION PASSED! СТРАЙК ОТ {NAME}!",
        "ЖАРА ВАЙС-СИТИ, {NAME}!",
        "RESPECT +100 ДЛЯ {NAME}!",
      ],
      bad: [
        "НОВАЯ ПОПЫТКА В ВАЙС-СИТИ, {NAME}!",
        "ГАЗ В ПОЛ НА СЛЕДУЮЩЕМ БРОСКЕ, {NAME}!",
      ],
    },
  },
  mascots: [
    {
      emoji: "🌴",
      anim: "pulse",
      quotes: ["MISSION PASSED! СТРАЙК ОТ {NAME}!", "RESPECT +100, {NAME}!"],
    },
  ],
  ballIndicator: { style: "gta-wanted" },
  audio: {
    leadWave: "sawtooth",
    subWave: "sine",
    fx: "cyber_synth",
    reverbMix: 0.26,
    rhythmStyle: "synthwave",
    scale: Array.of(220, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 659.25),
  },
};

export default gta6_theme;
