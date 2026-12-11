/**
 * ═══ ТЕМА BoWSys v5.33+ · «Единороги» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const kids_pop_theme: ThemePlugin = {
  id: "kids-pop", name: "Единороги", category: "kids",
  genre: "Детская", styleLabel: "ULTRA+", emoji: "🦄",
  previewBg: "linear-gradient(135deg,#ec4899 0%,#facc15 52%,#38bdf8 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]",
    headerBg: "bg-white/90 text-slate-900 border-b-2 border-fuchsia-400",
    accent: "bg-gradient-to-r from-fuchsia-500 to-amber-400",
    accentText: "text-fuchsia-700",
    cardBg: "bg-white/90",
    cardBorder: "border-fuchsia-400/60 border-2",
    textPrimary: "text-slate-900",
    textSecondary: "text-slate-700",
    tableHeaderBg: "bg-fuchsia-100/90",
    tableRowHover: "hover:bg-white/75",
    tableRowActive: "bg-fuchsia-200/85 border-l-4 border-fuchsia-600",
    timerBg: "bg-fuchsia-500",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-fuchsia-600",
    tickerText: "text-white",
    glowColor: "rgba(236,72,153,0.32)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--kids-pop",
    customCss: `.tv-theme-kids-pop{background:#ff9ad5}
.tv-theme-kids-pop td[data-active-frame="true"]{background:rgba(236,72,153,.16);box-shadow:inset 0 0 0 1.5px rgba(217,70,239,.65)}
.tv-theme-kids-pop [data-pin-state="fallen"]{animation:kpPinRainbow .48s ease-out 1}
.tv-theme-fx--kids-pop{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--kids-pop{display:none!important}
[data-quality="2"] .tv-theme-fx--kids-pop{border:3px solid rgba(236,72,153,.55)}
[data-quality="3"] .tv-theme-fx--kids-pop{border:3px solid rgba(236,72,153,.7);background-image:radial-gradient(circle 6px at 14% 22%,#ec4899 70%,transparent),radial-gradient(circle 6px at 48% 62%,#facc15 70%,transparent),radial-gradient(circle 6px at 82% 34%,#06b6d4 70%,transparent);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--kids-pop,[data-quality="5"] .tv-theme-fx--kids-pop,[data-quality="6"] .tv-theme-fx--kids-pop{border:3px solid rgba(236,72,153,.85);background-image:radial-gradient(circle 6px at 14% 22%,#ec4899 70%,transparent),radial-gradient(circle 6px at 48% 62%,#facc15 70%,transparent),radial-gradient(circle 6px at 82% 34%,#06b6d4 70%,transparent);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--kids-pop::before,[data-quality="5"] .tv-theme-fx--kids-pop::before,[data-quality="6"] .tv-theme-fx--kids-pop::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 8px at 16% 20%,#fff 30%,#ec4899 70%,transparent),radial-gradient(circle 8px at 44% 58%,#fff 30%,#f59e0b 70%,transparent),radial-gradient(circle 8px at 74% 30%,#fff 30%,#06b6d4 70%,transparent),radial-gradient(circle 7px at 88% 76%,#fff 30%,#a855f7 70%,transparent);background-size:256px 256px;opacity:.65;animation:kpStarsFall 4.8s linear infinite}
[data-quality="5"] .tv-theme-fx--kids-pop,[data-quality="6"] .tv-theme-fx--kids-pop{border:4px solid #ec4899}
[data-quality="5"] .tv-theme-fx--kids-pop::after,[data-quality="6"] .tv-theme-fx--kids-pop::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 12px at 24% 38%,transparent 52%,#ec4899 56%,#f472b6 64%,transparent 68%),radial-gradient(circle 12px at 78% 68%,transparent 52%,#38bdf8 56%,#0284c7 64%,transparent 68%);background-size:256px 256px;opacity:.55;animation:kpRainbowDrift 6s ease-in-out infinite alternate}
[data-quality="5"].tv-theme-kids-pop::after,[data-quality="6"].tv-theme-kids-pop::after{content:"🦄 ВОЛШЕБНАЯ РАДУГА · ВРЕМЯ ЧУДЕС! 🌈";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#db2777,#f59e0b,#06b6d4);border:2px solid #fff;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:kpBanner 18s ease-in-out infinite}
@keyframes kpStarsFall{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes kpRainbowDrift{0%{transform:translate3d(-24px,-16px,0)}100%{transform:translate3d(24px,16px,0)}}
@keyframes kpBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes kpPinRainbow{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-6px,0) rotate(16deg) scale(.85);opacity:.75}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.4}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]", textClass: "text-fuchsia-700", ballClass: "bg-white/70 border-2 border-fuchsia-400",
    emoji: "🦄", phase2: "ВОЛШЕБНАЯ ИГРА НАЧИНАЕТСЯ!", cta: "Сделай свой самый сказочный бросок!",
  },
  standby: { color: "#ec4899", rgb: "236,72,153", second: "#facc15", gradient: "from-pink-400 via-amber-300 to-cyan-400" },
  welcome: {
    title: "УРА! ВОЛШЕБНАЯ ИГРА НАЧИНАЕТСЯ!",
    subtitle: "Радуга удачи с тобой · Сбивай все кегли!",
    badge: "🦄 ЕДИНОРОГИ · ПОП",
    borderColor: "#ec4899",
    glowColor: "rgba(236,72,153,0.75)",
    emojis: ["🦄","🌈","⭐","🎉"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#ff9ad5] via-[#ffd166] to-[#5ee7ff]",
    trophy: "🦄",
    title: "УРА! ВОЛШЕБНАЯ ПОБЕДА!",
    subtitle: "САЛЮТ ИЗ ЗВЁЗДОЧЕК И РАДУЖНОГО КОНФЕТТИ!",
    winnerBadge: "🦄 СУПЕР-ЗВЕЗДА",
    titleClass: "text-fuchsia-700",
  },
  banners: {
    border: "#ec4899", glow: "rgba(236,72,153,0.75)", badge: "🦄 Единороги ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-fuchsia-600 via-pink-500 to-amber-500",
      border: "border-white",
      text: "text-white",
      font: "font-sans font-black tracking-wide",
    },
    emojis: {
      STRIKE: ["🦄","🌈","⭐","🎉","✨"],
      DOUBLE: ["🦄","⭐","🌈"],
      TRIPLE: ["🌈","🦄","⭐","🎉"],
      TURKEY: ["👑","🦄","🌈","⭐","🎉"],
      QUAD: ["⭐","👑","🦄","🌈"],
      FIVE_PLUS: ["🌟","👑","🦄","🌈"],
      PERFECT: ["👑","🦄","🌈","🏆","⭐"],
      SPARE: ["🌈","✨","🦄","👏"],
      SPLIT: ["🎀","🦄","✨"],
      FOUL: ["🙈","🌈","✨"],
      GUTTER: ["☁️","🦄","🌈"],
      MISS: ["🎈","✨","🦄"],
      PLAYER_JOINED: ["🦄","🌈","🎉","✨"],
      PLAYER_LEFT: ["👋","🦄","🌈"],
      PLAYER_ELIMINATED: ["🌈","🦄","⭐"],
      PLAYER_LIFE_LOST: ["💖","🦄","✨"],
      _any: ["🦄","🌈","⭐"],
    },
    phrases: {
      good: ["УРА! {NAME} ВЫБИЛ ВОЛШЕБНЫЙ СТРАЙК!","СУПЕР-ЗВЕЗДА {NAME} — ВСЕ КЕГЛИ УПАЛИ!","РАДУЖНЫЙ УДАР ОТ {NAME}!"],
      bad: ["ЕЩЁ ЧУТЬ-ЧУТЬ, {NAME} — У ТЕБЯ ВСЁ ПОЛУЧИТСЯ!","ВОЛШЕБНЫЙ ШАР ГОТОВ К НОВОМУ БРОСКУ, {NAME}!"],
      welcome: ["УРА! К НАМ ПРИСОЕДИНЯЕТСЯ {NAME}!","ПРИВЕТСТВУЕМ СУПЕР-ИГРОКА {NAME}!"],
      farewell: ["СПАСИБО ЗА ВЕСЁЛУЮ ИГРУ, {NAME}!","ДО НОВЫХ ВСТРЕЧ НА РАДУГЕ, {NAME}!"],
      eliminated: ["СПАСИБО ЗА ОТЛИЧНУЮ ИГРУ, {NAME}!","{NAME} ЗАВЕРШАЕТ ВОЛШЕБНЫЙ ТУРНИР!"],
    },
  },
  mascots: [
    { name: "Супер-Кид", role: "Звёздочка", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ec4899%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23facc15%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpolygon%20points%3D%2253%2C46%2055%2C52%2061%2C52%2056%2C56%2058%2C62%2053%2C58%2048%2C62%2050%2C56%2045%2C52%2051%2C52%22%20fill%3D%22%23facc15%22%2F%3E%3Cpolygon%20points%3D%2275%2C46%2077%2C52%2083%2C52%2078%2C56%2080%2C62%2075%2C58%2070%2C62%2072%2C56%2067%2C52%2073%2C52%22%20fill%3D%22%23facc15%22%2F%3E%3Cpath%20d%3D%22M48%2068%20Q64%2081%2080%2068%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🌟", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23facc15%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23ec4899%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%2338bdf8%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ec4899%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%2338bdf8%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%2338bdf8%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23ec4899%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],
  ballIndicator: {
    style: "unicorn-stars",
    custom: {
      frameBg: "bg-white/95",
      frameBorder: "border-fuchsia-500",
      closedCls: "bg-gradient-to-br from-fuchsia-500 to-amber-400 border-white text-white scale-105",
      missCls: "bg-slate-100 border-slate-300 text-slate-500",
      aimCls: "bg-fuchsia-100 border-fuchsia-500 text-fuchsia-700 animate-pulse",
      readyCls: "bg-pink-50 border-pink-300 text-pink-400",
      bonusCls: "bg-gradient-to-br from-amber-300 via-fuchsia-500 to-cyan-400 border-white text-white scale-105",
      closedIcon: "🦄",
      missIcon: "☁️",
      aimIcon: "⭐",
      bonusIcon: "👑",
      label: "🦄 РАДУГА",
      labelColor: "text-fuchsia-600",
      shape: "rounded-full",
    },
  },
  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#ec4899",
    stripeColor: "#f59e0b",
    numberColor: "#831843",
    fallenFill: "#fce7f3",
    fallenStroke: "#f472b6",
    fallenNumberColor: "#be185d",
    deckBorder: "rgba(236,72,153,0.55)",
    deckGlow: "linear-gradient(to bottom, rgba(236,72,153,0.25), rgba(250,204,21,0.35))",
    strikeText: "🦄 ВОЛШЕБНЫЙ СТРАЙК!",
    fallEffect: "sparks",
  },
  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "cartoon_boing",
    reverbMix: 0.20,
    rhythmStyle: "playful",
    tempoBpm: 122,
    scale: Array.of(523.0, 587.0, 659.0, 784.0, 880.0, 1047.0, 1175.0, 1319.0),
    strikeJingle: {
      notes: [523.0, 659.0, 880.0, 1047.0, 1319.0, 1047.0, 880.0, 659.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "triangle",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [523.0, 659.0, 880.0, 1175.0, 1319.0, 1175.0, 880.0, 659.0, 523.0, 659.0, 880.0, 1047.0, 1319.0, 1047.0, 880.0, 659.0, 523.0, 784.0, 1047.0, 1319.0, 587.0, 1319.0, 1047.0, 784.0, 523.0, 659.0, 880.0, 1175.0, 1319.0, 1175.0, 880.0, 659.0],
      durs: [0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.42],
      wave: "triangle",
    },
    missJingle: {
      notes: [784.0, 659.0, 587.0, 523.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [523.0, 659.0, 880.0, 1175.0, 1319.0, 1175.0, 880.0, 659.0, 523.0, 659.0, 880.0, 1047.0, 1319.0, 1047.0, 880.0, 659.0],
      bass: [261.5, 329.5, 440.0, 587.5, 659.5, 587.5, 440.0, 329.5, 261.5, 329.5, 440.0, 523.5, 659.5, 523.5, 440.0, 329.5],
      stepMs: 197,
      wave: "triangle",
    },
    sfx: {
      strike: "kids-pop_strike",
      spare: "kids-pop_spare",
      miss: "kids-pop_miss",
      foul: "kids-pop_foul",
    },
  },
};
export default kids_pop_theme;
