/**
 * ═══ ТЕМА BoWSys v5.33+ · «Кожа VIP» (Лаунж и Клуб ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const leather_theme: ThemePlugin = {
  id: "leather",
  name: "Кожа VIP",
  category: "classic",
  genre: "Лаунж / Клуб",
  styleLabel: "ULTRA+",
  emoji: "🥃",
  previewBg: "linear-gradient(135deg,#1a120b 0%,#6b4a2b 52%,#e6c27a 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#1a120b] via-[#241811] to-[#120c07]",
    headerBg: "bg-[#291c12]/95 text-[#f5e6cf] border-b-2 border-[#c8944a]/55",
    accent: "bg-gradient-to-r from-[#6b4a2b] to-[#e6c27a]",
    accentText: "text-[#e6c27a]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#291c12]/90",
    cardBorder: "border-[#c8944a]/45 border-2",
    textPrimary: "text-[#f5e6cf]",
    textSecondary: "text-[#b99b75]",
    tableHeaderBg: "bg-[#3a2817]/75",
    tableRowHover: "hover:bg-[#c8944a]/15",
    tableRowActive: "bg-[#c8944a]/25 border-l-4 border-[#e6c27a]",
    timerBg: "bg-[#6b4a2b]",
    timerBorder: "border-[#e6c27a]",
    timerText: "text-[#f5e6cf]",
    tickerBg: "bg-[#2a1c12]",
    tickerText: "text-[#e6c27a]",
    glowColor: "rgba(200,148,74,0.20)",
    fontFamily: "font-serif font-bold",
    fxClass: "tv-theme-fx--leather",
    customCss: `.tv-theme-leather{background:#1a120b}
.tv-theme-leather td[data-active-frame="true"]{background:rgba(200,148,74,.16);box-shadow:inset 0 0 0 1.5px #e6c27a}
.tv-theme-leather [data-pin-state="fallen"]{animation:lthPinOak .48s ease-out 1}
.tv-theme-fx--leather{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--leather{display:none!important}
[data-quality="2"] .tv-theme-fx--leather{border:3px solid rgba(200,148,74,.5)}
[data-quality="3"] .tv-theme-fx--leather{border:3px solid rgba(230,194,122,.6);background-image:radial-gradient(2.5px 12px at 16% 26%,#c8944a 62%,transparent 76%),radial-gradient(2px 10px at 52% 66%,#e6c27a 62%,transparent 76%),radial-gradient(2.5px 14px at 84% 34%,#f5e6cf 62%,transparent 76%),repeating-linear-gradient(90deg,rgba(200,148,74,.05) 0px,rgba(200,148,74,.05) 1px,transparent 1px,transparent 32px);background-size:256px 256px,256px 256px;opacity:.42}
[data-quality="4"] .tv-theme-fx--leather,[data-quality="5"] .tv-theme-fx--leather,[data-quality="6"] .tv-theme-fx--leather{border:3px solid rgba(200,148,74,.8);background-image:radial-gradient(3px 16px at 14% 22%,#f5e6cf 28%,#c8944a 68%,transparent 78%),radial-gradient(3px 18px at 46% 68%,#fef3c7 28%,#e6c27a 68%,transparent 78%),radial-gradient(2.5px 14px at 78% 30%,#f5e6cf 30%,#a9713a 70%,transparent 80%),radial-gradient(2.5px 14px at 90% 76%,#fef3c7 32%,#6b4a2b 72%,transparent 80%);background-size:256px 256px;opacity:.46}
[data-quality="4"] .tv-theme-fx--leather::before,[data-quality="5"] .tv-theme-fx--leather::before,[data-quality="6"] .tv-theme-fx--leather::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 24px at 10% 20%,#fef3c7 24%,#c8944a 62%,transparent 76%),radial-gradient(2.5px 20px at 26% 58%,#f5e6cf 26%,#e6c27a 66%,transparent 78%),radial-gradient(3.5px 26px at 44% 30%,#fff 22%,#a9713a 62%,transparent 76%),radial-gradient(2.5px 22px at 62% 74%,#fef3c7 26%,#c8944a 66%,transparent 78%),radial-gradient(3px 24px at 80% 24%,#f5e6cf 24%,#6b4a2b 62%,transparent 76%),radial-gradient(2.5px 18px at 93% 62%,#fef3c7 28%,#e6c27a 66%,transparent 78%);background-size:256px 256px;opacity:.6;animation:lthEmber 4.6s linear infinite}
[data-quality="5"] .tv-theme-fx--leather,[data-quality="6"] .tv-theme-fx--leather{border:4px solid #e6c27a}
[data-quality="5"] .tv-theme-fx--leather::after,[data-quality="6"] .tv-theme-fx--leather::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(24px 2px at 16% 26%,#fef3c7 26%,#c8944a 62%,transparent 74%),radial-gradient(20px 2px at 34% 68%,#f5e6cf 28%,#e6c27a 64%,transparent 76%),radial-gradient(26px 2.5px at 52% 20%,#fff 24%,#a9713a 62%,transparent 74%),radial-gradient(20px 2px at 70% 62%,#fef3c7 28%,#c8944a 64%,transparent 76%),radial-gradient(24px 2px at 86% 32%,#f5e6cf 26%,#6b4a2b 62%,transparent 74%),radial-gradient(18px 1.5px at 94% 78%,#fef3c7 30%,#e6c27a 64%,transparent 76%);background-size:256px 256px;opacity:.5;animation:lthGlint 6.2s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-leather::after,[data-quality="5"].tv-theme-leather::after,[data-quality="6"].tv-theme-leather::after{content:"🥃 КЛУБ ДЖЕНТЛЬМЕНОВ · ВЫДЕРЖКА 12 ЛЕТ ✨";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#291c12,#6b4a2b,#c8944a);border:2px solid #e6c27a;color:#f5e6cf;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:lthBanner 20s ease-in-out infinite}
@keyframes lthEmber{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes lthGlint{0%{transform:translate3d(-20px,-14px,0)}100%{transform:translate3d(20px,14px,0)}}
@keyframes lthBanner{0%,72%{transform:translate3d(130%,0,0);opacity:0}77%,92%{transform:translate3d(0,0,0);opacity:1}97%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes lthPinOak{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-5px,0) rotate(14deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(10deg) scale(.75);opacity:.4}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#1a120b] via-[#241811] to-[#120c07]",
    textClass: "text-[#e6c27a] font-serif",
    ballClass: "bg-[#c8944a]/20 border-2 border-[#e6c27a]/60",
    emoji: "🥃",
    phase2: "КЛУБ ОТКРЫВАЕТ ДВЕРИ!",
    cta: "Ваш выход, джентльмен!",
  },

  standby: {
    color: "#c8944a",
    rgb: "200,148,74",
    second: "#e6c27a",
    gradient: "from-amber-200 via-amber-400 to-yellow-700",
  },

  welcome: {
    title: "КЛУБ ДЖЕНТЛЬМЕНОВ ОТКРЫТ · ДОБРО ПОЖАЛОВАТЬ!",
    subtitle: "Камин зажжён · Сделайте безупречный бросок в клубном стиле!",
    badge: "🥃 LEATHER VIP · CLUB",
    borderColor: "#c8944a",
    glowColor: "rgba(200,148,74,0.7)",
    emojis: ["🥃", "🎩", "✨", "🏆"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#1a120b] via-[#241811] to-[#120c07]",
    trophy: "🥃",
    title: "ДЖЕНТЛЬМЕНСКАЯ ПОБЕДА!",
    subtitle: "ИМЯ ВПИСАНО В КЛУБНУЮ КНИГУ ПОЧЁТА!",
    winnerBadge: "🎩 ПОЧЁТНЫЙ ЧЛЕН КЛУБА",
    titleClass: "text-[#e6c27a] font-serif",
  },

  banners: {
    border: "#c8944a",
    glow: "rgba(200,148,74,0.75)",
    anim: "spark",
    badge: "🥃 Кожа VIP ULTRA+",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#1a120b] via-[#4a3219] to-[#6b4a2b]",
      border: "border-[#e6c27a]",
      text: "text-[#f5e6cf]",
      font: "font-serif font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🥃", "🎩", "✨", "🏆", "🔥"],
      DOUBLE: ["🥃", "🎩", "✨"],
      TRIPLE: ["🎩", "🥃", "🏆", "💎"],
      TURKEY: ["🎩", "🥃", "🏆", "💎", "👑"],
      QUAD: ["💎", "🎩", "🥃", "🏆"],
      FIVE_PLUS: ["🌟", "👑", "🎩", "🥃"],
      PERFECT: ["👑", "🥃", "💎", "🌟", "🎩"],
      SPARE: ["🥃", "✨", "🎩", "🕯️"],
      SPLIT: ["🕯️", "🥃", "🎩"],
      FOUL: ["⚠️", "🚫", "🕯️"],
      GUTTER: ["🍂", "🥃", "🎩"],
      MISS: ["🍂", "💨", "🥃"],
      PLAYER_JOINED: ["🎩", "🥃", "✨", "🏆"],
      PLAYER_LEFT: ["👋", "🎩", "🥃"],
      PLAYER_ELIMINATED: ["🕯️", "🎩", "🥃"],
      PLAYER_LIFE_LOST: ["💔", "🕯️", "⚠️"],
      _any: ["🥃", "🎩", "✨"],
    },
    phrases: {
      good: [
        "БЛАГОРОДНЫЙ УДАР, СЭР {NAME}!",
        "БЕЗУПРЕЧНЫЙ СТИЛЬ, {NAME}!",
        "ВЫДЕРЖКА ВЫСШЕЙ ПРОБЫ, {NAME}!",
      ],
      bad: [
        "НЕ СПЕШИТЕ, СЭР {NAME}!",
        "СОХРАНЯЙТЕ ХЛАДНОКРОВИЕ, {NAME}!",
      ],
      welcome: [
        "КЛУБ ДЖЕНТЛЬМЕНОВ ПРИВЕТСТВУЕТ {NAME}!",
        "ПОЧЁТНЫЙ ГОСТЬ ЗА КАМИНОМ — {NAME}!",
      ],
      farewell: [
        "БРАВО, ДЖЕНТЛЬМЕН {NAME} · ДО НОВОГО ВЕЧЕРА В КЛУБЕ!",
        "СПАСИБО ЗА БЛАГОРОДНУЮ ИГРУ, {NAME}!",
      ],
      eliminated: [
        "КЛУБНАЯ ПАРТИЯ ДЛЯ {NAME} ЗАВЕРШЕНА · ДОСТОЙНЫЙ СТИЛЬ!",
        "{NAME} ПОКИДАЕТ ТУРНИР С ПОЧЁТОМ!",
      ],
    },
  },

  mascots: [
    { name: "Байкер", role: "Кожаный Стиль", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%231a120b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%236b4a2b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏍️", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%236b4a2b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%231a120b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%23e6c27a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%231a120b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23e6c27a%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23e6c27a%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%231a120b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%23e6c27a%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],

  ballIndicator: {
    style: "leather-whiskey",
    custom: {
      frameBg: "bg-[#291c12]/95",
      frameBorder: "border-[#c8944a]",
      closedCls: "bg-gradient-to-br from-[#e6c27a] to-[#6b4a2b] border-[#f5e6cf] text-[#1a120b] scale-105",
      missCls: "bg-[#1a120b] border-[#6b4a2b] text-[#b99b75]",
      aimCls: "bg-[#3a2817] border-[#e6c27a] text-[#f5e6cf] animate-pulse",
      readyCls: "bg-[#120c07] border-[#c8944a]/35 text-[#b99b75]/55",
      bonusCls: "bg-gradient-to-br from-[#fef3c7] via-[#e6c27a] to-[#854d0e] border-white text-[#1a120b] scale-105",
      closedIcon: "🥃",
      missIcon: "🍂",
      aimIcon: "✨",
      bonusIcon: "🎩",
      label: "🎩 CLUB",
      labelColor: "text-[#e6c27a]",
      shape: "rounded-xl",
    },
  },

  pinDeck: {
    standFill: "#f5e6cf",
    standStroke: "#c8944a",
    stripeColor: "#6b4a2b",
    numberColor: "#1a120b",
    fallenFill: "#291c12",
    fallenStroke: "#a9713a",
    fallenNumberColor: "#e6c27a",
    deckBorder: "rgba(230,194,122,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(200,148,74,0.3), rgba(107,74,43,0.38))",
    strikeText: "🥃 БЛАГОРОДНЫЙ СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "sine",
    subWave: "triangle",
    fx: "wood_knock",
    reverbMix: 0.20,
    rhythmStyle: "warm",
    tempoBpm: 98,
    scale: Array.of(220.0, 261.63, 329.63, 392.0, 440.0, 523.25, 659.25, 783.99),
    strikeJingle: {
      notes: [220.0, 329.63, 440.0, 523.25, 783.99, 523.25, 440.0, 329.63],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sine",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [220.0, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 261.63, 220.0, 261.63, 329.63, 440.0, 523.25, 440.0, 329.63, 261.63, 220.0, 329.63, 440.0, 523.25, 783.99, 523.25, 440.0, 329.63, 220.0, 261.63, 329.63, 392.0, 440.0, 523.25, 783.99, 783.99],
      durs: [0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.42],
      wave: "sine",
    },
    missJingle: {
      notes: [392.0, 329.63, 261.63, 220.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "triangle",
    },
    bgLoop: {
      notes: [220.0, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 261.63, 220.0, 261.63, 329.63, 440.0, 523.25, 440.0, 329.63, 261.63],
      bass: [110.0, 130.81, 164.81, 196.0, 220.0, 196.0, 164.81, 130.81, 110.0, 130.81, 164.81, 220.0, 261.62, 220.0, 164.81, 130.81],
      stepMs: 240,
      wave: "sine",
    },
    sfx: {
      strike: "leather_strike",
      spare: "leather_spare",
      miss: "leather_miss",
      foul: "leather_foul",
    },
  },
};

export default leather_theme;
