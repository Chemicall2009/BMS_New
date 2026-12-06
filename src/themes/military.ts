import type { ThemePlugin } from "./types";

const military_theme: ThemePlugin = {
  id: "military", name: "Милитари", category: "sport",
  genre: "Милитари / Спецназ", styleLabel: "ULTRA+",
  emoji: "🎖️",
  previewBg: "linear-gradient(135deg,#141811 0%,#3f6212 50%,#a3e635 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#141811] via-[#1f2618] to-[#11150e]",
    headerBg: "bg-[#283618]/95 text-[#ecfccb] border-b-2 border-[#84cc16]",
    accent: "bg-gradient-to-r from-[#4d7c0f] to-[#a3e635]",
    accentText: "text-[#a3e635]",
    cardBg: "bg-[#22291b]/90",
    cardBorder: "border-[#65a30d]/60 border-2",
    textPrimary: "text-[#f7fee7]",
    textSecondary: "text-[#bef264]",
    tableHeaderBg: "bg-[#3f6212]/60",
    tableRowHover: "hover:bg-[#84cc16]/15",
    tableRowActive: "bg-[#65a30d]/35 border-l-4 border-[#bef264]",
    timerBg: "bg-[#4d7c0f]",
    timerBorder: "border-[#bef264]",
    timerText: "text-[#f7fee7]",
    tickerBg: "bg-[#141811]",
    tickerText: "text-[#a3e635]",
    glowColor: "rgba(132,204,22,0.22)",
    fontFamily: "font-mono uppercase",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--military",
    customCss: `.tv-theme-military{background:#141811}
.tv-theme-fx--military{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--military{display:none!important}
[data-quality="2"] .tv-theme-fx--military{border:3px solid rgba(132,204,22,.5)}
[data-quality="3"] .tv-theme-fx--military{border:3px solid rgba(163,230,53,.65);background-image:linear-gradient(rgba(132,204,22,.10) 1px,transparent 1px),linear-gradient(90deg,rgba(132,204,22,.10) 1px,transparent 1px),radial-gradient(circle 6px at 50% 50%,transparent 62%,rgba(163,230,53,.35) 70%,transparent 78%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--military,[data-quality="5"] .tv-theme-fx--military,[data-quality="6"] .tv-theme-fx--military{border:3px solid rgba(163,230,53,.65);background-image:linear-gradient(rgba(132,204,22,.13) 1px,transparent 1px),linear-gradient(90deg,rgba(132,204,22,.13) 1px,transparent 1px),radial-gradient(circle 8px at 50% 50%,transparent 60%,rgba(163,230,53,.45) 68%,transparent 78%);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--military::before,[data-quality="5"] .tv-theme-fx--military::before,[data-quality="6"] .tv-theme-fx--military::before{content:"";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:linear-gradient(78deg,transparent 44%,rgba(163,230,53,.42) 49%,rgba(190,242,100,.62) 50%,rgba(163,230,53,.42) 51%,transparent 56%),radial-gradient(3px 3px at 22% 34%,#bef264 62%,transparent 78%),radial-gradient(3px 3px at 68% 62%,#a3e635 62%,transparent 78%);background-size:256px 256px;opacity:.62;animation:mlA 4.6s linear infinite}
[data-quality="5"] .tv-theme-fx--military,[data-quality="6"] .tv-theme-fx--military{border:4px solid rgba(163,230,53,.65)}
[data-quality="5"] .tv-theme-fx--military::after,[data-quality="6"] .tv-theme-fx--military::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(4px 4px at 16% 26%,#fef08a 40%,#84cc16 66%,transparent 78%),radial-gradient(3px 12px at 34% 68%,#bef264 40%,#4d7c0f 66%,transparent 78%),radial-gradient(12px 3px at 52% 20%,#fef08a 40%,#65a30d 66%,transparent 78%),radial-gradient(4px 4px at 70% 62%,#a3e635 40%,#3f6212 66%,transparent 78%),radial-gradient(3px 12px at 86% 32%,#bef264 40%,#4d7c0f 66%,transparent 78%),radial-gradient(10px 2.5px at 94% 78%,#fef08a 40%,#84cc16 66%,transparent 78%);background-size:256px 256px;opacity:.52;animation:mlB 6.4s linear infinite}
[data-quality="4"].tv-theme-military::after,[data-quality="5"].tv-theme-military::after,[data-quality="6"].tv-theme-military::after{content:"🎖️ ЦЕЛЬ ПОРАЖЕНА · ЗАДАЧА ВЫПОЛНЕНА! 🎯";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:6px;background:linear-gradient(90deg,#141811,#3f6212,#4d7c0f);border:2px solid #a3e635;color:#f7fee7;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:mlC 18s ease-in-out infinite}
@keyframes mlA{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}
@keyframes mlB{0%{transform:translate3d(-40px,40px,0)}100%{transform:translate3d(0,-16px,0)}}
@keyframes mlC{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#141811] via-[#1f2618] to-[#11150e]", textClass: "text-[#a3e635]",
    ballClass: "bg-white/15 border-2 border-current",
    emoji: "🎖️", phase2: "РАДАР АКТИВЕН — ЦЕЛЬ НА ДОРОЖКЕ!", cta: "Точный залп по всем десяти!",
  },
  standby: { color: "#84cc16", rgb: "132,204,22", second: "#bef264", gradient: "from-lime-300 via-green-500 to-green-700" },
  postGame: { bg: "bg-gradient-to-br from-[#141811] via-[#1f2618] to-[#11150e]", trophy: "🎖️", title: "БОЕВАЯ ЗАДАЧА ВЫПОЛНЕНА!", subtitle: "ВСЕ ЦЕЛИ ПОРАЖЕНЫ ТОЧНО В СРОК!", winnerBadge: "🎖️ ОТЛИЧНИК БОЕВОЙ", titleClass: "text-[#bef264]" },
  banners: {
    border: "#84cc16", glow: "rgba(132,204,22,0.8)", badge: "🎖️ Милитари", anim: "spark",
    emojis: { STRIKE: ["🎖️","🪖","🎯","💥"], SPARE: ["🎯","🪖","✨"], TURKEY: ["👑","🎖️","🎯","🏆"], PERFECT: ["👑","💎","🎖️","🌟"], FOUL: ["⚠️","🚫"], _any: ["🎖️","🪖"] },
    phrases: { good: ["ТОЧНО В ЦЕЛЬ! ЗАДАЧА ВЫПОЛНЕНА, {NAME}!","ОТЛИЧНАЯ СТРЕЛЬБА, БОЕЦ {NAME}!","ПРЯМОЕ ПОПАДАНИЕ, {NAME}!"], bad: ["ПОПРАВКА НА ВЕТЕР, {NAME}!","ПЕРЕЗАРЯДКА И ПОВТОРНЫЙ ЗАЛП, {NAME}!"] },
  },
  mascots: [
    { emoji: "🎖️", anim: "salute", quotes: ["ТОЧНО В ЦЕЛЬ, {NAME}!","ОГОНЬ ПО ГОТОВНОСТИ, {NAME}!"] },
    { emoji: "🎯", anim: "pulse", quotes: ["ЦЕЛЬ ЗАХВАЧЕНА, {NAME}!"] },
  ],
  ballIndicator: {
    style: "military-radar",
    custom: {
      frameBg: "bg-[#1a2216]/95",
      frameBorder: "border-[#65a30d]",
      closedCls: "bg-gradient-to-br from-[#4d7c0f] to-[#a3e635] border-[#bef264] text-[#f7fee7] scale-105",
      missCls: "bg-[#141811] border-[#3f6212] text-[#bef264]",
      aimCls: "bg-[#3f6212] border-[#a3e635] text-[#fef08a] animate-pulse",
      readyCls: "bg-[#0e120b] border-[#65a30d]/40 text-[#a3e635]/40",
      closedIcon: "🎖️",
      missIcon: "💀",
      aimIcon: "🎯",
      label: "🪖 РУБЕЖ",
      labelColor: "text-[#a3e635]",
      shape: "rounded-full",
    },
  },
  audio: {
    leadWave: "sawtooth", subWave: "triangle", fx: "tank_cannon", reverbMix: 0.16, rhythmStyle: "action", tempoBpm: 116, scale: Array.of(220.0,261.63,293.66,329.63,392.0,440.0,523.25,659.25),
  },
};
export default military_theme;
