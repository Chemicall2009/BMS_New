import type { ThemePlugin } from "./types";

const royal_gold_theme: ThemePlugin = {
  id: "royal-gold", name: "Золото VIP", category: "classic",
  genre: "VIP / Премиум", styleLabel: "ULTRA+",
  emoji: "👑",
  previewBg: "linear-gradient(135deg,#0b0805 0%,#b45309 50%,#fde047 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#0b0805] via-[#1c1306] to-[#0b0805]",
    headerBg: "bg-[#1a1206]/95 text-[#fef3c7] border-b-2 border-amber-400/60",
    accent: "bg-gradient-to-r from-amber-500 to-yellow-300",
    accentText: "text-amber-300",
    cardBg: "bg-[#1a1206]/80",
    cardBorder: "border-amber-400/40 border-2",
    textPrimary: "text-[#fef3c7]",
    textSecondary: "text-amber-200/75",
    tableHeaderBg: "bg-amber-500/15",
    tableRowHover: "hover:bg-amber-400/10",
    tableRowActive: "bg-amber-500/22 border-l-4 border-amber-300",
    timerBg: "bg-amber-500",
    timerBorder: "border-amber-200",
    timerText: "text-[#1c1206]",
    tickerBg: "bg-[#3a2708]",
    tickerText: "text-amber-200",
    glowColor: "rgba(251,191,36,0.20)",
    fontFamily: "font-serif",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--royal-gold",
    customCss: `.tv-theme-royal-gold{background:#0b0805}
.tv-theme-fx--royal-gold{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--royal-gold{display:none!important}
[data-quality="2"] .tv-theme-fx--royal-gold{border:3px solid rgba(251,191,36,.5)}
[data-quality="3"] .tv-theme-fx--royal-gold{border:3px solid rgba(253,224,71,.65);background-image:radial-gradient(3px 3px at 16% 24%,#fbbf24 66%,transparent 78%),radial-gradient(3px 3px at 52% 66%,#f59e0b 66%,transparent 78%),radial-gradient(2.5px 2.5px at 84% 32%,#fde047 66%,transparent 78%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--royal-gold,[data-quality="5"] .tv-theme-fx--royal-gold,[data-quality="6"] .tv-theme-fx--royal-gold{border:3px solid rgba(253,224,71,.65);background-image:radial-gradient(4px 4px at 14% 20%,#fff 30%,#fbbf24 68%,transparent 78%),radial-gradient(3.5px 3.5px at 46% 66%,#fef08a 34%,#f59e0b 70%,transparent 80%),radial-gradient(4px 4px at 78% 28%,#fff 30%,#fde047 68%,transparent 78%),radial-gradient(3px 3px at 88% 78%,#fcd34d 62%,transparent 78%);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--royal-gold::before,[data-quality="5"] .tv-theme-fx--royal-gold::before,[data-quality="6"] .tv-theme-fx--royal-gold::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(2.5px 14px at 10% 18%,#fff 26%,#fde047 64%,transparent 78%),radial-gradient(4px 4px at 28% 58%,#fef3c7 30%,#fbbf24 66%,transparent 78%),radial-gradient(2.5px 16px at 46% 28%,#fff 26%,#f59e0b 64%,transparent 78%),radial-gradient(4.5px 4.5px at 64% 74%,#fef08a 30%,#d97706 66%,transparent 78%),radial-gradient(2.5px 14px at 80% 22%,#fff 26%,#fbbf24 64%,transparent 78%),radial-gradient(3.5px 3.5px at 92% 62%,#fff 30%,#fde047 66%,transparent 78%);background-size:256px 256px;opacity:.62;animation:rgA 4.6s linear infinite}
[data-quality="5"] .tv-theme-fx--royal-gold,[data-quality="6"] .tv-theme-fx--royal-gold{border:4px solid rgba(253,224,71,.65)}
[data-quality="5"] .tv-theme-fx--royal-gold::after,[data-quality="6"] .tv-theme-fx--royal-gold::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(7px 7px at 16% 26%,#fff 24%,#fde047 60%,transparent 74%),radial-gradient(6px 6px at 34% 68%,#fef3c7 28%,#f59e0b 62%,transparent 76%),radial-gradient(7px 7px at 52% 20%,#fff 24%,#fbbf24 60%,transparent 74%),radial-gradient(6px 6px at 70% 62%,#fef08a 28%,#d97706 62%,transparent 76%),radial-gradient(7px 7px at 86% 32%,#fff 24%,#fde047 60%,transparent 74%),radial-gradient(5px 5px at 94% 78%,#fff 28%,#fbbf24 62%,transparent 76%);background-size:256px 256px;opacity:.52;animation:rgB 6.4s linear infinite}
[data-quality="4"].tv-theme-royal-gold::after,[data-quality="5"].tv-theme-royal-gold::after,[data-quality="6"].tv-theme-royal-gold::after{content:"👑 КОРОЛЕВСКИЙ ТУРНИР · VIP 💎";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#78350f,#d97706,#fbbf24);border:2px solid #fef3c7;color:#1c1206;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:rgC 18s ease-in-out infinite}
@keyframes rgA{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes rgB{0%{transform:translate3d(-24px,-18px,0)}100%{transform:translate3d(24px,18px,0)}}
@keyframes rgC{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#0b0805] via-[#1c1306] to-[#0b0805]", textClass: "text-amber-300",
    ballClass: "bg-white/15 border-2 border-current",
    emoji: "👑", phase2: "КОРОЛЕВСКИЙ ЗАЛ ОТКРЫТ!", cta: "Бросок достойный короны!",
  },
  standby: { color: "#fbbf24", rgb: "251,191,36", second: "#fde047", gradient: "from-amber-200 via-yellow-400 to-amber-600" },
  postGame: { bg: "bg-gradient-to-br from-[#0b0805] via-[#1c1306] to-[#0b0805]", trophy: "👑", title: "КОРОЛЕВСКИЙ ТРИУМФ!", subtitle: "КОРОНА И КУБОК — ПОБЕДИТЕЛЮ!", winnerBadge: "👑 ЕГО ВЕЛИЧЕСТВО", titleClass: "text-amber-300" },
  banners: {
    border: "#fbbf24", glow: "rgba(251,191,36,0.75)", badge: "👑 Золото VIP", anim: "spark",
    emojis: { STRIKE: ["👑","💎","✨","🏆"], SPARE: ["💎","✨","👑"], TURKEY: ["👑","🏆","💎","🔥"], PERFECT: ["👑","💎","🌟","🏆"], FOUL: ["⚠️","🚫"], _any: ["👑","💎"] },
    phrases: { good: ["КОРОЛЕВСКИЙ БРОСОК {NAME}!","БРИЛЛИАНТОВЫЙ СТРАЙК, {NAME}!","ЗОЛОТОЙ ТРИУМФ, {NAME}!"], bad: ["УДАЧА БЛАГОВОЛИТ КОРОЛЯМ, {NAME}!","СЛЕДУЮЩИЙ БРОСОК — ЗОЛОТОЙ, {NAME}!"] },
  },
  mascots: [
    { emoji: "👑", anim: "pulse", quotes: ["КОРОЛЕВСКИЙ БРОСОК {NAME}!","ВАШ ВЫХОД, ВЕЛИЧЕСТВО {NAME}!"] },
    { emoji: "💎", anim: "float", quotes: ["БРИЛЛИАНТ ДЛЯ {NAME}!"] },
  ],
  ballIndicator: {
    style: "royal-crest",
    custom: {
      frameBg: "bg-[#1a1206]/95",
      frameBorder: "border-[#fbbf24]",
      closedCls: "bg-gradient-to-br from-[#fbbf24] to-[#d97706] border-[#fef3c7] text-[#1c1206] scale-105",
      missCls: "bg-[#0b0805] border-amber-800 text-amber-500",
      aimCls: "bg-[#78350f] border-[#fde047] text-[#fef3c7] animate-pulse",
      readyCls: "bg-[#140d04] border-amber-500/35 text-amber-200/45",
      closedIcon: "👑",
      missIcon: "⚜️",
      aimIcon: "💎",
      label: "👑 VIP",
      labelColor: "text-[#fde047]",
      shape: "rounded-full",
    },
  },
  audio: {
    leadWave: "triangle", subWave: "sine", fx: "royal_brass", reverbMix: 0.26, rhythmStyle: "royal", tempoBpm: 100, scale: Array.of(261.63,329.63,392.0,493.88,523.25,659.25,783.99,987.77),
  },
};
export default royal_gold_theme;
