/**
 * ═══ ТЕМА BoWSys v5.33+ · «Лабубу» (Арт-той / Плюш ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const labubu_theme: ThemePlugin = {
  id: "labubu",
  name: "Лабубу",
  category: "kids",
  genre: "Арт-той / Плюш",
  styleLabel: "ULTRA+",
  emoji: "🧸",
  previewBg: "linear-gradient(135deg,#2b1810 0%,#4a2c1d 45%,#34d399 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#2b1810] via-[#4a2c1d] to-[#1f130d]",
    headerBg: "bg-[#23120b]/95 text-[#fef3c7] border-b-2 border-[#34d399]/60",
    accent: "bg-gradient-to-r from-[#059669] to-[#6ee7b7]",
    accentText: "text-[#6ee7b7]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#3b2216]/90",
    cardBorder: "border-[#e6b88a]/50 border-2",
    textPrimary: "text-[#fef3c7]",
    textSecondary: "text-[#f3cfa8]",
    tableHeaderBg: "bg-[#34d399]/20",
    tableRowHover: "hover:bg-[#e6b88a]/12",
    tableRowActive: "bg-[#34d399]/25 border-l-4 border-[#6ee7b7]",
    timerBg: "bg-[#059669]",
    timerBorder: "border-[#fef3c7]",
    timerText: "text-white",
    tickerBg: "bg-[#1f130d]",
    tickerText: "text-[#f3cfa8]",
    glowColor: "rgba(52,211,153,0.22)",
    fontFamily: "font-sans font-bold",
    fxClass: "tv-theme-fx--labubu",
    customCss: `.tv-theme-labubu{background:#2b1810}\n.tv-theme-labubu td[data-active-frame="true"]{background:rgba(52,211,153,.16);box-shadow:inset 0 0 0 1.5px #6ee7b7}\n.tv-theme-labubu [data-pin-state="fallen"]{animation:lbPinPlush .48s ease-out 1}\n.tv-theme-fx--labubu{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}\n[data-quality="1"] .tv-theme-fx--labubu{display:none!important}\n[data-quality="2"] .tv-theme-fx--labubu{border:3px solid rgba(52,211,153,.5)}\n[data-quality="3"] .tv-theme-labubu .tv-theme-fx--labubu,[data-quality="3"] .tv-theme-fx--labubu{border:3px solid rgba(230,184,138,.6);background-image:radial-gradient(circle 5px at 15% 22%,#f472b6 62%,transparent 74%),radial-gradient(circle 5px at 21% 22%,#f472b6 62%,transparent 74%),radial-gradient(circle 5px at 51% 64%,#34d399 62%,transparent 74%),radial-gradient(circle 5px at 57% 64%,#34d399 62%,transparent 74%),radial-gradient(circle 4px at 83% 32%,#fbbf24 62%,transparent 74%),radial-gradient(circle 4px at 88% 32%,#fbbf24 62%,transparent 74%);background-size:256px 256px;opacity:.45}\n[data-quality="4"] .tv-theme-fx--labubu,[data-quality="5"] .tv-theme-fx--labubu,[data-quality="6"] .tv-theme-fx--labubu{border:3px solid rgba(52,211,153,.85);background-image:radial-gradient(circle 6px at 13% 19%,#fdf2f8 55%,#f472b6 68%,transparent 78%),radial-gradient(circle 6px at 20% 19%,#fdf2f8 55%,#f472b6 68%,transparent 78%),radial-gradient(circle 6px at 45% 65%,#ecfdf5 55%,#34d399 68%,transparent 78%),radial-gradient(circle 6px at 52% 65%,#ecfdf5 55%,#34d399 68%,transparent 78%),radial-gradient(circle 5px at 77% 27%,#fef3c7 55%,#fbbf24 68%,transparent 78%),radial-gradient(circle 5px at 83% 27%,#fef3c7 55%,#fbbf24 68%,transparent 78%);background-size:256px 256px;opacity:.5}\n[data-quality="4"] .tv-theme-fx--labubu::before,[data-quality="5"] .tv-theme-fx--labubu::before,[data-quality="6"] .tv-theme-fx--labubu::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 7px at 9% 16%,#fff 50%,#f472b6 66%,transparent 78%),radial-gradient(circle 7px at 17% 16%,#fff 50%,#f472b6 66%,transparent 78%),radial-gradient(9px 7px at 13% 23%,#f472b6 78%,transparent),radial-gradient(circle 6px at 31% 56%,#ecfdf5 50%,#34d399 66%,transparent 78%),radial-gradient(circle 6px at 38% 56%,#ecfdf5 50%,#34d399 66%,transparent 78%),radial-gradient(8px 6px at 34.5% 62%,#34d399 78%,transparent),radial-gradient(circle 7px at 55% 26%,#fff 50%,#fbbf24 66%,transparent 78%),radial-gradient(circle 7px at 63% 26%,#fff 50%,#fbbf24 66%,transparent 78%),radial-gradient(9px 7px at 59% 33%,#fbbf24 78%,transparent),radial-gradient(circle 6px at 79% 70%,#fdf2f8 50%,#e6b88a 66%,transparent 78%),radial-gradient(circle 6px at 86% 70%,#fdf2f8 50%,#e6b88a 66%,transparent 78%),radial-gradient(8px 6px at 82.5% 76%,#e6b88a 78%,transparent);background-size:256px 256px;opacity:.62;animation:lbHeartFall 5.2s linear infinite}\n[data-quality="5"] .tv-theme-fx--labubu,[data-quality="6"] .tv-theme-fx--labubu{border:4px solid #34d399}\n[data-quality="5"] .tv-theme-fx--labubu::after,[data-quality="6"] .tv-theme-fx--labubu::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(11px 11px at 16% 26%,rgba(230,184,138,.55) 45%,transparent 72%),radial-gradient(13px 13px at 34% 68%,rgba(52,211,153,.42) 45%,transparent 72%),radial-gradient(10px 10px at 52% 20%,rgba(244,114,182,.45) 45%,transparent 72%),radial-gradient(12px 12px at 70% 62%,rgba(251,191,36,.40) 45%,transparent 72%),radial-gradient(11px 11px at 86% 32%,rgba(230,184,138,.50) 45%,transparent 72%),radial-gradient(9px 9px at 94% 78%,rgba(110,231,183,.45) 45%,transparent 72%);background-size:256px 256px;opacity:.5;animation:lbPlushDrift 7.5s ease-in-out infinite alternate}\n[data-quality="4"].tv-theme-labubu::after,[data-quality="5"].tv-theme-labubu::after,[data-quality="6"].tv-theme-labubu::after{content:"🧸 ЛАБУБУ В ВОСТОРГЕ · ОБНИМАШКИ! 💖";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#4a2c1d,#059669,#34d399);border:2px solid #e6b88a;color:#fef3c7;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:lbBanner 18s ease-in-out infinite}\n@keyframes lbHeartFall{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}\n@keyframes lbPlushDrift{0%{transform:translate3d(-20px,-16px,0)}100%{transform:translate3d(20px,16px,0)}}\n@keyframes lbBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}\n@keyframes lbPinPlush{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-6px,0) rotate(14deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(10deg) scale(.75);opacity:.4}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#2b1810] via-[#4a2c1d] to-[#1f130d]",
    textClass: "text-[#6ee7b7] font-bold",
    ballClass: "bg-[#34d399]/20 border-2 border-[#e6b88a]/60",
    emoji: "🧸",
    phase2: "ЛАБУБУ ЖДЁТ ТВОЙ БРОСОК!",
    cta: "Обними дорожку идеальным страйком!",
  },

  standby: {
    color: "#34d399",
    rgb: "52,211,153",
    second: "#e6b88a",
    gradient: "from-emerald-300 via-teal-400 to-amber-300",
  },

  welcome: {
    title: "ЛАБУБУ В ВОСТОРГЕ · ДОБРО ПОЖАЛОВАТЬ!",
    subtitle: "Плюшевая удача с тобой · Обними дорожку идеальным страйком!",
    badge: "🧸 LABUBU · ART-TOY",
    borderColor: "#34d399",
    glowColor: "rgba(52,211,153,0.75)",
    emojis: ["🧸", "💖", "✨", "🌟"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#2b1810] via-[#4a2c1d] to-[#1f130d]",
    trophy: "🧸",
    title: "ОБНИМАШКИ ПОБЕДИТЕЛЮ!",
    subtitle: "ЛАБУБУ В ВОСТОРГЕ ОТ ИГРЫ!",
    winnerBadge: "🧸 ЛЮБИМЧИК ЛАБУБУ",
    titleClass: "text-[#6ee7b7]",
  },

  banners: {
    border: "#34d399",
    glow: "rgba(52,211,153,0.75)",
    anim: "spark",
    badge: "🧸 Лабубу ULTRA+",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#23120b] via-[#4a2c1d] to-[#059669]",
      border: "border-[#e6b88a]",
      text: "text-[#fef3c7]",
      font: "font-sans font-black tracking-wide",
    },
    emojis: {
      STRIKE: ["🧸", "💖", "✨", "🌟", "🎉"],
      DOUBLE: ["🧸", "💖", "✨"],
      TRIPLE: ["💖", "🧸", "🌟", "✨"],
      TURKEY: ["👑", "🧸", "💖", "🏆", "🌟"],
      QUAD: ["💖", "👑", "🧸", "✨"],
      FIVE_PLUS: ["🌟", "👑", "🧸", "🏆"],
      PERFECT: ["👑", "💎", "🧸", "🌟", "💖"],
      SPARE: ["🧸", "💚", "✨", "🎀"],
      SPLIT: ["🎀", "🧸", "💖"],
      FOUL: ["🙈", "🧸", "⚠️"],
      GUTTER: ["🍂", "🧸", "💖"],
      MISS: ["🍂", "💨", "🧸"],
      PLAYER_JOINED: ["🧸", "💖", "🌟", "✨"],
      PLAYER_LEFT: ["👋", "🧸", "💖"],
      PLAYER_ELIMINATED: ["🍂", "🧸", "💖"],
      PLAYER_LIFE_LOST: ["💔", "🧸", "⚠️"],
      _any: ["🧸", "💖", "✨"],
    },
    phrases: {
      good: [
        "ПЛЮШЕВЫЙ СТРАЙК ОТ {NAME}!",
        "ЛАБУБУ ОБНИМАЕТ {NAME}!",
        "САМЫЙ МИЛЫЙ УДАР, {NAME}!",
      ],
      bad: [
        "ОБНИМАШКИ НА УДАЧУ, {NAME}!",
        "ЛАБУБУ ВЕРИТ В ТЕБЯ, {NAME}!",
      ],
      welcome: [
        "ОБНИМАШКИ! К НАМ ПРИСОЕДИНЯЕТСЯ {NAME}!",
        "НОВЫЙ ДРУГ В КОЛЛЕКЦИИ ЛАБУБУ — {NAME}!",
      ],
      farewell: [
        "СПАСИБО ЗА МИЛУЮ ИГРУ, {NAME}!",
        "ДО НОВЫХ ОБНИМАШЕК НА ДОРОЖКЕ, {NAME}!",
      ],
      eliminated: [
        "СПАСИБО ЗА ОТЛИЧНУЮ ИГРУ, {NAME}!",
        "{NAME} ЗАВЕРШАЕТ ПЛЮШЕВЫЙ ТУРНИР!",
      ],
    },
  },

  mascots: [
    { name: "Лабубу Классик", role: "Лесной Эльф", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%234c1d95%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%231e1b4b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23e879f9%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23e879f9%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2378350f%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpolygon%20points%3D%2234%2C46%2038%2C20%2056%2C36%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpolygon%20points%3D%2294%2C46%2090%2C20%2072%2C36%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cellipse%20cx%3D%2264%22%20cy%3D%2260%22%20rx%3D%2229%22%20ry%3D%2225%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M46%2067%20Q64%2082%2082%2067%20Z%22%20fill%3D%22%237f1d1d%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpolygon%20points%3D%2250%2C67%2054%2C74%2058%2C67%2062%2C74%2066%2C67%2070%2C74%2074%2C67%2078%2C74%2080%2C67%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🐰", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Лабубу Неон", role: "Ночной Монстрик", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23831843%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%233b0764%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23ff2a85%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23ff2a85%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%23db2777%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2300f0ff%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpolygon%20points%3D%2234%2C46%2038%2C20%2056%2C36%22%20fill%3D%22%23fbcfe8%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpolygon%20points%3D%2294%2C46%2090%2C20%2072%2C36%22%20fill%3D%22%23fbcfe8%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cellipse%20cx%3D%2264%22%20cy%3D%2260%22%20rx%3D%2229%22%20ry%3D%2225%22%20fill%3D%22%23fbcfe8%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpolygon%20points%3D%2253%2C46%2055%2C52%2061%2C52%2056%2C56%2058%2C62%2053%2C58%2048%2C62%2050%2C56%2045%2C52%2051%2C52%22%20fill%3D%22%2300f0ff%22%2F%3E%3Cpolygon%20points%3D%2275%2C46%2077%2C52%2083%2C52%2078%2C56%2080%2C62%2075%2C58%2070%2C62%2072%2C56%2067%2C52%2073%2C52%22%20fill%3D%22%2300f0ff%22%2F%3E%3Cpath%20d%3D%22M46%2067%20Q64%2082%2082%2067%20Z%22%20fill%3D%22%237f1d1d%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpolygon%20points%3D%2250%2C67%2054%2C74%2058%2C67%2062%2C74%2066%2C67%2070%2C74%2074%2C67%2078%2C74%2080%2C67%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "👾", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Лабубу Голд", role: "Редкий Секрет", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23713f12%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23422006%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%23ca8a04%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpolygon%20points%3D%2234%2C46%2038%2C20%2056%2C36%22%20fill%3D%22%23fef08a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpolygon%20points%3D%2294%2C46%2090%2C20%2072%2C36%22%20fill%3D%22%23fef08a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cellipse%20cx%3D%2264%22%20cy%3D%2260%22%20rx%3D%2229%22%20ry%3D%2225%22%20fill%3D%22%23fef08a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23ef4444%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23ef4444%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M46%2067%20Q64%2082%2082%2067%20Z%22%20fill%3D%22%237f1d1d%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpolygon%20points%3D%2250%2C67%2054%2C74%2058%2C67%2062%2C74%2066%2C67%2070%2C74%2074%2C67%2078%2C74%2080%2C67%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "👑", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Зимомо", role: "Вождь Монстров", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23065f46%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23022c22%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2334d399%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2334d399%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%23047857%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpolygon%20points%3D%2234%2C46%2038%2C20%2056%2C36%22%20fill%3D%22%23a7f3d0%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpolygon%20points%3D%2294%2C46%2090%2C20%2072%2C36%22%20fill%3D%22%23a7f3d0%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cellipse%20cx%3D%2264%22%20cy%3D%2260%22%20rx%3D%2229%22%20ry%3D%2225%22%20fill%3D%22%23a7f3d0%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M46%2067%20Q64%2082%2082%2067%20Z%22%20fill%3D%22%237f1d1d%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpolygon%20points%3D%2250%2C67%2054%2C74%2058%2C67%2062%2C74%2066%2C67%2070%2C74%2074%2C67%2078%2C74%2080%2C67%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🦖", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],

  ballIndicator: {
    style: "kids-stars",
    custom: {
      frameBg: "bg-[#23120b]/95",
      frameBorder: "border-[#34d399]",
      closedCls: "bg-gradient-to-br from-[#34d399] to-[#f472b6] border-[#fef3c7] text-[#1f130d] scale-105",
      missCls: "bg-[#1f130d] border-[#6b4a2b] text-[#f3cfa8]",
      aimCls: "bg-[#3b2216] border-[#6ee7b7] text-[#fef3c7] animate-pulse",
      readyCls: "bg-[#1a0f08] border-[#e6b88a]/35 text-[#f3cfa8]/55",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-[#34d399] to-[#f472b6] border-white text-slate-950 scale-105",
      closedIcon: "🧸",
      missIcon: "🍂",
      aimIcon: "💖",
      bonusIcon: "👑",
      label: "🧸 PLUSH",
      labelColor: "text-[#6ee7b7]",
      shape: "rounded-full",
    },
  },

  pinDeck: {
    standFill: "#fef3c7",
    standStroke: "#34d399",
    stripeColor: "#f472b6",
    numberColor: "#2b1810",
    fallenFill: "#3b2216",
    fallenStroke: "#e6b88a",
    fallenNumberColor: "#6ee7b7",
    deckBorder: "rgba(52,211,153,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(52,211,153,0.3), rgba(244,114,182,0.32))",
    strikeText: "🧸 ПЛЮШЕВЫЙ СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "sine",
    subWave: "triangle",
    fx: "bubble_pop",
    reverbMix: 0.20,
    rhythmStyle: "playful",
    tempoBpm: 112,
    scale: Array.of(440.0, 523.25, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51),
    strikeJingle: {
      notes: [440.0, 659.25, 880.0, 1046.5, 1318.51, 1046.5, 880.0, 659.25],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sine",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [440.0, 659.25, 880.0, 1174.66, 1318.51, 1174.66, 880.0, 659.25, 440.0, 659.25, 880.0, 1046.5, 1318.51, 1046.5, 880.0, 659.25, 440.0, 783.99, 1046.5, 1318.51, 523.25, 1318.51, 1046.5, 783.99, 440.0, 659.25, 880.0, 1174.66, 1318.51, 1174.66, 880.0, 659.25],
      durs: [0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.42],
      wave: "sine",
    },
    missJingle: {
      notes: [783.99, 659.25, 523.25, 440.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "triangle",
    },
    bgLoop: {
      notes: [440.0, 659.25, 880.0, 1174.66, 1318.51, 1174.66, 880.0, 659.25, 440.0, 659.25, 880.0, 1046.5, 1318.51, 1046.5, 880.0, 659.25],
      bass: [220.0, 329.62, 440.0, 587.33, 659.25, 587.33, 440.0, 329.62, 220.0, 329.62, 440.0, 523.25, 659.25, 523.25, 440.0, 329.62],
      stepMs: 214,
      wave: "sine",
    },
    sfx: {
      strike: "labubu_strike",
      spare: "labubu_spare",
      miss: "labubu_miss",
      foul: "labubu_foul",
    },
  },
};

export default labubu_theme;
