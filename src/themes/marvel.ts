/**
 * Тема: Мстители: Арена (marvel) — AVENGERS BOWLING ARENA
 * Все 11 компонентов самодостаточны внутри этого файла:
 * 10 супергероев с векторными портретами, голограмма Старка, молнии Тора,
 * универсальный индикатор шаров style: "custom", пиндек и героический звук.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

export const MARVEL_CAST: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  ironman: {
    name: "Железный человек",
    role: "Гений и миллиардер",
    emoji: "🦾",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#450a0a" stroke="#facc15" stroke-width="4"/>
      <path d="M26 112 C30 86 44 82 60 82 C76 82 90 86 94 112 Z" fill="#dc2626" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="60" cy="96" r="8" fill="#38bdf8" stroke="#ffffff" stroke-width="2"/>
      <rect x="42" y="24" width="36" height="54" rx="16" fill="#dc2626" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M46 34 L54 40 L66 40 L74 34 L72 68 L64 74 L56 74 L48 68 Z" fill="#facc15" stroke="#0f172a" stroke-width="2"/>
      <rect x="48" y="48" width="10" height="4" rx="1.5" fill="#e0f2fe"/>
      <rect x="62" y="48" width="10" height="4" rx="1.5" fill="#e0f2fe"/>
      <line x1="53" y1="66" x2="67" y2="66" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  cap: {
    name: "Капитан Америка",
    role: "Лидер Мстителей",
    emoji: "🛡️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1e3a8a" stroke="#38bdf8" stroke-width="4"/>
      <path d="M26 112 C30 86 44 82 60 82 C76 82 90 86 94 112 Z" fill="#1d4ed8" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="44" y="26" width="32" height="52" rx="15" fill="#1d4ed8" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M45 54 H75 V66 C75 74 68 78 60 78 C52 78 45 74 45 66 Z" fill="#fed7aa"/>
      <text x="60" y="40" text-anchor="middle" font-size="13" font-weight="900" fill="#ffffff" font-family="sans-serif">A</text>
      <circle cx="53" cy="49" r="3" fill="#ffffff"/>
      <circle cx="67" cy="49" r="3" fill="#ffffff"/>
      <path d="M53 68 Q60 72 67 68" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="24" cy="78" r="14" fill="#dc2626" stroke="#ffffff" stroke-width="2.5"/>
      <circle cx="24" cy="78" r="8" fill="#1d4ed8" stroke="#ffffff" stroke-width="2"/>
    </svg>`),
  },
  thor: {
    name: "Тор",
    role: "Бог грома",
    emoji: "⚡",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#0f172a" stroke="#38bdf8" stroke-width="4"/>
      <path d="M24 112 L34 80 L86 80 L96 112 Z" fill="#dc2626"/>
      <path d="M32 112 C36 86 46 82 60 82 C74 82 84 86 88 112 Z" fill="#1e293b" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M36 68 L40 28 C40 16 80 16 80 28 L84 68 Z" fill="#facc15" stroke="#0f172a" stroke-width="2"/>
      <rect x="45" y="34" width="30" height="44" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="53" cy="48" r="3.5" fill="#38bdf8"/>
      <circle cx="67" cy="48" r="3.5" fill="#38bdf8"/>
      <path d="M47 62 C52 74 68 74 73 62" fill="#eab308" stroke="#0f172a" stroke-width="2"/>
    </svg>`),
  },
  hulk: {
    name: "Халк",
    role: "Несокрушимая мощь",
    emoji: "💚",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#052e16" stroke="#22c55e" stroke-width="4"/>
      <path d="M20 112 C24 82 40 78 60 78 C80 78 96 82 100 112 Z" fill="#16a34a" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="40" y="28" width="40" height="50" rx="12" fill="#22c55e" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M38 38 L44 20 L60 24 L76 20 L82 38 Z" fill="#0f172a"/>
      <line x1="48" y1="45" x2="57" y2="48" stroke="#0f172a" stroke-width="3"/>
      <line x1="72" y1="45" x2="63" y2="48" stroke="#0f172a" stroke-width="3"/>
      <circle cx="52" cy="51" r="3" fill="#ffffff"/>
      <circle cx="68" cy="51" r="3" fill="#ffffff"/>
      <rect x="48" y="62" width="24" height="8" rx="2" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
    </svg>`),
  },
  spiderman: {
    name: "Человек-паук",
    role: "Дружелюбный сосед",
    emoji: "🕸️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#7f1d1d" stroke="#ef4444" stroke-width="4"/>
      <path d="M28 112 C32 86 44 82 60 82 C76 82 88 86 92 112 Z" fill="#dc2626" stroke="#1d4ed8" stroke-width="4"/>
      <ellipse cx="60" cy="50" rx="20" ry="26" fill="#dc2626" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M44 46 Q52 40 57 52 Q49 56 44 46 Z" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M76 46 Q68 40 63 52 Q71 56 76 46 Z" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>
    </svg>`),
  },
  widow: {
    name: "Чёрная Вдова",
    role: "Мастер точности",
    emoji: "🕷️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#18181b" stroke="#f43f5e" stroke-width="4"/>
      <path d="M30 112 C34 86 44 82 60 82 C76 82 86 86 90 112 Z" fill="#09090b" stroke="#f43f5e" stroke-width="2"/>
      <path d="M36 68 C36 28 84 28 84 68 Z" fill="#dc2626"/>
      <rect x="45" y="36" width="30" height="42" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="53" cy="50" r="3.5" fill="#10b981"/>
      <circle cx="67" cy="50" r="3.5" fill="#10b981"/>
      <path d="M52 67 Q60 72 68 67" fill="none" stroke="#e11d48" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  strange: {
    name: "Доктор Стрэндж",
    role: "Верховный маг",
    emoji: "🔮",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#311042" stroke="#f59e0b" stroke-width="4"/>
      <path d="M22 112 L34 76 L86 76 L98 112 Z" fill="#dc2626" stroke="#facc15" stroke-width="2"/>
      <path d="M34 112 C38 86 46 82 60 82 C74 82 82 86 86 112 Z" fill="#1d4ed8"/>
      <rect x="45" y="34" width="30" height="44" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M42 40 C44 24 76 24 78 40 Z" fill="#1e293b"/>
      <circle cx="53" cy="50" r="3" fill="#0f172a"/>
      <circle cx="67" cy="50" r="3" fill="#0f172a"/>
      <path d="M54 68 L60 72 L66 68" fill="none" stroke="#0f172a" stroke-width="2.2"/>
    </svg>`),
  },
  panther: {
    name: "Чёрная Пантера",
    role: "Король Ваканды",
    emoji: "🐾",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1e1b4b" stroke="#a855f7" stroke-width="4"/>
      <path d="M28 112 C32 86 44 82 60 82 C76 82 88 86 92 112 Z" fill="#09090b" stroke="#a855f7" stroke-width="2.5"/>
      <polygon points="44,32 48,18 54,30" fill="#09090b" stroke="#a855f7" stroke-width="2"/>
      <polygon points="76,32 72,18 66,30" fill="#09090b" stroke="#a855f7" stroke-width="2"/>
      <rect x="43" y="28" width="34" height="48" rx="16" fill="#09090b" stroke="#a855f7" stroke-width="2.5"/>
      <path d="M48 48 L56 51 L48 53 Z" fill="#e9d5ff"/>
      <path d="M72 48 L64 51 L72 53 Z" fill="#e9d5ff"/>
    </svg>`),
  },
  deadpool: {
    name: "Дэдпул",
    role: "Максимум усилий",
    emoji: "⚔️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#450a0a" stroke="#ef4444" stroke-width="4"/>
      <path d="M28 112 C32 86 44 82 60 82 C76 82 88 86 92 112 Z" fill="#b91c1c" stroke="#0f172a" stroke-width="2.5"/>
      <ellipse cx="60" cy="50" rx="20" ry="25" fill="#dc2626" stroke="#0f172a" stroke-width="2.5"/>
      <ellipse cx="51" cy="49" rx="6" ry="9" fill="#09090b"/>
      <ellipse cx="69" cy="49" rx="6" ry="9" fill="#09090b"/>
      <ellipse cx="51" cy="49" rx="3.5" ry="2" fill="#ffffff"/>
      <ellipse cx="69" cy="49" rx="3.5" ry="2" fill="#ffffff"/>
    </svg>`),
  },
  groot: {
    name: "Грут",
    role: "Я есть Грут!",
    emoji: "🌱",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#14532d" stroke="#84cc16" stroke-width="4"/>
      <path d="M32 112 C36 86 46 82 60 82 C74 82 84 86 88 112 Z" fill="#78350f" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M44 82 L42 30 L48 20 L54 30 L60 18 L66 30 L72 20 L78 30 L76 82 Z" fill="#92400e" stroke="#0f172a" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="52" cy="52" r="5" fill="#09090b"/>
      <circle cx="68" cy="52" r="5" fill="#09090b"/>
      <circle cx="53" cy="50" r="1.5" fill="#ffffff"/>
      <circle cx="69" cy="50" r="1.5" fill="#ffffff"/>
      <path d="M53 66 Q60 72 67 66" fill="none" stroke="#09090b" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M60 18 Q68 10 74 16 Q66 22 60 18 Z" fill="#84cc16"/>
    </svg>`),
  },
};

const marvel_theme: ThemePlugin = {
  id: "marvel",
  name: "Мстители: Арена",
  category: "movies",
  genre: "Супергерои",
  styleLabel: "ULTRA+",
  emoji: "🛡️",
  previewBg: "linear-gradient(135deg, #060b19 0%, #991b1b 50%, #38bdf8 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#09090b] via-[#18181b] to-[#270909]",
    headerBg: "bg-[#09090b]/95 border-b-2 border-[#dc2626]",
    accent: "bg-gradient-to-r from-[#dc2626] via-[#f59e0b] to-[#dc2626]",
    accentText: "text-[#f59e0b]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#121215]/92",
    cardBorder: "border-2 border-[#f59e0b]/45",
    textPrimary: "text-white",
    textSecondary: "text-[#fcd34d]",
    tableHeaderBg: "bg-[#09090b]/95",
    tableRowHover: "hover:bg-[#dc2626]/12",
    tableRowActive: "bg-gradient-to-r from-[#dc2626]/28 via-[#f59e0b]/18 to-[#7f1d1d]/22",
    timerBg: "bg-[#991b1b]",
    timerBorder: "border-2 border-[#facc15]",
    timerText: "text-white",
    tickerBg: "bg-[#09090b]",
    tickerText: "text-[#f59e0b]",
    glowColor: "rgba(220,38,38,0.34)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--marvel",
    customCss: [
      ".tv-theme-marvel{background:radial-gradient(circle at 82% 16%,rgba(220,38,38,.22),transparent 45%),radial-gradient(circle at 16% 84%,rgba(245,158,11,.16),transparent 45%),radial-gradient(rgba(255,255,255,.04) 1px,transparent 1px) 0 0/16px 16px,#09090b}",
      ".tv-theme-marvel td[data-active-frame=\"true\"]{background:rgba(220,38,38,.25);box-shadow:inset 0 0 0 2px #f59e0b}",
      ".tv-theme-marvel [data-pin-state=\"fallen\"]{animation:mrvComicImpact .42s ease-out 1}",
      ".tv-theme-fx--marvel{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-fx--marvel{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-fx--marvel{border:3px solid #dc2626}",
      "[data-quality=\"3\"] .tv-theme-fx--marvel,[data-quality=\"4\"] .tv-theme-fx--marvel,[data-quality=\"5\"] .tv-theme-fx--marvel,[data-quality=\"6\"] .tv-theme-fx--marvel{border:3px solid #f59e0b;background-image:radial-gradient(circle 5px at 14% 22%,#a855f7 60%,transparent 76%),radial-gradient(circle 5px at 32% 76%,#3b82f6 60%,transparent 76%),radial-gradient(circle 5px at 52% 28%,#ef4444 60%,transparent 76%),radial-gradient(circle 5px at 70% 80%,#f97316 60%,transparent 76%),radial-gradient(circle 5px at 84% 24%,#22c55e 60%,transparent 76%),radial-gradient(circle 5px at 92% 64%,#facc15 60%,transparent 76%);background-size:256px 256px;opacity:.58}",
      "[data-quality=\"4\"] .tv-theme-fx--marvel::before,[data-quality=\"5\"] .tv-theme-fx--marvel::before,[data-quality=\"6\"] .tv-theme-fx--marvel::before{content:\"\";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(12px 12px at 22% 30%,rgba(245,158,11,.45) 45%,transparent 70%),radial-gradient(14px 14px at 68% 68%,rgba(220,38,38,.45) 45%,transparent 70%),radial-gradient(10px 10px at 82% 25%,rgba(250,204,21,.45) 45%,transparent 70%);background-size:256px 256px;opacity:.62;animation:mrvComicPulse 5.6s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-fx--marvel::after,[data-quality=\"6\"] .tv-theme-fx--marvel::after{content:\"\";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 12px at 25% 40%,transparent 52%,#38bdf8 62%,transparent 74%),radial-gradient(circle 12px at 75% 60%,transparent 52%,#f59e0b 62%,transparent 74%);background-size:256px 256px;opacity:.52;animation:mrvReactorDrift 6.8s linear infinite}",
      "[data-quality=\"4\"].tv-theme-marvel::after,[data-quality=\"5\"].tv-theme-marvel::after,[data-quality=\"6\"].tv-theme-marvel::after{content:\"🛡️ AVENGERS · МСТИТЕЛИ, ОБЩИЙ СБОР!\";position:absolute;top:68px;right:22px;z-index:45;pointer-events:none;padding:6px 18px;border-radius:6px;background:linear-gradient(90deg,#7f1d1d,#dc2626,#7f1d1d);border:2px solid #facc15;color:#fef08a;font-size:13px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;box-shadow:0 0 24px rgba(220,38,38,.7);transform:translate3d(0,0,0);backface-visibility:hidden;will-change:opacity,transform;animation:mrvShieldFlash 8s ease-in-out infinite}",
      "@keyframes mrvComicPulse{0%{transform:translate3d(-64px,-64px,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes mrvReactorDrift{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes mrvShieldFlash{0%,100%{opacity:.88;transform:translate3d(0,0,0) scale(1)}50%{opacity:1;transform:translate3d(0,-2px,0) scale(1.03)}}",
      "@keyframes mrvComicImpact{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(8px,-8px,0) rotate(24deg) scale(.88);opacity:.85}100%{transform:translate3d(0,0,0) rotate(16deg) scale(.75);opacity:.38}}",
    ].join("\n"),
  },

  idle: {
    bgClass: "bg-[#060b19]",
    textClass: "text-[#facc15] font-sans font-black tracking-wider",
    ballClass: "bg-[#dc2626]/30 border-2 border-[#38bdf8]",
    emoji: "🛡️",
    phase2: "МСТИТЕЛИ, ОБЩИЙ СБОР!",
    cta: "РЕАКТОР ЗАРЯЖЕН — В БОЙ ЗА СТРАЙКАМИ!",
  },

  standby: {
    color: "#38bdf8",
    rgb: "56,189,248",
    second: "#dc2626",
    gradient: "from-[#dc2626] via-[#facc15] to-[#38bdf8]",
  },

  welcome: {
    title: "МСТИТЕЛИ, ОБЩИЙ СБОР НА ДОРОЖКЕ!",
    subtitle: "Джарвис активировал протокол страйков — покажите супергеройскую мощь!",
    badge: "🛡️ AVENGERS TOWER · STARK HUD",
    borderColor: "#38bdf8",
    glowColor: "rgba(56,189,248,0.8)",
    emojis: ["🛡️", "🦾", "⚡", "🕸️"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#060b19] via-[#131c36] to-[#1e0a14]",
    trophy: "🏆",
    title: "МИССИЯ МСТИТЕЛЕЙ ВЫПОЛНЕНА!",
    subtitle: "Башня Мстителей салютует новым чемпионам арены!",
    winnerBadge: "🛡️ ЧЕМПИОНЫ МСТИТЕЛЕЙ",
    titleClass: "text-[#facc15] font-black uppercase tracking-wider",
  },

  banners: {
    border: "#38bdf8",
    glow: "rgba(56,189,248,0.8)",
    anim: "spark",
    badge: "🛡️ AVENGERS",
    bannerStyle: {
      bg: "rgba(6, 11, 25, 0.94)",
      border: "#38bdf8",
      text: "#fef08a",
      font: "font-sans font-black",
    },
    emojis: {
      STRIKE: ["⚡", "💥", "🛡️", "🦾"],
      DOUBLE: ["🦾", "⚡", "🔥", "✨"],
      TRIPLE: ["🔥", "⚡", "🛡️", "🏆"],
      TURKEY: ["💥", "⚡", "🦾", "👑"],
      QUAD: ["💎", "⚡", "🔥", "🏆"],
      FIVE_PLUS: ["👑", "💎", "⚡", "🛡️"],
      PERFECT: ["💎", "👑", "🏆", "⚡"],
      SPARE: ["🛡️", "🕸️", "✨"],
      SPLIT: ["🔮", "⚡", "🔀"],
      FOUL: ["🚨", "🕷️", "⚠️"],
      GUTTER: ["🕳️", "⚔️", "💨"],
      MISS: ["⚔️", "💨", "🕸️"],
      PLAYER_JOINED: ["🛡️", "🦾", "🕸️", "✨"],
      PLAYER_LEFT: ["👋", "🚀", "🛡️"],
      PLAYER_ELIMINATED: ["🔮", "💨", "🛡️"],
      PLAYER_LIFE_LOST: ["💔", "🚨", "⚡"],
      _any: ["🛡️", "⚡", "🦾"],
    },
    phrases: {
      good: [
        "ЖЕЛЕЗНЫЙ ЧЕЛОВЕК: ДЖАРВИС ПОДТВЕРЖДАЕТ — ИДЕАЛЬНЫЙ СТРАЙК ОТ {NAME}!",
        "ТОР: ВО ИМЯ АСГАРДА! ВОТ ЭТО ГРОМОВОЙ УДАР, {NAME}!",
        "КАПИТАН АМЕРИКА: БЛЕСТЯЩИЙ БРОСОК, {NAME}! НАСТОЯЩИЙ ЛИДЕР!",
        "ХАЛК: ХАЛК КРУШИТЬ!! {NAME} СНЁС ВСЕ КЕГЛИ ВДРЕБЕЗГИ!",
        "ЧЕЛОВЕК-ПАУК: ПАУЧЬЕ ЧУТЬЁ НЕ ПОДВЕЛО, {NAME}! СУПЕР-УДАР!",
        "ЧЁРНАЯ ПАНТЕРА: ВАКАНДА НАВЕКИ! МОЩНЕЙШИЙ СТРАЙК ОТ {NAME}!",
      ],
      bad: [
        "ДЭДПУЛ: ОЙ-ОЙ, {NAME}, Я ЗАБЫЛ ВЫКЛЮЧИТЬ УТЮГ ИЛИ ЭТО БЫЛ ЖЁЛОБ?!",
        "ДОКТОР СТРЭНДЖ: ИЗ 14 МИЛЛИОНОВ ВАРИАНТОВ {NAME} ВЫБРАЛ ИМЕННО ЭТОТ!",
        "ЧЁРНАЯ ВДОВА: СПОКОЙСТВИЕ, {NAME}, СКОРРЕКТИРУЙ ПРИЦЕЛ!",
        "ГРУТ: Я ЕСТЬ ГРУТ! (ПЕРЕВОД: НЕ РАССТРАИВАЙСЯ, {NAME}!)",
      ],
      welcome: [
        "КАПИТАН АМЕРИКА: ДОБРО ПОЖАЛОВАТЬ В КОМАНДУ МСТИТЕЛЕЙ, {NAME}!",
        "ЖЕЛЕЗНЫЙ ЧЕЛОВЕК: СКАНИРОВАНИЕ ЗАВЕРШЕНО — {NAME} В БОЕВОМ СТРОЮ!",
        "ЧЕЛОВЕК-ПАУК: ПРИВЕТ, {NAME}! КРУТО, ЧТО ТЫ В НАШЕЙ КОМАНДЕ!",
      ],
      farewell: [
        "ЧЁРНАЯ ВДОВА: МИССИЯ ЗАВЕРШЕНА ДЛЯ {NAME}! ДО НОВОЙ ВСТРЕЧИ!",
        "ТОР: СЛАВНАЯ БИТВА, {NAME}! ПУСТЬ ГРОМ СОПУТСТВУЕТ ТЕБЕ!",
        "ДОКТОР СТРЭНДЖ: ОТКРЫВАЮ ПОРТАЛ ДЛЯ {NAME} — СПАСИБО ЗА ИГРУ!",
      ],
      eliminated: [
        "ДОКТОР СТРЭНДЖ: {NAME} ПЕРЕМЕЩАЕТСЯ В ЗЕРКАЛЬНОЕ ИЗМЕРЕНИЕ!",
        "ДЭДПУЛ: ТИТРЫ ПОШЛИ ДЛЯ {NAME}! МАКСИМУМ УСИЛИЙ!",
      ],
    },
  },

  mascots: [
    {
      name: MARVEL_CAST.ironman.name,
      role: MARVEL_CAST.ironman.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🦾",
      anim: "float",
      quotes: [
        "Джарвис рассчитал угол атаки: целься в карман!",
        "Гений, миллиардер, чемпион по страйкам!",
        "Репульсоры на максимум — пора сносить кегли!",
      ],
    },
    {
      name: MARVEL_CAST.cap.name,
      role: MARVEL_CAST.cap.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🛡️",
      anim: "salute",
      quotes: [
        "Вибраниумный щит не знает промахов!",
        "Я могу делать это хоть целый день!",
        "Соберись, команда верит в твой страйк!",
      ],
    },
    {
      name: MARVEL_CAST.thor.name,
      role: MARVEL_CAST.thor.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "⚡",
      anim: "pulse",
      quotes: [
        "Силой Мьёльнира — разнеси все 10 кеглей!",
        "Гром и молнии! Пора устроить бурю на дорожке!",
      ],
    },
    {
      name: MARVEL_CAST.hulk.name,
      role: MARVEL_CAST.hulk.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "💚",
      anim: "bounce",
      quotes: [
        "ХАЛК КРУШИТЬ КЕГЛИ!!",
        "СИЛЬНЕЕ БРОСАЙ ШАР! ХАЛК ЖДЁТ СТРАЙК!",
      ],
    },
    {
      name: MARVEL_CAST.spiderman.name,
      role: MARVEL_CAST.spiderman.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🕸️",
      anim: "jump-spin",
      quotes: [
        "Паучье чутьё подсказывает: сейчас будет страйк!",
        "Дружелюбный сосед болеет за твой бросок!",
      ],
    },
    {
      name: MARVEL_CAST.widow.name,
      role: MARVEL_CAST.widow.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🕷️",
      anim: "patrol",
      quotes: [
        "Точный расчёт и ни одного лишнего движения.",
        "Покажи им класс на этой дорожке!",
      ],
    },
    {
      name: MARVEL_CAST.strange.name,
      role: MARVEL_CAST.strange.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🔮",
      anim: "float",
      quotes: [
        "Я видел 14 миллионов исходов — в этом ты побеждаешь!",
        "Магия порталов направит твой шар прямо в цель!",
      ],
    },
    {
      name: MARVEL_CAST.panther.name,
      role: MARVEL_CAST.panther.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🐾",
      anim: "salute",
      quotes: [
        "Ваканда навеки! Покажи скорость пантеры!",
        "Вибраниумная мощь в каждом твоём броске!",
      ],
    },
    {
      name: MARVEL_CAST.deadpool.name,
      role: MARVEL_CAST.deadpool.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "⚔️",
      anim: "dance",
      quotes: [
        "Максимум усилий! И где моя чимичанга за страйк?!",
        "Эй, зрители, смотрите как сейчас полетят кегли!",
      ],
    },
    {
      name: MARVEL_CAST.groot.name,
      role: MARVEL_CAST.groot.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🌱",
      anim: "sway",
      quotes: [
        "Я есть Грут! (Перевод: Вперёд за страйком!)",
        "Я есть Грут!! (Перевод: Ты лучший чемпион!)",
      ],
    },
  ],

  ballIndicator: {
    style: "custom",
    custom: {
      frameBg: "bg-[#050917]/95 shadow-[0_0_20px_rgba(56,189,248,0.28)]",
      frameBorder: "border-2 border-[#38bdf8]",
      label: "🛡️ STARK HUD",
      labelColor: "text-[#38bdf8]",
      shape: "rounded-xl",
      aimCls: "bg-[#38bdf8] border-white text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.9)]",
      aimIcon: "🛡️",
      closedCls: "bg-gradient-to-br from-[#dc2626] to-[#facc15] border-white text-white",
      closedIcon: "💥",
      missCls: "bg-slate-950 border-rose-600 text-rose-400",
      missIcon: "🕸️",
      readyCls: "bg-[#0b132b] border-[#38bdf8]/40 text-[#bae6fd]/60",
      bonusCls: "bg-gradient-to-br from-[#a855f7] via-[#facc15] to-[#38bdf8] border-white text-slate-950",
      bonusIcon: "💎",
    },
  },

  pinDeck: {
    standFill: "#f8fafc",
    standStroke: "#38bdf8",
    stripeColor: "#dc2626",
    numberColor: "#060b19",
    fallenFill: "#0b132b",
    fallenStroke: "#1d4ed8",
    fallenNumberColor: "#38bdf8",
    deckBorder: "border-[#38bdf8]/75",
    deckGlow: "rgba(56,189,248,0.5)",
    strikeText: "🛡️ МСТИТЕЛИ, ОБЩИЙ СБОР! СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "sawtooth",
    subWave: "triangle",
    fx: "hero_brass",
    reverbMix: 0.22,
    rhythmStyle: "epic",
    tempoBpm: 116,
    scale: Array.of(196.0, 293.66, 261.63, 246.94, 220.0, 392.0, 493.88, 587.33),
    strikeJingle: {
      notes: [196.0, 293.66, 261.63, 246.94, 220.0, 392.0, 493.88, 587.33],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.32],
      wave: "sawtooth",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [196.0, 196.0, 293.66, 0, 261.63, 246.94, 220.0, 196.0, 196.0, 196.0, 293.66, 0, 329.63, 293.66, 261.63, 246.94, 196.0, 196.0, 293.66, 0, 261.63, 246.94, 220.0, 246.94, 293.66, 392.0, 440.0, 493.88, 587.33, 587.33, 783.99, 783.99],
      durs: [0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.45],
      wave: "sawtooth",
    },
    missJingle: {
      notes: [246.94, 220.0, 196.0, 146.83],
      durs: [0.11, 0.11, 0.11, 0.28],
      wave: "triangle",
    },
    bgLoop: {
      notes: [196.0, 196.0, 293.66, 0, 261.63, 246.94, 220.0, 196.0, 196.0, 196.0, 293.66, 0, 329.63, 293.66, 261.63, 246.94],
      bass: [98.0, 98.0, 146.83, 0, 130.81, 123.47, 110.0, 98.0, 98.0, 98.0, 146.83, 0, 164.81, 146.83, 130.81, 123.47],
      stepMs: 210,
      wave: "sawtooth",
    },
    sfx: {
      strike: "marvel_strike",
      spare: "marvel_spare",
      miss: "marvel_miss",
      foul: "marvel_foul",
    },
  },
};

export default marvel_theme;
