/**
 * ═══ ТЕМА BoWSys v5.33+ · «Космос» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const cosmic_theme: ThemePlugin = {
  id: "cosmic", name: "Космос", category: "movies",
  genre: "Космос", styleLabel: "ULTRA+", emoji: "🚀",
  previewBg: "linear-gradient(135deg,#020617 0%,#312e81 55%,#7c3aed 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#020617] via-[#0f1035] to-[#1e1b4b]",
    headerBg: "bg-[#0c0e2b]/95 text-white border-b-2 border-indigo-400/50",
    accent: "bg-gradient-to-r from-[#6366f1] to-[#a855f7]",
    accentText: "text-[#a5b4fc]",
    cardBg: "bg-[#13153a]/90",
    cardBorder: "border-indigo-400/45 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#c7d2fe]",
    tableHeaderBg: "bg-[#312e81]/55",
    tableRowHover: "hover:bg-indigo-400/15",
    tableRowActive: "bg-gradient-to-r from-[#6366f1]/30 to-[#a855f7]/20 border-l-4 border-[#a5b4fc]",
    timerBg: "bg-[#6366f1]",
    timerBorder: "border-[#a5b4fc]",
    timerText: "text-white",
    tickerBg: "bg-[#1e1b4b]",
    tickerText: "text-[#e0e7ff]",
    glowColor: "rgba(99,102,241,0.28)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--cosmic",
    customCss: `.tv-theme-cosmic{background:#020617}
.tv-theme-cosmic td[data-active-frame="true"]{background:rgba(129,140,248,.16);box-shadow:inset 0 0 0 1.5px rgba(165,180,252,.65)}
.tv-theme-cosmic [data-pin-state="fallen"]{animation:cosPinOrbit .48s ease-out 1}
.tv-theme-fx--cosmic{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--cosmic{display:none!important}
[data-quality="2"] .tv-theme-fx--cosmic{border:3px solid rgba(129,140,248,.55)}
[data-quality="3"] .tv-theme-fx--cosmic{border:3px solid rgba(165,180,252,.65);background-image:radial-gradient(circle 2.5px at 14% 22%,#fff 70%,transparent),radial-gradient(circle 12px at 46% 64%,transparent 54%,#818cf8 58%,#818cf8 64%,transparent 68%),radial-gradient(circle 2.5px at 74% 31%,#f5d0fe 70%,transparent),radial-gradient(circle 3px at 88% 79%,#bae6fd 70%,transparent);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--cosmic,[data-quality="5"] .tv-theme-fx--cosmic,[data-quality="6"] .tv-theme-fx--cosmic{border:3px solid rgba(165,180,252,.82);background-image:radial-gradient(circle 2.5px at 14% 22%,#fff 70%,transparent),radial-gradient(circle 14px at 46% 64%,transparent 54%,#818cf8 58%,#818cf8 64%,transparent 68%),radial-gradient(circle 2.5px at 74% 31%,#f5d0fe 70%,transparent),radial-gradient(circle 3px at 88% 79%,#bae6fd 70%,transparent);background-size:256px 256px;opacity:.52}
[data-quality="4"] .tv-theme-fx--cosmic::before,[data-quality="5"] .tv-theme-fx--cosmic::before,[data-quality="6"] .tv-theme-fx--cosmic::before{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(24px 2.5px at 18% 24%,#fff 25%,#a5b4fc 62%,transparent 75%),radial-gradient(circle 14px at 42% 68%,transparent 54%,#c084fc 58%,#7c3aed 66%,transparent 70%),radial-gradient(22px 2px at 68% 32%,#fff 25%,#38bdf8 62%,transparent 75%),radial-gradient(circle 3.5px at 86% 76%,#fde047 60%,transparent 78%);background-size:256px 256px;opacity:.68;animation:cosMeteors 4.2s linear infinite}
[data-quality="5"] .tv-theme-fx--cosmic,[data-quality="6"] .tv-theme-fx--cosmic{border:4px solid #a5b4fc}
[data-quality="5"] .tv-theme-fx--cosmic::after,[data-quality="6"] .tv-theme-fx--cosmic::after{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 16px at 24% 38%,transparent 52%,#38bdf8 56%,#0284c7 64%,transparent 68%),radial-gradient(circle 3px at 56% 22%,#fff 65%,transparent 80%),radial-gradient(circle 14px at 78% 72%,transparent 52%,#e879f9 56%,#9333ea 64%,transparent 68%);background-size:256px 256px;opacity:.55;animation:cosDrift 6.5s ease-in-out infinite alternate}
[data-quality="5"].tv-theme-cosmic::after,[data-quality="6"].tv-theme-cosmic::after{content:"🚀 ГАЛАКТИЧЕСКИЙ РЕЙС · ОРБИТА СТРАЙКОВ! 🪐";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#312e81,#7c3aed,#0369a1);border:2px solid #a5b4fc;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:cosBanner 18s ease-in-out infinite}
@keyframes cosMeteors{0%{transform:translate3d(-32px,-32px,0)}100%{transform:translate3d(32px,32px,0)}}
@keyframes cosDrift{0%{transform:translate3d(0,32px,0)}100%{transform:translate3d(0,-32px,0)}}
@keyframes cosBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes cosPinOrbit{0%{transform:translate3d(0,0,0) scale(1);opacity:1}50%{transform:translate3d(4px,-5px,0) rotate(18deg) scale(.84);opacity:.7}100%{transform:translate3d(0,0,0) rotate(14deg) scale(.75);opacity:.38}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#020617] via-[#0f1035] to-[#1e1b4b]", textClass: "text-indigo-300", ballClass: "bg-indigo-600/30 border-2 border-indigo-400",
    emoji: "🚀", phase2: "ЗАПУСК ШАРА НА ОРБИТУ!", cta: "Покори галактику страйков!",
  },
  standby: { color: "#818cf8", rgb: "129,140,248", second: "#c084fc", gradient: "from-indigo-300 via-purple-400 to-cyan-400" },
  welcome: {
    title: "ДОБРО ПОЖАЛОВАТЬ НА ОРБИТУ!",
    subtitle: "Обратный отсчёт завершён · Удачного космического полёта!",
    badge: "🚀 ГАЛАКТИКА · ОРБИТА",
    borderColor: "#818cf8",
    glowColor: "rgba(99,102,241,0.75)",
    emojis: ["🚀","🪐","👽","🌟"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#020617] via-[#0f1035] to-[#1e1b4b]",
    trophy: "🚀",
    title: "МИССИЯ ВЫПОЛНЕНА!",
    subtitle: "ЭКИПАЖ ПОКОРИЛ ГАЛАКТИКУ СТРАЙКОВ!",
    winnerBadge: "🌟 КОМАНДОР ГАЛАКТИКИ",
    titleClass: "text-indigo-200",
  },
  banners: {
    border: "#818cf8", glow: "rgba(99,102,241,0.85)", badge: "🚀 Космос ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#0f1035] via-[#312e81] to-[#1e1b4b]",
      border: "border-[#a5b4fc]",
      text: "text-white",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🚀","🌟","🪐","👽","💥"],
      DOUBLE: ["🚀","🌟","✨"],
      TRIPLE: ["🪐","🚀","🔥","🌟"],
      TURKEY: ["👑","🚀","🪐","🔥","🌟"],
      QUAD: ["🌟","👑","🚀","💎"],
      FIVE_PLUS: ["🌌","👑","🚀","💎"],
      PERFECT: ["👑","🌌","🚀","🏆","💎"],
      SPARE: ["🪐","✨","🌟","🛸"],
      SPLIT: ["☄️","🚀","✨"],
      FOUL: ["⚠️","🚫","🛸"],
      GUTTER: ["🌑","💨","🚀"],
      MISS: ["☄️","💨","🪐"],
      PLAYER_JOINED: ["👽","🚀","🌟","✨"],
      PLAYER_LEFT: ["🛸","🌟","💫"],
      PLAYER_ELIMINATED: ["🌑","☄️","🚀"],
      PLAYER_LIFE_LOST: ["💔","☄️","⚠️"],
      _any: ["🚀","🌟","🪐"],
    },
    phrases: {
      good: ["ПЕРВАЯ КОСМИЧЕСКАЯ У {NAME}!","ВЗРЫВ СВЕРХНОВОЙ! {NAME} ВЫБИЛ ВСЕ 10!","ПОЛЁТ НОРМАЛЬНЫЙ — ОТЛИЧНЫЙ УДАР, {NAME}!","{NAME} ВЫХОДИТ НА ОРБИТУ ЧЕМПИОНОВ!"],
      bad: ["КОРРЕКЦИЯ ОРБИТЫ, {NAME}!","ГРАВИТАЦИЯ УВЕЛА ШАР {NAME} — ПОВТОРИТЬ МАНЁВР!","МЕТЕОРИТНЫЙ ПОТОК ПОМЕШАЛ {NAME}!"],
      welcome: ["НОВЫЙ АСТРОНАВТ НА БОРТУ — ПРИВЕТСТВУЕМ {NAME}!","{NAME} ПРИСОЕДИНИЛСЯ К КОСМИЧЕСКОМУ ЭКИПАЖУ!"],
      farewell: ["СПАСИБО ЗА ПОЛЁТ, КОМАНДОР {NAME}!","{NAME} ВЕРНУЛСЯ НА ОРБИТАЛЬНУЮ СТАНЦИЮ!"],
      eliminated: ["КОРАБЛЬ {NAME} СОШЁЛ С ОРБИТЫ ТУРНИРА!","МИССИЯ ДЛЯ {NAME} ЗАВЕРШЕНА — ОТЛИЧНЫЙ ПОЛЁТ!"],
    },
  },
  mascots: [
    { name: "Астронавт", role: "Капитан Орбиты", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23020617%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23312e81%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🚀", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23312e81%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23020617%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%237c3aed%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23020617%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%237c3aed%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%237c3aed%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23020617%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%237c3aed%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],
  ballIndicator: {
    style: "cosmic-orbits",
    custom: {
      frameBg: "bg-[#0c0e2b]/95",
      frameBorder: "border-indigo-400",
      closedCls: "bg-gradient-to-br from-[#6366f1] to-[#c084fc] border-[#e0e7ff] text-white scale-105",
      missCls: "bg-slate-950 border-slate-700 text-slate-400",
      aimCls: "bg-[#312e81] border-[#a5b4fc] text-[#e0e7ff] animate-pulse",
      readyCls: "bg-[#090d24] border-indigo-500/45 text-indigo-200/55",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-[#818cf8] to-[#c084fc] border-white text-slate-950 scale-105",
      closedIcon: "🌟",
      missIcon: "☄️",
      aimIcon: "🪐",
      bonusIcon: "👑",
      label: "🚀 ОРБИТА",
      labelColor: "text-[#a5b4fc]",
      shape: "rounded-full",
    },
  },
  pinDeck: {
    standFill: "#eef2ff",
    standStroke: "#818cf8",
    stripeColor: "#a855f7",
    numberColor: "#1e1b4b",
    fallenFill: "#1e1b4b",
    fallenStroke: "#6366f1",
    fallenNumberColor: "#c7d2fe",
    deckBorder: "rgba(165,180,252,0.55)",
    deckGlow: "linear-gradient(to bottom, rgba(99,102,241,0.28), rgba(168,85,247,0.38))",
    strikeText: "🚀 ГАЛАКТИЧЕСКИЙ СТРАЙК!",
    fallEffect: "sparks",
  },
  audio: {
    leadWave: "sine",
    subWave: "triangle",
    fx: "cosmic_pad",
    reverbMix: 0.20,
    rhythmStyle: "warm",
    tempoBpm: 112,
    scale: Array.of(261.0, 330.0, 440.0, 523.0, 659.0, 784.0, 988.0, 1318.0),
    strikeJingle: {
      notes: [261.0, 440.0, 659.0, 784.0, 1318.0, 784.0, 659.0, 440.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sine",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [261.0, 523.0, 784.0, 1318.0, 784.0, 523.0, 261.0, 440.0, 659.0, 988.0, 1318.0, 988.0, 659.0, 440.0, 261.0, 523.0, 784.0, 1318.0, 330.0, 1318.0, 784.0, 523.0, 261.0, 440.0, 659.0, 784.0, 1318.0, 330.0, 1318.0, 784.0, 659.0, 440.0],
      durs: [0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.42],
      wave: "sine",
    },
    missJingle: {
      notes: [523.0, 440.0, 330.0, 261.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "triangle",
    },
    bgLoop: {
      notes: [261.0, 523.0, 784.0, 1318.0, 784.0, 523.0, 261.0, 440.0, 659.0, 988.0, 1318.0, 988.0, 659.0, 440.0, 261.0, 523.0],
      bass: [130.5, 261.5, 392.0, 659.0, 392.0, 261.5, 130.5, 220.0, 329.5, 494.0, 659.0, 494.0, 329.5, 220.0, 130.5, 261.5],
      stepMs: 214,
      wave: "sine",
    },
    sfx: {
      strike: "cosmic_strike",
      spare: "cosmic_spare",
      miss: "cosmic_miss",
      foul: "cosmic_foul",
    },
  },
};
export default cosmic_theme;
