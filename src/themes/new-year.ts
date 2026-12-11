/**
 * ═══ ТЕМА BoWSys v5.33+ · «Новый год» (Зимняя Сказка ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const new_year_theme: ThemePlugin = {
  id: "new-year",
  name: "Новый год",
  category: "classic",
  genre: "Праздник / Зима",
  styleLabel: "ULTRA+",
  emoji: "🎄",
  previewBg: "linear-gradient(135deg,#060b19 0%,#0d1f3d 50%,#fbbf24 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#060b19] via-[#0d1f3d] to-[#081226]",
    headerBg: "bg-[#09152b]/95 text-[#f8fafc] border-b-2 border-[#fbbf24]/60",
    accent: "bg-gradient-to-r from-[#38bdf8] to-[#fbbf24]",
    accentText: "text-[#fbbf24]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#0f2142]/90",
    cardBorder: "border-[#7dd3fc]/45 border-2",
    textPrimary: "text-[#f8fafc]",
    textSecondary: "text-[#bae6fd]",
    tableHeaderBg: "bg-[#38bdf8]/20",
    tableRowHover: "hover:bg-[#38bdf8]/12",
    tableRowActive: "bg-[#38bdf8]/25 border-l-4 border-[#fbbf24]",
    timerBg: "bg-[#0284c7]",
    timerBorder: "border-[#fde047]",
    timerText: "text-white",
    tickerBg: "bg-[#09152b]",
    tickerText: "text-[#fde047]",
    glowColor: "rgba(56,189,248,0.24)",
    fontFamily: "font-serif font-bold",
    fxClass: "tv-theme-fx--new-year",
    customCss: `.tv-theme-new-year{background:#060b19}\n.tv-theme-new-year td[data-active-frame="true"]{background:rgba(56,189,248,.16);box-shadow:inset 0 0 0 1.5px #fbbf24}\n.tv-theme-new-year [data-pin-state="fallen"]{animation:nyPinSnow .48s ease-out 1}\n.tv-theme-fx--new-year{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}\n[data-quality="1"] .tv-theme-fx--new-year{display:none!important}\n[data-quality="2"] .tv-theme-fx--new-year{border:3px solid #0284c78c}\n[data-quality="3"] .tv-theme-fx--new-year{border:3px solid #fbbf24a6;background-image:radial-gradient(2.5px 2.5px at 16% 24%,#fff 70%,transparent 80%),radial-gradient(3px 3px at 52% 66%,#bae6fd 70%,transparent 80%),radial-gradient(2px 2px at 84% 32%,#fde047 70%,transparent 80%),radial-gradient(4px 4px at 34% 88%,#fbbf24 60%,transparent 76%);background-size:256px 256px;opacity:.45}\n[data-quality="4"] .tv-theme-fx--new-year,[data-quality="5"] .tv-theme-fx--new-year,[data-quality="6"] .tv-theme-fx--new-year{border:3px solid #fbbf24d9;background-image:radial-gradient(3px 3px at 14% 20%,#fff 66%,transparent 78%),radial-gradient(3.5px 3.5px at 46% 66%,#e0f2fe 66%,transparent 78%),radial-gradient(2.5px 2.5px at 78% 28%,#fff 66%,transparent 78%),radial-gradient(3px 3px at 88% 78%,#bae6fd 66%,transparent 78%),radial-gradient(5px 5px at 30% 90%,#fde047 56%,transparent 76%);background-size:256px 256px;opacity:.5}\n[data-quality="4"] .tv-theme-fx--new-year::before,[data-quality="5"] .tv-theme-fx--new-year::before,[data-quality="6"] .tv-theme-fx--new-year::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 3px at 10% 18%,#fff 62%,transparent 78%),radial-gradient(4px 4px at 28% 58%,#e0f2fe 62%,transparent 78%),radial-gradient(2.5px 2.5px at 46% 28%,#fff 62%,transparent 78%),radial-gradient(3.5px 3.5px at 64% 74%,#bae6fd 62%,transparent 78%),radial-gradient(3px 3px at 80% 22%,#fff 62%,transparent 78%),radial-gradient(2px 2px at 92% 62%,#e0f2fe 62%,transparent 78%);background-size:256px 256px;opacity:.62;animation:nyA 4.4s linear infinite}\n[data-quality="5"] .tv-theme-fx--new-year,[data-quality="6"] .tv-theme-fx--new-year{border:4px solid #fbbf24}\n[data-quality="5"] .tv-theme-fx--new-year::after,[data-quality="6"] .tv-theme-fx--new-year::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(6px 6px at 16% 26%,#fef08a 34%,rgba(251,191,36,.30) 66%,transparent 76%),radial-gradient(6px 6px at 34% 68%,#fecdd3 34%,rgba(220,38,38,.28) 66%,transparent 76%),radial-gradient(6px 6px at 52% 20%,#cffafe 34%,rgba(56,189,248,.30) 66%,transparent 76%),radial-gradient(6px 6px at 70% 62%,#bbf7d0 34%,rgba(22,163,74,.28) 66%,transparent 76%),radial-gradient(6px 6px at 86% 32%,#fef08a 34%,rgba(251,191,36,.30) 66%,transparent 76%),radial-gradient(5px 5px at 94% 78%,#e9d5ff 34%,rgba(168,85,247,.28) 66%,transparent 76%);background-size:256px 256px;opacity:.52;animation:nyB 6.2s linear infinite}\n[data-quality="4"].tv-theme-new-year::after,[data-quality="5"].tv-theme-new-year::after,[data-quality="6"].tv-theme-new-year::after{content:"🎄 С НОВЫМ ГОДОМ! ПОДАРОК-СТРАЙК! 🎅";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#09152b,#0284c7,#b45309);border:2px solid #fde047;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:nyBanner 18s ease-in-out infinite}\n@keyframes nyA{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}\n@keyframes nyB{0%{transform:translate3d(-32px,-12px,0)}100%{transform:translate3d(32px,12px,0)}}\n@keyframes nyBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}\n@keyframes nyPinSnow{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(-5px,-5px,0) rotate(-14deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(-10deg) scale(.75);opacity:.4}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#060b19] via-[#0d1f3d] to-[#081226]",
    textClass: "text-[#fbbf24]",
    ballClass: "bg-white/15 border-2 border-current",
    emoji: "🎄",
    phase2: "ЁЛКА ЗАЖГЛАСЬ — ДОРОЖКА ЖДЁТ!",
    cta: "Загадай страйк под бой курантов!",
  },

  standby: {
    color: "#38bdf8",
    rgb: "56,189,248",
    second: "#fbbf24",
    gradient: "from-sky-300 via-blue-400 to-amber-300",
  },

  welcome: {
    title: "С НОВЫМ ГОДОМ · ПРАЗДНИЧНЫЙ СТАРТ!",
    subtitle: "Огни на ёлке зажглись · Загадай страйк под звон бубенцов!",
    badge: "🎄 НОВЫЙ ГОД · ЗИМА",
    borderColor: "#fbbf24",
    glowColor: "rgba(56,189,248,0.75)",
    emojis: ["🎄", "🎅", "❄️", "🎁"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#060b19] via-[#0d1f3d] to-[#081226]",
    trophy: "🎄",
    title: "С НОВЫМ ГОДОМ И ПОБЕДОЙ!",
    subtitle: "ДЕД МОРОЗ ВРУЧАЕТ КУБОК!",
    winnerBadge: "🎅 ЧЕМПИОН ЗИМЫ",
    titleClass: "text-[#fde047]",
  },

  banners: {
    border: "#fbbf24",
    glow: "rgba(56,189,248,0.75)",
    badge: "🎄 Новый год ULTRA+",
    anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#09152b] via-[#0284c7] to-[#b45309]",
      border: "border-[#fde047]",
      text: "text-white",
      font: "font-serif font-black tracking-wide",
    },
    emojis: {
      STRIKE: ["🎅", "🎄", "❄️", "✨", "🎁"],
      DOUBLE: ["🎄", "❄️", "✨"],
      TRIPLE: ["🎅", "🎄", "🎁", "🔥"],
      TURKEY: ["👑", "🎄", "❄️", "🏆", "🎅"],
      QUAD: ["🎁", "👑", "🎄", "❄️"],
      FIVE_PLUS: ["🌟", "👑", "🎄", "🎅"],
      PERFECT: ["👑", "💎", "🎄", "🌟", "🎅"],
      SPARE: ["⛄", "🎁", "✨", "❄️"],
      SPLIT: ["❄️", "🎁", "🎄"],
      FOUL: ["⚠️", "🚫", "⛄"],
      GUTTER: ["❄️", "💨", "⛄"],
      MISS: ["⛄", "💨", "❄️"],
      PLAYER_JOINED: ["🎅", "🎄", "🎁", "✨"],
      PLAYER_LEFT: ["👋", "🎄", "❄️"],
      PLAYER_ELIMINATED: ["⛄", "❄️", "🎄"],
      PLAYER_LIFE_LOST: ["💔", "❄️", "⚠️"],
      _any: ["🎄", "❄️", "🎁"],
    },
    phrases: {
      good: [
        "НОВОГОДНЕЕ ЧУДО ОТ {NAME}!",
        "ПОДАРОК ПОД ЁЛОЧКУ — СТРАЙК {NAME}!",
        "СНЕЖНАЯ ТОЧНОСТЬ, {NAME}!",
      ],
      bad: [
        "ДЕД МОРОЗ ДЕРЖИТ КУЛАЧКИ ЗА {NAME}!",
        "ЗАГАДАЙ ЖЕЛАНИЕ И ПОВТОРИ, {NAME}!",
      ],
      welcome: [
        "ХО-ХО-ХО! К ПРАЗДНИКУ ПРИСОЕДИНЯЕТСЯ {NAME}!",
        "ПОДАРОК НА ДОРОЖКЕ — ВСТРЕЧАЕМ {NAME}!",
      ],
      farewell: [
        "С НАСТУПАЮЩИМ, {NAME} · ДО НОВЫХ ВСТРЕЧ!",
        "ПРАЗДНИЧНАЯ ПАРТИЯ ДЛЯ {NAME} ЗАВЕРШЕНА!",
      ],
      eliminated: [
        "ЗИМНЯЯ СКАЗКА ДЛЯ {NAME} ЗАВЕРШЕНА — СПАСИБО ЗА ИГРУ!",
        "{NAME} ПОКИДАЕТ НОВОГОДНИЙ ТУРНИР!",
      ],
    },
  },

  mascots: [
    { name: "Дед Мороз", role: "Волшебник Зимы", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23060b19%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%230d1f3d%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%230284c7%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%230284c7%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🎅", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230d1f3d%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23060b19%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%23fbbf24%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23060b19%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23fbbf24%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23fbbf24%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23060b19%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],

  ballIndicator: {
    style: "newyear-ornaments",
    custom: {
      frameBg: "bg-[#09152b]/95",
      frameBorder: "border-[#fbbf24]",
      closedCls: "bg-gradient-to-br from-[#fbbf24] to-[#dc2626] border-[#f8fafc] text-white scale-105",
      missCls: "bg-[#060b19] border-[#0284c7] text-[#bae6fd]",
      aimCls: "bg-[#0284c7] border-[#fde047] text-white animate-pulse",
      readyCls: "bg-[#040814] border-[#7dd3fc]/35 text-[#bae6fd]/55",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-[#38bdf8] to-[#dc2626] border-white text-white scale-105",
      closedIcon: "🎄",
      missIcon: "⛄",
      aimIcon: "❄️",
      bonusIcon: "🎁",
      label: "🎅 НГ",
      labelColor: "text-[#fde047]",
      shape: "rounded-full",
    },
  },

  pinDeck: {
    standFill: "#f8fafc",
    standStroke: "#38bdf8",
    stripeColor: "#dc2626",
    numberColor: "#09152b",
    fallenFill: "#0f2142",
    fallenStroke: "#fbbf24",
    fallenNumberColor: "#fde047",
    deckBorder: "rgba(251,191,36,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(56,189,248,0.28), rgba(251,191,36,0.38))",
    strikeText: "🎄 ПОДАРОК-СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "sine",
    subWave: "triangle",
    fx: "sleigh_bell",
    reverbMix: 0.20,
    rhythmStyle: "royal",
    tempoBpm: 112,
    scale: Array.of(392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99, 987.77),
    strikeJingle: {
      notes: [392.0, 493.88, 587.33, 659.25, 987.77, 659.25, 587.33, 493.88],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sine",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [392.0, 493.88, 587.33, 659.25, 987.77, 659.25, 587.33, 493.88, 392.0, 493.88, 587.33, 783.99, 987.77, 783.99, 587.33, 493.88, 392.0, 493.88, 587.33, 659.25, 987.77, 440.0, 987.77, 659.25, 587.33, 659.25, 987.77, 440.0, 523.25, 440.0, 987.77, 659.25],
      durs: [0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.42],
      wave: "sine",
    },
    missJingle: {
      notes: [523.25, 493.88, 440.0, 392.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "triangle",
    },
    bgLoop: {
      notes: [392.0, 493.88, 587.33, 659.25, 987.77, 659.25, 587.33, 493.88, 392.0, 493.88, 587.33, 783.99, 987.77, 783.99, 587.33, 493.88],
      bass: [196.0, 246.94, 293.67, 329.62, 493.88, 329.62, 293.67, 246.94, 196.0, 246.94, 293.67, 392.0, 493.88, 392.0, 293.67, 246.94],
      stepMs: 214,
      wave: "sine",
    },
    sfx: {
      strike: "new-year_strike",
      spare: "new-year_spare",
      miss: "new-year_miss",
      foul: "new-year_foul",
    },
  },
};

export default new_year_theme;
