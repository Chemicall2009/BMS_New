import type { ThemePlugin } from "./types";

/**
 * ═══ ЭТАЛОННЫЙ ШАБЛОН ТЕМЫ BoWSys v5.33.0 ═══
 * Оптимизирован под Amlogic Mali-G31 (2 ГБ ОЗУ).
 *
 * ПРАВИЛА GPU:
 * • z-index: 1 — эффекты ПОД таблицей счёта
 * • background-size: 256px 256px — POT-тайл (256 КБ VRAM)
 * • Только transform: translate3d() + opacity (0 repaint)
 * • Ур.1=off, Ур.2=static border, Ур.3=static particles,
 *   Ур.4=::before motion, Ур.5-6=::after counter-motion + banner
 * • audio.scale: Array.of(...) вместо [...] для безопасности терминала
 *
 * ИНСТРУКЦИЯ:
 * 1. Скопируйте в src/themes/my-theme.ts
 * 2. Замените id, name, emoji, цвета, CSS, scale
 * 3. Добавьте запись в THEME_GENRE_META (AdminPanel.tsx)
 * 4. npm run build → тема автоматически появится в админке
 */

const my_theme: ThemePlugin = {
  id: "my-theme",
  name: "Моя Тема ULTRA+",
  category: "custom",
  emoji: "🎳",
  previewBg: "linear-gradient(135deg, #0f172a 0%, #1e40af 52%, #f59e0b 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#070b14] via-[#101c36] to-[#09111e]",
    headerBg: "bg-[#0b1224]/95 text-slate-50 border-b-2 border-amber-400/70",
    accent: "bg-gradient-to-r from-blue-600 to-amber-400",
    accentText: "text-amber-300",
    accentGlow: "shadow-none",
    cardBg: "bg-[#0f172a]/90",
    cardBorder: "border-blue-500/45 border-2",
    textPrimary: "text-slate-50",
    textSecondary: "text-blue-200/80",
    tableHeaderBg: "bg-blue-900/35",
    tableRowHover: "hover:bg-blue-500/15",
    tableRowActive: "bg-blue-600/25 border-l-4 border-amber-400",
    timerBg: "bg-amber-500",
    timerBorder: "border-amber-200",
    timerText: "text-slate-950",
    tickerBg: "bg-[#111c38]",
    tickerText: "text-amber-200",
    glowColor: "rgba(245,158,11,0.25)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--my-theme",
    customCss: `
      .tv-theme-my-theme { background: #070b14; }
      .tv-theme-fx--my-theme { position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform }
      [data-quality="1"] .tv-theme-fx--my-theme { display:none!important }
      [data-quality="2"] .tv-theme-fx--my-theme { border:3px solid rgba(59,130,246,.55) }
      [data-quality="3"] .tv-theme-fx--my-theme { border:3px solid rgba(245,158,11,.65);background-image:radial-gradient(3.5px 3.5px at 18% 24%,#fbbf24 65%,transparent 75%),radial-gradient(3.5px 3.5px at 54% 68%,#38bdf8 65%,transparent 75%),radial-gradient(3px 3px at 84% 32%,#fff 65%,transparent 75%);background-size:256px 256px;opacity:.45 }
      [data-quality="4"] .tv-theme-fx--my-theme,[data-quality="5"] .tv-theme-fx--my-theme,[data-quality="6"] .tv-theme-fx--my-theme { border:3px solid rgba(251,191,36,.85);background-image:radial-gradient(4px 4px at 14% 20%,#fff 30%,#fbbf24 70%,transparent 78%),radial-gradient(4px 4px at 46% 68%,#fff 30%,#38bdf8 70%,transparent 78%),radial-gradient(3.5px 3.5px at 78% 28%,#fde047 35%,#f59e0b 72%,transparent 80%),radial-gradient(3.5px 3.5px at 88% 78%,#bae6fd 35%,#2563eb 72%,transparent 80%);background-size:256px 256px;opacity:.48 }
      [data-quality="4"] .tv-theme-fx--my-theme::before,[data-quality="5"] .tv-theme-fx--my-theme::before,[data-quality="6"] .tv-theme-fx--my-theme::before { content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3.5px 18px at 10% 18%,#fff 25%,#fbbf24 65%,transparent 78%),radial-gradient(4.5px 4.5px at 28% 58%,#e0f2fe 30%,#38bdf8 68%,transparent 78%),radial-gradient(3.5px 20px at 46% 28%,#fff 25%,#f59e0b 65%,transparent 78%),radial-gradient(4.5px 4.5px at 64% 74%,#fef08a 30%,#eab308 68%,transparent 78%),radial-gradient(3.5px 18px at 80% 22%,#fff 25%,#38bdf8 65%,transparent 78%),radial-gradient(4px 4px at 92% 62%,#fff 30%,#fbbf24 68%,transparent 78%);background-size:256px 256px;opacity:.65;animation:myRise 3.4s linear infinite }
      [data-quality="5"] .tv-theme-fx--my-theme,[data-quality="6"] .tv-theme-fx--my-theme { border:4px solid #fbbf24 }
      [data-quality="5"] .tv-theme-fx--my-theme::after,[data-quality="6"] .tv-theme-fx--my-theme::after { content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(6px 6px at 16% 24%,#fff 25%,#fbbf24 62%,transparent 74%),radial-gradient(5px 5px at 34% 68%,#cffafe 30%,#06b6d4 65%,transparent 76%),radial-gradient(6px 6px at 52% 18%,#fff 25%,#f59e0b 62%,transparent 74%),radial-gradient(5px 5px at 70% 62%,#fef08a 30%,#eab308 65%,transparent 76%),radial-gradient(6px 6px at 86% 30%,#fff 25%,#38bdf8 62%,transparent 74%),radial-gradient(5px 5px at 94% 78%,#fff 30%,#fbbf24 65%,transparent 76%);background-size:256px 256px;opacity:.55;animation:mySwarm 5.5s ease-in-out infinite alternate }
      [data-quality="4"].tv-theme-my-theme::after,[data-quality="5"].tv-theme-my-theme::after,[data-quality="6"].tv-theme-my-theme::after { content:"🏆 БАННЕР ТЕМАТИКИ · РЕКОРД! 🔥";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#1e3a8a,#2563eb,#d97706);border:2px solid #fde047;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:myBanner 18s ease-in-out infinite }
      @keyframes myRise{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
      @keyframes mySwarm{0%{transform:translate3d(-22px,-18px,0)}100%{transform:translate3d(22px,18px,0)}}
      @keyframes myBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%{transform:translate3d(0,0,0);opacity:1}91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
    `,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#070b14] via-[#101c36] to-[#09111e]",
    textClass: "text-amber-300",
    ballClass: "bg-blue-500/20 border-2 border-amber-400/60",
    emoji: "🏆",
    phase2: "АРЕНА ЖДЁТ ТЕБЯ!",
    cta: "Сделай свой лучший бросок!",
  },

  standby: {
    color: "#fbbf24", rgb: "251,191,36", second: "#38bdf8",
    gradient: "from-blue-400 via-amber-300 to-yellow-500",
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#070b14] via-[#101c36] to-[#09111e]",
    trophy: "🏆", title: "ЧЕМПИОН АРЕНЫ!",
    subtitle: "БЛЕСТЯЩАЯ ПОБЕДА И НОВЫЙ РЕКОРД!",
    winnerBadge: "👑 ПОБЕДИТЕЛЬ ТУРНИРА", titleClass: "text-amber-300",
  },

  banners: {
    border: "#fbbf24", glow: "rgba(251,191,36,0.75)", anim: "spark",
    badge: "🏆 Арена Чемпионов · ULTRA+",
    emojis: { STRIKE: ["🏆","🔥","⚡","👑"], SPARE: ["✨","🎯","🏆"], TURKEY: ["👑","🔥","🏆","💎"], PERFECT: ["👑","💎","🏆","🌟"], FOUL: ["⚠️","🚫"], _any: ["🏆","✨"] },
    phrases: {
      good: ["ЧЕМПИОНСКИЙ СТРАЙК ОТ {NAME}!","НЕОТРАЗИМЫЙ УДАР, {NAME}!","ЗАЛ АПЛОДИРУЕТ {NAME}!"],
      bad: ["СОБЕРИСЬ, ЧЕМПИОН {NAME}!","СЛЕДУЮЩИЙ БРОСОК БУДЕТ ПОБЕДНЫМ, {NAME}!"],
    },
  },

  mascots: [
    { emoji: "🏆", anim: "pulse", quotes: ["ЧЕМПИОНСКИЙ СТРАЙК, {NAME}!","ВОТ ЭТО ТЕХНИКА, {NAME}!"] },
  ],

  ballIndicator: { style: "proleague-broadcast" },

  audio: {
    leadWave: "triangle", subWave: "sine", fx: "stadium_horn",
    reverbMix: 0.24, rhythmStyle: "action",
    scale: Array.of(261.63, 329.63, 392.0, 493.88, 523.25, 659.25, 783.99, 987.77),
  },
};
export default my_theme;
