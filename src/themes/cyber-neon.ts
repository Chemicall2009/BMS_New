import type { ThemePlugin } from "./types";

const cyber_neon_theme: ThemePlugin = {
  id: "cyber-neon", name: "Кибер-Неон ULTRA+", category: "games", emoji: "⚡",
  previewBg: "linear-gradient(135deg,#050818 0%,#0891b2 55%,#d946ef 100%)",
  board: {
    bg: "bg-[#050818]",
    headerBg: "bg-[#0a1230]/90 text-cyan-50 border-b-2 border-cyan-400/50",
    accent: "bg-gradient-to-r from-cyan-500 to-fuchsia-500",
    accentText: "text-cyan-300",
    accentGlow: "shadow-[0_0_40px_rgba(34,211,238,0.55)]",
    cardBg: "bg-[#0b122b]/75",
    cardBorder: "border-cyan-400/35 border-2",
    textPrimary: "text-cyan-50",
    textSecondary: "text-cyan-200/75",
    tableHeaderBg: "bg-cyan-500/15",
    tableRowHover: "hover:bg-cyan-400/10",
    tableRowActive: "tv-cn-active-row bg-cyan-500/20",
    timerBg: "bg-fuchsia-600",
    timerBorder: "border-cyan-400/60",
    timerText: "text-white",
    tickerBg: "bg-[#08122e]",
    tickerText: "text-cyan-300",
    glowColor: "rgba(34,211,238,0.25)",
    fontFamily: "font-mono",
    fxClass: "tv-theme-fx--cyber-neon",
    customCss: `@keyframes cnScan{0%{background-position:0% -10%,0 0}50%{background-position:0% 110%,0 0}100%{background-position:0% -10%,0 0}}
@keyframes cnData{0%{background-position:18% 105%,54% 95%,84% 110%;opacity:.7}50%{background-position:18% 42%,54% 35%,84% 48%;opacity:1}100%{background-position:18% -15%,54% -20%,84% -12%;opacity:.7}}
@keyframes cnRow{0%,100%{box-shadow:inset 0 0 22px rgba(34,211,238,.35)}50%{box-shadow:inset 0 0 36px rgba(217,70,239,.45)}}
.tv-theme-fx--cyber-neon{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--cyber-neon{display:none!important}
[data-quality="2"] .tv-theme-fx--cyber-neon{background-image:linear-gradient(90deg,rgba(34,211,238,.12) 1px,transparent 1px),linear-gradient(rgba(217,70,239,.1) 1px,transparent 1px);background-size:56px 56px}
[data-quality="3"] .tv-theme-fx--cyber-neon,[data-quality="4"] .tv-theme-fx--cyber-neon,[data-quality="5"] .tv-theme-fx--cyber-neon, [data-quality="6"] .tv-theme-fx--cyber-neon {background-image:linear-gradient(180deg,transparent 0%,rgba(34,211,238,.32) 50%,transparent 100%),linear-gradient(90deg,rgba(34,211,238,.08) 1px,transparent 1px);background-size:100% 36px,56px 56px;background-repeat:no-repeat,repeat;animation:cnScan 6.5s ease-in-out infinite}
[data-quality="3"] .tv-cn-active-row,[data-quality="4"] .tv-cn-active-row,[data-quality="5"] .tv-cn-active-row, [data-quality="6"] .tv-cn-active-row {animation:cnRow 2.6s ease-in-out infinite}
[data-quality="4"] .tv-theme-fx--cyber-neon::before,[data-quality="5"] .tv-theme-fx--cyber-neon::before, [data-quality="6"] .tv-theme-fx--cyber-neon::before {content:"";position:absolute;inset:0;background-image:radial-gradient(3.5px 10px at 20% 60%,#22d3ee 55%,transparent),radial-gradient(3.5px 10px at 56% 32%,#e879f9 55%,transparent),radial-gradient(3.5px 10px at 84% 72%,#38bdf8 55%,transparent);background-size:340px 360px,400px 420px,320px 340px;animation:cnData 11s linear infinite}
[data-quality="5"] .tv-theme-fx--cyber-neon::after, [data-quality="6"] .tv-theme-fx--cyber-neon::after {content:"";position:absolute;inset:0;background-image:radial-gradient(12px 12px at 16% 28%,#cffafe 25%,rgba(34,211,238,.45) 60%,transparent),radial-gradient(12px 12px at 84% 72%,#fae8ff 25%,rgba(217,70,239,.45) 60%,transparent);animation:cnData 16s ease-in-out infinite}`,
  },
  idle: { bgClass: "bg-[#050818]",
    textClass: "text-cyan-300 font-mono",
    ballClass: "bg-cyan-600/30 border-2 border-cyan-400",
    phase2: "ТРАЕКТОРИЯ: 100% СТРАЙК!",
    cta: "Активируй кибер-бросок!",
    emoji: "⚡" },
  standby: { color: "#22d3ee", rgb: "34,211,238", second: "#d946ef", gradient: "from-cyan-300 via-blue-500 to-fuchsia-500" },
  postGame: {
    bg: "bg-[#050818]",
    trophy: "⚡",
    title: "СИМУЛЯЦИЯ ЗАВЕРШЕНА!",
    subtitle: "ПРОТОКОЛ ЧЕМПИОНА АКТИВИРОВАН!",
    winnerBadge: "⚡ CYBER LORD",
    titleClass: "text-cyan-300",
  },
  banners: {
    border: "#22d3ee", glow: "rgba(34,211,238,0.85)", badge: "⚡ CYBER OVERDRIVE", anim: "spark",
    emojis: { STRIKE: ["⚡","🤖","💠","🔥"], _any: ["⚡","💠"] },
    phrases: { good: ["OVERDRIVE! {NAME} ПРОБИЛ КИБЕР-ЗАЩИТУ!","100% ТОЧНОСТЬ У {NAME}!"], bad: ["КАЛИБРОВКА ПРИЦЕЛА, {NAME}!"] },
  },
  mascots: [
    { emoji: "🤖", anim: "pulse", quotes: ["СИСТЕМА: ОЖИДАНИЕ БРОСКА…"] },
    { emoji: "⚡", anim: "flash", quotes: ["Протокол победы загружен!"] },
  ],
  ballIndicator: { style: "cyber-hud" },
  audio: {
    leadWave: "sawtooth", subWave: "sine", fx: "laser_zap",
    reverbMix: 0.28, rhythmStyle: "synth", scale: [294,349,440,523,587,698,880,1047],
  },
};
export default cyber_neon_theme;
