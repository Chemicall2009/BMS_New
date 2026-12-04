import type { ThemePlugin } from "./types";

const football_theme: ThemePlugin = {
  id: "football", name: "Футбол · Стадион ULTRA+", category: "sport", emoji: "⚽",
  previewBg: "linear-gradient(135deg,#062810 0%,#15803d 55%,#00e676 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#062810] via-[#134e24] to-[#041408]",
    headerBg: "bg-[#051f0c]/95 text-white border-b-2 border-[#00e676]/60",
    accent: "bg-gradient-to-r from-[#00e676] to-[#facc15]",
    accentText: "text-[#00e676]",
    accentGlow: "shadow-[0_0_36px_rgba(0,230,118,0.6)]",
    cardBg: "bg-[#072610]/85",
    cardBorder: "border-[#00e676]/45 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#86efac]",
    tableHeaderBg: "bg-[#00e676]/20",
    tableRowHover: "hover:bg-[#00e676]/12",
    tableRowActive: "tv-fb-active-row bg-[#00e676]/25",
    timerBg: "bg-[#15803d]",
    timerBorder: "border-[#00e676]",
    timerText: "text-white",
    tickerBg: "bg-[#051f0c]",
    tickerText: "text-[#86efac]",
    glowColor: "rgba(0,230,118,0.24)",
    fontFamily: "font-sans",
    fxClass: "tv-theme-fx--football",
    customCss: `@keyframes fbConfetti{0%{background-position:10% -10%,45% -16%,80% -12%,28% -20%,0 0;opacity:.8}50%{background-position:18% 48%,38% 42%,86% 52%,34% 46%,0 0;opacity:1}100%{background-position:10% 108%,45% 112%,80% 106%,28% 115%,0 0;opacity:.8}}
@keyframes fbLights{0%,100%{opacity:.45;transform:scale(.98)}50%{opacity:.95;transform:scale(1.03)}}
@keyframes fbRow{0%,100%{box-shadow:inset 0 0 20px rgba(0,230,118,.38)}50%{box-shadow:inset 0 0 36px rgba(250,204,21,.45)}}
.tv-theme-fx--football{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--football{display:none!important}
[data-quality="2"] .tv-theme-fx--football{background-image:repeating-linear-gradient(90deg,rgba(0,230,118,.06) 0px,rgba(0,230,118,.06) 64px,transparent 64px,transparent 128px)}
[data-quality="3"] .tv-theme-fx--football,[data-quality="4"] .tv-theme-fx--football,[data-quality="5"] .tv-theme-fx--football, [data-quality="6"] .tv-theme-fx--football {background-image:radial-gradient(4px 2.5px at 14% 22%,#fff 75%,transparent),radial-gradient(4.5px 3px at 48% 62%,#00e676 75%,transparent),radial-gradient(4px 2.5px at 82% 34%,#fde047 75%,transparent),radial-gradient(4.5px 3px at 28% 78%,#38bdf8 75%,transparent),repeating-linear-gradient(90deg,rgba(0,230,118,.04) 0px,rgba(0,230,118,.04) 64px,transparent 64px,transparent 128px);background-size:240px 280px,300px 320px,260px 300px,320px 340px,100% 100%;animation:fbConfetti 12s linear infinite}
[data-quality="3"] .tv-fb-active-row,[data-quality="4"] .tv-fb-active-row,[data-quality="5"] .tv-fb-active-row, [data-quality="6"] .tv-fb-active-row {animation:fbRow 2.6s ease-in-out infinite}
[data-quality="4"] .tv-theme-fx--football::before,[data-quality="5"] .tv-theme-fx--football::before, [data-quality="6"] .tv-theme-fx--football::before {content:"";position:absolute;inset:0;background-image:radial-gradient(ellipse 260px 90px at 12% 4%,rgba(255,255,255,.28) 0%,transparent 72%),radial-gradient(ellipse 260px 90px at 88% 4%,rgba(255,255,255,.28) 0%,transparent 72%);animation:fbLights 4s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--football::after, [data-quality="6"] .tv-theme-fx--football::after {content:"";position:absolute;inset:0;background-image:radial-gradient(11px 11px at 22% 38%,#fff 30%,rgba(0,230,118,.45) 65%,transparent),radial-gradient(12px 12px at 78% 64%,#fef08a 30%,rgba(250,204,21,.45) 65%,transparent);animation:fbLights 2.4s ease-in-out infinite}`,
  },
  idle: { bgClass: "bg-gradient-to-br from-[#062810] to-[#041408]",
    textClass: "text-[#00e676] font-black uppercase",
    ballClass: "bg-white/20 border-2 border-[#00e676]",
    phase2: "УДАР В ДЕВЯТКУ! ГООООЛ!",
    cta: "Забей решающий пенальти!",
    emoji: "⚽" },
  standby: { color: "#00e676", rgb: "0,230,118", second: "#facc15", gradient: "from-emerald-300 via-green-400 to-yellow-400" },
  postGame: {
    bg: "bg-[#062810]",
    trophy: "🏆",
    title: "ФИНАЛЬНЫЙ СВИСТОК! КУБОК НАШ!",
    subtitle: "ТРИБУНЫ ЛИКУЮТ!",
    winnerBadge: "⚽ ОБЛАДАТЕЛЬ КУБКА",
    titleClass: "text-[#00e676]",
  },
  banners: {
    border: "#00e676", glow: "rgba(0,230,118,0.85)", badge: "⚽ CHAMPIONS GOAL", anim: "spark",
    emojis: { STRIKE: ["⚽","🏆","🔥","🎉"], _any: ["⚽","🥅"] },
    phrases: { good: ["ГОООООЛ! {NAME} ПОРАЖАЕТ ДЕВЯТКУ!","ХЕТ-ТРИК ЧЕМПИОНА! БРАВО, {NAME}!"], bad: ["ШТАНГА! СЛЕДУЮЩИЙ УДАР {NAME} В СЕТКУ!"] },
  },
  mascots: [
    { emoji: "⚽", anim: "roll", quotes: ["Судья смотрит на часы — пора бить!"] },
    { emoji: "🥅", anim: "patrol", quotes: ["Удар в девятку принесёт страйк!"] },
  ],
  ballIndicator: { style: "football-scoreboard" },
  audio: {
    leadWave: "sawtooth", subWave: "triangle", fx: "stadium_horn",
    reverbMix: 0.26, rhythmStyle: "royal", scale: [262,330,392,523,587,659,784,1047],
  },
};
export default football_theme;
