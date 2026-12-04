import type { ThemePlugin } from "./types";

const handoff_theme: ThemePlugin = {
  id: "handoff", name: "Тачдаун · Арена ULTRA+", category: "sport", emoji: "🏈",
  previewBg: "linear-gradient(135deg,#064E3B 0%,#15803D 55%,#FBBF24 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#0C7C3F] via-[#15803D] to-[#064E3B]",
    headerBg: "bg-[#064E3B]/95 text-white border-b-4 border-[#FBBF24]",
    accent: "bg-[#FBBF24]",
    accentText: "text-[#FCD34D]",
    accentGlow: "shadow-[0_4px_0_#B45309,0_0_36px_rgba(251,191,36,0.55)]",
    cardBg: "bg-[#064E3B]/75",
    cardBorder: "border-[#FBBF24]/50 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#FEF3C7]",
    tableHeaderBg: "bg-[#FBBF24]/20",
    tableRowHover: "hover:bg-[#FBBF24]/12",
    tableRowActive: "tv-ho-active-row bg-[#FBBF24]/30",
    timerBg: "bg-[#DC2626]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#064E3B]",
    tickerText: "text-[#FEF3C7]",
    glowColor: "rgba(251,191,36,0.24)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--handoff",
    customCss: `@keyframes hoSparks{0%{background-position:14% 106%,48% 96%,82% 108%,0 0;opacity:.75}50%{background-position:18% 42%,44% 36%,86% 48%,0 0;opacity:1}100%{background-position:14% -16%,48% -22%,82% -14%,0 0;opacity:.75}}
@keyframes hoGlow{0%,100%{opacity:.45;transform:scale(.98)}50%{opacity:.95;transform:scale(1.03)}}
@keyframes hoRow{0%,100%{box-shadow:inset 0 0 20px rgba(251,191,36,.4)}50%{box-shadow:inset 0 0 36px rgba(220,38,38,.45)}}
.tv-theme-fx--handoff{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--handoff{display:none!important}
[data-quality="2"] .tv-theme-fx--handoff{background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.16) 0px,rgba(255,255,255,.16) 2px,transparent 2px,transparent 110px)}
[data-quality="3"] .tv-theme-fx--handoff,[data-quality="4"] .tv-theme-fx--handoff,[data-quality="5"] .tv-theme-fx--handoff, [data-quality="6"] .tv-theme-fx--handoff {background-image:radial-gradient(3.5px 3.5px at 14% 25%,#fde047 75%,transparent),radial-gradient(4px 4px at 48% 64%,#f97316 75%,transparent),radial-gradient(3.5px 3.5px at 82% 38%,#fff 75%,transparent),repeating-linear-gradient(90deg,rgba(255,255,255,.1) 0px,rgba(255,255,255,.1) 2px,transparent 2px,transparent 110px);background-size:260px 280px,320px 340px,280px 300px,100% 100%;animation:hoSparks 12s ease-in-out infinite}
[data-quality="3"] .tv-ho-active-row,[data-quality="4"] .tv-ho-active-row,[data-quality="5"] .tv-ho-active-row, [data-quality="6"] .tv-ho-active-row {animation:hoRow 2.5s ease-in-out infinite}
[data-quality="4"] .tv-theme-fx--handoff::before,[data-quality="5"] .tv-theme-fx--handoff::before, [data-quality="6"] .tv-theme-fx--handoff::before {content:"";position:absolute;inset:0;background-image:radial-gradient(ellipse 240px 80px at 14% 94%,rgba(251,191,36,.32) 0%,transparent 70%),radial-gradient(ellipse 240px 80px at 86% 94%,rgba(251,191,36,.32) 0%,transparent 70%);animation:hoGlow 3.6s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--handoff::after, [data-quality="6"] .tv-theme-fx--handoff::after {content:"";position:absolute;inset:0;background-image:radial-gradient(12px 12px at 22% 34%,#fef9c3 25%,rgba(251,191,36,.45) 60%,transparent),radial-gradient(12px 12px at 78% 62%,#fecdd3 25%,rgba(220,38,38,.45) 60%,transparent);animation:hoGlow 2.6s ease-in-out infinite}`,
  },
  idle: { bgClass: "bg-[#0C7C3F]",
    textClass: "text-yellow-300 font-black uppercase",
    ballClass: "bg-green-800/50 border-2 border-yellow-400",
    phase2: "TOUCHDOWN! ВПЕРЁД К ПОБЕДЕ!",
    cta: "Прорвись в зачётную зону!",
    emoji: "🏈" },
  standby: { color: "#fbbf24", rgb: "251,191,36", second: "#10b981", gradient: "from-amber-200 via-yellow-400 to-emerald-400" },
  postGame: {
    bg: "bg-[#064E3B]",
    trophy: "🏆",
    title: "TOUCHDOWN! МАТЧ ЗАВЕРШЁН!",
    subtitle: "ПОБЕДНЫЙ ПРОРЫВ В ЗАЧЁТНУЮ ЗОНУ!",
    winnerBadge: "🏈 MVP МАТЧА",
    titleClass: "text-[#FCD34D]",
  },
  banners: {
    border: "#fbbf24", glow: "rgba(251,191,36,0.85)", badge: "🏈 SUPER TOUCHDOWN", anim: "spark",
    emojis: { STRIKE: ["🏈","🔥","🏆","🎉"], _any: ["🏈","🔥"] },
    phrases: { good: ["TOUCHDOWN! {NAME} ПРОРВАЛ ВСЮ ЗАЩИТУ!","МОЩНЫЙ ПАС И СТРАЙК ОТ {NAME}!"], bad: ["ТАЙМ-АУТ! СЛЕДУЮЩИЙ РОЗЫГРЫШ {NAME} ПОБЕДНЫЙ!"] },
  },
  mascots: [
    { emoji: "🏈", anim: "roll", quotes: ["Мяч в игре! Прорывайся в зачётную зону!"] },
    { emoji: "🏃", anim: "patrol", quotes: ["Выход один на один с кеглями!"] },
  ],
  ballIndicator: { style: "handoff-yards" },
  audio: {
    leadWave: "sawtooth", subWave: "triangle", fx: "stadium_horn",
    reverbMix: 0.25, rhythmStyle: "royal", scale: [262,330,392,494,523,659,784,988],
  },
};
export default handoff_theme;
