/**
 * ═══ ТЕМА BoWSys v5.33+ · «Детский Поп v2» (Волшебная Арена ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const kids_pop_theme: ThemePlugin = {
  id: "kids-pop-ultra-v2",
  name: "Детский Поп v2",
  category: "kids",
  genre: "Волшебная арена",
  styleLabel: "ULTRA+",
  emoji: "🦄",
  previewBg: "linear-gradient(135deg,#ec4899 0%,#facc15 52%,#5ee7ff 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]",
    headerBg: "bg-white/90 text-slate-900 border-b-2 border-fuchsia-400",
    accent: "bg-gradient-to-r from-fuchsia-500 via-pink-400 to-cyan-400",
    accentText: "text-fuchsia-700",
    accentGlow: "shadow-none",
    cardBg: "bg-white/90",
    cardBorder: "border-fuchsia-300 border-2",
    textPrimary: "text-slate-900",
    textSecondary: "text-slate-700",
    tableHeaderBg: "bg-white/85",
    tableRowHover: "hover:bg-white/75",
    tableRowActive: "bg-fuchsia-200/85 border-l-4 border-fuchsia-500",
    timerBg: "bg-fuchsia-500",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-fuchsia-600",
    tickerText: "text-white",
    glowColor: "rgba(236,72,153,0.28)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--kids-pop-ultra-v2",
    customCss: `.tv-theme-kids-pop-ultra-v2{background-color:#ff9ad5}
.tv-theme-kids-pop-ultra-v2 td[data-active-frame="true"]{background:rgba(236,72,153,.16);box-shadow:inset 0 0 0 1.5px #ec4899}
.tv-theme-kids-pop-ultra-v2 [data-pin-state="fallen"]{animation:kp2PinRainbow .48s ease-out 1}
.tv-theme-fx--kids-pop-ultra-v2{position:absolute;inset:0;z-index:1;overflow:hidden;pointer-events:none;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--kids-pop-ultra-v2{display:none!important}
[data-quality="2"] .tv-theme-fx--kids-pop-ultra-v2{border:2px solid rgba(236,72,153,.55)}
[data-quality="3"] .tv-theme-fx--kids-pop-ultra-v2{border:2px solid rgba(250,204,21,.8);background-image:radial-gradient(3px 3px at 14% 22%,#fff 60%,transparent 75%),radial-gradient(4px 4px at 38% 72%,#ec4899 60%,transparent 75%),radial-gradient(3px 3px at 68% 34%,#38bdf8 60%,transparent 75%),radial-gradient(3px 3px at 88% 78%,#facc15 60%,transparent 75%);background-size:256px 256px;opacity:.55}
[data-quality="4"] .tv-theme-fx--kids-pop-ultra-v2,[data-quality="5"] .tv-theme-fx--kids-pop-ultra-v2,[data-quality="6"] .tv-theme-fx--kids-pop-ultra-v2{border:3px solid rgba(236,72,153,.72);background-image:radial-gradient(3px 3px at 12% 18%,#fff 55%,transparent 76%),radial-gradient(4px 4px at 34% 64%,#facc15 55%,transparent 76%),radial-gradient(3px 3px at 61% 28%,#38bdf8 55%,transparent 76%),radial-gradient(4px 4px at 86% 76%,#ec4899 55%,transparent 76%);background-size:256px 256px;opacity:.52}
[data-quality="4"] .tv-theme-fx--kids-pop-ultra-v2::before,[data-quality="5"] .tv-theme-fx--kids-pop-ultra-v2::before,[data-quality="6"] .tv-theme-fx--kids-pop-ultra-v2::before{content:"";position:absolute;inset:-56px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 12px at 12% 18%,#fff 25%,#f9a8d4 70%,transparent 80%),radial-gradient(4px 4px at 31% 58%,#fff 25%,#38bdf8 70%,transparent 80%),radial-gradient(3px 12px at 52% 32%,#fff 25%,#facc15 70%,transparent 80%),radial-gradient(4px 4px at 72% 76%,#fff 25%,#c084fc 70%,transparent 80%),radial-gradient(3px 12px at 89% 24%,#fff 25%,#fb7185 70%,transparent 80%);background-size:256px 256px;opacity:.62;animation:kidsPopDrift 7s linear infinite}
[data-quality="5"] .tv-theme-fx--kids-pop-ultra-v2::after,[data-quality="6"] .tv-theme-fx--kids-pop-ultra-v2::after{content:"";position:absolute;inset:-42px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(5px 5px at 18% 25%,#fff 25%,#facc15 68%,transparent 78%),radial-gradient(4px 4px at 42% 72%,#fff 25%,#ec4899 68%,transparent 78%),radial-gradient(5px 5px at 67% 18%,#fff 25%,#38bdf8 68%,transparent 78%),radial-gradient(4px 4px at 88% 62%,#fff 25%,#c084fc 68%,transparent 78%);background-size:256px 256px;opacity:.48;animation:kidsPopFloat 9s ease-in-out infinite alternate}
[data-quality="5"].tv-theme-kids-pop-ultra-v2::after,[data-quality="6"].tv-theme-kids-pop-ultra-v2::after{content:"🌈 MAGIC BOWLING · SUPER STAR! 🦄";position:absolute;top:66px;right:18px;z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:linear-gradient(90deg,#db2777,#9333ea,#0891b2);border:2px solid #fde047;color:#fff;font-size:12px;font-weight:900;letter-spacing:.04em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:kidsPopBanner 20s ease-in-out infinite}
@keyframes kidsPopDrift{0%{transform:translate3d(0,54px,0)}100%{transform:translate3d(0,-8px,0)}}
@keyframes kidsPopFloat{0%{transform:translate3d(-16px,-12px,0)}100%{transform:translate3d(16px,12px,0)}}
@keyframes kidsPopBanner{0%,72%{transform:translate3d(130%,0,0);opacity:0}77%,91%{transform:translate3d(0,0,0);opacity:1}97%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes kp2PinRainbow{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-6px,0) rotate(-16deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(-12deg) scale(.75);opacity:.4}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]",
    textClass: "text-fuchsia-700",
    ballClass: "bg-white/30 border-2 border-white/70",
    emoji: "🦄",
    phase2: "ВОЛШЕБНАЯ АРЕНА ЖДЁТ ТЕБЯ!",
    cta: "Поймай волну удачи и выбей страйк!",
  },

  standby: {
    color: "#ec4899",
    rgb: "236,72,153",
    second: "#38bdf8",
    gradient: "from-fuchsia-400 via-pink-300 to-cyan-300",
  },

  welcome: {
    title: "ВОЛШЕБНАЯ АРЕНА · ДОБРО ПОЖАЛОВАТЬ!",
    subtitle: "Радужный портал открыт · Поймай волну удачи и выбей страйк!",
    badge: "🦄 MAGIC BOWLING · V2",
    borderColor: "#ec4899",
    glowColor: "rgba(236,72,153,0.75)",
    emojis: ["🦄", "🌈", "⭐", "💖"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]",
    trophy: "🏆",
    title: "УРА! ТЫ СУПЕРЗВЕЗДА!",
    subtitle: "РАДУГА, САЛЮТ И МОРЕ ПОЗИТИВА!",
    winnerBadge: "🦄 ЧЕМПИОН ВОЛШЕБНОЙ АРЕНЫ",
    titleClass: "text-fuchsia-700",
  },

  banners: {
    border: "#ec4899",
    glow: "rgba(56,189,248,0.75)",
    anim: "spark",
    badge: "🌈 Детский Поп v2 ULTRA+",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#db2777] via-[#9333ea] to-[#0891b2]",
      border: "border-[#fde047]",
      text: "text-white",
      font: "font-sans font-black tracking-wide",
    },
    emojis: {
      STRIKE: ["🦄", "🌈", "⭐", "🎉", "💖"],
      DOUBLE: ["🦄", "🌈", "⭐"],
      TRIPLE: ["🌈", "🦄", "⭐", "💖"],
      TURKEY: ["👑", "🦄", "💎", "🔥", "🌈"],
      QUAD: ["💎", "👑", "🦄", "🌈"],
      FIVE_PLUS: ["🌟", "👑", "🦄", "🏆"],
      PERFECT: ["🏆", "👑", "🌈", "💖", "🦄"],
      SPARE: ["✨", "🎯", "🌟", "👏"],
      SPLIT: ["🎀", "🦄", "✨"],
      FOUL: ["🙈", "💫", "🍀"],
      GUTTER: ["☁️", "🦄", "🌈"],
      MISS: ["🎈", "✨", "🦄"],
      PLAYER_JOINED: ["🦄", "🌈", "🎉", "✨"],
      PLAYER_LEFT: ["👋", "🦄", "🌈"],
      PLAYER_ELIMINATED: ["🌈", "🦄", "⭐"],
      PLAYER_LIFE_LOST: ["💖", "🦄", "✨"],
      _any: ["🦄", "🌈", "⭐", "✨"],
    },
    phrases: {
      good: [
        "УРА! {NAME}, ЭТО ВОЛШЕБНЫЙ СТРАЙК!",
        "ВАУ! {NAME}, ТЫ СЕГОДНЯ ЗВЕЗДА!",
        "РАДУГА АПЛОДИРУЕТ ТЕБЕ, {NAME}!",
      ],
      bad: [
        "НИЧЕГО, {NAME}! ВПЕРЁД К НОВОМУ БРОСКУ!",
        "ЕЩЁ ОДНА ПОПЫТКА, {NAME}! ТЫ СМОЖЕШЬ!",
      ],
      welcome: [
        "УРА! НА ВОЛШЕБНУЮ АРЕНУ ВЫХОДИТ {NAME}!",
        "РАДУГА ВСТРЕЧАЕТ СУПЕРЗВЕЗДУ {NAME}!",
      ],
      farewell: [
        "СПАСИБО ЗА ВОЛШЕБНУЮ ИГРУ, {NAME}!",
        "ДО НОВОЙ ВСТРЕЧИ НА РАДУГЕ, {NAME}!",
      ],
      eliminated: [
        "СПАСИБО ЗА ЯРКУЮ ИГРУ, {NAME}!",
        "{NAME} ЗАВЕРШАЕТ ВОЛШЕБНЫЙ ТУРНИР!",
      ],
    },
  },

  mascots: [
    { name: "Ультра-Кид", role: "Мега-Страйк", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ec4899%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23facc15%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%235ee7ff%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%235ee7ff%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%235ee7ff%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpolygon%20points%3D%2253%2C46%2055%2C52%2061%2C52%2056%2C56%2058%2C62%2053%2C58%2048%2C62%2050%2C56%2045%2C52%2051%2C52%22%20fill%3D%22%2300f0ff%22%2F%3E%3Cpolygon%20points%3D%2275%2C46%2077%2C52%2083%2C52%2078%2C56%2080%2C62%2075%2C58%2070%2C62%2072%2C56%2067%2C52%2073%2C52%22%20fill%3D%22%2300f0ff%22%2F%3E%3Cpath%20d%3D%22M48%2068%20Q64%2081%2080%2068%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🚀", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23facc15%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23ec4899%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%235ee7ff%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%235ee7ff%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%235ee7ff%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%235ee7ff%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%235ee7ff%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%235ee7ff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ec4899%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%235ee7ff%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%235ee7ff%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%235ee7ff%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%235ee7ff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%235ee7ff%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23ec4899%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%235ee7ff%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%235ee7ff%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%235ee7ff%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%235ee7ff%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%235ee7ff%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%235ee7ff%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],

  ballIndicator: {
    style: "kids-stars",
    custom: {
      frameBg: "bg-white/95",
      frameBorder: "border-fuchsia-500",
      closedCls: "bg-gradient-to-br from-fuchsia-500 to-cyan-400 border-white text-white scale-105",
      missCls: "bg-pink-50 border-pink-300 text-pink-500",
      aimCls: "bg-amber-300 border-fuchsia-600 text-slate-950 animate-pulse",
      readyCls: "bg-white/80 border-fuchsia-300 text-fuchsia-400",
      bonusCls: "bg-gradient-to-br from-amber-300 via-fuchsia-500 to-cyan-400 border-white text-white scale-105",
      closedIcon: "🦄",
      missIcon: "☁️",
      aimIcon: "⭐",
      bonusIcon: "👑",
      label: "🦄 MAGIC",
      labelColor: "text-fuchsia-700",
      shape: "rounded-full",
    },
  },

  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#ec4899",
    stripeColor: "#38bdf8",
    numberColor: "#831843",
    fallenFill: "#fce7f3",
    fallenStroke: "#f472b6",
    fallenNumberColor: "#be185d",
    deckBorder: "rgba(236,72,153,0.6)",
    deckGlow: "linear-gradient(to bottom, rgba(236,72,153,0.28), rgba(56,189,248,0.35))",
    strikeText: "🦄 ВОЛШЕБНЫЙ СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "cartoon_boing",
    reverbMix: 0.20,
    rhythmStyle: "playful",
    tempoBpm: 124,
    scale: Array.of(523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51),
    strikeJingle: {
      notes: [523.25, 659.25, 880.0, 1046.5, 1318.51, 1046.5, 880.0, 659.25],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "triangle",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 880.0, 1046.5, 880.0, 659.25, 587.33, 523.25, 659.25, 880.0, 1046.5, 1318.51, 1046.5, 880.0, 659.25, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1318.51, 1318.51],
      durs: [0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.42],
      wave: "triangle",
    },
    missJingle: {
      notes: [783.99, 659.25, 587.33, 523.25],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 880.0, 1046.5, 880.0, 659.25, 587.33],
      bass: [261.62, 293.67, 329.62, 392.0, 440.0, 392.0, 329.62, 293.67, 261.62, 293.67, 329.62, 440.0, 523.25, 440.0, 329.62, 293.67],
      stepMs: 194,
      wave: "triangle",
    },
    sfx: {
      strike: "kids-pop-ultra-v2_strike",
      spare: "kids-pop-ultra-v2_spare",
      miss: "kids-pop-ultra-v2_miss",
      foul: "kids-pop-ultra-v2_foul",
    },
  },
};

export default kids_pop_theme;
