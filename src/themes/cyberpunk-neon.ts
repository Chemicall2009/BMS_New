/**
 * ═══ ЗОЛОТОЙ РЕФЕРЕНС BoWSys v5.33+ · «Киберпанк Неон» ═══
 * ВСЕ 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы (кольца/дождь/росчерки POT 256×256)  5. Анимации cpn*
 *  6. ballIndicator.custom (+bonusCls/bonusIcon)  7. welcome  8. postGame
 *  9. banners + bannerStyle (все события)  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const cyberpunk_neon_theme: ThemePlugin = {
  id: "cyberpunk-neon", name: "Киберпанк Неон", category: "games",
  genre: "Киберпанк", styleLabel: "ULTRA+", emoji: "🌃",
  previewBg: "linear-gradient(135deg,#0f0518 0%,#d946ef 52%,#22d3ee 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#0f0518] via-[#1a0b2e] to-[#051824]",
    headerBg: "bg-[#150a24]/95 text-fuchsia-50 border-b-2 border-fuchsia-600",
    accent: "bg-gradient-to-r from-fuchsia-600 to-cyan-400",
    accentText: "text-cyan-300",
    accentGlow: "shadow-none",
    cardBg: "bg-[#170d26]/90",
    cardBorder: "border-fuchsia-500/50 border-2",
    textPrimary: "text-slate-50",
    textSecondary: "text-fuchsia-200/90",
    tableHeaderBg: "bg-fuchsia-600/20",
    tableRowHover: "hover:bg-cyan-400/15",
    tableRowActive: "bg-fuchsia-600/25 border-l-4 border-cyan-400",
    timerBg: "bg-fuchsia-600",
    timerBorder: "border-cyan-300",
    timerText: "text-white",
    tickerBg: "bg-[#1f0a2e]",
    tickerText: "text-cyan-300",
    glowColor: "rgba(217,70,239,0.28)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--cyberpunk-neon",
    customCss: `.tv-theme-cyberpunk-neon{background:#0f0518}
.tv-theme-cyberpunk-neon [data-pin-state="fallen"]{animation:cpnPinGlitch .45s steps(2,end) 1}
.tv-theme-fx--cyberpunk-neon{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--cyberpunk-neon{display:none!important}
[data-quality="2"] .tv-theme-fx--cyberpunk-neon{border:3px solid rgba(217,70,239,.55)}
[data-quality="3"] .tv-theme-fx--cyberpunk-neon{border:3px solid rgba(34,211,238,.65);background-image:radial-gradient(circle 12px at 18% 24%,transparent 54%,#22d3ee 58%,#22d3ee 64%,transparent 68%),radial-gradient(circle 14px at 54% 68%,transparent 54%,#d946ef 58%,#d946ef 63%,transparent 67%),radial-gradient(2.5px 18px at 84% 32%,#67e8f9 65%,transparent 76%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--cyberpunk-neon,[data-quality="5"] .tv-theme-fx--cyberpunk-neon,[data-quality="6"] .tv-theme-fx--cyberpunk-neon{border:3px solid rgba(34,211,238,.85);background-image:radial-gradient(circle 16px at 14% 20%,transparent 52%,#22d3ee 56%,#22d3ee 64%,transparent 68%),radial-gradient(circle 13px at 46% 68%,transparent 52%,#f0abfc 56%,#d946ef 63%,transparent 67%),radial-gradient(circle 18px at 78% 28%,transparent 54%,#67e8f9 58%,#0e7490 66%,transparent 70%),radial-gradient(2.5px 22px at 88% 78%,#fff 30%,#22d3ee 70%,transparent 78%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--cyberpunk-neon::before,[data-quality="5"] .tv-theme-fx--cyberpunk-neon::before,[data-quality="6"] .tv-theme-fx--cyberpunk-neon::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(2px 26px at 12% 18%,#fff 25%,#22d3ee 65%,transparent 78%),radial-gradient(circle 16px at 28% 58%,transparent 52%,#f0abfc 56%,#d946ef 63%,transparent 67%),radial-gradient(2.5px 24px at 46% 28%,#fff 25%,#a21caf 65%,transparent 78%),radial-gradient(circle 15px at 64% 74%,transparent 54%,#a5f3fc 58%,#0e7490 66%,transparent 70%),radial-gradient(2px 26px at 80% 22%,#fff 25%,#22d3ee 65%,transparent 78%),radial-gradient(circle 13px at 92% 62%,transparent 52%,#d946ef 56%,#701a75 63%,transparent 67%);background-size:256px 256px;opacity:.65;animation:cpnRain 3.2s linear infinite}
[data-quality="5"] .tv-theme-fx--cyberpunk-neon,[data-quality="6"] .tv-theme-fx--cyberpunk-neon{border:4px solid #22d3ee}
[data-quality="5"] .tv-theme-fx--cyberpunk-neon::after,[data-quality="6"] .tv-theme-fx--cyberpunk-neon::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(26px 2.5px at 16% 24%,#fff 25%,#67e8f9 62%,transparent 75%),radial-gradient(circle 14px at 34% 68%,transparent 54%,#22d3ee 58%,#0e7490 66%,transparent 70%),radial-gradient(22px 2px at 52% 18%,#fff 25%,#a21caf 62%,transparent 75%),radial-gradient(circle 13px at 70% 62%,transparent 54%,#f0abfc 58%,#d946ef 66%,transparent 70%),radial-gradient(24px 2.5px at 86% 30%,#fff 25%,#22d3ee 62%,transparent 75%),radial-gradient(18px 1.5px at 94% 78%,#fff 30%,#d946ef 65%,transparent 76%);background-size:256px 256px;opacity:.55;animation:cpnGlitch 2.8s ease-in-out infinite alternate}
[data-quality="5"].tv-theme-cyberpunk-neon::after,[data-quality="6"].tv-theme-cyberpunk-neon::after{content:"🌃 НЕОНОВЫЙ ГОРОД · СИСТЕМА ВЗЛОМАНА! ⚡";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#701a75,#d946ef,#155e75);border:2px solid #67e8f9;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:cpnBanner 18s ease-in-out infinite}
@keyframes cpnRain{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes cpnGlitch{0%{transform:translate3d(-32px,-16px,0)}100%{transform:translate3d(32px,16px,0)}}
@keyframes cpnBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes cpnPinGlitch{0%{transform:translate3d(0,0,0) scale(1);opacity:1}35%{transform:translate3d(-5px,2px,0) skewX(-18deg) scale(.9);opacity:.85}70%{transform:translate3d(4px,-2px,0) skewX(14deg) scale(.8);opacity:.55}100%{transform:translate3d(0,0,0) skewX(-12deg) scale(.75);opacity:.4}}`,
  },
  idle: { bgClass: "bg-gradient-to-br from-[#0f0518] via-[#1a0b2e] to-[#051824]", textClass: "text-cyan-300", ballClass: "bg-fuchsia-500/20 border-2 border-cyan-400/60", emoji: "🌃", phase2: "НЕОНОВЫЙ ГОРОД ПРОСНУЛСЯ!", cta: "Взломай систему и собери все кегли!" },
  standby: { color: "#22d3ee", rgb: "34,211,238", second: "#d946ef", gradient: "from-fuchsia-500 via-purple-500 to-cyan-400" },
  welcome: {
    title: "ДОБРО ПОЖАЛОВАТЬ В НЕОН-АРЕНУ!",
    subtitle: "Канал синхронизирован · Удачного взлома кеглей!",
    badge: "🌃 КИБЕРПАНК 2088", borderColor: "#22d3ee", glowColor: "rgba(217,70,239,0.75)",
    emojis: ["🌃","⚡","🤖","💎"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#0f0518] via-[#1a0b2e] to-[#051824]", trophy: "🏆", title: "ЛЕГЕНДА НЕОНА!",
    subtitle: "СИСТЕМА ВЗЛОМАНА · РЕКОРД ЗАФИКСИРОВАН!",
    winnerBadge: "🌃 NEON LEGEND · 2088", titleClass: "text-cyan-300",
  },
  banners: {
    border: "#22d3ee", glow: "rgba(217,70,239,0.75)", anim: "spark", badge: "🌃 Киберпанк Неон",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#1a0b2e] via-[#3b0764] to-[#083344]",
      border: "border-cyan-300", text: "text-cyan-100", font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["⚡","🌃","💜","🔥","💥"],
      DOUBLE: ["⚡","⚡","🌃","💥"],
      TRIPLE: ["🔥","⚡","🌃","👑"],
      TURKEY: ["👑","⚡","🌃","🏆","💥"],
      QUAD: ["💎","⚡","👑","🔥"],
      FIVE_PLUS: ["🚀","💎","⚡","👑"],
      PERFECT: ["💎","⚡","🏆","🌟","👑"],
      SPARE: ["🎯","⚡","✨","💜"],
      SPLIT: ["🔀","⚡","🎯"],
      FOUL: ["⚠️","🚫","🔻"],
      GUTTER: ["🔌","💨","⚡"],
      MISS: ["📡","💨","⚡"],
      PLAYER_JOINED: ["🤖","⚡","🌃","✨"],
      PLAYER_LEFT: ["👋","🌃","💫"],
      PLAYER_ELIMINATED: ["💀","⚡","🌃"],
      PLAYER_LIFE_LOST: ["💔","⚠️","⚡"],
      _any: ["🌃","⚡","✨"],
    },
    phrases: {
      good: ["ВЗЛОМ СИСТЕМЫ ОТ {NAME}!","НЕОНОВЫЙ УДАР, {NAME}!","ЦИФРОВОЙ ПЕРЕВОРОТ, {NAME}!","{NAME} ПРОШЁЛ ФАЕРВОЛ!","ПЕРЕГРУЗКА КЕГЛЕЙ: {NAME}!"],
      bad: ["ПЕРЕЗАГРУЗИ МАТРИЦУ, {NAME}!","БАГ В СИСТЕМЕ, {NAME}!","{NAME}, АНТИВИРУС СНЁС БРОСОК!","СБОЙ ПИТАНИЯ, {NAME}!"],
      welcome: ["НОВЫЙ УЗЕЛ В СЕТИ — ПРИВЕТСТВУЕМ {NAME}!","{NAME} ПОДКЛЮЧИЛСЯ К НЕОН-АРЕНЕ!"],
      farewell: ["{NAME} ОТКЛЮЧИЛСЯ ОТ СЕТИ · ДО ВСТРЕЧИ В НЕОНЕ!","СЕАНС {NAME} ЗАВЕРШЁН — ОТЛИЧНЫЙ ЗАБЕГ!"],
      eliminated: ["{NAME} УДАЛЁН ИЗ СИСТЕМЫ!","СЕССИЯ {NAME} ЗАВЕРШЕНА ПРИНУДИТЕЛЬНО!"],
    },
  },
  mascots: [
    { name: "Нетраннер", role: "Хакер Найт-Сити", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230f0518%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23d946ef%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23ff2a85%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🦾", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23d946ef%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%230f0518%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%2322d3ee%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230f0518%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%2322d3ee%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%2322d3ee%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%230f0518%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],
  ballIndicator: {
    style: "cyber-hud",
    custom: {
      frameBg: "bg-[#150a24]/95", frameBorder: "border-cyan-400",
      closedCls: "bg-gradient-to-br from-fuchsia-600 to-cyan-400 border-cyan-300 text-white scale-105",
      missCls: "bg-slate-900 border-slate-700 text-slate-400",
      aimCls: "bg-fuchsia-900/90 border-cyan-300 text-cyan-200 animate-pulse",
      readyCls: "bg-slate-950 border-fuchsia-500/45 text-fuchsia-200/55",
      bonusCls: "bg-gradient-to-br from-amber-400 via-fuchsia-500 to-cyan-400 border-white text-slate-950 scale-105",
      closedIcon: "⚡", missIcon: "💨", aimIcon: "🎯", bonusIcon: "💎",
      label: "🌃 NEON", labelColor: "text-cyan-300", shape: "rounded-xl",
    },
  },
  pinDeck: {
    standFill: "#ecfeff", standStroke: "#22d3ee", stripeColor: "#d946ef", numberColor: "#0f0518",
    fallenFill: "#1e1b4b", fallenStroke: "#a21caf", fallenNumberColor: "#f0abfc",
    deckBorder: "rgba(34,211,238,0.55)",
    deckGlow: "linear-gradient(to bottom, rgba(217,70,239,0.28), rgba(34,211,238,0.38))",
    strikeText: "⚡ СИСТЕМА ВЗЛОМАНА!", fallEffect: "glitch",
  },
  audio: {
    leadWave: "sawtooth",
    subWave: "sine",
    fx: "laser_zap",
    reverbMix: 0.20,
    rhythmStyle: "synth",
    tempoBpm: 128,
    scale: Array.of(220.0, 277.18, 329.63, 440.0, 554.37, 659.25, 880.0, 1108.73),
    strikeJingle: {
      notes: [220.0, 329.63, 554.37, 659.25, 1108.73, 659.25, 554.37, 329.63],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sawtooth",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [220.0, 329.63, 554.37, 659.25, 1108.73, 659.25, 554.37, 329.63, 220.0, 329.63, 554.37, 880.0, 1108.73, 880.0, 554.37, 329.63, 220.0, 329.63, 554.37, 659.25, 1108.73, 277.18, 1108.73, 659.25, 554.37, 659.25, 1108.73, 277.18, 440.0, 277.18, 1108.73, 659.25],
      durs: [0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.188, 0.42],
      wave: "sawtooth",
    },
    missJingle: {
      notes: [440.0, 329.63, 277.18, 220.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [220.0, 329.63, 554.37, 659.25, 1108.73, 659.25, 554.37, 329.63, 220.0, 329.63, 554.37, 880.0, 1108.73, 880.0, 554.37, 329.63],
      bass: [110.0, 164.81, 277.19, 329.62, 554.37, 329.62, 277.19, 164.81, 110.0, 164.81, 277.19, 440.0, 554.37, 440.0, 277.19, 164.81],
      stepMs: 188,
      wave: "sawtooth",
    },
    sfx: {
      strike: "cyberpunk-neon_strike",
      spare: "cyberpunk-neon_spare",
      miss: "cyberpunk-neon_miss",
      foul: "cyberpunk-neon_foul",
    },
  },
};
export default cyberpunk_neon_theme;
