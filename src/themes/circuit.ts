import type { ThemePlugin } from "./types";

/**
 * Микросхема — исправленная и доработанная тема BoWSys v5.33+
 * Файл: src/themes/circuit.ts
 *
 * Исправления против исходной версии:
 *  • accentGlow: shadow-none (была тяжёлая тень shadow-lg).
 *  • fx-слой z-index: 1 (был 35 — перекрывал таблицу счёта).
 *  • category: "cyber" (было несуществующее "custom"), добавлены
 *    genre и styleLabel.
 *  • Уровень 2 — статичная рамка (было свечение-эллипс).
 *  • Частицы — не точки: дорожки печатной платы (линии) и
 *    контактные площадки (полые квадраты) + пульс сигнала.
 *  • Добавлены баннер на уровнях 5–6 и базовое правило .tv-theme-circuit.
 *  • Слоям ::before/::after дан запас inset:-64px для сдвига.
 *  • tableRowActive с акцентной полосой border-l-4.
 *  • ballIndicator: proleague-broadcast + custom (был несуществующий
 *    пресет "cyber-hud").
 *  • audio: добавлен tempoBpm, scale через Array.of(...), звукоряд
 *    опущен на октаву (был до 1760 Hz — пронзительно для ТВ).
 *  • Фразы {{NAME}}, полные наборы эмодзи, 4 good / 3 bad, 2 маскота.
 */
