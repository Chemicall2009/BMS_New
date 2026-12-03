import type { ThemePlugin } from "./types";

const cyberSamuraiTheme: ThemePlugin = {
  id: "cyber-samurai",
  name: "Кибер-Самурай",
  category: "games",
  emoji: "👹",
  previewBg: "linear-gradient(135deg, #09030e 0%, #991b1b 52%, #f43f5e 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#07020d] via-[#1c0718] to-[#0b0414]",
    headerBg: "bg-[#120410]/90 backdrop-blur-xl text-[#ffe4e6]",
    accent: "bg-[#f43f5e]", accentText: "text-[#fda4af]",
    accentGlow: "shadow-[0_0_36px_rgba(244,63,94,0.65),0_0_60px_rgba(251,191,36,0.2)]",
    cardBg: "bg-[#160714]/85", cardBorder: "border-[#f43f5e]/40",
    textPrimary: "text-[#fff1f2]", textSecondary: "text-[#fda4af]",
    tableHeaderBg: "bg-[#f43f5e]/20", tableRowHover: "hover:bg-[#f43f5e]/12",
    tableRowActive: "bg-gradient-to-r from-[#f43f5e]/30 to-[#f59e0b]/20",
    timerBg: "bg-[#e11d48]", timerBorder: "border-[#fde047]", timerText: "text-white",
    tickerBg: "bg-[#120410]", tickerText: "text-[#fde047]",
    glowColor: "rgba(244,63,94,0.28)", fontFamily: "font-sans tracking-wide",
    fxClass: "tv-theme-fx--cyber-samurai",
    customCss: `
      @keyframes tvCyberSamuraiSlash {
        0%, 84%, 100% { opacity: 0; transform: translateX(-120%) skewX(-32deg); }
        88% { opacity: 0.7; }
        94% { opacity: 0; transform: translateX(220%) skewX(-32deg); }
      }
      .tv-theme-fx--cyber-samurai {
        position: absolute; inset: 0; pointer-events: none; z-index: 1;
        background:
          radial-gradient(circle at 20% 20%, rgba(244,63,94,0.20), transparent 45%),
          radial-gradient(circle at 80% 80%, rgba(245,158,11,0.16), transparent 45%);
      }
      .tv-theme-fx--cyber-samurai::after {
        content: ""; position: absolute; top: 0; bottom: 0; width: 14%;
        background: linear-gradient(90deg, transparent, rgba(253,224,71,0.5), rgba(244,63,94,0.55), transparent);
        animation: tvCyberSamuraiSlash 6.5s ease-in-out infinite;
      }
    `,
  },
  idle: {
    bgClass: "bg-[#09030e]", textClass: "text-[#fda4af] font-black uppercase tracking-wider",
    ballClass: "bg-[#881337]/40 border-2 border-[#f43f5e]",
    emoji: "👹", phase2: "КЛИНОК ГОТОВ К УДАРУ!", cta: "Путь самурая ведёт к страйку!",
  },
  standby: { color: "#fb7185", rgb: "251,113,133", second: "#f59e0b", gradient: "from-rose-400 via-red-500 to-amber-400" },
  postGame: { bg: "bg-[#09030e]", trophy: "👹", title: "ЧЕСТЬ САМУРАЯ ДОКАЗАНА!", titleClass: "text-[#fda4af] font-black uppercase" },
  banners: {
    border: "#f43f5e", glow: "rgba(244,63,94,0.8)", anim: "spark", badge: "👹 КИБЕР-САМУРАЙ",
    accentColor: "#f43f5e", accentSecondary: "#f59e0b",
    emojis: { STRIKE: ["👹","⚔️","🔥","⚡"], SPARE: ["⚔️","🌸","✨"], TURKEY: ["👹","🔥","🐉","👑"], PERFECT: ["👑","👹","⚔️","🏆"], _any: ["👹","⚔️"] },
    phrases: {
      good: ["МОЛНИЕНОСНЫЙ РАССЕКАЮЩИЙ СТРАЙК ОТ {NAME}!", "КЛИНОК {NAME} НЕ ЗНАЕТ ПРОМАХА!"],
      bad: ["САМУРАЙ СОХРАНЯЕТ ХЛАДНОКРОВИЕ, {NAME}!", "СОБЕРИСЬ И НАНЕСИ ТОЧНЫЙ УДАР, {NAME}!"],
    },
  },
  mascots: [
    { emoji: "👹", anim: "pulse", quotes: ["Клинок ждёт твоего броска!", "Один точный удар — десять кеглей!"] },
    { emoji: "⚔️", anim: "float", quotes: ["Сосредоточься на цели!", "Путь к 300 очкам открыт!"] },
  ],
  ballIndicator: {
    style: "cyber-katanas",
    frameBg: "bg-[#120410]/95",
    frameBorder: "border-[#f43f5e]/55",
    closedBg: "bg-gradient-to-br from-[#f43f5e] to-[#f59e0b]",
    closedBorder: "border-[#fde047]",
    closedText: "text-white",
    closedIcon: "⚔️",
    aimBorder: "border-[#fde047]",
    aimText: "text-[#fde047]",
    aimCrosshair: "bg-[#f43f5e]/85",
    bonusText: "text-[#fde047]",
  },
  audio: {
    leadWave: "sawtooth", subWave: "triangle", fx: "katana_taiko",
    reverbMix: 0.26, rhythmStyle: "action",
    scale: [247, 262, 294, 330, 392, 440, 494, 587],
  },
};
export default cyberSamuraiTheme;
