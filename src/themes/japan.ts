import type { ThemePlugin } from "./types";

const japan_theme: ThemePlugin = {
  id: "japan", name: "Япония · Сакура и Фудзи ULTRA+", category: "custom", emoji: "🌸",
  previewBg: "linear-gradient(135deg,#1e1024 0%,#831843 55%,#f472b6 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#1e1024] via-[#2d1436] to-[#1a0d1f]",
    headerBg: "bg-[#1e1024]/90 backdrop-blur-xl text-pink-50 border-b border-pink-400/40",
    accent: "bg-gradient-to-r from-[#f472b6] to-[#fbbf24]",
    accentText: "text-[#fbcfe8]",
    accentGlow: "shadow-[0_0_38px_rgba(244,114,182,0.55)]",
    cardBg: "bg-[#2d1436]/60",
    cardBorder: "border-pink-400/35 border-2",
    textPrimary: "text-pink-50",
    textSecondary: "text-[#fbcfe8]/80",
    tableHeaderBg: "bg-[#831843]/35",
    tableRowHover: "hover:bg-pink-400/10",
    tableRowActive: "tv-jpn-active-row bg-[#f472b6]/25",
    timerBg: "bg-[#db2777]",
    timerBorder: "border-[#fbcfe8]",
    timerText: "text-white",
    tickerBg: "bg-[#1e1024]",
    tickerText: "text-[#fbcfe8]",
    glowColor: "rgba(244,114,182,0.25)",
    fontFamily: "font-serif",
    fxClass: "tv-theme-fx--japan",
    customCss: `@keyframes jpnSakura{0%{background-position:10% -10%,44% -16%,78% -6%,26% -20%;opacity:.7}50%{background-position:20% 46%,36% 40%,86% 52%,18% 44%;opacity:1}100%{background-position:8% 110%,48% 114%,72% 106%,34% 118%;opacity:.7}}
@keyframes jpnLanterns{0%,100%{opacity:.5;transform:translateY(0)}50%{opacity:.9;transform:translateY(-8px)}}
@keyframes jpnRow{0%,100%{box-shadow:inset 0 0 20px rgba(244,114,182,.3)}50%{box-shadow:inset 0 0 34px rgba(251,191,36,.35)}}
.tv-theme-fx--japan{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--japan{display:none!important}
[data-quality="2"] .tv-theme-fx--japan{background-image:repeating-radial-gradient(circle at 50% 100%,transparent 0px,transparent 18px,rgba(244,114,182,.06) 18px,rgba(244,114,182,.06) 19px,transparent 19px,transparent 36px)}
[data-quality="3"] .tv-theme-fx--japan,[data-quality="4"] .tv-theme-fx--japan,[data-quality="5"] .tv-theme-fx--japan, [data-quality="6"] .tv-theme-fx--japan {background-image:radial-gradient(ellipse 4px 2.5px at 16% 24%,#fda4af 75%,transparent),radial-gradient(ellipse 5px 3px at 52% 62%,#f472b6 75%,transparent),radial-gradient(ellipse 4px 2.5px at 84% 34%,#fbcfe8 75%,transparent),radial-gradient(ellipse 3.5px 2px at 30% 78%,#f9a8d4 75%,transparent);background-size:260px 280px,320px 340px,280px 300px,240px 260px;animation:jpnSakura 14s ease-in-out infinite}
[data-quality="3"] .tv-jpn-active-row,[data-quality="4"] .tv-jpn-active-row,[data-quality="5"] .tv-jpn-active-row, [data-quality="6"] .tv-jpn-active-row {animation:jpnRow 3s ease-in-out infinite}
[data-quality="4"] .tv-theme-fx--japan::before,[data-quality="5"] .tv-theme-fx--japan::before, [data-quality="6"] .tv-theme-fx--japan::before {content:"";position:absolute;inset:0;background-image:radial-gradient(8px 12px at 20% 22%,rgba(251,191,36,.5) 40%,rgba(245,158,11,.2) 70%,transparent),radial-gradient(8px 12px at 80% 28%,rgba(251,191,36,.45) 40%,rgba(245,158,11,.2) 70%,transparent);background-size:400px 400px,460px 460px;animation:jpnLanterns 6s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--japan::after, [data-quality="6"] .tv-theme-fx--japan::after {content:"";position:absolute;inset:0;background-image:radial-gradient(circle at 82% 16%,rgba(254,249,195,.35) 0%,rgba(253,224,71,.15) 18%,transparent 35%),radial-gradient(10px 10px at 28% 42%,rgba(255,241,242,.7) 25%,rgba(244,114,182,.3) 60%,transparent);animation:jpnLanterns 4s ease-in-out infinite}`,
  },
  idle: { bgClass: "bg-[#1e1024]",
    textClass: "text-[#fbcfe8] font-serif",
    ballClass: "bg-[#f472b6]/30 border-2 border-[#f472b6]",
    phase2: "ПУТЬ САМУРАЯ К СТРАЙКУ!",
    cta: "Сакура благословляет твой бросок!",
    emoji: "🌸" },
  standby: { color: "#f472b6", rgb: "244,114,182", second: "#fbbf24", gradient: "from-pink-300 via-rose-400 to-amber-300" },
  postGame: {
    bg: "bg-[#1e1024]",
    trophy: "⛩️",
    title: "ПОЧЁТ И СЛАВА МАСТЕРУ!",
    subtitle: "САКУРА ОСЫПАЕТ ПОБЕДИТЕЛЯ!",
    winnerBadge: "🌸 МАСТЕР ДЗЭН",
    titleClass: "text-[#fbcfe8]",
  },
  banners: {
    border: "#f472b6", glow: "rgba(244,114,182,0.85)", badge: "🌸 SAKURA STRIKE", anim: "spark",
    emojis: { STRIKE: ["🌸","⛩️","🏮","🎴"], _any: ["🌸","✨"] },
    phrases: { good: ["САКУРА БЛАГОСЛОВЛЯЕТ {NAME}!","ДУХ ФУДЗИ ВЕДЁТ {NAME} К ПОБЕДЕ!"], bad: ["СОХРАНЯЙ СПОКОЙСТВИЕ, {NAME} — ПУТЬ ПРОДОЛЖАЕТСЯ!"] },
  },
  mascots: [
    { emoji: "🌸", anim: "fall", quotes: ["Лепестки сакуры шепчут: Страйк!"] },
    { emoji: "⛩️", anim: "pulse", quotes: ["Духи Фудзи благословляют бросок!"] },
  ],
  ballIndicator: { style: "japan-lanterns" },
  audio: {
    leadWave: "sine", subWave: "triangle", fx: "japan_koto",
    reverbMix: 0.22, rhythmStyle: "oriental", scale: [294,330,349,440,494,587,659,740],
  },
};
export default japan_theme;
