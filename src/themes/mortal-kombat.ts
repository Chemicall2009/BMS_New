import type { ThemePlugin } from "./types";

const mortal_kombat_theme: ThemePlugin = {
  id: "mortal-kombat", name: "Мортал Комбат ULTRA+", category: "games", emoji: "🐉",
  previewBg: "linear-gradient(135deg,#090505 0%,#7f1d1d 55%,#f59e0b 100%)",
  board: {
    bg: "bg-gradient-to-b from-[#090505] via-[#220707] to-[#090505]",
    headerBg: "bg-[#140404]/95 text-[#fef2f2] border-b-2 border-[#f59e0b]/70",
    accent: "bg-gradient-to-r from-[#dc2626] to-[#f59e0b]",
    accentText: "text-[#f59e0b]",
    accentGlow: "shadow-[0_0_42px_rgba(220,38,38,0.75),0_0_70px_rgba(245,158,11,0.35)]",
    cardBg: "bg-[#170606]/85 backdrop-blur-md",
    cardBorder: "border-[#dc2626]/55 border-2",
    textPrimary: "text-[#fef2f2]",
    textSecondary: "text-[#fca5a5]",
    tableHeaderBg: "bg-gradient-to-r from-[#dc2626]/30 via-[#f59e0b]/20 to-[#dc2626]/30",
    tableRowHover: "hover:bg-[#dc2626]/15",
    tableRowActive: "tv-mk-active-row bg-gradient-to-r from-[#dc2626]/40 via-[#f59e0b]/25 to-[#7f1d1d]/35",
    timerBg: "bg-[#b91c1c]",
    timerBorder: "border-[#f59e0b]",
    timerText: "text-[#fef08a]",
    tickerBg: "bg-[#090505]",
    tickerText: "text-[#f59e0b]",
    glowColor: "rgba(220,38,38,0.35)",
    fontFamily: "font-serif uppercase",
    fxClass: "tv-theme-fx--mortal-kombat",
    customCss: `@keyframes mkEmbers{0%{background-position:10% 108%,45% 96%,80% 105%;opacity:.7}50%{background-position:16% 42%,38% 36%,86% 48%;opacity:1}100%{background-position:10% -18%,45% -22%,80% -15%;opacity:.7}}
@keyframes mkFlash{0%,88%,100%{opacity:.45}92%{opacity:1}95%{opacity:.6}}
@keyframes mkRow{0%,100%{box-shadow:inset 0 0 22px rgba(220,38,38,.4)}50%{box-shadow:inset 0 0 38px rgba(245,158,11,.48)}}
.tv-theme-fx--mortal-kombat{position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--mortal-kombat{display:none!important}
[data-quality="2"] .tv-theme-fx--mortal-kombat{background-image:radial-gradient(ellipse at 50% 100%,rgba(220,38,38,.28) 0%,transparent 55%),repeating-linear-gradient(45deg,rgba(245,158,11,.06) 0px,rgba(245,158,11,.06) 1px,transparent 1px,transparent 34px)}
[data-quality="3"] .tv-theme-fx--mortal-kombat,[data-quality="4"] .tv-theme-fx--mortal-kombat,[data-quality="5"] .tv-theme-fx--mortal-kombat{background-image:radial-gradient(3px 3px at 14% 25%,#f59e0b 75%,transparent),radial-gradient(3.5px 3.5px at 48% 64%,#ef4444 75%,transparent),radial-gradient(3px 3px at 82% 38%,#fde047 75%,transparent),radial-gradient(ellipse at 50% 100%,rgba(220,38,38,.24) 0%,transparent 55%);background-size:240px 260px,300px 320px,260px 280px,100% 100%;animation:mkEmbers 12s ease-in-out infinite}
[data-quality="3"] .tv-mk-active-row,[data-quality="4"] .tv-mk-active-row,[data-quality="5"] .tv-mk-active-row{animation:mkRow 2.6s ease-in-out infinite}
[data-quality="4"] .tv-theme-fx--mortal-kombat::before,[data-quality="5"] .tv-theme-fx--mortal-kombat::before{content:"";position:absolute;inset:0;background-image:radial-gradient(5px 5px at 20% 55%,#fde047 45%,rgba(245,158,11,.35) 78%,transparent),radial-gradient(5px 5px at 62% 28%,#fb7185 45%,rgba(220,38,38,.35) 78%,transparent),radial-gradient(4px 4px at 86% 70%,#38bdf8 50%,rgba(56,189,248,.3) 80%,transparent);background-size:360px 360px,420px 420px,380px 380px;animation:mkEmbers 15s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--mortal-kombat::after{content:"";position:absolute;inset:0;background-image:radial-gradient(12px 12px at 24% 44%,#fef08a 22%,rgba(245,158,11,.45) 55%,transparent),radial-gradient(12px 12px at 76% 62%,#fecdd3 22%,rgba(220,38,38,.45) 55%,transparent),radial-gradient(10px 10px at 50% 22%,#e0f2fe 22%,rgba(56,189,248,.4) 55%,transparent);background-size:540px 540px,600px 600px,500px 500px;animation:mkFlash 5s ease-in-out infinite}`,
  },
  idle: { bgClass: "bg-[#090505]",
    textClass: "text-[#f59e0b] font-serif uppercase",
    ballClass: "bg-[#991b1b]/50 border-2 border-[#f59e0b]",
    phase2: "TEST YOUR MIGHT!",
    cta: "Выйди на арену Смертельной Битвы!",
    emoji: "🐉" },
  standby: { color: "#f59e0b", rgb: "245,158,11", second: "#dc2626", gradient: "from-amber-300 via-orange-500 to-red-700" },
  postGame: { bg: "bg-[#090505]", trophy: "🐉", title: "FLAWLESS VICTORY!", titleClass: "text-[#f59e0b] font-serif uppercase" },
  banners: {
    border: "#f59e0b", glow: "rgba(220,38,38,0.9)", badge: "🐉 FATALITY STRIKE", anim: "spark",
    emojis: { STRIKE: ["🐉","🔥","⚡","💀"], _any: ["🐉","🔥"] },
    phrases: { good: ["FATALITY! {NAME} УНИЧТОЖИЛ ВСЕ КЕГЛИ!","TOASTY! БЕЗУПРЕЧНАЯ ПОБЕДА {NAME}!"], bad: ["FINISH THEM! СЛЕДУЮЩИЙ УДАР РЕШИТ ИСХОД, {NAME}!"] },
  },
  mascots: [
    { emoji: "🐉", anim: "pulse", quotes: ["GET OVER HERE! Кегли ждут фаталити!","Испытай свою силу!"] },
    { emoji: "🔥", anim: "dance", quotes: ["Пламя Скорпиона заряжает твой шар!"] },
  ],
  ballIndicator: { style: "mk-dragon" },
  audio: {
    leadWave: "sawtooth", subWave: "sawtooth", fx: "mk_gong",
    reverbMix: 0.34, rhythmStyle: "action", scale: [220,247,262,330,349,440,494,659],
  },
};
export default mortal_kombat_theme;
