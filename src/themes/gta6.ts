/**
 * ═══ ТЕМА BoWSys v5.33+ · «GTA 6» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const gta6_theme: ThemePlugin = {
  id: "gta6", name: "GTA 6", category: "games",
  genre: "Экшн", styleLabel: "ULTRA+", emoji: "🌴",
  previewBg: "linear-gradient(135deg,#190826 0%,#ff2a85 55%,#00f0ff 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#140620] via-[#2b0b3d] to-[#091c2e]",
    headerBg: "bg-[#190826]/95 text-white border-b-2 border-[#ff2a85]",
    accent: "bg-gradient-to-r from-[#ff2a85] to-[#00f0ff]",
    accentText: "text-[#00f0ff]",
    cardBg: "bg-[#1d0a2e]/90",
    cardBorder: "border-[#ff2a85]/50 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#f9a8d4]",
    tableHeaderBg: "bg-[#ff2a85]/20",
    tableRowHover: "hover:bg-[#00f0ff]/15",
    tableRowActive: "bg-[#ff2a85]/25 border-l-4 border-[#00f0ff]",
    timerBg: "bg-[#ff2a85]",
    timerBorder: "border-[#00f0ff]",
    timerText: "text-white",
    tickerBg: "bg-[#2b0b3d]",
    tickerText: "text-[#00f0ff]",
    glowColor: "rgba(255,42,133,0.28)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--gta6",
    customCss: `.tv-theme-gta6{background:#140620}
.tv-theme-gta6 td[data-active-frame="true"]{background:rgba(255,42,133,.16);box-shadow:inset 0 0 0 1.5px rgba(0,240,255,.7)}
.tv-theme-gta6 [data-pin-state="fallen"]{animation:gtaPinDrift .45s steps(2,end) 1}
.tv-theme-fx--gta6{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--gta6{display:none!important}
[data-quality="2"] .tv-theme-fx--gta6{border:3px solid rgba(255,42,133,.55)}
[data-quality="3"] .tv-theme-fx--gta6{border:3px solid rgba(0,240,255,.65);background-image:radial-gradient(22px 2px at 18% 24%,#ff2a85 60%,transparent 75%),radial-gradient(22px 2px at 54% 68%,#00f0ff 60%,transparent 75%),radial-gradient(18px 2px at 84% 32%,#facc15 60%,transparent 75%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--gta6,[data-quality="5"] .tv-theme-fx--gta6,[data-quality="6"] .tv-theme-fx--gta6{border:3px solid rgba(0,240,255,.85);background-image:radial-gradient(24px 2.5px at 14% 20%,#fff 28%,#ff2a85 70%,transparent 78%),radial-gradient(24px 2.5px at 46% 68%,#fff 28%,#00f0ff 70%,transparent 78%),radial-gradient(20px 2px at 78% 28%,#fef08a 32%,#f97316 72%,transparent 80%),radial-gradient(20px 2px at 88% 78%,#fbcfe8 35%,#ec4899 72%,transparent 80%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--gta6::before,[data-quality="5"] .tv-theme-fx--gta6::before,[data-quality="6"] .tv-theme-fx--gta6::before{content:"";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(38px 2.5px at 12% 16%,#fff 22%,#00f0ff 64%,transparent 76%),radial-gradient(34px 2.5px at 30% 42%,#ffe4e6 25%,#ff2a85 66%,transparent 78%),radial-gradient(42px 3px at 48% 66%,#fff 22%,#00f0ff 64%,transparent 76%),radial-gradient(34px 2.5px at 66% 26%,#fef08a 25%,#f97316 66%,transparent 78%),radial-gradient(38px 2.5px at 82% 82%,#fff 22%,#ff2a85 64%,transparent 76%),radial-gradient(30px 2px at 94% 52%,#cffafe 25%,#38bdf8 66%,transparent 78%);background-size:256px 256px;opacity:.65;animation:gtaSpeed 2.6s linear infinite}
[data-quality="5"] .tv-theme-fx--gta6,[data-quality="6"] .tv-theme-fx--gta6{border:4px solid #ff2a85}
[data-quality="5"] .tv-theme-fx--gta6::after,[data-quality="6"] .tv-theme-fx--gta6::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(9px 9px at 16% 24%,#ff2a85 35%,rgba(255,42,133,.18) 68%,transparent 75%),radial-gradient(10px 10px at 36% 70%,#00f0ff 35%,rgba(0,240,255,.18) 68%,transparent 75%),radial-gradient(8px 8px at 56% 18%,#facc15 35%,rgba(250,204,21,.18) 68%,transparent 75%),radial-gradient(10px 10px at 74% 62%,#ec4899 35%,rgba(236,72,153,.18) 68%,transparent 75%),radial-gradient(9px 9px at 90% 34%,#38bdf8 35%,rgba(56,189,248,.18) 68%,transparent 75%);background-size:256px 256px;opacity:.55;animation:gtaBokeh 6.5s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-gta6::after,[data-quality="5"].tv-theme-gta6::after,[data-quality="6"].tv-theme-gta6::after{content:"🌴 VICE CITY · HOT STREAK! 🔥";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#ff2a85,#9333ea,#00f0ff);border:2px solid #fff;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:gtaBanner 18s ease-in-out infinite}
@keyframes gtaSpeed{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}
@keyframes gtaBokeh{0%{transform:translate3d(20px,24px,0)}100%{transform:translate3d(-20px,-24px,0)}}
@keyframes gtaBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes gtaPinDrift{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(-5px,2px,0) skewX(-16deg) scale(.88);opacity:.8}100%{transform:translate3d(0,0,0) skewX(-10deg) scale(.75);opacity:.38}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#140620] via-[#2b0b3d] to-[#091c2e]", textClass: "text-[#00f0ff]", ballClass: "bg-[#ff2a85]/20 border-2 border-[#00f0ff]/60",
    emoji: "🌴", phase2: "ВАЙС-СИТИ · НОЧНОЙ ЗАЕЗД!", cta: "Подними уровень розыска до 5 звёзд!",
  },
  standby: { color: "#ff2a85", rgb: "255,42,133", second: "#00f0ff", gradient: "from-pink-500 via-purple-500 to-cyan-400" },
  welcome: {
    title: "ДОБРО ПОЖАЛОВАТЬ В ВАЙС-СИТИ!",
    subtitle: "Ночной заезд начался · Поднимай уровень розыска страйками!",
    badge: "🌴 VICE CITY · GTA 6",
    borderColor: "#ff2a85",
    glowColor: "rgba(0,240,255,0.75)",
    emojis: ["🌴","🦩","🏎️","💎"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#140620] via-[#2b0b3d] to-[#091c2e]",
    trophy: "🌴",
    title: "МИССИЯ ВЫПОЛНЕНА! +УВАЖЕНИЕ",
    subtitle: "КОРОЛЬ НОЧНОГО ВАЙС-СИТИ!",
    winnerBadge: "🌴 VICE CITY LEGEND",
    titleClass: "text-[#00f0ff]",
  },
  banners: {
    border: "#ff2a85", glow: "rgba(0,240,255,0.75)", badge: "🌴 GTA 6 ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#190826] via-[#4c0519] to-[#082f49]",
      border: "border-[#00f0ff]",
      text: "text-white",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🌴","🔥","💎","🏎️","💥"],
      DOUBLE: ["🌴","⭐","🔥"],
      TRIPLE: ["🌴","⭐","🔥","🏎️"],
      TURKEY: ["👑","🌴","🔥","💎","🏎️"],
      QUAD: ["👑","🌴","💎","⭐"],
      FIVE_PLUS: ["👑","🌴","🚀","⭐"],
      PERFECT: ["👑","🌴","💎","🏆","🏎️"],
      SPARE: ["🦩","✨","💎","🌴"],
      SPLIT: ["🔀","🌴","🎯"],
      FOUL: ["🚨","⚠️","🌴"],
      GUTTER: ["💨","🌴","🏎️"],
      MISS: ["🙈","💨","🌴"],
      PLAYER_JOINED: ["🌴","🏎️","🦩","✨"],
      PLAYER_LEFT: ["👋","🌴","💫"],
      PLAYER_ELIMINATED: ["💀","🚨","🌴"],
      PLAYER_LIFE_LOST: ["💔","🚨","🌴"],
      _any: ["🌴","⚡","🦩"],
    },
    phrases: {
      good: ["МИССИЯ ВЫПОЛНЕНА! СТРАЙК ОТ {NAME}!","ЖАРА ВАЙС-СИТИ, {NAME}!","УВАЖЕНИЕ +100 ДЛЯ {NAME}!","{NAME} ПОДНИМАЕТ РОЗЫСК ДО 5 ЗВЁЗД!"],
      bad: ["НОВАЯ ПОПЫТКА В ВАЙС-СИТИ, {NAME}!","ГАЗ В ПОЛ НА СЛЕДУЮЩЕМ БРОСКЕ, {NAME}!","ЗАНОС НА ПОВОРОТЕ, {NAME} — ВЫРАВНИВАЙ!"],
      welcome: ["НОВЫЙ ИГРОК В БАНДЕ — ВСТРЕЧАЕМ {NAME}!","{NAME} ПРИБЫЛ В НОЧНОЙ ВАЙС-СИТИ!"],
      farewell: ["{NAME} УЕХАЛ В ЗАКАТ ВАЙС-СИТИ · УВАЖЕНИЕ!","ДО НОВОЙ ВСТРЕЧИ НА ПОБЕРЕЖЬЕ, {NAME}!"],
      eliminated: ["ПОТРАЧЕНО! {NAME} ВЫБЫВАЕТ ИЗ ГОНКИ!","МИССИЯ ДЛЯ {NAME} ОКОНЧЕНА — +УВАЖЕНИЕ ЗА БОРЬБУ!"],
    },
  },
  mascots: [
    { name: "Люсия", role: "Королева Вайс-Сити", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23701a75%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%231e1b4b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23ff2a85%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23ff2a85%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%23db2777%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2300f0ff%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23ff2a85%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23ff2a85%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%23ff2a85%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🌴", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Джейсон", role: "Драйвер Леониды", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230369a1%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%230f172a%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2300f0ff%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2300f0ff%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23ff2a85%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2300f0ff%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2300f0ff%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%2300f0ff%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏎️", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Фламинго", role: "Оушен-Драйв", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23831843%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%233b0764%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23f472b6%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23f472b6%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%23ec4899%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23fde047%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M36%2052%20C36%2026%2092%2026%2092%2052%20C92%2074%2076%2088%2064%2088%20C52%2088%2036%2074%2036%2052%20Z%22%20fill%3D%22%23fb7185%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🦩", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Дон Вайс", role: "Король Ночи", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23312e81%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23ff2a85%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "💵", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],
  ballIndicator: {
    style: "gta-wanted",
    custom: {
      frameBg: "bg-[#190826]/95",
      frameBorder: "border-[#ff2a85]",
      closedCls: "bg-gradient-to-br from-[#ff2a85] to-[#00f0ff] border-white text-slate-950 scale-105",
      missCls: "bg-slate-950 border-pink-900 text-pink-400",
      aimCls: "bg-[#3b0d4c] border-[#00f0ff] text-[#00f0ff] animate-pulse",
      readyCls: "bg-[#140620] border-[#ff2a85]/45 text-pink-200/55",
      bonusCls: "bg-gradient-to-br from-[#facc15] via-[#ff2a85] to-[#00f0ff] border-white text-slate-950 scale-105",
      closedIcon: "⭐",
      missIcon: "💨",
      aimIcon: "🎯",
      bonusIcon: "👑",
      label: "🌴 VICE",
      labelColor: "text-[#00f0ff]",
      shape: "rounded-xl",
    },
  },
  pinDeck: {
    standFill: "#fdf2f8",
    standStroke: "#ff2a85",
    stripeColor: "#00f0ff",
    numberColor: "#190826",
    fallenFill: "#2b0b3d",
    fallenStroke: "#ff2a85",
    fallenNumberColor: "#f9a8d4",
    deckBorder: "rgba(255,42,133,0.6)",
    deckGlow: "linear-gradient(to bottom, rgba(255,42,133,0.28), rgba(0,240,255,0.38))",
    strikeText: "🌴 МИССИЯ ВЫПОЛНЕНА!",
    fallEffect: "glitch",
  },
  audio: {
    leadWave: "sawtooth",
    subWave: "sine",
    fx: "vice_synth",
    reverbMix: 0.20,
    rhythmStyle: "synth",
    tempoBpm: 124,
    scale: Array.of(220.0, 262.0, 294.0, 330.0, 392.0, 440.0, 523.0, 659.0),
    strikeJingle: {
      notes: [220.0, 294.0, 392.0, 440.0, 659.0, 440.0, 392.0, 294.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sawtooth",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [220.0, 330.0, 440.0, 659.0, 440.0, 330.0, 220.0, 294.0, 392.0, 523.0, 659.0, 523.0, 392.0, 294.0, 220.0, 330.0, 440.0, 659.0, 262.0, 659.0, 440.0, 330.0, 220.0, 294.0, 392.0, 440.0, 659.0, 262.0, 659.0, 440.0, 392.0, 294.0],
      durs: [0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.194, 0.42],
      wave: "sawtooth",
    },
    missJingle: {
      notes: [330.0, 294.0, 262.0, 220.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [220.0, 330.0, 440.0, 659.0, 440.0, 330.0, 220.0, 294.0, 392.0, 523.0, 659.0, 523.0, 392.0, 294.0, 220.0, 330.0],
      bass: [110.0, 165.0, 220.0, 329.5, 220.0, 165.0, 110.0, 147.0, 196.0, 261.5, 329.5, 261.5, 196.0, 147.0, 110.0, 165.0],
      stepMs: 194,
      wave: "sawtooth",
    },
    sfx: {
      strike: "gta6_strike",
      spare: "gta6_spare",
      miss: "gta6_miss",
      foul: "gta6_foul",
    },
  },
};
export default gta6_theme;
