import type { ThemePlugin } from "./types";

const minecraft_theme: ThemePlugin = {
  id: "minecraft",
  name: "Minecraft · Алмазный Мир ULTRA+",
  category: "games",
  emoji: "⛏️",
  previewBg: "linear-gradient(135deg, #365314 0%, #4d7c0f 45%, #713f12 100%)",
  board: {
    bg: "bg-gradient-to-b from-[#1a2e05] via-[#273e0c] to-[#291d12]",
    headerBg: "bg-[#1f3508] text-lime-100 border-b-4 border-[#65a30d]",
    accent: "bg-[#22d3ee]",
    accentText: "text-[#67e8f9]",
    cardBg: "bg-[#231911]/95",
    cardBorder: "border-[#65a30d] border-4",
    textPrimary: "text-stone-100",
    textSecondary: "text-lime-300",
    tableHeaderBg: "bg-[#365314]/80",
    tableRowHover: "hover:bg-[#4d7c0f]/30",
    tableRowActive: "bg-[#0e7490]/40 border-l-4 border-[#22d3ee]",
    timerBg: "bg-[#16a34a]",
    timerBorder: "border-lime-200",
    timerText: "text-white",
    tickerBg: "bg-[#1c140d]",
    tickerText: "text-[#67e8f9]",
    glowColor: "rgba(34,211,238,0.22)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--minecraft",
    accentGlow: "shadow-none",
    customCss: `
      .tv-theme-minecraft { background: #1a2e05; }
      .tv-theme-fx--minecraft {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        z-index: 35;
        transform: translateZ(0);
        backface-visibility: hidden;
        will-change: opacity, transform;
      }

      /* Уровень 1 (Эконом): отключение эффектов */
      [data-quality="1"] .tv-theme-fx--minecraft { display: none !important; }

      /* Уровень 2 (Базовый): жёсткая пиксельная рамка дёрна */
      [data-quality="2"] .tv-theme-fx--minecraft {
        border: 4px solid #65a30d;
      }

      /* Уровень 3 (Стандарт): статичные квадратные руды (алмаз, изумруд, золото — без скруглений!) */
      [data-quality="3"] .tv-theme-fx--minecraft {
        border: 4px solid #84cc16;
        background-image:
          linear-gradient(#22d3ee, #22d3ee),
          linear-gradient(#4ade80, #4ade80),
          linear-gradient(#facc15, #facc15);
        background-size: 10px 10px, 10px 10px, 10px 10px;
        background-position: 18% 24%, 52% 68%, 84% 32%;
        background-repeat: repeat;
        animation: mcTorchFlicker 1.6s steps(3, end) infinite;
      }

      /* Уровень 4 (Высокий): ступенчатый 8-битный подъём квадратных пикселей опыта XP (::before, steps(8)) */
      [data-quality="4"] .tv-theme-fx--minecraft,
      [data-quality="5"] .tv-theme-fx--minecraft,
      [data-quality="6"] .tv-theme-fx--minecraft {
        border: 4px solid #22d3ee;
        background-image:
          linear-gradient(#67e8f9, #67e8f9),
          linear-gradient(#a3e635, #a3e635),
          linear-gradient(#fde047, #fde047),
          linear-gradient(#f87171, #f87171);
        background-size: 12px 12px, 10px 10px, 12px 12px, 10px 10px;
        background-position: 14% 20%, 46% 64%, 78% 28%, 88% 78%;
        background-repeat: repeat;
        animation: mcTorchFlicker 1.4s steps(3, end) infinite;
      }
      [data-quality="4"] .tv-theme-fx--minecraft::before,
      [data-quality="5"] .tv-theme-fx--minecraft::before,
      [data-quality="6"] .tv-theme-fx--minecraft::before {
        content: "";
        position: absolute;
        inset: -64px 0;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        /* Строгие квадратные воксельные блоки 14x14 и 10x10 внутри 256x256 POT-тайла */
        background-image:
          linear-gradient(#22d3ee, #22d3ee),
          linear-gradient(#4ade80, #4ade80),
          linear-gradient(#facc15, #facc15),
          linear-gradient(#22d3ee, #22d3ee),
          linear-gradient(#a3e635, #a3e635),
          linear-gradient(#ef4444, #ef4444);
        background-size: 14px 14px, 10px 10px, 14px 14px, 10px 10px, 14px 14px, 10px 10px;
        background-position: 12% 18%, 28% 58%, 44% 26%, 62% 74%, 76% 32%, 90% 62%;
        background-repeat: repeat;
        animation: mcPixelStepUp 2.8s steps(8, end) infinite;
      }

      /* Уровень 5 и 6 (ULTRA+): встречный каскад алмазных и изумрудных вокселей (::after) + баннер-ачивка Minecraft */
      [data-quality="5"] .tv-theme-fx--minecraft,
      [data-quality="6"] .tv-theme-fx--minecraft {
        border: 4px solid #67e8f9;
      }
      [data-quality="5"] .tv-theme-fx--minecraft::after,
      [data-quality="6"] .tv-theme-fx--minecraft::after {
        content: "";
        position: absolute;
        inset: -48px;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        background-image:
          linear-gradient(#ffffff, #ffffff),
          linear-gradient(#22d3ee, #22d3ee),
          linear-gradient(#4ade80, #4ade80),
          linear-gradient(#facc15, #facc15),
          linear-gradient(#22d3ee, #22d3ee),
          linear-gradient(#a855f7, #a855f7);
        background-size: 12px 12px, 16px 16px, 12px 12px, 16px 16px, 12px 12px, 14px 14px;
        background-position: 16% 24%, 34% 68%, 52% 18%, 68% 62%, 84% 30%, 94% 78%;
        background-repeat: repeat;
        animation: mcDiamondCascade 2.4s steps(6, end) infinite alternate;
      }

      /* Квадратная пиксельная плашка-достижение Minecraft (без скруглений, 0 DOM-нагрузки) */
      [data-quality="4"].tv-theme-minecraft::after,
      [data-quality="5"].tv-theme-minecraft::after,
      [data-quality="6"].tv-theme-minecraft::after {
        content: "🏆 ДОСТИЖЕНИЕ: АЛМАЗНЫЙ СТРАЙК! 💎";
        position: absolute;
        top: 66px;
        right: 22px;
        z-index: 45;
        pointer-events: none;
        padding: 7px 14px;
        border-radius: 0px;
        background: #292524;
        border: 3px solid #22d3ee;
        color: #facc15;
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        transform: translate3d(130%, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        animation: mcAdvancementPop 16s steps(12, end) infinite;
      }

      @keyframes mcTorchFlicker {
        0%, 100% { opacity: 0.58; }
        50%      { opacity: 1; }
      }
      @keyframes mcPixelStepUp {
        0%   { transform: translate3d(0, 64px, 0); opacity: 0.78; }
        50%  { opacity: 1; }
        100% { transform: translate3d(0, 0, 0); opacity: 0.78; }
      }
      @keyframes mcDiamondCascade {
        0%   { transform: translate3d(-24px, -24px, 0); opacity: 0.6; }
        50%  { opacity: 1; }
        100% { transform: translate3d(24px, 24px, 0); opacity: 0.85; }
      }
      @keyframes mcAdvancementPop {
        0%, 68%   { transform: translate3d(130%, 0, 0); opacity: 0; }
        73%       { transform: translate3d(0, 0, 0); opacity: 1; }
        91%       { transform: translate3d(0, 0, 0); opacity: 1; }
        96%, 100% { transform: translate3d(130%, 0, 0); opacity: 0; }
      }
    `,
  },
  idle: {
    bgClass: "bg-gradient-to-b from-[#1a2e05] via-[#273e0c] to-[#291d12]",
    textClass: "text-[#67e8f9]",
    ballClass: "bg-[#22d3ee]/20 border-4 border-lime-400",
    emoji: "⛏️",
    phase2: "ДОБУДЬ АЛМАЗНЫЙ СТРАЙК!",
    cta: "Запусти шар в шахту приключений!",
  },
  standby: {
    color: "#22d3ee",
    rgb: "34,211,238",
    second: "#65a30d",
    gradient: "from-lime-400 via-emerald-500 to-cyan-400",
  },
  postGame: {
    bg: "bg-gradient-to-b from-[#1a2e05] via-[#273e0c] to-[#291d12]",
    trophy: "💎",
    title: "ДОСТИЖЕНИЕ ВЫПОЛНЕНО!",
    subtitle: "ПОЛНЫЙ СУНДУК АЛМАЗОВ И ОПЫТА!",
    winnerBadge: "⛏️ АЛМАЗНЫЙ МАСТЕР",
    titleClass: "text-[#67e8f9]",
  },
  banners: {
    border: "#22d3ee",
    glow: "rgba(34,211,238,0.75)",
    anim: "spark",
    badge: "⛏️ Minecraft · ULTRA+",
    emojis: {
      STRIKE: ["💎", "⛏️", "💚", "🔥"],
      SPARE: ["💚", "⛏️", "✨"],
      TURKEY: ["👑", "💎", "⛏️", "🏆"],
      _any: ["⛏️", "💎"],
    },
    phrases: {
      good: [
        "АЛМАЗНЫЙ СТРАЙК ОТ {NAME}! +100 XP!",
        "КРИТИЧЕСКИЙ УДАР КИРКОЙ, {NAME}!",
        "ПОЛНЫЙ СУНДУК ПОБЕДЫ, {NAME}!",
      ],
      bad: [
        "КРИПЕР НЕ ПРОЙДЁТ, {NAME}!",
        "ДОБУДЕМ ВСЕ КЕГЛИ НА СЛЕДУЮЩЕМ ХОДУ, {NAME}!",
      ],
    },
  },
  mascots: [
    {
      emoji: "⛏️",
      anim: "pulse",
      quotes: ["АЛМАЗНЫЙ СТРАЙК, {NAME}! +100 XP!", "ЧИСТЫЙ КРАФТ ПОБЕДЫ, {NAME}!"],
    },
  ],
  ballIndicator: { style: "pixel-block" },
  audio: {
    leadWave: "square",
    subWave: "triangle",
    fx: "pixel_coin",
    reverbMix: 0.14,
    rhythmStyle: "8bit",
    scale: Array.of(261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5, 1318.5),
  },
};

export default minecraft_theme;
