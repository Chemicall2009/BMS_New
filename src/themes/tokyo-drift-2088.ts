/**
 * ═══ ТЕМА BoWSys v5.33+ · «Токио 2088» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const tokyo_drift_2088_theme: ThemePlugin = {
  id: "tokyo-drift-2088", name: "Токио 2088", category: "games",
  genre: "Кибер-дрифт", styleLabel: "ULTRA+", emoji: "🌆",
  previewBg: "linear-gradient(135deg,#090514 0%,#3b0764 48%,#06b6d4 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#070410] via-[#16082c] to-[#05131d]",
    headerBg: "bg-[#0d061c] text-cyan-50 border-b-2 border-fuchsia-500/60",
    accent: "bg-gradient-to-r from-fuchsia-500 via-purple-500 to-cyan-400",
    accentText: "text-cyan-300",
    cardBg: "bg-[#100822]/90",
    cardBorder: "border-cyan-400/45 border-2",
    textPrimary: "text-cyan-50",
    textSecondary: "text-fuchsia-300/85",
    tableHeaderBg: "bg-fuchsia-500/18",
    tableRowHover: "hover:bg-cyan-400/12",
    tableRowActive: "bg-fuchsia-500/25 border-l-4 border-cyan-400",
    timerBg: "bg-gradient-to-r from-fuchsia-500 to-cyan-400",
    timerBorder: "border-cyan-200",
    timerText: "text-[#070410]",
    tickerBg: "bg-[#1a0b36]",
    tickerText: "text-cyan-200",
    glowColor: "rgba(6,182,212,0.28)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--tokyo-drift-2088",
    customCss: `.tv-theme-tokyo-drift-2088{background:#070410}
.tv-theme-tokyo-drift-2088 td[data-active-frame="true"]{background:rgba(34,211,238,.16);box-shadow:inset 0 0 0 1.5px rgba(232,121,249,.7)}
.tv-theme-tokyo-drift-2088 [data-pin-state="fallen"]{animation:tkPinDrift .44s steps(2,end) 1}
.tv-theme-fx--tokyo-drift-2088{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--tokyo-drift-2088{display:none!important}
[data-quality="2"] .tv-theme-fx--tokyo-drift-2088{border:3px solid rgba(34,211,238,.45)}
[data-quality="3"] .tv-theme-fx--tokyo-drift-2088{border:3px solid rgba(217,70,239,.55);background-image:radial-gradient(2.5px 2.5px at 16% 22%,#22d3ee 75%,transparent),radial-gradient(2.5px 2.5px at 52% 66%,#e879f9 75%,transparent),radial-gradient(2px 2px at 84% 34%,#38bdf8 75%,transparent);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--tokyo-drift-2088,[data-quality="5"] .tv-theme-fx--tokyo-drift-2088,[data-quality="6"] .tv-theme-fx--tokyo-drift-2088{border:3px solid rgba(34,211,238,.78);background-image:radial-gradient(2.5px 2.5px at 12% 18%,#67e8f9 75%,transparent),radial-gradient(2.5px 2.5px at 44% 72%,#f0abfc 75%,transparent),radial-gradient(2.5px 2.5px at 78% 28%,#7dd3fc 75%,transparent),radial-gradient(2px 2px at 92% 82%,#e879f9 75%,transparent);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--tokyo-drift-2088::before,[data-quality="5"] .tv-theme-fx--tokyo-drift-2088::before,[data-quality="6"] .tv-theme-fx--tokyo-drift-2088::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(2px 14px at 8% 15%,#fff 35%,#22d3ee 75%,transparent),radial-gradient(2.5px 18px at 22% 58%,#fae8ff 35%,#d946ef 75%,transparent),radial-gradient(2px 12px at 36% 32%,#cffafe 40%,#06b6d4 78%,transparent),radial-gradient(2.5px 16px at 50% 80%,#fff 35%,#e879f9 75%,transparent),radial-gradient(2px 14px at 64% 22%,#e0f2fe 40%,#38bdf8 78%,transparent),radial-gradient(2.5px 18px at 78% 64%,#fae8ff 35%,#c026d3 75%,transparent),radial-gradient(2px 13px at 91% 40%,#fff 35%,#22d3ee 75%,transparent);background-size:256px 256px;opacity:.68;animation:tkRainDrift 3.6s linear infinite}
[data-quality="5"] .tv-theme-fx--tokyo-drift-2088,[data-quality="6"] .tv-theme-fx--tokyo-drift-2088{border:4px solid #22d3ee}
[data-quality="5"] .tv-theme-fx--tokyo-drift-2088::after,[data-quality="6"] .tv-theme-fx--tokyo-drift-2088::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(4px 4px at 10% 24%,#fff 35%,#22d3ee 70%,transparent),radial-gradient(3px 3px at 19% 68%,#fde047 45%,#f59e0b 80%,transparent),radial-gradient(4.5px 4.5px at 29% 40%,#fff 30%,#e879f9 72%,transparent),radial-gradient(4px 4px at 47% 16%,#fff 35%,#d946ef 70%,transparent),radial-gradient(3.5px 3.5px at 56% 54%,#a5f3fc 45%,#06b6d4 78%,transparent),radial-gradient(4.5px 4.5px at 74% 30%,#fff 30%,#38bdf8 72%,transparent),radial-gradient(4px 4px at 93% 14%,#fff 35%,#22d3ee 70%,transparent);background-size:256px 256px;opacity:.55;animation:tkSparkSwarm 4.8s ease-in-out infinite alternate}
[data-quality="5"].tv-theme-tokyo-drift-2088::after,[data-quality="6"].tv-theme-tokyo-drift-2088::after{content:"🌆 ТОКИО 2088 · СКОРОСТЬ СВЕТА! ⚡";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#581c87,#d946ef,#0891b2);border:2px solid #67e8f9;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:tkBanner 18s ease-in-out infinite}
@keyframes tkRainDrift{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes tkSparkSwarm{0%{transform:translate3d(-24px,24px,0)}100%{transform:translate3d(24px,-24px,0)}}
@keyframes tkBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes tkPinDrift{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(5px,2px,0) skewX(16deg) scale(.86);opacity:.8}100%{transform:translate3d(0,0,0) skewX(-10deg) scale(.75);opacity:.38}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#070410] via-[#16082c] to-[#05131d]", textClass: "text-cyan-300", ballClass: "bg-cyan-400/20 border-2 border-fuchsia-400/60",
    emoji: "🌆", phase2: "ТОКИО 2088 · КИБЕР-АРЕНА!", cta: "Запусти шар в неоновый поток!",
  },
  standby: { color: "#22d3ee", rgb: "34,211,238", second: "#e879f9", gradient: "from-fuchsia-400 via-purple-400 to-cyan-300" },
  welcome: {
    title: "ТОКИО 2088 · НОЧНОЙ СТАРТ!",
    subtitle: "Неоновые магистрали открыты · Входи в поворот на максимальной скорости!",
    badge: "🌆 TOKYO DRIFT · 2088",
    borderColor: "#22d3ee",
    glowColor: "rgba(232,121,249,0.75)",
    emojis: ["🌆","🏎️","⚡","💠"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#070410] via-[#16082c] to-[#05131d]",
    trophy: "🏆",
    title: "ЧЕМПИОН ТОКИО 2088!",
    subtitle: "АБСОЛЮТНЫЙ РЕКОРД КИБЕР-КЛУБА!",
    winnerBadge: "🌆 НЕОН-ЛЕГЕНДА",
    titleClass: "text-cyan-300",
  },
  banners: {
    border: "#22d3ee", glow: "rgba(232,121,249,0.75)", badge: "🌆 Токио 2088 ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#0d061c] via-[#4a044e] to-[#083344]",
      border: "border-cyan-300",
      text: "text-cyan-50",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🌆","⚡","💠","🔥","🏎️"],
      DOUBLE: ["⚡","💠","🌆"],
      TRIPLE: ["🏎️","⚡","🌆","🔥"],
      TURKEY: ["🐉","⚡","🏆","🌆","🔥"],
      QUAD: ["💠","👑","🌆","⚡"],
      FIVE_PLUS: ["🚀","💠","🌆","👑"],
      PERFECT: ["👑","🌆","💠","🏆","⚡"],
      SPARE: ["✨","💠","⚡","🌆"],
      SPLIT: ["🔀","💠","🌆"],
      FOUL: ["⚠️","🚫","🌆"],
      GUTTER: ["💨","🌆","⚡"],
      MISS: ["📡","💨","🌆"],
      PLAYER_JOINED: ["🏎️","🌆","⚡","✨"],
      PLAYER_LEFT: ["👋","🌆","💫"],
      PLAYER_ELIMINATED: ["💀","🌆","⚡"],
      PLAYER_LIFE_LOST: ["💔","⚠️","🌆"],
      _any: ["🌆","💠","⚡"],
    },
    phrases: {
      good: ["КИБЕР-СТРАЙК ТОКИО, {NAME}!","НЕОНОВЫЙ РАЗГРОМ ОТ {NAME}!","СКОРОСТЬ СВЕТА, {NAME}!"],
      bad: ["ПЕРЕЗАГРУЗКА ПРИЦЕЛА, {NAME}!","СЛЕДУЮЩИЙ БРОСОК — ТОЧНО В ЦЕЛЬ, {NAME}!"],
      welcome: ["НОВЫЙ ГОНЩИК В ТОКИО 2088 — {NAME}!","{NAME} ВЫХОДИТ НА НОЧНУЮ ТРАССУ!"],
      farewell: ["ФИНИШНАЯ ЧЕРТА ПРОЙДЕНА · БРАВО, {NAME}!","ДО НОВОГО ЗАЕЗДА В ТОКИО 2088, {NAME}!"],
      eliminated: ["{NAME} СХОДИТ С ТРАССЫ ТОКИО 2088!","ЗАЕЗД ДЛЯ {NAME} ЗАВЕРШЁН — ОТЛИЧНЫЙ ДРИФТ!"],
    },
  },
  mascots: [
    { name: "Дрифтер 2088", role: "Король Токио", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23090514%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%233b0764%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23f43f5e%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%2306b6d4%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏎️", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%233b0764%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23090514%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%2306b6d4%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23090514%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%2306b6d4%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%2306b6d4%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23090514%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],
  ballIndicator: {
    style: "tokyo-visor",
    custom: {
      frameBg: "bg-[#0d061c]/95",
      frameBorder: "border-fuchsia-500",
      closedCls: "bg-gradient-to-br from-fuchsia-500 to-cyan-400 border-white text-slate-950 scale-105",
      missCls: "bg-slate-950 border-fuchsia-950 text-fuchsia-400",
      aimCls: "bg-[#2e1065] border-cyan-300 text-cyan-200 animate-pulse",
      readyCls: "bg-[#070410] border-cyan-500/40 text-cyan-200/55",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-fuchsia-500 to-cyan-400 border-white text-slate-950 scale-105",
      closedIcon: "⚡",
      missIcon: "💨",
      aimIcon: "🎯",
      bonusIcon: "👑",
      label: "🌆 2088",
      labelColor: "text-cyan-300",
      shape: "rounded-xl",
    },
  },
  pinDeck: {
    standFill: "#ecfeff",
    standStroke: "#e879f9",
    stripeColor: "#22d3ee",
    numberColor: "#070410",
    fallenFill: "#16082c",
    fallenStroke: "#c026d3",
    fallenNumberColor: "#f0abfc",
    deckBorder: "rgba(34,211,238,0.6)",
    deckGlow: "linear-gradient(to bottom, rgba(217,70,239,0.28), rgba(34,211,238,0.38))",
    strikeText: "🌆 КИБЕР-СТРАЙК ТОКИО!",
    fallEffect: "glitch",
  },
  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "vice_synth",
    reverbMix: 0.20,
    rhythmStyle: "synth",
    tempoBpm: 132,
    scale: Array.of(220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 659.25),
    strikeJingle: {
      notes: [220.0, 293.66, 392.0, 440.0, 659.25, 440.0, 392.0, 293.66],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "triangle",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [220.0, 293.66, 392.0, 523.25, 659.25, 523.25, 392.0, 293.66, 220.0, 293.66, 392.0, 440.0, 659.25, 440.0, 392.0, 293.66, 220.0, 329.63, 440.0, 659.25, 261.63, 659.25, 440.0, 329.63, 220.0, 293.66, 392.0, 523.25, 659.25, 523.25, 392.0, 293.66],
      durs: [0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.42],
      wave: "triangle",
    },
    missJingle: {
      notes: [329.63, 293.66, 261.63, 220.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [220.0, 293.66, 392.0, 523.25, 659.25, 523.25, 392.0, 293.66, 220.0, 293.66, 392.0, 440.0, 659.25, 440.0, 392.0, 293.66],
      bass: [110.0, 146.83, 196.0, 261.62, 329.62, 261.62, 196.0, 146.83, 110.0, 146.83, 196.0, 220.0, 329.62, 220.0, 196.0, 146.83],
      stepMs: 182,
      wave: "triangle",
    },
    sfx: {
      strike: "tokyo-drift-2088_strike",
      spare: "tokyo-drift-2088_spare",
      miss: "tokyo-drift-2088_miss",
      foul: "tokyo-drift-2088_foul",
    },
  },
};
export default tokyo_drift_2088_theme;
