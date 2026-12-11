/**
 * ═══ ТЕМА BoWSys v5.33+ · «Кибер-самурай» (Неоновая Катана ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const cyber_samurai_theme: ThemePlugin = {
  id: "cyber-samurai",
  name: "Кибер-самурай",
  category: "cyber",
  genre: "Кибер-додзё",
  styleLabel: "ULTRA+",
  emoji: "🥷",
  previewBg: "linear-gradient(135deg,#090612 0%,#9f1239 52%,#06b6d4 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#080510] via-[#1c091c] to-[#061824]",
    headerBg: "bg-[#0e0718]/95 text-rose-50 border-b-2 border-rose-500",
    accent: "bg-gradient-to-r from-rose-600 to-cyan-400",
    accentText: "text-cyan-300",
    accentGlow: "shadow-none",
    cardBg: "bg-[#12091e]/90",
    cardBorder: "border-rose-500/50 border-2",
    textPrimary: "text-slate-50",
    textSecondary: "text-rose-300/85",
    tableHeaderBg: "bg-rose-600/20",
    tableRowHover: "hover:bg-cyan-400/15",
    tableRowActive: "bg-rose-600/25 border-l-4 border-cyan-400",
    timerBg: "bg-rose-600",
    timerBorder: "border-cyan-300",
    timerText: "text-white",
    tickerBg: "bg-[#220a20]",
    tickerText: "text-cyan-300",
    glowColor: "rgba(244,63,94,0.26)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--cyber-samurai",
    customCss: `.tv-theme-cyber-samurai{background:#080510}
.tv-theme-cyber-samurai td[data-active-frame="true"]{background:rgba(244,63,94,.16);box-shadow:inset 0 0 0 1.5px rgba(34,211,238,.7)}
.tv-theme-cyber-samurai [data-pin-state="fallen"]{animation:csPinBlade .42s steps(2,end) 1}
.tv-theme-fx--cyber-samurai{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--cyber-samurai{display:none!important}
[data-quality="2"] .tv-theme-fx--cyber-samurai{border:3px solid rgba(244,63,94,.55)}
[data-quality="3"] .tv-theme-fx--cyber-samurai{border:3px solid rgba(34,211,238,.65);background-image:radial-gradient(14px 2px at 18% 24%,#22d3ee 60%,transparent 72%),radial-gradient(14px 2px at 54% 68%,#f43f5e 60%,transparent 72%),radial-gradient(12px 2px at 84% 32%,#38bdf8 60%,transparent 72%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--cyber-samurai,[data-quality="5"] .tv-theme-fx--cyber-samurai,[data-quality="6"] .tv-theme-fx--cyber-samurai{border:3px solid rgba(34,211,238,.85);background-image:radial-gradient(16px 2.5px at 14% 20%,#fff 30%,#22d3ee 68%,transparent 76%),radial-gradient(16px 2.5px at 46% 68%,#fff 30%,#f43f5e 68%,transparent 76%),radial-gradient(14px 2px at 78% 28%,#cffafe 35%,#06b6d4 70%,transparent 78%),radial-gradient(14px 2px at 88% 78%,#fecdd3 35%,#e11d48 70%,transparent 78%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--cyber-samurai::before,[data-quality="5"] .tv-theme-fx--cyber-samurai::before,[data-quality="6"] .tv-theme-fx--cyber-samurai::before{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(22px 2.5px at 12% 18%,#fff 28%,#22d3ee 66%,transparent 75%),radial-gradient(20px 2.5px at 30% 56%,#ffe4e6 30%,#f43f5e 66%,transparent 75%),radial-gradient(24px 3px at 48% 28%,#fff 28%,#06b6d4 66%,transparent 75%),radial-gradient(20px 2.5px at 66% 74%,#ffe4e6 30%,#e11d48 66%,transparent 75%),radial-gradient(22px 2.5px at 82% 22%,#fff 28%,#38bdf8 66%,transparent 75%),radial-gradient(18px 2px at 92% 62%,#ffe4e6 30%,#f43f5e 66%,transparent 75%);background-size:256px 256px;opacity:.65;animation:csKatanaSlashA 3.4s linear infinite}
[data-quality="5"] .tv-theme-fx--cyber-samurai,[data-quality="6"] .tv-theme-fx--cyber-samurai{border:4px solid #f43f5e}
[data-quality="5"] .tv-theme-fx--cyber-samurai::after,[data-quality="6"] .tv-theme-fx--cyber-samurai::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(2px 22px at 16% 24%,#fff 28%,#f43f5e 66%,transparent 75%),radial-gradient(2.5px 20px at 34% 68%,#cffafe 30%,#22d3ee 66%,transparent 75%),radial-gradient(2px 24px at 52% 18%,#fff 28%,#e11d48 66%,transparent 75%),radial-gradient(2.5px 20px at 70% 62%,#cffafe 30%,#06b6d4 66%,transparent 75%),radial-gradient(2px 22px at 86% 30%,#fff 28%,#f43f5e 66%,transparent 75%),radial-gradient(2px 18px at 94% 78%,#cffafe 30%,#38bdf8 66%,transparent 75%);background-size:256px 256px;opacity:.55;animation:csKatanaSlashB 3.8s linear infinite}
[data-quality="4"].tv-theme-cyber-samurai::after,[data-quality="5"].tv-theme-cyber-samurai::after,[data-quality="6"].tv-theme-cyber-samurai::after{content:"🥷 ПУТЬ САМУРАЯ · ТОЧНЫЙ УДАР! ⚔️";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#9f1239 0%,#e11d48 50%,#0891b2 100%);border:2px solid #67e8f9;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:csBannerSlide 18s ease-in-out infinite}
@keyframes csKatanaSlashA{0%{transform:translate3d(-64px,-64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes csKatanaSlashB{0%{transform:translate3d(64px,-64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes csBannerSlide{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes csPinBlade{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(-6px,2px,0) skewX(-20deg) scale(.85);opacity:.8}100%{transform:translate3d(0,0,0) skewX(-12deg) scale(.75);opacity:.38}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#080510] via-[#1c091c] to-[#061824]",
    textClass: "text-cyan-300",
    ballClass: "bg-rose-500/20 border-2 border-cyan-400/60",
    emoji: "🥷",
    phase2: "КЛИНОК НЕОНА ГОТОВ К УДАРУ!",
    cta: "Рассеки все 10 кегль одним броском!",
  },

  standby: {
    color: "#22d3ee",
    rgb: "34,211,238",
    second: "#f43f5e",
    gradient: "from-rose-500 via-fuchsia-500 to-cyan-400",
  },

  welcome: {
    title: "КИБЕР-ДОДЗЁ ОТКРЫТО · В БОЙ!",
    subtitle: "Неоновая катана наточена · Рассеки все 10 кеглей!",
    badge: "🥷 CYBER SHOGUN",
    borderColor: "#f43f5e",
    glowColor: "rgba(34,211,238,0.75)",
    emojis: ["🥷", "⚔️", "⚡", "🐉"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#080510] via-[#1c091c] to-[#061824]",
    trophy: "⚔️",
    title: "МАСТЕР НЕОНОВОЙ КАТАНЫ!",
    subtitle: "БЕЗУПРЕЧНАЯ ТОЧНОСТЬ САМУРАЯ!",
    winnerBadge: "🥷 CYBER SHOGUN",
    titleClass: "text-cyan-300",
  },

  banners: {
    border: "#22d3ee",
    glow: "rgba(244,63,94,0.75)",
    anim: "spark",
    badge: "🥷 Кибер-самурай ULTRA+",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#0e0718] via-[#881337] to-[#0e7490]",
      border: "border-cyan-300",
      text: "text-white",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["⚔️", "🥷", "⚡", "🔥", "💥"],
      DOUBLE: ["⚔️", "⚔️", "⚡"],
      TRIPLE: ["🥷", "⚔️", "🔥", "⚡"],
      TURKEY: ["🐉", "⚔️", "🥷", "🏆", "🔥"],
      QUAD: ["🐉", "👑", "🥷", "⚔️"],
      FIVE_PLUS: ["🌟", "👑", "🥷", "⚔️"],
      PERFECT: ["👑", "🥷", "⚔️", "🏆", "💎"],
      SPARE: ["⚔️", "✨", "💠", "🥷"],
      SPLIT: ["🔀", "⚔️", "🥷"],
      FOUL: ["⚠️", "🚫", "🥷"],
      GUTTER: ["💨", "⚔️", "🥷"],
      MISS: ["🌫️", "💨", "🥷"],
      PLAYER_JOINED: ["🥷", "⚔️", "⚡", "✨"],
      PLAYER_LEFT: ["👋", "🥷", "⚔️"],
      PLAYER_ELIMINATED: ["💀", "⚔️", "🥷"],
      PLAYER_LIFE_LOST: ["💔", "⚔️", "⚠️"],
      _any: ["🥷", "⚔️", "⚡"],
    },
    phrases: {
      good: [
        "МОЛНИЕНОСНЫЙ РОСЧЕРК КАТАНЫ, {NAME}!",
        "БЕЗУПРЕЧНЫЙ УДАР САМУРАЯ, {NAME}!",
        "КИБЕР-ЧЕСТЬ И СЛАВА, {NAME}!",
      ],
      bad: [
        "СОСРЕДОТОЧЬ ДУХ И КЛИНОК, {NAME}!",
        "СЛЕДУЮЩИЙ УДАР БУДЕТ ТОЧНЫМ, {NAME}!",
      ],
      welcome: [
        "НОВЫЙ САМУРАЙ ВХОДИТ В ДОДЗЁ — {NAME}!",
        "ЧЕСТЬ И СЛАВА НОВОМУ ВОИНУ {NAME}!",
      ],
      farewell: [
        "КЛИНОК В НОЖНАХ · ДОСТОЙНЫЙ ПУТЬ, {NAME}!",
        "ДО НОВОЙ ТРЕНИРОВКИ В ДОДЗЁ, {NAME}!",
      ],
      eliminated: [
        "ПУТЬ ВОИНА {NAME} В ЭТОМ ТУРНИРЕ ЗАВЕРШЁН!",
        "{NAME} ПОКИДАЕТ АРЕНУ С ЧЕСТЬЮ!",
      ],
    },
  },

  mascots: [
    { name: "Кенши", role: "Кибер-Сёгун", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2331102f%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23ff2a85%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23ff2a85%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23ff2a85%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23ff2a85%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%2300f0ff%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%23ff2a85%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M32%2046%20L64%2020%20L96%2046%20L86%2048%20L64%2032%20L42%2048%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%23ff2a85%22%20stroke-width%3D%222.2%22%2F%3E%3Cpolygon%20points%3D%2264%2C14%2058%2C28%2070%2C28%22%20fill%3D%22%23facc15%22%2F%3E%3Cline%20x1%3D%2298%22%20y1%3D%2222%22%20x2%3D%2284%22%20y2%3D%2296%22%20stroke%3D%22%2300f0ff%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚔️", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Акира", role: "Нео-Ниндзя", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23082f49%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2300f0ff%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2300f0ff%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2300f0ff%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M40%2048%20L88%2048%20L84%2061%20L44%2061%20Z%22%20fill%3D%22%2309090b%22%2F%3E%3Cellipse%20cx%3D%2253%22%20cy%3D%2254%22%20rx%3D%225%22%20ry%3D%223%22%20fill%3D%22%2300f0ff%22%2F%3E%3Cellipse%20cx%3D%2275%22%20cy%3D%2254%22%20rx%3D%225%22%20ry%3D%223%22%20fill%3D%22%2300f0ff%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%2300f0ff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🥷", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Кицунэ", role: "Хакер Токио", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%233b0764%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23f43f5e%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23f43f5e%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e1b4b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23f43f5e%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpolygon%20points%3D%2234%2C46%2038%2C20%2056%2C36%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpolygon%20points%3D%2294%2C46%2090%2C20%2072%2C36%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cellipse%20cx%3D%2264%22%20cy%3D%2260%22%20rx%3D%2229%22%20ry%3D%2225%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23f43f5e%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23f43f5e%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpolygon%20points%3D%2261%2C64%2067%2C64%2064%2C68%22%20fill%3D%22%23fb7185%22%2F%3E%3Cpath%20d%3D%22M55%2071%20Q60%2075%2064%2070%20Q68%2075%2073%2071%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🦊", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Ронин-09", role: "Меха-Страж", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%231e1b4b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23a855f7%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23a855f7%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%23312e81%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2250%22%20rx%3D%2214%22%20fill%3D%22%2394a3b8%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Cline%20x1%3D%2264%22%20y1%3D%2234%22%20x2%3D%2264%22%20y2%3D%2218%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%223.5%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2216%22%20r%3D%225%22%20fill%3D%22%23a855f7%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23a855f7%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23a855f7%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🤖", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],

  ballIndicator: {
    style: "cyber-katanas",
    custom: {
      frameBg: "bg-[#0e0718]/95",
      frameBorder: "border-rose-500",
      closedCls: "bg-gradient-to-br from-rose-600 to-cyan-400 border-white text-slate-950 scale-105",
      missCls: "bg-slate-950 border-rose-950 text-rose-400",
      aimCls: "bg-[#3f0d24] border-cyan-300 text-cyan-200 animate-pulse",
      readyCls: "bg-[#080510] border-rose-500/45 text-rose-200/55",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-rose-500 to-cyan-400 border-white text-slate-950 scale-105",
      closedIcon: "⚔️",
      missIcon: "💨",
      aimIcon: "🎯",
      bonusIcon: "👑",
      label: "🥷 ДОДЗЁ",
      labelColor: "text-cyan-300",
      shape: "rounded-none",
    },
  },

  pinDeck: {
    standFill: "#fff1f2",
    standStroke: "#f43f5e",
    stripeColor: "#22d3ee",
    numberColor: "#080510",
    fallenFill: "#1c091c",
    fallenStroke: "#e11d48",
    fallenNumberColor: "#fda4af",
    deckBorder: "rgba(34,211,238,0.6)",
    deckGlow: "linear-gradient(to bottom, rgba(244,63,94,0.3), rgba(34,211,238,0.38))",
    strikeText: "⚔️ КЛИНОК ТОЧНОСТИ!",
    fallEffect: "shatter",
  },

  audio: {
    leadWave: "sawtooth",
    subWave: "sine",
    fx: "katana_taiko",
    reverbMix: 0.20,
    rhythmStyle: "synth",
    tempoBpm: 128,
    scale: Array.of(220.0, 246.94, 293.66, 329.63, 392.0, 440.0, 493.88, 659.25),
    strikeJingle: {
      notes: [220.0, 293.66, 392.0, 440.0, 659.25, 440.0, 392.0, 293.66],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sawtooth",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [220.0, 293.66, 392.0, 440.0, 659.25, 440.0, 392.0, 293.66, 220.0, 293.66, 392.0, 493.88, 659.25, 493.88, 392.0, 293.66, 220.0, 293.66, 392.0, 440.0, 659.25, 246.94, 659.25, 440.0, 392.0, 440.0, 659.25, 246.94, 329.63, 246.94, 659.25, 440.0],
      durs: [0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.42],
      wave: "sawtooth",
    },
    missJingle: {
      notes: [329.63, 293.66, 246.94, 220.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [220.0, 293.66, 392.0, 440.0, 659.25, 440.0, 392.0, 293.66, 220.0, 293.66, 392.0, 493.88, 659.25, 493.88, 392.0, 293.66],
      bass: [110.0, 146.83, 196.0, 220.0, 329.62, 220.0, 196.0, 146.83, 110.0, 146.83, 196.0, 246.94, 329.62, 246.94, 196.0, 146.83],
      stepMs: 188,
      wave: "sawtooth",
    },
    sfx: {
      strike: "cyber-samurai_strike",
      spare: "cyber-samurai_spare",
      miss: "cyber-samurai_miss",
      foul: "cyber-samurai_foul",
    },
  },
};

export default cyber_samurai_theme;
