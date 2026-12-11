/**
 * ═══ ТЕМА BoWSys v5.33+ · «Пивной Паб» (Паб и Бар ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const beer_pub_theme: ThemePlugin = {
  id: "beer-pub",
  name: "Пивной Паб",
  category: "classic",
  genre: "Паб и бар",
  styleLabel: "ULTRA+",
  emoji: "🍺",
  previewBg: "linear-gradient(135deg,#1c0e05 0%,#d97706 52%,#065f46 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#1c0e05] via-[#2d1a08] to-[#052e16]",
    headerBg: "bg-[#241305]/95 text-amber-50 border-b-2 border-amber-600",
    accent: "bg-gradient-to-r from-amber-600 to-emerald-600",
    accentText: "text-amber-300",
    accentGlow: "shadow-none",
    cardBg: "bg-[#2a1708]/90",
    cardBorder: "border-amber-500/50 border-2",
    textPrimary: "text-slate-50",
    textSecondary: "text-amber-300/85",
    tableHeaderBg: "bg-amber-600/20",
    tableRowHover: "hover:bg-emerald-500/15",
    tableRowActive: "bg-amber-600/25 border-l-4 border-emerald-500",
    timerBg: "bg-amber-600",
    timerBorder: "border-emerald-400",
    timerText: "text-white",
    tickerBg: "bg-[#2d1a08]",
    tickerText: "text-emerald-300",
    glowColor: "rgba(217,119,6,0.28)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--beer-pub",
    customCss: `.tv-theme-beer-pub{background:#1c0e05}\n.tv-theme-beer-pub td[data-active-frame="true"]{background:rgba(217,119,6,.18);box-shadow:inset 0 0 0 1.5px #34d399}\n.tv-theme-beer-pub [data-pin-state="fallen"]{animation:beerPinFoam .46s ease-out 1}\n.tv-theme-fx--beer-pub{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}\n[data-quality="1"] .tv-theme-fx--beer-pub{display:none!important}\n[data-quality="2"] .tv-theme-fx--beer-pub{border:3px solid rgba(217,119,6,.55)}\n[data-quality="3"] .tv-theme-fx--beer-pub{border:3px solid rgba(52,211,153,.65);background-image:radial-gradient(4px 4px at 18% 24%,#fef3c7 65%,transparent 76%),radial-gradient(3px 3px at 54% 68%,#34d399 65%,transparent 76%),radial-gradient(2.5px 2.5px at 84% 32%,#fbbf24 65%,transparent 76%);background-size:256px 256px;opacity:.45}\n[data-quality="4"] .tv-theme-fx--beer-pub,[data-quality="5"] .tv-theme-fx--beer-pub,[data-quality="6"] .tv-theme-fx--beer-pub{border:3px solid rgba(52,211,153,.85);background-image:radial-gradient(5px 5px at 14% 20%,#fff 30%,#fef3c7 70%,transparent 78%),radial-gradient(4px 4px at 46% 68%,#fff 30%,#34d399 70%,transparent 78%),radial-gradient(3.5px 3.5px at 78% 28%,#fde68a 35%,#d97706 72%,transparent 80%),radial-gradient(3px 3px at 88% 78%,#a7f3d0 35%,#059669 72%,transparent 80%);background-size:256px 256px;opacity:.48}\n[data-quality="4"] .tv-theme-fx--beer-pub::before,[data-quality="5"] .tv-theme-fx--beer-pub::before,[data-quality="6"] .tv-theme-fx--beer-pub::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 18px at 12% 18%,#fff 25%,#fef3c7 65%,transparent 78%),radial-gradient(4px 4px at 30% 56%,#fde68a 30%,#fbbf24 68%,transparent 78%),radial-gradient(3px 20px at 48% 28%,#fff 25%,#d97706 65%,transparent 78%),radial-gradient(4px 4px at 66% 74%,#a7f3d0 30%,#34d399 68%,transparent 78%),radial-gradient(3px 18px at 82% 22%,#fff 25%,#fef3c7 65%,transparent 78%),radial-gradient(3.5px 3.5px at 92% 62%,#fff 30%,#fbbf24 68%,transparent 78%);background-size:256px 256px;opacity:.65;animation:beerBubbles 3.2s linear infinite}\n[data-quality="5"] .tv-theme-fx--beer-pub,[data-quality="6"] .tv-theme-fx--beer-pub{border:4px solid #fbbf24}\n[data-quality="5"] .tv-theme-fx--beer-pub::after,[data-quality="6"] .tv-theme-fx--beer-pub::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(6px 6px at 16% 24%,#fff 25%,#fef3c7 62%,transparent 74%),radial-gradient(5px 5px at 34% 68%,#fde68a 30%,#fbbf24 65%,transparent 76%),radial-gradient(6px 6px at 52% 18%,#fff 25%,#d97706 62%,transparent 74%),radial-gradient(5px 5px at 70% 62%,#a7f3d0 30%,#059669 65%,transparent 76%),radial-gradient(6px 6px at 86% 30%,#fff 25%,#34d399 62%,transparent 74%),radial-gradient(5px 5px at 94% 78%,#fff 30%,#fef3c7 65%,transparent 76%);background-size:256px 256px;opacity:.55;animation:beerHops 4.2s ease-in-out infinite alternate}\n[data-quality="4"].tv-theme-beer-pub::after,[data-quality="5"].tv-theme-beer-pub::after,[data-quality="6"].tv-theme-beer-pub::after{content:"🍺 ПЕННАЯ ВОЛНА · ЗА ТВОЁ ЗДОРОВЬЕ! 🍻";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#92400e,#d97706,#065f46);border:2px solid #fde047;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:beerBanner 18s ease-in-out infinite}\n@keyframes beerBubbles{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}\n@keyframes beerHops{0%{transform:translate3d(-22px,-18px,0)}100%{transform:translate3d(22px,18px,0)}}\n@keyframes beerBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}\n@keyframes beerPinFoam{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-5px,0) rotate(14deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(10deg) scale(.75);opacity:.4}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#1c0e05] via-[#2d1a08] to-[#052e16]",
    textClass: "text-amber-300",
    ballClass: "bg-amber-500/20 border-2 border-emerald-500/60",
    emoji: "🍺",
    phase2: "БАР ОТКРЫТ!",
    cta: "Разлей пенную победу по кеглям!",
  },

  standby: {
    color: "#fbbf24",
    rgb: "251,191,36",
    second: "#34d399",
    gradient: "from-amber-600 via-yellow-500 to-emerald-500",
  },

  welcome: {
    title: "БАР ОТКРЫТ · ДОБРО ПОЖАЛОВАТЬ В ПАБ!",
    subtitle: "Пенная кружка поднята · Выбей страйк за здоровье компании!",
    badge: "🍺 ПИВНОЙ ПАБ · BAR",
    borderColor: "#fbbf24",
    glowColor: "rgba(217,119,6,0.75)",
    emojis: ["🍺", "🍻", "🥨", "🏆"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#1c0e05] via-[#2d1a08] to-[#052e16]",
    trophy: "🏆",
    title: "КОРОЛЬ ПАБА!",
    subtitle: "ЗА ТВОЁ ЗДОРОВЬЕ, ЧЕМПИОН!",
    winnerBadge: "🍺 BEER CHAMPION",
    titleClass: "text-amber-300",
  },

  banners: {
    border: "#fbbf24",
    glow: "rgba(217,119,6,0.75)",
    anim: "spark",
    badge: "🍺 Пивной Паб ULTRA+",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#241305] via-[#92400e] to-[#065f46]",
      border: "border-[#fde047]",
      text: "text-amber-50",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🍺", "🎉", "🔥", "🍻", "💥"],
      DOUBLE: ["🍺", "🍻", "🔥"],
      TRIPLE: ["🍻", "🍺", "🔥", "🏆"],
      TURKEY: ["👑", "🍺", "🎉", "🏆", "🍻"],
      QUAD: ["🍻", "👑", "🍺", "🥨"],
      FIVE_PLUS: ["🌟", "👑", "🍺", "🏆"],
      PERFECT: ["💎", "🏆", "🍺", "🌟", "👑"],
      SPARE: ["🍻", "✨", "🎯", "🥨"],
      SPLIT: ["🥨", "🍺", "🍻"],
      FOUL: ["⚠️", "🚫", "🍺"],
      GUTTER: ["💨", "🥨", "🍺"],
      MISS: ["🥨", "💨", "🍺"],
      PLAYER_JOINED: ["🍺", "🍻", "🥨", "✨"],
      PLAYER_LEFT: ["👋", "🍺", "🍻"],
      PLAYER_ELIMINATED: ["🥨", "🍺", "🍻"],
      PLAYER_LIFE_LOST: ["💔", "🍺", "⚠️"],
      _any: ["🍺", "🍻", "🥨"],
    },
    phrases: {
      good: [
        "ПЕННАЯ ВОЛНА ОТ {NAME}!",
        "ЗА ТВОЁ ЗДОРОВЬЕ, {NAME}!",
        "ИДЕАЛЬНЫЙ РАЗЛИВ, {NAME}!",
      ],
      bad: [
        "НЕ РАЗЛЕЙ ПЕНУ, {NAME}!",
        "ЕЩЁ ПО ПИВКУ И В ЦЕЛЬ, {NAME}!",
      ],
      welcome: [
        "К НАШЕМУ СТОЛИКУ ПРИСОЕДИНЯЕТСЯ {NAME}!",
        "КРУЖКУ В ЧЕСТЬ НОВОГО ИГРОКА {NAME}!",
      ],
      farewell: [
        "ЗА ТВОЁ ЗДОРОВЬЕ, {NAME} · ДО НОВОЙ ВСТРЕЧИ В ПАБЕ!",
        "ОТЛИЧНЫЙ ВЕЧЕР, {NAME}!",
      ],
      eliminated: [
        "ПОСЛЕДНЯЯ КРУЖКА В ЭТОМ ТУРНИРЕ ДЛЯ {NAME}!",
        "СПАСИБО ЗА КОМПАНИЮ, {NAME}!",
      ],
    },
  },

  mascots: [
    { name: "Пивовар", role: "Мастер Паба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%231c0e05%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23d97706%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M46%2069%20Q55%2062%2064%2068%20Q73%2062%2082%2069%20Q74%2075%2064%2071%20Q54%2075%2046%2069%20Z%22%20fill%3D%22%23292524%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🍺", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23d97706%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%231c0e05%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%23065f46%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%231c0e05%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23065f46%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23065f46%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%231c0e05%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%23065f46%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],

  ballIndicator: {
    style: "beer-mug",
    custom: {
      frameBg: "bg-[#241305]/95",
      frameBorder: "border-amber-500",
      closedCls: "bg-gradient-to-br from-amber-600 to-emerald-600 border-amber-300 text-white scale-105",
      missCls: "bg-slate-900 border-slate-700 text-slate-400",
      aimCls: "bg-amber-900 border-emerald-400 text-emerald-300 animate-pulse",
      readyCls: "bg-slate-950 border-amber-500/35 text-amber-200/55",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-amber-500 to-emerald-500 border-white text-slate-950 scale-105",
      closedIcon: "🍺",
      missIcon: "💨",
      aimIcon: "🎯",
      bonusIcon: "🍻",
      label: "🍺 PUB",
      labelColor: "text-amber-300",
      shape: "rounded-xl",
    },
  },

  pinDeck: {
    standFill: "#fef3c7",
    standStroke: "#d97706",
    stripeColor: "#059669",
    numberColor: "#1c0e05",
    fallenFill: "#2a1708",
    fallenStroke: "#d97706",
    fallenNumberColor: "#fde68a",
    deckBorder: "rgba(251,191,36,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(217,119,6,0.32), rgba(5,150,105,0.35))",
    strikeText: "🍺 ПЕННЫЙ СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "pub_cheer",
    reverbMix: 0.20,
    rhythmStyle: "folk",
    tempoBpm: 118,
    scale: Array.of(196.0, 246.94, 293.66, 392.0, 440.0, 493.88, 587.33, 783.99),
    strikeJingle: {
      notes: [196.0, 293.66, 440.0, 493.88, 783.99, 493.88, 440.0, 293.66],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "triangle",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [196.0, 392.0, 493.88, 783.99, 493.88, 392.0, 196.0, 293.66, 440.0, 587.33, 783.99, 587.33, 440.0, 293.66, 196.0, 392.0, 493.88, 783.99, 246.94, 783.99, 493.88, 392.0, 196.0, 293.66, 440.0, 493.88, 783.99, 246.94, 783.99, 493.88, 440.0, 293.66],
      durs: [0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.42],
      wave: "triangle",
    },
    missJingle: {
      notes: [392.0, 293.66, 246.94, 196.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [196.0, 392.0, 493.88, 783.99, 493.88, 392.0, 196.0, 293.66, 440.0, 587.33, 783.99, 587.33, 440.0, 293.66, 196.0, 392.0],
      bass: [98.0, 196.0, 246.94, 392.0, 246.94, 196.0, 98.0, 146.83, 220.0, 293.67, 392.0, 293.67, 220.0, 146.83, 98.0, 196.0],
      stepMs: 203,
      wave: "triangle",
    },
    sfx: {
      strike: "beer-pub_strike",
      spare: "beer-pub_spare",
      miss: "beer-pub_miss",
      foul: "beer-pub_foul",
    },
  },
};

export default beer_pub_theme;
