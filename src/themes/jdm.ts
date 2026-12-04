import type { ThemePlugin } from "./types";

const jdm_theme: ThemePlugin = {
  id: "jdm", name: "JDM · Токийский Дрифт ULTRA+", category: "games", emoji: "🏎️",
  previewBg: "linear-gradient(135deg,#090d16 0%,#991b1b 55%,#38bdf8 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#090d16] via-[#171923] to-[#240b36]",
    headerBg: "bg-[#090d16]/95 text-slate-100 border-b-2 border-[#ef4444]",
    accent: "bg-gradient-to-r from-[#ef4444] to-[#f97316]",
    accentText: "text-[#f87171]",
    accentGlow: "shadow-[0_0_38px_rgba(239,68,68,0.65)]",
    cardBg: "bg-[#111827]/85",
    cardBorder: "border-[#ef4444]/45 border-2",
    textPrimary: "text-slate-100",
    textSecondary: "text-slate-300",
    tableHeaderBg: "bg-[#ef4444]/20",
    tableRowHover: "hover:bg-[#a855f7]/12",
    tableRowActive: "tv-jdm-active-row bg-[#ef4444]/25",
    timerBg: "bg-[#ef4444]",
    timerBorder: "border-white/30",
    timerText: "text-white",
    tickerBg: "bg-[#090d16]",
    tickerText: "text-[#f87171]",
    glowColor: "rgba(239,68,68,0.25)",
    fontFamily: "font-mono",
    fxClass: "tv-theme-fx--jdm",
    customCss: `@keyframes jdmSpeed{0%{background-position:-160px 18%,-220px 54%,-140px 84%;opacity:.75}100%{background-position:120% 18%,125% 54%,118% 84%;opacity:.95}}
@keyframes jdmSmoke{0%{transform:translateX(0) scale(.96);opacity:.45}50%{transform:translateX(18px) scale(1.04);opacity:.85}100%{transform:translateX(0) scale(.96);opacity:.45}}
@keyframes jdmRow{0%,100%{box-shadow:inset 0 0 20px rgba(239,68,68,.4)}50%{box-shadow:inset 0 0 34px rgba(56,189,248,.45)}}
.tv-theme-fx--jdm{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--jdm{display:none!important}
[data-quality="2"] .tv-theme-fx--jdm{background-image:repeating-linear-gradient(90deg,rgba(239,68,68,.16) 0px,rgba(239,68,68,.16) 40px,transparent 40px,transparent 90px);background-size:100% 3px;background-position:0 92%;background-repeat:no-repeat}
[data-quality="3"] .tv-theme-fx--jdm,[data-quality="4"] .tv-theme-fx--jdm,[data-quality="5"] .tv-theme-fx--jdm, [data-quality="6"] .tv-theme-fx--jdm {background-image:linear-gradient(90deg,transparent 0%,rgba(239,68,68,.85) 70%,#fef08a 100%),linear-gradient(90deg,transparent 0%,rgba(56,189,248,.85) 70%,#fff 100%),linear-gradient(90deg,transparent 0%,rgba(168,85,247,.8) 70%,#f472b6 100%);background-size:140px 2px,180px 2.5px,120px 2px;background-repeat:no-repeat;animation:jdmSpeed 2.8s linear infinite}
[data-quality="3"] .tv-jdm-active-row,[data-quality="4"] .tv-jdm-active-row,[data-quality="5"] .tv-jdm-active-row, [data-quality="6"] .tv-jdm-active-row {animation:jdmRow 2.2s ease-in-out infinite}
[data-quality="4"] .tv-theme-fx--jdm::before,[data-quality="5"] .tv-theme-fx--jdm::before, [data-quality="6"] .tv-theme-fx--jdm::before {content:"";position:absolute;inset:0;background-image:radial-gradient(ellipse 160px 55px at 22% 94%,rgba(148,163,184,.32) 0%,transparent 70%),radial-gradient(ellipse 200px 65px at 74% 96%,rgba(148,163,184,.28) 0%,transparent 70%);animation:jdmSmoke 5s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--jdm::after, [data-quality="6"] .tv-theme-fx--jdm::after {content:"";position:absolute;inset:0;background-image:radial-gradient(14px 14px at 18% 82%,#e0f2fe 25%,rgba(56,189,248,.5) 60%,transparent),radial-gradient(14px 14px at 82% 82%,#fef08a 25%,rgba(239,68,68,.5) 60%,transparent);animation:jdmSmoke 2.4s ease-in-out infinite}`,
  },
  idle: { bgClass: "bg-[#090d16]",
    textClass: "text-[#f87171] font-mono uppercase",
    ballClass: "bg-[#ef4444]/30 border-2 border-[#ef4444]",
    phase2: "TOKYO NIGHT DRIFT!",
    cta: "Врубай закись азота!",
    emoji: "🏎️" },
  standby: { color: "#ef4444", rgb: "239,68,68", second: "#38bdf8", gradient: "from-red-400 via-orange-500 to-sky-400" },
  postGame: {
    bg: "bg-[#090d16]",
    trophy: "🏎️",
    title: "ФИНИШ! РЕКОРД ТРАССЫ!",
    subtitle: "БЕЗУПРЕЧНЫЙ ДРИФТ И МАКСИМАЛЬНЫЙ БУСТ!",
    winnerBadge: "🏎️ DRIFT KING",
    titleClass: "text-[#f87171]",
  },
  banners: {
    border: "#ef4444", glow: "rgba(239,68,68,0.85)", badge: "🏎️ TURBO BOOST", anim: "spark",
    emojis: { STRIKE: ["🏎️","💨","🔥","🇯🇵"], _any: ["🏎️","💨"] },
    phrases: { good: ["NITRO STRIKE! {NAME} В ИДЕАЛЬНОМ ДРИФТЕ!","КРАСНАЯ ОТСЕЧКА! СКОРОСТЬ {NAME}!"], bad: ["СБРОСЬ ГАЗ И НА ПОВТОРНЫЙ ВИРАЖ, {NAME}!"] },
  },
  mascots: [
    { emoji: "🏎️", anim: "patrol", quotes: ["Турбина прогрета! Жми на газ!"] },
    { emoji: "💨", anim: "float", quotes: ["Ночной Токио ждёт рекорд!"] },
  ],
  ballIndicator: { style: "jdm-tachometer" },
  audio: {
    leadWave: "sawtooth", subWave: "sawtooth", fx: "jdm_turbo",
    reverbMix: 0.24, rhythmStyle: "synth", scale: [247,294,330,370,440,494,587,740],
  },
};
export default jdm_theme;
