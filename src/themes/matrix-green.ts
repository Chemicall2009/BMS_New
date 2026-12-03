import type { ThemePlugin } from "./types";

const matrix_green_theme: ThemePlugin = {
  id: "matrix-green", name: "Матрица · Код Нео ULTRA+", category: "movies", emoji: "💊",
  previewBg: "linear-gradient(180deg,#020a04 0%,#064e3b 55%,#10b981 100%)",
  board: {
    bg: "bg-[#020a04]",
    headerBg: "bg-black/90 text-emerald-100 border-b-2 border-emerald-500/60",
    accent: "bg-emerald-500",
    accentText: "text-emerald-300",
    accentGlow: "shadow-[0_0_38px_rgba(16,185,129,0.65)]",
    cardBg: "bg-[#04170a]/85",
    cardBorder: "border-emerald-500/45 border-2",
    textPrimary: "text-emerald-100",
    textSecondary: "text-emerald-300/75",
    tableHeaderBg: "bg-emerald-500/15",
    tableRowHover: "hover:bg-emerald-400/10",
    tableRowActive: "tv-mx-active-row bg-emerald-500/25",
    timerBg: "bg-emerald-600",
    timerBorder: "border-emerald-300",
    timerText: "text-white",
    tickerBg: "bg-[#031c0c]",
    tickerText: "text-emerald-200",
    glowColor: "rgba(16,185,129,0.25)",
    fontFamily: "font-mono",
    fxClass: "tv-theme-fx--matrix-green",
    customCss: `@keyframes mxRain{0%{background-position:0px -120px,40px -240px,90px -180px}100%{background-position:0px 360px,40px 420px,90px 390px}}
@keyframes mxNeo{0%,100%{box-shadow:inset 0 0 20px rgba(16,185,129,.38)}50%{box-shadow:inset 0 0 36px rgba(110,231,183,.5)}}
.tv-theme-fx--matrix-green{position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--matrix-green{display:none!important}
[data-quality="2"] .tv-theme-fx--matrix-green{background-image:repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(16,185,129,.1) 3px,rgba(16,185,129,.1) 4px)}
[data-quality="3"] .tv-theme-fx--matrix-green,[data-quality="4"] .tv-theme-fx--matrix-green,[data-quality="5"] .tv-theme-fx--matrix-green{background-image:repeating-linear-gradient(180deg,transparent 0px,rgba(16,185,129,.45) 18px,#a7f3d0 22px,transparent 26px,transparent 110px),repeating-linear-gradient(180deg,transparent 0px,rgba(52,211,153,.35) 14px,#6ee7b7 17px,transparent 21px,transparent 140px),repeating-linear-gradient(180deg,transparent 0px,rgba(5,150,105,.4) 22px,#d1fae5 25px,transparent 29px,transparent 170px);background-size:3px 240px,2px 300px,3px 280px;background-position:12% 0,48% 0,84% 0;animation:mxRain 6s linear infinite}
[data-quality="3"] .tv-mx-active-row,[data-quality="4"] .tv-mx-active-row,[data-quality="5"] .tv-mx-active-row{animation:mxNeo 2.5s ease-in-out infinite}
[data-quality="4"] .tv-theme-fx--matrix-green::before,[data-quality="5"] .tv-theme-fx--matrix-green::before{content:"";position:absolute;inset:0;background-image:radial-gradient(2.5px 8px at 26% 30%,#a7f3d0 60%,rgba(16,185,129,.3) 90%,transparent),radial-gradient(2.5px 8px at 66% 65%,#6ee7b7 60%,rgba(16,185,129,.3) 90%,transparent);background-size:160px 220px,200px 260px;animation:mxRain 4.5s linear infinite}
[data-quality="5"] .tv-theme-fx--matrix-green::after{content:"";position:absolute;inset:0;background-image:radial-gradient(10px 10px at 20% 35%,#ecfdf5 25%,rgba(16,185,129,.45) 60%,transparent),radial-gradient(10px 10px at 80% 65%,#ecfdf5 25%,rgba(52,211,153,.45) 60%,transparent);animation:mxNeo 3s ease-in-out infinite}`,
  },
  idle: { bgClass: "bg-black",
    textClass: "text-emerald-400 font-mono",
    ballClass: "bg-emerald-950/60 border-2 border-emerald-400",
    phase2: "СЛЕДУЙ ЗА БЕЛЫМ ШАРОМ…",
    cta: "Взломай код страйка!",
    emoji: "💊" },
  standby: { color: "#10b981", rgb: "16,185,129", second: "#a7f3d0", gradient: "from-emerald-200 via-emerald-400 to-green-700" },
  postGame: {
    bg: "bg-black",
    trophy: "💊",
    title: "МАТРИЦА ВЗЛОМАНА • THE ONE!",
    subtitle: "ИЗБРАННЫЙ ОСВОБОДИЛ ВСЕ КЕГЛИ!",
    winnerBadge: "🕶️ ИЗБРАННЫЙ",
    titleClass: "text-emerald-300",
  },
  banners: {
    border: "#10b981", glow: "rgba(16,185,129,0.85)", badge: "💊 THE ONE", anim: "spark",
    emojis: { STRIKE: ["💊","🕶️","🟩","⚡"], _any: ["💊","🟩"] },
    phrases: { good: ["ТЫ ИЗБРАННЫЙ, {NAME}! МАТРИЦА ВЗЛОМАНА!","ЛОЖКИ НЕТ — ЕСТЬ СТРАЙК {NAME}!"], bad: ["ПЕРЕЗАГРУЗКА МАТРИЦЫ, {NAME}!"] },
  },
  mascots: [
    { emoji: "💊", anim: "float", quotes: ["Проснись… кегли ждут!"] },
    { emoji: "🕶️", anim: "patrol", quotes: ["Ты Избранный для этого страйка!"] },
  ],
  ballIndicator: { style: "matrix-code" },
  audio: {
    leadWave: "triangle", subWave: "sine", fx: "matrix_blip",
    reverbMix: 0.34, rhythmStyle: "synth", scale: [220,262,330,392,440,523,659,784],
  },
};
export default matrix_green_theme;
