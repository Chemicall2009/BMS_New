import type { ThemePlugin } from "./types";

const gta6_theme: ThemePlugin = {
  id: "gta6", name: "GTA VI · Vice City ULTRA+", category: "games", emoji: "🌴",
  previewBg: "linear-gradient(135deg,#190826 0%,#ff2a85 52%,#00f0ff 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#190826] via-[#3b0d4c] to-[#082f49]",
    headerBg: "bg-[#240a36]/90 backdrop-blur-xl text-white border-b-2 border-[#ff2a85]/60",
    accent: "bg-gradient-to-r from-[#ff2a85] to-[#00f0ff]",
    accentText: "text-[#00f0ff]",
    accentGlow: "shadow-[0_0_40px_rgba(255,42,133,0.7)]",
    cardBg: "bg-[#1c092b]/80",
    cardBorder: "border-[#ff2a85]/50 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#f9a8d4]",
    tableHeaderBg: "bg-gradient-to-r from-[#ff2a85]/30 via-[#00f0ff]/20 to-[#ff2a85]/30",
    tableRowHover: "hover:bg-[#00f0ff]/12",
    tableRowActive: "tv-gta-active-row bg-[#ff2a85]/25",
    timerBg: "bg-[#ff2a85]",
    timerBorder: "border-[#00f0ff]",
    timerText: "text-white",
    tickerBg: "bg-[#240a36]",
    tickerText: "text-[#00f0ff]",
    glowColor: "rgba(255,42,133,0.3)",
    fontFamily: "font-sans",
    fxClass: "tv-theme-fx--gta6",
    customCss: `@keyframes gtaStrobe{0%,100%{opacity:.35}25%{opacity:.95}50%{opacity:.35}75%{opacity:.95}}
@keyframes gtaNeon{0%{background-position:12% 105%,52% 95%,86% 108%;opacity:.7}50%{background-position:18% 42%,46% 36%,80% 48%;opacity:1}100%{background-position:12% -15%,52% -20%,86% -12%;opacity:.7}}
@keyframes gtaRow{0%,100%{box-shadow:inset 0 0 22px rgba(255,42,133,.4)}50%{box-shadow:inset 0 0 36px rgba(0,240,255,.45)}}
.tv-theme-fx--gta6{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--gta6{display:none!important}
[data-quality="2"] .tv-theme-fx--gta6{background-image:radial-gradient(circle at 82% 24%,rgba(255,42,133,.28) 0%,rgba(251,191,36,.12) 22%,transparent 45%),repeating-linear-gradient(0deg,transparent 0px,transparent 28px,rgba(0,240,255,.06) 28px,rgba(0,240,255,.06) 29px)}
[data-quality="3"] .tv-theme-fx--gta6,[data-quality="4"] .tv-theme-fx--gta6,[data-quality="5"] .tv-theme-fx--gta6, [data-quality="6"] .tv-theme-fx--gta6 {background-image:radial-gradient(ellipse 220px 60px at 14% 6%,rgba(239,68,68,.45) 0%,transparent 70%),radial-gradient(ellipse 220px 60px at 86% 6%,rgba(59,130,246,.45) 0%,transparent 70%),repeating-linear-gradient(0deg,transparent 0px,transparent 32px,rgba(255,42,133,.05) 32px,rgba(255,42,133,.05) 33px);animation:gtaStrobe 1.8s ease-in-out infinite}
[data-quality="3"] .tv-gta-active-row,[data-quality="4"] .tv-gta-active-row,[data-quality="5"] .tv-gta-active-row, [data-quality="6"] .tv-gta-active-row {animation:gtaRow 2.6s ease-in-out infinite}
[data-quality="4"] .tv-theme-fx--gta6::before,[data-quality="5"] .tv-theme-fx--gta6::before, [data-quality="6"] .tv-theme-fx--gta6::before {content:"";position:absolute;inset:0;background-image:radial-gradient(4px 4px at 18% 58%,#ff2a85 50%,rgba(255,42,133,.35) 80%,transparent),radial-gradient(4px 4px at 56% 32%,#00f0ff 50%,rgba(0,240,255,.35) 80%,transparent),radial-gradient(4px 4px at 84% 70%,#fde047 50%,rgba(250,204,21,.3) 80%,transparent);background-size:360px 360px,420px 420px,380px 380px;animation:gtaNeon 14s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--gta6::after, [data-quality="6"] .tv-theme-fx--gta6::after {content:"";position:absolute;inset:0;background-image:radial-gradient(12px 12px at 22% 38%,#fbcfe8 22%,rgba(255,42,133,.45) 55%,transparent),radial-gradient(12px 12px at 78% 64%,#cffafe 22%,rgba(0,240,255,.45) 55%,transparent);background-size:540px 540px,600px 600px;animation:gtaNeon 18s ease-in-out infinite}`,
  },
  idle: { bgClass: "bg-gradient-to-br from-[#190826] via-[#4c0519] to-[#082f49]",
    textClass: "text-[#00f0ff] font-black italic",
    ballClass: "bg-[#ff2a85]/30 border-2 border-[#00f0ff]",
    phase2: "VICE CITY BOWLING!",
    cta: "Подними уровень розыска до 5 звёзд!",
    emoji: "🌴" },
  standby: { color: "#ff2a85", rgb: "255,42,133", second: "#00f0ff", gradient: "from-pink-400 via-fuchsia-500 to-cyan-400" },
  postGame: {
    bg: "bg-[#190826]",
    trophy: "🌴",
    title: "MISSION PASSED! +RESPECT",
    subtitle: "КОРОЛЬ ВАЙС-СИТИ ЗАБРАЛ ВСЁ!",
    winnerBadge: "★★★★★ KING OF VICE",
    titleClass: "text-[#00f0ff]",
  },
  banners: {
    border: "#ff2a85", glow: "rgba(255,42,133,0.85)", badge: "🌴 VICE CITY ★★★★★", anim: "spark",
    emojis: { STRIKE: ["🌴","🦩","🏎️","💵"], _any: ["🌴","✨"] },
    phrases: { good: ["MISSION PASSED! {NAME} +RESPECT!","5 ЗВЁЗД РОЗЫСКА ДЛЯ {NAME}!"], bad: ["WASTED? НЕТ! {NAME} ВОЗВРАЩАЕТСЯ!"] },
  },
  mascots: [
    { emoji: "🌴", anim: "sway", quotes: ["Вайс-Сити не спит — кати шар!"] },
    { emoji: "🦩", anim: "dance", quotes: ["+Уважение за страйк!"] },
  ],
  ballIndicator: { style: "gta-wanted" },
  audio: {
    leadWave: "sawtooth", subWave: "triangle", fx: "vice_synth",
    reverbMix: 0.3, rhythmStyle: "synth", scale: [262,311,349,392,466,523,622,784],
  },
};
export default gta6_theme;