const circuit_theme: ThemePlugin = {
  id: "circuit",
  name: "Микросхема",
  category: "cyber",
  genre: "Схемотехника",
  styleLabel: "ULTRA+",
  emoji: "🔌",
  previewBg: "linear-gradient(135deg,#020617 0%,#22d3ee 52%,#d946ef 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#020617] via-[#061027] to-[#0a1230]",
    headerBg: "bg-[#0a1230]/90 text-cyan-50 border-b-2 border-cyan-400/50",
    accent: "bg-gradient-to-r from-cyan-500 to-fuchsia-500",
    accentText: "text-cyan-300",
    accentGlow: "shadow-none",
    cardBg: "bg-[#0b122b]/75",
    cardBorder: "border-cyan-400/35 border-2",
    textPrimary: "text-cyan-50",
    textSecondary: "text-cyan-200/75",
    tableHeaderBg: "bg-cyan-500/15",
    tableRowHover: "hover:bg-cyan-400/10",
    tableRowActive: "bg-cyan-500/20 border-l-4 border-fuchsia-400",
    timerBg: "bg-cyan-600",
    timerBorder: "border-cyan-400/60",
    timerText: "text-white",
    tickerBg: "bg-[#08122e]",
    tickerText: "text-cyan-300",
    glowColor: "rgba(34,211,238,0.25)",
    fontFamily: "font-sans font-bold",
    fxClass: "tv-theme-fx--circuit",
    customCss: `.tv-theme-circuit{background:#020617}
.tv-theme-fx--circuit{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--circuit{display:none!important}
[data-quality="2"] .tv-theme-fx--circuit{border:3px solid rgba(34,211,238,.5)}
[data-quality="3"] .tv-theme-fx--circuit{border:3px solid rgba(217,70,239,.55);background-image:linear-gradient(90deg,transparent 46%,rgba(34,211,238,.55) 49%,rgba(34,211,238,.55) 51%,transparent 54%),linear-gradient(transparent 46%,rgba(34,211,238,.4) 49%,rgba(34,211,238,.4) 51%,transparent 54%),radial-gradient(10px 10px at 24% 48%,transparent 52%,#22d3ee 56%,#0e7490 70%,transparent 74%),radial-gradient(9px 9px at 68% 64%,transparent 52%,#d946ef 56%,#701a75 70%,transparent 74%),radial-gradient(8px 8px at 84% 30%,transparent 52%,#fde047 56%,#a16207 70%,transparent 74%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--circuit,[data-quality="5"] .tv-theme-fx--circuit,[data-quality="6"] .tv-theme-fx--circuit{border:3px solid rgba(34,211,238,.75);background-image:linear-gradient(90deg,transparent 46%,rgba(34,211,238,.6) 49%,rgba(34,211,238,.6) 51%,transparent 54%),linear-gradient(transparent 46%,rgba(217,70,239,.45) 49%,rgba(217,70,239,.45) 51%,transparent 54%),radial-gradient(12px 12px at 16% 22%,transparent 52%,#22d3ee 56%,#0e7490 70%,transparent 74%),radial-gradient(11px 11px at 46% 68%,transparent 52%,#d946ef 56%,#701a75 70%,transparent 74%),radial-gradient(10px 10px at 78% 28%,transparent 52%,#a5f3fc 56%,#155e75 70%,transparent 74%),radial-gradient(2.5px 22px at 90% 76%,#fde047 40%,#22d3ee 70%,transparent 78%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--circuit::before,[data-quality="5"] .tv-theme-fx--circuit::before,[data-quality="6"] .tv-theme-fx--circuit::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:linear-gradient(90deg,transparent 44%,rgba(74,222,128,.5) 48%,rgba(74,222,128,.5) 52%,transparent 56%),radial-gradient(11px 11px at 14% 58%,transparent 52%,#4ade80 56%,#166534 70%,transparent 74%),radial-gradient(2.5px 26px at 32% 24%,#bbf7d0 30%,#16a34a 70%,transparent 78%),radial-gradient(10px 10px at 56% 44%,transparent 52%,#86efac 56%,#15803d 70%,transparent 74%),radial-gradient(2.5px 24px at 74% 70%,#bbf7d0 30%,#16a34a 70%,transparent 78%),radial-gradient(12px 2.5px at 92% 34%,#fff 30%,#22c55e 68%,transparent 76%);background-size:256px 256px;opacity:.6;animation:circPulse 2.6s linear infinite}
[data-quality="5"] .tv-theme-fx--circuit,[data-quality="6"] .tv-theme-fx--circuit{border:4px solid #22d3ee}
[data-quality="5"] .tv-theme-fx--circuit::after,[data-quality="6"] .tv-theme-fx--circuit::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:linear-gradient(transparent 44%,rgba(217,70,239,.5) 48%,rgba(217,70,239,.5) 52%,transparent 56%),radial-gradient(10px 10px at 22% 74%,transparent 52%,#f0abfc 56%,#701a75 70%,transparent 74%),radial-gradient(16px 2.5px at 44% 18%,#fff 30%,#d946ef 62%,transparent 75%),radial-gradient(9px 9px at 64% 56%,transparent 52%,#fde047 56%,#a16207 70%,transparent 74%),radial-gradient(14px 2.5px at 84% 30%,#fff 30%,#22d3ee 62%,transparent 75%),radial-gradient(12px 2px at 94% 80%,#fff 30%,#d946ef 65%,transparent 76%);background-size:256px 256px;opacity:.55;animation:circSignal 2.2s ease-in-out infinite alternate}
[data-quality="5"].tv-theme-circuit::after,[data-quality="6"].tv-theme-circuit::after{content:"🔌 МИКРОСХЕМА · ЦЕПЬ ЗАМКНУТА! ⚡";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#155e75,#0891b2,#701a75);border:2px solid #67e8f9;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:circBanner 18s ease-in-out infinite}
@keyframes circPulse{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes circSignal{0%{transform:translate3d(-28px,14px,0);opacity:.4}100%{transform:translate3d(28px,-14px,0);opacity:.95}}
@keyframes circBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#020617] via-[#061027] to-[#0a1230]",
    textClass: "text-cyan-300",
    ballClass: "bg-cyan-500/20 border-2 border-fuchsia-400/60",
    emoji: "🔌",
    phase2: "ПЛАТА АКТИВИРОВАНА!",
    cta: "Замкни цепь из 10 кеглей!",
  },

  standby: {
    color: "#22d3ee",
    rgb: "34,211,238",
    second: "#d946ef",
    gradient: "from-cyan-300 via-blue-400 to-indigo-500",
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#020617] via-[#061027] to-[#0a1230]",
    trophy: "🏆",
    title: "ВЫЧИСЛЕНИЯ ЗАВЕРШЕНЫ • 100%!",
    subtitle: "ПРОЦЕССОР ПОБЕДЫ БЕЗ СБОЕВ!",
    winnerBadge: "⚡ ROOT АДМИН",
    titleClass: "text-cyan-300",
  },

  banners: {
    border: "#22d3ee",
    glow: "rgba(56,189,248,0.7)",
    anim: "spark",
    badge: "🔌 Микросхема",
    emojis: {
      STRIKE: ["⚡", "🔌", "💡", "🔥"],
      SPARE: ["🔧", "⚡", "💡"],
      TURKEY: ["🤖", "⚡", "🔌", "🏆"],
      PERFECT: ["💎", "⚡", "🏆", "🌟"],
      FOUL: ["⚠️", "🚫"],
      _any: ["🔌", "⚡"],
    },
    phrases: {
      good: [
        "СИГНАЛ ПРОШЁЛ! {{NAME}} ЗАМКНУЛ ЦЕПЬ!",
        "ТОК ПОДАН, {{NAME}}! КОНТАКТ ЕСТЬ!",
        "{{NAME}} ВЫЖЕГ ВСЕ ДОРОЖКИ!",
        "ПРОЦЕССОР {{NAME}} НА ПОЛНОЙ ЧАСТОТЕ!",
      ],
      bad: [
        "ПЕРЕЗАГРУЗКА КОНТАКТОВ, {{NAME}}!",
        "КОРОТКОЕ ЗАМЫКАНИЕ, {{NAME}}!",
        "{{NAME}}, СИГНАЛ ПОТЕРЯН! ПОВТОР!",
      ],
    },
  },

  mascots: [
    { emoji: "🔌", anim: "pulse", quotes: ["СИГНАЛ ПРОШЁЛ, {{NAME}}!", "ЦЕПЬ ЗАМКНУТА, {{NAME}}!", "ПИТАНИЕ ПОДАНО, {{NAME}}!"] },
    { emoji: "🤖", anim: "pulse", quotes: ["ДИАГНОСТИКА: {{NAME}} ГОТОВ!", "ОШИБКА НЕ НАЙДЕНА, {{NAME}}!"] },
  ],

  ballIndicator: {
    style: "proleague-broadcast",
    custom: {
      frameBg: "bg-[#0a1230]/95",
      frameBorder: "border-cyan-400",
      closedCls: "bg-gradient-to-br from-cyan-500 to-fuchsia-500 border-cyan-300 text-white scale-105",
      missCls: "bg-slate-900 border-slate-700 text-slate-400",
      aimCls: "bg-cyan-900/90 border-fuchsia-300 text-fuchsia-200 animate-pulse",
      readyCls: "bg-slate-950 border-cyan-500/40 text-cyan-200/50",
      closedIcon: "⚡",
      missIcon: "💨",
      aimIcon: "🎯",
      label: "🔌 PCB",
      labelColor: "text-cyan-300",
      shape: "rounded-xl",
    },
  },

  audio: {
    leadWave: "square",
    subWave: "sine",
    fx: "matrix_blip",
    reverbMix: 0.18,
    rhythmStyle: "synth",
    tempoBpm: 118,
    scale: Array.of(220, 261.63, 329.63, 392, 440, 523.25, 659.25, 880),
  },
};

export default circuit_theme;