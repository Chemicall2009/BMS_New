/**
 * ═══ ТЕМА BoWSys v5.33+ · «Mortal Kombat» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри этого файла:
 * 8 бойцов с векторными портретами, огонь и клинки арены,
 * легендарный стартовый трек и гонг Mortal Kombat прямо в блоке audio, пиндек и индикатор шаров.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

export const MORTAL_KOMBAT_CAST: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  scorpion: {
    name: "Скорпион",
    role: "Ниндзя преисподней",
    emoji: "🔥",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#140505" stroke="#f59e0b" stroke-width="4"/>
      <path d="M26 112 L36 80 L84 80 L94 112 Z" fill="#09090b" stroke="#facc15" stroke-width="2.5"/>
      <polygon points="44,80 60,104 76,80" fill="#facc15"/>
      <path d="M40 38 C42 22 78 22 80 38 V66 C80 76 68 80 60 80 C52 80 40 76 40 66 Z" fill="#09090b"/>
      <rect x="44" y="42" width="32" height="14" rx="4" fill="#fed7aa"/>
      <polygon points="46,48 56,50 46,52" fill="#ffffff"/>
      <polygon points="74,48 64,50 74,52" fill="#ffffff"/>
      <path d="M42 56 H78 L72 76 H48 Z" fill="#facc15" stroke="#09090b" stroke-width="2"/>
    </svg>`),
  },
  subzero: {
    name: "Саб-Зиро",
    role: "Мастер льда",
    emoji: "❄️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#081230" stroke="#38bdf8" stroke-width="4"/>
      <path d="M26 112 L36 80 L84 80 L94 112 Z" fill="#09090b" stroke="#38bdf8" stroke-width="2.5"/>
      <polygon points="44,80 60,104 76,80" fill="#0284c7"/>
      <path d="M40 38 C42 22 78 22 80 38 V66 C80 76 68 80 60 80 C52 80 40 76 40 66 Z" fill="#09090b"/>
      <rect x="44" y="42" width="32" height="14" rx="4" fill="#fed7aa"/>
      <polygon points="46,48 56,50 46,52" fill="#bae6fd"/>
      <polygon points="74,48 64,50 74,52" fill="#bae6fd"/>
      <path d="M42 56 H78 L72 76 H48 Z" fill="#0284c7" stroke="#09090b" stroke-width="2"/>
    </svg>`),
  },
  raiden: {
    name: "Рейден",
    role: "Бог грома",
    emoji: "⚡",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#0f172a" stroke="#60a5fa" stroke-width="4"/>
      <path d="M26 112 L36 80 L84 80 L94 112 Z" fill="#f8fafc" stroke="#2563eb" stroke-width="2.5"/>
      <rect x="45" y="42" width="30" height="36" rx="12" fill="#fed7aa" stroke="#09090b" stroke-width="2"/>
      <polygon points="18,44 60,16 102,44" fill="#fde68a" stroke="#78350f" stroke-width="2.5"/>
      <circle cx="53" cy="54" r="3.5" fill="#38bdf8"/>
      <circle cx="67" cy="54" r="3.5" fill="#38bdf8"/>
    </svg>`),
  },
  liukang: {
    name: "Лю Кан",
    role: "Чемпион турнира",
    emoji: "🐉",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#450a0a" stroke="#ef4444" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#fed7aa" stroke="#09090b" stroke-width="2"/>
      <path d="M36 62 C36 24 84 24 84 62 Z" fill="#09090b"/>
      <rect x="45" y="38" width="30" height="40" rx="14" fill="#fed7aa" stroke="#09090b" stroke-width="2"/>
      <rect x="43" y="38" width="34" height="7" rx="2" fill="#dc2626"/>
      <circle cx="53" cy="52" r="3" fill="#09090b"/>
      <circle cx="67" cy="52" r="3" fill="#09090b"/>
      <path d="M53 67 H67" stroke="#09090b" stroke-width="2.5"/>
    </svg>`),
  },
  kitana: {
    name: "Китана",
    role: "Принцесса Эдении",
    emoji: "🪭",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1e3a8a" stroke="#60a5fa" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#2563eb" stroke="#ffffff" stroke-width="2"/>
      <path d="M36 68 C36 24 84 24 84 68 Z" fill="#09090b"/>
      <rect x="45" y="38" width="30" height="40" rx="14" fill="#fed7aa" stroke="#09090b" stroke-width="2"/>
      <path d="M45 58 H75 L70 76 H50 Z" fill="#2563eb" stroke="#09090b" stroke-width="1.8"/>
      <circle cx="53" cy="50" r="3" fill="#09090b"/>
      <circle cx="67" cy="50" r="3" fill="#09090b"/>
    </svg>`),
  },
  johnny: {
    name: "Джонни Кейдж",
    role: "Звезда арены",
    emoji: "🕶️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#18181b" stroke="#f59e0b" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#fed7aa" stroke="#09090b" stroke-width="2"/>
      <rect x="45" y="36" width="30" height="42" rx="14" fill="#fed7aa" stroke="#09090b" stroke-width="2"/>
      <path d="M42 38 C44 22 76 22 78 38 Z" fill="#78350f"/>
      <rect x="44" y="46" width="32" height="9" rx="2" fill="#09090b"/>
      <path d="M51 67 Q60 73 69 67" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  shaokahn: {
    name: "Шао Кан",
    role: "Император",
    emoji: "💀",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#450a0a" stroke="#dc2626" stroke-width="4"/>
      <polygon points="36,42 22,22 44,34" fill="#e2e8f0" stroke="#09090b" stroke-width="2"/>
      <polygon points="84,42 98,22 76,34" fill="#e2e8f0" stroke="#09090b" stroke-width="2"/>
      <path d="M38 46 C40 24 80 24 82 46 L76 78 H44 Z" fill="#64748b" stroke="#09090b" stroke-width="2.5"/>
      <circle cx="51" cy="52" r="4" fill="#ef4444"/>
      <circle cx="69" cy="52" r="4" fill="#ef4444"/>
      <path d="M48 68 H72" stroke="#09090b" stroke-width="3"/>
    </svg>`),
  },
  goro: {
    name: "Горо",
    role: "Принц шоканов",
    emoji: "💪",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#422006" stroke="#f59e0b" stroke-width="4"/>
      <ellipse cx="60" cy="62" rx="30" ry="26" fill="#d97706" stroke="#09090b" stroke-width="2.5"/>
      <path d="M52 36 L60 16 L68 36 Z" fill="#09090b"/>
      <circle cx="50" cy="54" r="4" fill="#ef4444"/>
      <circle cx="70" cy="54" r="4" fill="#ef4444"/>
      <path d="M48 70 Q60 66 72 70" fill="none" stroke="#09090b" stroke-width="3"/>
    </svg>`),
  },
};

const mortal_kombat_theme: ThemePlugin = {
  id: "mortal-kombat",
  name: "Mortal Kombat",
  category: "games",
  genre: "Файтинг",
  styleLabel: "ULTRA+",
  emoji: "🐉",
  previewBg: "linear-gradient(135deg,#090505 0%,#991b1b 55%,#f59e0b 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#090404] via-[#260707] to-[#120704]",
    headerBg: "bg-[#140505]/95 text-amber-100 border-b-2 border-red-600",
    accent: "bg-gradient-to-r from-red-600 to-amber-500",
    accentText: "text-amber-400",
    cardBg: "bg-[#1a0707]/90",
    cardBorder: "border-red-600/55 border-2",
    textPrimary: "text-amber-50",
    textSecondary: "text-red-300/85",
    tableHeaderBg: "bg-red-600/20",
    tableRowHover: "hover:bg-amber-500/15",
    tableRowActive: "bg-red-600/25 border-l-4 border-amber-400",
    timerBg: "bg-red-600",
    timerBorder: "border-amber-300",
    timerText: "text-white",
    tickerBg: "bg-[#2b0808]",
    tickerText: "text-amber-300",
    glowColor: "rgba(220,38,38,0.28)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--mortal-kombat",
    customCss: [
      ".tv-theme-mortal-kombat{background:#090404}",
      ".tv-theme-mortal-kombat td[data-active-frame=\"true\"]{background:rgba(220,38,38,.18);box-shadow:inset 0 0 0 1.5px rgba(245,158,11,.7)}",
      ".tv-theme-mortal-kombat [data-pin-state=\"fallen\"]{animation:mkPinBurn .45s ease-out 1}",
      ".tv-theme-fx--mortal-kombat{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-fx--mortal-kombat{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-fx--mortal-kombat{border:3px solid rgba(220,38,38,.55)}",
      "[data-quality=\"3\"] .tv-theme-fx--mortal-kombat{border:3px solid rgba(245,158,11,.65);background-image:radial-gradient(3px 14px at 18% 24%,#f59e0b 55%,#dc2626 75%,transparent),radial-gradient(3px 14px at 54% 68%,#ef4444 55%,#991b1b 75%,transparent),radial-gradient(3px 12px at 84% 32%,#fbbf24 55%,#ea580c 75%,transparent);background-size:256px 256px;opacity:.45}",
      "[data-quality=\"4\"] .tv-theme-fx--mortal-kombat,[data-quality=\"5\"] .tv-theme-fx--mortal-kombat,[data-quality=\"6\"] .tv-theme-fx--mortal-kombat{border:3px solid rgba(239,68,68,.85);background-image:radial-gradient(3.5px 18px at 14% 20%,#fef08a 28%,#ef4444 70%,transparent 78%),radial-gradient(3.5px 18px at 46% 68%,#fff 28%,#f59e0b 70%,transparent 78%),radial-gradient(3px 16px at 78% 28%,#fde047 32%,#dc2626 72%,transparent 80%),radial-gradient(3px 16px at 88% 78%,#fb923c 35%,#b91c1c 72%,transparent 80%);background-size:256px 256px;opacity:.48}",
      "[data-quality=\"4\"] .tv-theme-fx--mortal-kombat::before,[data-quality=\"5\"] .tv-theme-fx--mortal-kombat::before,[data-quality=\"6\"] .tv-theme-fx--mortal-kombat::before{content:\"\";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(4px 26px at 10% 18%,#fff 22%,#f59e0b 55%,#dc2626 78%,transparent),radial-gradient(3.5px 22px at 28% 58%,#fef08a 25%,#ef4444 65%,transparent 80%),radial-gradient(4.5px 28px at 46% 28%,#fff 22%,#fbbf24 55%,#b91c1c 78%,transparent),radial-gradient(3.5px 22px at 64% 74%,#fde047 25%,#ea580c 65%,transparent 80%),radial-gradient(4px 26px at 80% 22%,#fff 22%,#f59e0b 55%,#dc2626 78%,transparent),radial-gradient(3.5px 20px at 92% 62%,#fef08a 25%,#ef4444 65%,transparent 80%);background-size:256px 256px;opacity:.65;animation:mkFlame 3.2s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-fx--mortal-kombat,[data-quality=\"6\"] .tv-theme-fx--mortal-kombat{border:4px solid #f59e0b}",
      "[data-quality=\"5\"] .tv-theme-fx--mortal-kombat::after,[data-quality=\"6\"] .tv-theme-fx--mortal-kombat::after{content:\"\";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(26px 2.5px at 14% 24%,#fff 25%,#f59e0b 65%,transparent 76%),radial-gradient(24px 2.5px at 32% 68%,#fef08a 28%,#ef4444 68%,transparent 78%),radial-gradient(28px 3px at 50% 18%,#fff 25%,#dc2626 65%,transparent 76%),radial-gradient(24px 2.5px at 68% 62%,#fde047 28%,#f97316 68%,transparent 78%),radial-gradient(26px 2.5px at 84% 30%,#fff 25%,#f59e0b 65%,transparent 76%),radial-gradient(22px 2px at 94% 78%,#fef08a 28%,#ef4444 68%,transparent 78%);background-size:256px 256px;opacity:.55;animation:mkClaws 3.6s linear infinite}",
      "[data-quality=\"4\"].tv-theme-mortal-kombat::after,[data-quality=\"5\"].tv-theme-mortal-kombat::after,[data-quality=\"6\"].tv-theme-mortal-kombat::after{content:\"🐉 ДОБИВАЙ! · FATALITY! 🔥\";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#7f1d1d,#dc2626,#d97706);border:2px solid #fde047;color:#fef3c7;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:mkBanner 18s ease-in-out infinite}",
      "@keyframes mkFlame{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes mkClaws{0%{transform:translate3d(-64px,32px,0)}100%{transform:translate3d(0,-32px,0)}}",
      "@keyframes mkBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}",
      "@keyframes mkPinBurn{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-6px,0) rotate(16deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.38}}",
    ].join("\n"),
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#090404] via-[#260707] to-[#120704]",
    textClass: "text-amber-400",
    ballClass: "bg-red-600/20 border-2 border-amber-400/60",
    emoji: "🐉",
    phase2: "ИСПЫТАЙ СВОЮ СИЛУ!",
    cta: "Покажи сокрушительный удар!",
  },

  standby: { color: "#dc2626", rgb: "220,38,38", second: "#f59e0b", gradient: "from-red-600 via-orange-600 to-amber-400" },

  welcome: {
    title: "ИСПЫТАЙ СВОЮ СИЛУ · РАУНД 1 — В БОЙ!",
    subtitle: "Арена огня открыта · Покажи сокрушительное комбо!",
    badge: "🐉 MORTAL KOMBAT",
    borderColor: "#dc2626",
    glowColor: "rgba(245,158,11,0.75)",
    emojis: ["🐉", "🔥", "⚔️", "💀"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#090404] via-[#260707] to-[#120704]",
    trophy: "🐉",
    title: "ЧИСТАЯ ПОБЕДА!",
    subtitle: "ЧИСТАЯ ПОБЕДА В СМЕРТЕЛЬНОЙ БИТВЕ!",
    winnerBadge: "🐉 ЧЕМПИОН ТУРНИРА",
    titleClass: "text-amber-400",
  },

  banners: {
    border: "#dc2626",
    glow: "rgba(245,158,11,0.75)",
    badge: "🐉 Mortal Kombat ULTRA+",
    anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#140505] via-[#7f1d1d] to-[#92400e]",
      border: "border-amber-400",
      text: "text-amber-100",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🐉", "🔥", "⚔️", "💀", "💥"],
      DOUBLE: ["🔥", "🔥", "🐉"],
      TRIPLE: ["🐉", "🔥", "⚔️", "⚡"],
      TURKEY: ["👑", "🐉", "🔥", "💀", "⚔️"],
      QUAD: ["🐉", "👑", "🔥", "⚔️"],
      FIVE_PLUS: ["⚡", "👑", "🐉", "🔥"],
      PERFECT: ["👑", "🐉", "🔥", "🏆", "💀"],
      SPARE: ["⚔️", "🔥", "✨", "🐉"],
      SPLIT: ["🔀", "🔥", "🐉"],
      FOUL: ["💀", "⚠️", "🔥"],
      GUTTER: ["💨", "🔥", "🐉"],
      MISS: ["🌫️", "💨", "🐉"],
      PLAYER_JOINED: ["🐉", "🔥", "⚔️", "✨"],
      PLAYER_LEFT: ["👋", "🐉", "🔥"],
      PLAYER_ELIMINATED: ["💀", "🐉", "🔥"],
      PLAYER_LIFE_LOST: ["💔", "🔥", "⚠️"],
      _any: ["🐉", "🔥", "⚔️"],
    },
    phrases: {
      good: [
        "СКОРПИОН: СОКРУШИТЕЛЬНЫЙ СТРАЙК ОТ {NAME}! GET OVER HERE!",
        "ЛЮ КАН: ЧИСТАЯ ПОБЕДА, {NAME}! ДУХ ДРАКОНА С ТОБОЙ!",
        "РЕЙДЕН: ГРОМОВОЙ УДАР МОЛНИИ ОТ {NAME}!",
        "ШАО КАН: ПРЕВОСХОДНО, {NAME}! НАСТОЯЩАЯ СИЛА!",
      ],
      bad: [
        "САБ-ЗИРО: ХЛАДНОКРОВИЕ ПОМОЖЕТ В СЛЕДУЮЩЕМ РАУНДЕ, {NAME}!",
        "РЕЙДЕН: СОБЕРИСЬ И ДОБЕЙ КЕГЛИ, {NAME}!",
        "КИТАНА: ТОЧНОСТЬ И ГРАЦИЯ ПРИНЕСУТ ТЕБЕ ПОБЕДУ, {NAME}!",
      ],
      welcome: [
        "ШАО КАН: НОВЫЙ БОЕЦ ВЫХОДИТ НА АРЕНУ — {NAME}!",
        "ДЖОННИ КЕЙДЖ: ВЫБОР БОЙЦА: {NAME}!",
      ],
      farewell: [
        "ЛЮ КАН: ДОСТОЙНАЯ БИТВА, {NAME} · ДО ВСТРЕЧИ НА АРЕНЕ!",
        "РЕЙДЕН: ПОЕДИНОК ДЛЯ {NAME} ЗАВЕРШЁН!",
      ],
      eliminated: [
        "ШАО КАН: НОКАУТ! {NAME} ВЫБЫВАЕТ ИЗ ТУРНИРА!",
        "ГОРО: РЕШАЮЩИЙ УДАР! {NAME} ПОКИДАЕТ АРЕНУ!",
      ],
    },
  },

  mascots: [
    {
      name: MORTAL_KOMBAT_CAST.scorpion.name,
      role: MORTAL_KOMBAT_CAST.scorpion.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🔥",
      anim: "pulse",
      quotes: ["СОКРУШИТЕЛЬНЫЙ СТРАЙК ЖДЁТ ТЕБЯ, {NAME}!", "Огонь преисподней сметёт все 10 кеглей!"],
    },
    {
      name: MORTAL_KOMBAT_CAST.subzero.name,
      role: MORTAL_KOMBAT_CAST.subzero.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "❄️",
      anim: "patrol",
      quotes: ["Ледяное спокойствие и точный выстрел, {NAME}!"],
    },
    {
      name: MORTAL_KOMBAT_CAST.raiden.name,
      role: MORTAL_KOMBAT_CAST.raiden.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "⚡",
      anim: "float",
      quotes: ["Испытай силу грома и молнии в этом броске, {NAME}!"],
    },
    {
      name: MORTAL_KOMBAT_CAST.liukang.name,
      role: MORTAL_KOMBAT_CAST.liukang.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🐉",
      anim: "jump-spin",
      quotes: ["РАУНД 1 — В БОЙ, {NAME}! Покажи удар дракона!"],
    },
    {
      name: MORTAL_KOMBAT_CAST.kitana.name,
      role: MORTAL_KOMBAT_CAST.kitana.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🪭",
      anim: "sway",
      quotes: ["Изящный бросок принесёт чистую победу, {NAME}!"],
    },
    {
      name: MORTAL_KOMBAT_CAST.johnny.name,
      role: MORTAL_KOMBAT_CAST.johnny.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🕶️",
      anim: "bounce",
      quotes: ["Сделай это красиво для камер, {NAME}!"],
    },
    {
      name: MORTAL_KOMBAT_CAST.shaokahn.name,
      role: MORTAL_KOMBAT_CAST.shaokahn.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "💀",
      anim: "wobble",
      quotes: ["Покажи мне настоящую мощь на арене, {NAME}!"],
    },
    {
      name: MORTAL_KOMBAT_CAST.goro.name,
      role: MORTAL_KOMBAT_CAST.goro.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "💪",
      anim: "patrol",
      quotes: ["Сокруши пирамиду кеглей одним ударом!"],
    },
  ],

  ballIndicator: {
    style: "mk-dragon",
    custom: {
      frameBg: "bg-[#140505]/95",
      frameBorder: "border-red-600",
      closedCls: "bg-gradient-to-br from-red-600 to-amber-500 border-amber-200 text-white scale-105",
      missCls: "bg-stone-950 border-red-950 text-red-400",
      aimCls: "bg-[#450a0a] border-amber-400 text-amber-300 animate-pulse",
      readyCls: "bg-[#090404] border-red-700/50 text-red-200/55",
      bonusCls: "bg-gradient-to-br from-amber-400 via-red-600 to-amber-500 border-white text-slate-950 scale-105",
      closedIcon: "🔥",
      missIcon: "💀",
      aimIcon: "🎯",
      ball1Icon: "🔥",
      ball2Icon: "⚔️",
      bonusIcon: "🐉",
      label: "🐉 KOMBAT",
      labelColor: "text-amber-400",
      shape: "rounded-xl",
    },
  },

  pinDeck: {
    standFill: "#fef3c7",
    standStroke: "#dc2626",
    stripeColor: "#f59e0b",
    numberColor: "#450a0a",
    fallenFill: "#1c1917",
    fallenStroke: "#dc2626",
    fallenNumberColor: "#fca5a5",
    deckBorder: "rgba(220,38,38,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(220,38,38,0.35), rgba(245,158,11,0.38))",
    strikeText: "🐉 СОКРУШИТЕЛЬНЫЙ СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "sawtooth",
    subWave: "triangle",
    fx: "mk_gong",
    reverbMix: 0.30,
    rhythmStyle: "action",
    tempoBpm: 120,
    scale: Array.of(220.0, 246.94, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25),
    
    // Легендарный стартовый трек (Techno Syndrome vibe)
    strikeJingle: {
      notes: [
        220.0, 220.0, 261.63, 220.0, 293.66, 220.0, 329.63, 293.66, 
        261.63, 261.63, 329.63, 261.63, 392.0, 261.63, 329.63, 440.0,
      ],
      durs: [
        0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.12, 0.12,
        0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.13, 0.38,
      ],
      wave: "sawtooth",
      subWave: "sawtooth",
    },

    // Полноценная 8-секундная тема приветствия (Welcome Jingle)
    welcomeJingle: {
      notes: [
        // Часть 1: Напряжение (Low Riff)
        220.0, 220.0, 261.63, 220.0, 293.66, 220.0, 329.63, 293.66,
        220.0, 220.0, 261.63, 220.0, 293.66, 220.0, 329.63, 293.66,
        // Часть 2: Нарастание (Build-up)
        261.63, 261.63, 329.63, 261.63, 392.0, 261.63, 329.63, 261.63,
        261.63, 261.63, 329.63, 261.63, 392.0, 261.63, 329.63, 261.63,
        // Часть 3: Кульминация (High Energy)
        196.0, 196.0, 246.94, 196.0, 261.63, 196.0, 293.66, 261.63,
        196.0, 196.0, 246.94, 196.0, 261.63, 196.0, 293.66, 261.63,
        174.61, 174.61, 220.0, 174.61, 261.63, 174.61, 261.63, 246.94,
        // Финал: Гонг (The Gong)
        220.0, 220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 440.0,
      ],
      durs: Array(63).fill(0.125).concat([0.45]), // Ровные доли + длинный финал
      wave: "sawtooth",
    },

    missJingle: {
      notes: [293.66, 261.63, 246.94, 220.0, 146.83, 110.0],
      durs: [0.11, 0.11, 0.11, 0.13, 0.16, 0.34],
      wave: "sawtooth",
    },

    bgLoop: {
      notes: [
        220.0, 220.0, 261.63, 220.0, 293.66, 220.0, 329.63, 293.66,
        261.63, 261.63, 329.63, 261.63, 392.0, 261.63, 329.63, 261.63,
      ],
      bass: [
        110.0, 110.0, 110.0, 110.0, 146.83, 146.83, 110.0, 110.0,
        130.81, 130.81, 130.81, 130.81, 196.0, 196.0, 130.81, 130.81,
      ],
      stepMs: 205,
      wave: "sawtooth",
    },

    sfx: {
      strike: "mk_gong_strike",
      spare: "scorpion_spear",
      miss: "subzero_freeze",
      foul: "shao_laugh",
    },
  },
};

export default mortal_kombat_theme;
