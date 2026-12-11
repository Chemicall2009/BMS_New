/**
 * ═══ ТЕМА BoWSys v5.33+ · «Мульт-арт» (Поп-арт ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const cartoon_modern_theme: ThemePlugin = {
  id: "cartoon-modern",
  name: "Мульт-арт",
  category: "kids",
  genre: "Поп-арт",
  styleLabel: "ULTRA+",
  emoji: "🎨",
  previewBg: "linear-gradient(135deg,#38bdf8 0%,#f472b6 55%,#facc15 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#FFF5E1] via-[#FFE0F0] to-[#E0F7FF]",
    headerBg: "bg-white/95 text-[#2A1B3D] border-b-2 border-[#FF6B9D]",
    accent: "bg-gradient-to-r from-[#FF3D7F] to-[#38bdf8]",
    accentText: "text-[#FF3D7F]",
    accentGlow: "shadow-none",
    cardBg: "bg-white/95",
    cardBorder: "border-[#FF6B9D]/50 border-2",
    textPrimary: "text-[#2A1B3D]",
    textSecondary: "text-[#6D597A]",
    tableHeaderBg: "bg-[#FF3D7F]/18",
    tableRowHover: "hover:bg-[#FF6B9D]/12",
    tableRowActive: "bg-[#FF6B9D]/22 border-l-4 border-[#FF3D7F]",
    timerBg: "bg-[#FF3D7F]",
    timerBorder: "border-[#FFF5E1]",
    timerText: "text-white",
    tickerBg: "bg-[#2A1B3D]",
    tickerText: "text-[#FFF5E1]",
    glowColor: "rgba(255,107,157,0.22)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--cartoon-modern",
    customCss: `.tv-theme-cartoon-modern{background:#FFF5E1}
.tv-theme-cartoon-modern td[data-active-frame="true"]{background:rgba(255,61,127,.14);box-shadow:inset 0 0 0 1.5px #FF3D7F}
.tv-theme-cartoon-modern [data-pin-state="fallen"]{animation:cmPinSplash .46s ease-out 1}
.tv-theme-fx--cartoon-modern{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--cartoon-modern{display:none!important}
[data-quality="2"] .tv-theme-fx--cartoon-modern{border:3px solid rgba(255,61,127,.55)}
[data-quality="3"] .tv-theme-fx--cartoon-modern{border:3px solid rgba(56,189,248,.7);background-image:radial-gradient(12px 3.5px at 18% 24%,#38bdf8 65%,transparent 78%),radial-gradient(12px 3.5px at 54% 68%,#ff3d7f 65%,transparent 78%),radial-gradient(10px 3.5px at 84% 32%,#facc15 65%,transparent 78%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--cartoon-modern,[data-quality="5"] .tv-theme-fx--cartoon-modern,[data-quality="6"] .tv-theme-fx--cartoon-modern{border:3px solid rgba(255,61,127,.85);background-image:radial-gradient(14px 4px at 14% 20%,#fff 28%,#38bdf8 70%,transparent 78%),radial-gradient(14px 4px at 46% 68%,#fff 28%,#ff3d7f 70%,transparent 78%),radial-gradient(12px 3.5px at 78% 28%,#fef08a 32%,#f59e0b 72%,transparent 80%),radial-gradient(12px 3.5px at 88% 78%,#bbf7d0 32%,#22c55e 72%,transparent 80%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--cartoon-modern::before,[data-quality="5"] .tv-theme-fx--cartoon-modern::before,[data-quality="6"] .tv-theme-fx--cartoon-modern::before{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(18px 4px at 12% 18%,#fff 25%,#ff3d7f 66%,transparent 76%),radial-gradient(16px 4px at 30% 56%,#fff 25%,#38bdf8 66%,transparent 76%),radial-gradient(20px 4.5px at 48% 28%,#fff 25%,#facc15 66%,transparent 76%),radial-gradient(16px 4px at 66% 74%,#fff 25%,#a855f7 66%,transparent 76%),radial-gradient(18px 4px at 82% 22%,#fff 25%,#22c55e 66%,transparent 76%),radial-gradient(15px 3.5px at 92% 62%,#fff 25%,#ff3d7f 66%,transparent 76%);background-size:256px 256px;opacity:.65;animation:cmPaintStreaks 3.4s linear infinite}
[data-quality="5"] .tv-theme-fx--cartoon-modern,[data-quality="6"] .tv-theme-fx--cartoon-modern{border:4px solid #ff3d7f}
[data-quality="5"] .tv-theme-fx--cartoon-modern::after,[data-quality="6"] .tv-theme-fx--cartoon-modern::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(6px 6px at 16% 24%,#fff 25%,#facc15 62%,transparent 74%),radial-gradient(5.5px 5.5px at 34% 68%,#fff 25%,#ff3d7f 62%,transparent 74%),radial-gradient(6.5px 6.5px at 52% 18%,#fff 25%,#38bdf8 62%,transparent 74%),radial-gradient(5.5px 5.5px at 70% 62%,#fff 25%,#4ade80 62%,transparent 74%),radial-gradient(6px 6px at 86% 30%,#fff 25%,#a855f7 62%,transparent 74%),radial-gradient(5px 5px at 94% 78%,#fff 25%,#f97316 62%,transparent 74%);background-size:256px 256px;opacity:.55;animation:cmPopConfetti 5.0s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-cartoon-modern::after,[data-quality="5"].tv-theme-cartoon-modern::after,[data-quality="6"].tv-theme-cartoon-modern::after{content:"🎨 БАБАХ! ВОТ ЭТО БРОСОК! 💥";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#ff3d7f 0%,#f59e0b 50%,#0284c7 100%);border:2px solid #2A1B3D;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:cmBannerPop 18s ease-in-out infinite}
@keyframes cmPaintStreaks{0%{transform:translate3d(-64px,48px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes cmPopConfetti{0%{transform:translate3d(24px,-20px,0)}100%{transform:translate3d(-24px,20px,0)}}
@keyframes cmBannerPop{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes cmPinSplash{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-6px,0) rotate(16deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.4}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#FFF5E1] via-[#FFE0F0] to-[#E0F7FF]",
    textClass: "text-[#FF3D7F]",
    ballClass: "bg-white/60 border-2 border-[#FF3D7F]",
    emoji: "🎨",
    phase2: "ВРЕМЯ СУПЕР-ИГРЫ!",
    cta: "Сделай свой самый яркий бросок!",
  },

  standby: {
    color: "#ff4e8d",
    rgb: "255,78,141",
    second: "#38bdf8",
    gradient: "from-pink-500 via-amber-400 to-sky-400",
  },

  welcome: {
    title: "БАБАХ! ЯРКИЙ СТАРТ СУПЕР-ИГРЫ!",
    subtitle: "Краски готовы · Нарисуй свой идеальный страйк на дорожке!",
    badge: "🎨 МУЛЬТ-АРТ · POP-ART",
    borderColor: "#FF3D7F",
    glowColor: "rgba(255,61,127,0.75)",
    emojis: ["🎨", "💥", "😎", "🎉"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#FFF5E1] via-[#FFE0F0] to-[#E0F7FF]",
    trophy: "🎨",
    title: "СУПЕР-ФИНАЛ! БРАВО!",
    subtitle: "САМАЯ ЯРКАЯ ПАРТИЯ СЕГОДНЯ!",
    winnerBadge: "🎨 ЗВЕЗДА ЭКРАНА",
    titleClass: "text-[#FF3D7F]",
  },

  banners: {
    border: "#FF3D7F",
    glow: "rgba(56,189,248,0.75)",
    anim: "spark",
    badge: "🎨 Мульт-арт ULTRA+",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#FF3D7F] via-[#F59E0B] to-[#0284C7]",
      border: "border-[#2A1B3D]",
      text: "text-white",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🎨", "💥", "😎", "🎉", "✨"],
      DOUBLE: ["🎨", "💥", "⭐"],
      TRIPLE: ["😎", "🎨", "💥", "🔥"],
      TURKEY: ["👑", "🎨", "💥", "🏆", "🎉"],
      QUAD: ["💥", "👑", "🎨", "😎"],
      FIVE_PLUS: ["🌟", "👑", "🎨", "🏆"],
      PERFECT: ["👑", "💎", "🎨", "🌟", "💥"],
      SPARE: ["✨", "🎨", "🌟", "👏"],
      SPLIT: ["🖌️", "🎨", "✨"],
      FOUL: ["🙈", "🎨", "⚠️"],
      GUTTER: ["💨", "🖌️", "🎨"],
      MISS: ["🖌️", "💨", "🎨"],
      PLAYER_JOINED: ["🎨", "😎", "🎉", "✨"],
      PLAYER_LEFT: ["👋", "🎨", "😎"],
      PLAYER_ELIMINATED: ["💥", "🎨", "🖌️"],
      PLAYER_LIFE_LOST: ["💔", "🎨", "⚠️"],
      _any: ["🎨", "😎", "💥"],
    },
    phrases: {
      good: [
        "БАБАХ! ЯРКИЙ РАЗГРОМ ОТ {NAME}!",
        "МУЛЬТ-СУПЕРУДАР ОТ {NAME}!",
        "ВОТ ЭТО КРАСОТА, {NAME}!",
      ],
      bad: [
        "ОЙ-ОЙ! ПОПРОБУЙ ЕЩЁ РАЗ, {NAME}!",
        "СЛЕДУЮЩИЙ БРОСОК БУДЕТ СУПЕР, {NAME}!",
      ],
      welcome: [
        "СУПЕР! К НАМ ПРИСОЕДИНЯЕТСЯ {NAME}!",
        "НОВЫЙ ХУДОЖНИК СТРАЙКОВ — {NAME}!",
      ],
      farewell: [
        "БРАВО, {NAME} · ДО НОВОЙ ЯРКОЙ ПАРТИИ!",
        "СПАСИБО ЗА ШОУ, {NAME}!",
      ],
      eliminated: [
        "БАБАХ! {NAME} ЗАВЕРШАЕТ ВЫСТУПЛЕНИЕ · БРАВО!",
        "СУПЕР-ТУРНИР ДЛЯ {NAME} ОКОНЧЕН!",
      ],
    },
  },

  mascots: [
    { name: "Мульт-Звезда", role: "Аниматор", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2338bdf8%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23f472b6%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M48%2068%20Q64%2081%2080%2068%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🎬", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23f472b6%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2338bdf8%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%23facc15%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2338bdf8%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23facc15%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23facc15%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2338bdf8%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],

  ballIndicator: {
    style: "comic-boom",
    custom: {
      frameBg: "bg-white/95",
      frameBorder: "border-[#FF3D7F]",
      closedCls: "bg-gradient-to-br from-[#FF3D7F] to-[#38bdf8] border-white text-white scale-105",
      missCls: "bg-[#FFF5E1] border-[#FF6B9D] text-[#6D597A]",
      aimCls: "bg-[#facc15] border-[#FF3D7F] text-[#2A1B3D] animate-pulse",
      readyCls: "bg-white/80 border-[#FF6B9D]/45 text-[#6D597A]/60",
      bonusCls: "bg-gradient-to-br from-[#facc15] via-[#FF3D7F] to-[#38bdf8] border-white text-white scale-105",
      closedIcon: "💥",
      missIcon: "🖌️",
      aimIcon: "🎨",
      bonusIcon: "👑",
      label: "🎨 ART",
      labelColor: "text-[#FF3D7F]",
      shape: "rounded-full",
    },
  },

  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#FF3D7F",
    stripeColor: "#38bdf8",
    numberColor: "#2A1B3D",
    fallenFill: "#FFE0F0",
    fallenStroke: "#FF6B9D",
    fallenNumberColor: "#FF3D7F",
    deckBorder: "rgba(255,61,127,0.6)",
    deckGlow: "linear-gradient(to bottom, rgba(255,61,127,0.3), rgba(56,189,248,0.35))",
    strikeText: "🎨 БАБАХ! СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "cartoon_boing",
    reverbMix: 0.20,
    rhythmStyle: "playful",
    tempoBpm: 122,
    scale: Array.of(440.0, 523.0, 659.0, 784.0, 880.0, 1047.0, 1175.0, 1319.0),
    strikeJingle: {
      notes: [440.0, 659.0, 880.0, 1047.0, 1319.0, 1047.0, 880.0, 659.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "triangle",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [440.0, 659.0, 880.0, 1047.0, 1319.0, 1047.0, 880.0, 659.0, 440.0, 659.0, 880.0, 1175.0, 1319.0, 1175.0, 880.0, 659.0, 440.0, 659.0, 880.0, 1047.0, 1319.0, 523.0, 1319.0, 1047.0, 880.0, 1047.0, 1319.0, 523.0, 784.0, 523.0, 1319.0, 1047.0],
      durs: [0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.42],
      wave: "triangle",
    },
    missJingle: {
      notes: [784.0, 659.0, 523.0, 440.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [440.0, 659.0, 880.0, 1047.0, 1319.0, 1047.0, 880.0, 659.0, 440.0, 659.0, 880.0, 1175.0, 1319.0, 1175.0, 880.0, 659.0],
      bass: [220.0, 329.5, 440.0, 523.5, 659.5, 523.5, 440.0, 329.5, 220.0, 329.5, 440.0, 587.5, 659.5, 587.5, 440.0, 329.5],
      stepMs: 197,
      wave: "triangle",
    },
    sfx: {
      strike: "cartoon-modern_strike",
      spare: "cartoon-modern_spare",
      miss: "cartoon-modern_miss",
      foul: "cartoon-modern_foul",
    },
  },
};

export default cartoon_modern_theme;
