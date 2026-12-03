import type { ThemePlugin } from "./types";

const cartoon_modern_theme: ThemePlugin = {
  id: "cartoon-modern",
  name: "Анимация",
  category: "kids",
  emoji: "🎭",
  previewBg: "linear-gradient(135deg, #fb923c 0%, #f43f5e 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#FFF5E1] via-[#FFE0F0] to-[#E0F7FF]",
    headerBg: "bg-white/70 backdrop-blur-xl",
    accent: "bg-[#FF6B9D]",
    accentText: "text-[#FF3D7F]",
    accentGlow: "shadow-[0_8px_0_rgba(255,61,127,0.18),0_0_40px_rgba(255,107,157,0.35)]",
    cardBg: "bg-white/85",
    cardBorder: "border-black/5",
    textPrimary: "text-[#2A1B3D]",
    textSecondary: "text-[#7A6B8D]",
    tableHeaderBg: "bg-[#FF3D7F]/10",
    tableRowHover: "hover:bg-[#FF6B9D]/5",
    tableRowActive: "bg-[#FF6B9D]/15",
    timerBg: "bg-[#FF6B9D]",
    timerBorder: "border-[#FFF5E1]",
    timerText: "text-white",
    tickerBg: "bg-[#2A1B3D]",
    tickerText: "text-[#FFF5E1]",
    glowColor: "rgba(255,107,157,0.12)",
    fontFamily: "font-sans",
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#FFF5E1] via-[#FFE0F0] to-[#E0F7FF]",
    textClass: "text-[#FF3D7F] font-black",
    ballClass: "bg-white border-2 border-[#FF3D7F]",
    emoji: "🎨",
    phase2: "ВРЕМЯ СУПЕР-ИГРЫ!",
  },

  standby: {
    color: "#ff4e8d",
    rgb: "255,78,141",
    second: "#ffb35b",
    gradient: "from-pink-500 via-rose-400 to-fuchsia-500",
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#FFF5E1] via-[#FFE0F0] to-[#E0F7FF]",
    trophy: "🎨",
    title: "ОТЛИЧНАЯ ПАРТИЯ!",
    titleClass: "text-[#FF3D7F] font-black",
  },

  banners: {
    border: "#ff3d7f",
    glow: "rgba(255,61,127,0.60)",
    anim: "pulse" as any,
    badge: "🎨 COMIC POP",
    emojis: { STRIKE: ["🎳", "🔥", "⚡"], _any: ["🎳", "✨"] },
  },

  mascots: [{ emoji: "🎭", anim: "wobble", quotes: ["Ой-ой, кто-то задумался!", "Время устроить мультяшный разгром!"] }, { emoji: "😎", anim: "dance", quotes: ["Крутой бросок на подходе!"] }],

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "arcade_fanfare" as any,
    reverbMix: 0.18,
    rhythmStyle: "synth" as any,
    scale: [440, 494, 554, 659, 740, 880, 988, 1109],
  },
};

export default cartoon_modern_theme;
