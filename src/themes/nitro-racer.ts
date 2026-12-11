/**
 * ═══ ТЕМА BoWSys v5.33+ · «Нитро Гонщик» (Автоспорт ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const nitro_racer_theme: ThemePlugin = {
  id: "nitro-racer",
  name: "Нитро Гонщик",
  category: "sport",
  genre: "Автоспорт",
  styleLabel: "ULTRA+",
  emoji: "🏎️",
  previewBg: "linear-gradient(135deg,#0a0a0a 0%,#dc2626 52%,#f97316 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#0a0a0a] via-[#1a0a0a] to-[#0d0505]",
    headerBg: "bg-[#120808]/95 text-red-50 border-b-2 border-red-600",
    accent: "bg-gradient-to-r from-red-600 to-orange-500",
    accentText: "text-orange-400",
    accentGlow: "shadow-none",
    cardBg: "bg-[#140909]/90",
    cardBorder: "border-red-500/50 border-2",
    textPrimary: "text-slate-50",
    textSecondary: "text-red-300/85",
    tableHeaderBg: "bg-red-600/20",
    tableRowHover: "hover:bg-orange-500/15",
    tableRowActive: "bg-red-600/25 border-l-4 border-orange-500",
    timerBg: "bg-red-600",
    timerBorder: "border-orange-400",
    timerText: "text-white",
    tickerBg: "bg-[#1f0808]",
    tickerText: "text-orange-300",
    glowColor: "rgba(220,38,38,0.28)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--nitro-racer",
    customCss: `.tv-theme-nitro-racer{background:#0a0a0a}
.tv-theme-nitro-racer td[data-active-frame="true"]{background:rgba(220,38,38,.18);box-shadow:inset 0 0 0 1.5px #f97316}
.tv-theme-nitro-racer [data-pin-state="fallen"]{animation:nitroPinFlame .44s steps(2,end) 1}
.tv-theme-fx--nitro-racer{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--nitro-racer{display:none!important}
[data-quality="2"] .tv-theme-fx--nitro-racer{border:3px solid rgba(220,38,38,.55)}
[data-quality="3"] .tv-theme-fx--nitro-racer{border:3px solid rgba(249,115,22,.65);background-image:radial-gradient(24px 2px at 18% 24%,#f97316 65%,transparent 76%),radial-gradient(20px 2px at 54% 68%,#dc2626 65%,transparent 76%),radial-gradient(16px 2px at 84% 32%,#fff 65%,transparent 76%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--nitro-racer,[data-quality="5"] .tv-theme-fx--nitro-racer,[data-quality="6"] .tv-theme-fx--nitro-racer{border:3px solid rgba(249,115,22,.85);background-image:radial-gradient(28px 2.5px at 14% 20%,#fff 30%,#f97316 70%,transparent 78%),radial-gradient(24px 2px at 46% 68%,#fff 30%,#dc2626 70%,transparent 78%),radial-gradient(20px 2px at 78% 28%,#fed7aa 35%,#ea580c 72%,transparent 80%),radial-gradient(18px 2px at 88% 78%,#fecaca 35%,#b91c1c 72%,transparent 80%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--nitro-racer::before,[data-quality="5"] .tv-theme-fx--nitro-racer::before,[data-quality="6"] .tv-theme-fx--nitro-racer::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(32px 3px at 10% 18%,#fff 25%,#f97316 65%,transparent 78%),radial-gradient(28px 2.5px at 28% 58%,#ffedd5 30%,#dc2626 68%,transparent 78%),radial-gradient(36px 3px at 46% 28%,#fff 25%,#ea580c 65%,transparent 78%),radial-gradient(24px 2px at 64% 74%,#fecaca 30%,#b91c1c 68%,transparent 78%),radial-gradient(32px 3px at 80% 22%,#fff 25%,#f97316 65%,transparent 78%),radial-gradient(20px 2px at 92% 62%,#fff 30%,#dc2626 68%,transparent 78%);background-size:256px 256px;opacity:.65;animation:nitroSpeed 2.8s linear infinite}
[data-quality="5"] .tv-theme-fx--nitro-racer,[data-quality="6"] .tv-theme-fx--nitro-racer{border:4px solid #f97316}
[data-quality="5"] .tv-theme-fx--nitro-racer::after,[data-quality="6"] .tv-theme-fx--nitro-racer::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(2px 28px at 16% 24%,#fff 25%,#dc2626 62%,transparent 75%),radial-gradient(2.5px 24px at 34% 68%,#ffedd5 30%,#f97316 65%,transparent 76%),radial-gradient(2px 32px at 52% 18%,#fff 25%,#ea580c 62%,transparent 75%),radial-gradient(2.5px 24px at 70% 62%,#fecaca 30%,#b91c1c 65%,transparent 76%),radial-gradient(2px 28px at 86% 30%,#fff 25%,#f97316 62%,transparent 75%),radial-gradient(2px 20px at 94% 78%,#fff 30%,#dc2626 65%,transparent 76%);background-size:256px 256px;opacity:.55;animation:nitroTurbine 3.2s linear infinite}
[data-quality="4"].tv-theme-nitro-racer::after,[data-quality="5"].tv-theme-nitro-racer::after,[data-quality="6"].tv-theme-nitro-racer::after{content:"🏎️ НИТРО УСКОРЕНИЕ · РЕКОРД ТРАССЫ! 🔥";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#7f1d1d,#dc2626,#ea580c);border:2px solid #fdba74;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:nitroBanner 18s ease-in-out infinite}
@keyframes nitroSpeed{0%{transform:translate3d(64px,0,0)}100%{transform:translate3d(-64px,0,0)}}
@keyframes nitroTurbine{0%{transform:translate3d(-32px,64px,0)}100%{transform:translate3d(32px,-64px,0)}}
@keyframes nitroBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes nitroPinFlame{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(5px,2px,0) skewX(-18deg) scale(.85);opacity:.8}100%{transform:translate3d(0,0,0) skewX(-12deg) scale(.75);opacity:.38}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#0a0a0a] via-[#1a0a0a] to-[#0d0505]",
    textClass: "text-orange-400",
    ballClass: "bg-red-500/20 border-2 border-orange-500/60",
    emoji: "🏎️",
    phase2: "ДВИГАТЕЛЬ НАГРЕТ!",
    cta: "Вжми газ и смети все кегли!",
  },

  standby: {
    color: "#f97316",
    rgb: "249,115,22",
    second: "#dc2626",
    gradient: "from-red-600 via-orange-500 to-amber-400",
  },

  welcome: {
    title: "НИТРО УСКОРЕНИЕ · СТАРТ ГОНКИ!",
    subtitle: "Обороты на максимуме · Смети все 10 кеглей на рекорд круга!",
    badge: "🏎️ NITRO · GRAND PRIX",
    borderColor: "#f97316",
    glowColor: "rgba(220,38,38,0.75)",
    emojis: ["🏎️", "🔥", "🏁", "💨"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#0a0a0a] via-[#1a0a0a] to-[#0d0505]",
    trophy: "🏆",
    title: "ЧЕМПИОН НИТРО ТРАССЫ!",
    subtitle: "АБСОЛЮТНЫЙ РЕКОРД СКОРОСТИ!",
    winnerBadge: "🏎️ NITRO CHAMPION",
    titleClass: "text-orange-400",
  },

  banners: {
    border: "#f97316",
    glow: "rgba(220,38,38,0.75)",
    anim: "spark",
    badge: "🏎️ Нитро Гонщик ULTRA+",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#120808] via-[#7f1d1d] to-[#c2410c]",
      border: "border-orange-400",
      text: "text-white",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🏎️", "🔥", "⚡", "💨", "🏁"],
      DOUBLE: ["🏎️", "🔥", "⚡"],
      TRIPLE: ["🏁", "🏎️", "🔥", "⚡"],
      TURKEY: ["👑", "🏎️", "🔥", "🏆", "🏁"],
      QUAD: ["🏁", "👑", "🏎️", "🔥"],
      FIVE_PLUS: ["🚀", "👑", "🏎️", "🏆"],
      PERFECT: ["💎", "🏆", "🔥", "⚡", "👑"],
      SPARE: ["🎯", "🔥", "🏁", "✨"],
      SPLIT: ["🔀", "🏎️", "🔥"],
      FOUL: ["🚨", "⚠️", "🏁"],
      GUTTER: ["💨", "🛞", "🏎️"],
      MISS: ["🛞", "💨", "🏎️"],
      PLAYER_JOINED: ["🏎️", "🏁", "🔥", "✨"],
      PLAYER_LEFT: ["👋", "🏎️", "🏁"],
      PLAYER_ELIMINATED: ["💀", "🛞", "🏁"],
      PLAYER_LIFE_LOST: ["💔", "🛞", "⚠️"],
      _any: ["🏎️", "🔥", "🏁"],
    },
    phrases: {
      good: [
        "НИТРО УСКОРЕНИЕ ОТ {NAME}!",
        "ИДЕАЛЬНЫЙ ЗАЕЗД, {NAME}!",
        "ФОРМУЛА ПОБЕДЫ, {NAME}!",
      ],
      bad: [
        "ПЕРЕКЛЮЧИ ПЕРЕДАЧУ, {NAME}!",
        "ВОССТАНОВИ ТРАЕКТОРИЮ, {NAME}!",
      ],
      welcome: [
        "НОВЫЙ БОЛИД НА СТАРТОВОЙ РЕШЁТКЕ — {NAME}!",
        "{NAME} ВЫХОДИТ НА ТРАССУ НИТРО!",
      ],
      farewell: [
        "ПОДИУМ ДЛЯ {NAME} · ОТЛИЧНЫЙ ЗАЕЗД!",
        "ДО НОВОГО ГРАН-ПРИ, {NAME}!",
      ],
      eliminated: [
        "ПИТ-СТОП ЗАВЕРШЁН ДЛЯ {NAME} — ВЫБЫВАЕТ ИЗ ГОНКИ!",
        "ЗАЕЗД ДЛЯ {NAME} ОКОНЧЕН!",
      ],
    },
  },

  mascots: [
    { name: "Гонщик Нитро", role: "Турбо-Пилот", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230a0a0a%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23dc2626%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23f97316%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23f97316%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23f97316%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23f97316%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%23f97316%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏁", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23dc2626%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%230a0a0a%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23f97316%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23f97316%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23f97316%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23f97316%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23f97316%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%23f97316%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230a0a0a%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23f97316%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23f97316%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23f97316%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23f97316%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23f97316%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%230a0a0a%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23f97316%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23f97316%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23f97316%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23f97316%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23f97316%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%23f97316%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],

  ballIndicator: {
    style: "nitro-bottles",
    custom: {
      frameBg: "bg-[#120808]/95",
      frameBorder: "border-orange-500",
      closedCls: "bg-gradient-to-br from-red-600 to-orange-500 border-orange-300 text-white scale-105",
      missCls: "bg-slate-900 border-slate-700 text-slate-400",
      aimCls: "bg-red-900 border-orange-400 text-orange-300 animate-pulse",
      readyCls: "bg-slate-950 border-red-500/35 text-red-200/55",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-orange-500 to-red-600 border-white text-slate-950 scale-105",
      closedIcon: "🏁",
      missIcon: "💨",
      aimIcon: "🎯",
      bonusIcon: "🔥",
      label: "🏎️ NITRO",
      labelColor: "text-orange-400",
      shape: "rounded-xl",
    },
  },

  pinDeck: {
    standFill: "#fff7ed",
    standStroke: "#dc2626",
    stripeColor: "#f97316",
    numberColor: "#0a0a0a",
    fallenFill: "#1a0a0a",
    fallenStroke: "#dc2626",
    fallenNumberColor: "#fdba74",
    deckBorder: "rgba(249,115,22,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(220,38,38,0.32), rgba(249,115,22,0.38))",
    strikeText: "🏎️ НИТРО-СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "sawtooth",
    subWave: "square",
    fx: "engine_roar",
    reverbMix: 0.20,
    rhythmStyle: "action",
    tempoBpm: 132,
    scale: Array.of(220.0, 261.63, 329.63, 392.0, 440.0, 523.25, 659.25, 880.0),
    strikeJingle: {
      notes: [220.0, 329.63, 440.0, 523.25, 880.0, 523.25, 440.0, 329.63],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sawtooth",
      subWave: "square",
    },
    welcomeJingle: {
      notes: [220.0, 392.0, 523.25, 880.0, 523.25, 392.0, 220.0, 329.63, 440.0, 659.25, 880.0, 659.25, 440.0, 329.63, 220.0, 392.0, 523.25, 880.0, 261.63, 880.0, 523.25, 392.0, 220.0, 329.63, 440.0, 523.25, 880.0, 261.63, 880.0, 523.25, 440.0, 329.63],
      durs: [0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.42],
      wave: "sawtooth",
    },
    missJingle: {
      notes: [392.0, 329.63, 261.63, 220.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "square",
    },
    bgLoop: {
      notes: [220.0, 392.0, 523.25, 880.0, 523.25, 392.0, 220.0, 329.63, 440.0, 659.25, 880.0, 659.25, 440.0, 329.63, 220.0, 392.0],
      bass: [110.0, 196.0, 261.62, 440.0, 261.62, 196.0, 110.0, 164.81, 220.0, 329.62, 440.0, 329.62, 220.0, 164.81, 110.0, 196.0],
      stepMs: 182,
      wave: "sawtooth",
    },
    sfx: {
      strike: "nitro-racer_strike",
      spare: "nitro-racer_spare",
      miss: "nitro-racer_miss",
      foul: "nitro-racer_foul",
    },
  },
};

export default nitro_racer_theme;
