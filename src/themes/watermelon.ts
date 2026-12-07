/**
 * Тема: Сочный Арбуз (watermelon) — JUICY WATERMELON BOWLING
 * Все 11 компонентов самодостаточны внутри этого файла:
 * 8 персонажей летнего фестиваля с векторными портретами, арбузные полосы,
 * летящие семечки, брызги сока, индикатор шаров style: "custom" и пиндек.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

export const WATERMELON_CAST: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  mrwatermelon: {
    name: "Мистер Арбуз",
    role: "Король свежести",
    emoji: "🍉",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#052e16" stroke="#fb7185" stroke-width="4"/>
      <circle cx="60" cy="62" r="38" fill="#16a34a" stroke="#052e16" stroke-width="3"/>
      <path d="M46 26 Q38 62 46 98" fill="none" stroke="#052e16" stroke-width="5" stroke-linecap="round"/>
      <path d="M60 24 V100" fill="none" stroke="#052e16" stroke-width="5" stroke-linecap="round"/>
      <path d="M74 26 Q82 62 74 98" fill="none" stroke="#052e16" stroke-width="5" stroke-linecap="round"/>
      <rect x="38" y="48" width="19" height="11" rx="3" fill="#09090b" stroke="#ffffff" stroke-width="1.5"/>
      <rect x="63" y="48" width="19" height="11" rx="3" fill="#09090b" stroke="#ffffff" stroke-width="1.5"/>
      <line x1="57" y1="52" x2="63" y2="52" stroke="#ffffff" stroke-width="2"/>
      <path d="M48 72 Q60 82 72 72" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
    </svg>`),
  },
  slice: {
    name: "Долька Фреш",
    role: "Мастер прохлады",
    emoji: "🍹",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#4c0519" stroke="#a3e635" stroke-width="4"/>
      <path d="M24 62 A36 36 0 0 0 96 62 Z" fill="#16a34a"/>
      <path d="M28 62 A32 32 0 0 0 92 62 Z" fill="#ecfccb"/>
      <path d="M32 62 A28 28 0 0 0 88 62 Z" fill="#f43f5e"/>
      <ellipse cx="48" cy="72" rx="2.5" ry="4" fill="#09090b"/>
      <ellipse cx="60" cy="76" rx="2.5" ry="4" fill="#09090b"/>
      <ellipse cx="72" cy="72" rx="2.5" ry="4" fill="#09090b"/>
      <circle cx="50" cy="48" r="5" fill="#ffffff"/>
      <circle cx="70" cy="48" r="5" fill="#ffffff"/>
      <circle cx="51" cy="48" r="2" fill="#09090b"/>
      <circle cx="69" cy="48" r="2" fill="#09090b"/>
    </svg>`),
  },
  lime: {
    name: "Капитан Лайм",
    role: "Цитрусовый драйв",
    emoji: "🍋‍🟩",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#064e3b" stroke="#a3e635" stroke-width="4"/>
      <circle cx="60" cy="60" r="34" fill="#84cc16" stroke="#ecfccb" stroke-width="4"/>
      <circle cx="50" cy="54" r="5.5" fill="#ffffff"/>
      <circle cx="70" cy="54" r="5.5" fill="#ffffff"/>
      <circle cx="51" cy="54" r="2.2" fill="#052e16"/>
      <circle cx="69" cy="54" r="2.2" fill="#052e16"/>
      <path d="M48 70 Q60 79 72 70" fill="none" stroke="#052e16" stroke-width="3" stroke-linecap="round"/>
    </svg>`),
  },
  strawberry: {
    name: "Клубничка Бэби",
    role: "Сладкий бонус",
    emoji: "🍓",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#881337" stroke="#fda4af" stroke-width="4"/>
      <path d="M34 46 C34 30 86 30 86 46 C86 72 68 96 60 98 C52 96 34 72 34 46 Z" fill="#e11d48" stroke="#ffffff" stroke-width="2"/>
      <polygon points="40,34 60,42 80,34 70,24 60,30 50,24" fill="#22c55e"/>
      <circle cx="51" cy="54" r="5" fill="#ffffff"/>
      <circle cx="69" cy="54" r="5" fill="#ffffff"/>
      <circle cx="52" cy="54" r="2" fill="#09090b"/>
      <circle cx="68" cy="54" r="2" fill="#09090b"/>
      <path d="M51 68 Q60 75 69 68" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  pineapple: {
    name: "Ананас Сёрфер",
    role: "Повелитель волн",
    emoji: "🍍",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#422006" stroke="#facc15" stroke-width="4"/>
      <polygon points="44,36 50,16 60,30 70,16 76,36" fill="#22c55e"/>
      <ellipse cx="60" cy="68" rx="26" ry="30" fill="#facc15" stroke="#78350f" stroke-width="2.5"/>
      <circle cx="51" cy="60" r="5" fill="#ffffff"/>
      <circle cx="69" cy="60" r="5" fill="#ffffff"/>
      <circle cx="52" cy="60" r="2" fill="#09090b"/>
      <circle cx="68" cy="60" r="2" fill="#09090b"/>
      <path d="M50 75 Q60 82 70 75" fill="none" stroke="#78350f" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  sun: {
    name: "Солнышко Лето",
    role: "Жаркий заряд",
    emoji: "☀️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#7c2d12" stroke="#fde047" stroke-width="4"/>
      <circle cx="60" cy="60" r="28" fill="#facc15" stroke="#ffffff" stroke-width="2.5"/>
      <circle cx="51" cy="56" r="4.5" fill="#09090b"/>
      <circle cx="69" cy="56" r="4.5" fill="#09090b"/>
      <path d="M49 69 Q60 78 71 69" fill="none" stroke="#09090b" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  seed: {
    name: "Хитрый Семечко",
    role: "Критик промахов",
    emoji: "🌱",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#14532d" stroke="#86efac" stroke-width="4"/>
      <path d="M60 26 C78 48 82 86 60 94 C38 86 42 48 60 26 Z" fill="#18181b" stroke="#ffffff" stroke-width="2"/>
      <circle cx="53" cy="60" r="4.5" fill="#ffffff"/>
      <circle cx="67" cy="60" r="4.5" fill="#ffffff"/>
      <circle cx="54" cy="60" r="2" fill="#09090b"/>
      <circle cx="66" cy="60" r="2" fill="#09090b"/>
      <path d="M52 74 Q60 69 68 74" fill="none" stroke="#fb7185" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  sorbet: {
    name: "Арбузный Сорбет",
    role: "Ледяной финиш",
    emoji: "🍧",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#083344" stroke="#38bdf8" stroke-width="4"/>
      <rect x="55" y="76" width="10" height="24" rx="4" fill="#fde68a"/>
      <path d="M40 76 L46 32 C48 22 72 22 74 32 L80 76 Z" fill="#fb7185" stroke="#ffffff" stroke-width="2"/>
      <rect x="40" y="68" width="40" height="8" fill="#22c55e"/>
      <circle cx="53" cy="50" r="4.5" fill="#ffffff"/>
      <circle cx="67" cy="50" r="4.5" fill="#ffffff"/>
      <circle cx="54" cy="50" r="2" fill="#09090b"/>
      <circle cx="66" cy="50" r="2" fill="#09090b"/>
    </svg>`),
  },
};

const watermelon_theme: ThemePlugin = {
  id: "watermelon",
  name: "Сочный Арбуз",
  category: "kids",
  genre: "Летний фреш",
  styleLabel: "ULTRA+",
  emoji: "🍉",
  previewBg: "linear-gradient(135deg, #052e16 0%, #16a34a 45%, #f43f5e 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#052e16] via-[#064e3b] to-[#4c0519]",
    headerBg: "bg-[#f43f5e] border-b-4 border-[#ecfccb] text-white",
    accent: "bg-gradient-to-r from-[#f43f5e] via-[#fb7185] to-[#a3e635]",
    accentText: "text-[#fda4af]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#063722]/92",
    cardBorder: "border-2 border-[#a3e635]/70",
    textPrimary: "text-white",
    textSecondary: "text-[#dcfce7]",
    tableHeaderBg: "bg-[#042416]/95",
    tableRowHover: "hover:bg-[#f43f5e]/15",
    tableRowActive: "bg-gradient-to-r from-[#f43f5e]/30 via-[#fb7185]/22 to-[#a3e635]/20",
    timerBg: "bg-[#16a34a]",
    timerBorder: "border-2 border-[#ecfccb]",
    timerText: "text-white",
    tickerBg: "bg-[#042416]",
    tickerText: "text-[#fda4af]",
    glowColor: "rgba(244,63,94,0.34)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--watermelon",
    customCss: [
      ".tv-theme-watermelon{background:radial-gradient(circle at 82% 18%,rgba(244,63,94,.28),transparent 46%),radial-gradient(circle at 16% 84%,rgba(163,230,53,.20),transparent 46%),repeating-linear-gradient(115deg,rgba(22,163,74,.14) 0px,rgba(22,163,74,.14) 24px,transparent 24px,transparent 56px),#052e16}",
      ".tv-theme-watermelon td[data-active-frame=\"true\"]{background:rgba(244,63,94,.26);box-shadow:inset 0 0 0 2px #a3e635}",
      ".tv-theme-watermelon [data-pin-state=\"fallen\"]{animation:wmPinSplash .45s cubic-bezier(.34,1.56,.64,1) 1}",
      ".tv-theme-fx--watermelon{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-fx--watermelon{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-fx--watermelon{border:4px solid #a3e635}",
      "[data-quality=\"3\"] .tv-theme-fx--watermelon,[data-quality=\"4\"] .tv-theme-fx--watermelon,[data-quality=\"5\"] .tv-theme-fx--watermelon,[data-quality=\"6\"] .tv-theme-fx--watermelon{border:4px solid #fb7185;background-image:radial-gradient(4px 7px at 18% 24%,#09090b 65%,transparent 78%),radial-gradient(4px 7px at 54% 66%,#09090b 65%,transparent 78%),radial-gradient(4px 7px at 84% 30%,#09090b 65%,transparent 78%),radial-gradient(circle 6px at 36% 78%,#fb7185 55%,transparent 74%);background-size:256px 256px;opacity:.55}",
      "[data-quality=\"4\"] .tv-theme-fx--watermelon::before,[data-quality=\"5\"] .tv-theme-fx--watermelon::before,[data-quality=\"6\"] .tv-theme-fx--watermelon::before{content:\"\";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(5px 9px at 16% 22%,#18181b 60%,#ecfccb 72%,transparent 82%),radial-gradient(5px 9px at 56% 62%,#18181b 60%,#ecfccb 72%,transparent 82%),radial-gradient(5px 9px at 84% 34%,#18181b 60%,#ecfccb 72%,transparent 82%);background-size:256px 256px;opacity:.68;animation:wmSeedsDrop 5.4s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-fx--watermelon::after,[data-quality=\"6\"] .tv-theme-fx--watermelon::after{content:\"\";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 8px at 26% 78%,#f43f5e 55%,transparent 75%),radial-gradient(circle 7px at 72% 72%,#fda4af 55%,transparent 75%),radial-gradient(circle 6px at 46% 32%,#a3e635 55%,transparent 75%);background-size:256px 256px;opacity:.62;animation:wmJuiceRise 4.8s linear infinite}",
      "[data-quality=\"4\"].tv-theme-watermelon::after,[data-quality=\"5\"].tv-theme-watermelon::after,[data-quality=\"6\"].tv-theme-watermelon::after{content:\"🍉 JUICY SUMMER · СОЧНЫЙ АРБУЗ БОУЛИНГ!\";position:absolute;top:70px;right:22px;z-index:45;pointer-events:none;padding:6px 18px;border-radius:999px;background:linear-gradient(90deg,#f43f5e,#fb7185);border:3px solid #ecfccb;color:#ffffff;font-size:13px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;box-shadow:0 6px 18px rgba(244,63,94,.5);transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;animation:wmSignBob 6.4s ease-in-out infinite}",
      "@keyframes wmSeedsDrop{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes wmJuiceRise{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(0,-64px,0)}}",
      "@keyframes wmSignBob{0%,100%{transform:translate3d(0,0,0) rotate(-1.5deg)}50%{transform:translate3d(0,-4px,0) rotate(1.5deg)}}",
      "@keyframes wmPinSplash{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(0,-12px,0) rotate(-18deg) scale(.9);opacity:.85}100%{transform:translate3d(0,0,0) rotate(-12deg) scale(.75);opacity:.38}}",
    ].join("\n"),
  },

  idle: {
    bgClass: "bg-[#052e16]",
    textClass: "text-[#fda4af] font-sans font-black tracking-wide",
    ballClass: "bg-[#f43f5e]/30 border-2 border-[#a3e635]",
    emoji: "🍉",
    phase2: "СОЧНЫЙ ЛЕТНИЙ УДАР!",
    cta: "КАТИ АРБУЗ-ШАР ПРЯМО В ЦЕНТР!",
  },

  standby: {
    color: "#f43f5e",
    rgb: "244,63,94",
    second: "#a3e635",
    gradient: "from-[#f43f5e] via-[#fb7185] to-[#a3e635]",
  },

  welcome: {
    title: "ДОБРО ПОЖАЛОВАТЬ НА АРБУЗНЫЙ ФЕСТИВАЛЬ!",
    subtitle: "Сладкие страйки, освежающий фреш и 100% летнего настроения!",
    badge: "🍉 JUICY WATERMELON · FRESH",
    borderColor: "#a3e635",
    glowColor: "rgba(244,63,94,0.75)",
    emojis: ["🍉", "🍹", "🍓", "🍍"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#052e16] via-[#064e3b] to-[#4c0519]",
    trophy: "🏆",
    title: "САМЫЙ СОЧНЫЙ РЕЗУЛЬТАТ СЕЗОНА!",
    subtitle: "Мистер Арбуз угощает всех победителей освежающим фрешем!",
    winnerBadge: "🍉 КОРОЛЬ СОЧНОГО СТРАЙКА",
    titleClass: "text-[#fda4af] font-black uppercase tracking-wide",
  },

  banners: {
    border: "#a3e635",
    glow: "rgba(244,63,94,0.75)",
    anim: "bounce",
    badge: "🍉 СОЧНЫЙ АРБУЗ",
    bannerStyle: {
      bg: "rgba(5, 46, 22, 0.94)",
      border: "#fb7185",
      text: "#ffe4e6",
      font: "font-sans font-black",
    },
    emojis: {
      STRIKE: ["🍉", "💥", "🍹", "✨"],
      DOUBLE: ["🍉", "🍉", "🍓", "✨"],
      TRIPLE: ["🔥", "🍉", "🍍", "🏆"],
      TURKEY: ["🍉", "🍹", "🍓", "👑"],
      QUAD: ["💥", "🍉", "🍧", "👑"],
      FIVE_PLUS: ["👑", "🍉", "☀️", "🎉"],
      PERFECT: ["🏆", "🍉", "👑", "✨"],
      SPARE: ["🍹", "🍓", "✨"],
      SPLIT: ["🔀", "🍉", "😮"],
      FOUL: ["🚨", "🌱", "⚠️"],
      GUTTER: ["🌱", "💨", "🍉"],
      MISS: ["🌱", "☁️", "🍧"],
      PLAYER_JOINED: ["🍉", "🍹", "🍓", "🍍"],
      PLAYER_LEFT: ["👋", "🍉", "☀️"],
      PLAYER_ELIMINATED: ["🌱", "💨", "🍉"],
      PLAYER_LIFE_LOST: ["💔", "🌱", "⚠️"],
      _any: ["🍉", "🍹", "🍓"],
    },
    phrases: {
      good: [
        "МИСТЕР АРБУЗ: ВОТ ЭТО СОЧНЫЙ УДАР ПРЯМО В СЕРДЦЕВИНУ, {NAME}!",
        "ДОЛЬКА ФРЕШ: ОСВЕЖАЮЩИЙ СТРАЙК ОТ {NAME} НА 100 ГРАДУСОВ ЖАРЫ!",
        "КЛУБНИЧКА БЭБИ: КАКОЙ СЛАДКИЙ И КРАСИВЫЙ БРОСОК, {NAME}!",
        "АНАНАС СЁРФЕР: ПОЙМАЛ ЛЕТНЮЮ ВОЛНУ СТРАЙКОВ, {NAME}!",
      ],
      bad: [
        "ХИТРЫЙ СЕМЕЧКО: ОЙ-ОЙ, {NAME}, ШАР УКАТИЛСЯ КАК СЕМЕЧКО ПО СТОЛУ!",
        "АРБУЗНЫЙ СОРБЕТ: ОСТЫНЬ И ПРИЦЕЛЬСЯ ТОЧНО В ЦЕНТР, {NAME}!",
        "КАПИТАН ЛАЙМ: ДОБАВЬ ЧУТЬ БОЛЬШЕ ДРАЙВА В СЛЕДУЮЩИЙ БРОСОК, {NAME}!",
      ],
      welcome: [
        "МИСТЕР АРБУЗ: ДОБРО ПОЖАЛОВАТЬ НА АРБУЗНЫЙ ФЕСТИВАЛЬ, {NAME}!",
        "ДОЛЬКА ФРЕШ: ПРИВЕТ, {NAME}! ПОРЦИЯ СВЕЖИХ СТРАЙКОВ УЖЕ ЖДЁТ!",
        "СОЛНЫШКО ЛЕТО: ЖАРКИЙ ПРИВЕТ НОВОМУ ИГРОКУ {NAME}!",
      ],
      farewell: [
        "КЛУБНИЧКА БЭБИ: ДО ВСТРЕЧИ, {NAME}! СПАСИБО ЗА СЛАДКУЮ ИГРУ!",
        "МИСТЕР АРБУЗ: ОТЛИЧНЫЙ МАТЧ, {NAME}! ЗАХОДИ НА СВЕЖИЙ ФРЕШ!",
      ],
      eliminated: [
        "АРБУЗНЫЙ СОРБЕТ: {NAME} ОТПРАВЛЯЕТСЯ В ТЕНЁК ПИТЬ ПРОХЛАДНЫЙ ФРЕШ!",
      ],
    },
  },

  mascots: [
    {
      name: WATERMELON_CAST.mrwatermelon.name,
      role: WATERMELON_CAST.mrwatermelon.role,
      avatar: WATERMELON_CAST.mrwatermelon.avatar,
      emoji: "🍉",
      anim: "bounce",
      quotes: [
        "Бей прямо в сочную серединку пирамиды!",
        "Свежий арбуз-шар готов к супер-страйку!",
      ],
    },
    {
      name: WATERMELON_CAST.slice.name,
      role: WATERMELON_CAST.slice.role,
      avatar: WATERMELON_CAST.slice.avatar,
      emoji: "🍹",
      anim: "dance",
      quotes: [
        "Добавим летней свежести в каждый бросок!",
        "Один точный удар — и все 10 кеглей твои!",
      ],
    },
    {
      name: WATERMELON_CAST.lime.name,
      role: WATERMELON_CAST.lime.role,
      avatar: WATERMELON_CAST.lime.avatar,
      emoji: "🍋‍🟩",
      anim: "jump-spin",
      quotes: [
        "Цитрусовый заряд энергии на страйк!",
        "Быстрый разбег и сочный финиш!",
      ],
    },
    {
      name: WATERMELON_CAST.strawberry.name,
      role: WATERMELON_CAST.strawberry.role,
      avatar: WATERMELON_CAST.strawberry.avatar,
      emoji: "🍓",
      anim: "sway",
      quotes: [
        "Сладкая победа уже совсем близко!",
        "Покажи самый красивый бросок дня!",
      ],
    },
    {
      name: WATERMELON_CAST.pineapple.name,
      role: WATERMELON_CAST.pineapple.role,
      avatar: WATERMELON_CAST.pineapple.avatar,
      emoji: "🍍",
      anim: "patrol",
      quotes: [
        "Лови волну страйков на этой дорожке!",
        "Летний вайб и 100% точности!",
      ],
    },
    {
      name: WATERMELON_CAST.sun.name,
      role: WATERMELON_CAST.sun.role,
      avatar: WATERMELON_CAST.sun.avatar,
      emoji: "☀️",
      anim: "pulse",
      quotes: [
        "Сияй на табло ярче летнего солнца!",
        "Жаркая серия бросков начинается!",
      ],
    },
    {
      name: WATERMELON_CAST.seed.name,
      role: WATERMELON_CAST.seed.role,
      avatar: WATERMELON_CAST.seed.avatar,
      emoji: "🌱",
      anim: "wobble",
      quotes: [
        "Не проскользни мимо центра — целься чётко!",
        "Хе-хе, попробуй выбить все 10 кеглей!",
      ],
    },
    {
      name: WATERMELON_CAST.sorbet.name,
      role: WATERMELON_CAST.sorbet.role,
      avatar: WATERMELON_CAST.sorbet.avatar,
      emoji: "🍧",
      anim: "float",
      quotes: [
        "Холодная голова и горячий страйк!",
        "Ледяная точность в каждом фрейме!",
      ],
    },
  ],

  ballIndicator: {
    style: "custom",
    custom: {
      frameBg: "bg-[#042416]/95 shadow-[0_0_20px_rgba(244,63,94,0.32)]",
      frameBorder: "border-[3px] border-[#a3e635]",
      label: "🍉 ДОЛЬКИ",
      labelColor: "text-[#fda4af]",
      shape: "rounded-full",
      aimCls: "bg-[#f43f5e] border-[#ecfccb] text-white shadow-[0_0_16px_rgba(244,63,94,0.9)]",
      aimIcon: "🍉",
      closedCls: "bg-[#a3e635] border-white text-[#052e16]",
      closedIcon: "💥",
      missCls: "bg-[#064e3b] border-[#86efac]/50 text-[#bbf7d0]",
      missIcon: "🌱",
      readyCls: "bg-[#052e16] border-[#a3e635]/40 text-[#dcfce7]/60",
      bonusCls: "bg-gradient-to-r from-[#f43f5e] via-[#fb7185] to-[#a3e635] border-white text-white",
      bonusIcon: "🍧",
    },
  },

  pinDeck: {
    standFill: "#ffe4e6",
    standStroke: "#16a34a",
    stripeColor: "#f43f5e",
    numberColor: "#052e16",
    fallenFill: "#064e3b",
    fallenStroke: "#22c55e",
    fallenNumberColor: "#fda4af",
    deckBorder: "border-[#a3e635]/80",
    deckGlow: "rgba(244,63,94,0.45)",
    strikeText: "🍉 СОЧНЫЙ АРБУЗ-СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "sine",
    subWave: "triangle",
    fx: "cartoon_boing",
    reverbMix: 0.16,
    rhythmStyle: "playful",
    tempoBpm: 126,
    scale: Array.of(261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25),
    strikeJingle: {
      notes: [349.23, 440.0, 523.25, 659.25, 698.46, 880.0],
      durs: [0.11, 0.11, 0.11, 0.13, 0.13, 0.26],
      wave: "sine",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [349.23, 440.0, 523.25, 698.46],
      durs: [0.12, 0.12, 0.13, 0.24],
      wave: "sine",
    },
    missJingle: {
      notes: [440.0, 392.0, 349.23, 261.63],
      durs: [0.11, 0.11, 0.12, 0.22],
      wave: "triangle",
    },
    bgLoop: {
      notes: [349.23, 440.0, 523.25, 440.0, 392.0, 493.88, 523.25, 349.23],
      bass: [174.61, 174.61, 220.0, 220.0, 196.0, 196.0, 174.61, 174.61],
      stepMs: 235,
      wave: "sine",
    },
    sfx: { strike: "juicy_splash", spare: "marimba_ping", miss: "seed_flick", foul: "summer_whistle" },
  },
};

export default watermelon_theme;
