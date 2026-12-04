import type { ThemePlugin } from "./types";

const mortal_kombat_theme: ThemePlugin = {
  id: "mortal-kombat", name: "Мортал Комбат ULTRA+", category: "games", emoji: "🐉",
  previewBg: "linear-gradient(135deg,#090505 0%,#7f1d1d 55%,#f59e0b 100%)",
  board: {
    bg: "bg-gradient-to-b from-[#090505] via-[#220707] to-[#090505]",
    headerBg: "bg-[#140404]/95 text-[#fef2f2] border-b-2 border-[#f59e0b]/70",
    accent: "bg-gradient-to-r from-[#dc2626] to-[#f59e0b]",
    accentText: "text-[#f59e0b]",
    accentGlow: "shadow-[0_0_42px_rgba(220,38,38,0.75)]",
    cardBg: "bg-[#170606]/85",
    cardBorder: "border-[#dc2626]/55 border-2",
    textPrimary: "text-[#fef2f2]",
    textSecondary: "text-[#fca5a5]",
    tableHeaderBg: "bg-gradient-to-r from-[#dc2626]/30 via-[#f59e0b]/20 to-[#dc2626]/30",
    tableRowHover: "hover:bg-[#dc2626]/15",
    tableRowActive: "tv-mk-active-row bg-[#dc2626]/30",
    timerBg: "bg-[#b91c1c]",
    timerBorder: "border-[#f59e0b]",
    timerText: "text-[#fef08a]",
    tickerBg: "bg-[#090505]",
    tickerText: "text-[#f59e0b]",
    glowColor: "rgba(220,38,38,0.35)",
    fontFamily: "font-serif uppercase",
    fxClass: "tv-theme-fx--mortal-kombat",
    customCss: `@keyframes mkBlood{0%{background-position:6% -12%,22% -25%,41% -8%,63% -20%,79% -14%,93% -28%,0 0;opacity:.9}65%{background-position:6% 52%,22% 68%,41% 45%,63% 74%,79% 58%,93% 64%,0 0;opacity:.95}100%{background-position:6% 112%,22% 118%,41% 108%,63% 120%,79% 114%,93% 122%,0 0;opacity:.2}}
@keyframes mkEmbers{0%{background-position:14% 108%,52% 96%,84% 105%;opacity:.75}50%{background-position:20% 42%,46% 36%,78% 48%;opacity:1}100%{background-position:14% -18%,52% -22%,84% -15%;opacity:.75}}
@keyframes mkFlash{0%,88%,100%{opacity:.45}92%{opacity:1}95%{opacity:.6}}
@keyframes mkRow{0%,100%{box-shadow:inset 0 0 22px rgba(220,38,38,.45)}50%{box-shadow:inset 0 0 38px rgba(245,158,11,.5)}}
.tv-theme-fx--mortal-kombat{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--mortal-kombat{display:none!important}
[data-quality="2"] .tv-theme-fx--mortal-kombat{background-image:linear-gradient(180deg,rgba(185,28,28,.42) 0px,rgba(127,29,29,.18) 16px,transparent 36px),radial-gradient(ellipse at 50% 100%,rgba(220,38,38,.28) 0%,transparent 55%)}
[data-quality="3"] .tv-theme-fx--mortal-kombat,[data-quality="4"] .tv-theme-fx--mortal-kombat,[data-quality="5"] .tv-theme-fx--mortal-kombat, [data-quality="6"] .tv-theme-fx--mortal-kombat {background-image:radial-gradient(ellipse 3.5px 9px at 6% 12%,#dc2626 60%,#7f1d1d 90%,transparent),radial-gradient(ellipse 4px 11px at 22% 18%,#ef4444 60%,#991b1b 90%,transparent),radial-gradient(ellipse 3px 8px at 41% 10%,#dc2626 60%,#7f1d1d 90%,transparent),radial-gradient(ellipse 4.5px 12px at 63% 16%,#ef4444 60%,#991b1b 90%,transparent),radial-gradient(ellipse 3.5px 9px at 79% 11%,#dc2626 60%,#7f1d1d 90%,transparent),radial-gradient(ellipse 4px 10px at 93% 15%,#ef4444 60%,#991b1b 90%,transparent),linear-gradient(180deg,rgba(185,28,28,.45) 0px,rgba(127,29,29,.2) 14px,transparent 32px);background-size:280px 360px,340px 420px,260px 340px,380px 440px,310px 380px,330px 400px,100% 100%;animation:mkBlood 9s ease-in infinite}
[data-quality="3"] .tv-mk-active-row,[data-quality="4"] .tv-mk-active-row,[data-quality="5"] .tv-mk-active-row, [data-quality="6"] .tv-mk-active-row {animation:mkRow 2.6s ease-in-out infinite}
[data-quality="4"] .tv-theme-fx--mortal-kombat::before,[data-quality="5"] .tv-theme-fx--mortal-kombat::before, [data-quality="6"] .tv-theme-fx--mortal-kombat::before {content:"";position:absolute;inset:0;background-image:radial-gradient(4px 4px at 18% 55%,#fde047 45%,rgba(245,158,11,.4) 78%,transparent),radial-gradient(5px 5px at 56% 32%,#fb7185 45%,rgba(220,38,38,.4) 78%,transparent),radial-gradient(4px 4px at 84% 68%,#f97316 50%,rgba(234,88,12,.35) 80%,transparent);background-size:360px 360px,420px 420px,380px 380px;animation:mkEmbers 13s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--mortal-kombat::after, [data-quality="6"] .tv-theme-fx--mortal-kombat::after {content:"";position:absolute;inset:0;background-image:radial-gradient(12px 12px at 24% 44%,#fef08a 22%,rgba(245,158,11,.45) 55%,transparent),radial-gradient(14px 14px at 76% 62%,#fecdd3 22%,rgba(220,38,38,.5) 55%,transparent),radial-gradient(11px 11px at 50% 24%,#e0f2fe 25%,rgba(56,189,248,.45) 55%,transparent);background-size:540px 540px,600px 600px,500px 500px;animation:mkFlash 4.5s ease-in-out infinite}`,
  },
  idle: { bgClass: "bg-[#090505]",
    textClass: "text-[#f59e0b] font-serif uppercase",
    ballClass: "bg-[#991b1b]/50 border-2 border-[#f59e0b]",
    phase2: "TEST YOUR MIGHT!",
    cta: "Выйди на арену!",
    emoji: "🐉" },
  standby: { color: "#f59e0b", rgb: "245,158,11", second: "#dc2626", gradient: "from-amber-300 via-orange-500 to-red-700" },
  postGame: {
    bg: "bg-[#090505]",
    trophy: "🐉",
    title: "FLAWLESS VICTORY! FATALITY!",
    subtitle: "ЧЕМПИОН СМЕРТЕЛЬНОЙ БИТВЫ!",
    winnerBadge: "🐉 GRAND CHAMPION",
    titleClass: "text-[#f59e0b]",
  },
  banners: {
    border: "#f59e0b", glow: "rgba(220,38,38,0.9)", badge: "🐉 FATALITY STRIKE", anim: "spark",
    emojis: { STRIKE: ["🐉","🔥","⚡","💀"], _any: ["🐉","🔥"] },
    phrases: { good: ["FATALITY! {NAME} УНИЧТОЖИЛ ВСЕ КЕГЛИ!","TOASTY! ПОБЕДА {NAME}!"], bad: ["FINISH THEM! СЛЕДУЮЩИЙ УДАР РЕШИТ, {NAME}!"] },
  },
  mascots: [
    { emoji: "🐉", anim: "pulse", quotes: ["GET OVER HERE! Кегли ждут фаталити!"] },
    { emoji: "🔥", anim: "dance", quotes: ["Пламя Скорпиона заряжает шар!"] },
  ],
  ballIndicator: { style: "mk-dragon" },
  audio: {
    leadWave: "sawtooth", subWave: "sawtooth", fx: "mk_gong",
    reverbMix: 0.34, rhythmStyle: "action", scale: [220,247,262,330,349,440,494,659],
  },
};
export default mortal_kombat_theme;
