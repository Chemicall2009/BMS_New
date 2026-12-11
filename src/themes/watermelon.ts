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
      <circle cx="60" cy="60" r="56" fill="#052e16" stroke="#facc15" stroke-width="4"/>
      <circle cx="60" cy="62" r="38" fill="#16a34a" stroke="#052e16" stroke-width="3"/>
      <path d="M46 26 Q60 16 74 26" fill="none" stroke="#052e16" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M56 25 Q64 16 70 25" fill="none" stroke="#052e16" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="52" cy="48" r="7.5" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="68" cy="48" r="7.5" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="53" cy="48" r="2" fill="#0f172a"/>
      <circle cx="69" cy="48" r="2" fill="#0f172a"/>
      <ellipse cx="60" cy="67" rx="14" ry="11" fill="#d97706" stroke="#0f172a" stroke-width="2.2"/>
      <path d="M50 67 Q60 73 70 67" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="24" cy="76" r="13" fill="#f472b6" stroke="#0f172a" stroke-width="2"/>
      <circle cx="24" cy="76" r="4" fill="#0369a1" stroke="#0f172a" stroke-width="1.5"/>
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
      <circle cx="60" cy="60" r="56" fill="#500724" stroke="#f472b6" stroke-width="4"/>
      <path d="M34 46 C34 30 86 30 86 46 C86 72 68 96 60 98 C52 96 34 72 34 46 Z" fill="#e11d48" stroke="#ffffff" stroke-width="2"/>
      <polygon points="40,34 60,42 80,34 70,24 60,30 50,24" fill="#22c55e"/>
      <circle cx="51" cy="54" r="4" fill="#ffffff"/>
      <circle cx="69" cy="54" r="4" fill="#ffffff"/>
      <circle cx="52" cy="54" r="2" fill="#09090b"/>
      <circle cx="68" cy="54" r="2" fill="#09090b"/>
      <path d="M51 68 Q60 74 69 68 Z" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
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
    cardBorder: "border-[3px] border-[#a3e635]/70",
    textPrimary: "text-white",
    textSecondary: "text-[#dcfce7]",
    tableHeaderBg: "bg-[#042416]/95",
    tableRowHover: "hover:bg-[#f43f5e]/15",
    tableRowActive: "bg-gradient-to-r from-[#f43f5e]/30 via-[#fb7185]/25 to-[#a3e635]/20",
    timerBg: "bg-[#16a34a]",
    timerBorder: "border-[3px] border-[#ecfccb]",
    timerText: "text-white",
    tickerBg: "bg-[#052e16]",
    tickerText: "text-[#fda4af]",
    glowColor: "rgba(244,63,94,0.34)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--watermelon",
    customCss: [
      ".tv-theme-watermelon{background:radial-gradient(circle at 82% 18%,rgba(244,63,94,.22),transparent 45%),radial-gradient(circle at 16% 84%,rgba(163,230,53,.18),transparent 45%),repeating-linear-gradient(115deg,rgba(22,163,74,.14) 0px,rgba(22,163,74,.14) 24px,transparent 24px,transparent 56px),#052e16}",
      ".tv-theme-watermelon td[data-active-frame=\"true\"]{background:rgba(244,63,94,.25);box-shadow:inset 0 0 0 3px #a3e635}",
      ".tv-theme-watermelon [data-pin-state=\"fallen\"]{animation:wmPinSplash .46s cubic-bezier(.34,1.56,.64,1) 1}",
      ".tv-theme-fx--watermelon{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-fx--watermelon{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-fx--watermelon{border:4px solid #a3e635}",
      "[data-quality=\"3\"] .tv-theme-fx--watermelon,[data-quality=\"4\"] .tv-theme-fx--watermelon,[data-quality=\"5\"] .tv-theme-fx--watermelon,[data-quality=\"6\"] .tv-theme-fx--watermelon{border:4px solid #f43f5e;background-image:radial-gradient(circle 9px at 18% 24%,#f43f5e 52%,transparent 68%),radial-gradient(circle 8px at 54% 66%,#a3e635 52%,transparent 68%),radial-gradient(circle 9px at 84% 30%,#fb7185 52%,transparent 68%),radial-gradient(circle 7px at 36% 78%,#facc15 52%,transparent 68%);background-size:256px 256px;opacity:.52}",
      "[data-quality=\"4\"] .tv-theme-fx--watermelon::before,[data-quality=\"5\"] .tv-theme-fx--watermelon::before,[data-quality=\"6\"] .tv-theme-fx--watermelon::before{content:\"\";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 11px at 20% 25%,transparent 35%,#f43f5e 48%,#fda4af 62%,transparent 74%),radial-gradient(circle 10px at 64% 62%,transparent 35%,#a3e635 48%,#bef264 62%,transparent 74%),radial-gradient(circle 11px at 82% 35%,transparent 35%,#fb7185 48%,#fda4af 62%,transparent 74%);background-size:256px 256px;opacity:.62;animation:wmSeedsDrop 5.8s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-fx--watermelon::after,[data-quality=\"6\"] .tv-theme-fx--watermelon::after{content:\"\";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 6px at 25% 32%,#facc15 60%,transparent 76%),radial-gradient(circle 7px at 72% 70%,#ec4899 60%,transparent 76%);background-size:256px 256px;opacity:.55;animation:wmJuiceRise 6.4s linear infinite}",
      "[data-quality=\"4\"].tv-theme-watermelon::after,[data-quality=\"5\"].tv-theme-watermelon::after,[data-quality=\"6\"].tv-theme-watermelon::after{content:\"🍉 JUICY SUMMER · СОЧНЫЙ АРБУЗ БОУЛИНГ!\";position:absolute;top:70px;right:22px;z-index:45;pointer-events:none;padding:6px 18px;border-radius:999px;background:linear-gradient(90deg,#f43f5e,#fb7185);border:3px solid #ecfccb;color:#ffffff;font-size:13px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;box-shadow:0 6px 18px rgba(244,63,94,.5);transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;animation:wmSignBob 6.5s ease-in-out infinite}",
      "@keyframes wmSeedsDrop{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes wmJuiceRise{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(0,-64px,0)}}",
      "@keyframes wmSignBob{0%,100%{transform:translate3d(0,0,0) rotate(-1.5deg)}50%{transform:translate3d(0,-5px,0) rotate(1.5deg)}}",
      "@keyframes wmPinSplash{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(0,-12px,0) rotate(-20deg) scale(.9);opacity:.85}100%{transform:translate3d(0,0,0) rotate(-14deg) scale(.75);opacity:.38}}",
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
      DOUBLE: ["🍉", "🍉", "🍓", "🎉"],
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
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🍉",
      anim: "bounce",
      quotes: [
        "Уууу, розовый пончик с посыпкой за страйк!",
        "Ву-ху! Выбей все 10 кеглей!",
        "Ммм… свежий страйк на дорожке!",
      ],
    },
    {
      name: WATERMELON_CAST.slice.name,
      role: WATERMELON_CAST.slice.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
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
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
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
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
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
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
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
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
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
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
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
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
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
      frameBg: "bg-[#042416]/95 shadow-[0_0_20px_rgba(244,63,94,0.3)]",
      frameBorder: "border-[3px] border-[#a3e635]",
      label: "🍉 ДОЛЬКИ",
      labelColor: "text-[#fda4af]",
      shape: "rounded-full",
      aimCls: "bg-[#f43f5e] border-[#ecfccb] text-white shadow-[0_0_16px_rgba(244,63,94,0.9)] animate-pulse",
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
    reverbMix: 0.22,
    rhythmStyle: "playful",
    tempoBpm: 126,
    scale: Array.of(349.23, 440.0, 523.25, 659.25, 698.46, 880.0),
    strikeJingle: {
      notes: [349.23, 440.0, 523.25, 659.25, 698.46, 880.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.32],
      wave: "sine",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [349.23, 440.0, 523.25, 659.25, 523.25, 440.0, 392.0, 440.0, 349.23, 440.0, 523.25, 698.46, 659.25, 523.25, 440.0, 392.0, 440.0, 523.25, 659.25, 698.46, 880.0, 698.46, 659.25, 523.25, 440.0, 523.25, 698.46, 880.0, 1046.5, 880.0, 1046.5, 1046.5],
      durs: [0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.45],
      wave: "sine",
    },
    missJingle: {
      notes: [440.0, 392.0, 349.23, 261.63],
      durs: [0.11, 0.11, 0.11, 0.28],
      wave: "triangle",
    },
    bgLoop: {
      notes: [349.23, 440.0, 523.25, 659.25, 523.25, 440.0, 392.0, 440.0, 349.23, 440.0, 523.25, 698.46, 659.25, 523.25, 440.0, 392.0],
      bass: [174.62, 220.0, 261.62, 329.62, 261.62, 220.0, 196.0, 220.0, 174.62, 220.0, 261.62, 349.23, 329.62, 261.62, 220.0, 196.0],
      stepMs: 180,
      wave: "sine",
    },
    sfx: {
      strike: "watermelon_strike",
      spare: "watermelon_spare",
      miss: "watermelon_miss",
      foul: "watermelon_foul",
    },
  },
};

export default watermelon_theme;
