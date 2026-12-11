/**
 * Тема: Про-лига (pro-league) — ПРЯМОЙ ЭФИР ЧЕМПИОНАТА
 * Все 11 компонентов самодостаточны внутри этого файла:
 * 8 персонажей спортивной трансляции с векторными портретами, сетка аналитики,
 * полные реплики всех 16 событий, трофейный индикатор шаров и турнирный пиндек.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

export const PRO_LEAGUE_CAST: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  commentator: {
    name: "Комментатор",
    role: "Голос чемпионата",
    emoji: "🎙️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#0f172a" stroke="#e11d48" stroke-width="4"/>
      <path d="M26 112 L34 80 L86 80 L94 112 Z" fill="#1e293b" stroke="#090d16" stroke-width="2.5"/>
      <polygon points="52,80 68,80 60,104" fill="#ffffff"/>
      <polygon points="58,80 62,80 61,102 59,102" fill="#e11d48"/>
      <rect x="45" y="34" width="30" height="44" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M42 40 C44 22 76 22 78 40 Z" fill="#334155"/>
      <path d="M40 46 C40 24 80 24 80 46" fill="none" stroke="#94a3b8" stroke-width="3"/>
      <rect x="36" y="44" width="7" height="14" rx="3" fill="#e11d48"/>
      <rect x="77" y="44" width="7" height="14" rx="3" fill="#e11d48"/>
      <path d="M40 56 Q44 68 56 68" fill="none" stroke="#94a3b8" stroke-width="2.5"/>
      <circle cx="53" cy="50" r="3" fill="#0f172a"/>
      <circle cx="67" cy="50" r="3" fill="#0f172a"/>
      <path d="M52 67 Q60 73 68 67" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`),
  },
  referee: {
    name: "Главный Судья",
    role: "Арбитр дорожки",
    emoji: "🦓",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1e293b" stroke="#f8fafc" stroke-width="4"/>
      <path d="M26 112 L34 80 L86 80 L94 112 Z" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>
      <line x1="44" y1="80" x2="40" y2="112" stroke="#0f172a" stroke-width="5"/>
      <line x1="60" y1="80" x2="60" y2="112" stroke="#0f172a" stroke-width="5"/>
      <line x1="76" y1="80" x2="80" y2="112" stroke="#0f172a" stroke-width="5"/>
      <rect x="45" y="34" width="30" height="44" rx="14" fill="#fde68a" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M42 36 L78 36 L74 26 L46 26 Z" fill="#0f172a"/>
      <circle cx="53" cy="50" r="3" fill="#0f172a"/>
      <circle cx="67" cy="50" r="3" fill="#0f172a"/>
      <line x1="53" y1="67" x2="67" y2="67" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  analyst: {
    name: "Аналитик",
    role: "Эксперт по маслу",
    emoji: "📐",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#0f172a" stroke="#38bdf8" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#0284c7" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="45" y="34" width="30" height="44" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="46" y="46" width="12" height="8" rx="2" fill="#e0f2fe" stroke="#0f172a" stroke-width="2"/>
      <rect x="62" y="46" width="12" height="8" rx="2" fill="#e0f2fe" stroke="#0f172a" stroke-width="2"/>
      <line x1="58" y1="50" x2="62" y2="50" stroke="#0f172a" stroke-width="2"/>
      <path d="M53 67 Q60 72 67 67" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`),
  },
  captain: {
    name: "Капитан Лиги",
    role: "Лидер рейтинга",
    emoji: "🥇",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#4c0519" stroke="#f59e0b" stroke-width="4"/>
      <path d="M26 112 L34 80 L86 80 L94 112 Z" fill="#e11d48" stroke="#0f172a" stroke-width="2.5"/>
      <polygon points="52,80 60,94 68,80" fill="#ffffff"/>
      <circle cx="60" cy="98" r="7" fill="#facc15" stroke="#0f172a" stroke-width="2"/>
      <rect x="45" y="34" width="30" height="44" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M42 38 C46 22 74 22 78 38 Z" fill="#78350f"/>
      <circle cx="53" cy="50" r="3" fill="#0f172a"/>
      <circle cx="67" cy="50" r="3" fill="#0f172a"/>
      <path d="M51 66 Q60 73 69 66" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  coach: {
    name: "Тренер Про-Лиги",
    role: "Наставник чемпионов",
    emoji: "⏱️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#064e3b" stroke="#34d399" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#0f172a" stroke="#34d399" stroke-width="2"/>
      <rect x="45" y="34" width="30" height="44" rx="14" fill="#fde68a" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M40 36 L80 36 L74 26 L46 26 Z" fill="#e11d48"/>
      <circle cx="53" cy="50" r="3" fill="#0f172a"/>
      <circle cx="67" cy="50" r="3" fill="#0f172a"/>
      <path d="M52 67 Q60 71 68 67" fill="none" stroke="#0f172a" stroke-width="2.2"/>
    </svg>`),
  },
  record300: {
    name: "Рекордсмен 300",
    role: "Легенда перфекта",
    emoji: "💎",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#311042" stroke="#facc15" stroke-width="4"/>
      <path d="M26 112 L34 80 L86 80 L94 112 Z" fill="#f59e0b" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="45" y="34" width="30" height="44" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M42 40 C44 22 76 22 78 40 Z" fill="#facc15"/>
      <circle cx="53" cy="50" r="3" fill="#0f172a"/>
      <circle cx="67" cy="50" r="3" fill="#0f172a"/>
      <path d="M50 66 Q60 74 70 66" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  anchor: {
    name: "Ведущая Студии",
    role: "Репортёр LIVE",
    emoji: "🎤",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#881337" stroke="#fb7185" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M36 68 C36 26 84 26 84 68 Z" fill="#78350f"/>
      <rect x="45" y="36" width="30" height="42" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="53" cy="50" r="3.5" fill="#0f172a"/>
      <circle cx="67" cy="50" r="3.5" fill="#0f172a"/>
      <path d="M52 67 Q60 73 68 67" fill="none" stroke="#e11d48" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  cameraman: {
    name: "ТВ-Оператор",
    role: "Камера повторов",
    emoji: "🎥",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1e293b" stroke="#94a3b8" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#334155" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="45" y="34" width="30" height="44" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="46" y="45" width="28" height="9" rx="3" fill="#0f172a"/>
      <path d="M52 67 Q60 72 68 67" fill="none" stroke="#0f172a" stroke-width="2.2"/>
    </svg>`),
  },
};

const pro_league_theme: ThemePlugin = {
  id: "pro-league",
  name: "Про-лига",
  category: "sport",
  genre: "Турнир / ТВ",
  styleLabel: "ULTRA+",
  emoji: "🏆",
  previewBg: "linear-gradient(135deg,#0f172a 0%,#e11d48 55%,#f8fafc 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#eef2f6] via-[#f8fafc] to-[#e2e8f0]",
    headerBg: "bg-[#0f172a]/95 text-white border-b-4 border-[#e11d48]",
    accent: "bg-[#e11d48]",
    accentText: "text-[#e11d48]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#cbd5e1] border-2",
    textPrimary: "text-[#0f172a]",
    textSecondary: "text-[#475569]",
    tableHeaderBg: "bg-[#e2e8f0]/90",
    tableRowHover: "hover:bg-[#f1f5f9]",
    tableRowActive: "bg-[#e11d48]/14 border-l-4 border-[#e11d48]",
    timerBg: "bg-[#e11d48]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#0f172a]",
    tickerText: "text-white",
    glowColor: "rgba(225,29,72,0.16)",
    fontFamily: "font-sans",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--pro-league",
    customCss: [
      ".tv-theme-fx--pro-league{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-fx--pro-league{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-fx--pro-league{border:3px solid #0f172a8c}",
      "[data-quality=\"3\"] .tv-theme-fx--pro-league{border:3px solid #e11d48a6;background-image:linear-gradient(90deg,rgba(15,23,42,.05) 1px,transparent 1px),linear-gradient(rgba(15,23,42,.05) 1px,transparent 1px),radial-gradient(3px 3px at 20% 24%,#e11d48 62%,transparent 76%),radial-gradient(3px 3px at 76% 68%,#f59e0b 62%,transparent 76%);background-size:256px 256px;opacity:.45}",
      "[data-quality=\"4\"] .tv-theme-fx--pro-league,[data-quality=\"5\"] .tv-theme-fx--pro-league,[data-quality=\"6\"] .tv-theme-fx--pro-league{border:3px solid #e11d48d9;background-image:linear-gradient(90deg,rgba(15,23,42,.06) 1px,transparent 1px),linear-gradient(rgba(15,23,42,.06) 1px,transparent 1px),radial-gradient(4px 4px at 18% 22%,#fff 40%,#e11d48 68%,transparent 78%),radial-gradient(4px 4px at 74% 66%,#fef9c3 40%,#f59e0b 68%,transparent 78%);background-size:256px 256px;opacity:.5}",
      "[data-quality=\"4\"] .tv-theme-fx--pro-league::before,[data-quality=\"5\"] .tv-theme-fx--pro-league::before,[data-quality=\"6\"] .tv-theme-fx--pro-league::before{content:\"\";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(30px 2px at 12% 20%,rgba(225,29,72,.55) 60%,transparent 78%),radial-gradient(26px 2px at 34% 46%,rgba(15,23,42,.35) 60%,transparent 78%),radial-gradient(34px 2.5px at 56% 70%,rgba(225,29,72,.50) 60%,transparent 78%),radial-gradient(24px 2px at 78% 32%,rgba(245,158,11,.45) 60%,transparent 78%),radial-gradient(28px 2px at 92% 84%,rgba(15,23,42,.30) 60%,transparent 78%);background-size:256px 256px;opacity:.62;animation:plA 3.6s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-fx--pro-league,[data-quality=\"6\"] .tv-theme-fx--pro-league{border:4px solid #e11d48}",
      "[data-quality=\"5\"] .tv-theme-fx--pro-league::after,[data-quality=\"6\"] .tv-theme-fx--pro-league::after{content:\"\";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(7px 7px at 16% 26%,#fff 32%,rgba(225,29,72,.35) 66%,transparent 78%),radial-gradient(6px 6px at 38% 68%,#fef9c3 32%,rgba(245,158,11,.35) 66%,transparent 78%),radial-gradient(8px 8px at 60% 22%,#fff 32%,rgba(225,29,72,.30) 66%,transparent 78%),radial-gradient(6px 6px at 82% 64%,#fef9c3 32%,rgba(245,158,11,.30) 66%,transparent 78%);background-size:256px 256px;opacity:.52;animation:plB 5.4s ease-in-out infinite alternate}",
      "[data-quality=\"4\"].tv-theme-pro-league::after,[data-quality=\"5\"].tv-theme-pro-league::after,[data-quality=\"6\"].tv-theme-pro-league::after{content:\"🏆 ПРО-ЛИГА · ПРЯМОЙ ЭФИР! 🥇\";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:6px;background:linear-gradient(90deg,#0f172a,#9f1239,#b45309);border:2px solid #f8fafc;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:plBanner 18s ease-in-out infinite}",
      "@keyframes plA{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes plB{0%{transform:translate3d(0,-18px,0)}100%{transform:translate3d(0,18px,0)}}",
      "@keyframes plBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}",
    ].join("\n"),
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#eef2f6] via-[#f8fafc] to-[#e2e8f0]",
    textClass: "text-[#e11d48]",
    ballClass: "bg-white/15 border-2 border-current",
    emoji: "🏆",
    phase2: "ЭФИР НАЧАЛСЯ — ПОКАЖИ КЛАСС!",
    cta: "Поборись за Кубок Про-Лиги!",
  },

  standby: {
    color: "#e11d48",
    rgb: "225,29,72",
    second: "#f59e0b",
    gradient: "from-rose-400 via-red-500 to-amber-400",
  },

  welcome: {
    title: "ПРЯМОЙ ЭФИР: ЧЕМПИОНАТ ПРО-ЛИГИ!",
    subtitle: "Камеры включены — покажи чемпионскую точность на дорожке!",
    badge: "🏆 ПРО-ЛИГА · LIVE",
    borderColor: "#e11d48",
    glowColor: "rgba(225,29,72,0.75)",
    emojis: ["🏆", "🥇", "🎯", "🔥"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#eef2f6] via-[#f8fafc] to-[#e2e8f0]",
    trophy: "🥇",
    title: "ФИНАЛ ПРО-ЛИГИ",
    subtitle: "ОФИЦИАЛЬНЫЙ ПРОТОКОЛ ЧЕМПИОНАТА",
    winnerBadge: "🥇 ЧЕМПИОН ПРО-ЛИГИ",
    titleClass: "text-[#0f172a]",
  },

  banners: {
    border: "#e11d48",
    glow: "rgba(225,29,72,0.75)",
    badge: "🏆 Про-лига · LIVE",
    anim: "spark",
    bannerStyle: {
      bg: "rgba(15, 23, 42, 0.95)",
      border: "#e11d48",
      text: "#ffffff",
      font: "font-sans font-black",
    },
    emojis: {
      STRIKE: ["🏆", "🎯", "🥇", "🔥"],
      DOUBLE: ["🥇", "🥇", "🔥", "✨"],
      TRIPLE: ["🔥", "🏆", "🥇", "🎯"],
      TURKEY: ["👑", "🏆", "🥇", "🔥"],
      QUAD: ["💎", "🏆", "🔥", "👑"],
      FIVE_PLUS: ["👑", "💎", "🏆", "⚡"],
      PERFECT: ["👑", "💎", "🏆", "🌟"],
      SPARE: ["🎯", "🥈", "✨"],
      SPLIT: ["📐", "🎯", "🔀"],
      FOUL: ["⚠️", "🚫", "🦓"],
      GUTTER: ["📉", "💨", "🎯"],
      MISS: ["📉", "⏱️", "🎯"],
      PLAYER_JOINED: ["🎙️", "🏆", "🥇", "✨"],
      PLAYER_LEFT: ["👋", "🎤", "🏆"],
      PLAYER_ELIMINATED: ["📋", "💨", "🏆"],
      PLAYER_LIFE_LOST: ["💔", "⚠️", "⏱️"],
      _any: ["🏆", "🎯", "🥇"],
    },
    phrases: {
      good: [
        "КОММЕНТАТОР: ФАНТАСТИЧЕСКИЙ БРОСОК ОТ {NAME}! ВЕСЬ ЗАЛ АПЛОДИРУЕТ СТОЯ!",
        "АНАЛИТИК: ИДЕАЛЬНЫЙ ВХОД В КАРМАН ОТ {NAME} — БЕЗУПРЕЧНАЯ ТРАЕКТОРИЯ!",
        "КАПИТАН ЛИГИ: ЧЕМПИОНСКИЙ УДАР {NAME}! ВОТ КАК ИГРАЮТ ПРОФЕССИОНАЛЫ!",
        "РЕКОРДСМЕН 300: {NAME} ИДЁТ ПО ГРАФИКУ ИДЕАЛЬНОЙ ПАРТИИ!",
        "ТВ-ОПЕРАТОР: СНЯТО! ЭТОТ СТРАЙК {NAME} ПОЙДЁТ В ЛУЧШИЕ МОМЕНТЫ ЭФИРА!",
      ],
      bad: [
        "ГЛАВНЫЙ СУДЬЯ: ВНИМАНИЕ, {NAME} — РЕШАЮЩИЕ ФРЕЙМЫ, СОБЕРИСЬ!",
        "АНАЛИТИК: ШАР {NAME} УШЁЛ ПО СУХОМУ КРАЮ — НУЖНА КОРРЕКТИРОВКА УГЛА!",
        "ТРЕНЕР ПРО-ЛИГИ: СПОКОЙНОЕ ДЫХАНИЕ, {NAME} — ТАЙМ-АУТ И ТОЧНЫЙ ПОВТОР!",
        "ВЕДУЩАЯ СТУДИИ: КАКОЕ НАПРЯЖЕНИЕ В ПРЯМОМ ЭФИРЕ ПОСЛЕ БРОСКА {NAME}!",
      ],
      welcome: [
        "ВЕДУЩАЯ СТУДИИ: В ПРЯМОМ ЭФИРЕ ПРО-ЛИГИ — ПРИВЕТСТВУЕМ {NAME}!",
        "КОММЕНТАТОР: НА ДОРОЖКУ ВЫХОДИТ {NAME}! КАМЕРЫ ВКЛЮЧЕНЫ!",
        "ГЛАВНЫЙ СУДЬЯ: УЧАСТНИК {NAME} ДОПУЩЕН К ТУРНИРНОЙ СЕТКЕ!",
      ],
      farewell: [
        "ВЕДУЩАЯ СТУДИИ: БЛАГОДАРИМ {NAME} ЗА ЯРКОЕ ВЫСТУПЛЕНИЕ В ЭФИРЕ!",
        "КОММЕНТАТОР: ДОСТОЙНАЯ ИГРА ОТ {NAME}! ДО ВСТРЕЧИ В СЛЕДУЮЩЕМ ТУРЕ!",
        "КАПИТАН ЛИГИ: ОТЛИЧНАЯ СЕРИЯ, {NAME}! ЖДЁМ В ФИНАЛЕ!",
      ],
      eliminated: [
        "ГЛАВНЫЙ СУДЬЯ: {NAME} ЗАВЕРШАЕТ ВЫСТУПЛЕНИЕ В ТУРНИРНОЙ СЕТКЕ ПЛЕЙ-ОФФ!",
        "КОММЕНТАТОР: ДРАМАТИЧНЫЙ ФИНАЛ СЕРИИ ДЛЯ {NAME}!",
      ],
    },
  },

  mascots: [
    {
      name: PRO_LEAGUE_CAST.commentator.name,
      role: PRO_LEAGUE_CAST.commentator.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🎙️",
      anim: "pulse",
      quotes: [
        "Прямой эфир Про-Лиги! Зрители ждут твоего страйка!",
        "Чемпионский бросок может решить исход всего матча!",
      ],
    },
    {
      name: PRO_LEAGUE_CAST.referee.name,
      role: PRO_LEAGUE_CAST.referee.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🦓",
      anim: "salute",
      quotes: [
        "Следите за линией фола — всё по правилам Про-Лиги!",
        "Дорожка готова, арбитр даёт сигнал к броску!",
      ],
    },
    {
      name: PRO_LEAGUE_CAST.analyst.name,
      role: PRO_LEAGUE_CAST.analyst.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "📐",
      anim: "float",
      quotes: [
        "Оптимальный угол входа в карман — 6 градусов!",
        "Точность решает исход решающих фреймов!",
      ],
    },
    {
      name: PRO_LEAGUE_CAST.captain.name,
      role: PRO_LEAGUE_CAST.captain.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🥇",
      anim: "salute",
      quotes: [
        "Покажи класс и забери Кубок Про-Лиги!",
        "Настоящий чемпион спокоен перед каждым броском!",
      ],
    },
    {
      name: PRO_LEAGUE_CAST.coach.name,
      role: PRO_LEAGUE_CAST.coach.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "⏱️",
      anim: "patrol",
      quotes: [
        "Плавный разбег, ровный замах и уверенный выпуск шара!",
        "Концентрация до самого десятого фрейма!",
      ],
    },
    {
      name: PRO_LEAGUE_CAST.record300.name,
      role: PRO_LEAGUE_CAST.record300.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "💎",
      anim: "pulse",
      quotes: [
        "Двенадцать страйков подряд — путь к легенде 300!",
        "Каждый страйк приближает тебя к рекорду арены!",
      ],
    },
    {
      name: PRO_LEAGUE_CAST.anchor.name,
      role: PRO_LEAGUE_CAST.anchor.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🎤",
      anim: "sway",
      quotes: [
        "Мы в прямом эфире! Какая борьба за лидерство!",
        "Миллионы зрителей следят за этим броском!",
      ],
    },
    {
      name: PRO_LEAGUE_CAST.cameraman.name,
      role: PRO_LEAGUE_CAST.cameraman.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🎥",
      anim: "float",
      quotes: [
        "Камера крупного плана готова к повтору страйка!",
        "Улыбнись в объектив после победного удара!",
      ],
    },
  ],

  ballIndicator: {
    style: "proleague-trophy",
    custom: {
      frameBg: "bg-[#0f172a]/95",
      frameBorder: "border-[#e11d48]",
      closedCls: "bg-gradient-to-br from-[#e11d48] to-[#f59e0b] border-white text-white scale-105",
      missCls: "bg-slate-800 border-slate-600 text-slate-400",
      aimCls: "bg-[#e11d48]/30 border-[#fb7185] text-white animate-pulse",
      readyCls: "bg-slate-900 border-slate-700 text-slate-500",
      closedIcon: "🥇",
      missIcon: "📉",
      aimIcon: "🎯",
      label: "🏆 PRO",
      labelColor: "text-[#fb7185]",
      shape: "rounded-xl",
    },
  },

  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#0f172a",
    stripeColor: "#e11d48",
    numberColor: "#0f172a",
    fallenFill: "#e2e8f0",
    fallenStroke: "#94a3b8",
    fallenNumberColor: "#64748b",
    deckBorder: "border-[#e11d48]/70",
    deckGlow: "rgba(225,29,72,0.35)",
    strikeText: "🏆 ЧЕМПИОНСКИЙ СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "triangle",
    subWave: "sawtooth",
    fx: "crystal_chime",
    reverbMix: 0.22,
    rhythmStyle: "royal",
    tempoBpm: 118,
    scale: Array.of(261.63, 329.63, 392.0, 523.25, 392.0, 523.25, 659.25),
    strikeJingle: {
      notes: [261.63, 329.63, 392.0, 523.25, 392.0, 523.25, 659.25],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.32],
      wave: "triangle",
      subWave: "sawtooth",
    },
    welcomeJingle: {
      notes: [261.63, 392.0, 523.25, 493.88, 523.25, 392.0, 329.63, 392.0, 261.63, 392.0, 523.25, 659.25, 587.33, 523.25, 493.88, 392.0, 349.23, 440.0, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 392.0, 523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1046.5],
      durs: [0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.195, 0.45],
      wave: "triangle",
    },
    missJingle: {
      notes: [329.63, 293.66, 261.63, 196.0],
      durs: [0.11, 0.11, 0.11, 0.28],
      wave: "sawtooth",
    },
    bgLoop: {
      notes: [261.63, 392.0, 523.25, 493.88, 523.25, 392.0, 329.63, 392.0, 261.63, 392.0, 523.25, 659.25, 587.33, 523.25, 493.88, 392.0],
      bass: [130.81, 196.0, 261.62, 246.94, 261.62, 196.0, 164.81, 196.0, 130.81, 196.0, 261.62, 329.62, 293.67, 261.62, 246.94, 196.0],
      stepMs: 195,
      wave: "triangle",
    },
    sfx: {
      strike: "pro-league_strike",
      spare: "pro-league_spare",
      miss: "pro-league_miss",
      foul: "pro-league_foul",
    },
  },
};

export default pro_league_theme;
