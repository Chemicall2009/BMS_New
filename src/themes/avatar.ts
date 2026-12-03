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
      /* ═══ AVATAR PANDORA ULTRA+ FX ═══ */
      @keyframes pandoraSporesDrift {
        0%   { background-position: 0% 100%, 20% 80%, 75% 90%, 50% 60%; opacity: 0.55; }
        50%  { background-position: 8% 45%, 28% 30%, 68% 35%, 55% 20%; opacity: 0.95; }
        100% { background-position: 0% 0%, 20% -10%, 75% -15%, 50% -20%; opacity: 0.55; }
      }
      @keyframes pandoraRowPulse {
        0%, 100% { box-shadow: inset 0 0 24px rgba(34, 211, 238, 0.25), 0 0 18px rgba(139, 92, 246, 0.25); }
        50%      { box-shadow: inset 0 0 38px rgba(168, 85, 247, 0.38), 0 0 28px rgba(34, 211, 238, 0.45); }
      }
      .tv-theme-fx--avatar {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 1;
        background-image:
          radial-gradient(circle at 18% 72%, rgba(34, 211, 238, 0.28) 0%, transparent 28%),
          radial-gradient(circle at 82% 28%, rgba(168, 85, 247, 0.26) 0%, transparent 32%),
          radial-gradient(circle at 52% 88%, rgba(16, 185, 129, 0.22) 0%, transparent 30%),
          radial-gradient(2px 2px at 15% 25%, #67e8f9 60%, transparent 100%),
          radial-gradient(2.5px 2.5px at 38% 68%, #c084fc 60%, transparent 100%),
          radial-gradient(2px 2px at 66% 42%, #5eead4 60%, transparent 100%),
          radial-gradient(3px 3px at 86% 76%, #38bdf8 60%, transparent 100%);
        background-size: 100% 100%, 100% 100%, 100% 100%, 260px 260px, 320px 320px, 280px 280px, 340px 340px;
        animation: pandoraSporesDrift 14s ease-in-out infinite;
      }
      .tv-theme-avatar .tv-avatar-active-row {
        animation: pandoraRowPulse 3.2s ease-in-out infinite;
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
    titleClass: "text-[#67e8f9] font-sans font-black uppercase tracking-wider drop-shadow-[0_0_24px_rgba(34,211,238,0.8)]",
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
