import type { ThemePlugin } from "./types";

/**
 * ШАБЛОН НОВОЙ ТЕМЫ
 * 1. Скопируйте в src/themes/my-theme.ts (без префикса "_")
 * 2. Задайте уникальный id и name
 * 3. Настройте цвета/звук/фразы → тема автоматически появится везде!
 */
const templateTheme: ThemePlugin = {
  id: "my-new-theme",
  name: "Моя новая тема",
  category: "custom",
  emoji: "🔥",
  previewBg: "linear-gradient(135deg, #0f172a 0%, #3b82f6 100%)",
  board: {
    bg: "bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900",
    headerBg: "bg-slate-900/90 backdrop-blur-xl",
    accent: "bg-blue-500", accentText: "text-cyan-300",
    accentGlow: "shadow-[0_0_30px_rgba(59,130,246,0.5)]",
    cardBg: "bg-slate-900/80", cardBorder: "border-blue-400/30",
    textPrimary: "text-white", textSecondary: "text-blue-200",
    tableHeaderBg: "bg-blue-500/15", tableRowHover: "hover:bg-blue-500/10",
    tableRowActive: "bg-blue-500/25",
    timerBg: "bg-blue-600", timerBorder: "border-cyan-300", timerText: "text-white",
    tickerBg: "bg-slate-950", tickerText: "text-cyan-300",
    glowColor: "rgba(59,130,246,0.25)", fontFamily: "font-sans",
  },
  idle: {
    bgClass: "bg-slate-950", textClass: "text-cyan-300 font-black",
    ballClass: "bg-blue-600/30 border-2 border-cyan-400",
    emoji: "🔥", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!",
  },
  standby: { color: "#38bdf8", rgb: "56,189,248", second: "#3b82f6", gradient: "from-cyan-300 via-blue-400 to-indigo-500" },
  postGame: { bg: "bg-slate-950", trophy: "🏆", title: "ПАРТИЯ ЗАВЕРШЕНА!", titleClass: "text-cyan-300 font-black uppercase" },
  banners: {
    border: "#38bdf8", glow: "rgba(56,189,248,0.7)", anim: "spark", badge: "🔥 НОВАЯ ТЕМА",
    emojis: { STRIKE: ["🔥","⚡","🎳","💥"], SPARE: ["✨","🎯","🔥"], TURKEY: ["🔥","👑","🏆","⚡"], PERFECT: ["👑","🏆","💎","🔥"], _any: ["🔥","⚡"] },
    phrases: { good: ["МОЩНЫЙ УДАР ОТ {NAME}!", "{NAME} РАЗНОСИТ КЕГЛИ!"], bad: ["НЕ СДАВАЙСЯ, {NAME}!", "СЛЕДУЮЩИЙ БРОСОК В ЦЕЛЬ!"] },
  },
  mascots: [{ emoji: "🔥", anim: "pulse", quotes: ["Дорожка ждёт твой бросок!", "Покажи мастер-класс!"] }],
  audio: {
    leadWave: "sawtooth", subWave: "sine", fx: "arcade_fanfare",
    reverbMix: 0.22, rhythmStyle: "synth",
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};
export default templateTheme;
