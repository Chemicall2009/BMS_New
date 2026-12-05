/**
 * ═══ ЭТАЛОННЫЙ ШАБЛОН ТЕМЫ BoWSys v5.33+ ═══
 * Скопируйте в src/themes/<id>.ts (без префикса "_") — тема подхватится автоматически.
 *
 * ПРАВИЛА GPU (Amlogic Mali-G31, 2 ГБ):
 *  • z-index: 1 — эффекты СТРОГО под таблицей счёта
 *  • background-size: 256px 256px — POT-тайл, 256 КБ VRAM, кэш GPU
 *  • Только transform: translate3d() + opacity — никаких background-position/blur/box-shadow
 *  • Ур.1: off · Ур.2: рамка · Ур.3: статика · Ур.4: ::before движение · Ур.5/6: ::after + баннер
 *  • accentGlow: "shadow-none" — обязательно для 50 FPS
 *  • audio.scale: Array.of(...) — безопасно при копировании через терминал
 */
import type { ThemePlugin } from "./types";

const reference_ultra_theme: ThemePlugin = {
  id: "reference-ultra", name: "Эталон · Арена Чемпионов ULTRA+", category: "sport", emoji: "🏆",
  previewBg: "linear-gradient(135deg,#090d16 0%,#1d4ed8 52%,#f59e0b 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#070b14] via-[#101c36] to-[#09111e]",
    headerBg: "bg-[#0b1224]/95 text-slate-50 border-b-2 border-amber-400/70",
    accent: "bg-gradient-to-r from-blue-600 to-amber-400",
    accentText: "text-amber-300",
    accentGlow: "shadow-none",
    cardBg: "bg-[#0f172a]/90",
    cardBorder: "border-blue-500/45 border-2",
    textPrimary: "text-slate-50",
    textSecondary: "text-blue-200/80",
    tableHeaderBg: "bg-blue-900/35",
    tableRowHover: "hover:bg-blue-500/15",
    tableRowActive: "bg-blue-600/25 border-l-4 border-amber-400",
    timerBg: "bg-amber-500",
    timerBorder: "border-amber-200",
    timerText: "text-slate-950",
    tickerBg: "bg-[#111c38]",
    tickerText: "text-amber-200",
    glowColor: "rgba(245,158,11,0.25)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--reference-ultra",
    customCss: `.tv-theme-fx--reference-ultra{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--reference-ultra{display:none!important}
[data-quality="2"] .tv-theme-fx--reference-ultra{border:3px solid #fbbf248c}
[data-quality="3"] .tv-theme-fx--reference-ultra{border:3px solid #2563eba6;background-image:radial-gradient(3.5px 3.5px at 18% 24%,#fbbf24 65%,transparent 75%),radial-gradient(3.5px 3.5px at 54% 68%,#2563eb 65%,transparent 75%),radial-gradient(3px 3px at 84% 32%,#38bdf8 65%,transparent 75%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--reference-ultra,[data-quality="5"] .tv-theme-fx--reference-ultra,[data-quality="6"] .tv-theme-fx--reference-ultra{border:3px solid #fbbf24d9;background-image:radial-gradient(4px 4px at 14% 20%,#fff 30%,#fbbf24 70%,transparent 78%),radial-gradient(4px 4px at 46% 68%,#fff 30%,#2563eb 70%,transparent 78%),radial-gradient(3.5px 3.5px at 78% 28%,#38bdf8 35%,#fbbf24 72%,transparent 80%),radial-gradient(3.5px 3.5px at 88% 78%,#bae6fd 35%,#2563eb 72%,transparent 80%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--reference-ultra::before,[data-quality="5"] .tv-theme-fx--reference-ultra::before,[data-quality="6"] .tv-theme-fx--reference-ultra::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(4px 4px at 10% 18%,#fff 25%,#fbbf24 65%,transparent 78%),radial-gradient(5px 5px at 28% 58%,#e0f2fe 30%,#2563eb 68%,transparent 78%),radial-gradient(4px 4px at 46% 28%,#fff 25%,#38bdf8 65%,transparent 78%),radial-gradient(5px 5px at 64% 74%,#fef08a 30%,#fbbf24 68%,transparent 78%),radial-gradient(4px 4px at 80% 22%,#fff 25%,#2563eb 65%,transparent 78%),radial-gradient(4.5px 4.5px at 92% 62%,#fff 30%,#38bdf8 68%,transparent 78%);background-size:256px 256px;opacity:.65;animation:referenceultraRise 3.4s linear infinite}
[data-quality="5"] .tv-theme-fx--reference-ultra,[data-quality="6"] .tv-theme-fx--reference-ultra{border:4px solid #fbbf24}
[data-quality="5"] .tv-theme-fx--reference-ultra::after,[data-quality="6"] .tv-theme-fx--reference-ultra::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(6px 6px at 16% 24%,#fff 25%,#fbbf24 62%,transparent 74%),radial-gradient(5px 5px at 34% 68%,#cffafe 30%,#2563eb 65%,transparent 76%),radial-gradient(6px 6px at 52% 18%,#fff 25%,#38bdf8 62%,transparent 74%),radial-gradient(5px 5px at 70% 62%,#fef08a 30%,#fbbf24 65%,transparent 76%),radial-gradient(6px 6px at 86% 30%,#fff 25%,#2563eb 62%,transparent 74%),radial-gradient(5px 5px at 94% 78%,#fff 30%,#38bdf8 65%,transparent 76%);background-size:256px 256px;opacity:.55;animation:referenceultraCross 5.5s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-reference-ultra::after,[data-quality="5"].tv-theme-reference-ultra::after,[data-quality="6"].tv-theme-reference-ultra::after{content:"🏆 АРЕНА ЧЕМПИОНОВ · РЕКОРД! 🔥";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#2563eb,#fbbf24,#38bdf8);border:2px solid #fff;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:referenceultraBanner 18s ease-in-out infinite}
@keyframes referenceultraRise{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes referenceultraCross{0%{transform:translate3d(-22px,-18px,0)}100%{transform:translate3d(22px,18px,0)}}
@keyframes referenceultraBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%{transform:translate3d(0,0,0);opacity:1}91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },
  idle: { bgClass: "bg-gradient-to-br from-[#070b14] via-[#101c36] to-[#09111e]", textClass: "text-amber-300", ballClass: "bg-white/10 border-2 border-current", emoji: "🏆", phase2: "АРЕНА ЧЕМПИОНОВ ЖДЁТ ТЕБЯ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#fbbf24", rgb: "251,191,36", second: "#38bdf8", gradient: "from-blue-400 via-amber-300 to-yellow-500" },
  postGame: { bg: "bg-gradient-to-br from-[#070b14] via-[#101c36] to-[#09111e]", trophy: "🏆", title: "ЧЕМПИОН АРЕНЫ!", subtitle: "БЛЕСТЯЩАЯ ПОБЕДА И НОВЫЙ РЕКОРД!", winnerBadge: "👑 ПОБЕДИТЕЛЬ ТУРНИРА", titleClass: "text-amber-300" },
  banners: {
    border: "#fbbf24", glow: "rgba(251,191,36,0.75)", badge: "🏆 Арена Чемпионов · ULTRA+", anim: "spark",
    emojis: { STRIKE: ["🏆","🔥","⚡","👑"], _any: ["🏆","✨"] },
    phrases: { good: ["ЧЕМПИОНСКИЙ СТРАЙК ОТ {NAME}!","НЕОТРАЗИМЫЙ УДАР, {NAME}!","ЗАЛ АПЛОДИРУЕТ {NAME}!"], bad: ["СОБЕРИСЬ, ЧЕМПИОН {NAME}!","СЛЕДУЮЩИЙ БРОСОК БУДЕТ ПОБЕДНЫМ, {NAME}!"] },
  },
  mascots: [
    { emoji: "🏆", anim: "pulse", quotes: ["ЧЕМПИОНСКИЙ СТРАЙК, {NAME}!","ВОТ ЭТО ТЕХНИКА, {NAME}!"] },
  ],
  ballIndicator: { style: "proleague-broadcast" },
  audio: {
    leadWave: "triangle", subWave: "sine", fx: "stadium_horn",
    reverbMix: 0.24, rhythmStyle: "action", scale: Array.of(261.63,329.63,392.0,493.88,523.25,659.25,783.99,987.77),
  },
};
export default reference_ultra_theme;
