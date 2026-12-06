import type { ThemePlugin } from "./types";

const nitro_racer_theme: ThemePlugin = {
  id: "nitro-racer",
  name: "Нитро Гонщик",
  category: "sport",
  genre: "Автоспорт",
  styleLabel: "ULTRA+",
  emoji: "🏎️",
  previewBg: "linear-gradient(135deg, #0a0a0a 0%, #dc2626 52%, #f97316 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#0a0a0a] via-[#1a0a0a] to-[#0d0505]",
    headerBg: "bg-[#120808]/95 text-red-50 border-b-2 border-red-600",
    accent: "bg-gradient-to-r from-red-600 to-orange-500",
    accentText: "text-orange-400",
    accentGlow: "shadow-none",
    cardBg: "bg-[#140909]/90",
    cardBorder: "border-red-500/50 border-2",
    textPrimary: "text-slate-50",
    textSecondary: "text-red-300/85",
    tableHeaderBg: "bg-red-600/20",
    tableRowHover: "hover:bg-orange-500/15",
    tableRowActive: "bg-red-600/25 border-l-4 border-orange-500",
    timerBg: "bg-red-600",
    timerBorder: "border-orange-400",
    timerText: "text-white",
    tickerBg: "bg-[#1f0808]",
    tickerText: "text-orange-300",
    glowColor: "rgba(220,38,38,0.28)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--nitro-racer",
    customCss: `.tv-theme-nitro-racer{background:#0a0a0a}
.tv-theme-fx--nitro-racer{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
/* Уровень 1 (Эконом): полное отключение эффектов */
[data-quality="1"] .tv-theme-fx--nitro-racer{display:none!important}
/* Уровень 2 (Базовый): статичный карбоновый контур трассы */
[data-quality="2"] .tv-theme-fx--nitro-racer{border:3px solid rgba(220,38,38,.55)}
/* Уровень 3 (Стандарт): статичные спидлайны и искры выхлопа (POT-тайл 256x256) */
[data-quality="3"] .tv-theme-fx--nitro-racer{border:3px solid rgba(249,115,22,.65);background-image:radial-gradient(24px 2px at 18% 24%,#f97316 65%,transparent 76%),radial-gradient(20px 2px at 54% 68%,#dc2626 65%,transparent 76%),radial-gradient(16px 2px at 84% 32%,#fff 65%,transparent 76%);background-size:256px 256px;opacity:.45}
/* Уровень 4 (Высокий): горизонтальные спидлайны скорости (::before, аппаратный translate3d) */
[data-quality="4"] .tv-theme-fx--nitro-racer,[data-quality="5"] .tv-theme-fx--nitro-racer,[data-quality="6"] .tv-theme-fx--nitro-racer{border:3px solid rgba(249,115,22,.85);background-image:radial-gradient(28px 2.5px at 14% 20%,#fff 30%,#f97316 70%,transparent 78%),radial-gradient(24px 2px at 46% 68%,#fff 30%,#dc2626 70%,transparent 78%),radial-gradient(20px 2px at 78% 28%,#fed7aa 35%,#ea580c 72%,transparent 80%),radial-gradient(18px 2px at 88% 78%,#fecaca 35%,#b91c1c 72%,transparent 80%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--nitro-racer::before,[data-quality="5"] .tv-theme-fx--nitro-racer::before,[data-quality="6"] .tv-theme-fx--nitro-racer::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(32px 3px at 10% 18%,#fff 25%,#f97316 65%,transparent 78%),radial-gradient(28px 2.5px at 28% 58%,#ffedd5 30%,#dc2626 68%,transparent 78%),radial-gradient(36px 3px at 46% 28%,#fff 25%,#ea580c 65%,transparent 78%),radial-gradient(24px 2px at 64% 74%,#fecaca 30%,#b91c1c 68%,transparent 78%),radial-gradient(32px 3px at 80% 22%,#fff 25%,#f97316 65%,transparent 78%),radial-gradient(20px 2px at 92% 62%,#fff 30%,#dc2626 68%,transparent 78%);background-size:256px 256px;opacity:.65;animation:nitroSpeed 2.8s linear infinite}
/* Уровень 5 и 6 (ULTRA+): встречный турбинный вихрь (::after) + периодический баннер */
[data-quality="5"] .tv-theme-fx--nitro-racer,[data-quality="6"] .tv-theme-fx--nitro-racer{border:4px solid #f97316}
[data-quality="5"] .tv-theme-fx--nitro-racer::after,[data-quality="6"] .tv-theme-fx--nitro-racer::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(2px 28px at 16% 24%,#fff 25%,#dc2626 62%,transparent 75%),radial-gradient(2.5px 24px at 34% 68%,#ffedd5 30%,#f97316 65%,transparent 76%),radial-gradient(2px 32px at 52% 18%,#fff 25%,#ea580c 62%,transparent 75%),radial-gradient(2.5px 24px at 70% 62%,#fecaca 30%,#b91c1c 65%,transparent 76%),radial-gradient(2px 28px at 86% 30%,#fff 25%,#f97316 62%,transparent 75%),radial-gradient(2px 20px at 94% 78%,#fff 30%,#dc2626 65%,transparent 76%);background-size:256px 256px;opacity:.55;animation:nitroTurbine 3.2s linear infinite}
[data-quality="4"].tv-theme-nitro-racer::after,[data-quality="5"].tv-theme-nitro-racer::after,[data-quality="6"].tv-theme-nitro-racer::after{content:"🏎️ НИТРО УСКОРЕНИЕ · РЕКОРД ТРАССЫ! 🔥";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#7f1d1d,#dc2626,#ea580c);border:2px solid #fdba74;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:nitroBanner 18s ease-in-out infinite}
@keyframes nitroSpeed{0%{transform:translate3d(64px,0,0)}100%{transform:translate3d(-64px,0,0)}}
@keyframes nitroTurbine{0%{transform:translate3d(-32px,64px,0)}100%{transform:translate3d(32px,-64px,0)}}
@keyframes nitroBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#0a0a0a] via-[#1a0a0a] to-[#0d0505]",
    textClass: "text-orange-400",
    ballClass: "bg-red-500/20 border-2 border-orange-500/60",
    emoji: "🏎️",
    phase2: "ДВИГАТЕЛЬ НАГРЕТ!",
    cta: "Вжми газ и смети все кегли!",
  },

  standby: {
    color: "#f97316",
    rgb: "249,115,22",
    second: "#dc2626",
    gradient: "from-red-600 via-orange-500 to-amber-400",
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#0a0a0a] via-[#1a0a0a] to-[#0d0505]",
    trophy: "🏆",
    title: "ЧЕМПИОН НИТРО ТРАССЫ!",
    subtitle: "АБСОЛЮТНЫЙ РЕКОРД СКОРОСТИ!",
    winnerBadge: "🏎️ NITRO CHAMPION",
    titleClass: "text-orange-400",
  },

  banners: {
    border: "#f97316",
    glow: "rgba(220,38,38,0.75)",
    anim: "spark",
    badge: "🏎️ Нитро Гонщик",
    emojis: {
      STRIKE: ["🏎️", "🔥", "⚡", "💨"],
      SPARE: ["🎯", "🔥", "🏁"],
      TURKEY: ["👑", "🏎️", "🔥", "🏆"],
      PERFECT: ["💎", "🏆", "🔥", "⚡"],
      FOUL: ["⚠️", "🚫"],
      _any: ["🏎️", "🔥"],
    },
    phrases: {
      good: [
        "НИТРО УСКОРЕНИЕ ОТ {NAME}!",
        "ИДЕАЛЬНЫЙ ЗАЕЗД, {NAME}!",
        "ФОРМУЛА ПОБЕДЫ, {NAME}!",
      ],
      bad: [
        "ПЕРЕКЛЮЧИ ПЕРЕДАЧУ, {NAME}!",
        "ВОССТАНОВИ ТРАЕКТОРИЮ, {NAME}!",
      ],
    },
  },

  mascots: [
    {
      emoji: "🏎️",
      anim: "pulse",
      quotes: ["НИТРО УСКОРЕНИЕ, {NAME}!", "ФОРМУЛА ПОБЕДЫ, {NAME}!"],
    },
  ],

  ballIndicator: {
    style: "proleague-broadcast",
    custom: {
      frameBg: "bg-[#120808]/95",
      frameBorder: "border-orange-500",
      closedCls: "bg-gradient-to-br from-red-600 to-orange-500 border-orange-300 text-white scale-105",
      missCls: "bg-slate-900 border-slate-700 text-slate-400",
      aimCls: "bg-red-900 border-orange-400 text-orange-300 animate-pulse",
      readyCls: "bg-slate-950 border-red-500/35 text-red-200/45",
      closedIcon: "🏁",
      missIcon: "💨",
      aimIcon: "🎯",
      label: "🏎️ NITRO",
      labelColor: "text-orange-400",
      shape: "rounded-xl",
    },
  },

  audio: {
    leadWave: "sawtooth",
    subWave: "square",
    fx: "engine_roar",
    reverbMix: 0.26,
    rhythmStyle: "racing",
    tempoBpm: 132,
    scale: Array.of(220, 261.63, 329.63, 392.0, 440.0, 523.25, 659.25, 880.0),
  },
};

export default nitro_racer_theme;