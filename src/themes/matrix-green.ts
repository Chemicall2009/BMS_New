import type { ThemePlugin } from "./types";

const matrix_green_theme: ThemePlugin = {
  id: "matrix-green", name: "Матрица", category: "movies", emoji: "💊",
  previewBg: "linear-gradient(135deg,#010a04 0%,#052e16 55%,#10b981 100%)",
  board: {
    bg: "bg-gradient-to-b from-[#010804] via-[#03170b] to-[#010a04]",
    headerBg: "bg-[#021208]/95 text-emerald-50 border-b-2 border-emerald-500/55",
    accent: "bg-gradient-to-r from-emerald-600 to-green-400",
    accentText: "text-emerald-300",
    accentGlow: "shadow-none",
    cardBg: "bg-[#03170b]/90",
    cardBorder: "border-emerald-500/45 border-2",
    textPrimary: "text-emerald-50",
    textSecondary: "text-emerald-400/80",
    tableHeaderBg: "bg-[#042411]",
    tableRowHover: "hover:bg-emerald-500/10",
    tableRowActive: "bg-emerald-950/90 border-l-4 border-emerald-400",
    timerBg: "bg-emerald-600",
    timerBorder: "border-emerald-300",
    timerText: "text-white",
    tickerBg: "bg-[#042411]",
    tickerText: "text-emerald-200",
    glowColor: "rgba(16,185,129,0.24)",
    fontFamily: "font-mono",
    fxClass: "tv-theme-fx--matrix-green",
    customCss: `.tv-theme-fx--matrix-green{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--matrix-green{display:none!important}
[data-quality="2"] .tv-theme-fx--matrix-green{border:3px solid rgba(16,185,129,.5)}
[data-quality="3"] .tv-theme-fx--matrix-green{border:3px solid rgba(52,211,153,.65);background-image:radial-gradient(2px 10px at 16% 24%,#34d399 65%,transparent 78%),radial-gradient(2px 12px at 52% 68%,#10b981 65%,transparent 78%),radial-gradient(2px 10px at 84% 32%,#6ee7b7 65%,transparent 78%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--matrix-green,[data-quality="5"] .tv-theme-fx--matrix-green,[data-quality="6"] .tv-theme-fx--matrix-green{border:3px solid rgba(52,211,153,.85);background-image:radial-gradient(2.5px 14px at 12% 20%,#ecfdf5 30%,#34d399 72%,transparent 80%),radial-gradient(2.5px 16px at 44% 68%,#a7f3d0 30%,#10b981 72%,transparent 80%),radial-gradient(2.5px 14px at 78% 28%,#ecfdf5 30%,#34d399 72%,transparent 80%),radial-gradient(2px 12px at 88% 78%,#6ee7b7 35%,#059669 75%,transparent 82%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--matrix-green::before,[data-quality="5"] .tv-theme-fx--matrix-green::before,[data-quality="6"] .tv-theme-fx--matrix-green::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(2.5px 24px at 8% 16%,#fff 22%,#34d399 65%,transparent 78%),radial-gradient(3px 26px at 22% 54%,#d1fae5 25%,#10b981 68%,transparent 80%),radial-gradient(2.5px 22px at 38% 28%,#fff 22%,#34d399 65%,transparent 78%),radial-gradient(3px 28px at 54% 72%,#a7f3d0 25%,#059669 68%,transparent 80%),radial-gradient(2.5px 24px at 70% 20%,#fff 22%,#34d399 65%,transparent 78%),radial-gradient(3px 26px at 84% 60%,#d1fae5 25%,#10b981 68%,transparent 80%),radial-gradient(2px 20px at 94% 38%,#fff 25%,#6ee7b7 68%,transparent 80%);background-size:256px 256px;opacity:.68;animation:mxRain 2.8s linear infinite}
[data-quality="5"] .tv-theme-fx--matrix-green,[data-quality="6"] .tv-theme-fx--matrix-green{border:4px solid #34d399}
[data-quality="5"] .tv-theme-fx--matrix-green::after,[data-quality="6"] .tv-theme-fx--matrix-green::after{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 20px at 15% 30%,#fff 25%,#6ee7b7 65%,transparent 78%),radial-gradient(3.5px 24px at 33% 70%,#fff 25%,#34d399 65%,transparent 78%),radial-gradient(3px 22px at 50% 18%,#fff 25%,#10b981 65%,transparent 78%),radial-gradient(3.5px 24px at 68% 64%,#fff 25%,#6ee7b7 65%,transparent 78%),radial-gradient(3px 20px at 86% 34%,#fff 25%,#34d399 65%,transparent 78%);background-size:256px 256px;opacity:.55;animation:mxFast 2.1s linear infinite}
[data-quality="4"].tv-theme-matrix-green::after,[data-quality="5"].tv-theme-matrix-green::after,[data-quality="6"].tv-theme-matrix-green::after{content:"💊 СИСТЕМА ВЗЛОМАНА · СТРАЙК! 🟢";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#022c22,#059669,#10b981);border:2px solid #6ee7b7;color:#ecfdf5;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:mxBanner 18s ease-in-out infinite}
@keyframes mxRain{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes mxFast{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes mxBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%{transform:translate3d(0,0,0);opacity:1}91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },
  idle: { bgClass: "bg-gradient-to-b from-[#010804] via-[#03170b] to-[#010a04]", textClass: "text-emerald-300 font-mono", ballClass: "bg-emerald-500/20 border-2 border-emerald-400/60", emoji: "💊", phase2: "СЛЕДУЙ ЗА БЕЛЫМ ШАРОМ…", cta: "Ты Избранный — выбей страйк!" },
  standby: { color: "#34d399", rgb: "52,211,153", second: "#10b981", gradient: "from-emerald-300 via-green-400 to-emerald-600" },
  postGame: { bg: "bg-gradient-to-b from-[#010804] via-[#03170b] to-[#010a04]", trophy: "💊", title: "СИМУЛЯЦИЯ ПРОЙДЕНА!", subtitle: "КОД ПОБЕДЫ РАСШИФРОВАН!", winnerBadge: "🕶️ ИЗБРАННЫЙ", titleClass: "text-emerald-300 font-mono" },
  banners: {
    border: "#34d399", glow: "rgba(16,185,129,0.75)", anim: "spark", badge: "💊 Матрица",
    emojis: { STRIKE: ["💊","🕶️","🟢","⚡"], _any: ["💊","🟢"] },
    phrases: { good: ["СИСТЕМА ВЗЛОМАНА, {NAME}!","ТЫ ИЗБРАННЫЙ, {NAME}!","ИДЕАЛЬНЫЙ КОД СТРАЙКА, {NAME}!"], bad: ["ЛОЖКИ НЕТ, {NAME} — ПОВТОРИ!","ПЕРЕЗАГРУЗКА МАТРИЦЫ ДЛЯ {NAME}!"] },
  },
  mascots: [{ emoji: "💊", anim: "pulse", quotes: ["СИСТЕМА ВЗЛОМАНА, {NAME}!","ТЫ ИЗБРАННЫЙ, {NAME}!"] }],
  ballIndicator: { style: "matrix-code" },
  audio: {
    leadWave: "sawtooth", subWave: "sine", fx: "matrix_blip",
    reverbMix: 0.25, rhythmStyle: "synth", scale: Array.of(220,261.63,293.66,329.63,392.0,440.0,523.25,659.25),
  },
};
export default matrix_green_theme;
