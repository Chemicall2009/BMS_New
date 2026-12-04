import type { ThemePlugin } from "./types";

const minecraft_theme: ThemePlugin = {
  id: "minecraft", name: "Майнкрафт ULTRA+", category: "games", emoji: "⛏️",
  previewBg: "linear-gradient(180deg,#38bdf8 0%,#27272a 55%,#558b2f 100%)",
  board: {
    bg: "bg-gradient-to-b from-[#3F3F46] via-[#27272A] to-[#1E1B4B]",
    headerBg: "bg-[#1E1E1E]/95 text-white border-b-4 border-[#7CB342]",
    accent: "bg-[#7CB342]",
    accentText: "text-[#AEEA00]",
    accentGlow: "shadow-[0_4px_0_#558B2F,0_0_28px_rgba(124,179,66,0.55)]",
    cardBg: "bg-[#3C3C3C]/85",
    cardBorder: "border-[#8BC34A]/45 border-2",
    textPrimary: "text-[#F5F5F5]",
    textSecondary: "text-[#A3E635]",
    tableHeaderBg: "bg-[#7CB342]/25",
    tableRowHover: "hover:bg-[#7CB342]/12",
    tableRowActive: "bg-[#7CB342]/30",
    timerBg: "bg-[#558B2F]",
    timerBorder: "border-[#1A1A1A]",
    timerText: "text-white",
    tickerBg: "bg-[#1A1A1A]",
    tickerText: "text-[#AEEA00]",
    glowColor: "rgba(124,179,66,0.22)",
    fontFamily: "font-mono uppercase",
    fxClass: "tv-theme-fx--minecraft",
    customCss: `@keyframes mcXp{0%{background-position:12% 105%,48% 95%,82% 110%,0 0;opacity:.7}50%{background-position:16% 42%,44% 35%,78% 46%,0 0;opacity:1}100%{background-position:12% -15%,48% -20%,82% -12%,0 0;opacity:.7}}
.tv-theme-fx--minecraft{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--minecraft{display:none!important}
[data-quality="2"] .tv-theme-fx--minecraft{background-image:linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px);background-size:32px 32px}
[data-quality="3"] .tv-theme-fx--minecraft,[data-quality="4"] .tv-theme-fx--minecraft,[data-quality="5"] .tv-theme-fx--minecraft, [data-quality="6"] .tv-theme-fx--minecraft {background-image:radial-gradient(3.5px 3.5px at 16% 28%,#aeea00 80%,transparent),radial-gradient(3.5px 3.5px at 54% 66%,#4ade80 80%,transparent),radial-gradient(3px 3px at 84% 36%,#facc15 80%,transparent),linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px);background-size:240px 240px,280px 280px,220px 220px,32px 32px;animation:mcXp 15s ease-in-out infinite}
[data-quality="4"] .tv-theme-fx--minecraft::before,[data-quality="5"] .tv-theme-fx--minecraft::before, [data-quality="6"] .tv-theme-fx--minecraft::before {content:"";position:absolute;inset:0;background-image:radial-gradient(5px 5px at 22% 55%,#22d3ee 75%,transparent),radial-gradient(5px 5px at 76% 35%,#10b981 75%,transparent);background-size:360px 360px,410px 410px;animation:mcXp 18s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--minecraft::after, [data-quality="6"] .tv-theme-fx--minecraft::after {content:"";position:absolute;inset:0;background-image:radial-gradient(10px 10px at 25% 40%,#a5f3fc 35%,rgba(34,211,238,.4) 75%,transparent),radial-gradient(10px 10px at 75% 65%,#bbf7d0 35%,rgba(74,222,128,.4) 75%,transparent);background-size:520px 520px,580px 580px;animation:mcXp 21s ease-in-out infinite}`,
  },
  idle: { bgClass: "bg-[#27272A]",
    textClass: "text-[#AEEA00] font-mono uppercase tracking-widest",
    ballClass: "bg-[#558B2F]/50 border-4 border-black",
    phase2: "ИДЕМ БИТЬ РЕКОРДЫ!",
    cta: "Скрафти идеальный страйк!",
    emoji: "⛏️" },
  standby: { color: "#aeea00", rgb: "174,234,0", second: "#22d3ee", gradient: "from-lime-300 via-green-500 to-cyan-400" },
  postGame: {
    bg: "bg-[#27272A]",
    trophy: "💎",
    title: "УРОВЕНЬ ПРОЙДЕН! +1000 XP",
    subtitle: "АЛМАЗНАЯ ЛИГА ПОКОРЕНА!",
    winnerBadge: "💎 АЛМАЗНЫЙ МАСТЕР",
    titleClass: "text-[#AEEA00]",
  },
  banners: {
    border: "#aeea00", glow: "rgba(174,234,0,0.8)", badge: "⛏️ CRAFT STRIKE", anim: "spark",
    emojis: { STRIKE: ["⛏️","💎","🟩","✨"], _any: ["⛏️","🟩"] },
    phrases: { good: ["АЛМАЗНЫЙ УДАР! {NAME} ВЫБИЛ ВСЕ БЛОКИ!","+100 XP К МАСТЕРСТВУ {NAME}!"], bad: ["ОСТОРОЖНО, КРИПЕР! ТОЧНЕЕ, {NAME}!"] },
  },
  mascots: [
    { emoji: "⛏️", anim: "mine", quotes: ["Добываем алмазный страйк!"] },
    { emoji: "💎", anim: "bounce", quotes: ["+100 к опыту!"] },
  ],
  ballIndicator: { style: "minecraft-blocks" },
  audio: {
    leadWave: "triangle", subWave: "sine", fx: "craft_xp",
    reverbMix: 0.2, rhythmStyle: "playful", scale: [370,440,554,659,740,880,988,1109],
  },
};
export default minecraft_theme;
