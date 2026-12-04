import type { ThemePlugin } from "./types";

const cosmic_theme: ThemePlugin = {
  id: "cosmic", name: "Космос · Галактика ULTRA+", category: "custom", emoji: "🚀",
  previewBg: "linear-gradient(135deg,#020617 0%,#312e81 55%,#7c3aed 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#020617] via-[#0f1035] to-[#1e1b4b]",
    headerBg: "bg-[#1e1b4b]/85 backdrop-blur-xl text-white border-b border-indigo-400/35",
    accent: "bg-gradient-to-r from-[#6366f1] to-[#a855f7]",
    accentText: "text-[#a5b4fc]",
    accentGlow: "shadow-[0_0_42px_rgba(99,102,241,0.55)]",
    cardBg: "bg-[#1e1b4b]/55",
    cardBorder: "border-indigo-400/30 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#a5b4fc]/85",
    tableHeaderBg: "bg-[#312e81]/55",
    tableRowHover: "hover:bg-white/10",
    tableRowActive: "tv-cos-active-row bg-[#6366f1]/25",
    timerBg: "bg-[#6366f1]",
    timerBorder: "border-[#a5b4fc]",
    timerText: "text-white",
    tickerBg: "bg-[#1e1b4b]",
    tickerText: "text-[#e0e7ff]",
    glowColor: "rgba(99,102,241,0.28)",
    fontFamily: "font-sans",
    fxClass: "tv-theme-fx--cosmic",
    customCss: `@keyframes cosTwinkle{0%,100%{opacity:.55}50%{opacity:1}}
@keyframes cosComets{0%{background-position:-140px 18%,115% 74%;opacity:.8}100%{background-position:118% 44%,-15% 48%;opacity:.8}}
@keyframes cosRow{0%,100%{box-shadow:inset 0 0 22px rgba(99,102,241,.38)}50%{box-shadow:inset 0 0 36px rgba(168,85,247,.48)}}
.tv-theme-fx--cosmic{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--cosmic{display:none!important}
[data-quality="2"] .tv-theme-fx--cosmic{background-image:radial-gradient(ellipse at 78% 24%,rgba(168,85,247,.22) 0%,transparent 48%),radial-gradient(ellipse at 22% 78%,rgba(56,189,248,.18) 0%,transparent 45%)}
[data-quality="3"] .tv-theme-fx--cosmic,[data-quality="4"] .tv-theme-fx--cosmic,[data-quality="5"] .tv-theme-fx--cosmic, [data-quality="6"] .tv-theme-fx--cosmic {background-image:radial-gradient(1.5px 1.5px at 14% 22%,#fff 80%,transparent),radial-gradient(2px 2px at 42% 64%,#c7d2fe 80%,transparent),radial-gradient(1.5px 1.5px at 74% 31%,#f5d0fe 80%,transparent),radial-gradient(2px 2px at 88% 79%,#bae6fd 80%,transparent),radial-gradient(ellipse at 78% 24%,rgba(168,85,247,.18) 0%,transparent 48%);background-size:220px 220px,280px 280px,240px 240px,310px 310px,100% 100%;animation:cosTwinkle 4.5s ease-in-out infinite}
[data-quality="3"] .tv-cos-active-row,[data-quality="4"] .tv-cos-active-row,[data-quality="5"] .tv-cos-active-row, [data-quality="6"] .tv-cos-active-row {animation:cosRow 3s ease-in-out infinite}
[data-quality="4"] .tv-theme-fx--cosmic::before,[data-quality="5"] .tv-theme-fx--cosmic::before, [data-quality="6"] .tv-theme-fx--cosmic::before {content:"";position:absolute;inset:0;background-image:linear-gradient(102deg,transparent 0%,rgba(129,140,248,.8) 70%,#fff 100%),linear-gradient(258deg,transparent 0%,rgba(217,70,239,.8) 70%,#fff 100%);background-size:130px 2.5px,150px 2.5px;background-repeat:no-repeat;animation:cosComets 5.5s linear infinite}
[data-quality="5"] .tv-theme-fx--cosmic::after, [data-quality="6"] .tv-theme-fx--cosmic::after {content:"";position:absolute;inset:0;background-image:radial-gradient(11px 11px at 20% 34%,#fff 25%,rgba(129,140,248,.45) 60%,transparent),radial-gradient(12px 12px at 80% 68%,#fae8ff 25%,rgba(192,132,252,.45) 60%,transparent);animation:cosTwinkle 3.2s ease-in-out infinite}`,
  },
  idle: { bgClass: "bg-[#020617]",
    textClass: "text-indigo-300",
    ballClass: "bg-indigo-600/30 border-2 border-indigo-400",
    phase2: "ЗАПУСК ШАРА НА ОРБИТУ!",
    cta: "Покори галактику страйков!",
    emoji: "🚀" },
  standby: { color: "#818cf8", rgb: "129,140,248", second: "#c084fc", gradient: "from-indigo-300 via-purple-400 to-cyan-400" },
  postGame: {
    bg: "bg-[#020617]",
    trophy: "🚀",
    title: "МИССИЯ ВЫПОЛНЕНА!",
    subtitle: "ЭКИПАЖ ПОКОРИЛ ГАЛАКТИКУ!",
    winnerBadge: "🌟 КОМАНДОР ГАЛАКТИКИ",
    titleClass: "text-indigo-200",
  },
  banners: {
    border: "#818cf8", glow: "rgba(99,102,241,0.85)", badge: "🚀 GALAXY STRIKE", anim: "spark",
    emojis: { STRIKE: ["🚀","🌟","🪐","👽"], _any: ["🚀","🌟"] },
    phrases: { good: ["ПЕРВАЯ КОСМИЧЕСКАЯ У {NAME}!","ВЗРЫВ СВЕРХНОВОЙ! {NAME} ВЫБИЛ ВСЕ 10!"], bad: ["КОРРЕКЦИЯ ОРБИТЫ, {NAME}!"] },
  },
  mascots: [
    { emoji: "🚀", anim: "float", quotes: ["Поехали! Обратный отсчёт…"] },
    { emoji: "👽", anim: "dance", quotes: ["Мы прилетели посмотреть на страйк!"] },
  ],
  ballIndicator: { style: "cosmic-orbits" },
  audio: {
    leadWave: "sine", subWave: "triangle", fx: "cosmic_pad",
    reverbMix: 0.28, rhythmStyle: "warm", scale: [261,330,440,523,659,784,988,1318],
  },
};
export default cosmic_theme;
