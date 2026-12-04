import type { ThemePlugin } from "./types";

const wot_theme: ThemePlugin = {
  id: "wot", name: "Мир Танков ULTRA+", category: "games", emoji: "🪖",
  previewBg: "linear-gradient(135deg,#1a2216 0%,#3f6212 55%,#ea580c 100%)",
  board: {
    bg: "bg-gradient-to-b from-[#1a2216] via-[#242e1e] to-[#121710]",
    headerBg: "bg-[#141a11]/95 text-[#ecfccb] border-b-2 border-[#65a30d]",
    accent: "bg-[#f97316]",
    accentText: "text-[#fb923c]",
    accentGlow: "shadow-[0_0_32px_rgba(249,115,22,0.55)]",
    cardBg: "bg-[#1f281a]/88",
    cardBorder: "border-[#65a30d]/55 border-2",
    textPrimary: "text-[#ecfccb]",
    textSecondary: "text-[#a3e635]/85",
    tableHeaderBg: "bg-[#3f6212]/45",
    tableRowHover: "hover:bg-[#65a30d]/15",
    tableRowActive: "tv-wot-active-row bg-[#f97316]/25",
    timerBg: "bg-[#ea580c]",
    timerBorder: "border-[#bef264]",
    timerText: "text-white",
    tickerBg: "bg-[#141a11]",
    tickerText: "text-[#fb923c]",
    glowColor: "rgba(101,163,13,0.22)",
    fontFamily: "font-mono uppercase",
    fxClass: "tv-theme-fx--wot",
    customCss: `@keyframes wotTracers{0%{background-position:-120px 28%,-180px 68%,0 0;opacity:.75}50%{background-position:55% 28%,48% 68%,0 0;opacity:1}100%{background-position:115% 28%,110% 68%,0 0;opacity:.75}}
@keyframes wotBoom{0%,100%{opacity:.45;transform:scale(.96)}50%{opacity:.95;transform:scale(1.04)}}
@keyframes wotRow{0%,100%{box-shadow:inset 0 0 18px rgba(163,230,53,.3)}50%{box-shadow:inset 0 0 32px rgba(249,115,22,.42)}}
.tv-theme-fx--wot{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--wot{display:none!important}
[data-quality="2"] .tv-theme-fx--wot{background-image:linear-gradient(90deg,rgba(163,230,53,.08) 1px,transparent 1px),linear-gradient(rgba(163,230,53,.08) 1px,transparent 1px);background-size:72px 72px}
[data-quality="3"] .tv-theme-fx--wot,[data-quality="4"] .tv-theme-fx--wot,[data-quality="5"] .tv-theme-fx--wot, [data-quality="6"] .tv-theme-fx--wot {background-image:linear-gradient(90deg,transparent 0%,rgba(251,146,60,.85) 65%,#fef08a 100%),linear-gradient(90deg,transparent 0%,rgba(249,115,22,.8) 65%,#fff 100%),linear-gradient(90deg,rgba(163,230,53,.06) 1px,transparent 1px);background-size:90px 2.5px,110px 2px,72px 72px;background-repeat:no-repeat,no-repeat,repeat;animation:wotTracers 4.2s linear infinite}
[data-quality="3"] .tv-wot-active-row,[data-quality="4"] .tv-wot-active-row,[data-quality="5"] .tv-wot-active-row, [data-quality="6"] .tv-wot-active-row {animation:wotRow 2.6s ease-in-out infinite}
[data-quality="4"] .tv-theme-fx--wot::before,[data-quality="5"] .tv-theme-fx--wot::before, [data-quality="6"] .tv-theme-fx--wot::before {content:"";position:absolute;inset:0;background-image:radial-gradient(3.5px 3.5px at 24% 48%,#fde047 50%,rgba(249,115,22,.35) 80%,transparent),radial-gradient(4px 4px at 68% 36%,#fb923c 50%,rgba(234,88,12,.35) 80%,transparent),radial-gradient(3px 3px at 84% 72%,#bef264 50%,transparent);background-size:360px 360px,420px 420px,340px 340px;animation:wotBoom 2.4s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--wot::after, [data-quality="6"] .tv-theme-fx--wot::after {content:"";position:absolute;inset:0;background-image:radial-gradient(16px 16px at 18% 76%,#fef08a 18%,rgba(249,115,22,.45) 55%,transparent),radial-gradient(18px 18px at 82% 24%,#fed7aa 18%,rgba(234,88,12,.45) 55%,transparent);animation:wotBoom 3.2s ease-in-out infinite}`,
  },
  idle: { bgClass: "bg-[#1a2216]",
    textClass: "text-[#fb923c] font-mono uppercase",
    ballClass: "bg-[#4d7c0f]/40 border-2 border-[#f97316]",
    phase2: "К БОЮ ГОТОВ!",
    cta: "Пробей броню всех 10 кеглей!",
    emoji: "🪖" },
  standby: { color: "#fb923c", rgb: "251,146,60", second: "#84cc16", gradient: "from-lime-300 via-amber-400 to-orange-500" },
  postGame: {
    bg: "bg-[#1a2216]",
    trophy: "🪖",
    title: "БОЙ ОКОНЧЕН! ПОБЕДА!",
    subtitle: "ВСЕ ЦЕЛИ УНИЧТОЖЕНЫ!",
    winnerBadge: "🎖️ АС ТАНКОВЫХ БОЁВ",
    titleClass: "text-[#fb923c]",
  },
  banners: {
    border: "#f97316", glow: "rgba(249,115,22,0.85)", badge: "🪖 ЕСТЬ ПРОБИТИЕ!", anim: "spark",
    emojis: { STRIKE: ["🪖","💥","🎯","🔥"], _any: ["🪖","💥"] },
    phrases: { good: ["ЕСТЬ ПРОБИТИЕ! {NAME} УНИЧТОЖИЛ ВСЕ ЦЕЛИ!","БОЕКОМПЛЕКТ ВЗОРВАН! ВЫСТРЕЛ {NAME}!"], bad: ["РИКОШЕТ! ПЕРЕЗАРЯДКА И ПОВТОРНЫЙ ЗАЛП, {NAME}!"] },
  },
  mascots: [
    { emoji: "🪖", anim: "salute", quotes: ["Орудие заряжено! Ждём выстрел!"] },
    { emoji: "🎯", anim: "pulse", quotes: ["Сведение полное — огонь!"] },
  ],
  ballIndicator: { style: "wot-shells" },
  audio: {
    leadWave: "sawtooth", subWave: "triangle", fx: "tank_cannon",
    reverbMix: 0.3, rhythmStyle: "action", scale: [220,262,294,330,392,440,523,659],
  },
};
export default wot_theme;
