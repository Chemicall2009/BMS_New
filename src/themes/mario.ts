import type { ThemePlugin } from "./types";

const mario_theme: ThemePlugin = {
  id: "mario", name: "Супер Марио ULTRA+", category: "games", emoji: "🍄",
  previewBg: "linear-gradient(180deg,#2563eb 0%,#60a5fa 68%,#16a34a 68%,#b45309 100%)",
  board: {
    bg: "bg-gradient-to-b from-[#1d4ed8] via-[#3b82f6] to-[#60a5fa]",
    headerBg: "bg-[#b91c1c]/95 text-white border-b-4 border-[#facc15]",
    accent: "bg-[#facc15]",
    accentText: "text-[#facc15]",
    accentGlow: "shadow-[0_5px_0_#1e3a8a,0_0_32px_rgba(250,204,21,0.65)]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#1e3a8a] border-2",
    textPrimary: "text-[#0f172a]",
    textSecondary: "text-[#1d4ed8]",
    tableHeaderBg: "bg-[#facc15]/45",
    tableRowHover: "hover:bg-[#3b82f6]/10",
    tableRowActive: "bg-[#facc15]/35",
    timerBg: "bg-[#16a34a]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#9a3412]",
    tickerText: "text-[#fef08a]",
    glowColor: "rgba(250,204,21,0.28)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--mario",
    customCss: `@keyframes marioClouds{0%{background-position:0px 12%,220px 26%,480px 16%,0 100%}100%{background-position:640px 12%,860px 26%,1120px 16%,0 100%}}
@keyframes marioCoins{0%{background-position:14% 105%,48% 95%,82% 110%;opacity:.75}50%{background-position:18% 45%,44% 38%,86% 48%;opacity:1}100%{background-position:14% -15%,48% -20%,82% -12%;opacity:.75}}
@keyframes marioStars{0%,100%{transform:translateY(0) scale(.95);opacity:.8}50%{transform:translateY(-10px) scale(1.06);opacity:1}}
.tv-theme-fx--mario{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--mario{display:none!important}
[data-quality="2"] .tv-theme-fx--mario{background-image:linear-gradient(0deg,rgba(180,83,9,.22) 0px,rgba(180,83,9,.22) 22px,rgba(22,163,74,.35) 22px,rgba(22,163,74,.35) 30px,transparent 30px)}
[data-quality="3"] .tv-theme-fx--mario,[data-quality="4"] .tv-theme-fx--mario,[data-quality="5"] .tv-theme-fx--mario, [data-quality="6"] .tv-theme-fx--mario {background-image:radial-gradient(ellipse 110px 36px at 18% 14%,rgba(255,255,255,.55) 55%,transparent),radial-gradient(ellipse 140px 44px at 62% 22%,rgba(255,255,255,.45) 55%,transparent),radial-gradient(ellipse 95px 30px at 86% 15%,rgba(255,255,255,.5) 55%,transparent),linear-gradient(0deg,rgba(180,83,9,.26) 0px,rgba(180,83,9,.26) 22px,rgba(22,163,74,.4) 22px,rgba(22,163,74,.4) 30px,transparent 30px);background-size:640px 240px,640px 260px,640px 220px,100% 100%;animation:marioClouds 24s linear infinite}
[data-quality="4"] .tv-theme-fx--mario::before,[data-quality="5"] .tv-theme-fx--mario::before, [data-quality="6"] .tv-theme-fx--mario::before {content:"";position:absolute;inset:0;background-image:radial-gradient(6px 9px at 18% 60%,#fef08a 40%,#eab308 75%,transparent),radial-gradient(6px 9px at 54% 35%,#fef08a 40%,#eab308 75%,transparent),radial-gradient(6px 9px at 82% 72%,#fef08a 40%,#eab308 75%,transparent);background-size:360px 360px,420px 420px,340px 340px;animation:marioCoins 14s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--mario::after, [data-quality="6"] .tv-theme-fx--mario::after {content:"";position:absolute;inset:0;background-image:radial-gradient(12px 12px at 24% 34%,#fff 25%,#facc15 55%,rgba(250,204,21,.12) 80%,transparent),radial-gradient(12px 12px at 76% 62%,#fff 25%,#fde047 55%,rgba(250,204,21,.12) 80%,transparent);background-size:520px 520px,600px 600px;animation:marioStars 3.6s ease-in-out infinite}`,
  },
  idle: { bgClass: "bg-gradient-to-b from-[#2563eb] to-[#60a5fa]",
    textClass: "text-[#facc15] font-black uppercase",
    ballClass: "bg-[#dc2626] border-4 border-white",
    phase2: "IT'S-A ME, BOWLING!",
    cta: "Собери все золотые монетки!",
    emoji: "🍄" },
  standby: { color: "#facc15", rgb: "250,204,21", second: "#ef4444", gradient: "from-yellow-300 via-amber-400 to-red-500" },
  postGame: {
    bg: "bg-gradient-to-b from-[#1d4ed8] to-[#1e3a8a]",
    trophy: "⭐",
    title: "COURSE CLEAR! УРОВЕНЬ ПРОЙДЕН!",
    subtitle: "ВСЕ ЗОЛОТЫЕ ЗВЁЗДЫ СОБРАНЫ!",
    winnerBadge: "🍄 SUPER CHAMPION",
    titleClass: "text-[#facc15]",
  },
  banners: {
    border: "#facc15", glow: "rgba(250,204,21,0.85)", badge: "🍄 SUPER BOWLING", anim: "spark",
    emojis: { STRIKE: ["🍄","⭐","🪙","🔥"], _any: ["🪙","🍄","⭐"] },
    phrases: { good: ["1-UP! {NAME} ВЫБИВАЕТ СУПЕР-УДАР!","{NAME} СОБИРАЕТ ВСЕ ЗОЛОТЫЕ ЗВЁЗДЫ!"], bad: ["НЕ СДАВАЙСЯ, {NAME} — ПРЫГАЙ ЗА СЛЕДУЮЩИМ ШАРОМ!"] },
  },
  mascots: [
    { emoji: "🍄", anim: "jump-spin", quotes: ["Мамма миа! Пора прыгать за страйком!"] },
    { emoji: "⭐", anim: "dance", quotes: ["Супер-звезда активирована!"] },
  ],
  ballIndicator: { style: "mario-blocks" },
  audio: {
    leadWave: "square", subWave: "triangle", fx: "mario_coin",
    reverbMix: 0.14, rhythmStyle: "arcade", scale: [523,659,784,1047,1319,1568,2093,2637],
  },
};
export default mario_theme;
