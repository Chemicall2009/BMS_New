import type { ThemePlugin } from "./types";

const pacman_theme: ThemePlugin = {
  id: "pacman", name: "Pac-Man", category: "games",
  genre: "Ретро-аркада", styleLabel: "ULTRA+",
  emoji: "🟡",
  previewBg: "linear-gradient(135deg,#000 0%,#1d4ed8 65%,#facc15 100%)",
  board: {
    bg: "bg-black",
    headerBg: "bg-[#05081c]/95 text-white border-b-2 border-[#2563eb]",
    accent: "bg-[#facc15]",
    accentText: "text-[#facc15]",
    cardBg: "bg-[#05081c]/90",
    cardBorder: "border-[#2563eb] border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#60a5fa]",
    tableHeaderBg: "bg-[#1d4ed8]/30",
    tableRowHover: "hover:bg-[#1d4ed8]/20",
    tableRowActive: "bg-[#facc15]/20 border-l-4 border-[#2563eb]",
    timerBg: "bg-[#2563eb]",
    timerBorder: "border-[#facc15]",
    timerText: "text-[#facc15]",
    tickerBg: "bg-[#05081c]",
    tickerText: "text-[#facc15]",
    glowColor: "rgba(37,99,235,0.28)",
    fontFamily: "font-mono uppercase",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--pacman",
    customCss: `.tv-theme-fx--pacman{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--pacman{display:none!important}
[data-quality="2"] .tv-theme-fx--pacman{border:3px solid #2563eb8c}
[data-quality="3"] .tv-theme-fx--pacman{border:3px solid #facc15a6;background-image:radial-gradient(circle 3px at 18% 24%,#fde047 70%,transparent 80%),radial-gradient(circle 3px at 42% 24%,#fde047 70%,transparent 80%),radial-gradient(circle 3px at 66% 24%,#fde047 70%,transparent 80%),radial-gradient(circle 3px at 90% 24%,#fde047 70%,transparent 80%),linear-gradient(90deg,rgba(37,99,235,.20) 2px,transparent 2px),linear-gradient(rgba(37,99,235,.20) 2px,transparent 2px);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--pacman,[data-quality="5"] .tv-theme-fx--pacman,[data-quality="6"] .tv-theme-fx--pacman{border:3px solid #facc15d9;background-image:radial-gradient(circle 4px at 14% 22%,#fef9c3 62%,#fde047 76%,transparent 84%),radial-gradient(circle 4px at 38% 22%,#fef9c3 62%,#fde047 76%,transparent 84%),radial-gradient(circle 4px at 62% 22%,#fef9c3 62%,#fde047 76%,transparent 84%),radial-gradient(circle 4px at 86% 22%,#fef9c3 62%,#fde047 76%,transparent 84%),linear-gradient(90deg,rgba(37,99,235,.26) 2px,transparent 2px),linear-gradient(rgba(37,99,235,.26) 2px,transparent 2px);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--pacman::before,[data-quality="5"] .tv-theme-fx--pacman::before,[data-quality="6"] .tv-theme-fx--pacman::before{content:"";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 4px at 8% 30%,#fff 55%,#fde047 72%,transparent 82%),radial-gradient(circle 4px at 24% 30%,#fff 55%,#fde047 72%,transparent 82%),radial-gradient(circle 4px at 40% 30%,#fff 55%,#fde047 72%,transparent 82%),radial-gradient(circle 4px at 56% 30%,#fff 55%,#fde047 72%,transparent 82%),radial-gradient(circle 4px at 72% 30%,#fff 55%,#fde047 72%,transparent 82%),radial-gradient(circle 4px at 88% 30%,#fff 55%,#fde047 72%,transparent 82%);background-size:256px 256px;opacity:.62;animation:pacA 3.6s linear infinite}
[data-quality="5"] .tv-theme-fx--pacman,[data-quality="6"] .tv-theme-fx--pacman{border:4px solid #facc15}
[data-quality="5"] .tv-theme-fx--pacman::after,[data-quality="6"] .tv-theme-fx--pacman::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(9px 10px at 16% 62%,#f43f5e 72%,transparent 84%),radial-gradient(9px 10px at 36% 74%,#38bdf8 72%,transparent 84%),radial-gradient(9px 10px at 56% 60%,#fb923c 72%,transparent 84%),radial-gradient(9px 10px at 76% 76%,#f472b6 72%,transparent 84%),radial-gradient(9px 10px at 92% 64%,#a78bfa 72%,transparent 84%);background-size:256px 256px;opacity:.52;animation:pacB 5.4s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-pacman::after,[data-quality="5"].tv-theme-pacman::after,[data-quality="6"].tv-theme-pacman::after{content:"🟡 WAKA-WAKA · STAGE CLEAR! 🍒";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:6px;background:linear-gradient(90deg,#05081c,#1d4ed8,#b45309);border:2px solid #facc15;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:pacBanner 18s ease-in-out infinite}
@keyframes pacA{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}
@keyframes pacB{0%{transform:translate3d(-28px,0,0)}100%{transform:translate3d(28px,0,0)}}
@keyframes pacBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },
  idle: {
    bgClass: "bg-black", textClass: "text-[#facc15]",
    ballClass: "bg-white/15 border-2 border-current",
    emoji: "🟡", phase2: "ПРИГОТОВЬСЯ! ИГРОК 1 — ДОРОЖКА ЖДЁТ!", cta: "Съешь все кегли в лабиринте!",
  },
  standby: { color: "#facc15", rgb: "250,204,21", second: "#2563eb", gradient: "from-yellow-300 via-amber-400 to-blue-600" },
  welcome: {
    title: "READY PLAYER 1! УРОВЕНЬ НАЧАЛСЯ!",
    subtitle: "Собери все кегли в лабиринте и обойди призраков!",
    badge: "🟡 PAC-MAN · ARCADE",
    borderColor: "#facc15",
    glowColor: "rgba(250,204,21,0.8)",
    emojis: ["🟡", "🍒", "👻", "⭐"],
  },
  postGame: { bg: "bg-black", trophy: "🟡", title: "НОВЫЙ РЕКОРД! УРОВЕНЬ ПРОЙДЕН!", subtitle: "ВСЕ ПРИЗРАКИ ПОВЕРЖЕНЫ!", winnerBadge: "🟡 PAC-MASTER", titleClass: "text-[#facc15]" },
  banners: {
    border: "#facc15", glow: "rgba(250,204,21,0.8)", badge: "🟡 Pac-Man", anim: "spark",
    emojis: { STRIKE: ["🟡","🍒","👻","⭐"], SPARE: ["🍒","🟡","✨"], TURKEY: ["👑","🟡","🍒","🏆"], PERFECT: ["👑","💎","🟡","🌟"], FOUL: ["⚠️","🚫"], _any: ["🟡","👻"] },
    phrases: { good: ["АМ-НЯМ! {NAME} СЪЕЛ ВСЕ КЕГЛИ!","БОНУСНАЯ ВИШЕНКА ДЛЯ {NAME}!","ЭНЕРДЖАЙЗЕР АКТИВЕН, {NAME}!"], bad: ["ПРИЗРАК БЛИЗКО, {NAME} — УСКОРЯЙСЯ!","ПОТЕРЯЛ ЖИЗНЬ? ПРОДОЛЖАЙ, {NAME}!"] },
  },
  mascots: [
    { emoji: "🟡", anim: "roll", quotes: ["АМ-НЯМ! {NAME} СЪЕЛ ВСЕ КЕГЛИ!"] },
    { emoji: "👻", anim: "patrol", quotes: ["ПРИЗРАКИ ОХОТЯТСЯ ЗА {NAME}!"] },
  ],
  ballIndicator: {
    style: "pacman-maze",
    custom: {
      frameBg: "bg-black/95",
      frameBorder: "border-[#2563eb]",
      closedCls: "bg-[#facc15] border-white text-black scale-105",
      missCls: "bg-[#05081c] border-[#f43f5e] text-[#fda4af]",
      aimCls: "bg-[#2563eb] border-[#facc15] text-white animate-pulse",
      readyCls: "bg-black border-[#2563eb]/40 text-[#60a5fa]/50",
      closedIcon: "🍒",
      missIcon: "👻",
      aimIcon: "🟡",
      label: "🟡 WAKA",
      labelColor: "text-[#facc15]",
      shape: "rounded-full",
    },
  },
  pinDeck: {
    standFill: "#fef9c3",
    standStroke: "#2563eb",
    stripeColor: "#facc15",
    numberColor: "#05081c",
    fallenFill: "#05081c",
    fallenStroke: "#1d4ed8",
    fallenNumberColor: "#60a5fa",
    deckBorder: "border-[#2563eb]",
    deckGlow: "rgba(37,99,235,0.5)",
    strikeText: "🟡 WAKA-WAKA STRIKE!",
    fallEffect: "sparks",
  },
  audio: {
    leadWave: "square", subWave: "triangle", fx: "pacman_waka", reverbMix: 0.12, rhythmStyle: "arcade", tempoBpm: 138, scale: Array.of(493.88,523.25,622.25,659.25,739.99,783.99,987.77,1046.5),
  },
};
export default pacman_theme;
