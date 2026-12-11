/**
 * ═══ ТЕМА BoWSys v5.33+ · «Золото VIP» (Королевский Зал ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const royal_gold_theme: ThemePlugin = {
  id: "royal-gold",
  name: "Золото VIP",
  category: "classic",
  genre: "VIP / Премиум",
  styleLabel: "ULTRA+",
  emoji: "👑",
  previewBg: "linear-gradient(135deg,#0b0805 0%,#b45309 50%,#fde047 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#0b0805] via-[#1c1306] to-[#0b0805]",
    headerBg: "bg-[#1a1206]/95 text-[#fef3c7] border-b-2 border-amber-400/60",
    accent: "bg-gradient-to-r from-amber-500 to-yellow-300",
    accentText: "text-amber-300",
    accentGlow: "shadow-none",
    cardBg: "bg-[#1a1206]/90",
    cardBorder: "border-amber-400/45 border-2",
    textPrimary: "text-[#fef3c7]",
    textSecondary: "text-amber-200/80",
    tableHeaderBg: "bg-amber-500/18",
    tableRowHover: "hover:bg-amber-400/12",
    tableRowActive: "bg-amber-500/25 border-l-4 border-amber-300",
    timerBg: "bg-amber-500",
    timerBorder: "border-amber-200",
    timerText: "text-[#1c1206]",
    tickerBg: "bg-[#3a2708]",
    tickerText: "text-amber-200",
    glowColor: "rgba(251,191,36,0.22)",
    fontFamily: "font-serif font-bold",
    fxClass: "tv-theme-fx--royal-gold",
    customCss: `.tv-theme-royal-gold{background:#0b0805}\n.tv-theme-royal-gold td[data-active-frame="true"]{background:rgba(251,191,36,.16);box-shadow:inset 0 0 0 1.5px #fde047}\n.tv-theme-royal-gold [data-pin-state="fallen"]{animation:rgPinCrown .48s ease-out 1}\n.tv-theme-fx--royal-gold{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}\n[data-quality="1"] .tv-theme-fx--royal-gold{display:none!important}\n[data-quality="2"] .tv-theme-fx--royal-gold{border:3px solid rgba(251,191,36,.5)}\n[data-quality="3"] .tv-theme-fx--royal-gold{border:3px solid rgba(253,224,71,.65);background-image:radial-gradient(3px 3px at 16% 24%,#fbbf24 66%,transparent 78%),radial-gradient(3px 3px at 52% 66%,#f59e0b 66%,transparent 78%),radial-gradient(2.5px 2.5px at 84% 32%,#fde047 66%,transparent 78%);background-size:256px 256px;opacity:.45}\n[data-quality="4"] .tv-theme-fx--royal-gold,[data-quality="5"] .tv-theme-fx--royal-gold,[data-quality="6"] .tv-theme-fx--royal-gold{border:3px solid rgba(253,224,71,.65);background-image:radial-gradient(4px 4px at 14% 20%,#fff 30%,#fbbf24 68%,transparent 78%),radial-gradient(3.5px 3.5px at 46% 66%,#fef08a 34%,#f59e0b 70%,transparent 80%),radial-gradient(4px 4px at 78% 28%,#fff 30%,#fde047 68%,transparent 78%),radial-gradient(3px 3px at 88% 78%,#fcd34d 62%,transparent 78%);background-size:256px 256px;opacity:.5}\n[data-quality="4"] .tv-theme-fx--royal-gold::before,[data-quality="5"] .tv-theme-fx--royal-gold::before,[data-quality="6"] .tv-theme-fx--royal-gold::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(2.5px 14px at 10% 18%,#fff 26%,#fde047 64%,transparent 78%),radial-gradient(4px 4px at 28% 58%,#fef3c7 30%,#fbbf24 66%,transparent 78%),radial-gradient(2.5px 16px at 46% 28%,#fff 26%,#f59e0b 64%,transparent 78%),radial-gradient(4.5px 4.5px at 64% 74%,#fef08a 30%,#d97706 66%,transparent 78%),radial-gradient(2.5px 14px at 80% 22%,#fff 26%,#fbbf24 64%,transparent 78%),radial-gradient(3.5px 3.5px at 92% 62%,#fff 30%,#fde047 66%,transparent 78%);background-size:256px 256px;opacity:.62;animation:rgA 4.6s linear infinite}\n[data-quality="5"] .tv-theme-fx--royal-gold,[data-quality="6"] .tv-theme-fx--royal-gold{border:4px solid rgba(253,224,71,.65)}\n[data-quality="5"] .tv-theme-fx--royal-gold::after,[data-quality="6"] .tv-theme-fx--royal-gold::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(7px 7px at 16% 26%,#fff 24%,#fde047 60%,transparent 74%),radial-gradient(6px 6px at 34% 68%,#fef3c7 28%,#f59e0b 62%,transparent 76%),radial-gradient(7px 7px at 52% 20%,#fff 24%,#fbbf24 60%,transparent 74%),radial-gradient(6px 6px at 70% 62%,#fef08a 28%,#d97706 62%,transparent 76%),radial-gradient(7px 7px at 86% 32%,#fff 24%,#fde047 60%,transparent 74%),radial-gradient(5px 5px at 94% 78%,#fff 28%,#fbbf24 62%,transparent 76%);background-size:256px 256px;opacity:.52;animation:rgB 6.4s linear infinite}\n[data-quality="4"].tv-theme-royal-gold::after,[data-quality="5"].tv-theme-royal-gold::after,[data-quality="6"].tv-theme-royal-gold::after{content:"👑 КОРОЛЕВСКИЙ ТУРНИР · VIP 💎";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#78350f,#d97706,#fbbf24);border:2px solid #fef3c7;color:#1c1206;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:rgC 18s ease-in-out infinite}\n@keyframes rgA{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}\n@keyframes rgB{0%{transform:translate3d(-24px,-18px,0)}100%{transform:translate3d(24px,18px,0)}}\n@keyframes rgC{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}\n@keyframes rgPinCrown{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-6px,0) rotate(14deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(10deg) scale(.75);opacity:.4}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#0b0805] via-[#1c1306] to-[#0b0805]",
    textClass: "text-amber-300",
    ballClass: "bg-white/15 border-2 border-current",
    emoji: "👑",
    phase2: "КОРОЛЕВСКИЙ ЗАЛ ОТКРЫТ!",
    cta: "Бросок достойный короны!",
  },

  standby: {
    color: "#fbbf24",
    rgb: "251,191,36",
    second: "#fde047",
    gradient: "from-amber-200 via-yellow-400 to-amber-600",
  },

  welcome: {
    title: "КОРОЛЕВСКИЙ ЗАЛ ОТКРЫТ · VIP ПРИЁМ!",
    subtitle: "Золотая дорожка подготовлена · Сделайте бросок, достойный короны!",
    badge: "👑 ROYAL GOLD · VIP",
    borderColor: "#fbbf24",
    glowColor: "rgba(251,191,36,0.75)",
    emojis: ["👑", "💎", "🏆", "✨"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#0b0805] via-[#1c1306] to-[#0b0805]",
    trophy: "👑",
    title: "КОРОЛЕВСКИЙ ТРИУМФ!",
    subtitle: "КОРОНА И КУБОК — ПОБЕДИТЕЛЮ!",
    winnerBadge: "👑 ЕГО ВЕЛИЧЕСТВО",
    titleClass: "text-amber-300",
  },

  banners: {
    border: "#fbbf24",
    glow: "rgba(251,191,36,0.75)",
    anim: "spark",
    badge: "👑 Золото VIP ULTRA+",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#1a1206] via-[#78350f] to-[#b45309]",
      border: "border-[#fde047]",
      text: "text-[#fef3c7]",
      font: "font-serif font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["👑", "💎", "✨", "🏆", "🔥"],
      DOUBLE: ["💎", "👑", "✨"],
      TRIPLE: ["👑", "💎", "🏆", "🔥"],
      TURKEY: ["👑", "🏆", "💎", "🔥", "✨"],
      QUAD: ["💎", "👑", "🏆", "✨"],
      FIVE_PLUS: ["🌟", "👑", "💎", "🏆"],
      PERFECT: ["👑", "💎", "🌟", "🏆", "✨"],
      SPARE: ["💎", "✨", "👑", "⚜️"],
      SPLIT: ["⚜️", "💎", "👑"],
      FOUL: ["⚠️", "🚫", "⚜️"],
      GUTTER: ["💨", "⚜️", "👑"],
      MISS: ["⚜️", "💨", "💎"],
      PLAYER_JOINED: ["👑", "💎", "🏆", "✨"],
      PLAYER_LEFT: ["👋", "👑", "💎"],
      PLAYER_ELIMINATED: ["⚜️", "👑", "💎"],
      PLAYER_LIFE_LOST: ["💔", "⚜️", "⚠️"],
      _any: ["👑", "💎", "✨"],
    },
    phrases: {
      good: [
        "КОРОЛЕВСКИЙ БРОСОК {NAME}!",
        "БРИЛЛИАНТОВЫЙ СТРАЙК, {NAME}!",
        "ЗОЛОТОЙ ТРИУМФ, {NAME}!",
      ],
      bad: [
        "УДАЧА БЛАГОВОЛИТ КОРОЛЯМ, {NAME}!",
        "СЛЕДУЮЩИЙ БРОСОК — ЗОЛОТОЙ, {NAME}!",
      ],
      welcome: [
        "КОРОЛЕВСКИЙ ЗАЛ ПРИВЕТСТВУЕТ {NAME}!",
        "ПОЧЁТНЫЙ ГОСТЬ VIP-ТУРНИРА — {NAME}!",
      ],
      farewell: [
        "БРАВО, ВАШЕ ВЕЛИЧЕСТВО {NAME} · ДО НОВОЙ АУДИЕНЦИИ!",
        "БЛИСТАТЕЛЬНАЯ ПАРТИЯ, {NAME}!",
      ],
      eliminated: [
        "КОРОЛЕВСКИЙ ТУРНИР ДЛЯ {NAME} ЗАВЕРШЁН — ПОЧЁТ И УВАЖЕНИЕ!",
        "{NAME} ПОКИДАЕТ АРЕНУ С ДОСТОИНСТВОМ!",
      ],
    },
  },

  mascots: [
    { name: "Король Клуба", role: "Золотая Корона", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230b0805%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23b45309%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23fde047%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23fde047%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23fde047%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%23ca8a04%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%23ca8a04%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "👑", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23b45309%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%230b0805%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23fde047%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23fde047%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23fde047%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23fde047%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23fde047%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%23fde047%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230b0805%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23fde047%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23fde047%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23fde047%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23fde047%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23fde047%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%230b0805%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23fde047%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23fde047%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23fde047%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23fde047%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23fde047%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%23fde047%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],

  ballIndicator: {
    style: "royal-crowns",
    custom: {
      frameBg: "bg-[#1a1206]/95",
      frameBorder: "border-[#fbbf24]",
      closedCls: "bg-gradient-to-br from-[#fbbf24] to-[#d97706] border-[#fef3c7] text-[#1c1206] scale-105",
      missCls: "bg-[#0b0805] border-amber-800 text-amber-500",
      aimCls: "bg-[#78350f] border-[#fde047] text-[#fef3c7] animate-pulse",
      readyCls: "bg-[#140d04] border-amber-500/35 text-amber-200/55",
      bonusCls: "bg-gradient-to-br from-[#fef3c7] via-[#fbbf24] to-[#b45309] border-white text-[#1c1206] scale-105",
      closedIcon: "👑",
      missIcon: "⚜️",
      aimIcon: "💎",
      bonusIcon: "🏆",
      label: "👑 VIP",
      labelColor: "text-[#fde047]",
      shape: "rounded-full",
    },
  },

  pinDeck: {
    standFill: "#fef3c7",
    standStroke: "#fbbf24",
    stripeColor: "#b45309",
    numberColor: "#1c1206",
    fallenFill: "#1a1206",
    fallenStroke: "#d97706",
    fallenNumberColor: "#fde047",
    deckBorder: "rgba(253,224,71,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(251,191,36,0.3), rgba(217,119,6,0.38))",
    strikeText: "👑 КОРОЛЕВСКИЙ СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "royal_brass",
    reverbMix: 0.20,
    rhythmStyle: "royal",
    tempoBpm: 104,
    scale: Array.of(261.63, 329.63, 392.0, 493.88, 523.25, 659.25, 783.99, 987.77),
    strikeJingle: {
      notes: [261.63, 392.0, 523.25, 659.25, 987.77, 659.25, 523.25, 392.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "triangle",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [261.63, 493.88, 659.25, 987.77, 659.25, 493.88, 261.63, 392.0, 523.25, 783.99, 987.77, 783.99, 523.25, 392.0, 261.63, 493.88, 659.25, 987.77, 329.63, 987.77, 659.25, 493.88, 261.63, 392.0, 523.25, 659.25, 987.77, 329.63, 987.77, 659.25, 523.25, 392.0],
      durs: [0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.231, 0.42],
      wave: "triangle",
    },
    missJingle: {
      notes: [493.88, 392.0, 329.63, 261.63],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [261.63, 493.88, 659.25, 987.77, 659.25, 493.88, 261.63, 392.0, 523.25, 783.99, 987.77, 783.99, 523.25, 392.0, 261.63, 493.88],
      bass: [130.81, 246.94, 329.62, 493.88, 329.62, 246.94, 130.81, 196.0, 261.62, 392.0, 493.88, 392.0, 261.62, 196.0, 130.81, 246.94],
      stepMs: 231,
      wave: "triangle",
    },
    sfx: {
      strike: "royal-gold_strike",
      spare: "royal-gold_spare",
      miss: "royal-gold_miss",
      foul: "royal-gold_foul",
    },
  },
};

export default royal_gold_theme;
