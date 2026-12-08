/**
 * ═══ ТЕМА BoWSys v5.33+ · «Зохан» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 * 8 персонажей диско-салона с векторными портретами, пузырьки Физзи-Бубблех,
 * диско-джинглы 80-х и звуки ножниц прямо в блоке audio, пиндек и индикатор шаров.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

export const ZOHAN_CAST: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  zohan: {
    name: "Зохан Двир",
    role: "Мастер укладки",
    emoji: "✂️",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#0284c7" stroke="#fde047" stroke-width="4"/>
      <path d="M26 112 L36 80 L84 80 L94 112 Z" fill="#ec4899" stroke="#082f49" stroke-width="2.5"/>
      <polygon points="50,80 60,96 70,80" fill="#fed7aa"/>
      <path d="M36 52 C36 22 84 22 84 52 Z" fill="#18181b"/>
      <rect x="45" y="38" width="30" height="42" rx="14" fill="#fed7aa" stroke="#082f49" stroke-width="2"/>
      <rect x="44" y="48" width="14" height="8" rx="2" fill="#09090b"/>
      <rect x="62" y="48" width="14" height="8" rx="2" fill="#09090b"/>
      <line x1="58" y1="51" x2="62" y2="51" stroke="#facc15" stroke-width="2"/>
      <path d="M48 64 Q60 68 72 64" fill="none" stroke="#18181b" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M51 71 Q60 76 69 71" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  dalia: {
    name: "Далия Хакбари",
    role: "Хозяйка салона",
    emoji: "💇‍♀️",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#831843" stroke="#f472b6" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#38bdf8" stroke="#082f49" stroke-width="2"/>
      <path d="M34 72 C34 26 86 26 86 72 Z" fill="#3f2305"/>
      <rect x="45" y="38" width="30" height="40" rx="14" fill="#fed7aa" stroke="#082f49" stroke-width="2"/>
      <circle cx="53" cy="52" r="3" fill="#082f49"/>
      <circle cx="67" cy="52" r="3" fill="#082f49"/>
      <path d="M52 67 Q60 73 68 67" fill="none" stroke="#ec4899" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  phantom: {
    name: "Фантом",
    role: "Главный соперник",
    emoji: "🕶️",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#082f49" stroke="#ef4444" stroke-width="4"/>
      <path d="M26 112 L34 80 L86 80 L94 112 Z" fill="#18181b" stroke="#fde047" stroke-width="2"/>
      <rect x="44" y="34" width="32" height="44" rx="14" fill="#fed7aa" stroke="#082f49" stroke-width="2"/>
      <rect x="44" y="46" width="32" height="9" rx="2" fill="#09090b"/>
      <path d="M48 64 H72 V74 H48 Z" fill="none" stroke="#18181b" stroke-width="2.5"/>
    </svg>`),
  },
  michael: {
    name: "Майкл",
    role: "Король диско",
    emoji: "🪩",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1e1b4b" stroke="#fde047" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#ffffff" stroke="#ec4899" stroke-width="2"/>
      <rect x="45" y="36" width="30" height="42" rx="14" fill="#fed7aa" stroke="#082f49" stroke-width="2"/>
      <path d="M42 40 C44 22 76 22 78 40 Z" fill="#78350f"/>
      <circle cx="53" cy="52" r="3" fill="#082f49"/>
      <circle cx="67" cy="52" r="3" fill="#082f49"/>
      <path d="M51 67 Q60 74 69 67" fill="none" stroke="#082f49" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`),
  },
  salim: {
    name: "Салим",
    role: "Таксист Нью-Йорка",
    emoji: "🚕",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#713f12" stroke="#facc15" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#facc15" stroke="#082f49" stroke-width="2"/>
      <rect x="45" y="36" width="30" height="42" rx="14" fill="#fed7aa" stroke="#082f49" stroke-width="2"/>
      <path d="M40 38 H82 L76 26 H44 Z" fill="#18181b"/>
      <circle cx="53" cy="52" r="3" fill="#082f49"/>
      <circle cx="67" cy="52" r="3" fill="#082f49"/>
      <path d="M51 67 Q60 73 69 67" fill="none" stroke="#082f49" stroke-width="2.2"/>
    </svg>`),
  },
  oori: {
    name: "Оори",
    role: "Фанат Физзи-Бубблех",
    emoji: "🥤",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#0c4a6e" stroke="#38bdf8" stroke-width="4"/>
      <rect x="42" y="34" width="36" height="58" rx="8" fill="#ec4899" stroke="#fde047" stroke-width="3"/>
      <text x="60" y="66" text-anchor="middle" font-size="11" font-weight="900" fill="#fde047" font-family="sans-serif">FIZZY</text>
      <circle cx="50" cy="24" r="4" fill="#bae6fd"/>
      <circle cx="68" cy="20" r="5" fill="#fde047"/>
    </svg>`),
  },
  client: {
    name: "Звезда Салона",
    role: "Шёлковый стиль",
    emoji: "💅",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#9d174d" stroke="#fde047" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#f472b6" stroke="#ffffff" stroke-width="2"/>
      <ellipse cx="60" cy="36" rx="28" ry="20" fill="#fde047"/>
      <rect x="45" y="40" width="30" height="38" rx="14" fill="#fed7aa" stroke="#082f49" stroke-width="2"/>
      <circle cx="53" cy="54" r="3" fill="#082f49"/>
      <circle cx="67" cy="54" r="3" fill="#082f49"/>
      <path d="M53 68 Q60 73 67 68" fill="none" stroke="#ec4899" stroke-width="2.5"/>
    </svg>`),
  },
  discoball: {
    name: "Диско-Шар 80-х",
    role: "Талисман танцпола",
    emoji: "✨",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#082f49" stroke="#38bdf8" stroke-width="4"/>
      <line x1="60" y1="6" x2="60" y2="26" stroke="#fde047" stroke-width="3"/>
      <circle cx="60" cy="62" r="36" fill="#e2e8f0" stroke="#38bdf8" stroke-width="3"/>
      <line x1="26" y1="50" x2="94" y2="50" stroke="#94a3b8" stroke-width="2"/>
      <line x1="24" y1="62" x2="96" y2="62" stroke="#94a3b8" stroke-width="2"/>
      <line x1="26" y1="74" x2="94" y2="74" stroke="#94a3b8" stroke-width="2"/>
      <line x1="48" y1="28" x2="48" y2="96" stroke="#94a3b8" stroke-width="2"/>
      <line x1="60" y1="26" x2="60" y2="98" stroke="#94a3b8" stroke-width="2"/>
      <line x1="72" y1="28" x2="72" y2="96" stroke="#94a3b8" stroke-width="2"/>
      <circle cx="48" cy="50" r="4" fill="#ec4899"/>
      <circle cx="72" cy="74" r="4" fill="#facc15"/>
    </svg>`),
  },
};

const zohan_theme: ThemePlugin = {
  id: "zohan",
  name: "Зохан",
  category: "movies",
  genre: "Диско",
  styleLabel: "ULTRA+",
  emoji: "✂️",
  previewBg: "linear-gradient(135deg,#0284c7 0%,#ec4899 55%,#facc15 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#0284c7] via-[#0e7490] to-[#831843]",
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
    glowColor: "rgba(236,72,153,0.28)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--zohan",
    customCss: [
      ".tv-theme-zohan{background:#0284c7}",
      ".tv-theme-zohan td[data-active-frame=\"true\"]{background:rgba(253,224,71,.18);box-shadow:inset 0 0 0 1.5px #fde047}",
      ".tv-theme-zohan [data-pin-state=\"fallen\"]{animation:zohanPinDisco .46s ease-out 1}",
      ".tv-theme-fx--zohan{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-fx--zohan{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-fx--zohan{border:3px solid rgba(253,224,71,.5)}",
      "[data-quality=\"3\"] .tv-theme-fx--zohan{border:3px solid rgba(244,114,182,.65);background-image:radial-gradient(3.5px 3.5px at 14% 25%,#38bdf8 75%,transparent),radial-gradient(3.5px 3.5px at 48% 64%,#f472b6 75%,transparent),radial-gradient(3.5px 3.5px at 82% 38%,#fde047 75%,transparent);background-size:256px 256px;opacity:.48}",
      "[data-quality=\"4\"] .tv-theme-fx--zohan,[data-quality=\"5\"] .tv-theme-fx--zohan,[data-quality=\"6\"] .tv-theme-fx--zohan{border:3px solid rgba(253,224,71,.85);background-image:radial-gradient(4px 4px at 12% 20%,#fff 35%,#38bdf8 75%,transparent),radial-gradient(4.5px 4.5px at 42% 68%,#fef08a 35%,#ec4899 75%,transparent),radial-gradient(4px 4px at 76% 30%,#fff 35%,#facc15 75%,transparent),radial-gradient(3.5px 3.5px at 90% 80%,#bae6fd 65%,transparent);background-size:256px 256px;opacity:.5}",
      "[data-quality=\"4\"] .tv-theme-fx--zohan::before,[data-quality=\"5\"] .tv-theme-fx--zohan::before,[data-quality=\"6\"] .tv-theme-fx--zohan::before{content:\"\";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 16px at 10% 18%,#fff 35%,#facc15 75%,transparent),radial-gradient(4px 4px at 24% 55%,#fff 35%,#ec4899 75%,transparent),radial-gradient(3px 18px at 38% 30%,#e0f2fe 35%,#38bdf8 75%,transparent),radial-gradient(4.5px 4.5px at 54% 78%,#fef08a 35%,#f472b6 75%,transparent),radial-gradient(3px 16px at 68% 22%,#fff 35%,#fde047 75%,transparent),radial-gradient(4px 4px at 84% 62%,#fff 35%,#06b6d4 75%,transparent);background-size:256px 256px;opacity:.68;animation:zohanBubbleRise 3.6s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-fx--zohan,[data-quality=\"6\"] .tv-theme-fx--zohan{border:4px solid #fde047}",
      "[data-quality=\"5\"] .tv-theme-fx--zohan::after,[data-quality=\"6\"] .tv-theme-fx--zohan::after{content:\"\";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(4.5px 4.5px at 14% 28%,#fff 30%,#facc15 72%,transparent),radial-gradient(4px 4px at 30% 70%,#fff 30%,#ec4899 72%,transparent),radial-gradient(5px 5px at 48% 18%,#fff 30%,#38bdf8 72%,transparent),radial-gradient(4px 4px at 66% 64%,#fef08a 35%,#f472b6 75%,transparent),radial-gradient(4.5px 4.5px at 82% 36%,#fff 30%,#fde047 72%,transparent),radial-gradient(4px 4px at 94% 82%,#fff 35%,#ec4899 75%,transparent);background-size:256px 256px;opacity:.55;animation:zohanDiscoSwarm 5.2s ease-in-out infinite alternate}",
      "[data-quality=\"4\"].tv-theme-zohan::after,[data-quality=\"5\"].tv-theme-zohan::after,[data-quality=\"6\"].tv-theme-zohan::after{content:\"🪩 ДИСКО-ДИСКО! GOOD GOOD! ✂️\";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#ec4899,#f59e0b,#06b6d4);border:2px solid #fde047;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:zohanBanner 18s ease-in-out infinite}",
      "@keyframes zohanBubbleRise{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes zohanDiscoSwarm{0%{transform:translate3d(-24px,-20px,0)}100%{transform:translate3d(24px,20px,0)}}",
      "@keyframes zohanBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}",
      "@keyframes zohanPinDisco{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-6px,0) rotate(18deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.38}}",
    ].join("\n"),
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#0284c7] via-[#0e7490] to-[#831843]",
    textClass: "text-[#fde047]",
    ballClass: "bg-[#ec4899]/25 border-2 border-[#fde047]/60",
    emoji: "✂️",
    phase2: "ДИСКО-ДИСКО! ВРЕМЯ ПОБЕЖДАТЬ!",
    cta: "Сделай шёлково-гладкий бросок!",
  },
  standby: { color: "#38bdf8", rgb: "56,189,248", second: "#f472b6", gradient: "from-cyan-300 via-pink-400 to-amber-300" },
  welcome: {
    title: "ДИСКО-ДИСКО! ДОБРО ПОЖАЛОВАТЬ!",
    subtitle: "Глоток Физзи-Бубблех — и делаем шёлково-гладкий страйк!",
    badge: "🪩 ДИСКО · ЗОХАН",
    borderColor: "#fde047",
    glowColor: "rgba(236,72,153,0.75)",
    emojis: ["✂️", "🪩", "🥤", "🔥"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#0284c7] via-[#0e7490] to-[#831843]",
    trophy: "🪩",
    title: "ДИСКО-ДИСКО! ХОРОШО-ХОРОШО!",
    subtitle: "ВЕЧЕРИНКА 80-Х ЗАВЕРШИЛАСЬ ТРИУМФОМ!",
    winnerBadge: "✂️ КОРОЛЬ ДИСКО",
    titleClass: "text-[#fde047]",
  },
  banners: {
    border: "#fde047",
    glow: "rgba(236,72,153,0.75)",
    badge: "🪩 Зохан ULTRA+",
    anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#831843] via-[#be185d] to-[#0284c7]",
      border: "border-[#fde047]",
      text: "text-white",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["✂️", "🪩", "🥤", "🔥", "💥"],
      DOUBLE: ["🪩", "✂️", "🔥"],
      TRIPLE: ["🪩", "👑", "🔥", "✂️"],
      TURKEY: ["🪩", "👑", "🔥", "✂️", "🥤"],
      QUAD: ["👑", "🪩", "✂️", "🔥"],
      FIVE_PLUS: ["🌟", "👑", "🪩", "✂️"],
      PERFECT: ["👑", "🪩", "✂️", "🏆", "🥤"],
      SPARE: ["🪩", "✨", "✂️", "🥤"],
      SPLIT: ["✂️", "🪩", "✨"],
      FOUL: ["⚠️", "🚫", "🥤"],
      GUTTER: ["💨", "🥤", "🪩"],
      MISS: ["🥤", "💨", "🪩"],
      PLAYER_JOINED: ["🪩", "✂️", "🥤", "✨"],
      PLAYER_LEFT: ["👋", "🪩", "✂️"],
      PLAYER_ELIMINATED: ["🥤", "🪩", "✂️"],
      PLAYER_LIFE_LOST: ["💔", "🥤", "⚠️"],
      _any: ["✂️", "🪩", "🥤"],
    },
    phrases: {
      good: [
        "ЗОХАН ДВИР: ДИСКО-ДИСКО! ХОРОШО-ХОРОШО, {NAME}!",
        "ДАЛИЯ ХАКБАРИ: ШЁЛКОВО-ГЛАДКИЙ СТРАЙК ОТ {NAME}!",
        "ДИСКО-ШАР 80-Х: ВОТ ЭТО ЗАЖИГАТЕЛЬНЫЙ УДАР, {NAME}!",
        "ООРИ: ГЛОТОК ФИЗЗИ-БУББЛЕХ ЗА СУПЕР-БРОСОК {NAME}!",
      ],
      bad: [
        "ООРИ: ГЛОТОК СЛАДКОЙ ГАЗИРОВКИ, {NAME}!",
        "ЗОХАН ДВИР: СЛЕДУЮЩИЙ БРОСОК — ЧИСТОЕ ДИСКО, {NAME}!",
        "САЛИМ: НЕ ПЕРЕЖИВАЙ, {NAME}, СЕЙЧАС ВЫРУЛИМ НА ТАНЦПОЛ!",
      ],
      welcome: [
        "ЗОХАН ДВИР: ДИСКО-ДИСКО! ВСТРЕЧАЕМ {NAME}!",
        "МАЙКЛ: НОВЫЙ КОРОЛЬ ТАНЦПОЛА — {NAME}!",
      ],
      farewell: [
        "ЗОХАН ДВИР: ГУД-ГУД, {NAME} · ДО НОВОЙ ДИСКОТЕКИ!",
        "ДАЛИЯ ХАКБАРИ: СПАСИБО ЗА СТИЛЬНУЮ ИГРУ, {NAME}!",
      ],
      eliminated: [
        "ФАНТОМ: {NAME} ЗАВЕРШАЕТ ДИСКО-МАРАФОН · ГУД-ГУД!",
        "МАЙКЛ: ВЕЧЕРИНКА ДЛЯ {NAME} ОКОНЧЕНА!",
      ],
    },
  },
  mascots: [
    {
      name: ZOHAN_CAST.zohan.name,
      role: ZOHAN_CAST.zohan.role,
      avatar: ZOHAN_CAST.zohan.avatar,
      emoji: "✂️",
      anim: "patrol",
      quotes: ["ДИСКО-ДИСКО! ХОРОШО-ХОРОШО, {NAME}!", "Подравняем все 10 кеглей одним броском, {NAME}!"],
    },
    {
      name: ZOHAN_CAST.dalia.name,
      role: ZOHAN_CAST.dalia.role,
      avatar: ZOHAN_CAST.dalia.avatar,
      emoji: "💇‍♀️",
      anim: "sway",
      quotes: ["Шёлково-гладкий страйк ждёт тебя, {NAME}!"],
    },
    {
      name: ZOHAN_CAST.phantom.name,
      role: ZOHAN_CAST.phantom.role,
      avatar: ZOHAN_CAST.phantom.avatar,
      emoji: "🕶️",
      anim: "wobble",
      quotes: ["Посмотрим, сможешь ли ты обойти меня на танцполе, {NAME}!"],
    },
    {
      name: ZOHAN_CAST.michael.name,
      role: ZOHAN_CAST.michael.role,
      avatar: ZOHAN_CAST.michael.avatar,
      emoji: "🪩",
      anim: "dance",
      quotes: ["Включаем огни 80-х для твоего лучшего броска!"],
    },
    {
      name: ZOHAN_CAST.salim.name,
      role: ZOHAN_CAST.salim.role,
      avatar: ZOHAN_CAST.salim.avatar,
      emoji: "🚕",
      anim: "bounce",
      quotes: ["Довезу твой шар прямо в карман без пробок, {NAME}!"],
    },
    {
      name: ZOHAN_CAST.oori.name,
      role: ZOHAN_CAST.oori.role,
      avatar: ZOHAN_CAST.oori.avatar,
      emoji: "🥤",
      anim: "pulse",
      quotes: ["Зарядись Физзи-Бубблех и выбей страйк, {NAME}!"],
    },
    {
      name: ZOHAN_CAST.client.name,
      role: ZOHAN_CAST.client.role,
      avatar: ZOHAN_CAST.client.avatar,
      emoji: "💅",
      anim: "jump-spin",
      quotes: ["Какой стильный разбег — просто диско-класс!"],
    },
    {
      name: ZOHAN_CAST.discoball.name,
      role: ZOHAN_CAST.discoball.role,
      avatar: ZOHAN_CAST.discoball.avatar,
      emoji: "✨",
      anim: "float",
      quotes: ["Сияй на дорожке ярче зеркального шара, {NAME}!"],
    },
  ],
  ballIndicator: {
    style: "zohan-disco",
    custom: {
      frameBg: "bg-[#082f49]/95",
      frameBorder: "border-[#fde047]",
      closedCls: "bg-gradient-to-br from-[#ec4899] to-[#facc15] border-white text-slate-950 scale-105",
      missCls: "bg-slate-950 border-pink-900 text-pink-400",
      aimCls: "bg-[#831843] border-[#fde047] text-[#fde047] animate-pulse",
      readyCls: "bg-[#0c4a6e] border-[#38bdf8]/45 text-[#bae6fd]/60",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-[#ec4899] to-[#38bdf8] border-white text-slate-950 scale-105",
      closedIcon: "🪩",
      missIcon: "🥤",
      aimIcon: "✂️",
      ball1Icon: "✂️",
      ball2Icon: "🪩",
      bonusIcon: "👑",
      label: "🪩 DISCO",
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
    strikeText: "🪩 ДИСКО-ДИСКО! СТРАЙК!",
    fallEffect: "sparks",
  },
  audio: {
    leadWave: "sawtooth",
    subWave: "sine",
    fx: "zohan_disco",
    reverbMix: 0.22,
    rhythmStyle: "disco",
    tempoBpm: 126,
    scale: Array.of(329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99),
    strikeJingle: {
      notes: [329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.32],
      wave: "sawtooth",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [329.63, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0, 493.88, 329.63, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 440.0, 392.0, 493.88, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 659.25, 783.99, 880.0, 987.77, 880.0, 987.77, 987.77],
      durs: [0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.45],
      wave: "sawtooth",
    },
    missJingle: {
      notes: [493.88, 440.0, 392.0, 329.63, 246.94],
      durs: [0.11, 0.11, 0.11, 0.11, 0.28],
      wave: "sine",
    },
    bgLoop: {
      notes: [329.63, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0, 493.88, 329.63, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 440.0],
      bass: [164.81, 246.94, 293.67, 329.62, 293.67, 246.94, 220.0, 246.94, 164.81, 246.94, 293.67, 392.0, 329.62, 293.67, 246.94, 220.0],
      stepMs: 180,
      wave: "sawtooth",
    },
    sfx: {
      strike: "zohan_strike",
      spare: "zohan_spare",
      miss: "zohan_miss",
      foul: "zohan_foul",
    },
  },
};
export default zohan_theme;
