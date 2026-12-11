/**
 * ═══ ТЕМА BoWSys v5.33+ · «Милитари» (Спецназ ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const military_theme: ThemePlugin = {
  id: "military",
  name: "Милитари",
  category: "sport",
  genre: "Спецназ",
  styleLabel: "ULTRA+",
  emoji: "🎖️",
  previewBg: "linear-gradient(135deg,#141811 0%,#3f6212 50%,#a3e635 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#141811] via-[#1f2618] to-[#11150e]",
    headerBg: "bg-[#283618]/95 text-[#ecfccb] border-b-2 border-[#84cc16]",
    accent: "bg-gradient-to-r from-[#4d7c0f] to-[#a3e635]",
    accentText: "text-[#a3e635]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#22291b]/95",
    cardBorder: "border-[#65a30d]/60 border-2",
    textPrimary: "text-[#f7fee7]",
    textSecondary: "text-[#bef264]",
    tableHeaderBg: "bg-[#3f6212]/60",
    tableRowHover: "hover:bg-[#84cc16]/15",
    tableRowActive: "bg-[#65a30d]/35 border-l-4 border-[#bef264]",
    timerBg: "bg-[#4d7c0f]",
    timerBorder: "border-[#bef264]",
    timerText: "text-[#f7fee7]",
    tickerBg: "bg-[#141811]",
    tickerText: "text-[#a3e635]",
    glowColor: "rgba(132,204,22,0.22)",
    fontFamily: "font-mono font-bold uppercase",
    fxClass: "tv-theme-fx--military",
    customCss: `.tv-theme-military{background:#141811}\n.tv-theme-military td[data-active-frame="true"]{background:rgba(132,204,22,.16);box-shadow:inset 0 0 0 1.5px #a3e635}\n.tv-theme-military [data-pin-state="fallen"]{animation:mlPinTarget .42s steps(2,end) 1}\n.tv-theme-fx--military{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}\n[data-quality="1"] .tv-theme-fx--military{display:none!important}\n[data-quality="2"] .tv-theme-fx--military{border:3px solid rgba(132,204,22,.5)}\n[data-quality="3"] .tv-theme-fx--military{border:3px solid rgba(163,230,53,.65);background-image:linear-gradient(rgba(132,204,22,.10) 1px,transparent 1px),linear-gradient(90deg,rgba(132,204,22,.10) 1px,transparent 1px),radial-gradient(circle 6px at 50% 50%,transparent 62%,rgba(163,230,53,.35) 70%,transparent 78%);background-size:256px 256px;opacity:.45}\n[data-quality="4"] .tv-theme-fx--military,[data-quality="5"] .tv-theme-fx--military,[data-quality="6"] .tv-theme-fx--military{border:3px solid rgba(163,230,53,.65);background-image:linear-gradient(rgba(132,204,22,.13) 1px,transparent 1px),linear-gradient(90deg,rgba(132,204,22,.13) 1px,transparent 1px),radial-gradient(circle 8px at 50% 50%,transparent 60%,rgba(163,230,53,.45) 68%,transparent 78%);background-size:256px 256px;opacity:.5}\n[data-quality="4"] .tv-theme-fx--military::before,[data-quality="5"] .tv-theme-fx--military::before,[data-quality="6"] .tv-theme-fx--military::before{content:"";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:linear-gradient(78deg,transparent 44%,rgba(163,230,53,.42) 49%,rgba(190,242,100,.62) 50%,rgba(163,230,53,.42) 51%,transparent 56%),radial-gradient(3px 3px at 22% 34%,#bef264 62%,transparent 78%),radial-gradient(3px 3px at 68% 62%,#a3e635 62%,transparent 78%);background-size:256px 256px;opacity:.62;animation:mlA 4.6s linear infinite}\n[data-quality="5"] .tv-theme-fx--military,[data-quality="6"] .tv-theme-fx--military{border:4px solid rgba(163,230,53,.65)}\n[data-quality="5"] .tv-theme-fx--military::after,[data-quality="6"] .tv-theme-fx--military::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(4px 4px at 16% 26%,#fef08a 40%,#84cc16 66%,transparent 78%),radial-gradient(3px 12px at 34% 68%,#bef264 40%,#4d7c0f 66%,transparent 78%),radial-gradient(12px 3px at 52% 20%,#fef08a 40%,#65a30d 66%,transparent 78%),radial-gradient(4px 4px at 70% 62%,#a3e635 40%,#3f6212 66%,transparent 78%),radial-gradient(3px 12px at 86% 32%,#bef264 40%,#4d7c0f 66%,transparent 78%),radial-gradient(10px 2.5px at 94% 78%,#fef08a 40%,#84cc16 66%,transparent 78%);background-size:256px 256px;opacity:.52;animation:mlB 6.4s linear infinite}\n[data-quality="4"].tv-theme-military::after,[data-quality="5"].tv-theme-military::after,[data-quality="6"].tv-theme-military::after{content:"🎖️ ЦЕЛЬ ПОРАЖЕНА · ЗАДАЧА ВЫПОЛНЕНА! 🎯";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:6px;background:linear-gradient(90deg,#141811,#3f6212,#4d7c0f);border:2px solid #a3e635;color:#f7fee7;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:mlC 18s ease-in-out infinite}\n@keyframes mlA{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}\n@keyframes mlB{0%{transform:translate3d(-40px,40px,0)}100%{transform:translate3d(0,-16px,0)}}\n@keyframes mlC{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}\n@keyframes mlPinTarget{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(5px,2px,0) skewX(-16deg) scale(.85);opacity:.8}100%{transform:translate3d(0,0,0) skewX(-10deg) scale(.75);opacity:.38}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#141811] via-[#1f2618] to-[#11150e]",
    textClass: "text-[#a3e635]",
    ballClass: "bg-white/15 border-2 border-current",
    emoji: "🎖️",
    phase2: "РАДАР АКТИВЕН — ЦЕЛЬ НА ДОРОЖКЕ!",
    cta: "Точный залп по всем десяти!",
  },

  standby: {
    color: "#84cc16",
    rgb: "132,204,22",
    second: "#bef264",
    gradient: "from-lime-300 via-green-500 to-green-700",
  },

  welcome: {
    title: "БОЕВАЯ ГОТОВНОСТЬ · К РУБЕЖУ!",
    subtitle: "Радар наведён · Поразить все 10 целей одним залпом!",
    badge: "🎖️ СПЕЦНАЗ · РУБЕЖ",
    borderColor: "#84cc16",
    glowColor: "rgba(132,204,22,0.75)",
    emojis: ["🎖️", "🎯", "🪖", "💥"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#141811] via-[#1f2618] to-[#11150e]",
    trophy: "🎖️",
    title: "БОЕВАЯ ЗАДАЧА ВЫПОЛНЕНА!",
    subtitle: "ВСЕ ЦЕЛИ ПОРАЖЕНЫ ТОЧНО В СРОК!",
    winnerBadge: "🎖️ ОТЛИЧНИК БОЕВОЙ",
    titleClass: "text-[#bef264]",
  },

  banners: {
    border: "#84cc16",
    glow: "rgba(132,204,22,0.8)",
    badge: "🎖️ Милитари ULTRA+",
    anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#141811] via-[#3f6212] to-[#4d7c0f]",
      border: "border-[#a3e635]",
      text: "text-[#f7fee7]",
      font: "font-mono font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🎖️", "🪖", "🎯", "💥", "🔥"],
      DOUBLE: ["🎯", "🎖️", "💥"],
      TRIPLE: ["🎖️", "🎯", "🪖", "🔥"],
      TURKEY: ["👑", "🎖️", "🎯", "🏆", "💥"],
      QUAD: ["🎯", "👑", "🎖️", "🪖"],
      FIVE_PLUS: ["🌟", "👑", "🎖️", "🏆"],
      PERFECT: ["👑", "💎", "🎖️", "🌟", "🎯"],
      SPARE: ["🎯", "🪖", "✨", "🎖️"],
      SPLIT: ["🎯", "🪖", "⚠️"],
      FOUL: ["⚠️", "🚫", "💥"],
      GUTTER: ["💨", "🪖", "🎯"],
      MISS: ["🌫️", "💨", "🎯"],
      PLAYER_JOINED: ["🎖️", "🪖", "🎯", "✨"],
      PLAYER_LEFT: ["👋", "🎖️", "🪖"],
      PLAYER_ELIMINATED: ["💀", "🎯", "🪖"],
      PLAYER_LIFE_LOST: ["💔", "🪖", "⚠️"],
      _any: ["🎖️", "🪖", "🎯"],
    },
    phrases: {
      good: [
        "ТОЧНО В ЦЕЛЬ! ЗАДАЧА ВЫПОЛНЕНА, {NAME}!",
        "ОТЛИЧНАЯ СТРЕЛЬБА, БОЕЦ {NAME}!",
        "ПРЯМОЕ ПОПАДАНИЕ, {NAME}!",
      ],
      bad: [
        "ПОПРАВКА НА ВЕТЕР, {NAME}!",
        "ПЕРЕЗАРЯДКА И ПОВТОРНЫЙ ЗАЛП, {NAME}!",
      ],
      welcome: [
        "В СТРОЙ ПРИБЫЛ БОЕЦ {NAME}!",
        "ДОБРО ПОЖАЛОВАТЬ НА ОГНЕВОЙ РУБЕЖ, {NAME}!",
      ],
      farewell: [
        "СЛУЖБА ОКОНЧЕНА · БРАВО, БОЕЦ {NAME}!",
        "ДО НОВЫХ УЧЕНИЙ НА РУБЕЖЕ, {NAME}!",
      ],
      eliminated: [
        "БОЕЦ {NAME} ВЫБЫВАЕТ ИЗ УЧЕНИЙ · СПАСИБО ЗА СЛУЖБУ!",
        "ЗАДАНИЕ ДЛЯ {NAME} ЗАВЕРШЕНО!",
      ],
    },
  },

  mascots: [
    { name: "Спецназ", role: "Тактический Боец", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23141811%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%233f6212%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%23a3e635%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🎖️", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%233f6212%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23141811%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%23a3e635%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23141811%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23a3e635%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23a3e635%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23141811%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],

  ballIndicator: {
    style: "military-radar",
    custom: {
      frameBg: "bg-[#1a2216]/95",
      frameBorder: "border-[#65a30d]",
      closedCls: "bg-gradient-to-br from-[#4d7c0f] to-[#a3e635] border-[#bef264] text-[#0b0f14] scale-105",
      missCls: "bg-[#141811] border-[#3f6212] text-[#bef264]",
      aimCls: "bg-[#3f6212] border-[#a3e635] text-[#fef08a] animate-pulse",
      readyCls: "bg-[#0e120b] border-[#65a30d]/40 text-[#a3e635]/55",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-[#84cc16] to-[#3f6212] border-white text-slate-950 scale-105",
      closedIcon: "🎖️",
      missIcon: "💨",
      aimIcon: "🎯",
      bonusIcon: "👑",
      label: "🪖 РУБЕЖ",
      labelColor: "text-[#a3e635]",
      shape: "rounded-full",
    },
  },

  pinDeck: {
    standFill: "#f7fee7",
    standStroke: "#65a30d",
    stripeColor: "#a3e635",
    numberColor: "#141811",
    fallenFill: "#1f2618",
    fallenStroke: "#4d7c0f",
    fallenNumberColor: "#bef264",
    deckBorder: "rgba(163,230,53,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(77,124,15,0.35), rgba(163,230,53,0.35))",
    strikeText: "🎯 ЦЕЛЬ ПОРАЖЕНА!",
    fallEffect: "shatter",
  },

  audio: {
    leadWave: "sawtooth",
    subWave: "triangle",
    fx: "tank_cannon",
    reverbMix: 0.20,
    rhythmStyle: "action",
    tempoBpm: 116,
    scale: Array.of(220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 659.25),
    strikeJingle: {
      notes: [220.0, 293.66, 392.0, 440.0, 659.25, 440.0, 392.0, 293.66],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sawtooth",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [220.0, 293.66, 392.0, 523.25, 659.25, 523.25, 392.0, 293.66, 220.0, 293.66, 392.0, 440.0, 659.25, 440.0, 392.0, 293.66, 220.0, 329.63, 440.0, 659.25, 261.63, 659.25, 440.0, 329.63, 220.0, 293.66, 392.0, 523.25, 659.25, 523.25, 392.0, 293.66],
      durs: [0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.207, 0.42],
      wave: "sawtooth",
    },
    missJingle: {
      notes: [329.63, 293.66, 261.63, 220.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "triangle",
    },
    bgLoop: {
      notes: [220.0, 293.66, 392.0, 523.25, 659.25, 523.25, 392.0, 293.66, 220.0, 293.66, 392.0, 440.0, 659.25, 440.0, 392.0, 293.66],
      bass: [110.0, 146.83, 196.0, 261.62, 329.62, 261.62, 196.0, 146.83, 110.0, 146.83, 196.0, 220.0, 329.62, 220.0, 196.0, 146.83],
      stepMs: 207,
      wave: "sawtooth",
    },
    sfx: {
      strike: "military_strike",
      spare: "military_spare",
      miss: "military_miss",
      foul: "military_foul",
    },
  },
};

export default military_theme;
