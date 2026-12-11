/**
 * ═══ ТЕМА BoWSys v5.33+ · «Микросхема» (Схемотехника ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const circuit_theme: ThemePlugin = {
  id: "circuit",
  name: "Микросхема",
  category: "cyber",
  genre: "Схемотехника",
  styleLabel: "ULTRA+",
  emoji: "🔌",
  previewBg: "linear-gradient(135deg,#020617 0%,#22d3ee 52%,#d946ef 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#020617] via-[#061027] to-[#0a1230]",
    headerBg: "bg-[#0a1230]/95 text-cyan-50 border-b-2 border-cyan-400/50",
    accent: "bg-gradient-to-r from-cyan-500 to-fuchsia-500",
    accentText: "text-cyan-300",
    accentGlow: "shadow-none",
    cardBg: "bg-[#0b122b]/90",
    cardBorder: "border-cyan-400/45 border-2",
    textPrimary: "text-cyan-50",
    textSecondary: "text-cyan-200/80",
    tableHeaderBg: "bg-cyan-500/18",
    tableRowHover: "hover:bg-cyan-400/12",
    tableRowActive: "bg-cyan-500/25 border-l-4 border-fuchsia-400",
    timerBg: "bg-cyan-600",
    timerBorder: "border-cyan-400/70",
    timerText: "text-white",
    tickerBg: "bg-[#08122e]",
    tickerText: "text-cyan-300",
    glowColor: "rgba(34,211,238,0.25)",
    fontFamily: "font-sans font-bold",
    fxClass: "tv-theme-fx--circuit",
    customCss: `.tv-theme-circuit{background:#020617}
.tv-theme-circuit td[data-active-frame="true"]{background:rgba(34,211,238,.16);box-shadow:inset 0 0 0 1.5px rgba(217,70,239,.7)}
.tv-theme-circuit [data-pin-state="fallen"]{animation:circPinShort .42s steps(2,end) 1}
.tv-theme-fx--circuit{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--circuit{display:none!important}
[data-quality="2"] .tv-theme-fx--circuit{border:3px solid rgba(34,211,238,.5)}
[data-quality="3"] .tv-theme-fx--circuit{border:3px solid rgba(217,70,239,.55);background-image:linear-gradient(90deg,transparent 46%,rgba(34,211,238,.55) 49%,rgba(34,211,238,.55) 51%,transparent 54%),linear-gradient(transparent 46%,rgba(34,211,238,.4) 49%,rgba(34,211,238,.4) 51%,transparent 54%),radial-gradient(circle 10px at 24% 48%,transparent 52%,#22d3ee 56%,#0e7490 70%,transparent 74%),radial-gradient(circle 9px at 68% 64%,transparent 52%,#d946ef 56%,#701a75 70%,transparent 74%),radial-gradient(circle 8px at 84% 30%,transparent 52%,#fde047 56%,#a16207 70%,transparent 74%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--circuit,[data-quality="5"] .tv-theme-fx--circuit,[data-quality="6"] .tv-theme-fx--circuit{border:3px solid rgba(34,211,238,.75);background-image:linear-gradient(90deg,transparent 46%,rgba(34,211,238,.6) 49%,rgba(34,211,238,.6) 51%,transparent 54%),linear-gradient(transparent 46%,rgba(217,70,239,.45) 49%,rgba(217,70,239,.45) 51%,transparent 54%),radial-gradient(circle 12px at 16% 22%,transparent 52%,#22d3ee 56%,#0e7490 70%,transparent 74%),radial-gradient(circle 11px at 46% 68%,transparent 52%,#d946ef 56%,#701a75 70%,transparent 74%),radial-gradient(circle 10px at 78% 28%,transparent 52%,#a5f3fc 56%,#155e75 70%,transparent 74%),radial-gradient(2.5px 22px at 90% 76%,#fde047 40%,#22d3ee 70%,transparent 78%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--circuit::before,[data-quality="5"] .tv-theme-fx--circuit::before,[data-quality="6"] .tv-theme-fx--circuit::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:linear-gradient(90deg,transparent 44%,rgba(74,222,128,.5) 48%,rgba(74,222,128,.5) 52%,transparent 56%),radial-gradient(circle 11px at 14% 58%,transparent 52%,#4ade80 56%,#166534 70%,transparent 74%),radial-gradient(2.5px 26px at 32% 24%,#bbf7d0 30%,#16a34a 70%,transparent 78%),radial-gradient(circle 10px at 56% 44%,transparent 52%,#86efac 56%,#15803d 70%,transparent 74%),radial-gradient(2.5px 24px at 74% 70%,#bbf7d0 30%,#16a34a 70%,transparent 78%),radial-gradient(12px 2.5px at 92% 34%,#fff 30%,#22c55e 68%,transparent 76%);background-size:256px 256px;opacity:.6;animation:circPulse 2.6s linear infinite}
[data-quality="5"] .tv-theme-fx--circuit,[data-quality="6"] .tv-theme-fx--circuit{border:4px solid #22d3ee}
[data-quality="5"] .tv-theme-fx--circuit::after,[data-quality="6"] .tv-theme-fx--circuit::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:linear-gradient(transparent 44%,rgba(217,70,239,.5) 48%,rgba(217,70,239,.5) 52%,transparent 56%),radial-gradient(circle 10px at 22% 74%,transparent 52%,#f0abfc 56%,#701a75 70%,transparent 74%),radial-gradient(16px 2.5px at 44% 18%,#fff 30%,#d946ef 62%,transparent 75%),radial-gradient(circle 9px at 64% 56%,transparent 52%,#fde047 56%,#a16207 70%,transparent 74%),radial-gradient(14px 2.5px at 84% 30%,#fff 30%,#22d3ee 62%,transparent 75%),radial-gradient(12px 2px at 94% 80%,#fff 30%,#d946ef 65%,transparent 76%);background-size:256px 256px;opacity:.55;animation:circSignal 2.2s ease-in-out infinite alternate}
[data-quality="5"].tv-theme-circuit::after,[data-quality="6"].tv-theme-circuit::after{content:"🔌 МИКРОСХЕМА · ЦЕПЬ ЗАМКНУТА! ⚡";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#155e75,#0891b2,#701a75);border:2px solid #67e8f9;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:circBanner 18s ease-in-out infinite}
@keyframes circPulse{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes circSignal{0%{transform:translate3d(-28px,14px,0)}100%{transform:translate3d(28px,-14px,0)}}
@keyframes circBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes circPinShort{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(-5px,2px,0) skewX(-18deg) scale(.86);opacity:.8}100%{transform:translate3d(0,0,0) skewX(-12deg) scale(.75);opacity:.38}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#020617] via-[#061027] to-[#0a1230]",
    textClass: "text-cyan-300",
    ballClass: "bg-cyan-500/20 border-2 border-fuchsia-400/60",
    emoji: "🔌",
    phase2: "ПЛАТА АКТИВИРОВАНА!",
    cta: "Замкни цепь из 10 кеглей!",
  },

  standby: {
    color: "#22d3ee",
    rgb: "34,211,238",
    second: "#d946ef",
    gradient: "from-cyan-300 via-blue-400 to-indigo-500",
  },

  welcome: {
    title: "ПЛАТА АКТИВИРОВАНА · ПИТАНИЕ ПОДАНО!",
    subtitle: "Тактовая частота на максимуме · Замкни цепь из 10 кеглей!",
    badge: "🔌 PCB · МИКРОСХЕМА",
    borderColor: "#22d3ee",
    glowColor: "rgba(34,211,238,0.75)",
    emojis: ["🔌", "⚡", "💡", "🤖"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#020617] via-[#061027] to-[#0a1230]",
    trophy: "🏆",
    title: "ВЫЧИСЛЕНИЯ ЗАВЕРШЕНЫ • 100%!",
    subtitle: "ПРОЦЕССОР ПОБЕДЫ БЕЗ СБОЕВ!",
    winnerBadge: "⚡ ROOT АДМИН",
    titleClass: "text-cyan-300",
  },

  banners: {
    border: "#22d3ee",
    glow: "rgba(56,189,248,0.75)",
    anim: "spark",
    badge: "🔌 Микросхема ULTRA+",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#020617] via-[#155e75] to-[#581c87]",
      border: "border-cyan-300",
      text: "text-cyan-50",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["⚡", "🔌", "💡", "🔥", "💥"],
      DOUBLE: ["⚡", "🔌", "💡"],
      TRIPLE: ["🤖", "⚡", "🔌", "🔥"],
      TURKEY: ["🤖", "⚡", "🔌", "🏆", "👑"],
      QUAD: ["💡", "👑", "⚡", "🔌"],
      FIVE_PLUS: ["🚀", "💡", "⚡", "👑"],
      PERFECT: ["👑", "💎", "⚡", "🏆", "🔌"],
      SPARE: ["🔧", "⚡", "💡", "✨"],
      SPLIT: ["🔀", "🔌", "⚡"],
      FOUL: ["⚠️", "🚫", "🔌"],
      GUTTER: ["💨", "🔌", "⚡"],
      MISS: ["📡", "💨", "🔌"],
      PLAYER_JOINED: ["🔌", "⚡", "🤖", "✨"],
      PLAYER_LEFT: ["👋", "🔌", "⚡"],
      PLAYER_ELIMINATED: ["💀", "🔌", "⚠️"],
      PLAYER_LIFE_LOST: ["💔", "⚡", "⚠️"],
      _any: ["🔌", "⚡", "💡"],
    },
    phrases: {
      good: [
        "СИГНАЛ ПРОШЁЛ! {NAME} ЗАМКНУЛ ЦЕПЬ!",
        "ТОК ПОДАН, {NAME}! КОНТАКТ ЕСТЬ!",
        "{NAME} ВЫЖЕГ ВСЕ ДОРОЖКИ!",
        "ПРОЦЕССОР {NAME} НА ПОЛНОЙ ЧАСТОТЕ!",
      ],
      bad: [
        "ПЕРЕЗАГРУЗКА КОНТАКТОВ, {NAME}!",
        "КОРОТКОЕ ЗАМЫКАНИЕ, {NAME}!",
        "{NAME}, СИГНАЛ ПОТЕРЯН! ПОВТОР!",
      ],
      welcome: [
        "НОВЫЙ МОДУЛЬ ПОДКЛЮЧЁН — ПРИВЕТСТВУЕМ {NAME}!",
        "КОНТАКТ УСТАНОВЛЕН: {NAME} В СИСТЕМЕ!",
      ],
      farewell: [
        "ПИТАНИЕ ОТКЛЮЧЕНО · ДО ВСТРЕЧИ, {NAME}!",
        "ТЕСТ ДЛЯ {NAME} ЗАВЕРШЁН БЕЗ ОШИБОК!",
      ],
      eliminated: [
        "ОБРЫВ ЦЕПИ ДЛЯ {NAME} — ВЫБЫВАЕТ ИЗ ТЕСТА!",
        "ПРОЦЕСС {NAME} ЗАВЕРШЁН!",
      ],
    },
  },

  mascots: [
    { name: "Кибер-Плата", role: "Микрочип", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23020617%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2322d3ee%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2250%22%20rx%3D%2214%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Cline%20x1%3D%2264%22%20y1%3D%2234%22%20x2%3D%2264%22%20y2%3D%2218%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%223.5%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2216%22%20r%3D%225%22%20fill%3D%22%23d946ef%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%2322c55e%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%2322c55e%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔌", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2322d3ee%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23020617%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2250%22%20rx%3D%2214%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Cline%20x1%3D%2264%22%20y1%3D%2234%22%20x2%3D%2264%22%20y2%3D%2218%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%223.5%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2216%22%20r%3D%225%22%20fill%3D%22%23d946ef%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%23d946ef%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23020617%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2250%22%20rx%3D%2214%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Cline%20x1%3D%2264%22%20y1%3D%2234%22%20x2%3D%2264%22%20y2%3D%2218%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%223.5%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2216%22%20r%3D%225%22%20fill%3D%22%23d946ef%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23d946ef%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23d946ef%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23020617%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2250%22%20rx%3D%2214%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Cline%20x1%3D%2264%22%20y1%3D%2234%22%20x2%3D%2264%22%20y2%3D%2218%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%223.5%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2216%22%20r%3D%225%22%20fill%3D%22%23d946ef%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%23d946ef%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],

  ballIndicator: {
    style: "circuit-chips",
    custom: {
      frameBg: "bg-[#0a1230]/95",
      frameBorder: "border-cyan-400",
      closedCls: "bg-gradient-to-br from-cyan-500 to-fuchsia-500 border-cyan-300 text-white scale-105",
      missCls: "bg-slate-900 border-slate-700 text-slate-400",
      aimCls: "bg-cyan-900/90 border-fuchsia-300 text-fuchsia-200 animate-pulse",
      readyCls: "bg-slate-950 border-cyan-500/40 text-cyan-200/50",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-cyan-400 to-fuchsia-500 border-white text-slate-950 scale-105",
      closedIcon: "⚡",
      missIcon: "💨",
      aimIcon: "🎯",
      bonusIcon: "💡",
      label: "🔌 PCB",
      labelColor: "text-cyan-300",
      shape: "rounded-xl",
    },
  },

  pinDeck: {
    standFill: "#ecfeff",
    standStroke: "#22d3ee",
    stripeColor: "#d946ef",
    numberColor: "#020617",
    fallenFill: "#0b122b",
    fallenStroke: "#0891b2",
    fallenNumberColor: "#67e8f9",
    deckBorder: "rgba(34,211,238,0.6)",
    deckGlow: "linear-gradient(to bottom, rgba(34,211,238,0.28), rgba(217,70,239,0.35))",
    strikeText: "🔌 ЦЕПЬ ЗАМКНУТА!",
    fallEffect: "glitch",
  },

  audio: {
    leadWave: "square",
    subWave: "sine",
    fx: "matrix_blip",
    reverbMix: 0.20,
    rhythmStyle: "synth",
    tempoBpm: 118,
    scale: Array.of(220.0, 261.63, 329.63, 392.0, 440.0, 523.25, 659.25, 880.0),
    strikeJingle: {
      notes: [220.0, 329.63, 440.0, 523.25, 880.0, 523.25, 440.0, 329.63],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "square",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [220.0, 329.63, 440.0, 659.25, 880.0, 659.25, 440.0, 329.63, 220.0, 329.63, 440.0, 523.25, 880.0, 523.25, 440.0, 329.63, 220.0, 392.0, 523.25, 880.0, 261.63, 880.0, 523.25, 392.0, 220.0, 329.63, 440.0, 659.25, 880.0, 659.25, 440.0, 329.63],
      durs: [0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.203, 0.42],
      wave: "square",
    },
    missJingle: {
      notes: [392.0, 329.63, 261.63, 220.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [220.0, 329.63, 440.0, 659.25, 880.0, 659.25, 440.0, 329.63, 220.0, 329.63, 440.0, 523.25, 880.0, 523.25, 440.0, 329.63],
      bass: [110.0, 164.81, 220.0, 329.62, 440.0, 329.62, 220.0, 164.81, 110.0, 164.81, 220.0, 261.62, 440.0, 261.62, 220.0, 164.81],
      stepMs: 203,
      wave: "square",
    },
    sfx: {
      strike: "circuit_strike",
      spare: "circuit_spare",
      miss: "circuit_miss",
      foul: "circuit_foul",
    },
  },
};

export default circuit_theme;
