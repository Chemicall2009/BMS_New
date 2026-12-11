/**
 * ═══ ТЕМА BoWSys v5.33+ · «Океан» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const ocean_theme: ThemePlugin = {
  id: "ocean", name: "Океан", category: "classic",
  genre: "Стихия", styleLabel: "ULTRA+", emoji: "🌊",
  previewBg: "linear-gradient(180deg,#083344 0%,#155e75 55%,#06b6d4 100%)",
  board: {
    bg: "bg-gradient-to-b from-[#083344] via-[#0e4f63] to-[#042f2e]",
    headerBg: "bg-[#083344]/95 text-cyan-50 border-b-2 border-cyan-400/50",
    accent: "bg-gradient-to-r from-[#06b6d4] to-[#2dd4bf]",
    accentText: "text-[#67e8f9]",
    cardBg: "bg-[#0c4a6e]/90",
    cardBorder: "border-cyan-400/45 border-2",
    textPrimary: "text-cyan-50",
    textSecondary: "text-[#a5f3fc]",
    tableHeaderBg: "bg-[#155e75]/65",
    tableRowHover: "hover:bg-cyan-400/15",
    tableRowActive: "bg-[#06b6d4]/25 border-l-4 border-[#22d3ee]",
    timerBg: "bg-[#0891b2]",
    timerBorder: "border-[#67e8f9]",
    timerText: "text-white",
    tickerBg: "bg-[#083344]",
    tickerText: "text-[#a5f3fc]",
    glowColor: "rgba(6,182,212,0.25)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--ocean",
    customCss: `.tv-theme-ocean{background:#083344}
.tv-theme-ocean td[data-active-frame="true"]{background:rgba(34,211,238,.16);box-shadow:inset 0 0 0 1.5px rgba(103,232,249,.65)}
.tv-theme-ocean [data-pin-state="fallen"]{animation:ocnPinWave .48s ease-out 1}
.tv-theme-fx--ocean{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--ocean{display:none!important}
[data-quality="2"] .tv-theme-fx--ocean{border:3px solid rgba(6,182,212,.55)}
[data-quality="3"] .tv-theme-fx--ocean{border:3px solid rgba(34,211,238,.65);background-image:radial-gradient(circle 5px at 16% 28%,transparent 50%,#a5f3fc 58%,transparent 72%),radial-gradient(circle 7px at 48% 62%,transparent 50%,#67e8f9 58%,transparent 72%),radial-gradient(circle 4px at 82% 38%,transparent 50%,#cffafe 58%,transparent 72%),radial-gradient(circle 6px at 30% 76%,transparent 50%,#a5f3fc 58%,transparent 72%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--ocean,[data-quality="5"] .tv-theme-fx--ocean,[data-quality="6"] .tv-theme-fx--ocean{border:3px solid rgba(6,182,212,.85);background-image:radial-gradient(circle 6px at 14% 22%,transparent 48%,#fff 56%,#22d3ee 66%,transparent 76%),radial-gradient(circle 8px at 46% 66%,transparent 48%,#ecfeff 56%,#06b6d4 66%,transparent 76%),radial-gradient(circle 5px at 78% 30%,transparent 48%,#fff 56%,#2dd4bf 66%,transparent 76%),radial-gradient(circle 7px at 90% 76%,transparent 48%,#cffafe 56%,#22d3ee 66%,transparent 76%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--ocean::before,[data-quality="5"] .tv-theme-fx--ocean::before,[data-quality="6"] .tv-theme-fx--ocean::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 7px at 12% 20%,transparent 46%,#ecfeff 54%,#22d3ee 66%,transparent 76%),radial-gradient(circle 9px at 28% 58%,transparent 46%,#fff 54%,#06b6d4 66%,transparent 76%),radial-gradient(circle 6px at 44% 30%,transparent 46%,#cffafe 54%,#2dd4bf 66%,transparent 76%),radial-gradient(circle 8px at 62% 74%,transparent 46%,#fff 54%,#22d3ee 66%,transparent 76%),radial-gradient(circle 7px at 78% 22%,transparent 46%,#ecfeff 54%,#06b6d4 66%,transparent 76%),radial-gradient(circle 10px at 92% 64%,transparent 46%,#fff 54%,#2dd4bf 66%,transparent 76%);background-size:256px 256px;opacity:.6;animation:ocnBubbleRise 4.2s linear infinite}
[data-quality="5"] .tv-theme-fx--ocean,[data-quality="6"] .tv-theme-fx--ocean{border:4px solid #22d3ee}
[data-quality="5"] .tv-theme-fx--ocean::after,[data-quality="6"] .tv-theme-fx--ocean::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(8px 8px at 18% 26%,rgba(165,243,252,.6) 30%,rgba(34,211,238,.2) 65%,transparent 78%),radial-gradient(10px 10px at 38% 70%,rgba(207,250,254,.5) 30%,rgba(6,182,212,.2) 65%,transparent 78%),radial-gradient(7px 7px at 58% 20%,rgba(236,254,255,.6) 30%,rgba(45,212,191,.2) 65%,transparent 78%),radial-gradient(9px 9px at 76% 64%,rgba(165,243,252,.5) 30%,rgba(34,211,238,.2) 65%,transparent 78%),radial-gradient(8px 8px at 92% 36%,rgba(207,250,254,.6) 30%,rgba(6,182,212,.2) 65%,transparent 78%);background-size:256px 256px;opacity:.5;animation:ocnCausticDrift 7s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-ocean::after,[data-quality="5"].tv-theme-ocean::after,[data-quality="6"].tv-theme-ocean::after{content:"🌊 ГЛУБИНЫ ОКЕАНА · ЖЕМЧУЖИНА! 🦪";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#0e7490,#06b6d4,#2dd4bf);border:2px solid #ecfeff;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:ocnBanner 18s ease-in-out infinite}
@keyframes ocnBubbleRise{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes ocnCausticDrift{0%{transform:translate3d(18px,22px,0)}100%{transform:translate3d(-18px,-22px,0)}}
@keyframes ocnBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes ocnPinWave{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(-5px,-4px,0) rotate(-14deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(-10deg) scale(.75);opacity:.4}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-b from-[#083344] via-[#0e4f63] to-[#042f2e]", textClass: "text-cyan-200", ballClass: "bg-cyan-600/30 border-2 border-cyan-400",
    emoji: "🌊", phase2: "ПОЙМАЙ ВОЛНУ СТРАЙКОВ!", cta: "Нырни в бездну идеального броска!",
  },
  standby: { color: "#22d3ee", rgb: "34,211,238", second: "#2dd4bf", gradient: "from-cyan-300 via-teal-400 to-blue-500" },
  welcome: {
    title: "ПОГРУЖЕНИЕ В ОКЕАН · НА СТАРТ!",
    subtitle: "Попутное течение с тобой · Поймай большую волну страйков!",
    badge: "🌊 ОКЕАН · ГЛУБИНЫ",
    borderColor: "#22d3ee",
    glowColor: "rgba(6,182,212,0.75)",
    emojis: ["🌊","🐬","🦪","🫧"],
  },
  postGame: {
    bg: "bg-gradient-to-b from-[#083344] via-[#0e4f63] to-[#042f2e]",
    trophy: "🔱",
    title: "ВОЛНА ПОБЕДЫ!",
    subtitle: "ПОВЕЛИТЕЛЬ МОРСКИХ ГЛУБИН!",
    winnerBadge: "🔱 ВЛАДЫКА ОКЕАНА",
    titleClass: "text-cyan-200",
  },
  banners: {
    border: "#22d3ee", glow: "rgba(6,182,212,0.85)", badge: "🌊 Океан ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#083344] via-[#0e7490] to-[#115e59]",
      border: "border-[#67e8f9]",
      text: "text-white",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🌊","🐬","🦪","🫧","💥"],
      DOUBLE: ["🌊","🫧","🐬"],
      TRIPLE: ["🔱","🌊","🐬","✨"],
      TURKEY: ["👑","🔱","🌊","🐬","🦪"],
      QUAD: ["🦪","👑","🔱","🌊"],
      FIVE_PLUS: ["🌟","👑","🔱","🌊"],
      PERFECT: ["👑","🔱","🌊","🏆","🦪"],
      SPARE: ["🫧","🐠","✨","🌊"],
      SPLIT: ["🐙","🌊","✨"],
      FOUL: ["⚠️","🚫","🦈"],
      GUTTER: ["💨","🌊","🐠"],
      MISS: ["🫧","💨","🌊"],
      PLAYER_JOINED: ["🐬","🌊","🫧","✨"],
      PLAYER_LEFT: ["👋","🌊","🐬"],
      PLAYER_ELIMINATED: ["🌑","🦈","🌊"],
      PLAYER_LIFE_LOST: ["💔","🫧","⚠️"],
      _any: ["🌊","🐠","🐬"],
    },
    phrases: {
      good: ["ЦУНАМИ ОТ {NAME}! ВСЕ КЕГЛИ СМЫТЫ!","ЖЕМЧУЖНЫЙ БРОСОК {NAME}!","ПОВЕЛИТЕЛЬ ОКЕАНА, {NAME}!"],
      bad: ["ОТЛИВ, {NAME} — СЛЕДУЮЩАЯ ВОЛНА ПРИНЕСЁТ СТРАЙК!","ГЛУБИНЫ ЖДУТ ТВОЕГО БРОСКА, {NAME}!"],
      welcome: ["ДОБРО ПОЖАЛОВАТЬ НА БОРТ, {NAME}!","НОВЫЙ ИССЛЕДОВАТЕЛЬ ГЛУБИН — {NAME}!"],
      farewell: ["ПОПУТНОГО ВЕТРА, {NAME} · ДО НОВЫХ ВСТРЕЧ!","ПЛАВАНИЕ ЗАВЕРШЕНО ДЛЯ {NAME}!"],
      eliminated: ["ВОЛНА УНЕСЛА {NAME} С АРЕНЫ — СПАСИБО ЗА ИГРУ!","{NAME} ЗАВЕРШАЕТ МОРСКОЙ ТУРНИР!"],
    },
  },
  mascots: [
    { name: "Капитан Немо", role: "Покоритель Глубин", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23083344%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23155e75%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🌊", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23155e75%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23083344%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%2306b6d4%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23083344%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%2306b6d4%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%2306b6d4%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23083344%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],
  ballIndicator: {
    style: "ocean-pearls",
    custom: {
      frameBg: "bg-[#083344]/95",
      frameBorder: "border-cyan-400",
      closedCls: "bg-gradient-to-br from-[#06b6d4] to-[#2dd4bf] border-white text-slate-950 scale-105",
      missCls: "bg-slate-950 border-cyan-900 text-cyan-500",
      aimCls: "bg-[#155e75] border-[#67e8f9] text-[#ecfeff] animate-pulse",
      readyCls: "bg-[#042f2e] border-cyan-500/40 text-cyan-200/55",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-[#22d3ee] to-[#2dd4bf] border-white text-slate-950 scale-105",
      closedIcon: "🫧",
      missIcon: "💨",
      aimIcon: "🦪",
      bonusIcon: "🔱",
      label: "🌊 ВОЛНА",
      labelColor: "text-[#67e8f9]",
      shape: "rounded-full",
    },
  },
  pinDeck: {
    standFill: "#ecfeff",
    standStroke: "#22d3ee",
    stripeColor: "#0891b2",
    numberColor: "#083344",
    fallenFill: "#0c4a6e",
    fallenStroke: "#06b6d4",
    fallenNumberColor: "#a5f3fc",
    deckBorder: "rgba(103,232,249,0.55)",
    deckGlow: "linear-gradient(to bottom, rgba(6,182,212,0.28), rgba(45,212,191,0.38))",
    strikeText: "🌊 ЦУНАМИ СТРАЙКА!",
    fallEffect: "sparks",
  },
  audio: {
    leadWave: "sine",
    subWave: "triangle",
    fx: "bubble_pop",
    reverbMix: 0.20,
    rhythmStyle: "warm",
    tempoBpm: 110,
    scale: Array.of(262.0, 330.0, 392.0, 494.0, 587.0, 659.0, 784.0, 988.0),
    strikeJingle: {
      notes: [262.0, 392.0, 587.0, 659.0, 988.0, 659.0, 587.0, 392.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sine",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [262.0, 494.0, 659.0, 988.0, 659.0, 494.0, 262.0, 392.0, 587.0, 784.0, 988.0, 784.0, 587.0, 392.0, 262.0, 494.0, 659.0, 988.0, 330.0, 988.0, 659.0, 494.0, 262.0, 392.0, 587.0, 659.0, 988.0, 330.0, 988.0, 659.0, 587.0, 392.0],
      durs: [0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.218, 0.42],
      wave: "sine",
    },
    missJingle: {
      notes: [494.0, 392.0, 330.0, 262.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "triangle",
    },
    bgLoop: {
      notes: [262.0, 494.0, 659.0, 988.0, 659.0, 494.0, 262.0, 392.0, 587.0, 784.0, 988.0, 784.0, 587.0, 392.0, 262.0, 494.0],
      bass: [131.0, 247.0, 329.5, 494.0, 329.5, 247.0, 131.0, 196.0, 293.5, 392.0, 494.0, 392.0, 293.5, 196.0, 131.0, 247.0],
      stepMs: 218,
      wave: "sine",
    },
    sfx: {
      strike: "ocean_strike",
      spare: "ocean_spare",
      miss: "ocean_miss",
      foul: "ocean_foul",
    },
  },
};
export default ocean_theme;
