/**
 * ═══ ТЕМА BoWSys v5.33+ · «Пергамент» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const paper_theme: ThemePlugin = {
  id: "paper", name: "Пергамент", category: "classic",
  genre: "Классика", styleLabel: "ULTRA+", emoji: "📜",
  previewBg: "linear-gradient(135deg,#f5efe6 0%,#d97706 55%,#7c2d12 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#f8f3ea] via-[#efe5d5] to-[#e4d3b8]",
    headerBg: "bg-[#fffbf5]/95 text-[#292524] border-b-2 border-[#b45309]/50",
    accent: "bg-gradient-to-r from-[#b45309] to-[#991b1b]",
    accentText: "text-[#991b1b]",
    cardBg: "bg-[#fffdf9]/95",
    cardBorder: "border-[#c2a878] border-2",
    textPrimary: "text-[#1c1917]",
    textSecondary: "text-[#78350f]",
    tableHeaderBg: "bg-[#e7d8c1]/75",
    tableRowHover: "hover:bg-[#f5ebd9]",
    tableRowActive: "bg-[#fde68a]/55 border-l-4 border-[#991b1b]",
    timerBg: "bg-[#991b1b]",
    timerBorder: "border-[#fde68a]",
    timerText: "text-[#fffbeb]",
    tickerBg: "bg-[#451a03]",
    tickerText: "text-[#fef3c7]",
    glowColor: "rgba(180,83,9,0.22)",
    fontFamily: "font-serif font-bold",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--paper",
    customCss: `.tv-theme-paper{background:#f5efe6}
.tv-theme-paper td[data-active-frame="true"]{background:rgba(180,83,9,.14);box-shadow:inset 0 0 0 1.5px #991b1b}
.tv-theme-paper [data-pin-state="fallen"]{animation:paperPinSeal .45s ease-out 1}
.tv-theme-fx--paper{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--paper{display:none!important}
[data-quality="2"] .tv-theme-fx--paper{border:3px solid rgba(180,83,9,.45)}
[data-quality="3"] .tv-theme-fx--paper{border:3px solid rgba(180,83,9,.65);background-image:radial-gradient(3px 3px at 16% 24%,#d97706 75%,transparent),radial-gradient(3px 3px at 50% 66%,#991b1b 75%,transparent),radial-gradient(3px 3px at 84% 34%,#b45309 75%,transparent);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--paper,[data-quality="5"] .tv-theme-fx--paper,[data-quality="6"] .tv-theme-fx--paper{border:3px solid rgba(153,27,27,.78);background-image:radial-gradient(4px 4px at 14% 20%,#fef3c7 35%,#d97706 75%,transparent),radial-gradient(3.5px 3.5px at 46% 68%,#fee2e2 35%,#991b1b 75%,transparent),radial-gradient(4px 4px at 78% 28%,#fde68a 35%,#b45309 75%,transparent),radial-gradient(3px 3px at 90% 80%,#f59e0b 65%,transparent);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--paper::before,[data-quality="5"] .tv-theme-fx--paper::before,[data-quality="6"] .tv-theme-fx--paper::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 15px at 12% 18%,#fff 30%,#f59e0b 75%,transparent),radial-gradient(4px 4px at 26% 56%,#fef3c7 35%,#b45309 75%,transparent),radial-gradient(3px 17px at 42% 30%,#fff 30%,#991b1b 75%,transparent),radial-gradient(4.5px 4.5px at 58% 76%,#fde68a 35%,#d97706 75%,transparent),radial-gradient(3px 15px at 74% 22%,#fff 30%,#b45309 75%,transparent),radial-gradient(4px 4px at 88% 64%,#fee2e2 35%,#991b1b 75%,transparent);background-size:256px 256px;opacity:.65;animation:paperCandleRise 4.2s linear infinite}
[data-quality="5"] .tv-theme-fx--paper,[data-quality="6"] .tv-theme-fx--paper{border:4px solid #b45309}
[data-quality="5"] .tv-theme-fx--paper::after,[data-quality="6"] .tv-theme-fx--paper::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(5px 5px at 14% 26%,#fff 30%,#f59e0b 72%,transparent),radial-gradient(4px 4px at 32% 70%,#fee2e2 35%,#991b1b 75%,transparent),radial-gradient(5px 5px at 50% 18%,#fff 30%,#d97706 72%,transparent),radial-gradient(4.5px 4.5px at 68% 64%,#fef3c7 35%,#b45309 75%,transparent),radial-gradient(5px 5px at 84% 34%,#fff 30%,#f59e0b 72%,transparent),radial-gradient(4px 4px at 94% 80%,#fee2e2 35%,#991b1b 75%,transparent);background-size:256px 256px;opacity:.55;animation:paperGoldSwarm 5.5s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-paper::after,[data-quality="5"].tv-theme-paper::after,[data-quality="6"].tv-theme-paper::after{content:"📜 ВПИСАНО В ЛЕТОПИСЬ КЛУБА! ✒️";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#78350f,#b45309,#991b1b);border:2px solid #fde68a;color:#fffbeb;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:paperScroll 18s ease-in-out infinite}
@keyframes paperCandleRise{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes paperGoldSwarm{0%{transform:translate3d(-22px,-18px,0)}100%{transform:translate3d(22px,18px,0)}}
@keyframes paperScroll{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes paperPinSeal{0%{transform:translate3d(0,0,0) scale(1);opacity:1}50%{transform:translate3d(0,-4px,0) rotate(12deg) scale(.85);opacity:.75}100%{transform:translate3d(0,0,0) rotate(10deg) scale(.75);opacity:.4}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#f8f3ea] via-[#efe5d5] to-[#e4d3b8]", textClass: "text-[#991b1b]", ballClass: "bg-[#b45309]/15 border-2 border-[#b45309]/50",
    emoji: "📜", phase2: "ВРЕМЯ ВПИСАТЬ ИМЯ В ЛЕТОПИСЬ!", cta: "Сделай свой лучший бросок!",
  },
  standby: { color: "#b45309", rgb: "180,83,9", second: "#991b1b", gradient: "from-amber-200 via-amber-500 to-red-800" },
  welcome: {
    title: "ЛЕТОПИСЬ ОТКРЫТА · ДОБРО ПОЖАЛОВАТЬ!",
    subtitle: "Сургучная печать поставлена · Впиши своё имя в историю клуба!",
    badge: "📜 ПЕРГАМЕНТ · АРХИВ",
    borderColor: "#b45309",
    glowColor: "rgba(180,83,9,0.65)",
    emojis: ["📜","✒️","🕯️","🏅"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#f8f3ea] via-[#efe5d5] to-[#e4d3b8]",
    trophy: "📜",
    title: "ЛЕТОПИСЬ ЗАВЕРШЕНА!",
    subtitle: "РЕЗУЛЬТАТ СКРЕПЛЁН СУРГУЧНОЙ ПЕЧАТЬЮ!",
    winnerBadge: "✒️ МАСТЕР КЛАССИКИ",
    titleClass: "text-[#991b1b]",
  },
  banners: {
    border: "#b45309", glow: "rgba(180,83,9,0.65)", badge: "📜 Пергамент ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#451a03] via-[#92400e] to-[#7f1d1d]",
      border: "border-[#fde68a]",
      text: "text-[#fffbeb]",
      font: "font-serif font-black tracking-wide",
    },
    emojis: {
      STRIKE: ["📜","✒️","🏆","✨","🏅"],
      DOUBLE: ["✒️","📜","✨"],
      TRIPLE: ["🏅","📜","✒️","🔥"],
      TURKEY: ["👑","📜","✒️","🏆","🏅"],
      QUAD: ["🏅","👑","📜","✒️"],
      FIVE_PLUS: ["🌟","👑","📜","🏆"],
      PERFECT: ["👑","📜","✒️","🏆","💎"],
      SPARE: ["✒️","📜","✨","🕯️"],
      SPLIT: ["🪶","📜","✨"],
      FOUL: ["⚠️","🚫","🕯️"],
      GUTTER: ["🍂","💨","📜"],
      MISS: ["🕯️","💨","📜"],
      PLAYER_JOINED: ["📜","✒️","🕯️","✨"],
      PLAYER_LEFT: ["👋","📜","✒️"],
      PLAYER_ELIMINATED: ["🕯️","📜","🍂"],
      PLAYER_LIFE_LOST: ["💔","🕯️","⚠️"],
      _any: ["📜","✒️","🏅"],
    },
    phrases: {
      good: ["ВПИСАНО ЗОЛОТЫМИ БУКВАМИ: {NAME}!","ЛЕГЕНДАРНЫЙ БРОСОК В АРХИВЕ, {NAME}!","ПЕЧАТЬ МАСТЕРА ДЛЯ {NAME}!"],
      bad: ["ПРОДОЛЖАЕМ ЛЕТОПИСЬ, {NAME}!","СЛЕДУЮЩАЯ СТРАНИЦА БУДЕТ ПОБЕДНОЙ, {NAME}!"],
      welcome: ["НОВОЕ ИМЯ В СВИТКЕ УЧАСТНИКОВ — {NAME}!","ЛЕТОПИСЬ ПРИВЕТСТВУЕТ {NAME}!"],
      farewell: ["СТРАНИЦА ЗАКРЫТА С ПОЧЁТОМ · БРАВО, {NAME}!","ДО НОВОЙ ГЛАВЫ В АРХИВЕ КЛУБА, {NAME}!"],
      eliminated: ["ГЛАВА ДЛЯ {NAME} ЗАВЕРШЕНА — ДОСТОЙНАЯ ИГРА!","{NAME} ПОКИДАЕТ ТУРНИРНУЮ ТАБЛИЦУ!"],
    },
  },
  mascots: [
    { name: "Оригами-Мастер", role: "Бумажный Герой", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23f5efe6%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23d97706%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%237c2d12%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%237c2d12%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%237c2d12%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2252%22%20rx%3D%226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "📜", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23d97706%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23f5efe6%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%237c2d12%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%237c2d12%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%237c2d12%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2252%22%20rx%3D%226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%237c2d12%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%237c2d12%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%237c2d12%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23f5efe6%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%237c2d12%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%237c2d12%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%237c2d12%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2252%22%20rx%3D%226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%237c2d12%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%237c2d12%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23f5efe6%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%237c2d12%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%237c2d12%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%237c2d12%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2252%22%20rx%3D%226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%237c2d12%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%237c2d12%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%237c2d12%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],
  ballIndicator: {
    style: "paper-seals",
    custom: {
      frameBg: "bg-[#fffbf5]/95",
      frameBorder: "border-[#b45309]",
      closedCls: "bg-gradient-to-br from-[#b45309] to-[#991b1b] border-[#fde68a] text-white scale-105",
      missCls: "bg-stone-200 border-stone-400 text-stone-500",
      aimCls: "bg-[#fef3c7] border-[#991b1b] text-[#991b1b] animate-pulse",
      readyCls: "bg-[#f5efe6] border-[#c2a878] text-[#78350f]/65",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-[#d97706] to-[#991b1b] border-white text-white scale-105",
      closedIcon: "🏅",
      missIcon: "💨",
      aimIcon: "✒️",
      bonusIcon: "👑",
      label: "📜 АРХИВ",
      labelColor: "text-[#991b1b]",
      shape: "rounded-xl",
    },
  },
  pinDeck: {
    standFill: "#fffdf9",
    standStroke: "#b45309",
    stripeColor: "#991b1b",
    numberColor: "#292524",
    fallenFill: "#e7d8c1",
    fallenStroke: "#a8a29e",
    fallenNumberColor: "#78350f",
    deckBorder: "rgba(180,83,9,0.55)",
    deckGlow: "linear-gradient(to bottom, rgba(217,119,6,0.25), rgba(153,27,27,0.28))",
    strikeText: "📜 ВПИСАНО В ЛЕТОПИСЬ!",
    fallEffect: "fade",
  },
  audio: {
    leadWave: "sine",
    subWave: "sine",
    fx: "crystal_chime",
    reverbMix: 0.20,
    rhythmStyle: "warm",
    tempoBpm: 100,
    scale: Array.of(523.0, 587.0, 659.0, 698.0, 784.0, 880.0, 988.0, 1047.0),
    strikeJingle: {
      notes: [523.0, 659.0, 784.0, 880.0, 1047.0, 880.0, 784.0, 659.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sine",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [523.0, 659.0, 784.0, 880.0, 1047.0, 880.0, 784.0, 659.0, 523.0, 659.0, 784.0, 988.0, 1047.0, 988.0, 784.0, 659.0, 523.0, 659.0, 784.0, 880.0, 1047.0, 587.0, 1047.0, 880.0, 784.0, 880.0, 1047.0, 587.0, 698.0, 587.0, 1047.0, 880.0],
      durs: [0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.42],
      wave: "sine",
    },
    missJingle: {
      notes: [698.0, 659.0, 587.0, 523.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [523.0, 659.0, 784.0, 880.0, 1047.0, 880.0, 784.0, 659.0, 523.0, 659.0, 784.0, 988.0, 1047.0, 988.0, 784.0, 659.0],
      bass: [261.5, 329.5, 392.0, 440.0, 523.5, 440.0, 392.0, 329.5, 261.5, 329.5, 392.0, 494.0, 523.5, 494.0, 392.0, 329.5],
      stepMs: 240,
      wave: "sine",
    },
    sfx: {
      strike: "paper_strike",
      spare: "paper_spare",
      miss: "paper_miss",
      foul: "paper_foul",
    },
  },
};
export default paper_theme;
