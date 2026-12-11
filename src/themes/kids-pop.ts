/**
 * ═══ ТЕМА BoWSys v5.33+ · «Единороги» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const kids_pop_theme: ThemePlugin = {
  id: "kids-pop", name: "Единороги", category: "kids",
  genre: "Детская", styleLabel: "ULTRA+", emoji: "🦄",
  previewBg: "linear-gradient(135deg,#ec4899 0%,#facc15 52%,#38bdf8 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]",
    headerBg: "bg-white/90 text-slate-900 border-b-2 border-fuchsia-400",
    accent: "bg-gradient-to-r from-fuchsia-500 to-amber-400",
    accentText: "text-fuchsia-700",
    cardBg: "bg-white/90",
    cardBorder: "border-fuchsia-400/60 border-2",
    textPrimary: "text-slate-900",
    textSecondary: "text-slate-700",
    tableHeaderBg: "bg-fuchsia-100/90",
    tableRowHover: "hover:bg-white/75",
    tableRowActive: "bg-fuchsia-200/85 border-l-4 border-fuchsia-600",
    timerBg: "bg-fuchsia-500",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-fuchsia-600",
    tickerText: "text-white",
    glowColor: "rgba(236,72,153,0.32)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--kids-pop",
    customCss: `.tv-theme-kids-pop{background:#ff9ad5}
.tv-theme-kids-pop td[data-active-frame="true"]{background:rgba(236,72,153,.16);box-shadow:inset 0 0 0 1.5px rgba(217,70,239,.65)}
.tv-theme-kids-pop [data-pin-state="fallen"]{animation:kpPinRainbow .48s ease-out 1}
.tv-theme-fx--kids-pop{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--kids-pop{display:none!important}
[data-quality="2"] .tv-theme-fx--kids-pop{border:3px solid rgba(236,72,153,.55)}
[data-quality="3"] .tv-theme-fx--kids-pop{border:3px solid rgba(236,72,153,.7);background-image:radial-gradient(circle 6px at 14% 22%,#ec4899 70%,transparent),radial-gradient(circle 6px at 48% 62%,#facc15 70%,transparent),radial-gradient(circle 6px at 82% 34%,#06b6d4 70%,transparent);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--kids-pop,[data-quality="5"] .tv-theme-fx--kids-pop,[data-quality="6"] .tv-theme-fx--kids-pop{border:3px solid rgba(236,72,153,.85);background-image:radial-gradient(circle 6px at 14% 22%,#ec4899 70%,transparent),radial-gradient(circle 6px at 48% 62%,#facc15 70%,transparent),radial-gradient(circle 6px at 82% 34%,#06b6d4 70%,transparent);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--kids-pop::before,[data-quality="5"] .tv-theme-fx--kids-pop::before,[data-quality="6"] .tv-theme-fx--kids-pop::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 8px at 16% 20%,#fff 30%,#ec4899 70%,transparent),radial-gradient(circle 8px at 44% 58%,#fff 30%,#f59e0b 70%,transparent),radial-gradient(circle 8px at 74% 30%,#fff 30%,#06b6d4 70%,transparent),radial-gradient(circle 7px at 88% 76%,#fff 30%,#a855f7 70%,transparent);background-size:256px 256px;opacity:.65;animation:kpStarsFall 4.8s linear infinite}
[data-quality="5"] .tv-theme-fx--kids-pop,[data-quality="6"] .tv-theme-fx--kids-pop{border:4px solid #ec4899}
[data-quality="5"] .tv-theme-fx--kids-pop::after,[data-quality="6"] .tv-theme-fx--kids-pop::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 12px at 24% 38%,transparent 52%,#ec4899 56%,#f472b6 64%,transparent 68%),radial-gradient(circle 12px at 78% 68%,transparent 52%,#38bdf8 56%,#0284c7 64%,transparent 68%);background-size:256px 256px;opacity:.55;animation:kpRainbowDrift 6s ease-in-out infinite alternate}
[data-quality="5"].tv-theme-kids-pop::after,[data-quality="6"].tv-theme-kids-pop::after{content:"🦄 ВОЛШЕБНАЯ РАДУГА · ВРЕМЯ ЧУДЕС! 🌈";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#db2777,#f59e0b,#06b6d4);border:2px solid #fff;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:kpBanner 18s ease-in-out infinite}
@keyframes kpStarsFall{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes kpRainbowDrift{0%{transform:translate3d(-24px,-16px,0)}100%{transform:translate3d(24px,16px,0)}}
@keyframes kpBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes kpPinRainbow{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-6px,0) rotate(16deg) scale(.85);opacity:.75}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.4}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]", textClass: "text-fuchsia-700", ballClass: "bg-white/70 border-2 border-fuchsia-400",
    emoji: "🦄", phase2: "ВОЛШЕБНАЯ ИГРА НАЧИНАЕТСЯ!", cta: "Сделай свой самый сказочный бросок!",
  },
  standby: { color: "#ec4899", rgb: "236,72,153", second: "#facc15", gradient: "from-pink-400 via-amber-300 to-cyan-400" },
  welcome: {
    title: "УРА! ВОЛШЕБНАЯ ИГРА НАЧИНАЕТСЯ!",
    subtitle: "Радуга удачи с тобой · Сбивай все кегли!",
    badge: "🦄 ЕДИНОРОГИ · ПОП",
    borderColor: "#ec4899",
    glowColor: "rgba(236,72,153,0.75)",
    emojis: ["🦄","🌈","⭐","🎉"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]",
    trophy: "🦄",
    title: "УРА! ВОЛШЕБНАЯ ПОБЕДА!",
    subtitle: "САЛЮТ ИЗ ЗВЁЗДОЧЕК И РАДУЖНОГО КОНФЕТТИ!",
    winnerBadge: "🦄 СУПЕР-ЗВЕЗДА",
    titleClass: "text-fuchsia-700",
  },
  banners: {
    border: "#ec4899", glow: "rgba(236,72,153,0.75)", badge: "🦄 Единороги ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-fuchsia-600 via-pink-500 to-amber-500",
      border: "border-white",
      text: "text-white",
      font: "font-sans font-black tracking-wide",
    },
    emojis: {
      STRIKE: ["🦄","🌈","⭐","🎉","✨"],
      DOUBLE: ["🦄","⭐","🌈"],
      TRIPLE: ["🌈","🦄","⭐","🎉"],
      TURKEY: ["👑","🦄","🌈","⭐","🎉"],
      QUAD: ["⭐","👑","🦄","🌈"],
      FIVE_PLUS: ["🌟","👑","🦄","🌈"],
      PERFECT: ["👑","🦄","🌈","🏆","⭐"],
      SPARE: ["🌈","✨","🦄","👏"],
      SPLIT: ["🎀","🦄","✨"],
      FOUL: ["🙈","🌈","✨"],
      GUTTER: ["☁️","🦄","🌈"],
      MISS: ["🎈","✨","🦄"],
      PLAYER_JOINED: ["🦄","🌈","🎉","✨"],
      PLAYER_LEFT: ["👋","🦄","🌈"],
      PLAYER_ELIMINATED: ["🌈","🦄","⭐"],
      PLAYER_LIFE_LOST: ["💖","🦄","✨"],
      _any: ["🦄","🌈","⭐"],
    },
    phrases: {
      good: ["УРА! {NAME} ВЫБИЛ ВОЛШЕБНЫЙ СТРАЙК!","СУПЕР-ЗВЕЗДА {NAME} — ВСЕ КЕГЛИ УПАЛИ!","РАДУЖНЫЙ УДАР ОТ {NAME}!"],
      bad: ["ЕЩЁ ЧУТЬ-ЧУТЬ, {NAME} — У ТЕБЯ ВСЁ ПОЛУЧИТСЯ!","ВОЛШЕБНЫЙ ШАР ГОТОВ К НОВОМУ БРОСКУ, {NAME}!"],
      welcome: ["УРА! К НАМ ПРИСОЕДИНЯЕТСЯ {NAME}!","ПРИВЕТСТВУЕМ СУПЕР-ИГРОКА {NAME}!"],
      farewell: ["СПАСИБО ЗА ВЕСЁЛУЮ ИГРУ, {NAME}!","ДО НОВЫХ ВСТРЕЧ НА РАДУГЕ, {NAME}!"],
      eliminated: ["СПАСИБО ЗА ОТЛИЧНУЮ ИГРУ, {NAME}!","{NAME} ЗАВЕРШАЕТ ВОЛШЕБНЫЙ ТУРНИР!"],
    },
  },
  mascots: [
    { emoji: "🦄", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23fdf2f8%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%225%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2248%22%20fill%3D%22%23fbcfe8%22%20opacity%3D%220.45%22%2F%3E%20%3Cpolygon%20points%3D%2260%2C12%2052%2C38%2068%2C38%22%20fill%3D%22%23facc15%22%20stroke%3D%22%23d97706%22%20stroke-width%3D%222%22%2F%3E%20%3Cline%20x1%3D%2255%22%20y1%3D%2222%22%20x2%3D%2265%22%20y2%3D%2225%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222%22%2F%3E%20%3Cline%20x1%3D%2253%22%20y1%3D%2230%22%20x2%3D%2267%22%20y2%3D%2233%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C44%2032%2C26%2048%2C38%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2282%2C44%2088%2C26%2072%2C38%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M28%2066%20C26%2044%2046%2034%2060%2034%20C74%2034%2094%2044%2092%2066%22%20fill%3D%22none%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%228%22%20stroke-linecap%3D%22round%22%2F%3E%20%3Cpath%20d%3D%22M32%2062%20C32%2046%2048%2038%2060%2038%20C72%2038%2088%2046%2088%2062%22%20fill%3D%22none%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%226%22%20stroke-linecap%3D%22round%22%2F%3E%20%3Cellipse%20cx%3D%2260%22%20cy%3D%2266%22%20rx%3D%2226%22%20ry%3D%2228%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%223%22%2F%3E%20%3Cellipse%20cx%3D%2260%22%20cy%3D%2278%22%20rx%3D%2218%22%20ry%3D%2213%22%20fill%3D%22%23fce7f3%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2259%22%20r%3D%224.5%22%20fill%3D%22%231e1b4b%22%2F%3E%20%3Ccircle%20cx%3D%2271%22%20cy%3D%2259%22%20r%3D%224.5%22%20fill%3D%22%231e1b4b%22%2F%3E%20%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2257.5%22%20r%3D%221.6%22%20fill%3D%22%23ffffff%22%2F%3E%20%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2257.5%22%20r%3D%221.6%22%20fill%3D%22%23ffffff%22%2F%3E%20%3Cellipse%20cx%3D%2242%22%20cy%3D%2269%22%20rx%3D%224.5%22%20ry%3D%222.5%22%20fill%3D%22%23f472b6%22%20opacity%3D%220.7%22%2F%3E%20%3Cellipse%20cx%3D%2278%22%20cy%3D%2269%22%20rx%3D%224.5%22%20ry%3D%222.5%22%20fill%3D%22%23f472b6%22%20opacity%3D%220.7%22%2F%3E%20%3Cpath%20d%3D%22M53%2079%20Q60%2085%2067%2079%22%20fill%3D%22none%22%20stroke%3D%22%23db2777%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%20%3Ccircle%20cx%3D%2224%22%20cy%3D%2236%22%20r%3D%223%22%20fill%3D%22%23facc15%22%2F%3E%20%3Ccircle%20cx%3D%2296%22%20cy%3D%2238%22%20r%3D%223.5%22%20fill%3D%22%2338bdf8%22%2F%3E%20%3C%2Fsvg%3E", anim: "float", quotes: ["Ура, {NAME}! Давай выбьем волшебный страйк!","Твой шар заряжен магией радуги, {NAME}!"] },
    { emoji: "🌈", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23e0f2fe%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%225%22%2F%3E%20%3Cpath%20d%3D%22M22%2076%20A38%2038%200%200%201%2098%2076%22%20fill%3D%22none%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%227%22%20stroke-linecap%3D%22round%22%2F%3E%20%3Cpath%20d%3D%22M29%2076%20A31%2031%200%200%201%2091%2076%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%227%22%20stroke-linecap%3D%22round%22%2F%3E%20%3Cpath%20d%3D%22M36%2076%20A24%2024%200%200%201%2084%2076%22%20fill%3D%22none%22%20stroke%3D%22%2322c55e%22%20stroke-width%3D%227%22%20stroke-linecap%3D%22round%22%2F%3E%20%3Cpath%20d%3D%22M43%2076%20A17%2017%200%200%201%2077%2076%22%20fill%3D%22none%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%227%22%20stroke-linecap%3D%22round%22%2F%3E%20%3Ccircle%20cx%3D%2232%22%20cy%3D%2280%22%20r%3D%2213%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%23bae6fd%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2248%22%20cy%3D%2276%22%20r%3D%2215%22%20fill%3D%22%23ffffff%22%2F%3E%20%3Ccircle%20cx%3D%2272%22%20cy%3D%2276%22%20r%3D%2215%22%20fill%3D%22%23ffffff%22%2F%3E%20%3Ccircle%20cx%3D%2288%22%20cy%3D%2280%22%20r%3D%2213%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%23bae6fd%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2232%22%20y%3D%2274%22%20width%3D%2256%22%20height%3D%2219%22%20rx%3D%229%22%20fill%3D%22%23ffffff%22%2F%3E%20%3Ccircle%20cx%3D%2252%22%20cy%3D%2280%22%20r%3D%222.8%22%20fill%3D%22%231e293b%22%2F%3E%20%3Ccircle%20cx%3D%2268%22%20cy%3D%2280%22%20r%3D%222.8%22%20fill%3D%22%231e293b%22%2F%3E%20%3Cpath%20d%3D%22M55%2085%20Q60%2090%2065%2085%22%20fill%3D%22none%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E", anim: "patrol", quotes: ["Кто тут самый меткий, {NAME}?"] },
    { emoji: "⭐", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23fef9c3%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%225%22%2F%3E%20%3Cpolygon%20points%3D%2260%2C14%2073%2C42%20104%2C46%2081%2C67%2087%2C98%2060%2C83%2033%2C98%2039%2C67%2016%2C46%2047%2C42%22%20fill%3D%22%23facc15%22%20stroke%3D%22%23ea580c%22%20stroke-width%3D%223.5%22%20stroke-linejoin%3D%22round%22%2F%3E%20%3Ccircle%20cx%3D%2250%22%20cy%3D%2256%22%20r%3D%223.8%22%20fill%3D%22%231e1b4b%22%2F%3E%20%3Ccircle%20cx%3D%2270%22%20cy%3D%2256%22%20r%3D%223.8%22%20fill%3D%22%231e1b4b%22%2F%3E%20%3Ccircle%20cx%3D%2251.2%22%20cy%3D%2254.8%22%20r%3D%221.3%22%20fill%3D%22%23ffffff%22%2F%3E%20%3Ccircle%20cx%3D%2271.2%22%20cy%3D%2254.8%22%20r%3D%221.3%22%20fill%3D%22%23ffffff%22%2F%3E%20%3Cellipse%20cx%3D%2243%22%20cy%3D%2264%22%20rx%3D%224%22%20ry%3D%222.2%22%20fill%3D%22%23f472b6%22%2F%3E%20%3Cellipse%20cx%3D%2277%22%20cy%3D%2264%22%20rx%3D%224%22%20ry%3D%222.2%22%20fill%3D%22%23f472b6%22%2F%3E%20%3Cpath%20d%3D%22M52%2067%20Q60%2075%2068%2067%22%20fill%3D%22none%22%20stroke%3D%22%239a3412%22%20stroke-width%3D%222.8%22%20stroke-linecap%3D%22round%22%2F%3E%20%3Ccircle%20cx%3D%2224%22%20cy%3D%2228%22%20r%3D%224%22%20fill%3D%22%23ec4899%22%2F%3E%20%3Ccircle%20cx%3D%2296%22%20cy%3D%2228%22%20r%3D%224%22%20fill%3D%22%2338bdf8%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%22106%22%20r%3D%223.5%22%20fill%3D%22%23a855f7%22%2F%3E%20%3C%2Fsvg%3E", anim: "pulse", quotes: ["Звёздочки болеют за тебя, {NAME}!"] },
  ],
  ballIndicator: {
    style: "unicorn-stars",
    custom: {
      frameBg: "bg-white/95",
      frameBorder: "border-fuchsia-500",
      closedCls: "bg-gradient-to-br from-fuchsia-500 to-amber-400 border-white text-white scale-105",
      missCls: "bg-slate-100 border-slate-300 text-slate-500",
      aimCls: "bg-fuchsia-100 border-fuchsia-500 text-fuchsia-700 animate-pulse",
      readyCls: "bg-pink-50 border-pink-300 text-pink-400",
      bonusCls: "bg-gradient-to-br from-amber-300 via-fuchsia-500 to-cyan-400 border-white text-white scale-105",
      closedIcon: "🦄",
      missIcon: "☁️",
      aimIcon: "⭐",
      bonusIcon: "👑",
      label: "🦄 РАДУГА",
      labelColor: "text-fuchsia-600",
      shape: "rounded-full",
    },
  },
  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#ec4899",
    stripeColor: "#f59e0b",
    numberColor: "#831843",
    fallenFill: "#fce7f3",
    fallenStroke: "#f472b6",
    fallenNumberColor: "#be185d",
    deckBorder: "rgba(236,72,153,0.55)",
    deckGlow: "linear-gradient(to bottom, rgba(236,72,153,0.25), rgba(250,204,21,0.35))",
    strikeText: "🦄 ВОЛШЕБНЫЙ СТРАЙК!",
    fallEffect: "sparks",
  },
  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "cartoon_boing",
    reverbMix: 0.20,
    rhythmStyle: "playful",
    tempoBpm: 122,
    scale: Array.of(523.0, 587.0, 659.0, 784.0, 880.0, 1047.0, 1175.0, 1319.0),
    strikeJingle: {
      notes: [523.0, 659.0, 880.0, 1047.0, 1319.0, 1047.0, 880.0, 659.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "triangle",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [523.0, 659.0, 880.0, 1175.0, 1319.0, 1175.0, 880.0, 659.0, 523.0, 659.0, 880.0, 1047.0, 1319.0, 1047.0, 880.0, 659.0, 523.0, 784.0, 1047.0, 1319.0, 587.0, 1319.0, 1047.0, 784.0, 523.0, 659.0, 880.0, 1175.0, 1319.0, 1175.0, 880.0, 659.0],
      durs: [0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.42],
      wave: "triangle",
    },
    missJingle: {
      notes: [784.0, 659.0, 587.0, 523.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [523.0, 659.0, 880.0, 1175.0, 1319.0, 1175.0, 880.0, 659.0, 523.0, 659.0, 880.0, 1047.0, 1319.0, 1047.0, 880.0, 659.0],
      bass: [261.5, 329.5, 440.0, 587.5, 659.5, 587.5, 440.0, 329.5, 261.5, 329.5, 440.0, 523.5, 659.5, 523.5, 440.0, 329.5],
      stepMs: 197,
      wave: "triangle",
    },
    sfx: {
      strike: "kids-pop_strike",
      spare: "kids-pop_spare",
      miss: "kids-pop_miss",
      foul: "kids-pop_foul",
    },
  },
};
export default kids_pop_theme;
