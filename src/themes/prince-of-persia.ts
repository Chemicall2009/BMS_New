/**
 * ═══ ТЕМА BoWSys v5.33+ · «Принц Персии» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const prince_of_persia_theme: ThemePlugin = {
  id: "prince-of-persia", name: "Принц Персии", category: "games",
  genre: "Приключения", styleLabel: "ULTRA+", emoji: "⏳",
  previewBg: "linear-gradient(135deg,#231206 0%,#92400e 55%,#0d9488 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#231206] via-[#3d210b] to-[#0f2e2a]",
    headerBg: "bg-[#231206]/95 text-amber-50 border-b-2 border-amber-500/50",
    accent: "bg-gradient-to-r from-[#f59e0b] to-[#0d9488]",
    accentText: "text-[#fcd34d]",
    cardBg: "bg-[#3d210b]/90",
    cardBorder: "border-amber-500/45 border-2",
    textPrimary: "text-amber-50",
    textSecondary: "text-[#fcd34d]/85",
    tableHeaderBg: "bg-[#92400e]/50",
    tableRowHover: "hover:bg-amber-400/12",
    tableRowActive: "bg-[#f59e0b]/25 border-l-4 border-[#2dd4bf]",
    timerBg: "bg-[#d97706]",
    timerBorder: "border-[#2dd4bf]",
    timerText: "text-white",
    tickerBg: "bg-[#231206]",
    tickerText: "text-[#fcd34d]",
    glowColor: "rgba(245,158,11,0.25)",
    fontFamily: "font-serif font-bold",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--prince-of-persia",
    customCss: `.tv-theme-prince-of-persia{background:#231206}
.tv-theme-prince-of-persia td[data-active-frame="true"]{background:rgba(245,158,11,.16);box-shadow:inset 0 0 0 1.5px rgba(45,212,191,.65)}
.tv-theme-prince-of-persia [data-pin-state="fallen"]{animation:popPinSand .48s ease-out 1}
.tv-theme-fx--prince-of-persia{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--prince-of-persia{display:none!important}
[data-quality="2"] .tv-theme-fx--prince-of-persia{border:3px solid rgba(245,158,11,.55)}
[data-quality="3"] .tv-theme-fx--prince-of-persia{border:3px solid rgba(252,211,77,.65);background-image:radial-gradient(3px 3px at 14% 22%,#fcd34d 75%,transparent),radial-gradient(3.5px 3.5px at 46% 58%,#fbbf24 75%,transparent),radial-gradient(3px 3px at 80% 34%,#fde68a 75%,transparent);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--prince-of-persia,[data-quality="5"] .tv-theme-fx--prince-of-persia,[data-quality="6"] .tv-theme-fx--prince-of-persia{border:3px solid rgba(245,158,11,.85);background-image:radial-gradient(3px 3px at 14% 22%,#fcd34d 75%,transparent),radial-gradient(3.5px 3.5px at 46% 58%,#fbbf24 75%,transparent),radial-gradient(3px 3px at 80% 34%,#fde68a 75%,transparent);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--prince-of-persia::before,[data-quality="5"] .tv-theme-fx--prince-of-persia::before,[data-quality="6"] .tv-theme-fx--prince-of-persia::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3.5px 12px at 14% 20%,#fef3c7 30%,#f59e0b 72%,transparent),radial-gradient(4px 4px at 42% 58%,#fff 30%,#fcd34d 72%,transparent),radial-gradient(3.5px 14px at 72% 30%,#fef3c7 30%,#d97706 72%,transparent),radial-gradient(4px 4px at 88% 76%,#fff 30%,#fbbf24 72%,transparent);background-size:256px 256px;opacity:.68;animation:popSandsFall 4.2s linear infinite}
[data-quality="5"] .tv-theme-fx--prince-of-persia,[data-quality="6"] .tv-theme-fx--prince-of-persia{border:4px solid #2dd4bf}
[data-quality="5"] .tv-theme-fx--prince-of-persia::after,[data-quality="6"] .tv-theme-fx--prince-of-persia::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 10px at 24% 38%,#ccfbf1 25%,rgba(45,212,191,.45) 60%,transparent),radial-gradient(circle 10px at 76% 62%,#fef3c7 25%,rgba(245,158,11,.45) 60%,transparent);background-size:256px 256px;opacity:.55;animation:popDaggerGlow 6s ease-in-out infinite alternate}
[data-quality="5"].tv-theme-prince-of-persia::after,[data-quality="6"].tv-theme-prince-of-persia::after{content:"⏳ ПЕСКИ ВРЕМЕНИ · КИНЖАЛ СУДЬБЫ! 🗡️";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#78350f,#b45309,#0d9488);border:2px solid #fcd34d;color:#fffbeb;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:popBanner 18s ease-in-out infinite}
@keyframes popSandsFall{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes popDaggerGlow{0%{transform:translate3d(-24px,18px,0)}100%{transform:translate3d(24px,-18px,0)}}
@keyframes popBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes popPinSand{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(4px,-5px,0) rotate(14deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(10deg) scale(.75);opacity:.38}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#231206] via-[#3d210b] to-[#0f2e2a]", textClass: "text-[#fcd34d] font-serif", ballClass: "bg-[#d97706]/30 border-2 border-[#2dd4bf]",
    emoji: "⏳", phase2: "ПЕСКИ ВРЕМЕНИ ЖДУТ!", cta: "Переверни песочные часы и выбей страйк!",
  },
  standby: { color: "#f59e0b", rgb: "245,158,11", second: "#2dd4bf", gradient: "from-amber-300 via-yellow-500 to-teal-400" },
  welcome: {
    title: "ДВОРЕЦ ВАВИЛОНА · ВРЕМЯ ИСПЫТАНИЙ!",
    subtitle: "Кинжал Времени заряжен · Покори все 10 кеглей!",
    badge: "⏳ ПЕСКИ ВРЕМЕНИ",
    borderColor: "#f59e0b",
    glowColor: "rgba(45,212,191,0.7)",
    emojis: ["⏳","🗡️","🏜️","👑"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#231206] via-[#3d210b] to-[#0f2e2a]",
    trophy: "⏳",
    title: "ПЕСКИ ВРЕМЕНИ ПОКОРЕНЫ!",
    subtitle: "СУЛТАН ВАВИЛОНА ПРИВЕТСТВУЕТ!",
    winnerBadge: "🗡️ ПРИНЦ ВАВИЛОНА",
    titleClass: "text-[#fcd34d]",
  },
  banners: {
    border: "#f59e0b", glow: "rgba(245,158,11,0.85)", badge: "⏳ Принц Персии ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#231206] via-[#78350f] to-[#115e59]",
      border: "border-[#fcd34d]",
      text: "text-amber-50",
      font: "font-serif font-black tracking-wide",
    },
    emojis: {
      STRIKE: ["⏳","🗡️","🏜️","✨","💥"],
      DOUBLE: ["⏳","🗡️","✨"],
      TRIPLE: ["👑","⏳","🗡️","🔥"],
      TURKEY: ["👑","⏳","🗡️","🏜️","🔥"],
      QUAD: ["🗡️","👑","⏳","💎"],
      FIVE_PLUS: ["🌟","👑","⏳","🗡️"],
      PERFECT: ["👑","⏳","🗡️","🏆","💎"],
      SPARE: ["🗡️","✨","⏳","🏜️"],
      SPLIT: ["🏜️","🗡️","⏳"],
      FOUL: ["⚠️","🚫","⏳"],
      GUTTER: ["🌪️","🏜️","⏳"],
      MISS: ["🏜️","💨","⏳"],
      PLAYER_JOINED: ["🗡️","⏳","🏜️","✨"],
      PLAYER_LEFT: ["👋","⏳","🏜️"],
      PLAYER_ELIMINATED: ["🌑","⏳","🗡️"],
      PLAYER_LIFE_LOST: ["💔","⏳","⚠️"],
      _any: ["⏳","🗡️","✨"],
    },
    phrases: {
      good: ["КИНЖАЛ ВРЕМЕНИ! {NAME} ОСТАНОВИЛ ВСЕ 10!","ПЕСКИ ПОКОРНЫ {NAME}!","ЦАРСКИЙ УДАР ПРИНЦА {NAME}!"],
      bad: ["ВРЕМЯ НЕ ЖДЁТ, {NAME} — ДЕЙСТВУЙ!","ПЕРЕВЕРНИ ПЕСОЧНЫЕ ЧАСЫ НА СЛЕДУЮЩЕМ ХОДУ, {NAME}!"],
      welcome: ["ДОБРО ПОЖАЛОВАТЬ ВО ДВОРЕЦ ВАВИЛОНА, {NAME}!","НОВЫЙ ГЕРОЙ ВСТУПАЕТ В ИГРУ — {NAME}!"],
      farewell: ["СЛАВА И ПОЧЁТ, {NAME} · ДО НОВОГО ПУТЕШЕСТВИЯ!","ЛЕГЕНДА О {NAME} ОСТАНЕТСЯ В ПЕСКАХ ВРЕМЕНИ!"],
      eliminated: ["ПЕСКИ ВРЕМЕНИ ДЛЯ {NAME} ИСТЕКЛИ — ДОСТОЙНАЯ ИГРА!","{NAME} ПОКИДАЕТ ДВОРЕЦ ИСПЫТАНИЙ!"],
    },
  },
  mascots: [
    { emoji: "⏳", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23231206%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L36%2080%20H84%20L96%20114%20Z%22%20fill%3D%22%2378350f%22%20stroke%3D%22%232dd4bf%22%20stroke-width%3D%222%22%2F%3E%20%3Cpolygon%20points%3D%2248%2C80%2060%2C96%2072%2C80%22%20fill%3D%22%230d9488%22%2F%3E%20%3Crect%20x%3D%2244%22%20y%3D%2234%22%20width%3D%2232%22%20height%3D%2244%22%20rx%3D%2214%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%23231206%22%20stroke-width%3D%222%22%2F%3E%20%3Cpath%20d%3D%22M36%2044%20Q60%2018%2084%2044%20L80%2050%20H40%20Z%22%20fill%3D%22%23b45309%22%20stroke%3D%22%23fcd34d%22%20stroke-width%3D%222%22%2F%3E%20%3Cpath%20d%3D%22M36%2044%20L22%2058%20L30%2064%20L40%2048%20Z%22%20fill%3D%22%230d9488%22%2F%3E%20%3Ccircle%20cx%3D%2252%22%20cy%3D%2254%22%20r%3D%223%22%20fill%3D%22%23231206%22%2F%3E%20%3Ccircle%20cx%3D%2268%22%20cy%3D%2254%22%20r%3D%223%22%20fill%3D%22%23231206%22%2F%3E%20%3Cpath%20d%3D%22M51%2067%20Q60%2073%2069%2067%22%20fill%3D%22none%22%20stroke%3D%22%2378350f%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%20%3Cpolygon%20points%3D%2290%2C26%2098%2C66%2086%2C66%22%20fill%3D%22%232dd4bf%22%20stroke%3D%22%23fef3c7%22%20stroke-width%3D%221.5%22%2F%3E%20%3Crect%20x%3D%2284%22%20y%3D%2266%22%20width%3D%2216%22%20height%3D%224%22%20rx%3D%222%22%20fill%3D%22%23f59e0b%22%2F%3E%20%3Crect%20x%3D%2290%22%20y%3D%2270%22%20width%3D%224%22%20height%3D%2212%22%20rx%3D%222%22%20fill%3D%22%23fcd34d%22%2F%3E%20%3C%2Fsvg%3E", anim: "float", quotes: ["Пески времени утекают, {NAME} — бросай!","Пора перевернуть часы удачи, {NAME}!"] },
    { emoji: "🗡️", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%230f2e2a%22%20stroke%3D%22%232dd4bf%22%20stroke-width%3D%224.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2252%22%20r%3D%2230%22%20fill%3D%22%232dd4bf%22%20opacity%3D%220.16%22%2F%3E%20%3Cpolygon%20points%3D%2260%2C14%2070%2C58%2050%2C58%22%20fill%3D%22%235eead4%22%20stroke%3D%22%23fef3c7%22%20stroke-width%3D%222%22%2F%3E%20%3Cellipse%20cx%3D%2260%22%20cy%3D%2242%22%20rx%3D%224%22%20ry%3D%2212%22%20fill%3D%22%23f59e0b%22%2F%3E%20%3Cpath%20d%3D%22M38%2058%20Q60%2066%2082%2058%20L78%2065%20Q60%2071%2042%2065%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fef3c7%22%20stroke-width%3D%221.8%22%2F%3E%20%3Crect%20x%3D%2255%22%20y%3D%2265%22%20width%3D%2210%22%20height%3D%2224%22%20rx%3D%223%22%20fill%3D%22%2378350f%22%20stroke%3D%22%23fcd34d%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2295%22%20r%3D%227%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%232dd4bf%22%20stroke-width%3D%222%22%2F%3E%20%3C%2Fsvg%3E", anim: "patrol", quotes: ["Кинжал Времени указывает на страйк, {NAME}!"] },
    { emoji: "🏜️", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23231206%22%20stroke%3D%22%23fcd34d%22%20stroke-width%3D%224.5%22%2F%3E%20%3Crect%20x%3D%2234%22%20y%3D%2222%22%20width%3D%2252%22%20height%3D%228%22%20rx%3D%224%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fef3c7%22%20stroke-width%3D%221.8%22%2F%3E%20%3Crect%20x%3D%2234%22%20y%3D%2290%22%20width%3D%2252%22%20height%3D%228%22%20rx%3D%224%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fef3c7%22%20stroke-width%3D%221.8%22%2F%3E%20%3Cpath%20d%3D%22M40%2030%20L57%2060%20L40%2090%20H80%20L63%2060%20L80%2030%20Z%22%20fill%3D%22%23115e59%22%20fill-opacity%3D%220.55%22%20stroke%3D%22%232dd4bf%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2246%2C42%2074%2C42%2060%2C58%22%20fill%3D%22%23fcd34d%22%2F%3E%20%3Cline%20x1%3D%2260%22%20y1%3D%2258%22%20x2%3D%2260%22%20y2%3D%2286%22%20stroke%3D%22%23fcd34d%22%20stroke-width%3D%222.5%22%20stroke-dasharray%3D%223%202%22%2F%3E%20%3Cpolygon%20points%3D%2244%2C88%2076%2C88%2060%2C74%22%20fill%3D%22%23f59e0b%22%2F%3E%20%3C%2Fsvg%3E", anim: "pulse", quotes: ["Сокровища Вавилона ждут тебя, {NAME}!"] },
  ],
  ballIndicator: {
    style: "persia-hourglass",
    custom: {
      frameBg: "bg-[#231206]/95",
      frameBorder: "border-amber-500",
      closedCls: "bg-gradient-to-br from-[#f59e0b] to-[#0d9488] border-[#fef3c7] text-white scale-105",
      missCls: "bg-stone-950 border-amber-950 text-amber-500",
      aimCls: "bg-[#451a03] border-[#2dd4bf] text-[#5eead4] animate-pulse",
      readyCls: "bg-[#1c0e05] border-amber-500/40 text-amber-200/55",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-[#f59e0b] to-[#0d9488] border-white text-slate-950 scale-105",
      closedIcon: "🗡️",
      missIcon: "🌪️",
      aimIcon: "⏳",
      bonusIcon: "👑",
      label: "⏳ ПЕСКИ",
      labelColor: "text-[#fcd34d]",
      shape: "rounded-xl",
    },
  },
  pinDeck: {
    standFill: "#fffbeb",
    standStroke: "#f59e0b",
    stripeColor: "#0d9488",
    numberColor: "#231206",
    fallenFill: "#3d210b",
    fallenStroke: "#d97706",
    fallenNumberColor: "#fcd34d",
    deckBorder: "rgba(252,211,77,0.6)",
    deckGlow: "linear-gradient(to bottom, rgba(245,158,11,0.28), rgba(13,148,136,0.38))",
    strikeText: "⏳ ПЕСКИ ПОКОРЕНЫ!",
    fallEffect: "sparks",
  },
  audio: {
    leadWave: "sine",
    subWave: "triangle",
    fx: "persia_sands",
    reverbMix: 0.20,
    rhythmStyle: "oriental",
    tempoBpm: 114,
    scale: Array.of(294.0, 311.0, 370.0, 392.0, 440.0, 466.0, 587.0, 740.0),
    strikeJingle: {
      notes: [294.0, 370.0, 440.0, 466.0, 740.0, 466.0, 440.0, 370.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sine",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [294.0, 370.0, 440.0, 466.0, 740.0, 466.0, 440.0, 370.0, 294.0, 370.0, 440.0, 587.0, 740.0, 587.0, 440.0, 370.0, 294.0, 370.0, 440.0, 466.0, 740.0, 311.0, 740.0, 466.0, 440.0, 466.0, 740.0, 311.0, 392.0, 311.0, 740.0, 466.0],
      durs: [0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.211, 0.42],
      wave: "sine",
    },
    missJingle: {
      notes: [392.0, 370.0, 311.0, 294.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "triangle",
    },
    bgLoop: {
      notes: [294.0, 370.0, 440.0, 466.0, 740.0, 466.0, 440.0, 370.0, 294.0, 370.0, 440.0, 587.0, 740.0, 587.0, 440.0, 370.0],
      bass: [147.0, 185.0, 220.0, 233.0, 370.0, 233.0, 220.0, 185.0, 147.0, 185.0, 220.0, 293.5, 370.0, 293.5, 220.0, 185.0],
      stepMs: 211,
      wave: "sine",
    },
    sfx: {
      strike: "prince-of-persia_strike",
      spare: "prince-of-persia_spare",
      miss: "prince-of-persia_miss",
      foul: "prince-of-persia_foul",
    },
  },
};
export default prince_of_persia_theme;
