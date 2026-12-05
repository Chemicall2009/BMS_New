import type { ThemePlugin } from "./types";

const gta6_theme: ThemePlugin = {
  id: "gta6", name: "GTA 6 · Вайс-Сити ULTRA+", category: "games", emoji: "🌴",
  previewBg: "linear-gradient(135deg,#190826 0%,#ff2a85 55%,#00f0ff 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#140620] via-[#2b0b3d] to-[#091c2e]",
    headerBg: "bg-[#190826]/95 text-white border-b-2 border-[#ff2a85]",
    accent: "bg-gradient-to-r from-[#ff2a85] to-[#00f0ff]",
    accentText: "text-[#00f0ff]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#1d0a2e]/90",
    cardBorder: "border-[#ff2a85]/50 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#f9a8d4]",
    tableHeaderBg: "bg-[#ff2a85]/20",
    tableRowHover: "hover:bg-[#00f0ff]/15",
    tableRowActive: "bg-[#ff2a85]/25 border-l-4 border-[#00f0ff]",
    timerBg: "bg-[#ff2a85]",
    timerBorder: "border-[#00f0ff]",
    timerText: "text-white",
    tickerBg: "bg-[#2b0b3d]",
    tickerText: "text-[#00f0ff]",
    glowColor: "rgba(255,42,133,0.28)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--gta6",
    customCss: `.tv-theme-fx--gta6{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--gta6{display:none!important}
[data-quality="2"] .tv-theme-fx--gta6{border:3px solid rgba(255,42,133,.55)}
[data-quality="3"] .tv-theme-fx--gta6{border:3px solid rgba(0,240,255,.65);background-image:radial-gradient(22px 2px at 18% 24%,#ff2a85 60%,transparent 75%),radial-gradient(22px 2px at 54% 68%,#00f0ff 60%,transparent 75%),radial-gradient(18px 2px at 84% 32%,#facc15 60%,transparent 75%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--gta6,[data-quality="5"] .tv-theme-fx--gta6,[data-quality="6"] .tv-theme-fx--gta6{border:3px solid rgba(0,240,255,.85);background-image:radial-gradient(24px 2.5px at 14% 20%,#fff 28%,#ff2a85 70%,transparent 78%),radial-gradient(24px 2.5px at 46% 68%,#fff 28%,#00f0ff 70%,transparent 78%),radial-gradient(20px 2px at 78% 28%,#fef08a 32%,#f97316 72%,transparent 80%),radial-gradient(20px 2px at 88% 78%,#fbcfe8 35%,#ec4899 72%,transparent 80%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--gta6::before,[data-quality="5"] .tv-theme-fx--gta6::before,[data-quality="6"] .tv-theme-fx--gta6::before{content:"";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(38px 2.5px at 12% 16%,#fff 22%,#00f0ff 64%,transparent 76%),radial-gradient(34px 2.5px at 30% 42%,#ffe4e6 25%,#ff2a85 66%,transparent 78%),radial-gradient(42px 3px at 48% 66%,#fff 22%,#00f0ff 64%,transparent 76%),radial-gradient(34px 2.5px at 66% 26%,#fef08a 25%,#f97316 66%,transparent 78%),radial-gradient(38px 2.5px at 82% 82%,#fff 22%,#ff2a85 64%,transparent 76%),radial-gradient(30px 2px at 94% 52%,#cffafe 25%,#38bdf8 66%,transparent 78%);background-size:256px 256px;opacity:.65;animation:gtaSpeed 2.6s linear infinite}
[data-quality="5"] .tv-theme-fx--gta6,[data-quality="6"] .tv-theme-fx--gta6{border:4px solid #ff2a85}
[data-quality="5"] .tv-theme-fx--gta6::after,[data-quality="6"] .tv-theme-fx--gta6::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(9px 9px at 16% 24%,#ff2a85 35%,rgba(255,42,133,.18) 68%,transparent 75%),radial-gradient(10px 10px at 36% 70%,#00f0ff 35%,rgba(0,240,255,.18) 68%,transparent 75%),radial-gradient(8px 8px at 56% 18%,#facc15 35%,rgba(250,204,21,.18) 68%,transparent 75%),radial-gradient(10px 10px at 74% 62%,#ec4899 35%,rgba(236,72,153,.18) 68%,transparent 75%),radial-gradient(9px 9px at 90% 34%,#38bdf8 35%,rgba(56,189,248,.18) 68%,transparent 75%);background-size:256px 256px;opacity:.55;animation:gtaBokeh 6.5s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-gta6::after,[data-quality="5"].tv-theme-gta6::after,[data-quality="6"].tv-theme-gta6::after{content:"🌴 VICE CITY · HOT STREAK! 🔥";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#ff2a85,#9333ea,#00f0ff);border:2px solid #fff;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:gtaBanner 18s ease-in-out infinite}
@keyframes gtaSpeed{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}
@keyframes gtaBokeh{0%{transform:translate3d(20px,24px,0)}100%{transform:translate3d(-20px,-24px,0)}}
@keyframes gtaBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%{transform:translate3d(0,0,0);opacity:1}91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
  },
  idle: { bgClass: "bg-gradient-to-br from-[#140620] via-[#2b0b3d] to-[#091c2e]", textClass: "text-[#00f0ff]", ballClass: "bg-white/10 border-2 border-current", emoji: "🌴", phase2: "ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Сделай свой лучший бросок!" },
  standby: { color: "#ff2a85", rgb: "255,42,133", second: "#00f0ff", gradient: "from-pink-500 via-purple-500 to-cyan-400" },
  postGame: { bg: "bg-gradient-to-br from-[#140620] via-[#2b0b3d] to-[#091c2e]", trophy: "🌴", title: "MISSION PASSED! RESPECT +", subtitle: "КОРОЛЬ НОЧНОГО ВАЙС-СИТИ!", winnerBadge: "🌴 VICE CITY LEGEND", titleClass: "text-[#00f0ff]" },
  banners: {
    border: "#ff2a85", glow: "rgba(0,240,255,0.75)", badge: "🌴 GTA 6 · Вайс-Сити ULTRA+", anim: "spark",
    emojis: { STRIKE: ["🌴","🔥","💎","🚗"], _any: ["🌴","⚡"] },
    phrases: { good: ["MISSION PASSED! СТРАЙК ОТ {NAME}!","ЖАРА ВАЙС-СИТИ, {NAME}!","RESPECT +100 ДЛЯ {NAME}!"], bad: ["НОВАЯ ПОПЫТКА В ВАЙС-СИТИ, {NAME}!","ГАЗ В ПОЛ НА СЛЕДУЮЩЕМ БРОСКЕ, {NAME}!"] },
  },
  mascots: [
    { emoji: "🌴", anim: "pulse", quotes: ["MISSION PASSED! СТРАЙК ОТ {NAME}!","RESPECT +100, {NAME}!"] },
  ],
  ballIndicator: { style: "gta-wanted" },
  audio: {
    leadWave: "sawtooth", subWave: "sine", fx: "vice_synth",
    reverbMix: 0.26, rhythmStyle: "synth", scale: [220,262,294,330,392,440,523,659],
  },
};
export default gta6_theme;
