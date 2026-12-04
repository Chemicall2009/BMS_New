import type { ThemePlugin } from "./types";

const kill_bill_theme: ThemePlugin = {
  id: "kill-bill", name: "Убить Билла ULTRA+", category: "movies", emoji: "⚔️",
  previewBg: "linear-gradient(135deg,#facc15 0%,#eab308 55%,#09090b 55%,#dc2626 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#facc15] via-[#eab308] to-[#ca8a04]",
    headerBg: "bg-[#09090b]/95 text-[#facc15] border-b-4 border-[#dc2626]",
    accent: "bg-[#dc2626]",
    accentText: "text-[#dc2626]",
    accentGlow: "shadow-[0_6px_0_#09090b,0_0_32px_rgba(220,38,38,0.6)]",
    cardBg: "bg-[#fef9c3]/95",
    cardBorder: "border-[#09090b] border-[3px]",
    textPrimary: "text-[#09090b]",
    textSecondary: "text-[#18181b]",
    tableHeaderBg: "bg-[#09090b] text-[#facc15]",
    tableRowHover: "hover:bg-black/10",
    tableRowActive: "tv-kb-active-row bg-[#dc2626]/25",
    timerBg: "bg-[#dc2626]",
    timerBorder: "border-[#09090b]",
    timerText: "text-white",
    tickerBg: "bg-[#09090b]",
    tickerText: "text-[#facc15]",
    glowColor: "rgba(220,38,38,0.25)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--kill-bill",
    customCss: `@keyframes kbBlood{0%{background-position:12% -10%,48% -18%,82% -12%,0 0;opacity:.85}70%{background-position:12% 58%,48% 64%,82% 52%,0 0;opacity:.95}100%{background-position:12% 110%,48% 115%,82% 108%,0 0;opacity:.25}}
@keyframes kbSlash{0%,100%{opacity:.5;transform:scale(.99)}50%{opacity:1;transform:scale(1.01)}}
@keyframes kbRow{0%,100%{box-shadow:inset 0 0 18px rgba(220,38,38,.35)}50%{box-shadow:inset 0 0 34px rgba(9,9,11,.35)}}
.tv-theme-fx--kill-bill{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--kill-bill{display:none!important}
[data-quality="2"] .tv-theme-fx--kill-bill{background-image:linear-gradient(90deg,rgba(9,9,11,.85) 0px,rgba(9,9,11,.85) 14px,transparent 14px,transparent calc(100% - 14px),rgba(9,9,11,.85) calc(100% - 14px))}
[data-quality="3"] .tv-theme-fx--kill-bill,[data-quality="4"] .tv-theme-fx--kill-bill,[data-quality="5"] .tv-theme-fx--kill-bill, [data-quality="6"] .tv-theme-fx--kill-bill {background-image:radial-gradient(ellipse 4px 10px at 14% 16%,#dc2626 65%,#7f1d1d 92%,transparent),radial-gradient(ellipse 5px 12px at 52% 22%,#b91c1c 65%,#7f1d1d 92%,transparent),radial-gradient(ellipse 4px 10px at 86% 14%,#dc2626 65%,#7f1d1d 92%,transparent),linear-gradient(90deg,rgba(9,9,11,.88) 0px,rgba(9,9,11,.88) 14px,transparent 14px,transparent calc(100% - 14px),rgba(9,9,11,.88) calc(100% - 14px));background-size:320px 380px,380px 420px,340px 360px,100% 100%;animation:kbBlood 10s ease-in infinite}
[data-quality="3"] .tv-kb-active-row,[data-quality="4"] .tv-kb-active-row,[data-quality="5"] .tv-kb-active-row, [data-quality="6"] .tv-kb-active-row {animation:kbRow 2.5s ease-in-out infinite}
[data-quality="4"] .tv-theme-fx--kill-bill::before,[data-quality="5"] .tv-theme-fx--kill-bill::before, [data-quality="6"] .tv-theme-fx--kill-bill::before {content:"";position:absolute;inset:0;background-image:linear-gradient(135deg,transparent 47%,rgba(9,9,11,.22) 49.4%,rgba(220,38,38,.35) 50%,rgba(9,9,11,.22) 50.6%,transparent 53%);animation:kbSlash 3.6s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--kill-bill::after, [data-quality="6"] .tv-theme-fx--kill-bill::after {content:"";position:absolute;inset:0;background-image:linear-gradient(45deg,transparent 47.5%,rgba(255,255,255,.45) 49.7%,rgba(220,38,38,.4) 50.3%,transparent 52.5%),radial-gradient(12px 12px at 20% 35%,rgba(220,38,38,.45) 30%,transparent),radial-gradient(14px 14px at 80% 68%,rgba(220,38,38,.45) 30%,transparent);animation:kbSlash 2.8s ease-in-out infinite}`,
  },
  idle: { bgClass: "bg-[#facc15]",
    textClass: "text-[#09090b] font-black uppercase",
    ballClass: "bg-[#09090b] border-2 border-[#dc2626]",
    phase2: "ВЫХВАТИ КАТАНУ ХАТТОРИ ХАНЗО!",
    cta: "Рассеки все 10 кеглей!",
    emoji: "⚔️" },
  standby: { color: "#facc15", rgb: "250,204,21", second: "#dc2626", gradient: "from-yellow-300 via-amber-400 to-red-600" },
  postGame: {
    bg: "bg-[#facc15]",
    trophy: "⚔️",
    title: "МЕСТЬ СВЕРШИЛАСЬ! ФИНАЛ!",
    subtitle: "МАСТЕР КАТАНЫ НЕ ЗНАЕТ ПОРАЖЕНИЙ!",
    winnerBadge: "⚔️ BLACK MAMBA",
    titleClass: "text-[#facc15]",
  },
  banners: {
    border: "#09090b", glow: "rgba(220,38,38,0.85)", badge: "⚔️ HATTORI HANZO", anim: "spark",
    emojis: { STRIKE: ["⚔️","🩸","🐉","⚡"], _any: ["⚔️","💛"] },
    phrases: { good: ["ОДИН УДАР КАТАНЫ ОТ {NAME}!","ТЕХНИКА {NAME} — ВСЕ 10 ПОВЕРЖЕНЫ!"], bad: ["НЕ ОПУСКАЙ МЕЧ, {NAME} — СЛЕДУЮЩИЙ УДАР РЕШАЮЩИЙ!"] },
  },
  mascots: [
    { emoji: "⚔️", anim: "patrol", quotes: ["Клинок Хаттори Ханзо ждёт удара!"] },
    { emoji: "🐉", anim: "pulse", quotes: ["Десять целей — один бросок!"] },
  ],
  ballIndicator: { style: "killbill-katana" },
  audio: {
    leadWave: "sawtooth", subWave: "triangle", fx: "katana_taiko",
    reverbMix: 0.25, rhythmStyle: "action", scale: [330,392,440,494,587,659,784,988],
  },
};
export default kill_bill_theme;
