/**
 * ═══ ТЕМА BoWSys v5.33+ · «Футбол» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const football_theme: ThemePlugin = {
  id: "football", name: "Футбол", category: "sport",
  genre: "Футбол", styleLabel: "ULTRA+", emoji: "⚽",
  previewBg: "linear-gradient(135deg,#062810 0%,#15803d 55%,#00e676 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#062810] via-[#134e24] to-[#041408]",
    headerBg: "bg-[#051f0c]/95 text-white border-b-2 border-[#00e676]/60",
    accent: "bg-gradient-to-r from-[#00e676] to-[#facc15]",
    accentText: "text-[#00e676]",
    cardBg: "bg-[#072610]/90",
    cardBorder: "border-[#00e676]/45 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#86efac]",
    tableHeaderBg: "bg-[#00e676]/20",
    tableRowHover: "hover:bg-[#00e676]/12",
    tableRowActive: "bg-[#00e676]/25 border-l-4 border-[#facc15]",
    timerBg: "bg-[#15803d]",
    timerBorder: "border-[#00e676]",
    timerText: "text-white",
    tickerBg: "bg-[#051f0c]",
    tickerText: "text-[#86efac]",
    glowColor: "rgba(0,230,118,0.24)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--football",
    customCss: `.tv-theme-football{background:#062810}
.tv-theme-football td[data-active-frame="true"]{background:rgba(0,230,118,.15);box-shadow:inset 0 0 0 1.5px rgba(0,230,118,.65)}
.tv-theme-football [data-pin-state="fallen"]{animation:fbPinGoal .45s ease-out 1}
.tv-theme-fx--football{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--football{display:none!important}
[data-quality="2"] .tv-theme-fx--football{border:3px solid rgba(0,230,118,.55);background-image:repeating-linear-gradient(90deg,rgba(0,230,118,.06) 0px,rgba(0,230,118,.06) 64px,transparent 64px,transparent 128px)}
[data-quality="3"] .tv-theme-fx--football,[data-quality="4"] .tv-theme-fx--football,[data-quality="5"] .tv-theme-fx--football,[data-quality="6"] .tv-theme-fx--football{border:3px solid rgba(0,230,118,.75);background-image:radial-gradient(6px 3px at 14% 22%,#fff 75%,transparent),radial-gradient(6px 3px at 48% 62%,#00e676 75%,transparent),radial-gradient(6px 3px at 82% 34%,#fde047 75%,transparent),repeating-linear-gradient(90deg,rgba(0,230,118,.05) 0px,rgba(0,230,118,.05) 64px,transparent 64px,transparent 128px);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--football::before,[data-quality="5"] .tv-theme-fx--football::before,[data-quality="6"] .tv-theme-fx--football::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(7px 3.5px at 16% 20%,#fff 70%,transparent),radial-gradient(7px 3.5px at 42% 58%,#fde047 70%,transparent),radial-gradient(7px 3.5px at 72% 30%,#00e676 70%,transparent),radial-gradient(7px 3.5px at 88% 76%,#38bdf8 70%,transparent);background-size:256px 256px;opacity:.65;animation:fbConfetti 4.5s linear infinite}
[data-quality="5"] .tv-theme-fx--football,[data-quality="6"] .tv-theme-fx--football{border:4px solid #00e676}
[data-quality="5"] .tv-theme-fx--football::after,[data-quality="6"] .tv-theme-fx--football::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 12px at 22% 34%,transparent 52%,#00e676 56%,#15803d 64%,transparent 68%),radial-gradient(circle 12px at 78% 68%,transparent 52%,#fde047 56%,#ca8a04 64%,transparent 68%);background-size:256px 256px;opacity:.55;animation:fbArena 6s ease-in-out infinite alternate}
[data-quality="5"].tv-theme-football::after,[data-quality="6"].tv-theme-football::after{content:"⚽ ЛИГА ЧЕМПИОНОВ · УДАР В ДЕВЯТКУ! 🏆";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#052e16,#15803d,#ca8a04);border:2px solid #86efac;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:fbBanner 18s ease-in-out infinite}
@keyframes fbConfetti{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes fbArena{0%{transform:translate3d(-24px,-16px,0)}100%{transform:translate3d(24px,16px,0)}}
@keyframes fbBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes fbPinGoal{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(5px,-4px,0) rotate(16deg) scale(.85);opacity:.75}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.38}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#062810] via-[#134e24] to-[#041408]", textClass: "text-[#00e676] font-black uppercase", ballClass: "bg-white/20 border-2 border-[#00e676]",
    emoji: "⚽", phase2: "УДАР В ДЕВЯТКУ! ГООООЛ!", cta: "Забей решающий пенальти!",
  },
  standby: { color: "#00e676", rgb: "0,230,118", second: "#facc15", gradient: "from-emerald-300 via-green-400 to-yellow-400" },
  welcome: {
    title: "МАТЧ НАЧИНАЕТСЯ · НА ПОЛЕ!",
    subtitle: "Свисток арбитра прозвучал · Забивай страйки в девятку!",
    badge: "⚽ ЛИГА ЧЕМПИОНОВ",
    borderColor: "#00e676",
    glowColor: "rgba(0,230,118,0.75)",
    emojis: ["⚽","🏆","🥅","🔥"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#062810] via-[#134e24] to-[#041408]",
    trophy: "🏆",
    title: "ФИНАЛЬНЫЙ СВИСТОК! КУБОК НАШ!",
    subtitle: "ТРИБУНЫ ЛИКУЮТ · ЧЕМПИОНСКИЙ МАТЧ!",
    winnerBadge: "⚽ ОБЛАДАТЕЛЬ КУБКА",
    titleClass: "text-[#00e676]",
  },
  banners: {
    border: "#00e676", glow: "rgba(0,230,118,0.85)", badge: "⚽ Футбол ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#052e16] via-[#14532d] to-[#064e3b]",
      border: "border-[#00e676]",
      text: "text-white",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["⚽","🏆","🔥","🎉","💥"],
      DOUBLE: ["⚽","⚽","🔥"],
      TRIPLE: ["⚽","🏆","🔥","👑"],
      TURKEY: ["👑","⚽","🏆","🔥","🎉"],
      QUAD: ["🏆","👑","⚽","🔥"],
      FIVE_PLUS: ["🌟","🏆","⚽","👑"],
      PERFECT: ["👑","🏆","⚽","💎","🎉"],
      SPARE: ["🥅","⚽","✨","👏"],
      SPLIT: ["🔀","⚽","🥅"],
      FOUL: ["🟨","🟥","⚠️"],
      GUTTER: ["💨","🥅","⚽"],
      MISS: ["😬","💨","🥅"],
      PLAYER_JOINED: ["⚽","🏃","👏","✨"],
      PLAYER_LEFT: ["👋","⚽","💫"],
      PLAYER_ELIMINATED: ["🟥","⚽","🏟️"],
      PLAYER_LIFE_LOST: ["🟨","⚠️","⚽"],
      _any: ["⚽","🥅","🏆"],
    },
    phrases: {
      good: ["ГОООООЛ! {NAME} ПОРАЖАЕТ ДЕВЯТКУ!","ХЕТ-ТРИК ЧЕМПИОНА! БРАВО, {NAME}!","ПУШЕЧНЫЙ УДАР ОТ {NAME} — ТОЧНО В СЕТКУ!","{NAME} ВЫВОДИТ КОМАНДУ В ЛИДЕРЫ!"],
      bad: ["ШТАНГА! СЛЕДУЮЩИЙ УДАР {NAME} В СЕТКУ!","МИМО СТВОРА — ПРИЦЕЛЬСЯ ТОЧНЕЕ, {NAME}!","ВРАТАРЬ ПОТАЩИЛ — ДОБИВАЙ, {NAME}!"],
      welcome: ["ЗАМЕНА НА ПОЛЕ — ВСТРЕЧАЕМ {NAME}!","{NAME} ВЫХОДИТ В ОСНОВНОЙ СОСТАВ!"],
      farewell: ["ПОД АПЛОДИСМЕНТЫ ТРИБУН ПОЛЕ ПОКИДАЕТ {NAME}!","ОТЛИЧНЫЙ МАТЧ, {NAME} — ДО ВСТРЕЧИ НА СТАДИОНЕ!"],
      eliminated: ["КРАСНАЯ КАРТОЧКА ДЛЯ {NAME} — ВЫБЫВАЕТ ИЗ ТУРНИРА!","МАТЧ ДЛЯ {NAME} ОКОНЧЕН — СПАСИБО ЗА ИГРУ!"],
    },
  },
  mascots: [
    { name: "Форвард №10", role: "Бомбардир", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2315803d%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23052e16%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%234ade80%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%234ade80%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2316a34a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M48%2068%20Q64%2081%2080%2068%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚽", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Голкипер", role: "Стена Ворот", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23065f46%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23022c22%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%23eab308%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🧤", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Арбитр", role: "Главный Судья", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%231e293b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🟨", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Ультрас", role: "Голос Стадиона", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2314532d%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23052e16%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2386efac%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2386efac%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpolygon%20points%3D%2253%2C46%2055%2C52%2061%2C52%2056%2C56%2058%2C62%2053%2C58%2048%2C62%2050%2C56%2045%2C52%2051%2C52%22%20fill%3D%22%23facc15%22%2F%3E%3Cpolygon%20points%3D%2275%2C46%2077%2C52%2083%2C52%2078%2C56%2080%2C62%2075%2C58%2070%2C62%2072%2C56%2067%2C52%2073%2C52%22%20fill%3D%22%23facc15%22%2F%3E%3Cpath%20d%3D%22M48%2068%20Q64%2081%2080%2068%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],
  ballIndicator: {
    style: "football-scoreboard",
    custom: {
      frameBg: "bg-[#051f0c]/95",
      frameBorder: "border-[#00e676]",
      closedCls: "bg-gradient-to-br from-[#00e676] to-[#15803d] border-white text-slate-950 scale-105",
      missCls: "bg-slate-950 border-amber-500/70 text-amber-300",
      aimCls: "bg-[#14532d] border-[#facc15] text-[#fde047] animate-pulse",
      readyCls: "bg-[#041408] border-[#00e676]/40 text-emerald-200/55",
      bonusCls: "bg-gradient-to-br from-[#facc15] to-[#00e676] border-white text-slate-950 scale-105",
      closedIcon: "⚽",
      missIcon: "🟨",
      aimIcon: "🥅",
      bonusIcon: "🏆",
      label: "⚽ МАТЧ",
      labelColor: "text-[#00e676]",
      shape: "rounded-full",
    },
  },
  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#00e676",
    stripeColor: "#15803d",
    numberColor: "#052e16",
    fallenFill: "#052e16",
    fallenStroke: "#00e676",
    fallenNumberColor: "#86efac",
    deckBorder: "rgba(0,230,118,0.55)",
    deckGlow: "linear-gradient(to bottom, rgba(0,230,118,0.28), rgba(250,204,21,0.35))",
    strikeText: "⚽ ГООООООЛ!",
    fallEffect: "sparks",
  },
  audio: {
    leadWave: "sawtooth",
    subWave: "triangle",
    fx: "stadium_horn",
    reverbMix: 0.20,
    rhythmStyle: "royal",
    tempoBpm: 124,
    scale: Array.of(262.0, 330.0, 392.0, 523.0, 587.0, 659.0, 784.0, 1047.0),
    strikeJingle: {
      notes: [262.0, 392.0, 587.0, 659.0, 1047.0, 659.0, 587.0, 392.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sawtooth",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [262.0, 392.0, 587.0, 784.0, 1047.0, 784.0, 587.0, 392.0, 262.0, 392.0, 587.0, 659.0, 1047.0, 659.0, 587.0, 392.0, 262.0, 523.0, 659.0, 1047.0, 330.0, 1047.0, 659.0, 523.0, 262.0, 392.0, 587.0, 784.0, 1047.0, 784.0, 587.0, 392.0],
      durs: [0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.42],
      wave: "sawtooth",
    },
    missJingle: {
      notes: [523.0, 392.0, 330.0, 262.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "triangle",
    },
    bgLoop: {
      notes: [262.0, 392.0, 587.0, 784.0, 1047.0, 784.0, 587.0, 392.0, 262.0, 392.0, 587.0, 659.0, 1047.0, 659.0, 587.0, 392.0],
      bass: [131.0, 196.0, 293.5, 392.0, 523.5, 392.0, 293.5, 196.0, 131.0, 196.0, 293.5, 329.5, 523.5, 329.5, 293.5, 196.0],
      stepMs: 194,
      wave: "sawtooth",
    },
    sfx: {
      strike: "football_strike",
      spare: "football_spare",
      miss: "football_miss",
      foul: "football_foul",
    },
  },
};
export default football_theme;
