/**
 * ═══ ТЕМА BoWSys v5.33+ · «Мультики» (Детский Мульт ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const kids_cartoon_theme: ThemePlugin = {
  id: "kids-cartoon",
  name: "Мультики",
  category: "kids",
  genre: "Детский мульт",
  styleLabel: "ULTRA+",
  emoji: "🐻",
  previewBg: "linear-gradient(180deg,#7DD3FC 0%,#FBBF24 55%,#FEF3C7 100%)",

  board: {
    bg: "bg-gradient-to-b from-[#7DD3FC] via-[#BAE6FD] to-[#FEF3C7]",
    headerBg: "bg-white/95 text-[#451A03] border-b-2 border-orange-400",
    accent: "bg-gradient-to-r from-[#F59E0B] to-[#FBBF24]",
    accentText: "text-[#EA580C]",
    accentGlow: "shadow-none",
    cardBg: "bg-white/95",
    cardBorder: "border-[#FB923C]/55 border-2",
    textPrimary: "text-[#451A03]",
    textSecondary: "text-[#78350F]",
    tableHeaderBg: "bg-[#FBBF24]/35",
    tableRowHover: "hover:bg-[#FBBF24]/15",
    tableRowActive: "bg-[#FBBF24]/45 border-l-4 border-[#EC4899]",
    timerBg: "bg-[#EC4899]",
    timerBorder: "border-[#FBCFE8]",
    timerText: "text-white",
    tickerBg: "bg-[#7C2D12]",
    tickerText: "text-[#FEF3C7]",
    glowColor: "rgba(251,191,36,0.25)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--kids-cartoon",
    customCss: `.tv-theme-kids-cartoon{background:#7DD3FC}\n.tv-theme-kids-cartoon td[data-active-frame="true"]{background:rgba(236,72,153,.14);box-shadow:inset 0 0 0 1.5px #EC4899}\n.tv-theme-kids-cartoon [data-pin-state="fallen"]{animation:kcPinHop .48s ease-out 1}\n.tv-theme-fx--kids-cartoon{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}\n[data-quality="1"] .tv-theme-fx--kids-cartoon{display:none!important}\n[data-quality="2"] .tv-theme-fx--kids-cartoon{border:3px solid rgba(245,158,11,.5)}\n[data-quality="3"] .tv-theme-fx--kids-cartoon{border:3px solid rgba(236,72,153,.65);background-image:radial-gradient(ellipse 22px 10px at 18% 24%,rgba(255,255,255,.75) 62%,transparent 76%),radial-gradient(ellipse 18px 8px at 54% 66%,rgba(255,255,255,.65) 62%,transparent 76%),radial-gradient(4px 4px at 84% 32%,#FBBF24 66%,transparent 78%);background-size:256px 256px;opacity:.45}\n[data-quality="4"] .tv-theme-fx--kids-cartoon,[data-quality="5"] .tv-theme-fx--kids-cartoon,[data-quality="6"] .tv-theme-fx--kids-cartoon{border:3px solid rgba(236,72,153,.65);background-image:radial-gradient(ellipse 26px 12px at 14% 20%,rgba(255,255,255,.85) 60%,transparent 76%),radial-gradient(ellipse 20px 9px at 46% 66%,rgba(255,255,255,.75) 60%,transparent 76%),radial-gradient(5px 5px at 78% 28%,#FBBF24 62%,transparent 78%),radial-gradient(4px 4px at 88% 78%,#EC4899 62%,transparent 78%);background-size:256px 256px;opacity:.5}\n[data-quality="4"] .tv-theme-fx--kids-cartoon::before,[data-quality="5"] .tv-theme-fx--kids-cartoon::before,[data-quality="6"] .tv-theme-fx--kids-cartoon::before{content:"";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(ellipse 30px 13px at 10% 18%,rgba(255,255,255,.9) 58%,transparent 76%),radial-gradient(ellipse 24px 11px at 30% 56%,rgba(255,255,255,.8) 58%,transparent 76%),radial-gradient(ellipse 34px 15px at 50% 26%,rgba(255,255,255,.85) 58%,transparent 76%),radial-gradient(ellipse 22px 10px at 70% 72%,rgba(255,255,255,.75) 58%,transparent 76%),radial-gradient(ellipse 28px 12px at 88% 22%,rgba(255,255,255,.8) 58%,transparent 76%);background-size:256px 256px;opacity:.62;animation:kcA 4.6s linear infinite}\n[data-quality="5"] .tv-theme-fx--kids-cartoon,[data-quality="6"] .tv-theme-fx--kids-cartoon{border:4px solid rgba(236,72,153,.65)}\n[data-quality="5"] .tv-theme-fx--kids-cartoon::after,[data-quality="6"] .tv-theme-fx--kids-cartoon::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(5px 4px at 16% 26%,#FBBF24 66%,transparent 78%),radial-gradient(4px 5px at 34% 68%,#EC4899 66%,transparent 78%),radial-gradient(5px 4px at 52% 20%,#7DD3FC 66%,transparent 78%),radial-gradient(4px 5px at 70% 62%,#4ADE80 66%,transparent 78%),radial-gradient(5px 4px at 86% 32%,#F97316 66%,transparent 78%),radial-gradient(4px 4px at 94% 78%,#A855F7 66%,transparent 78%);background-size:256px 256px;opacity:.52;animation:kcB 6.4s linear infinite}\n[data-quality="4"].tv-theme-kids-cartoon::after,[data-quality="5"].tv-theme-kids-cartoon::after,[data-quality="6"].tv-theme-kids-cartoon::after{content:"🐻 МУЛЬТ-СТРАЙК! ВСЕ КЕГЛИ УПАЛИ! 🎈";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#F59E0B,#FBBF24,#EC4899);border:3px solid #fff;color:#451A03;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:kcC 18s ease-in-out infinite}\n@keyframes kcA{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}\n@keyframes kcB{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}\n@keyframes kcC{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}\n@keyframes kcPinHop{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-7px,0) rotate(-16deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(-12deg) scale(.75);opacity:.4}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-b from-[#7DD3FC] via-[#BAE6FD] to-[#FEF3C7]",
    textClass: "text-[#EA580C]",
    ballClass: "bg-white/60 border-2 border-[#F59E0B]",
    emoji: "🐻",
    phase2: "МИШКА ЖДЁТ ТВОЙ БРОСОК!",
    cta: "Мультяшный страйк — и все кегли упадут!",
  },

  standby: {
    color: "#F59E0B",
    rgb: "245,158,11",
    second: "#7DD3FC",
    gradient: "from-sky-300 via-amber-300 to-orange-400",
  },

  welcome: {
    title: "ПРИВЕТ, ДРУЗЬЯ · НАЧИНАЕМ МУЛЬТ-ИГРУ!",
    subtitle: "Мишка и друзья болеют за тебя · Сбивай все кегли!",
    badge: "🐻 МУЛЬТИКИ · ДРУЖБА",
    borderColor: "#EC4899",
    glowColor: "rgba(251,191,36,0.75)",
    emojis: ["🐻", "🦁", "🎈", "⭐"],
  },

  postGame: {
    bg: "bg-gradient-to-b from-[#7DD3FC] via-[#BAE6FD] to-[#FEF3C7]",
    trophy: "🐻",
    title: "МУЛЬТ-ТУРНИР ЗАВЕРШЁН!",
    subtitle: "ДРУЖБА И МЕТКОСТЬ ПОБЕДИЛИ!",
    winnerBadge: "🌟 ГЛАВНЫЙ ГЕРОЙ",
    titleClass: "text-[#EA580C]",
  },

  banners: {
    border: "#F59E0B",
    glow: "rgba(251,191,36,0.8)",
    badge: "🐻 Мультики ULTRA+",
    anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#EA580C] via-[#F59E0B] to-[#EC4899]",
      border: "border-white",
      text: "text-white",
      font: "font-sans font-black tracking-wide",
    },
    emojis: {
      STRIKE: ["🐻", "🦁", "⭐", "🎈", "🎉"],
      DOUBLE: ["🐻", "⭐", "🎈"],
      TRIPLE: ["🦁", "🐻", "⭐", "🎉"],
      TURKEY: ["👑", "🐻", "⭐", "🏆", "🎈"],
      QUAD: ["⭐", "👑", "🐻", "🦁"],
      FIVE_PLUS: ["🌟", "👑", "🐻", "🏆"],
      PERFECT: ["👑", "💎", "🌟", "🏆", "🐻"],
      SPARE: ["🎈", "🐰", "✨", "🐻"],
      SPLIT: ["🐰", "🎈", "✨"],
      FOUL: ["🙈", "🎈", "⚠️"],
      GUTTER: ["☁️", "🎈", "🐻"],
      MISS: ["🎈", "💨", "🐰"],
      PLAYER_JOINED: ["🐻", "🦁", "🎈", "✨"],
      PLAYER_LEFT: ["👋", "🐻", "🎈"],
      PLAYER_ELIMINATED: ["🎈", "🐻", "⭐"],
      PLAYER_LIFE_LOST: ["💖", "🐻", "✨"],
      _any: ["🐻", "🎈", "⭐"],
    },
    phrases: {
      good: [
        "МОЛОДЕЦ, {NAME}! ВСЕ КЕГЛИ УПАЛИ!",
        "ВОТ ЭТО СИЛА, {NAME}!",
        "МУЛЬТЯШНЫЙ СТРАЙК ОТ {NAME}!",
      ],
      bad: [
        "МИШКА ВЕРИТ В ТЕБЯ, {NAME}!",
        "ПОПРОБУЙ ЕЩЁ РАЗОК, {NAME}!",
      ],
      welcome: [
        "УРА! В НАШУ КОМПАНИЮ ПРИХОДИТ {NAME}!",
        "ПРИВЕТСТВУЕМ НОВОГО ДРУГА — {NAME}!",
      ],
      farewell: [
        "СПАСИБО ЗА ВЕСЁЛУЮ ИГРУ, {NAME}!",
        "ДО НОВОЙ ВСТРЕЧИ В МУЛЬТ-КЛУБЕ, {NAME}!",
      ],
      eliminated: [
        "СПАСИБО ЗА ОТЛИЧНУЮ ИГРУ, {NAME}!",
        "{NAME} ЗАВЕРШАЕТ УЧАСТИЕ В МУЛЬТ-ТУРНИРЕ!",
      ],
    },
  },

  mascots: [
    { name: "Весельчак", role: "Друг Команды", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%237DD3FC%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23FBBF24%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23FEF3C7%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23FEF3C7%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23FEF3C7%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M48%2068%20Q64%2081%2080%2068%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🎈", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23FBBF24%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%237DD3FC%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23FEF3C7%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23FEF3C7%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23FEF3C7%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23FEF3C7%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23FEF3C7%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%23FEF3C7%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%237DD3FC%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23FEF3C7%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23FEF3C7%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23FEF3C7%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23FEF3C7%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23FEF3C7%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%237DD3FC%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23FEF3C7%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23FEF3C7%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23FEF3C7%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23FEF3C7%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23FEF3C7%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%23FEF3C7%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],

  ballIndicator: {
    style: "teddy-ears",
    custom: {
      frameBg: "bg-white/95",
      frameBorder: "border-[#F59E0B]",
      closedCls: "bg-gradient-to-br from-[#FBBF24] to-[#EC4899] border-white text-white scale-105",
      missCls: "bg-[#FEF3C7] border-[#FB923C] text-[#78350F]",
      aimCls: "bg-[#7DD3FC] border-[#EA580C] text-[#451A03] animate-pulse",
      readyCls: "bg-white/80 border-[#FB923C]/45 text-[#78350F]/60",
      bonusCls: "bg-gradient-to-br from-[#FBBF24] via-[#38BDF8] to-[#EC4899] border-white text-white scale-105",
      closedIcon: "⭐",
      missIcon: "🐰",
      aimIcon: "🎈",
      bonusIcon: "👑",
      label: "🐻 МУЛЬТ",
      labelColor: "text-[#EA580C]",
      shape: "rounded-full",
    },
  },

  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#F59E0B",
    stripeColor: "#EC4899",
    numberColor: "#451A03",
    fallenFill: "#FEF3C7",
    fallenStroke: "#FB923C",
    fallenNumberColor: "#EA580C",
    deckBorder: "rgba(236,72,153,0.6)",
    deckGlow: "linear-gradient(to bottom, rgba(251,191,36,0.35), rgba(236,72,153,0.32))",
    strikeText: "🐻 МУЛЬТ-СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "cartoon_boing",
    reverbMix: 0.20,
    rhythmStyle: "playful",
    tempoBpm: 126,
    scale: Array.of(523.25, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98),
    strikeJingle: {
      notes: [523.25, 783.99, 1046.5, 1174.66, 1567.98, 1174.66, 1046.5, 783.99],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "triangle",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [523.25, 880.0, 1174.66, 1567.98, 1174.66, 880.0, 523.25, 783.99, 1046.5, 1318.51, 1567.98, 1318.51, 1046.5, 783.99, 523.25, 880.0, 1174.66, 1567.98, 659.25, 1567.98, 1174.66, 880.0, 523.25, 783.99, 1046.5, 1174.66, 1567.98, 659.25, 1567.98, 1174.66, 1046.5, 783.99],
      durs: [0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.42],
      wave: "triangle",
    },
    missJingle: {
      notes: [880.0, 783.99, 659.25, 523.25],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [523.25, 880.0, 1174.66, 1567.98, 1174.66, 880.0, 523.25, 783.99, 1046.5, 1318.51, 1567.98, 1318.51, 1046.5, 783.99, 523.25, 880.0],
      bass: [261.62, 440.0, 587.33, 783.99, 587.33, 440.0, 261.62, 392.0, 523.25, 659.25, 783.99, 659.25, 523.25, 392.0, 261.62, 440.0],
      stepMs: 190,
      wave: "triangle",
    },
    sfx: {
      strike: "kids-cartoon_strike",
      spare: "kids-cartoon_spare",
      miss: "kids-cartoon_miss",
      foul: "kids-cartoon_foul",
    },
  },
};

export default kids_cartoon_theme;
