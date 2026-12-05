import type { ThemePlugin } from "./types";

const mortal_kombat_theme: ThemePlugin = {
  id: "mortal-kombat", name: "Mortal Kombat · Турнир ULTRA+", category: "games", emoji: "🐉",
  previewBg: "linear-gradient(135deg,#090505 0%,#991b1b 55%,#f59e0b 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#090404] via-[#260707] to-[#120704]",
    headerBg: "bg-[#140505]/95 text-amber-100 border-b-2 border-red-600",
    accent: "bg-gradient-to-r from-red-600 to-amber-500",
    accentText: "text-amber-400",
    accentGlow: "shadow-none",
    cardBg: "bg-[#1a0707]/90",
    cardBorder: "border-red-600/55 border-2",
    textPrimary: "text-amber-50",
    textSecondary: "text-red-300/80",
    tableHeaderBg: "bg-red-600/20",
    tableRowHover: "hover:bg-amber-500/15",
    tableRowActive: "bg-red-600/25 border-l-4 border-amber-400",
    timerBg: "bg-red-600",
    timerBorder: "border-amber-300",
    timerText: "text-white",
    tickerBg: "bg-[#2b0808]",
    tickerText: "text-amber-300",
    glowColor: "rgba(220,38,38,0.28)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--mortal-kombat",
    customCss: `.tv-theme-fx--mortal-kombat{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--mortal-kombat{display:none!important}
[data-quality="2"] .tv-theme-fx--mortal-kombat{border:3px solid rgba(220,38,38,.55)}
[data-quality="3"] .tv-theme-fx--mortal-kombat{border:3px solid rgba(245,158,11,.65);background-image:radial-gradient(3px 14px at 18% 24%,#f59e0b 55%,#dc2626 75%,transparent),radial-gradient(3px 14px at 54% 68%,#ef4444 55%,#991b1b 75%,transparent),radial-gradient(3px 12px at 84% 32%,#fbbf24 55%,#ea580c 75%,transparent);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--mortal-kombat,[data-quality="5"] .tv-theme-fx--mortal-kombat,[data-quality="6"] .tv-theme-fx--mortal-kombat{border:3px solid rgba(239,68,68,.85);background-image:radial-gradient(3.5px 18px at 14% 20%,#fef08a 28%,#ef4444 70%,transparent 78%),radial-gradient(3.5px 18px at 46% 68%,#fff 28%,#f59e0b 70%,transparent 78%),radial-gradient(3px 16px at 78% 28%,#fde047 32%,#dc2626 72%,transparent 80%),radial-gradient(3px 16px at 88% 78%,#fb923c 35%,#b91c1c 72%,transparent 80%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--mortal-kombat::before,[data-quality="5"] .tv-theme-fx--mortal-kombat::before,[data-quality="6"] .tv-theme-fx--mortal-kombat::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(4px 26px at 10% 18%,#fff 22%,#f59e0b 55%,#dc2626 78%,transparent),radial-gradient(3.5px 22px at 28% 58%,#fef08a 25%,#ef4444 65%,transparent 80%),radial-gradient(4.5px 28px at 46% 28%,#fff 22%,#fbbf24 55%,#b91c1c 78%,transparent),radial-gradient(3.5px 22px at 64% 74%,#fde047 25%,#ea580c 65%,transparent 80%),radial-gradient(4px 26px at 80% 22%,#fff 22%,#f59e0b 55%,#dc2626 78%,transparent),radial-gradient(3.5px 20px at 92% 62%,#fef08a 25%,#ef4444 65%,transparent 80%);background-size:256px 256px;opacity:.65;animation:mkFlame 3.2s linear infinite}
[data-quality="5"] .tv-theme-fx--mortal-kombat,[data-quality="6"] .tv-theme-fx--mortal-kombat{border:4px solid #f59e0b}
[data-quality="5"] .tv-theme-fx--mortal-kombat::after,[data-quality="6"] .tv-theme-fx--mortal-kombat::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(26px 2.5px at 14% 24%,#fff 25%,#f59e0b 65%,transparent 76%),radial-gradient(24px 2.5px at 32% 68%,#fef08a 28%,#ef4444 68%,transparent 78%),radial-gradient(28px 3px at 50% 18%,#fff 25%,#dc2626 65%,transparent 76%),radial-gradient(24px 2.5px at 68% 62%,#fde047 28%,#f97316 68%,transparent 78%),radial-gradient(26px 2.5px at 84% 30%,#fff 25%,#f59e0b 65%,transparent 76%),radial-gradient(22px 2px at 94% 78%,#fef08a 28%,#ef4444 68%,transparent 78%);background-size:256px 256px;opacity:.55;animation:mkClaws 3.6s linear infinite}
[data-quality="4"].tv-theme-mortal-kombat::after,[data-quality="5"].tv-theme-mortal-kombat::after,[data-quality="6"].tv-theme-mortal-kombat::after{content:"🐉 FINISH HIM! · FATALITY! 🔥";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#7f1d1d,#dc2626,#d97706);border:2px solid #fde047;color:#fef3c7;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:mkBanner 18s ease-in-out infinite}
@keyframes mkFlame{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes mkClaws{0%{transform:translate3d(-64px,32px,0)}100%{transform:translate3d(0,-32px,0)}}
@keyframes mkBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%{transform:translate3d(0,0,0);opacity:1}91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },
  idle: { bgClass: "bg-gradient-to-br from-[#090404] via-[#260707] to-[#120704]", textClass: "text-amber-400", ballClass: "bg-white/10 border-2 border-current", emoji: "🐉", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#dc2626", rgb: "220,38,38", second: "#f59e0b", gradient: "from-red-600 via-orange-600 to-amber-400" },
  postGame: { bg: "bg-gradient-to-br from-[#090404] via-[#260707] to-[#120704]", trophy: "🐉", title: "FLAWLESS VICTORY!", subtitle: "ЧИСТАЯ ПОБЕДА В СМЕРТЕЛЬНОЙ БИТВЕ!", winnerBadge: "🐉 ЧЕМПИОН ТУРНИРА", titleClass: "text-amber-400" },
  banners: {
    border: "#dc2626", glow: "rgba(245,158,11,0.75)", badge: "🐉 Mortal Kombat · ULTRA+", anim: "spark",
    emojis: { STRIKE: ["🐉","🔥","⚔️","💀"], _any: ["🐉","🔥"] },
    phrases: { good: ["FATALITY! ЧИСТЫЙ СТРАЙК ОТ {NAME}!","FLAWLESS VICTORY, {NAME}!","СОКРУШИТЕЛЬНЫЙ УДАР ОТ {NAME}!"], bad: ["ROUND 2 — FIGHT, {NAME}!","СОБЕРИСЬ И ДОБЕЙ КЕГЛИ, {NAME}!"] },
  },
  mascots: [
    { emoji: "🐉", anim: "pulse", quotes: ["FATALITY! СТРАЙК ОТ {NAME}!","FLAWLESS VICTORY, {NAME}!"] },
  ],
  ballIndicator: { style: "mk-dragon" },
  audio: {
    leadWave: "sawtooth", subWave: "sine", fx: "mk_gong",
    reverbMix: 0.28, rhythmStyle: "action", scale: [220,247,262,330,349,440,494,523],
  },
};
export default mortal_kombat_theme;
