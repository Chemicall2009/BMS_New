import type { ThemePlugin } from "./types";

const minecraft_theme: ThemePlugin = {
  id: "minecraft",
  name: "Minecraft · Алмазный Мир ULTRA+",
  category: "games",
  emoji: "⛏️",
  previewBg: "linear-gradient(135deg, #365314 0%, #4d7c0f 45%, #0e7490 100%)",
  board: {
    bg: "bg-gradient-to-b from-[#162606] via-[#1f330a] to-[#23180f]",
    headerBg: "bg-[#1a2c08] text-lime-100 border-b-4 border-[#65a30d]",
    accent: "bg-[#22d3ee]",
    accentText: "text-[#67e8f9]",
    cardBg: "bg-[#1e150e]/95",
    cardBorder: "border-[#65a30d] border-4",
    textPrimary: "text-stone-100",
    textSecondary: "text-lime-300",
    tableHeaderBg: "bg-[#365314]/85",
    tableRowHover: "hover:bg-[#4d7c0f]/30",
    tableRowActive: "bg-[#0e7490]/45 border-l-4 border-[#22d3ee]",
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
      .tv-theme-minecraft { background: #162606; }
      /* Строго z-index: 1 — ПОД таблицей счёта, чтобы цифры и имена всегда читались идеально */
      .tv-theme-fx--minecraft {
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
      [data-quality="1"] .tv-theme-fx--minecraft { display: none !important; }

      /* Уровень 2 (Базовый): пиксельная рамка дёрна без мерцания */
      [data-quality="2"] .tv-theme-fx--minecraft {
        border: 4px solid #65a30d;
      }

      /* Уровень 3 (Стандарт): мягкие кристаллы алмазов и изумрудов (прозрачный POT-тайл 256x256, без стробоскопа) */
      [data-quality="3"] .tv-theme-fx--minecraft {
        border: 4px solid #84cc16;
        background-image:
          radial-gradient(5px 5px at 18% 24%, #22d3ee 55%, transparent 60%),
          radial-gradient(5px 5px at 54% 68%, #4ade80 55%, transparent 60%),
          radial-gradient(5px 5px at 84% 32%, #facc15 55%, transparent 60%);
        background-size: 256px 256px;
        opacity: 0.45;
      }

      /* Уровень 4 (Высокий): плавный подъём сфер опыта XP и рудных кристаллов (::before, без резкого мигания) */
      [data-quality="4"] .tv-theme-fx--minecraft,
      [data-quality="5"] .tv-theme-fx--minecraft,
      [data-quality="6"] .tv-theme-fx--minecraft {
        border: 4px solid #22d3ee;
        background-image:
          radial-gradient(6px 6px at 14% 22%, #67e8f9 50%, #0891b2 68%, transparent 72%),
          radial-gradient(5px 5px at 46% 66%, #bef264 50%, #65a30d 68%, transparent 72%),
          radial-gradient(6px 6px at 78% 28%, #fde047 50%, #ca8a04 68%, transparent 72%),
          radial-gradient(5px 5px at 88% 78%, #22d3ee 50%, #0e7490 68%, transparent 72%);
        background-size: 256px 256px;
        opacity: 0.42;
      }
      [data-quality="4"] .tv-theme-fx--minecraft::before,
      [data-quality="5"] .tv-theme-fx--minecraft::before,
      [data-quality="6"] .tv-theme-fx--minecraft::before {
        content: "";
        position: absolute;
        inset: -64px 0;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform;
        /* Чёткие кристаллы опыта XP на полностью прозрачном фоне (256x256 POT) */
        background-image:
          radial-gradient(6px 6px at 10% 18%, #ffffff 25%, #22d3ee 60%, transparent 66%),
          radial-gradient(5px 5px at 26% 56%, #fef08a 30%, #84cc16 62%, transparent 68%),
          radial-gradient(7px 7px at 42% 30%, #cffafe 25%, #06b6d4 60%, transparent 66%),
          radial-gradient(5px 5px at 58% 76%, #fef08a 30%, #eab308 62%, transparent 68%),
          radial-gradient(6px 6px at 74% 22%, #ffffff 25%, #4ade80 60%, transparent 66%),
          radial-gradient(5px 5px at 88% 64%, #cffafe 30%, #22d3ee 62%, transparent 68%);
        background-size: 256px 256px;
        opacity: 0.55;
        animation: mcXpFloatUp 6.5s linear infinite;
      }

      /* Уровень 5 и 6 (ULTRA+): лёгкий встречный параллакс алмазных бликов (::after) + плашка ачивки */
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
        will-change: transform;
        background-image:
          radial-gradient(7px 7px at 16% 24%, #ffffff 25%, #22d3ee 58%, transparent 64%),
          radial-gradient(6px 6px at 34% 68%, #fef08a 30%, #4ade80 60%, transparent 66%),
          radial-gradient(7px 7px at 52% 18%, #ffffff 25%, #38bdf8 58%, transparent 64%),
          radial-gradient(6px 6px at 68% 62%, #fef08a 30%, #facc15 60%, transparent 66%),
          radial-gradient(7px 7px at 84% 30%, #ffffff 25%, #22d3ee 58%, transparent 64%),
          radial-gradient(6px 6px at 94% 78%, #fef08a 30%, #a855f7 60%, transparent 66%);
        background-size: 256px 256px;
        opacity: 0.45;
        animation: mcDiamondDrift 7.5s ease-in-out infinite alternate;
      }

      /* Квадратная плашка-достижение Minecraft в углу экрана */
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
        animation: mcAdvancementPop 18s ease-in-out infinite;
      }

      @keyframes mcXpFloatUp {
        0%   { transform: translate3d(0, 64px, 0); }
        100% { transform: translate3d(0, 0, 0); }
      }
      @keyframes mcDiamondDrift {
        0%   { transform: translate3d(-20px, -16px, 0); }
        100% { transform: translate3d(20px, 16px, 0); }
      }
      @keyframes mcAdvancementPop {
        0%, 70%   { transform: translate3d(130%, 0, 0); opacity: 0; }
        75%       { transform: translate3d(0, 0, 0); opacity: 1; }
        91%       { transform: translate3d(0, 0, 0); opacity: 1; }
        96%, 100% { transform: translate3d(130%, 0, 0); opacity: 0; }
      }
    `,
  },
  idle: {
    bgClass: "bg-gradient-to-b from-[#162606] via-[#1f330a] to-[#23180f]",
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
    bg: "bg-gradient-to-b from-[#162606] via-[#1f330a] to-[#23180f]",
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
  ballIndicator: { style: "minecraft-blocks" },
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
