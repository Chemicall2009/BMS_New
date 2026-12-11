/**
 * ═══ ТЕМА BoWSys v5.33+ · «Колобок» (Русская Сказка ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const kolobok_theme: ThemePlugin = {
  id: "kolobok",
  name: "Колобок",
  category: "kids",
  genre: "Русская сказка",
  styleLabel: "ULTRA+",
  emoji: "🥯",
  previewBg: "linear-gradient(135deg,#fef9c3 0%,#f59e0b 50%,#15803d 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#fef9c3] via-[#fde047] to-[#f59e0b]",
    headerBg: "bg-[#b45309]/95 text-[#fef3c7] border-b-4 border-[#15803d]",
    accent: "bg-gradient-to-r from-[#d97706] to-[#fde047]",
    accentText: "text-[#92400e]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#fffbeb]/95",
    cardBorder: "border-[#f59e0b] border-2",
    textPrimary: "text-[#451a03]",
    textSecondary: "text-[#78350f]",
    tableHeaderBg: "bg-[#fef08a]",
    tableRowHover: "hover:bg-[#fef9c3]",
    tableRowActive: "bg-[#fde047]/70 border-l-4 border-[#15803d]",
    timerBg: "bg-[#15803d]",
    timerBorder: "border-[#fef08a]",
    timerText: "text-white",
    tickerBg: "bg-[#78350f]",
    tickerText: "text-[#fef3c7]",
    glowColor: "rgba(217,119,6,0.22)",
    fontFamily: "font-serif font-bold",
    fxClass: "tv-theme-fx--kolobok",
    customCss: `.tv-theme-kolobok{background:#d97706}
.tv-theme-kolobok td[data-active-frame="true"]{background:rgba(21,128,61,.16);box-shadow:inset 0 0 0 1.5px #15803d}
.tv-theme-kolobok [data-pin-state="fallen"]{animation:kbPinRoll .48s ease-out 1}
.tv-theme-fx--kolobok{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--kolobok{display:none!important}
[data-quality="2"] .tv-theme-fx--kolobok{border:3px solid #d977068c}
[data-quality="3"] .tv-theme-fx--kolobok{border:3px solid #15803da6;background-image:radial-gradient(circle 7px at 18% 24%,#fde047 70%,#b45309 84%,transparent),radial-gradient(circle 6px at 52% 66%,#fbbf24 70%,#92400e 84%,transparent),radial-gradient(circle 6px at 84% 32%,#fef08a 70%,#d97706 84%,transparent);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--kolobok,[data-quality="5"] .tv-theme-fx--kolobok,[data-quality="6"] .tv-theme-fx--kolobok{border:3px solid #15803dd9;background-image:radial-gradient(circle 8px at 14% 20%,#fef9c3 62%,#fde047 76%,#b45309 88%,transparent),radial-gradient(circle 7px at 46% 66%,#fffbeb 62%,#fbbf24 76%,#92400e 88%,transparent),radial-gradient(circle 7px at 78% 28%,#fef08a 62%,#f59e0b 76%,#78350f 88%,transparent),radial-gradient(circle 6px at 88% 78%,#fef9c3 62%,#fde047 76%,#b45309 88%,transparent);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--kolobok::before,[data-quality="5"] .tv-theme-fx--kolobok::before,[data-quality="6"] .tv-theme-fx--kolobok::before{content:"";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 9px at 10% 18%,#fffbeb 58%,#fde047 74%,#b45309 88%,transparent),radial-gradient(circle 8px at 28% 58%,#fef9c3 58%,#fbbf24 74%,#92400e 88%,transparent),radial-gradient(circle 10px at 46% 28%,#fffbeb 58%,#fde047 74%,#78350f 88%,transparent),radial-gradient(circle 8px at 64% 74%,#fef08a 58%,#f59e0b 74%,#b45309 88%,transparent),radial-gradient(circle 9px at 80% 22%,#fffbeb 58%,#fde047 74%,#92400e 88%,transparent),radial-gradient(circle 7px at 92% 62%,#fef9c3 58%,#fbbf24 74%,#78350f 88%,transparent);background-size:256px 256px;opacity:.62;animation:kbA 4.4s linear infinite}
[data-quality="5"] .tv-theme-fx--kolobok,[data-quality="6"] .tv-theme-fx--kolobok{border:4px solid #15803d}
[data-quality="5"] .tv-theme-fx--kolobok::after,[data-quality="6"] .tv-theme-fx--kolobok::after{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(2.5px 16px at 16% 26%,#fef08a 30%,#d97706 66%,transparent 78%),radial-gradient(3px 18px at 34% 68%,#fde047 30%,#b45309 66%,transparent 78%),radial-gradient(2.5px 16px at 52% 20%,#fef9c3 30%,#15803d 66%,transparent 78%),radial-gradient(3px 18px at 70% 62%,#fef08a 30%,#d97706 66%,transparent 78%),radial-gradient(2.5px 16px at 86% 32%,#fde047 30%,#15803d 66%,transparent 78%),radial-gradient(2px 14px at 94% 78%,#fef9c3 30%,#b45309 66%,transparent 78%);background-size:256px 256px;opacity:.52;animation:kbB 6.2s linear infinite}
[data-quality="4"].tv-theme-kolobok::after,[data-quality="5"].tv-theme-kolobok::after,[data-quality="6"].tv-theme-kolobok::after{content:"🥯 КОЛОБОК КАТИТСЯ К ПОБЕДЕ! 🌾";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#78350f,#d97706,#15803d);border:2px solid #fef08a;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:kbBanner 18s ease-in-out infinite}
@keyframes kbA{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}
@keyframes kbB{0%{transform:translate3d(0,-40px,0)}100%{transform:translate3d(0,24px,0)}}
@keyframes kbBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes kbPinRoll{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(5px,-5px,0) rotate(18deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.4}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#fef9c3] via-[#fde047] to-[#f59e0b]",
    textClass: "text-[#92400e]",
    ballClass: "bg-white/40 border-2 border-[#b45309]",
    emoji: "🥯",
    phase2: "КОЛОБОК КАТИТСЯ ПО ДОРОЖКЕ!",
    cta: "Сказочный бросок — и от лисы уйдёшь!",
  },

  standby: {
    color: "#d97706",
    rgb: "217,119,6",
    second: "#15803d",
    gradient: "from-yellow-200 via-amber-400 to-green-600",
  },

  welcome: {
    title: "СКАЗКА НАЧИНАЕТСЯ · КАТИСЬ, КОЛОБОК!",
    subtitle: "По лесной дорожке прямо к страйку · От лисы уйдёшь!",
    badge: "🥯 РУССКАЯ СКАЗКА",
    borderColor: "#15803d",
    glowColor: "rgba(217,119,6,0.75)",
    emojis: ["🥯", "🦊", "🐻", "🌾"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#fef9c3] via-[#fde047] to-[#f59e0b]",
    trophy: "🥯",
    title: "ВОТ И СКАЗОЧКЕ КОНЕЦ!",
    subtitle: "КТО ВЫБИЛ БОЛЬШЕ — ТОТ МОЛОДЕЦ!",
    winnerBadge: "🥯 ГЕРОЙ СКАЗКИ",
    titleClass: "text-[#92400e]",
  },

  banners: {
    border: "#d97706",
    glow: "rgba(217,119,6,0.75)",
    badge: "🥯 Колобок ULTRA+",
    anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#78350f] via-[#b45309] to-[#15803d]",
      border: "border-[#fef08a]",
      text: "text-[#fffbeb]",
      font: "font-serif font-black tracking-wide",
    },
    emojis: {
      STRIKE: ["🥯", "🦊", "🐻", "🌟", "✨"],
      DOUBLE: ["🥯", "🥯", "🌟"],
      TRIPLE: ["🐻", "🥯", "🌟", "🔥"],
      TURKEY: ["👑", "🥯", "🌟", "🏆", "🐻"],
      QUAD: ["🌟", "👑", "🥯", "🦊"],
      FIVE_PLUS: ["✨", "👑", "🥯", "🏆"],
      PERFECT: ["👑", "💎", "🥯", "🌟", "🏆"],
      SPARE: ["🌾", "🥯", "✨", "🐰"],
      SPLIT: ["🌲", "🥯", "🦊"],
      FOUL: ["🦊", "⚠️", "🚫"],
      GUTTER: ["🌲", "💨", "🥯"],
      MISS: ["🦊", "💨", "🥯"],
      PLAYER_JOINED: ["🥯", "🐰", "🌟", "✨"],
      PLAYER_LEFT: ["👋", "🥯", "🌾"],
      PLAYER_ELIMINATED: ["🦊", "🌲", "🥯"],
      PLAYER_LIFE_LOST: ["💔", "🦊", "⚠️"],
      _any: ["🥯", "🌾", "🌟"],
    },
    phrases: {
      good: [
        "И ОТ БАБУШКИ УШЁЛ, И СТРАЙК ВЫБИЛ {NAME}!",
        "СКАЗОЧНЫЙ БРОСОК, {NAME}!",
        "КОЛОБОК КАТИТСЯ К ПОБЕДЕ, {NAME}!",
      ],
      bad: [
        "НЕ ПОПАДИСЬ ЛИСЕ, {NAME}!",
        "КАТИСЬ ПО ДОРОЖКЕ, {NAME}!",
      ],
      welcome: [
        "НОВЫЙ ГЕРОЙ В СКАЗКЕ — ПРИВЕТСТВУЕМ {NAME}!",
        "ДОБРО ПОЖАЛОВАТЬ НА ЛЕСНУЮ ДОРОЖКУ, {NAME}!",
      ],
      farewell: [
        "СПАСИБО ЗА СКАЗОЧНУЮ ИГРУ, {NAME}!",
        "ДО НОВОЙ СКАЗКИ, {NAME}!",
      ],
      eliminated: [
        "ЛИСА ПЕРЕХИТРИЛА {NAME} — СПАСИБО ЗА ИГРУ!",
        "СКАЗКА ДЛЯ {NAME} НА СЕГОДНЯ ОКОНЧЕНА!",
      ],
    },
  },

  mascots: [
    { name: "Колобок", role: "Румяный Герой", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ca8a04%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2378350f%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2266%22%20r%3D%2236%22%20fill%3D%22%23fde047%22%20stroke%3D%22%2392400e%22%20stroke-width%3D%223%22%2F%3E%3Ccircle%20cx%3D%2246%22%20cy%3D%2270%22%20r%3D%225%22%20fill%3D%22%23f43f5e%22%20opacity%3D%220.55%22%2F%3E%3Ccircle%20cx%3D%2282%22%20cy%3D%2270%22%20r%3D%225%22%20fill%3D%22%23f43f5e%22%20opacity%3D%220.55%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M48%2068%20Q64%2081%2080%2068%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🥯", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Лиса Патрикеевна", role: "Хитрая Гостья", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%239a3412%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23431407%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23fb923c%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23fb923c%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%23ea580c%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpolygon%20points%3D%2234%2C46%2038%2C20%2056%2C36%22%20fill%3D%22%23f97316%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpolygon%20points%3D%2294%2C46%2090%2C20%2072%2C36%22%20fill%3D%22%23f97316%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cellipse%20cx%3D%2264%22%20cy%3D%2260%22%20rx%3D%2229%22%20ry%3D%2225%22%20fill%3D%22%23f97316%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2315803d%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2315803d%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpolygon%20points%3D%2261%2C64%2067%2C64%2064%2C68%22%20fill%3D%22%23fb7185%22%2F%3E%3Cpath%20d%3D%22M55%2071%20Q60%2075%2064%2070%20Q68%2075%2073%2071%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🦊", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Мишка", role: "Лесной Богатырь", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23451a03%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%231c1917%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23d97706%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23d97706%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2378350f%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%2392400e%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🐻", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Зайка", role: "Быстрый Прыгун", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2315803d%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23052e16%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2386efac%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2386efac%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2316a34a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23e2e8f0%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpolygon%20points%3D%2261%2C64%2067%2C64%2064%2C68%22%20fill%3D%22%23fb7185%22%2F%3E%3Cpath%20d%3D%22M55%2071%20Q60%2075%2064%2070%20Q68%2075%2073%2071%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🐰", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],

  ballIndicator: {
    style: "kolobok-buns",
    custom: {
      frameBg: "bg-[#78350f]/95",
      frameBorder: "border-[#fde047]",
      closedCls: "bg-gradient-to-br from-[#fde047] to-[#d97706] border-[#fffbeb] text-[#451a03] scale-105",
      missCls: "bg-[#451a03] border-[#92400e] text-[#fde68a]",
      aimCls: "bg-[#15803d] border-[#fef08a] text-white animate-pulse",
      readyCls: "bg-[#2d1206] border-[#f59e0b]/35 text-[#fde68a]/55",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-[#16a34a] to-[#d97706] border-white text-white scale-105",
      closedIcon: "🥯",
      missIcon: "🦊",
      aimIcon: "🌾",
      bonusIcon: "👑",
      label: "🥯 СКАЗКА",
      labelColor: "text-[#fde047]",
      shape: "rounded-full",
    },
  },

  pinDeck: {
    standFill: "#fffbeb",
    standStroke: "#b45309",
    stripeColor: "#15803d",
    numberColor: "#451a03",
    fallenFill: "#fef3c7",
    fallenStroke: "#d97706",
    fallenNumberColor: "#92400e",
    deckBorder: "rgba(21,128,61,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(253,224,71,0.35), rgba(21,128,61,0.35))",
    strikeText: "🥯 И ОТ ЛИСЫ УШЁЛ!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "wood_knock",
    reverbMix: 0.20,
    rhythmStyle: "folk",
    tempoBpm: 108,
    scale: Array.of(392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99, 880.0),
    strikeJingle: {
      notes: [392.0, 493.88, 587.33, 659.25, 880.0, 659.25, 587.33, 493.88],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "triangle",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [392.0, 440.0, 493.88, 523.25, 587.33, 523.25, 493.88, 440.0, 392.0, 440.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0, 392.0, 493.88, 587.33, 659.25, 880.0, 659.25, 587.33, 493.88, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 880.0, 880.0],
      durs: [0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.42],
      wave: "triangle",
    },
    missJingle: {
      notes: [523.25, 493.88, 440.0, 392.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [392.0, 440.0, 493.88, 523.25, 587.33, 523.25, 493.88, 440.0, 392.0, 440.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0],
      bass: [196.0, 220.0, 246.94, 261.62, 293.67, 261.62, 246.94, 220.0, 196.0, 220.0, 246.94, 293.67, 329.62, 293.67, 246.94, 220.0],
      stepMs: 222,
      wave: "triangle",
    },
    sfx: {
      strike: "kolobok_strike",
      spare: "kolobok_spare",
      miss: "kolobok_miss",
      foul: "kolobok_foul",
    },
  },
};

export default kolobok_theme;
