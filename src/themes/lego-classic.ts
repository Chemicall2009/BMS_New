/**
 * ═══ ТЕМА BoWSys v5.33+ · «LEGO» (Master Builder ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const lego_classic_theme: ThemePlugin = {
  id: "lego-classic",
  name: "LEGO",
  category: "kids",
  genre: "Конструктор",
  styleLabel: "ULTRA+",
  emoji: "🧱",
  previewBg: "linear-gradient(135deg,#E3000B 0%,#FFD500 50%,#0057A8 100%)",

  board: {
    bg: "bg-[#FFF8E7]",
    headerBg: "bg-[#E3000B] text-white border-b-4 border-[#1A1A1A]",
    accent: "bg-[#FFD500]",
    accentText: "text-[#0057A8]",
    accentGlow: "shadow-none",
    cardBg: "bg-white",
    cardBorder: "border-[#1A1A1A] border-[3px]",
    textPrimary: "text-[#1A1A1A]",
    textSecondary: "text-[#4A4A4A]",
    tableHeaderBg: "bg-[#0057A8] text-white",
    tableRowHover: "hover:bg-[#FFD500]/20",
    tableRowActive: "bg-[#FFD500]/45 border-l-4 border-[#E3000B]",
    timerBg: "bg-[#0057A8]",
    timerBorder: "border-[#1A1A1A]",
    timerText: "text-white",
    tickerBg: "bg-[#1A1A1A]",
    tickerText: "text-[#FFD500]",
    glowColor: "rgba(255,213,0,0.22)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--lego-classic",
    customCss: `.tv-theme-lego-classic{background:#FFF8E7}\n.tv-theme-lego-classic td[data-active-frame="true"]{background:rgba(255,213,0,.28);box-shadow:inset 0 0 0 2px #E3000B}\n.tv-theme-lego-classic [data-pin-state="fallen"]{animation:legoPinSnap .42s steps(2,end) 1}\n.tv-theme-fx--lego-classic{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}\n[data-quality="1"] .tv-theme-fx--lego-classic{display:none!important}\n[data-quality="2"] .tv-theme-fx--lego-classic{border:4px solid rgba(227,0,11,.5)}\n[data-quality="3"] .tv-theme-fx--lego-classic{border:4px solid rgba(255,213,0,.7);background-image:radial-gradient(circle 5px at 18% 24%,transparent 48%,#FFD500 56%,transparent 70%),radial-gradient(circle 5px at 52% 66%,transparent 48%,#E3000B 56%,transparent 70%),radial-gradient(circle 5px at 84% 32%,transparent 48%,#0057A8 56%,transparent 70%),radial-gradient(9px 9px at 34% 48%,rgba(26,26,26,.10) 88%,transparent),radial-gradient(9px 9px at 68% 82%,rgba(26,26,26,.10) 88%,transparent);background-size:256px 256px;opacity:.5}\n[data-quality="4"] .tv-theme-fx--lego-classic,[data-quality="5"] .tv-theme-fx--lego-classic,[data-quality="6"] .tv-theme-fx--lego-classic{border:4px solid rgba(227,0,11,.85);background-image:radial-gradient(circle 6px at 14% 20%,transparent 46%,#fff 54%,#FFD500 66%,transparent 76%),radial-gradient(circle 6px at 46% 66%,transparent 46%,#fff 54%,#E3000B 66%,transparent 76%),radial-gradient(circle 5px at 78% 28%,transparent 46%,#dbeafe 54%,#0057A8 66%,transparent 76%),radial-gradient(circle 5px at 88% 78%,transparent 46%,#fef9c3 54%,#f59e0b 66%,transparent 76%),radial-gradient(10px 10px at 30% 44%,rgba(26,26,26,.12) 88%,transparent),radial-gradient(10px 10px at 64% 86%,rgba(26,26,26,.12) 88%,transparent);background-size:256px 256px;opacity:.52}\n[data-quality="4"] .tv-theme-fx--lego-classic::before,[data-quality="5"] .tv-theme-fx--lego-classic::before,[data-quality="6"] .tv-theme-fx--lego-classic::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(11px 9px at 10% 18%,#FFD500 82%,#1A1A1A 88%,transparent),radial-gradient(9px 8px at 28% 58%,#E3000B 82%,#1A1A1A 88%,transparent),radial-gradient(12px 10px at 46% 28%,#0057A8 82%,#1A1A1A 88%,transparent),radial-gradient(9px 8px at 64% 74%,#FFD500 82%,#1A1A1A 88%,transparent),radial-gradient(11px 9px at 80% 22%,#E3000B 82%,#1A1A1A 88%,transparent),radial-gradient(8px 7px at 92% 62%,#0057A8 82%,#1A1A1A 88%,transparent);background-size:256px 256px;opacity:.6;animation:legoBrickFall 4.6s linear infinite}\n[data-quality="5"] .tv-theme-fx--lego-classic,[data-quality="6"] .tv-theme-fx--lego-classic{border:5px solid #FFD500}\n[data-quality="5"] .tv-theme-fx--lego-classic::after,[data-quality="6"] .tv-theme-fx--lego-classic::after{content:"";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(26px 7px at 16% 26%,#FFD500 80%,#1A1A1A 88%,transparent),radial-gradient(22px 6px at 34% 68%,#E3000B 80%,#1A1A1A 88%,transparent),radial-gradient(30px 8px at 52% 20%,#0057A8 80%,#1A1A1A 88%,transparent),radial-gradient(22px 6px at 70% 62%,#FFD500 80%,#1A1A1A 88%,transparent),radial-gradient(26px 7px at 86% 32%,#E3000B 80%,#1A1A1A 88%,transparent),radial-gradient(18px 5px at 94% 78%,#0057A8 80%,#1A1A1A 88%,transparent);background-size:256px 256px;opacity:.5;animation:legoPlateSlide 6.2s linear infinite}\n[data-quality="4"].tv-theme-lego-classic::after,[data-quality="5"].tv-theme-lego-classic::after,[data-quality="6"].tv-theme-lego-classic::after{content:"🧱 MASTER BUILDER · ВСЁ СОБРАНО! 👷";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:8px;background:linear-gradient(90deg,#E3000B,#FFD500,#0057A8);border:3px solid #1A1A1A;color:#1A1A1A;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:legoBanner 18s ease-in-out infinite}\n@keyframes legoBrickFall{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}\n@keyframes legoPlateSlide{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}\n@keyframes legoBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}\n@keyframes legoPinSnap{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(0,-6px,0) rotate(-14deg) scale(.85);opacity:.8}100%{transform:translate3d(0,0,0) rotate(-12deg) scale(.75);opacity:.4}}`,
  },

  idle: {
    bgClass: "bg-[#FFF8E7]",
    textClass: "text-[#0057A8] font-black",
    ballClass: "bg-[#FFD500]/30 border-[3px] border-[#1A1A1A]",
    emoji: "🧱",
    phase2: "СТРОИМ РЕКОРД ПО ИНСТРУКЦИИ!",
    cta: "Собери свой идеальный страйк!",
  },

  standby: {
    color: "#FFD500",
    rgb: "255,213,0",
    second: "#0057A8",
    gradient: "from-yellow-300 via-red-500 to-blue-600",
  },

  welcome: {
    title: "ВСЁ СОБРАНО ПО ИНСТРУКЦИИ · СТАРТ!",
    subtitle: "Кубики готовы · Собери свою башню из страйков!",
    badge: "🧱 LEGO · MASTER BUILDER",
    borderColor: "#E3000B",
    glowColor: "rgba(255,213,0,0.75)",
    emojis: ["🧱", "👷", "🏆", "⭐"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#0057A8] via-[#1e3a8a] to-[#E3000B]",
    trophy: "🧱",
    title: "ПОСТРОЙКА ЗАВЕРШЕНА!",
    subtitle: "МАСТЕР-СТРОИТЕЛЬ СОБРАЛ МАКСИМУМ!",
    winnerBadge: "👷 MASTER BUILDER",
    titleClass: "text-[#FFD500] font-black",
  },

  banners: {
    border: "#E3000B",
    glow: "rgba(255,213,0,0.8)",
    anim: "spark",
    badge: "🧱 LEGO ULTRA+",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#E3000B] via-[#b91c1c] to-[#0057A8]",
      border: "border-[#FFD500]",
      text: "text-white",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🧱", "👷", "🏆", "⭐", "💥"],
      DOUBLE: ["🧱", "🧱", "⭐"],
      TRIPLE: ["👷", "🧱", "🏆", "🔥"],
      TURKEY: ["👷", "🧱", "🏆", "👑", "⭐"],
      QUAD: ["🏆", "👑", "🧱", "👷"],
      FIVE_PLUS: ["🌟", "👑", "🧱", "🏆"],
      PERFECT: ["👑", "🧱", "💎", "🏆", "👷"],
      SPARE: ["🧱", "🔧", "✨", "👷"],
      SPLIT: ["🔩", "🧱", "🔧"],
      FOUL: ["⚠️", "🚫", "🧱"],
      GUTTER: ["💨", "🧱", "🔩"],
      MISS: ["🔩", "💨", "🧱"],
      PLAYER_JOINED: ["🧱", "👷", "⭐", "✨"],
      PLAYER_LEFT: ["👋", "🧱", "👷"],
      PLAYER_ELIMINATED: ["💥", "🧱", "🔩"],
      PLAYER_LIFE_LOST: ["💔", "🧱", "⚠️"],
      _any: ["🧱", "👷", "⭐"],
    },
    phrases: {
      good: [
        "СОБРАНО ПО ИНСТРУКЦИИ! БРАВО, {NAME}!",
        "ИДЕАЛЬНАЯ КОНСТРУКЦИЯ, {NAME}!",
        "ГЛАВНЫЙ СТРОИТЕЛЬ {NAME} В ДЕЛЕ!",
      ],
      bad: [
        "ПЕРЕСТРОИМ, {NAME}!",
        "НЕ ХВАТАЕТ ДЕТАЛИ — ПОПРОБУЙ СНОВА, {NAME}!",
      ],
      welcome: [
        "НОВЫЙ СТРОИТЕЛЬ В КОМАНДЕ — {NAME}!",
        "ДОБРО ПОЖАЛОВАТЬ В ГОРОД LEGO, {NAME}!",
      ],
      farewell: [
        "ОТЛИЧНАЯ СБОРКА, {NAME} · ДО НОВОЙ ИГРЫ!",
        "СПАСИБО ЗА ИГРУ, ГЛАВНЫЙ СТРОИТЕЛЬ {NAME}!",
      ],
      eliminated: [
        "КОНСТРУКЦИЯ {NAME} РАЗОБРАНА — ВЫБЫВАЕТ!",
        "СБОРКА ДЛЯ {NAME} ЗАВЕРШЕНА!",
      ],
    },
  },

  mascots: [
    { name: "Лего-Герой", role: "Мастер Конструктора", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23E3000B%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23FFD500%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%230057A8%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%230057A8%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%230057A8%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2252%22%20rx%3D%226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M48%2068%20Q64%2081%2080%2068%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🧱", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23FFD500%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23E3000B%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%230057A8%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%230057A8%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%230057A8%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2252%22%20rx%3D%226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%230057A8%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%230057A8%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%230057A8%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23E3000B%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%230057A8%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%230057A8%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%230057A8%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2252%22%20rx%3D%226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%230057A8%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%230057A8%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23E3000B%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%230057A8%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%230057A8%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%230057A8%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2252%22%20rx%3D%226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%230057A8%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%230057A8%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%230057A8%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],

  ballIndicator: {
    style: "lego-bricks",
    custom: {
      frameBg: "bg-[#E3000B]",
      frameBorder: "border-[#1A1A1A]",
      closedCls: "bg-[#FFD500] border-[#1A1A1A] text-[#1A1A1A] scale-105",
      missCls: "bg-[#4A4A4A] border-[#1A1A1A] text-[#FFF8E7]",
      aimCls: "bg-[#0057A8] border-[#FFD500] text-white animate-pulse",
      readyCls: "bg-[#FFF8E7] border-[#1A1A1A]/40 text-[#4A4A4A]/60",
      bonusCls: "bg-gradient-to-br from-[#FFD500] to-[#0057A8] border-white text-white scale-105",
      closedIcon: "🧱",
      missIcon: "🔩",
      aimIcon: "👷",
      bonusIcon: "🏆",
      label: "🧱 BUILD",
      labelColor: "text-[#FFD500]",
      shape: "rounded-md",
    },
  },

  pinDeck: {
    standFill: "#FFFFFF",
    standStroke: "#1A1A1A",
    stripeColor: "#E3000B",
    numberColor: "#0057A8",
    fallenFill: "#FFD500",
    fallenStroke: "#1A1A1A",
    fallenNumberColor: "#1A1A1A",
    deckBorder: "rgba(26,26,26,0.7)",
    deckGlow: "linear-gradient(to bottom, rgba(227,0,11,0.3), rgba(255,213,0,0.4))",
    strikeText: "🧱 ГЛАВНЫЙ СТРОИТЕЛЬ!",
    fallEffect: "shatter",
  },

  audio: {
    leadWave: "square",
    subWave: "triangle",
    fx: "mario_coin",
    reverbMix: 0.20,
    rhythmStyle: "arcade",
    tempoBpm: 132,
    scale: Array.of(523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51),
    strikeJingle: {
      notes: [523.25, 659.25, 880.0, 1046.5, 1318.51, 1046.5, 880.0, 659.25],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "square",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [523.25, 783.99, 1046.5, 1318.51, 1046.5, 783.99, 523.25, 659.25, 880.0, 1174.66, 1318.51, 1174.66, 880.0, 659.25, 523.25, 783.99, 1046.5, 1318.51, 587.33, 1318.51, 1046.5, 783.99, 523.25, 659.25, 880.0, 1046.5, 1318.51, 587.33, 1318.51, 1046.5, 880.0, 659.25],
      durs: [0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.182, 0.42],
      wave: "square",
    },
    missJingle: {
      notes: [783.99, 659.25, 587.33, 523.25],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "triangle",
    },
    bgLoop: {
      notes: [523.25, 783.99, 1046.5, 1318.51, 1046.5, 783.99, 523.25, 659.25, 880.0, 1174.66, 1318.51, 1174.66, 880.0, 659.25, 523.25, 783.99],
      bass: [261.62, 392.0, 523.25, 659.25, 523.25, 392.0, 261.62, 329.62, 440.0, 587.33, 659.25, 587.33, 440.0, 329.62, 261.62, 392.0],
      stepMs: 182,
      wave: "square",
    },
    sfx: {
      strike: "lego-classic_strike",
      spare: "lego-classic_spare",
      miss: "lego-classic_miss",
      foul: "lego-classic_foul",
    },
  },
};

export default lego_classic_theme;
