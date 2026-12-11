/**
 * ═══ ТЕМА BoWSys v5.33+ · «Поп-Ит» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const popit_theme: ThemePlugin = {
  id: "popit", name: "Поп-Ит", category: "kids",
  genre: "Антистресс", styleLabel: "ULTRA+", emoji: "🫧",
  previewBg: "linear-gradient(135deg,#1e1b4b 0%,#ec4899 52%,#facc15 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#1e1b4b] via-[#311042] to-[#0f172a]",
    headerBg: "bg-[#17143b]/95 text-white border-b-2 border-[#facc15]",
    accent: "bg-gradient-to-r from-[#f43f5e] to-[#facc15]",
    accentText: "text-[#facc15]",
    cardBg: "bg-[#252159]/90",
    cardBorder: "border-[#38bdf8]/50 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#7dd3fc]",
    tableHeaderBg: "bg-[#f43f5e]/25",
    tableRowHover: "hover:bg-[#38bdf8]/15",
    tableRowActive: "bg-[#f43f5e]/30 border-l-4 border-[#facc15]",
    timerBg: "bg-[#ec4899]",
    timerBorder: "border-[#facc15]",
    timerText: "text-white",
    tickerBg: "bg-[#0f172a]",
    tickerText: "text-[#facc15]",
    glowColor: "rgba(244,63,94,0.28)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--popit",
    customCss: `.tv-theme-popit{background:#1e1b4b}
.tv-theme-popit td[data-active-frame="true"]{background:rgba(244,63,94,.18);box-shadow:inset 0 0 0 1.5px #facc15}
.tv-theme-popit [data-pin-state="fallen"]{animation:popitPinPop .42s steps(2,end) 1}
.tv-theme-fx--popit{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--popit{display:none!important}
[data-quality="2"] .tv-theme-fx--popit{border:3px solid rgba(56,189,248,.55)}
[data-quality="3"] .tv-theme-fx--popit{border:3px solid rgba(244,114,182,.7);background-image:radial-gradient(circle 6px at 14% 25%,transparent 46%,#38bdf8 56%,transparent 70%),radial-gradient(circle 6px at 48% 64%,transparent 46%,#f472b6 56%,transparent 70%),radial-gradient(circle 6px at 82% 38%,transparent 46%,#fde047 56%,transparent 70%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--popit,[data-quality="5"] .tv-theme-fx--popit,[data-quality="6"] .tv-theme-fx--popit{border:3px solid rgba(250,204,21,.85);background-image:radial-gradient(circle 7px at 12% 20%,transparent 44%,#fff 52%,#38bdf8 64%,transparent 76%),radial-gradient(circle 7px at 44% 68%,transparent 44%,#fff 52%,#ec4899 64%,transparent 76%),radial-gradient(circle 7px at 78% 28%,transparent 44%,#fff 52%,#facc15 64%,transparent 76%),radial-gradient(circle 6px at 90% 78%,transparent 44%,#fff 52%,#4ade80 64%,transparent 76%);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--popit::before,[data-quality="5"] .tv-theme-fx--popit::before,[data-quality="6"] .tv-theme-fx--popit::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 8px at 10% 18%,transparent 42%,#fff 50%,#f43f5e 64%,transparent 76%),radial-gradient(circle 7px at 26% 58%,transparent 42%,#fff 50%,#38bdf8 64%,transparent 76%),radial-gradient(circle 9px at 42% 30%,transparent 42%,#fff 50%,#facc15 64%,transparent 76%),radial-gradient(circle 7px at 58% 76%,transparent 42%,#fff 50%,#a855f7 64%,transparent 76%),radial-gradient(circle 8px at 74% 22%,transparent 42%,#fff 50%,#4ade80 64%,transparent 76%),radial-gradient(circle 7px at 88% 64%,transparent 42%,#fff 50%,#ec4899 64%,transparent 76%);background-size:256px 256px;opacity:.68;animation:popitBubblesUp 3.6s linear infinite}
[data-quality="5"] .tv-theme-fx--popit,[data-quality="6"] .tv-theme-fx--popit{border:4px solid #facc15}
[data-quality="5"] .tv-theme-fx--popit::after,[data-quality="6"] .tv-theme-fx--popit::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 7px at 14% 28%,transparent 42%,#fff 50%,#22d3ee 64%,transparent 76%),radial-gradient(circle 6px at 32% 70%,transparent 42%,#fff 50%,#facc15 64%,transparent 76%),radial-gradient(circle 8px at 50% 18%,transparent 42%,#fff 50%,#ec4899 64%,transparent 76%),radial-gradient(circle 6px at 68% 64%,transparent 42%,#fff 50%,#4ade80 64%,transparent 76%),radial-gradient(circle 7px at 84% 34%,transparent 42%,#fff 50%,#f43f5e 64%,transparent 76%),radial-gradient(circle 6px at 94% 80%,transparent 42%,#fff 50%,#38bdf8 64%,transparent 76%);background-size:256px 256px;opacity:.55;animation:popitSwarm 5s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-popit::after,[data-quality="5"].tv-theme-popit::after,[data-quality="6"].tv-theme-popit::after{content:"🫧 ЧПОК-ЧПОК! ПОП-ИТ ДРАЙВ! 🌈";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#f43f5e,#facc15,#38bdf8);border:2px solid #fff;color:#1e1b4b;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:popitBanner 18s ease-in-out infinite}
@keyframes popitBubblesUp{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes popitSwarm{0%{transform:translate3d(-24px,-18px,0)}100%{transform:translate3d(24px,18px,0)}}
@keyframes popitBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes popitPinPop{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(0,-5px,0) scale(1.12);opacity:.85}100%{transform:translate3d(0,0,0) scale(.62);opacity:.38}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#1e1b4b] via-[#311042] to-[#0f172a]", textClass: "text-[#facc15]", ballClass: "bg-[#f43f5e]/25 border-2 border-[#38bdf8]/60",
    emoji: "🫧", phase2: "ЧПОК-ЧПОК! ВРЕМЯ ПОБЕЖДАТЬ!", cta: "Лопни все 10 кегль одним броском!",
  },
  standby: { color: "#38bdf8", rgb: "56,189,248", second: "#f472b6", gradient: "from-cyan-300 via-pink-400 to-yellow-300" },
  welcome: {
    title: "ЧПОК-ЧПОК! НАЧИНАЕМ ИГРУ!",
    subtitle: "Радужный антистресс включён · Лопни все 10 кеглей!",
    badge: "🫧 ПОП-ИТ · POP-IT",
    borderColor: "#facc15",
    glowColor: "rgba(244,63,94,0.75)",
    emojis: ["🫧","🌈","🎈","⭐"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#1e1b4b] via-[#311042] to-[#0f172a]",
    trophy: "🫧",
    title: "ВСЕ ПУПЫРКИ ЛОПНУЛИ!",
    subtitle: "МАКСИМАЛЬНЫЙ АНТИСТРЕСС!",
    winnerBadge: "🫧 POP-IT ЧЕМПИОН",
    titleClass: "text-[#facc15]",
  },
  banners: {
    border: "#facc15", glow: "rgba(244,63,94,0.75)", badge: "🫧 Поп-Ит ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#1e1b4b] via-[#be185d] to-[#0369a1]",
      border: "border-[#facc15]",
      text: "text-white",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🫧","🎈","🌈","⭐","💥"],
      DOUBLE: ["🫧","🫧","🌈"],
      TRIPLE: ["🌈","🫧","🎈","⭐"],
      TURKEY: ["👑","🫧","🌈","🎈","🔥"],
      QUAD: ["⭐","👑","🫧","🌈"],
      FIVE_PLUS: ["🌟","👑","🫧","🎈"],
      PERFECT: ["👑","🫧","🌈","🏆","⭐"],
      SPARE: ["🎈","🫧","✨","🌈"],
      SPLIT: ["🔀","🫧","🎈"],
      FOUL: ["🙈","🫧","⚠️"],
      GUTTER: ["💨","🫧","🎈"],
      MISS: ["🎈","💨","🫧"],
      PLAYER_JOINED: ["🫧","🌈","🎈","✨"],
      PLAYER_LEFT: ["👋","🫧","🌈"],
      PLAYER_ELIMINATED: ["💥","🫧","🎈"],
      PLAYER_LIFE_LOST: ["💔","🫧","⚠️"],
      _any: ["🫧","🎈","🌈"],
    },
    phrases: {
      good: ["ЧПОК! {NAME} ЛОПНУЛ ВСЕ 10!","РАДУЖНЫЙ СТРАЙК ОТ {NAME}!","СУПЕР-АНТИСТРЕСС, {NAME}!"],
      bad: ["ЛОПНИ ЕЩЁ ОДНУ, {NAME}!","СЛЕДУЮЩИЙ БРОСОК — ТОЧНО ЧПОК, {NAME}!"],
      welcome: ["ЧПОК! К НАМ ПРИСОЕДИНЯЕТСЯ {NAME}!","НОВЫЙ ИГРОК В РАДУЖНОЙ КОМАНДЕ — {NAME}!"],
      farewell: ["СПАСИБО ЗА ИГРУ, {NAME} · ДО НОВОГО ЧПОКА!","{NAME} ЗАВЕРШАЕТ РАДУЖНЫЙ ЗАБЕГ!"],
      eliminated: ["ЧПОК! {NAME} ЗАВЕРШАЕТ УЧАСТИЕ В ТУРНИРЕ!","СПАСИБО ЗА ЯРКУЮ ИГРУ, {NAME}!"],
    },
  },
  mascots: [
    { name: "Поп-Ит", role: "Антистресс-Звезда", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%231e1b4b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23ec4899%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpolygon%20points%3D%2253%2C46%2055%2C52%2061%2C52%2056%2C56%2058%2C62%2053%2C58%2048%2C62%2050%2C56%2045%2C52%2051%2C52%22%20fill%3D%22%23ff2a85%22%2F%3E%3Cpolygon%20points%3D%2275%2C46%2077%2C52%2083%2C52%2078%2C56%2080%2C62%2075%2C58%2070%2C62%2072%2C56%2067%2C52%2073%2C52%22%20fill%3D%22%23ff2a85%22%2F%3E%3Cpath%20d%3D%22M48%2068%20Q64%2081%2080%2068%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🌈", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ec4899%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%231e1b4b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%23facc15%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%231e1b4b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23facc15%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23facc15%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%231e1b4b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],
  ballIndicator: {
    style: "popit-bubbles",
    custom: {
      frameBg: "bg-[#17143b]/95",
      frameBorder: "border-[#facc15]",
      closedCls: "bg-gradient-to-br from-[#f43f5e] to-[#facc15] border-white text-slate-950 scale-105",
      missCls: "bg-slate-900 border-slate-700 text-slate-400",
      aimCls: "bg-[#311042] border-[#38bdf8] text-[#7dd3fc] animate-pulse",
      readyCls: "bg-[#1e1b4b] border-[#38bdf8]/45 text-[#7dd3fc]/60",
      bonusCls: "bg-gradient-to-br from-[#38bdf8] via-[#ec4899] to-[#facc15] border-white text-white scale-105",
      closedIcon: "🫧",
      missIcon: "💨",
      aimIcon: "🎈",
      bonusIcon: "👑",
      label: "🫧 POP-IT",
      labelColor: "text-[#facc15]",
      shape: "rounded-full",
    },
  },
  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#ec4899",
    stripeColor: "#38bdf8",
    numberColor: "#1e1b4b",
    fallenFill: "#311042",
    fallenStroke: "#facc15",
    fallenNumberColor: "#fde047",
    deckBorder: "rgba(250,204,21,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(244,63,94,0.3), rgba(56,189,248,0.35))",
    strikeText: "🫧 ЧПОК! ВСЕ 10!",
    fallEffect: "shatter",
  },
  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "bubble_pop",
    reverbMix: 0.20,
    rhythmStyle: "playful",
    tempoBpm: 124,
    scale: Array.of(523.0, 587.0, 659.0, 784.0, 880.0, 1047.0, 1175.0, 1319.0),
    strikeJingle: {
      notes: [523.0, 659.0, 880.0, 1047.0, 1319.0, 1047.0, 880.0, 659.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "triangle",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [523.0, 659.0, 880.0, 1047.0, 1319.0, 1047.0, 880.0, 659.0, 523.0, 659.0, 880.0, 1175.0, 1319.0, 1175.0, 880.0, 659.0, 523.0, 659.0, 880.0, 1047.0, 1319.0, 587.0, 1319.0, 1047.0, 880.0, 1047.0, 1319.0, 587.0, 784.0, 587.0, 1319.0, 1047.0],
      durs: [0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.42],
      wave: "triangle",
    },
    missJingle: {
      notes: [784.0, 659.0, 587.0, 523.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [523.0, 659.0, 880.0, 1047.0, 1319.0, 1047.0, 880.0, 659.0, 523.0, 659.0, 880.0, 1175.0, 1319.0, 1175.0, 880.0, 659.0],
      bass: [261.5, 329.5, 440.0, 523.5, 659.5, 523.5, 440.0, 329.5, 261.5, 329.5, 440.0, 587.5, 659.5, 587.5, 440.0, 329.5],
      stepMs: 194,
      wave: "triangle",
    },
    sfx: {
      strike: "popit_strike",
      spare: "popit_spare",
      miss: "popit_miss",
      foul: "popit_foul",
    },
  },
};
export default popit_theme;
