import type { ThemePlugin } from "./types";

const avatar_theme: ThemePlugin = {
  id: "avatar",
  name: "Аватар · Пандора ULTRA+",
  category: "movies",
  emoji: "🌿",
  previewBg: "linear-gradient(135deg, #020617 0%, #0e7490 48%, #7e22ce 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#020617] via-[#061c38] to-[#0f1035]",
    headerBg: "bg-[#041830]/90 backdrop-blur-xl text-[#ecfeff] border-b border-cyan-400/30",
    accent: "bg-gradient-to-r from-[#06b6d4] to-[#8b5cf6]",
    accentText: "text-[#67e8f9]",
    accentGlow: "shadow-[0_0_45px_rgba(34,211,238,0.7),0_0_80px_rgba(168,85,247,0.35)]",
    cardBg: "bg-[#071930]/80 backdrop-blur-md",
    cardBorder: "border-[#22d3ee]/50",
    textPrimary: "text-[#ecfeff]",
    textSecondary: "text-[#7dd3fc]",
    tableHeaderBg: "bg-gradient-to-r from-[#0891b2]/30 via-[#6d28d9]/20 to-[#0891b2]/30",
    tableRowHover: "hover:bg-[#22d3ee]/15",
    tableRowActive: "tv-avatar-active-row bg-gradient-to-r from-[#06b6d4]/35 via-[#8b5cf6]/25 to-[#10b981]/25",
    timerBg: "bg-gradient-to-r from-[#0891b2] to-[#7c3aed]",
    timerBorder: "border-[#67e8f9]",
    timerText: "text-white",
    tickerBg: "bg-[#041e38]",
    tickerText: "text-[#a5f3fc]",
    glowColor: "rgba(34,211,238,0.32)",
    fontFamily: "font-sans tracking-wide",
    fxClass: "tv-theme-fx--avatar",
    customCss: `
      /* ═══ AVATAR PANDORA ULTRA+ FX — 5 ЧЁТКИХ УРОВНЕЙ GPU (data-quality 1..5) ═══ */
      @keyframes pandoraDustSlow {
        0%   { background-position: 0% 100%, 40% 85%, 80% 95%, 20% 70%; opacity: 0.55; }
        50%  { background-position: 8% 45%, 34% 38%, 74% 42%, 26% 25%; opacity: 0.92; }
        100% { background-position: 0% -10%, 40% -15%, 80% -12%, 20% -20%; opacity: 0.55; }
      }
      @keyframes pandoraSparksWave {
        0%   { background-position: 10% 105%, 55% 95%, 85% 100%, 30% 90%, 70% 110%; transform: translateX(0px); opacity: 0.75; }
        50%  { background-position: 18% 42%, 48% 35%, 92% 48%, 38% 30%, 62% 44%; transform: translateX(12px); opacity: 1; }
        100% { background-position: 10% -18%, 55% -22%, 85% -15%, 30% -25%, 70% -12%; transform: translateX(0px); opacity: 0.75; }
      }
      @keyframes pandoraSeedsFloat {
        0%   { background-position: 16% 108%, 64% 115%, 88% 102%; transform: translateY(0px) scale(0.96); opacity: 0.75; }
        50%  { background-position: 12% 46%, 69% 52%, 82% 38%; transform: translateY(-10px) scale(1.05); opacity: 1; }
        100% { background-position: 16% -16%, 64% -12%, 88% -20%; transform: translateY(0px) scale(0.96); opacity: 0.75; }
      }
      @keyframes pandoraRowPulse {
        0%, 100% { box-shadow: inset 0 0 24px rgba(34, 211, 238, 0.25), 0 0 18px rgba(139, 92, 246, 0.25); }
        50%      { box-shadow: inset 0 0 38px rgba(168, 85, 247, 0.38), 0 0 28px rgba(34, 211, 238, 0.45); }
      }

      .tv-theme-fx--avatar {transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 35;
        overflow: hidden;
      }

      /* GPU 1: Полная статика без частиц и анимаций (максимальный FPS) */
      [data-quality="1"] .tv-theme-fx--avatar {
        display: none !important;
      }
      [data-quality="1"] .tv-theme-avatar .tv-avatar-active-row {
        animation: none !important;
      }

      /* GPU 2: Статичное биолюминесцентное сияние без движения частиц */
      [data-quality="2"] .tv-theme-fx--avatar {
        background-image:
          radial-gradient(circle at 18% 72%, rgba(34, 211, 238, 0.16) 0%, transparent 34%),
          radial-gradient(circle at 82% 28%, rgba(168, 85, 247, 0.16) 0%, transparent 36%);
        animation: none !important;
      }
      [data-quality="2"] .tv-theme-avatar .tv-avatar-active-row {
        animation: none !important;
      }

      /* GPU 3 (Стандарт): Слой 1 — мелкая мерцающая пыльца Пандоры + пульсация активной строки */
      [data-quality="3"] .tv-theme-fx--avatar,
      [data-quality="4"] .tv-theme-fx--avatar,
      [data-quality="5"] .tv-theme-fx--avatar , [data-quality="6"] .tv-theme-fx--avatar  {
        background-image:
          radial-gradient(1.5px 1.5px at 12% 22%, #67e8f9 70%, transparent 100%),
          radial-gradient(2px 2px at 44% 64%, #e879f9 70%, transparent 100%),
          radial-gradient(1.5px 1.5px at 73% 31%, #6ee7b7 70%, transparent 100%),
          radial-gradient(2px 2px at 88% 79%, #fde047 65%, transparent 100%);
        background-size: 210px 210px, 250px 250px, 190px 190px, 290px 290px;
        animation: pandoraDustSlow 14s ease-in-out infinite;
      }
      [data-quality="3"] .tv-theme-avatar .tv-avatar-active-row,
      [data-quality="4"] .tv-theme-avatar .tv-avatar-active-row,
      [data-quality="5"] .tv-theme-avatar .tv-avatar-active-row , [data-quality="6"] .tv-theme-avatar .tv-avatar-active-row  {
        animation: pandoraRowPulse 3.2s ease-in-out infinite;
      }

      /* GPU 4 (Высокий): + Слой 2 — средние биолюминесцентные искры с волновым параллаксом */
      [data-quality="4"] .tv-theme-fx--avatar::before,
      [data-quality="5"] .tv-theme-fx--avatar::before , [data-quality="6"] .tv-theme-fx--avatar::before  {
        content: "";
        position: absolute;
        inset: 0;
        pointer-events: none;
        background-image:
          radial-gradient(3.5px 3.5px at 19% 58%, #a5f3fc 45%, rgba(34, 211, 238, 0.3) 75%, transparent 100%),
          radial-gradient(4px 4px at 51% 24%, #d8b4fe 45%, rgba(168, 85, 247, 0.3) 75%, transparent 100%),
          radial-gradient(3px 3px at 79% 68%, #5eead4 50%, rgba(16, 185, 129, 0.28) 78%, transparent 100%),
          radial-gradient(3.5px 3.5px at 34% 84%, #7dd3fc 48%, rgba(56, 189, 248, 0.28) 76%, transparent 100%),
          radial-gradient(3px 3px at 92% 36%, #fef08a 45%, rgba(250, 204, 21, 0.22) 75%, transparent 100%);
        background-size: 360px 360px, 410px 410px, 330px 330px, 390px 390px, 440px 440px;
        animation: pandoraSparksWave 18s ease-in-out infinite;
      }

      /* GPU 5 (ULTRA+): + Слой 3 — крупные светящиеся семена Древа Душ с двойным гало */
      [data-quality="5"] .tv-theme-fx--avatar::after , [data-quality="6"] .tv-theme-fx--avatar::after  {
        content: "";
        position: absolute;
        inset: 0;
        pointer-events: none;
        background-image:
          radial-gradient(9px 9px at 24% 46%, rgba(236, 254, 255, 0.95) 18%, rgba(34, 211, 238, 0.45) 45%, rgba(34, 211, 238, 0.08) 75%, transparent 100%),
          radial-gradient(11px 11px at 67% 32%, rgba(250, 245, 255, 0.95) 18%, rgba(192, 132, 252, 0.42) 45%, rgba(168, 85, 247, 0.08) 75%, transparent 100%),
          radial-gradient(8px 8px at 84% 72%, rgba(236, 253, 245, 0.95) 18%, rgba(52, 211, 153, 0.42) 45%, rgba(16, 185, 129, 0.08) 75%, transparent 100%);
        background-size: 540px 540px, 620px 620px, 580px 580px;
        animation: pandoraSeedsFloat 23s ease-in-out infinite;
      }
    `,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#020617] via-[#061c38] to-[#1e1035]",
    textClass: "text-[#67e8f9] font-sans drop-shadow-[0_0_24px_rgba(34,211,238,0.85)]",
    ballClass: "bg-[#0891b2]/40 border-2 border-[#67e8f9] shadow-[0_0_30px_rgba(34,211,238,0.6)]",
    emoji: "🌿",
    phase2: "ЭЙВА НАПРАВИТ ТВОЙ ШАР!",
    cta: "Сделай бросок в ритме Пандоры!",
  },

  standby: {
    color: "#67e8f9",
    rgb: "103,232,249",
    second: "#a855f7",
    gradient: "from-cyan-200 via-sky-400 to-purple-500",
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#020617] via-[#061c38] to-[#1e1035]",
    trophy: "🐉",
    title: "ОХОТА НА ПАНДОРЕ ЗАВЕРШЕНА!",
    subtitle: "ЭЙВА ПРИВЕТСТВУЕТ ВЕЛИКОГО ВОИНА!",
    winnerBadge: "🐉 ТОРУК МАКТО",
    titleClass: "text-[#67e8f9]",
  },

  banners: {
    border: "#22d3ee",
    glow: "rgba(34,211,238,0.85)",
    anim: "float",
    badge: "🌿 ПАНДОРА ULTRA+",
    accentColor: "#22d3ee",
    accentSecondary: "#a855f7",
    emojis: {
      STRIKE: ["🌿", "🐉", "💙", "✨", "🪼"],
      SPARE: ["🌿", "✨", "💎", "🦋"],
      TURKEY: ["🐉", "🔥", "🌿", "💙", "👑"],
      PERFECT: ["👑", "🐉", "💎", "🌿", "🏆"],
      _any: ["🌿", "💙", "✨"],
    },
    phrases: {
      good: [
        "СИЛА ЭЙВЫ НАПРАВИЛА ШАР {NAME}!",
        "{NAME} ПОКОРЯЕТ ПАНДОРУ ИДЕАЛЬНЫМ БРОСКОМ!",
      ],
      bad: [
        "СВЯЗЬ С ЭЙВОЙ ВОССТАНАВЛИВАЕТСЯ, {NAME}!",
        "ПРИСЛУШАЙСЯ К ЛЕСУ, {NAME} — СЛЕДУЮЩИЙ УДАР БУДЕТ ТОЧНЫМ!",
      ],
    },
  },

  mascots: [
    {
      emoji: "🌿",
      anim: "glow",
      quotes: [
        "Эйва направит твой шар…",
        "Я тебя вижу — время решающего броска!",
        "Древо Душ ждёт твоего страйка!",
      ],
    },
    {
      emoji: "🐉",
      anim: "float",
      quotes: [
        "Полёт Икрана над дорожкой начинается!",
        "Покажи силу всадника Торук Макто!",
      ],
    },
    {
      emoji: "🪼",
      anim: "pulse",
      quotes: [
        "Семена священного древа приносят удачу!",
      ],
    },
  ],

  ballIndicator: {
    style: "pandora-seeds",
    frameBg: "bg-[#041830]/90",
    frameBorder: "border-cyan-400/45",
    closedBg: "bg-gradient-to-br from-[#22d3ee] to-[#8b5cf6]",
    closedBorder: "border-[#a5f3fc]",
    closedText: "text-white",
    closedIcon: "💠",
    aimBorder: "border-[#22d3ee]",
    aimText: "text-[#67e8f9]",
    aimCrosshair: "bg-[#22d3ee]/80",
    bonusText: "text-[#c084fc]",
  },
  audio: {
    leadWave: "sine",
    subWave: "triangle",
    fx: "cosmic_pad",
    reverbMix: 0.32,
    rhythmStyle: "oriental",
    scale: [330, 370, 494, 659, 740, 880, 988, 1175],
  },
};

export default avatar_theme;
