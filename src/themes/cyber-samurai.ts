import type { ThemePlugin } from "./types";

const cyber_samurai_theme: ThemePlugin = {
  id: "cyber-samurai", name: "Кибер-Самурай ULTRA+", category: "games", emoji: "👹",
  previewBg: "linear-gradient(135deg,#09050f 0%,#881337 55%,#f59e0b 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#09050f] via-[#1f0718] to-[#0f172a]",
    headerBg: "bg-[#120410]/95 backdrop-blur-xl text-white border-b-2 border-[#f43f5e]/60",
    accent: "bg-gradient-to-r from-[#f43f5e] to-[#f59e0b]",
    accentText: "text-[#fde047]",
    accentGlow: "shadow-[0_0_40px_rgba(244,63,94,0.7),0_0_70px_rgba(245,158,11,0.35)]",
    cardBg: "bg-[#140714]/85 backdrop-blur-md",
    cardBorder: "border-[#f43f5e]/50",
    textPrimary: "text-[#fff1f2]",
    textSecondary: "text-[#fda4af]",
    tableHeaderBg: "bg-gradient-to-r from-[#f43f5e]/30 via-[#f59e0b]/20 to-[#f43f5e]/30",
    tableRowHover: "hover:bg-[#f43f5e]/15",
    tableRowActive: "tv-cs-active-row bg-gradient-to-r from-[#f43f5e]/35 via-[#f59e0b]/25 to-[#881337]/30",
    timerBg: "bg-gradient-to-r from-[#e11d48] to-[#d97706]",
    timerBorder: "border-[#fde047]",
    timerText: "text-white",
    tickerBg: "bg-[#190512]",
    tickerText: "text-[#fde047]",
    glowColor: "rgba(244,63,94,0.32)",
    fontFamily: "font-sans tracking-wide",
    fxClass: "tv-theme-fx--cyber-samurai",
    customCss: `@keyframes csSakura{0%{background-position:10% -10%,45% -15%,78% -5%;opacity:.75}50%{background-position:18% 48%,38% 42%,85% 52%;opacity:1}100%{background-position:8% 108%,48% 112%,74% 105%;opacity:.75}}
@keyframes csSparks{0%{background-position:15% 105%,60% 98%,85% 108%;opacity:.7}50%{background-position:24% 40%,52% 35%,78% 45%;opacity:1}100%{background-position:15% -15%,60% -20%,85% -12%;opacity:.7}}
@keyframes csSlash{0%,100%{opacity:.45;transform:scale(.98)}50%{opacity:.95;transform:scale(1.02)}}
@keyframes csRow{0%,100%{box-shadow:inset 0 0 22px rgba(244,63,94,.35)}50%{box-shadow:inset 0 0 38px rgba(253,224,71,.42)}}
.tv-theme-fx--cyber-samurai{transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform;position:absolute;inset:0;pointer-events:none;z-index:35;overflow:hidden}
[data-quality="1"] .tv-theme-fx--cyber-samurai{display:none!important}
[data-quality="2"] .tv-theme-fx--cyber-samurai{background-image:repeating-linear-gradient(60deg,rgba(244,63,94,.09) 0px,rgba(244,63,94,.09) 1px,transparent 1px,transparent 36px),repeating-linear-gradient(-60deg,rgba(253,224,71,.07) 0px,rgba(253,224,71,.07) 1px,transparent 1px,transparent 36px)}
[data-quality="3"] .tv-theme-fx--cyber-samurai,[data-quality="4"] .tv-theme-fx--cyber-samurai,[data-quality="5"] .tv-theme-fx--cyber-samurai, [data-quality="6"] .tv-theme-fx--cyber-samurai {background-image:radial-gradient(ellipse 4px 2.5px at 16% 24%,#fda4af 75%,transparent),radial-gradient(ellipse 5px 3px at 52% 62%,#f43f5e 75%,transparent),radial-gradient(ellipse 4px 2.5px at 84% 34%,#fbcfe8 75%,transparent),repeating-linear-gradient(60deg,rgba(244,63,94,.06) 0px,rgba(244,63,94,.06) 1px,transparent 1px,transparent 42px);background-size:260px 280px,320px 340px,280px 300px,100% 100%;animation:csSakura 14s ease-in-out infinite}
[data-quality="3"] .tv-cs-active-row,[data-quality="4"] .tv-cs-active-row,[data-quality="5"] .tv-cs-active-row, [data-quality="6"] .tv-cs-active-row {animation:csRow 2.8s ease-in-out infinite}
[data-quality="4"] .tv-theme-fx--cyber-samurai::before,[data-quality="5"] .tv-theme-fx--cyber-samurai::before, [data-quality="6"] .tv-theme-fx--cyber-samurai::before {content:"";position:absolute;inset:0;background-image:radial-gradient(3.5px 3.5px at 22% 58%,#fde047 55%,rgba(245,158,11,.3) 80%,transparent),radial-gradient(4px 4px at 66% 32%,#fb7185 55%,rgba(244,63,94,.3) 80%,transparent),radial-gradient(3px 3px at 88% 74%,#fef08a 55%,transparent);background-size:360px 360px,420px 420px,340px 340px;animation:csSparks 16s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--cyber-samurai::after, [data-quality="6"] .tv-theme-fx--cyber-samurai::after {content:"";position:absolute;inset:0;background-image:linear-gradient(135deg,transparent 46%,rgba(253,224,71,.22) 49.5%,rgba(244,63,94,.28) 50.5%,transparent 54%),radial-gradient(10px 10px at 28% 36%,rgba(255,241,242,.9) 20%,rgba(244,63,94,.4) 55%,transparent),radial-gradient(10px 10px at 74% 66%,rgba(254,249,195,.9) 20%,rgba(245,158,11,.4) 55%,transparent);background-size:100% 100%,560px 560px,620px 620px;animation:csSlash 4.5s ease-in-out infinite}`,
  },
  idle: { bgClass: "bg-gradient-to-br from-[#09050f] via-[#24071a] to-[#0f172a]",
    textClass: "text-[#fde047] font-sans font-black",
    ballClass: "bg-[#f43f5e]/30 border-2 border-[#fde047]",
    phase2: "ПУТЬ КЛИНКА ВЕДЁТ К СТРАЙКУ!",
    cta: "Нанеси молниеносный удар катаной!",
    emoji: "👹" },
  standby: { color: "#f43f5e", rgb: "244,63,94", second: "#fde047", gradient: "from-rose-400 via-red-500 to-amber-400" },
  postGame: {
    bg: "bg-gradient-to-br from-[#09050f] to-[#0f172a]",
    trophy: "⚔️",
    title: "ЧЕСТЬ И СЛАВА СЁГУНУ!",
    subtitle: "ПУТЬ КЛИНКА ПРИВЁЛ К ПОБЕДЕ!",
    winnerBadge: "👹 ВЕРХОВНЫЙ СЁГУН",
    titleClass: "text-[#fde047]",
  },
  banners: {
    border: "#f43f5e", glow: "rgba(244,63,94,0.85)", badge: "👹 NEO-TOKYO BLADE", anim: "spark",
    emojis: { STRIKE: ["⚔️","👹","🌸","🔥"], _any: ["⚔️","🌸"] },
    phrases: { good: ["МОЛНИЕНОСНЫЙ РАЗРЕЗ {NAME}!","ЧЕСТЬ САМУРАЯ! {NAME} ВЫБИЛ ВСЕ КЕГЛИ!"], bad: ["СОХРАНЯЙ ХЛАДНОКРОВИЕ, {NAME} — СЛЕДУЮЩИЙ УДАР БУДЕТ ТОЧНЫМ!"] },
  },
  mascots: [
    { emoji: "👹", anim: "pulse", quotes: ["Клинок Нео-Токио жаждет страйка!","Сконцентрируйся и нанеси решающий удар!"] },
    { emoji: "⚔️", anim: "patrol", quotes: ["Один точный разрез — и все 10 кеглей падут!"] },
  ],
  ballIndicator: { style: "cyber-katanas" },
  audio: {
    leadWave: "sawtooth", subWave: "triangle", fx: "katana_taiko",
    reverbMix: 0.28, rhythmStyle: "action", scale: [294,330,349,440,494,587,659,880],
  },
};
export default cyber_samurai_theme;
