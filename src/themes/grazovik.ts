/**
 * ═══ ТЕМА BoWSys v5.33+ · «Грузовичка Лева» ULTRA+ ═══
 * 11 компонентов: водитель грузовика, грузинский шеф, виноградный узбек, 
 * танцующий грузинский звук, борщевая кипятильная, и другие, с анимациями 
 * и звуками, вдохновлёнными грузинской культурой и транспортом.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

export const GRAZOVICHKA_CAST: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  grazovik: {
    name: "Грузовичка Лева",
    role: "Водитель грузовика",
    emoji: "🚚",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" fill="#d946ef" />
      <circle cx="60" cy="60" r="50" fill="#ffffff" stroke="#000000" stroke-width="4"/>
      <path d="M20 70 L30 90 L80 90 L90 70 Z" fill="#000000" stroke="#facc15" stroke-width="2"/>
      <text x="60" y="65" text-anchor="middle" font-size="14" font-weight="900" fill="#facc15" font-family="sans-serif">ЛЕВА</text>
      <circle cx="50" cy="20" r="5" fill="#ec4899"/>
      <circle cx="70" cy="20" r="5" fill="#facc15"/>
    </svg>`),
  },
  shef: {
    name: "Шеф Саша",
    role: "Повар грузинских блюд",
    emoji: "🍲",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#831843" stroke="#fde047" stroke-width="4"/>
      <path d="M26 112 L36 80 L84 80 L94 112 Z" fill="#ec4899" stroke="#082f49" stroke-width="2.5"/>
      <polygon points="50,80 60,96 70,80" fill="#facc15"/>
      <path d="M36 52 C36 22 84 22 84 52 Z" fill="#18181b"/>
      <rect x="45" y="38" width="30" height="42" rx="14" fill="#fed7aa" stroke="#082f49" stroke-width="2"/>
      <path d="M51 71 Q60 76 69 71" fill="none" stroke="#ffffff" stroke-width="2.5"/>
    </svg>`),
  },
  vinograd: {
    name: "Виноградарь Нино",
    role: "Собирает гроздья",
    emoji: "🍇",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#0284c7" stroke="#facc15" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#ec4899" stroke="#082f49" stroke-width="2"/>
      <rect x="45" y="34" width="30" height="58" rx="14" fill="#fde047" stroke="#082f49" stroke-width="2"/>
      <text x="60" y="66" text-anchor="middle" font-size="11" font-weight="900" fill="#082f49" font-family="sans-serif">VINOGRADE</text>
      <circle cx="50" cy="24" r="4" fill="#facc15"/>
      <circle cx="68" cy="20" r="5" fill="#ec4899"/>
    </svg>`),
  },
  kipili: {
    name: "Кипелик Мамука",
    role: "Кипятильный борщевик",
    emoji: "🔥",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#ec4899" stroke="#facc15" stroke-width="4"/>
      <path d="M26 112 L34 80 L86 80 L94 112 Z" fill="#18181b" stroke="#ffffff" stroke-width="2"/>
      <ellipse cx="60" cy="36" rx="28" ry="20" fill="#facc15"/>
      <rect x="45" y="40" width="30" height="38" rx="14" fill="#fed7aa" stroke="#082f49" stroke-width="2"/>
      <circle cx="53" cy="54" r="3" fill="#082f49"/>
      <circle cx="67" cy="54" r="3" fill="#082f49"/>
      <path d="M53 68 Q60 73 67 68" fill="none" stroke="#ec4899" stroke-width="2.5"/>
    </svg>`),
  },
  tancor: {
    name: "Танцор Квирвела",
    role: "Диско-танцующий",
    emoji: "💃",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#facc15" stroke="#ec4899" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#fde047" stroke="#ffffff" stroke-width="2"/>
      <rect x="45" y="36" width="30" height="42" rx="14" fill="#fed7aa" stroke="#082f49" stroke-width="2"/>
      <path d="M42 40 C44 22 76 22 78 40 Z" fill="#ec4899"/>
      <circle cx="53" cy="52" r="3" fill="#082f49"/>
      <circle cx="67" cy="52" r="3" fill="#082f49"/>
      <path d="M51 67 Q60 74 69 67" fill="none" stroke="#082f49" stroke-width="2.2"/>
    </svg>`),
  },
  goblin: {
    name: "Гоблин-Грузин",
    role: "Сервант-костюмщик",
    emoji: "🎭",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#0c4a6e" stroke="#38bdf8" stroke-width="4"/>
      <rect x="42" y="34" width="36" height="58" rx="8" fill="#ec4899" stroke="#fde047" stroke-width="3"/>
      <text x="60" y="66" text-anchor="middle" font-size="11" font-weight="900" fill="#fde047" font-family="sans-serif">BORCH</text>
      <circle cx="50" cy="24" r="4" fill="#bae6fd"/>
      <circle cx="68" cy="20" r="5" fill="#fde047"/>
    </svg>`),
  },
  client: {
    name: "Грузинский гость",
    role: "Борщевый стиль",
    emoji: "💅",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#9d174d" stroke="#fde047" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#f472b6" stroke="#ffffff" stroke-width="2"/>
      <ellipse cx="60" cy="36" rx="28" ry="20" fill="#fde047"/>
      <rect x="45" y="40" width="30" height="38" rx="14" fill="#fed7aa" stroke="#082f49" stroke-width="2"/>
      <circle cx="53" cy="54" r="3" fill="#082f49"/>
      <circle cx="67" cy="54" r="3" fill="#082f49"/>
      <path d="M53 68 Q60 73 67 68" fill="none" stroke="#ec4899" stroke-width="2.5"/>
    </svg>`),
  },
  // --- ДОБАВЛЕННЫЕ ПЕРСОНАЖИ ---
  musician: {
    name: "Пандури-Муза",
    role: "Грузинский музыкант",
    emoji: "🎶",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#0284c7" stroke="#facc15" stroke-width="4"/>
      <rect x="45" y="38" width="30" height="42" rx="14" fill="#fde047" stroke="#082f49" stroke-width="2"/>
      <path d="M40 50 L80 50 L75 85 L45 85 Z" fill="#18181b"/>
      <circle cx="53" cy="54" r="3" fill="#082f49"/>
      <circle cx="67" cy="54" r="3" fill="#082f49"/>
      <line x1="50" y1="65" x2="70" y2="65" stroke="#ec4899" stroke-width="2"/>
    </svg>`),
  },
  wineSeller: {
    name: "Вино-Баба",
    role: "Продавец грузинского вина",
    emoji: "🍷",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#831843" stroke="#fde047" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#ec4899" stroke="#082f49" stroke-width="2"/>
      <rect x="45" y="34" width="30" height="58" rx="14" fill="#fde047" stroke="#082f49" stroke-width="2"/>
      <path d="M50 30 L50 50 M50 50 L70 50" stroke="#facc15" stroke-width="3"/>
      <circle cx="53" cy="54" r="3" fill="#082f49"/>
      <circle cx="67" cy="54" r="3" fill="#082f49"/>
    </svg>`),
  },
  truckHelper: {
    name: "Помощник Гирго",
    role: "Помощник водителя",
    emoji: "🛠️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#d946ef" stroke="#facc15" stroke-width="4"/>
      <rect x="40" y="36" width="40" height="42" rx="14" fill="#fed7aa" stroke="#082f49" stroke-width="2"/>
      <path d="M50 30 L70 30 L70 50 L50 50 Z" fill="#18181b"/>
      <circle cx="53" cy="54" r="3" fill="#082f49"/>
      <circle cx="67" cy="54" r="3" fill="#082f49"/>
      <line x1="58" y1="51" x2="62" y2="51" stroke="#facc15" stroke-width="2"/>
    </svg>`),
  },
};

const grazovik_theme: ThemePlugin = {
  id: "grazovik",
  name: "Грузовичка Лева",
  category: "movies",
  genre: "Грузинский фолк-диско", // Уточнен жанр
  styleLabel: "ULTRA+",
  emoji: "🚚",
  previewBg: "linear-gradient(135deg,#d946ef 0%,#ec4899 55%,#facc15 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#d946ef] via-[#ec4899] to-[#facc15]",
    headerBg: "bg-[#082f49]/95 text-white border-b-2 border-[#fde047]",
    accent: "bg-gradient-to-r from-[#ec4899] to-[#facc15]",
    accentText: "text-[#fde047]",
    cardBg: "bg-[#0c4a6e]/90",
    cardBorder: "border-[#f472b6]/55 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#bae6fd]",
    tableHeaderBg: "bg-[#ec4899]/25",
    tableRowHover: "hover:bg-[#fde047]/15",
    tableRowActive: "bg-[#ec4899]/30 border-l-4 border-[#fde047]",
    timerBg: "bg-[#ec4899]",
    timerBorder: "border-[#fde047]",
    timerText: "text-white",
    tickerBg: "bg-[#831843]",
    tickerText: "text-[#fde047]",
    glowColor: "rgba(236,72,153,0.75)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--grazovik",
    customCss: [
      ".tv-theme-grazovik{background:#d946ef}",
      ".tv-theme-grazovik td[data-active-frame=\"true\"]{background:rgba(253,224,71,.18);box-shadow:inset 0 0 0 1.5px #fde047}",
      ".tv-theme-grazovik [data-pin-state=\"fallen\"]{animation:grazovikPinCargo .46s ease-out 1}",
      ".tv-theme-fx--grazovik{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-grazovik{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-grazovik{border:3px solid rgba(253,224,71,.5)}",
      "[data-quality=\"3\"] .tv-theme-grazovik{border:3px solid rgba(244,114,182,.65);background-image:radial-gradient(3.5px 3.5px at 14% 25%,#38bdf8 75%,transparent),radial-gradient(3.5px 3.5px at 48% 64%,#f472b6 75%,transparent),radial-gradient(3.5px 3.5px at 82% 38%,#facc15 75%,transparent);background-size:256px 256px;opacity:.48}",
      "[data-quality=\"4\"] .tv-theme-grazovik,[data-quality=\"5\"] .tv-theme-grazovik,[data-quality=\"6\"] .tv-theme-grazovik{border:3px solid rgba(253,224,71,.85);background-image:radial-gradient(4px 4px at 12% 20%,#fef08a 35%,#ec4899 75%,transparent),radial-gradient(4.5px 4.5px at 24% 55%,#fff 35%,#ec4899 75%,transparent),radial-gradient(3px 18px at 38% 30%,#e0f2fe 35%,#38bdf8 75%,transparent),radial-gradient(4.5px 4.5px at 54% 78%,#fef08a 35%,#f472b6 75%,transparent),radial-gradient(3px 16px at 68% 22%,#fff 35%,#fde047 75%,transparent),radial-gradient(4px 4px at 84% 62%,#fff 35%,#06b6d4 75%,transparent);background-size:256px 256px;opacity:.68;animation:grazovikCargoRise 3.6s linear infinite}",
      "[data-quality=\"4\"] .tv-theme-grazovik::before,[data-quality=\"5\"] .tv-theme-grazovik::before,[data-quality=\"6\"] .tv-theme-grazovik::before{content:\"\";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 16px at 10% 18%,#fff 35%,#facc15 75%,transparent),radial-gradient(4px 4px at 24% 55%,#fff 35%,#ec4899 75%,transparent),radial-gradient(3px 18px at 38% 30%,#e0f2fe 35%,#38bdf8 75%,transparent),radial-gradient(4.5px 4.5px at 54% 78%,#fef08a 35%,#f472b6 75%,transparent),radial-gradient(3px 16px at 68% 22%,#fff 35%,#fde047 75%,transparent),radial-gradient(4px 4px at 84% 62%,#fff 35%,#06b6d4 75%,transparent);background-size:256px 256px;opacity:.68;animation:grazovikBubbleRise 3.6s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-grazovik::after,[data-quality=\"6\"] .tv-theme-grazovik::after{content:\"\";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(4.5px 4.5px at 14% 28%,#fff 30%,#facc15 72%,transparent),radial-gradient(4px 4px at 30% 70%,#fff 30%,#ec4899 72%,transparent),radial-gradient(5px 5px at 48% 18%,#fff 30%,#38bdf8 72%,transparent),radial-gradient(4px 4px at 66% 64%,#fef08a 35%,#f472b6 75%,transparent),radial-gradient(4.5px 4.5px at 82% 36%,#fff 30%,#fde047 72%,transparent),radial-gradient(4px 4px at 94% 82%,#fff 35%,#ec4899 75%,transparent);background-size:256px 256px;opacity:.55;animation:grazovikDiscoSwarm 5.2s ease-in-out infinite alternate}",
      "[data-quality=\"4\"].tv-theme-grazovik::after,[data-quality=\"5\"] .tv-theme-grazovik::after,[data-quality=\"6\"] .tv-theme-grazovik::after{content:\"🚚 ГРУЗОВИЧКА ЛЕВА! БОРЩ-ДИСКО! 🍲\";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#ec4899,#f59e0b,#06b6d4);border:2px solid #fde047;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:grazovikBanner 18s ease-in-out infinite}",
      "@keyframes grazovikBubbleRise{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes grazovikDiscoSwarm{0%{transform:translate3d(-24px,-20px,0)}100%{transform:translate3d(24px,20px,0)}}",
      "@keyframes grazovikBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}",
      "@keyframes grazovikPinCargo{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-6px,0) rotate(18deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.38}}",
    ].join("\n"),
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#d946ef] via-[#ec4899] to-[#831843]",
    textClass: "text-[#fde047]",
    ballClass: "bg-[#ec4899]/25 border-2 border-[#fde047]/60",
    emoji: "🚚",
    phase2: "БОРЩ-ДИСКО! ВРЕМЯ ПОЕХАТЬ!",
    cta: "Делай грузинский страйк с борщом!",
  },
  standby: { color: "#d946ef", rgb: "217,69,223", second: "#ec4899", gradient: "from-pink-300 via-red-400 to-amber-300" },
  welcome: {
    title: "БОРЩ-ДИСКО! ДОБРО ПОЖАЛОВАТЬ!",
    subtitle: "Глоток борща и в путь к грузинскому шефу!",
    badge: "🚚 Грузовичка · Лева",
    borderColor: "#fde047",
    glowColor: "rgba(236,72,153,0.75)",
    emojis: ["🚚", "🍲", "🔥", "💃"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#d946ef] via-[#ec4899] to-[#831843]",
    trophy: "🍲",
    title: "БОРЩ-ДИСКО! ХОРОШО-ХОРОШО!",
    subtitle: "ГРУЗИНСКИЙ БОРЩ-ПЕРФЕКТ ПОДАРЕН ВАМ!",
    winnerBadge: "🚚 КОРОЛЬ БОРЩА",
    titleClass: "text-[#fde047]",
  },
  banners: {
    border: "#fde047",
    glow: "rgba(236,72,153,0.75)",
    badge: "грузовичка ULTRA+",
    anim: "cargo",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#ec4899] via-[#facc15] to-[#d946ef]",
      border: "border-[#fde047]",
      text: "text-white",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🚚", "🔥", "🍲", "💃"],
      DOUBLE: ["🚚", "💃", "🔥"],
      TRIPLE: ["🚚", "👑", "🔥", "💃"],
      TURKEY: ["🚚", "👑", "🔥", "🍲", "💃"],
      QUAD: ["👑", "🚚", "💃", "🔥"],
      FIVE_PLUS: ["🌟", "👑", "🚚", "💃"],
      PERFECT: ["👑", "🚚", "💃", "🏆", "🍲"],
      SPARE: ["🚚", "✨", "💃", "🍲"],
      SPLIT: ["🚚", "💃", "✨"],
      FOUL: ["⚠️", "🚫", "🍲"],
      GUTTER: ["💨", "🍲", "🚚"],
      MISS: ["🍲", "💨", "🚚"],
      PLAYER_JOINED: ["🚚", "💃", "🍲", "✨"],
      PLAYER_LEFT: ["👋", "🚚", "💃"],
      PLAYER_ELIMINATED: ["🍲", "🚚", "💃"],
      PLAYER_LIFE_LOST: ["💔", "🍲", "⚠️"],
      _any: ["🚚", "💃", "🍲"],
    },
    phrases: {
      good: [
        "ГРУЗОВИЧКА ЛЕВА: БОРЩ-ДИСКО! ХОРОШО-ХОРОШО, {NAME}!",
        "ШЕФ САША: Грузинский страйк от {NAME} — как борщ в котле!",
        "ПАНДУРИ-МУЗА: {NAME} — танцуй с нами, как грузинская мелодия!",
        "ВИНО-БАБА: Гроздь винограда — за грузинский страйк от {NAME}!",
      ],
      bad: [
        "ГРУЗОВИЧКА ЛЕВА: СЛЕДУЮЩИЙ ГРУЗ — ТОЛЬКО ДЛЯ {NAME}!",
        "ШЕФ САША: {NAME}, твой борщ — не в ударе, нужно больше специй!",
        "ПОМОЩНИК ГИРГО: Не переживай, {NAME}, мы вырулим на грузинском танцполе!",
      ],
      welcome: [
        "ГРУЗОВИЧКА ЛЕВА: ВСТРЕЧАЕМ {NAME}! НА ГРУЗОВИЧКЕ!",
        "ШЕФ САША: {NAME} — наш новый грузинский гость на борщевом танце!",
      ],
      farewell: [
        "ГРУЗОВИЧКА ЛЕВА: ГУД-ГУД, {NAME} · ДО СЛЕДУЮЩЕГО ГРУЗА!",
        "ШЕФ САША: СПАСИБО ЗА БОРЩ-СТИЛЬ, {NAME}!",
      ],
      eliminated: [
        "ГОБЛИН-ГРУЗИН: {NAME} ЗАВЕРШАЕТ ГРУЗОВИЧКУ · ГУД-ГУД!",
        "ТАНЦОР КВИРВЕЛА: ВЕЧЕРИНКА ДЛЯ {NAME} ОКОНЧЕНА НА ГРУЗИНСКОМ ДИСКО!",
      ],
    },
  },
  mascots: [
    {
      name: GRAZOVICHKA_CAST.grazovik.name,
      role: GRAZOVICHKA_CAST.grazovik.role,
      avatar: GRAZOVICHKA_CAST.grazovik.avatar,
      emoji: "🚚",
      anim: "cargo",
      quotes: ["Грузовичка Лева: БОРЩ-ДИСКО! ХОРОШО-ХОРОШО, {NAME}!", "Давай, {NAME}, переверни грузинский котёл и выиграй борщевый страйк!"],
    },
    {
      name: GRAZOVICHKA_CAST.shef.name,
      role: GRAZOVICHKA_CAST.shef.role,
      avatar: GRAZOVICHKA_CAST.shef.avatar,
      emoji: "🍲",
      anim: "sway",
      quotes: ["Шеф Саша: Поварской страйк ждёт тебя, {NAME}! Борщ — это искусство!"],
    },
    {
      name: GRAZOVICHKA_CAST.vinograd.name,
      role: GRAZOVICHKA_CAST.vinograd.role,
      avatar: GRAZOVICHKA_CAST.vinograd.avatar,
      emoji: "🍇",
      anim: "pulse",
      quotes: ["Виноградарь Нино: Зарядись борщом и выиграй гроздь винограда, {NAME}!"],
    },
    {
      name: GRAZOVICHKA_CAST.kipili.name,
      role: GRAZOVICHKA_CAST.kipili.role,
      avatar: GRAZOVICHKA_CAST.kipili.avatar,
      emoji: "🔥",
      anim: "dance",
      quotes: ["Кипелик Мамука: Включаем грузинский диско-котёл для твоего лучшего страйка!"]
    },
    {
      name: GRAZOVICHKA_CAST.tancor.name,
      role: GRAZOVICHKA_CAST.tancor.role,
      avatar: GRAZOVICHKA_CAST.tancor.avatar,
      emoji: "💃",
      anim: "jump-spin",
      quotes: ["Танцор Квирвела: Танцуй с нами, {NAME}, как грузинская мелодия!"]
    },
    {
      name: GRAZOVICHKA_CAST.goblin.name,
      role: GRAZOVICHKA_CAST.goblin.role,
      avatar: GRAZOVICHKA_CAST.goblin.avatar,
      emoji: "🎭",
      anim: "wobble",
      quotes: ["Гоблин-Грузин: Грузинский дух в каждом броске, {NAME}!"]
    },
    {
      name: GRAZOVICHKA_CAST.client.name,
      role: GRAZOVICHKA_CAST.client.role,
      avatar: GRAZOVICHKA_CAST.client.avatar,
      emoji: "💅",
      anim: "float",
      quotes: ["Грузинский гость: Какой стильный разбег — просто борщ-класс!"]
    },
    {
      name: GRAZOVICHKA_CAST.musician.name,
      role: GRAZOVICHKA_CAST.musician.role,
      avatar: GRAZOVICHKA_CAST.musician.avatar,
      emoji: "🎶",
      anim: "sway",
      quotes: ["Пандури-Муза: Грузинский ритм зовёт тебя, {NAME}!"]
    },
    {
      name: GRAZOVICHKA_CAST.wineSeller.name,
      role: GRAZOVICHKA_CAST.wineSeller.role,
      avatar: GRAZOVICHKA_CAST.wineSeller.avatar,
      emoji: "🍷",
      anim: "pulse",
      quotes: ["Вино-Баба: Выпей грузинское вино и сделай идеальный бросок, {NAME}!"]
    },
    {
      name: GRAZOVICHKA_CAST.truckHelper.name,
      role: GRAZOVICHKA_CAST.truckHelper.role,
      avatar: GRAZOVICHKA_CAST.truckHelper.avatar,
      emoji: "🛠️",
      anim: "bounce",
      quotes: ["Помощник Гирго: Все готово к отправке, {NAME}! Только бросок нужен!"]
    },
  ],
  ballIndicator: {
    style: "grazovik-borsh",
    custom: {
      frameBg: "bg-[#082f49]/95",
      frameBorder: "border-[#fde047]",
      closedCls: "bg-gradient-to-br from-[#ec4899] to-[#facc15] border-white text-slate-950 scale-105",
      missCls: "bg-slate-950 border-pink-900 text-pink-400",
      aimCls: "bg-[#831843] border-[#fde047] text-[#fde047] animate-pulse",
      readyCls: "bg-[#0c4a6e] border-[#38bdf8]/45 text-[#bae6fd]/60",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-[#ec4899] to-[#38bdf8] border-white text-slate-950 scale-105",
      closedIcon: "🚚",
      missIcon: "🍲",
      aimIcon: "🚚",
      ball1Icon: "🚚",
      ball2Icon: "🔥",
      bonusIcon: "👑",
      label: "грузовичка БОРЩ",
      labelColor: "text-[#fde047]",
      shape: "rounded-full",
    },
  },
  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#ec4899",
    stripeColor: "#facc15",
    numberColor: "#831843",
    fallenFill: "#0c4a6e",
    fallenStroke: "#f472b6",
    fallenNumberColor: "#fde047",
    deckBorder: "rgba(253,224,71,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(236,72,153,0.3), rgba(250,204,21,0.38))",
    strikeText: "🚚 БОРЩ-ДИСКО! СТРАЙК!",
    fallEffect: "sparks", // Изменили эффект падения
  },
  audio: {
    leadWave: "sawtooth",
    subWave: "sine",
    fx: "grazovik_borsh",
    reverbMix: 0.22,
    rhythmStyle: "грузинский-фолк-диско", // Уточнено
    tempoBpm: 126,
    scale: Array.of(246.94, 293.67, 329.63, 392.0, 440.0, 493.88, 587.33), // Более грузинский лад
    strikeJingle: {
      notes: [246.94, 293.67, 329.63, 392.0, 440.0, 493.88, 587.33],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.32],
      wave: "sawtooth",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [246.94, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99, 880.0, 987.77],
      durs: [0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.45, 0.45],
      wave: "sawtooth",
    },
    missJingle: {
      notes: [493.88, 440.0, 392.0, 246.94, 220.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.28],
      wave: "sine",
    },
    bgLoop: {
      notes: [246.94, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99, 880.0],
      bass: [164.81, 220.0, 246.94, 293.67, 329.63, 392.0, 440.0, 493.88],
      stepMs: 180,
      wave: "sawtooth",
    },
    sfx: {
      strike: "grazovik_strike",
      spare: "grazovik_spare",
      miss: "grazovik_miss",
      foul: "grazovik_foul",
    },
  },
};
export default grazovik_theme;

