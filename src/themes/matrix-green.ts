import type { ThemePlugin } from "./types";

const matrix_green_theme: ThemePlugin = {
  id: "matrix-green", name: "Матрица · Код Нео ULTRA+", category: "movies", emoji: "💊",
  previewBg: "linear-gradient(180deg,#020a04 0%,#064e3b 55%,#10b981 100%)",
  board: {
    bg: "bg-[#020a04]", headerBg: "bg-black/92 text-emerald-100 border-b-2 border-emerald-500/65",
    accent: "bg-emerald-500", accentText: "text-emerald-300",
    accentGlow: "shadow-[0_0_28px_rgba(16,185,129,0.55)]",
    cardBg: "bg-[#04160a]/88", cardBorder: "border-emerald-500/45 border-2",
    textPrimary: "text-emerald-100", textSecondary: "text-emerald-300/75",
    tableHeaderBg: "bg-emerald-500/15", tableRowHover: "hover:bg-emerald-400/10",
    tableRowActive: "tv-mx-active-row bg-emerald-500/22 border-l-4 border-emerald-400",
    timerBg: "bg-emerald-600", timerBorder: "border-emerald-300", timerText: "text-white",
    tickerBg: "bg-[#031a0b]", tickerText: "text-emerald-200",
    glowColor: "rgba(16,185,129,0.25)", fontFamily: "font-mono",
    fxClass: "tv-theme-fx--matrix-green",
    customCss: `
/* ═══ МАТРИЦА · 6 УРОВНЕЙ GPU (translate3d + opacity, 0 repaint) ═══ */
@keyframes mxSlow{0%{transform:translate3d(0,-35%,0)}100%{transform:translate3d(0,0%,0)}}
@keyframes mxFast{0%{transform:translate3d(0,-40%,0)}100%{transform:translate3d(0,0%,0)}}
@keyframes mxPulse{0%,100%{opacity:.45}50%{opacity:.95}}
.tv-theme-fx--matrix-green{position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--matrix-green{display:none!important}
[data-quality="2"] .tv-theme-fx--matrix-green{background-image:radial-gradient(ellipse at 50% 0%,rgba(16,185,129,.16) 0%,transparent 62%),repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(16,185,129,.07) 3px,rgba(16,185,129,.07) 4px)}
[data-quality="3"] .tv-theme-fx--matrix-green::before,[data-quality="4"] .tv-theme-fx--matrix-green::before,[data-quality="5"] .tv-theme-fx--matrix-green::before,[data-quality="6"] .tv-theme-fx--matrix-green::before{content:"";position:absolute;left:0;right:0;top:0;height:165%;will-change:transform;backface-visibility:hidden;background-image:repeating-linear-gradient(180deg,transparent 0px,rgba(16,185,129,.08) 18px,rgba(52,211,153,.55) 42px,#ecfdf5 46px,transparent 50px,transparent 155px),repeating-linear-gradient(180deg,transparent 0px,rgba(5,150,105,.08) 24px,rgba(16,185,129,.48) 54px,#a7f3d0 58px,transparent 62px,transparent 195px),repeating-linear-gradient(180deg,transparent 0px,rgba(16,185,129,.06) 14px,rgba(110,231,183,.45) 36px,#fff 39px,transparent 43px,transparent 175px),repeating-linear-gradient(180deg,transparent 0px,rgba(5,150,105,.07) 28px,rgba(52,211,153,.42) 60px,#d1fae5 64px,transparent 68px,transparent 220px);background-size:3px 260px,2px 320px,3px 290px,2px 350px;background-position:9% 0,34% 0,66% 0,91% 0;background-repeat:repeat-y;animation:mxSlow 5.5s linear infinite}
[data-quality="3"] .tv-mx-active-row,[data-quality="4"] .tv-mx-active-row,[data-quality="5"] .tv-mx-active-row,[data-quality="6"] .tv-mx-active-row{position:relative}
[data-quality="3"] .tv-mx-active-row::after,[data-quality="4"] .tv-mx-active-row::after,[data-quality="5"] .tv-mx-active-row::after,[data-quality="6"] .tv-mx-active-row::after{content:"";position:absolute;inset:0;pointer-events:none;border:1px solid rgba(110,231,183,.65);background:linear-gradient(90deg,rgba(16,185,129,.18),rgba(52,211,153,.06),rgba(16,185,129,.18));will-change:opacity;animation:mxPulse 2.4s ease-in-out infinite}
[data-quality="4"] .tv-theme-fx--matrix-green::after,[data-quality="5"] .tv-theme-fx--matrix-green::after,[data-quality="6"] .tv-theme-fx--matrix-green::after{content:"";position:absolute;left:0;right:0;top:0;height:175%;will-change:transform;backface-visibility:hidden;background-image:repeating-linear-gradient(180deg,transparent 0px,rgba(52,211,153,.12) 12px,rgba(110,231,183,.68) 30px,#fff 33px,transparent 37px,transparent 140px),repeating-linear-gradient(180deg,transparent 0px,rgba(16,185,129,.10) 18px,rgba(52,211,153,.58) 40px,#ecfdf5 43px,transparent 47px,transparent 180px),repeating-linear-gradient(180deg,transparent 0px,rgba(16,185,129,.10) 15px,rgba(167,243,208,.62) 34px,#fff 37px,transparent 41px,transparent 165px);background-size:3px 210px,3px 250px,2px 230px;background-position:21% 0,52% 0,81% 0;background-repeat:repeat-y;animation:mxFast 3.6s linear infinite}
[data-quality="5"] .tv-theme-fx--matrix-green,[data-quality="6"] .tv-theme-fx--matrix-green{background-image:radial-gradient(ellipse at 50% 0%,rgba(16,185,129,.24) 0%,transparent 65%),radial-gradient(ellipse at 50% 100%,rgba(5,150,105,.22) 0%,transparent 60%),repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(16,185,129,.08) 3px,rgba(16,185,129,.08) 4px)}
[data-quality="6"] .tv-theme-fx--matrix-green::before{filter:drop-shadow(0 0 6px rgba(52,211,153,.85))}
[data-quality="6"] .tv-theme-fx--matrix-green::after{filter:drop-shadow(0 0 8px rgba(167,243,208,.95))}
`,
  },
  idle: { bgClass: "bg-[#020a04]", textClass: "text-emerald-400 font-mono", ballClass: "bg-emerald-950/70 border-2 border-emerald-400", emoji: "💊", phase2: "СЛЕДУЙ ЗА БЕЛЫМ ШАРОМ…", cta: "Взломай код страйка!" },
  standby: { color: "#10b981", rgb: "16,185,129", second: "#a7f3d0", gradient: "from-emerald-200 via-emerald-400 to-green-700" },
  postGame: { bg: "bg-[#020a04]", trophy: "💊", title: "МАТРИЦА ВЗЛОМАНА • THE ONE!", subtitle: "ИЗБРАННЫЙ ОСВОБОДИЛ ВСЕ КЕГЛИ!", winnerBadge: "🕶️ ИЗБРАННЫЙ", titleClass: "text-emerald-300" },
  banners: {
    border: "#10b981", glow: "rgba(16,185,129,0.85)", badge: "💊 THE ONE", anim: "spark",
    emojis: { STRIKE: ["💊","🕶️","🟩","⚡"], _any: ["💊","🟩"] },
    phrases: { good: ["ТЫ ИЗБРАННЫЙ, {NAME}! МАТРИЦА ВЗЛОМАНА!", "ЛОЖКИ НЕТ — ЕСТЬ СТРАЙК {NAME}!"], bad: ["ПЕРЕЗАГРУЗКА МАТРИЦЫ, {NAME}!"] },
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
