/**
 * ═══ ТЕМА BoWSys v5.33+ · «Кибер-неон» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 * 8 персонажей кибер-арены с векторными портретами, синтвейв-джинглы и лазерные SFX
 * прямо в блоке audio, HUD-индикатор шаров с иконками 1-го и 2-го броска и глитч-пиндек.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

export const CYBER_NEON_CAST: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  samurai: {
    name: "Кибер-Самурай",
    role: "Мастер клинка",
    emoji: "⚔️",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#050818" stroke="#22d3ee" stroke-width="4"/>
      <path d="M26 112 L34 80 L86 80 L94 112 Z" fill="#0f172a" stroke="#22d3ee" stroke-width="2"/>
      <path d="M32 50 L60 20 L88 50 Z" fill="#0891b2" stroke="#cffafe" stroke-width="2"/>
      <rect x="44" y="46" width="32" height="30" rx="10" fill="#1e293b" stroke="#d946ef" stroke-width="2"/>
      <line x1="48" y1="58" x2="72" y2="58" stroke="#22d3ee" stroke-width="4" stroke-linecap="round"/>
    </svg>`),
  },
  nova: {
    name: "Нетраннер Нова",
    role: "Взломщица траекторий",
    emoji: "👩‍💻",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#140724" stroke="#d946ef" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#a21caf" stroke="#f0abfc" stroke-width="2"/>
      <path d="M36 68 C36 26 84 26 84 68 Z" fill="#22d3ee"/>
      <rect x="45" y="36" width="30" height="42" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2"/>
      <rect x="46" y="46" width="28" height="8" rx="3" fill="#050818" stroke="#22d3ee" stroke-width="1.5"/>
      <path d="M52 67 Q60 73 68 67" fill="none" stroke="#d946ef" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  droid: {
    name: "Дроид Арес-9",
    role: "Тактический ИИ",
    emoji: "🤖",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#081230" stroke="#38bdf8" stroke-width="4"/>
      <rect x="38" y="32" width="44" height="46" rx="12" fill="#334155" stroke="#22d3ee" stroke-width="3"/>
      <rect x="44" y="46" width="32" height="12" rx="4" fill="#050818"/>
      <circle cx="52" cy="52" r="4" fill="#22d3ee"/>
      <circle cx="68" cy="52" r="4" fill="#d946ef"/>
      <line x1="60" y1="18" x2="60" y2="32" stroke="#22d3ee" stroke-width="3"/>
      <circle cx="60" cy="16" r="4" fill="#facc15"/>
    </svg>`),
  },
  diva: {
    name: "Голо-Дива",
    role: "Голос кибер-арены",
    emoji: "🎤",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#2e1065" stroke="#e879f9" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#0891b2" stroke="#cffafe" stroke-width="2"/>
      <path d="M36 68 C36 26 84 26 84 68 Z" fill="#e879f9"/>
      <rect x="45" y="36" width="30" height="42" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2"/>
      <circle cx="53" cy="50" r="3.5" fill="#0891b2"/>
      <circle cx="67" cy="50" r="3.5" fill="#0891b2"/>
      <path d="M52 67 Q60 73 68 67" fill="none" stroke="#a21caf" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  engineer: {
    name: "Кибер-Инженер",
    role: "Калибровка прицела",
    emoji: "🔧",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#0f172a" stroke="#22d3ee" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#1e293b" stroke="#22d3ee" stroke-width="2"/>
      <rect x="45" y="34" width="30" height="44" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2"/>
      <rect x="44" y="44" width="14" height="9" rx="2" fill="#22d3ee"/>
      <circle cx="67" cy="49" r="3" fill="#0f172a"/>
      <path d="M52 67 Q60 72 68 67" fill="none" stroke="#0f172a" stroke-width="2.2"/>
    </svg>`),
  },
  sniper: {
    name: "Неон-Снайпер",
    role: "Точность 100%",
    emoji: "🎯",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#050818" stroke="#facc15" stroke-width="4"/>
      <circle cx="60" cy="60" r="32" fill="none" stroke="#22d3ee" stroke-width="3"/>
      <circle cx="60" cy="60" r="16" fill="none" stroke="#d946ef" stroke-width="3"/>
      <circle cx="60" cy="60" r="5" fill="#facc15"/>
      <line x1="20" y1="60" x2="100" y2="60" stroke="#22d3ee" stroke-width="2"/>
      <line x1="60" y1="20" x2="60" y2="100" stroke="#22d3ee" stroke-width="2"/>
    </svg>`),
  },
  glitch: {
    name: "Хакер Глитч",
    role: "Вирус сбоев",
    emoji: "👾",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1e1b4b" stroke="#d946ef" stroke-width="4"/>
      <rect x="34" y="38" width="52" height="36" rx="8" fill="#d946ef" stroke="#cffafe" stroke-width="2.5"/>
      <rect x="44" y="48" width="10" height="10" fill="#050818"/>
      <rect x="66" y="48" width="10" height="10" fill="#050818"/>
      <rect x="46" y="64" width="28" height="4" fill="#22d3ee"/>
    </svg>`),
  },
  core: {
    name: "Ядро Реактора",
    role: "Энергия форсажа",
    emoji: "💠",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#081230" stroke="#22d3ee" stroke-width="4"/>
      <polygon points="60,20 94,60 60,100 26,60" fill="#06b6d4" stroke="#ffffff" stroke-width="3"/>
      <polygon points="60,36 78,60 60,84 42,60" fill="#e879f9"/>
    </svg>`),
  },
};

const cyber_neon_theme: ThemePlugin = {
  id: "cyber-neon",
  name: "Кибер-неон",
  category: "games",
  genre: "Хай-тек",
  styleLabel: "ULTRA+",
  emoji: "⚡",
  previewBg: "linear-gradient(135deg,#050818 0%,#0891b2 55%,#d946ef 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#050818] via-[#081230] to-[#140724]",
    headerBg: "bg-[#0a1230]/95 text-cyan-50 border-b-2 border-cyan-400/60",
    accent: "bg-gradient-to-r from-cyan-500 to-fuchsia-500",
    accentText: "text-cyan-300",
    cardBg: "bg-[#0b122b]/90",
    cardBorder: "border-cyan-400/50 border-2",
    textPrimary: "text-cyan-50",
    textSecondary: "text-cyan-200/85",
    tableHeaderBg: "bg-cyan-500/20",
    tableRowHover: "hover:bg-cyan-400/15",
    tableRowActive: "bg-gradient-to-r from-cyan-500/25 to-fuchsia-500/20 border-l-4 border-cyan-300",
    timerBg: "bg-fuchsia-600",
    timerBorder: "border-cyan-300",
    timerText: "text-white",
    tickerBg: "bg-[#08122e]",
    tickerText: "text-cyan-300",
    glowColor: "rgba(34,211,238,0.28)",
    fontFamily: "font-mono font-bold",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--cyber-neon",
    customCss: [
      ".tv-theme-cyber-neon{background:#050818}",
      ".tv-theme-cyber-neon td[data-active-frame=\"true\"]{background:rgba(34,211,238,.16);box-shadow:inset 0 0 0 1.5px rgba(34,211,238,.7)}",
      ".tv-theme-cyber-neon [data-pin-state=\"fallen\"]{animation:cnPinZap .42s steps(2,end) 1}",
      ".tv-theme-fx--cyber-neon{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-fx--cyber-neon{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-fx--cyber-neon{border:3px solid rgba(34,211,238,.55)}",
      "[data-quality=\"3\"] .tv-theme-fx--cyber-neon{border:3px solid rgba(34,211,238,.7);background-image:linear-gradient(90deg,rgba(34,211,238,.12) 1px,transparent 1px),linear-gradient(rgba(217,70,239,.1) 1px,transparent 1px);background-size:256px 256px;opacity:.5}",
      "[data-quality=\"4\"] .tv-theme-fx--cyber-neon,[data-quality=\"5\"] .tv-theme-fx--cyber-neon,[data-quality=\"6\"] .tv-theme-fx--cyber-neon{border:3px solid rgba(34,211,238,.85);background-image:linear-gradient(90deg,rgba(34,211,238,.12) 1px,transparent 1px),linear-gradient(rgba(217,70,239,.1) 1px,transparent 1px);background-size:256px 256px;opacity:.52}",
      "[data-quality=\"4\"] .tv-theme-fx--cyber-neon::before,[data-quality=\"5\"] .tv-theme-fx--cyber-neon::before,[data-quality=\"6\"] .tv-theme-fx--cyber-neon::before{content:\"\";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(28px 3px at 18% 24%,#cffafe 30%,#22d3ee 65%,transparent 78%),radial-gradient(24px 3px at 54% 64%,#fae8ff 30%,#e879f9 65%,transparent 78%),radial-gradient(30px 3px at 84% 38%,#bae6fd 30%,#38bdf8 65%,transparent 78%);background-size:256px 256px;opacity:.7;animation:cnDataStream 2.8s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-fx--cyber-neon,[data-quality=\"6\"] .tv-theme-fx--cyber-neon{border:4px solid #22d3ee}",
      "[data-quality=\"5\"] .tv-theme-fx--cyber-neon::after,[data-quality=\"6\"] .tv-theme-fx--cyber-neon::after{content:\"\";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 12px at 22% 30%,transparent 52%,#22d3ee 56%,#0891b2 64%,transparent 68%),radial-gradient(circle 12px at 78% 70%,transparent 52%,#e879f9 56%,#a21caf 64%,transparent 68%);background-size:256px 256px;opacity:.55;animation:cnNodes 5.5s ease-in-out infinite alternate}",
      "[data-quality=\"5\"].tv-theme-cyber-neon::after,[data-quality=\"6\"].tv-theme-cyber-neon::after{content:\"⚡ CYBER OVERDRIVE · ТРАЕКТОРИЯ 100%! 🤖\";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#0891b2,#6d28d9,#a21caf);border:2px solid #67e8f9;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:cnBanner 18s ease-in-out infinite}",
      "@keyframes cnDataStream{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes cnNodes{0%{transform:translate3d(0,-28px,0)}100%{transform:translate3d(0,28px,0)}}",
      "@keyframes cnBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}",
      "@keyframes cnPinZap{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(5px,0,0) skewX(18deg) scale(.88);opacity:.8}100%{transform:translate3d(0,0,0) skewX(-12deg) scale(.75);opacity:.38}}",
    ].join("\n"),
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#050818] via-[#081230] to-[#140724]",
    textClass: "text-cyan-300 font-mono",
    ballClass: "bg-cyan-600/30 border-2 border-cyan-400",
    emoji: "⚡",
    phase2: "ТРАЕКТОРИЯ: 100% СТРАЙК!",
    cta: "Активируй кибер-бросок!",
  },
  standby: { color: "#22d3ee", rgb: "34,211,238", second: "#d946ef", gradient: "from-cyan-300 via-blue-500 to-fuchsia-500" },
  welcome: {
    title: "КИБЕР-ДОРОЖКА · ИНИЦИАЛИЗАЦИЯ!",
    subtitle: "Лазерный прицел откалиброван · Готов к серии страйков!",
    badge: "⚡ CYBER GRID · v2.8",
    borderColor: "#22d3ee",
    glowColor: "rgba(34,211,238,0.75)",
    emojis: ["⚡", "🤖", "💠", "🎯"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#050818] via-[#081230] to-[#140724]",
    trophy: "⚡",
    title: "СИМУЛЯЦИЯ ЗАВЕРШЕНА!",
    subtitle: "ПРОТОКОЛ ЧЕМПИОНА АКТИВИРОВАН!",
    winnerBadge: "⚡ CYBER OVERLORD",
    titleClass: "text-cyan-300",
  },
  banners: {
    border: "#22d3ee",
    glow: "rgba(34,211,238,0.85)",
    badge: "⚡ Кибер-неон ULTRA+",
    anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#050818] via-[#0c1e4a] to-[#2e1065]",
      border: "border-cyan-300",
      text: "text-cyan-100",
      font: "font-mono font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["⚡", "🤖", "💠", "🔥", "💥"],
      DOUBLE: ["⚡", "⚡", "💠"],
      TRIPLE: ["🔥", "⚡", "🤖", "💠"],
      TURKEY: ["👑", "⚡", "🤖", "🔥", "💠"],
      QUAD: ["💠", "👑", "⚡", "🔥"],
      FIVE_PLUS: ["🚀", "💠", "⚡", "👑"],
      PERFECT: ["👑", "💠", "⚡", "🏆", "🤖"],
      SPARE: ["🎯", "⚡", "💠", "✨"],
      SPLIT: ["🔀", "⚡", "🎯"],
      FOUL: ["⚠️", "🚫", "🔻"],
      GUTTER: ["🔌", "💨", "⚡"],
      MISS: ["📡", "💨", "⚡"],
      PLAYER_JOINED: ["🤖", "⚡", "💠", "✨"],
      PLAYER_LEFT: ["👋", "⚡", "💫"],
      PLAYER_ELIMINATED: ["💀", "⚡", "🤖"],
      PLAYER_LIFE_LOST: ["💔", "⚠️", "⚡"],
      _any: ["⚡", "💠", "🤖"],
    },
    phrases: {
      good: [
        "НЕТРАННЕР НОВА: ФОРСАЖ! {NAME} ПРОБИЛ КИБЕР-ЗАЩИТУ НА 100%!",
        "ДРОИД АРЕС-9: ТОЧНОСТЬ 100% У {NAME} — ВСЕ ЦЕЛИ УНИЧТОЖЕНЫ!",
        "КИБЕР-САМУРАЙ: ЛАЗЕРНЫЙ ИМПУЛЬС ОТ {NAME}!",
        "ЯДРО РЕАКТОРА: {NAME} ВЫБИЛ ВСЕ КЕГЛИ В РЕЖИМЕ OVERDRIVE!",
      ],
      bad: [
        "КИБЕР-ИНЖЕНЕР: КАЛИБРОВКА ПРИЦЕЛА ДЛЯ {NAME}!",
        "ХАКЕР ГЛИТЧ: ПОМЕХИ В КАНАЛЕ СВЯЗИ, {NAME}!",
        "НЕОН-СНАЙПЕР: ПЕРЕЗАПУСК ТРАЕКТОРИИ ДЛЯ {NAME}!",
      ],
      welcome: [
        "ДРОИД АРЕС-9: НОВЫЙ ИГРОК АВТОРИЗОВАН — {NAME}!",
        "ГОЛО-ДИВА: ПОДКЛЮЧЕНИЕ КИБЕР-АТЛЕТА {NAME} ВЫПОЛНЕНО!",
      ],
      farewell: [
        "ДРОИД АРЕС-9: СЕССИЯ {NAME} ЗАВЕРШЕНА · ДО НОВЫХ РЕКОРДОВ!",
        "ГОЛО-ДИВА: {NAME} ВЫШЕЛ ИЗ КИБЕР-АРЕНЫ!",
      ],
      eliminated: [
        "ХАКЕР ГЛИТЧ: АККАУНТ {NAME} ОТКЛЮЧЁН ОТ ТУРНИРА!",
        "КИБЕР-САМУРАЙ: {NAME} ВЫБЫЛ ИЗ КИБЕР-ГОНКИ!",
      ],
    },
  },
  mascots: [
    {
      name: CYBER_NEON_CAST.droid.name,
      role: CYBER_NEON_CAST.droid.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23090d16%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ec4899%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23f5d0fe%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2034%20L54%2014%20L60%2032%20L66%2012%20L72%2034%20Z%22%20fill%3D%22%23ec4899%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🤖",
      anim: "patrol",
      quotes: ["СИСТЕМА: ОЖИДАНИЕ БРОСКА, {NAME}…", "ТРАЕКТОРИЯ РАССЧИТАНА НА 100%, {NAME}!"],
    },
    {
      name: CYBER_NEON_CAST.nova.name,
      role: CYBER_NEON_CAST.nova.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23090d16%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ec4899%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23f5d0fe%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2034%20L54%2014%20L60%2032%20L66%2012%20L72%2034%20Z%22%20fill%3D%22%23ec4899%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "👩‍💻",
      anim: "pulse",
      quotes: ["Протокол победы загружен, {NAME}!", "Взламываем защиту кеглей на полной мощности!"],
    },
    {
      name: CYBER_NEON_CAST.samurai.name,
      role: CYBER_NEON_CAST.samurai.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23090d16%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ec4899%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23f5d0fe%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2034%20L54%2014%20L60%2032%20L66%2012%20L72%2034%20Z%22%20fill%3D%22%23ec4899%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "⚔️",
      anim: "salute",
      quotes: ["Один лазерный удар — и пирамида повержена!"],
    },
    {
      name: CYBER_NEON_CAST.diva.name,
      role: CYBER_NEON_CAST.diva.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23090d16%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ec4899%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23f5d0fe%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2034%20L54%2014%20L60%2032%20L66%2012%20L72%2034%20Z%22%20fill%3D%22%23ec4899%22%20stroke%3D%22%2306b6d4%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🎤",
      anim: "sway",
      quotes: ["Неоновая арена ждёт твоего рекорда, {NAME}!"],
    },
    {
      name: CYBER_NEON_CAST.engineer.name,
      role: CYBER_NEON_CAST.engineer.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23090d16%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ec4899%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23f5d0fe%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2034%20L54%2014%20L60%2032%20L66%2012%20L72%2034%20Z%22%20fill%3D%22%23ec4899%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🔧",
      anim: "wobble",
      quotes: ["Сенсоры откалиброваны на идеальный вход в карман!"],
    },
    {
      name: CYBER_NEON_CAST.sniper.name,
      role: CYBER_NEON_CAST.sniper.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23090d16%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%2306b6d4%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23f5d0fe%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2034%20L54%2014%20L60%2032%20L66%2012%20L72%2034%20Z%22%20fill%3D%22%2306b6d4%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🎯",
      anim: "pulse",
      quotes: ["Цель захвачена — огонь по 1-й кегле!"],
    },
    {
      name: CYBER_NEON_CAST.glitch.name,
      role: CYBER_NEON_CAST.glitch.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23090d16%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%2306b6d4%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23f5d0fe%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2034%20L54%2014%20L60%2032%20L66%2012%20L72%2034%20Z%22%20fill%3D%22%2306b6d4%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "👾",
      anim: "bounce",
      quotes: ["Не дай вирусу утащить твой шар в жёлоб!"],
    },
    {
      name: CYBER_NEON_CAST.core.name,
      role: CYBER_NEON_CAST.core.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23090d16%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%2306b6d4%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23f5d0fe%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2034%20L54%2014%20L60%2032%20L66%2012%20L72%2034%20Z%22%20fill%3D%22%2306b6d4%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23ec4899%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "💠",
      anim: "float",
      quotes: ["Кристальная точность ждёт тебя, {NAME}!"],
    },
  ],
  ballIndicator: {
    style: "cyber-hud",
    custom: {
      frameBg: "bg-[#0a1230]/95",
      frameBorder: "border-cyan-400",
      closedCls: "bg-cyan-500/30 border-cyan-300 text-cyan-100 scale-105",
      missCls: "bg-slate-950 border-fuchsia-700 text-fuchsia-400",
      aimCls: "bg-fuchsia-600/30 border-fuchsia-300 text-white animate-pulse",
      readyCls: "bg-[#050818] border-cyan-500/40 text-cyan-300/50",
      bonusCls: "bg-gradient-to-br from-cyan-400 to-fuchsia-500 border-white text-slate-950 scale-105",
      closedIcon: "⚡",
      missIcon: "💨",
      aimIcon: "🎯",
      ball1Icon: "⚡",
      ball2Icon: "💠",
      bonusIcon: "💠",
      label: "⚡ HUD",
      labelColor: "text-cyan-300",
      shape: "rounded-lg",
    },
  },
  pinDeck: {
    standFill: "#ecfeff",
    standStroke: "#22d3ee",
    stripeColor: "#06b6d4",
    numberColor: "#050818",
    fallenFill: "#0f172a",
    fallenStroke: "#d946ef",
    fallenNumberColor: "#f0abfc",
    deckBorder: "rgba(34,211,238,0.6)",
    deckGlow: "linear-gradient(to bottom, rgba(34,211,238,0.28), rgba(217,70,239,0.35))",
    strikeText: "⚡ ФОРСАЖ-СТРАЙК!",
    fallEffect: "glitch",
  },
  audio: {
    leadWave: "sawtooth",
    subWave: "sine",
    fx: "laser_zap",
    reverbMix: 0.20,
    rhythmStyle: "synth",
    tempoBpm: 126,
    scale: Array.of(294.0, 349.0, 440.0, 523.0, 587.0, 698.0, 880.0, 1047.0),
    strikeJingle: {
      notes: [294.0, 440.0, 587.0, 698.0, 1047.0, 698.0, 587.0, 440.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sawtooth",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [294.0, 523.0, 698.0, 1047.0, 698.0, 523.0, 294.0, 440.0, 587.0, 880.0, 1047.0, 880.0, 587.0, 440.0, 294.0, 523.0, 698.0, 1047.0, 349.0, 1047.0, 698.0, 523.0, 294.0, 440.0, 587.0, 698.0, 1047.0, 349.0, 1047.0, 698.0, 587.0, 440.0],
      durs: [0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.42],
      wave: "sawtooth",
    },
    missJingle: {
      notes: [523.0, 440.0, 349.0, 294.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [294.0, 523.0, 698.0, 1047.0, 698.0, 523.0, 294.0, 440.0, 587.0, 880.0, 1047.0, 880.0, 587.0, 440.0, 294.0, 523.0],
      bass: [147.0, 261.5, 349.0, 523.5, 349.0, 261.5, 147.0, 220.0, 293.5, 440.0, 523.5, 440.0, 293.5, 220.0, 147.0, 261.5],
      stepMs: 190,
      wave: "sawtooth",
    },
    sfx: {
      strike: "cyber-neon_strike",
      spare: "cyber-neon_spare",
      miss: "cyber-neon_miss",
      foul: "cyber-neon_foul",
    },
  },
};
export default cyber_neon_theme;
