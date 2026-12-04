import type { ThemePlugin } from "./types";

const prince_of_persia_theme: ThemePlugin = {
  id: "prince-of-persia", name: "Принц Персии · Пески Времени ULTRA+", category: "games", emoji: "⏳",
  previewBg: "linear-gradient(135deg,#231206 0%,#92400e 55%,#0d9488 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#231206] via-[#3d210b] to-[#0f2e2a]",
    headerBg: "bg-[#231206]/90 backdrop-blur-xl text-amber-50 border-b border-amber-500/40",
    accent: "bg-gradient-to-r from-[#f59e0b] to-[#0d9488]",
    accentText: "text-[#fcd34d]",
    accentGlow: "shadow-[0_0_38px_rgba(245,158,11,0.55)]",
    cardBg: "bg-[#3d210b]/60",
    cardBorder: "border-amber-500/35 border-2",
    textPrimary: "text-amber-50",
    textSecondary: "text-[#fcd34d]/80",
    tableHeaderBg: "bg-[#92400e]/40",
    tableRowHover: "hover:bg-amber-400/10",
    tableRowActive: "tv-pop-active-row bg-[#f59e0b]/25",
    timerBg: "bg-[#d97706]",
    timerBorder: "border-[#2dd4bf]",
    timerText: "text-white",
    tickerBg: "bg-[#231206]",
    tickerText: "text-[#fcd34d]",
    glowColor: "rgba(245,158,11,0.25)",
    fontFamily: "font-serif",
    fxClass: "tv-theme-fx--prince-of-persia",
    customCss: `@keyframes popSands{0%{background-position:14% -10%,46% -18%,80% -8%,28% -22%;opacity:.7}65%{background-position:18% 52%,42% 64%,84% 48%,32% 58%;opacity:1}100%{background-position:14% 112%,46% 118%,80% 108%,28% 122%;opacity:.3}}
@keyframes popDagger{0%,100%{opacity:.4;transform:scale(.98)}50%{opacity:.9;transform:scale(1.02)}}
@keyframes popRow{0%,100%{box-shadow:inset 0 0 20px rgba(245,158,11,.35)}50%{box-shadow:inset 0 0 34px rgba(45,212,191,.4)}}
.tv-theme-fx--prince-of-persia{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--prince-of-persia{display:none!important}
[data-quality="2"] .tv-theme-fx--prince-of-persia{background-image:repeating-linear-gradient(60deg,rgba(245,158,11,.07) 0px,rgba(245,158,11,.07) 1px,transparent 1px,transparent 40px),repeating-linear-gradient(-60deg,rgba(45,212,191,.05) 0px,rgba(45,212,191,.05) 1px,transparent 1px,transparent 40px)}
[data-quality="3"] .tv-theme-fx--prince-of-persia,[data-quality="4"] .tv-theme-fx--prince-of-persia,[data-quality="5"] .tv-theme-fx--prince-of-persia, [data-quality="6"] .tv-theme-fx--prince-of-persia {background-image:radial-gradient(2px 2px at 14% 22%,#fcd34d 75%,transparent),radial-gradient(2.5px 2.5px at 46% 58%,#fbbf24 75%,transparent),radial-gradient(2px 2px at 80% 34%,#fde68a 75%,transparent),radial-gradient(2px 2px at 28% 72%,#f59e0b 75%,transparent);background-size:240px 280px,300px 340px,260px 300px,280px 320px;animation:popSands 10s ease-in infinite}
[data-quality="3"] .tv-pop-active-row,[data-quality="4"] .tv-pop-active-row,[data-quality="5"] .tv-pop-active-row, [data-quality="6"] .tv-pop-active-row {animation:popRow 2.8s ease-in-out infinite}
[data-quality="4"] .tv-theme-fx--prince-of-persia::before,[data-quality="5"] .tv-theme-fx--prince-of-persia::before, [data-quality="6"] .tv-theme-fx--prince-of-persia::before {content:"";position:absolute;inset:0;background-image:radial-gradient(5px 5px at 22% 48%,#2dd4bf 50%,rgba(45,212,191,.3) 80%,transparent),radial-gradient(4px 4px at 68% 32%,#5eead4 50%,rgba(20,184,166,.3) 80%,transparent);background-size:360px 360px,420px 420px;animation:popDagger 4s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--prince-of-persia::after, [data-quality="6"] .tv-theme-fx--prince-of-persia::after {content:"";position:absolute;inset:0;background-image:radial-gradient(12px 12px at 24% 38%,#fef3c7 22%,rgba(245,158,11,.4) 55%,transparent),radial-gradient(12px 12px at 76% 62%,#ccfbf1 22%,rgba(45,212,191,.4) 55%,transparent);animation:popDagger 3.5s ease-in-out infinite}`,
  },
  idle: { bgClass: "bg-[#231206]",
    textClass: "text-[#fcd34d] font-serif",
    ballClass: "bg-[#d97706]/30 border-2 border-[#2dd4bf]",
    phase2: "ПЕСКИ ВРЕМЕНИ ЖДУТ!",
    cta: "Переверни песочные часы и выбей страйк!",
    emoji: "⏳" },
  standby: { color: "#f59e0b", rgb: "245,158,11", second: "#2dd4bf", gradient: "from-amber-300 via-yellow-500 to-teal-400" },
  postGame: {
    bg: "bg-[#231206]",
    trophy: "⏳",
    title: "ПЕСКИ ВРЕМЕНИ ПОКОРЕНЫ!",
    subtitle: "СУЛТАН ВАВИЛОНА ПРИВЕТСТВУЕТ!",
    winnerBadge: "🗡️ ПРИНЦ ВАВИЛОНА",
    titleClass: "text-[#fcd34d]",
  },
  banners: {
    border: "#f59e0b", glow: "rgba(245,158,11,0.85)", badge: "⏳ SANDS OF TIME", anim: "spark",
    emojis: { STRIKE: ["⏳","🗡️","🏜️","✨"], _any: ["⏳","✨"] },
    phrases: { good: ["КИНЖАЛ ВРЕМЕНИ! {NAME} ОСТАНОВИЛ ВСЕ 10!","ПЕСКИ ПОКОРНЫ {NAME}!"], bad: ["ВРЕМЯ НЕ ЖДЁТ, {NAME} — ДЕЙСТВУЙ!"] },
  },
  mascots: [
    { emoji: "⏳", anim: "spin", quotes: ["Пески времени утекают — бросай!"] },
    { emoji: "🗡️", anim: "float", quotes: ["Кинжал Времени указывает на страйк!"] },
  ],
  ballIndicator: { style: "persia-hourglass" },
  audio: {
    leadWave: "sine", subWave: "triangle", fx: "persia_sands",
    reverbMix: 0.24, rhythmStyle: "oriental", scale: [294,311,370,392,440,466,587,740],
  },
};
export default prince_of_persia_theme;
