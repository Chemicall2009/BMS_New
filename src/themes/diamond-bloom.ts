/**
 * ═══ ТЕМА BoWSys v5.33+ · «Бриллианты» (Роскошь и Блеск ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const diamond_bloom_theme: ThemePlugin = {
  id: "diamond-bloom",
  name: "Бриллианты",
  category: "classic",
  genre: "Гламур / VIP",
  styleLabel: "ULTRA+",
  emoji: "💎",
  previewBg: "linear-gradient(135deg,#0d0510 0%,#db2777 52%,#fbbf24 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#0d0510] via-[#1a0b1e] to-[#1c0a08]",
    headerBg: "bg-[#150818]/95 text-pink-50 border-b-2 border-pink-500",
    accent: "bg-gradient-to-r from-pink-600 to-amber-400",
    accentText: "text-amber-300",
    accentGlow: "shadow-none",
    cardBg: "bg-[#170a1a]/90",
    cardBorder: "border-pink-500/50 border-2",
    textPrimary: "text-slate-50",
    textSecondary: "text-pink-300/85",
    tableHeaderBg: "bg-pink-600/20",
    tableRowHover: "hover:bg-amber-400/15",
    tableRowActive: "bg-pink-600/25 border-l-4 border-amber-400",
    timerBg: "bg-pink-600",
    timerBorder: "border-amber-300",
    timerText: "text-white",
    tickerBg: "bg-[#1f0a16]",
    tickerText: "text-amber-300",
    glowColor: "rgba(236,72,153,0.26)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--diamond-bloom",
    customCss: `.tv-theme-diamond-bloom{background:#0d0510}\n.tv-theme-diamond-bloom td[data-active-frame="true"]{background:rgba(236,72,153,.16);box-shadow:inset 0 0 0 1.5px #fbbf24}\n.tv-theme-diamond-bloom [data-pin-state="fallen"]{animation:dbPinSparkle .48s ease-out 1}\n.tv-theme-fx--diamond-bloom{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}\n[data-quality="1"] .tv-theme-fx--diamond-bloom{display:none!important}\n[data-quality="2"] .tv-theme-fx--diamond-bloom{border:3px solid rgba(236,72,153,.55)}\n[data-quality="3"] .tv-theme-fx--diamond-bloom{border:3px solid rgba(251,191,36,.65);background-image:radial-gradient(3px 3px at 18% 24%,#fbbf24 60%,transparent 72%),radial-gradient(3px 3px at 54% 68%,#f472b6 60%,transparent 72%),radial-gradient(2.5px 2.5px at 84% 32%,#fff 60%,transparent 72%);background-size:256px 256px;opacity:.45}\n[data-quality="4"] .tv-theme-fx--diamond-bloom,[data-quality="5"] .tv-theme-fx--diamond-bloom,[data-quality="6"] .tv-theme-fx--diamond-bloom{border:3px solid rgba(251,191,36,.85);background-image:radial-gradient(4px 4px at 14% 20%,#fff 30%,#fbbf24 68%,transparent 76%),radial-gradient(4px 4px at 46% 68%,#fff 30%,#f472b6 68%,transparent 76%),radial-gradient(3.5px 3.5px at 78% 28%,#fdf2f8 35%,#db2777 70%,transparent 78%),radial-gradient(3.5px 3.5px at 88% 78%,#fef3c7 35%,#f59e0b 70%,transparent 78%);background-size:256px 256px;opacity:.48}\n[data-quality="4"] .tv-theme-fx--diamond-bloom::before,[data-quality="5"] .tv-theme-fx--diamond-bloom::before,[data-quality="6"] .tv-theme-fx--diamond-bloom::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 16px at 12% 18%,#fff 28%,#fbbf24 66%,transparent 75%),radial-gradient(4px 4px at 30% 56%,#fdf2f8 30%,#f472b6 66%,transparent 75%),radial-gradient(3px 18px at 48% 28%,#fff 28%,#db2777 66%,transparent 75%),radial-gradient(4px 4px at 66% 74%,#fef3c7 30%,#f59e0b 66%,transparent 75%),radial-gradient(3px 16px at 82% 22%,#fff 28%,#fbbf24 66%,transparent 75%),radial-gradient(3.5px 3.5px at 92% 62%,#fff 30%,#f472b6 66%,transparent 75%);background-size:256px 256px;opacity:.65;animation:dbDiamondFall 3.4s linear infinite}\n[data-quality="5"] .tv-theme-fx--diamond-bloom,[data-quality="6"] .tv-theme-fx--diamond-bloom{border:4px solid #fbbf24}\n[data-quality="5"] .tv-theme-fx--diamond-bloom::after,[data-quality="6"] .tv-theme-fx--diamond-bloom::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(6px 6px at 16% 24%,#fff 25%,#fbbf24 62%,transparent 74%),radial-gradient(5px 5px at 34% 68%,#fdf2f8 30%,#f472b6 65%,transparent 76%),radial-gradient(6px 6px at 52% 18%,#fff 25%,#db2777 62%,transparent 74%),radial-gradient(5px 5px at 70% 62%,#fef3c7 30%,#f59e0b 65%,transparent 76%),radial-gradient(6px 6px at 86% 30%,#fff 25%,#f472b6 62%,transparent 74%),radial-gradient(5px 5px at 94% 78%,#fff 30%,#fbbf24 65%,transparent 76%);background-size:256px 256px;opacity:.55;animation:dbSilkShine 5.5s ease-in-out infinite alternate}\n[data-quality="4"].tv-theme-diamond-bloom::after,[data-quality="5"].tv-theme-diamond-bloom::after,[data-quality="6"].tv-theme-diamond-bloom::after{content:"💎 БРИЛЛИАНТОВОЕ СОЦВЕТИЕ · РОСКОШЬ! ✨";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#9d174d 0%,#db2777 50%,#b45309 100%);border:2px solid #fde047;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:dbBannerSlide 18s ease-in-out infinite}\n@keyframes dbDiamondFall{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}\n@keyframes dbSilkShine{0%{transform:translate3d(-22px,-18px,0)}100%{transform:translate3d(22px,18px,0)}}\n@keyframes dbBannerSlide{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%{transform:translate3d(0,0,0);opacity:1}91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}\n@keyframes dbPinSparkle{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-6px,0) rotate(14deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(10deg) scale(.75);opacity:.4}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#0d0510] via-[#1a0b1e] to-[#1c0a08]",
    textClass: "text-amber-300",
    ballClass: "bg-pink-500/20 border-2 border-amber-400/60",
    emoji: "💎",
    phase2: "БУТИК ОТКРЫВАЕТ ДВЕРИ!",
    cta: "Сияй ярче бриллиантов на дорожке!",
  },

  standby: {
    color: "#fbbf24",
    rgb: "251,191,36",
    second: "#ec4899",
    gradient: "from-pink-500 via-rose-400 to-amber-300",
  },

  welcome: {
    title: "БРИЛЛИАНТОВЫЙ ЗАЛ · ДОБРО ПОЖАЛОВАТЬ!",
    subtitle: "Сияние высшей пробы · Покажи роскошный удар на дорожке!",
    badge: "💎 DIAMOND BLOOM · VIP",
    borderColor: "#fbbf24",
    glowColor: "rgba(236,72,153,0.75)",
    emojis: ["💎", "👑", "✨", "💖"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#0d0510] via-[#1a0b1e] to-[#1c0a08]",
    trophy: "👑",
    title: "КОРОЛЕВА БРИЛЛИАНТОВ!",
    subtitle: "РОСКОШЬ И БЛЕСК ПОКОРЕНЫ!",
    winnerBadge: "💎 DIAMOND DIVA",
    titleClass: "text-amber-300",
  },

  banners: {
    border: "#fbbf24",
    glow: "rgba(236,72,153,0.75)",
    anim: "spark",
    badge: "💎 Бриллианты ULTRA+",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#150818] via-[#9d174d] to-[#b45309]",
      border: "border-[#fde047]",
      text: "text-white",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["💎", "👑", "✨", "💖", "🔥"],
      DOUBLE: ["💎", "✨", "💖"],
      TRIPLE: ["👑", "💎", "💖", "🌟"],
      TURKEY: ["👑", "💎", "💖", "🌟", "🏆"],
      QUAD: ["💎", "👑", "💖", "✨"],
      FIVE_PLUS: ["🌟", "👑", "💎", "🏆"],
      PERFECT: ["👑", "💎", "🌟", "🏆", "💖"],
      SPARE: ["💎", "✨", "🌸", "💖"],
      SPLIT: ["🌸", "💎", "✨"],
      FOUL: ["⚠️", "🚫", "🌸"],
      GUTTER: ["💨", "🌸", "💎"],
      MISS: ["🌸", "💨", "💎"],
      PLAYER_JOINED: ["💎", "👑", "💖", "✨"],
      PLAYER_LEFT: ["👋", "💎", "💖"],
      PLAYER_ELIMINATED: ["🌸", "💎", "👑"],
      PLAYER_LIFE_LOST: ["💔", "🌸", "⚠️"],
      _any: ["💎", "✨", "💖"],
    },
    phrases: {
      good: [
        "БРИЛЛИАНТОВЫЙ БЛЕСК, {NAME}!",
        "РОСКОШНЫЙ УДАР КОРОЛЕВЫ, {NAME}!",
        "СИЯНИЕ ВЫСШЕЙ ПРОБЫ, {NAME}!",
      ],
      bad: [
        "ПОЛИРУЙ БРИЛЛИАНТ, {NAME}!",
        "ТВОЙ БЛЕСК НЕ МОЖЕТ ПОБЛЕДНЕТЬ, {NAME}!",
      ],
      welcome: [
        "БРИЛЛИАНТОВЫЙ ЗАЛ ПРИВЕТСТВУЕТ {NAME}!",
        "СИЯЮЩАЯ ЗВЕЗДА ВЫХОДИТ НА ДОРОЖКУ — {NAME}!",
      ],
      farewell: [
        "БЛИСТАТЕЛЬНОЕ ВЫСТУПЛЕНИЕ, {NAME} · ДО НОВОЙ ВСТРЕЧИ!",
        "СПАСИБО ЗА РОСКОШНУЮ ИГРУ, {NAME}!",
      ],
      eliminated: [
        "БРИЛЛИАНТОВЫЙ ТУРНИР ДЛЯ {NAME} ЗАВЕРШЁН · БРАВО!",
        "{NAME} ПОКИДАЕТ ПОДИУМ ПОД АПЛОДИСМЕНТЫ!",
      ],
    },
  },

  mascots: [
    { name: "Бриллиант", role: "Королева Блеска", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230d0510%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23db2777%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpolygon%20points%3D%2253%2C46%2055%2C52%2061%2C52%2056%2C56%2058%2C62%2053%2C58%2048%2C62%2050%2C56%2045%2C52%2051%2C52%22%20fill%3D%22%23e879f9%22%2F%3E%3Cpolygon%20points%3D%2275%2C46%2077%2C52%2083%2C52%2078%2C56%2080%2C62%2075%2C58%2070%2C62%2072%2C56%2067%2C52%2073%2C52%22%20fill%3D%22%23e879f9%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "💎", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23db2777%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%230d0510%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%23fbbf24%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230d0510%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23fbbf24%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23fbbf24%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%230d0510%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%23fbbf24%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],

  ballIndicator: {
    style: "diamond-sparkle",
    custom: {
      frameBg: "bg-[#150818]/95",
      frameBorder: "border-pink-500",
      closedCls: "bg-gradient-to-br from-pink-600 to-amber-400 border-amber-200 text-white scale-105",
      missCls: "bg-stone-950 border-pink-950 text-pink-400",
      aimCls: "bg-[#4a044e] border-amber-300 text-amber-200 animate-pulse",
      readyCls: "bg-[#0d0510] border-pink-500/40 text-pink-200/55",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-pink-500 to-amber-400 border-white text-slate-950 scale-105",
      closedIcon: "💎",
      missIcon: "🌸",
      aimIcon: "✨",
      bonusIcon: "👑",
      label: "💎 LUXE",
      labelColor: "text-amber-300",
      shape: "rounded-full",
    },
  },

  pinDeck: {
    standFill: "#fdf2f8",
    standStroke: "#ec4899",
    stripeColor: "#fbbf24",
    numberColor: "#150818",
    fallenFill: "#1f0a16",
    fallenStroke: "#db2777",
    fallenNumberColor: "#fde047",
    deckBorder: "rgba(251,191,36,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(236,72,153,0.3), rgba(251,191,36,0.38))",
    strikeText: "💎 БРИЛЛИАНТОВЫЙ СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "sine",
    subWave: "triangle",
    fx: "crystal_chime",
    reverbMix: 0.20,
    rhythmStyle: "warm",
    tempoBpm: 108,
    scale: Array.of(261.63, 329.63, 392.0, 493.88, 523.25, 659.25, 783.99, 1046.5),
    strikeJingle: {
      notes: [261.63, 392.0, 523.25, 659.25, 1046.5, 659.25, 523.25, 392.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sine",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [261.63, 493.88, 659.25, 1046.5, 659.25, 493.88, 261.63, 392.0, 523.25, 783.99, 1046.5, 783.99, 523.25, 392.0, 261.63, 493.88, 659.25, 1046.5, 329.63, 1046.5, 659.25, 493.88, 261.63, 392.0, 523.25, 659.25, 1046.5, 329.63, 1046.5, 659.25, 523.25, 392.0],
      durs: [0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.42],
      wave: "sine",
    },
    missJingle: {
      notes: [493.88, 392.0, 329.63, 261.63],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "triangle",
    },
    bgLoop: {
      notes: [261.63, 493.88, 659.25, 1046.5, 659.25, 493.88, 261.63, 392.0, 523.25, 783.99, 1046.5, 783.99, 523.25, 392.0, 261.63, 493.88],
      bass: [130.81, 246.94, 329.62, 523.25, 329.62, 246.94, 130.81, 196.0, 261.62, 392.0, 523.25, 392.0, 261.62, 196.0, 130.81, 246.94],
      stepMs: 222,
      wave: "sine",
    },
    sfx: {
      strike: "diamond-bloom_strike",
      spare: "diamond-bloom_spare",
      miss: "diamond-bloom_miss",
      foul: "diamond-bloom_foul",
    },
  },
};

export default diamond_bloom_theme;
