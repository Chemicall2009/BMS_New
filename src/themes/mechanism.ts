/**
 * ═══ ТЕМА BoWSys v5.33+ · «Механизм» (Стимпанк ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const mechanism_theme: ThemePlugin = {
  id: "mechanism",
  name: "Механизм",
  category: "classic",
  genre: "Стимпанк",
  styleLabel: "ULTRA+",
  emoji: "⚙️",
  previewBg: "linear-gradient(135deg,#0b0f14 0%,#78350f 50%,#fbbf24 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#0b0f14] via-[#1c1917] to-[#0b0f14]",
    headerBg: "bg-[#1a1206]/95 text-[#fef3c7] border-b-2 border-amber-500/60",
    accent: "bg-gradient-to-r from-[#b45309] to-[#fbbf24]",
    accentText: "text-amber-300",
    accentGlow: "shadow-none",
    cardBg: "bg-[#1a1206]/90",
    cardBorder: "border-amber-500/45 border-2",
    textPrimary: "text-[#fef3c7]",
    textSecondary: "text-amber-200/80",
    tableHeaderBg: "bg-amber-500/18",
    tableRowHover: "hover:bg-amber-400/12",
    tableRowActive: "bg-amber-500/25 border-l-4 border-amber-300",
    timerBg: "bg-amber-600",
    timerBorder: "border-amber-300",
    timerText: "text-white",
    tickerBg: "bg-[#0b0f14]",
    tickerText: "text-amber-300",
    glowColor: "rgba(245,158,11,0.22)",
    fontFamily: "font-mono font-bold",
    fxClass: "tv-theme-fx--mechanism",
    customCss: `.tv-theme-mechanism{background:#0b0f14}\n.tv-theme-mechanism td[data-active-frame="true"]{background:rgba(245,158,11,.16);box-shadow:inset 0 0 0 1.5px #fbbf24}\n.tv-theme-mechanism [data-pin-state="fallen"]{animation:mechPinGear .45s steps(2,end) 1}\n.tv-theme-fx--mechanism{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}\n[data-quality="1"] .tv-theme-fx--mechanism{display:none!important}\n[data-quality="2"] .tv-theme-fx--mechanism{border:3px solid #78350f8c}\n[data-quality="3"] .tv-theme-fx--mechanism{border:3px solid #fbbf24a6;background-image:radial-gradient(circle 5px at 18% 24%,transparent 46%,#fbbf24 56%,transparent 70%),radial-gradient(circle 5px at 52% 66%,transparent 46%,#b45309 56%,transparent 70%),radial-gradient(circle 4px at 84% 32%,transparent 46%,#94a3b8 56%,transparent 70%),repeating-linear-gradient(60deg,rgba(245,158,11,.07) 0px,rgba(245,158,11,.07) 1px,transparent 1px,transparent 32px);background-size:256px 256px;opacity:.45}\n[data-quality="4"] .tv-theme-fx--mechanism,[data-quality="5"] .tv-theme-fx--mechanism,[data-quality="6"] .tv-theme-fx--mechanism{border:3px solid #fbbf24d9;background-image:radial-gradient(circle 6px at 14% 20%,transparent 44%,#fef3c7 52%,#fbbf24 64%,transparent 76%),radial-gradient(circle 6px at 46% 66%,transparent 44%,#fff 52%,#b45309 64%,transparent 76%),radial-gradient(circle 5px at 78% 28%,transparent 44%,#fde68a 52%,#78716c 64%,transparent 76%),repeating-linear-gradient(60deg,rgba(245,158,11,.09) 0px,rgba(245,158,11,.09) 1px,transparent 1px,transparent 32px);background-size:256px 256px;opacity:.5}\n[data-quality="4"] .tv-theme-fx--mechanism::before,[data-quality="5"] .tv-theme-fx--mechanism::before,[data-quality="6"] .tv-theme-fx--mechanism::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(14px 20px at 10% 18%,rgba(254,243,199,.55) 40%,rgba(180,83,9,.22) 68%,transparent 78%),radial-gradient(11px 16px at 28% 58%,rgba(255,255,255,.45) 40%,rgba(120,113,108,.20) 68%,transparent 78%),radial-gradient(16px 24px at 46% 28%,rgba(254,243,199,.50) 40%,rgba(245,158,11,.20) 68%,transparent 78%),radial-gradient(12px 18px at 64% 74%,rgba(255,255,255,.42) 40%,rgba(120,113,108,.18) 68%,transparent 78%),radial-gradient(14px 20px at 80% 22%,rgba(254,243,199,.48) 40%,rgba(180,83,9,.20) 68%,transparent 78%),radial-gradient(10px 14px at 92% 62%,rgba(255,255,255,.40) 40%,transparent 78%);background-size:256px 256px;opacity:.62;animation:mechA 4.4s linear infinite}\n[data-quality="5"] .tv-theme-fx--mechanism,[data-quality="6"] .tv-theme-fx--mechanism{border:4px solid #fbbf24}\n[data-quality="5"] .tv-theme-fx--mechanism::after,[data-quality="6"] .tv-theme-fx--mechanism::after{content:"";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(5px 5px at 16% 26%,#fef3c7 30%,#b45309 66%,transparent 76%),radial-gradient(4px 4px at 34% 68%,#fff 30%,#fbbf24 66%,transparent 76%),radial-gradient(5px 5px at 52% 20%,#fde68a 30%,#78350f 66%,transparent 76%),radial-gradient(4px 4px at 70% 62%,#fef3c7 30%,#94a3b8 66%,transparent 76%),radial-gradient(5px 5px at 86% 32%,#fff 30%,#b45309 66%,transparent 76%),radial-gradient(4px 4px at 94% 78%,#fde68a 30%,#fbbf24 66%,transparent 76%);background-size:256px 256px;opacity:.52;animation:mechB 6.2s linear infinite}\n[data-quality="4"].tv-theme-mechanism::after,[data-quality="5"].tv-theme-mechanism::after,[data-quality="6"].tv-theme-mechanism::after{content:"⚙️ ПАР ПОД ДАВЛЕНИЕМ · МЕХАНИЗМ ГОТОВ! 🔧";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:8px;background:linear-gradient(90deg,#0b0f14,#78350f,#b45309);border:2px solid #fbbf24;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:mechBanner 18s ease-in-out infinite}\n@keyframes mechA{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}\n@keyframes mechB{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}\n@keyframes mechBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}\n@keyframes mechPinGear{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(5px,2px,0) rotate(18deg) scale(.85);opacity:.8}100%{transform:translate3d(0,0,0) rotate(14deg) scale(.75);opacity:.38}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#0b0f14] via-[#1c1917] to-[#0b0f14]",
    textClass: "text-amber-300",
    ballClass: "bg-white/15 border-2 border-current",
    emoji: "⚙️",
    phase2: "ПАР ПОД ДАВЛЕНИЕМ — ЗАПУСК!",
    cta: "Приведи механизм победы в движение!",
  },

  standby: {
    color: "#fbbf24",
    rgb: "251,191,36",
    second: "#78716c",
    gradient: "from-amber-300 via-orange-500 to-stone-500",
  },

  welcome: {
    title: "ПАР ПОД ДАВЛЕНИЕМ · ЗАПУСК МЕХАНИЗМА!",
    subtitle: "Шестерёнки смазаны и в такте · Разгони локомотив страйков!",
    badge: "⚙️ STEAM · МЕХАНИЗМ",
    borderColor: "#fbbf24",
    glowColor: "rgba(245,158,11,0.75)",
    emojis: ["⚙️", "🚂", "🔧", "💡"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#0b0f14] via-[#1c1917] to-[#0b0f14]",
    trophy: "⚙️",
    title: "МЕХАНИЗМ ОТРАБОТАЛ ИДЕАЛЬНО!",
    subtitle: "ВСЕ ШЕСТЕРЁНКИ СОШЛИСЬ!",
    winnerBadge: "⚙️ ГРАНД-ИНЖЕНЕР",
    titleClass: "text-amber-300",
  },

  banners: {
    border: "#fbbf24",
    glow: "rgba(245,158,11,0.75)",
    badge: "⚙️ Механизм ULTRA+",
    anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#0b0f14] via-[#78350f] to-[#92400e]",
      border: "border-amber-300",
      text: "text-[#fef3c7]",
      font: "font-mono font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["⚙️", "🔧", "🚂", "💡", "🔥"],
      DOUBLE: ["⚙️", "🔧", "💡"],
      TRIPLE: ["🚂", "⚙️", "🔧", "🔥"],
      TURKEY: ["👑", "⚙️", "🔧", "🏆", "🚂"],
      QUAD: ["⚙️", "👑", "🚂", "💡"],
      FIVE_PLUS: ["🌟", "👑", "⚙️", "🏆"],
      PERFECT: ["👑", "💎", "⚙️", "🌟", "🏆"],
      SPARE: ["🔩", "⚙️", "✨", "🔧"],
      SPLIT: ["🔧", "🔩", "⚙️"],
      FOUL: ["⚠️", "🚫", "🔩"],
      GUTTER: ["💨", "🔩", "⚙️"],
      MISS: ["🌫️", "💨", "⚙️"],
      PLAYER_JOINED: ["⚙️", "🚂", "🔧", "✨"],
      PLAYER_LEFT: ["👋", "⚙️", "🚂"],
      PLAYER_ELIMINATED: ["💀", "⚙️", "🔩"],
      PLAYER_LIFE_LOST: ["💔", "⚙️", "⚠️"],
      _any: ["⚙️", "🔧", "🚂"],
    },
    phrases: {
      good: [
        "МЕХАНИЗМ СРАБОТАЛ! {NAME} ЗАПУСТИЛ МАШИНУ!",
        "ВСЕ ШЕСТЕРЁНКИ В ТАКТ, {NAME}!",
        "ПАР ПОД ДАВЛЕНИЕМ, {NAME}!",
      ],
      bad: [
        "ШЕСТЕРЁНКИ ЗАЕЛО, {NAME} — СМАЗКА И ПОВТОР!",
        "СБРОСЬ ДАВЛЕНИЕ И ПОВТОРИ, {NAME}!",
      ],
      welcome: [
        "НОВЫЙ ИНЖЕНЕР В МАСТЕРСКОЙ — ПРИВЕТСТВУЕМ {NAME}!",
        "МЕХАНИЗМ НАСТРОЕН ДЛЯ {NAME}!",
      ],
      farewell: [
        "СМЕНА ОКОНЧЕНА · БРАВО, ГРАНД-ИНЖЕНЕР {NAME}!",
        "ДО НОВОГО ЗАПУСКА ПАРОВОЗА, {NAME}!",
      ],
      eliminated: [
        "КОТЁЛ ОСТЫЛ ДЛЯ {NAME} — ВЫБЫВАЕТ ИЗ ИСПЫТАНИЙ!",
        "ТЕХНИЧЕСКИЙ РЕГЛАМЕНТ ДЛЯ {NAME} ЗАВЕРШЁН!",
      ],
    },
  },

  mascots: [
    { name: "Инженер", role: "Стимпанк-Мастер", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230b0f14%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2378350f%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M46%2069%20Q55%2062%2064%2068%20Q73%2062%2082%2069%20Q74%2075%2064%2071%20Q54%2075%2046%2069%20Z%22%20fill%3D%22%23292524%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚙️", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2378350f%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%230b0f14%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%23fbbf24%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230b0f14%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23fbbf24%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23fbbf24%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%230b0f14%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],

  ballIndicator: {
    style: "fixies-gears",
    custom: {
      frameBg: "bg-[#1a1206]/95",
      frameBorder: "border-amber-500",
      closedCls: "bg-gradient-to-br from-[#b45309] to-[#fbbf24] border-[#fef3c7] text-[#0b0f14] scale-105",
      missCls: "bg-[#0b0f14] border-stone-600 text-stone-400",
      aimCls: "bg-[#78350f] border-amber-300 text-[#fef3c7] animate-pulse",
      readyCls: "bg-[#080b0f] border-amber-500/35 text-amber-200/55",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-[#d97706] to-[#78350f] border-white text-white scale-105",
      closedIcon: "⚙️",
      missIcon: "🔩",
      aimIcon: "🔧",
      bonusIcon: "👑",
      label: "⚙️ STEAM",
      labelColor: "text-amber-300",
      shape: "rounded-full",
    },
  },

  pinDeck: {
    standFill: "#fef3c7",
    standStroke: "#b45309",
    stripeColor: "#d97706",
    numberColor: "#1c1917",
    fallenFill: "#1c1917",
    fallenStroke: "#78716c",
    fallenNumberColor: "#fbbf24",
    deckBorder: "rgba(251,191,36,0.6)",
    deckGlow: "linear-gradient(to bottom, rgba(180,83,9,0.32), rgba(251,191,36,0.38))",
    strikeText: "⚙️ МЕХАНИЗМ СРАБОТАЛ!",
    fallEffect: "shatter",
  },

  audio: {
    leadWave: "square",
    subWave: "sawtooth",
    fx: "gear_click",
    reverbMix: 0.20,
    rhythmStyle: "action",
    tempoBpm: 112,
    scale: Array.of(220.0, 277.18, 329.63, 440.0, 554.37, 659.25, 880.0, 1108.73),
    strikeJingle: {
      notes: [220.0, 329.63, 554.37, 659.25, 1108.73, 659.25, 554.37, 329.63],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "square",
      subWave: "sawtooth",
    },
    welcomeJingle: {
      notes: [220.0, 277.18, 329.63, 440.0, 554.37, 440.0, 329.63, 277.18, 220.0, 277.18, 329.63, 554.37, 659.25, 554.37, 329.63, 277.18, 220.0, 329.63, 554.37, 659.25, 1108.73, 659.25, 554.37, 329.63, 220.0, 277.18, 329.63, 440.0, 554.37, 659.25, 1108.73, 1108.73],
      durs: [0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.214, 0.42],
      wave: "square",
    },
    missJingle: {
      notes: [440.0, 329.63, 277.18, 220.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sawtooth",
    },
    bgLoop: {
      notes: [220.0, 277.18, 329.63, 440.0, 554.37, 440.0, 329.63, 277.18, 220.0, 277.18, 329.63, 554.37, 659.25, 554.37, 329.63, 277.18],
      bass: [110.0, 138.59, 164.81, 220.0, 277.19, 220.0, 164.81, 138.59, 110.0, 138.59, 164.81, 277.19, 329.62, 277.19, 164.81, 138.59],
      stepMs: 214,
      wave: "square",
    },
    sfx: {
      strike: "mechanism_strike",
      spare: "mechanism_spare",
      miss: "mechanism_miss",
      foul: "mechanism_foul",
    },
  },
};

export default mechanism_theme;
