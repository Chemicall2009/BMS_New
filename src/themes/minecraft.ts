import type { ThemePlugin } from "./types";

const minecraft_theme: ThemePlugin = {
  id: "minecraft",
  name: "Майнкрафт ULTRA+",
  category: "games",
  emoji: "⛏️",
  previewBg: "linear-gradient(180deg, #38bdf8 0%, #27272a 55%, #558b2f 100%)",
  board: {
    bg: "bg-gradient-to-b from-[#3F3F46] via-[#27272A] to-[#1E1B4B]", headerBg: "bg-[#1E1E1E]/95 text-white border-b-4 border-[#7CB342]", accent: "bg-[#7CB342]", accentText: "text-[#AEEA00]",
    accentGlow: "shadow-[0_4px_0_#558B2F,0_0_28px_rgba(124,179,66,0.55)]", cardBg: "bg-[#3C3C3C]/85", cardBorder: "border-[#8BC34A]/45 border-2",
    textPrimary: "text-[#F5F5F5]", textSecondary: "text-[#A3E635]",
    tableHeaderBg: "bg-[#7CB342]/25", tableRowHover: "hover:bg-[#7CB342]/12", tableRowActive: "bg-[#7CB342]/30",
    timerBg: "bg-[#558B2F]", timerBorder: "border-[#1A1A1A]", timerText: "text-white",
    tickerBg: "bg-[#1A1A1A]", tickerText: "text-[#AEEA00]", glowColor: "rgba(124,179,66,0.22)",
    fontFamily: "font-mono uppercase",
  },
  idle: {
    bgClass: "bg-[#27272A]", textClass: "text-[#AEEA00] font-mono uppercase tracking-widest", ballClass: "bg-[#558B2F]/50 border-4 border-black shadow-[4px_4px_0_#000]",
    emoji: "⛏️", phase2: "ИДЕМ БИТЬ РЕКОРДЫ!", cta: "Скрафти идеальный страйк!",
  },
  standby: { color: "#aeea00", rgb: "174,234,0", second: "#22d3ee", gradient: "from-lime-300 via-green-500 to-cyan-400" },
  postGame: { bg: "bg-[#27272A]", trophy: "💎", title: "УРОВЕНЬ ПРОЙДЕН! +XP", titleClass: "text-[#AEEA00] font-mono uppercase" },
  banners: {
    border: "#aeea00", glow: "rgba(174,234,0,0.8)", anim: "spark", badge: "⛏️ CRAFT STRIKE",
    emojis: { STRIKE: ["⛏️","💎","🟩","✨"], _any: ["⛏️","🟩"] },
    phrases: { good: ["АЛМАЗНЫЙ УДАР! {NAME} ВЫБИЛ ВСЕ БЛОКИ!","+100 XP К МАСТЕРСТВУ {NAME}!"], bad: ["ОСТОРОЖНО, КРИПЕР! СЛЕДУЮЩИЙ БРОСОК ТОЧНЕЕ, {NAME}!"] },
  },
  mascots: [
    { emoji: "⛏️", anim: "mine", quotes: ["Добываем алмазный страйк!","Крипер не ждёт — бросай шар!"] },
    { emoji: "💎", anim: "bounce", quotes: ["+100 к опыту за точный бросок!"] },
  ],
  ballIndicator: { style: "minecraft-blocks" },
  audio: {
    leadWave: "triangle", subWave: "sine", fx: "craft_xp",
    reverbMix: 0.2, rhythmStyle: "playful", scale: [370,440,554,659,740,880,988,1109],
  },
};
export default minecraft_theme;
