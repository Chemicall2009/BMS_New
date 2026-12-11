/**
 * ═══ ТЕМА BoWSys v5.33+ · «Грузовичок Лёва» KIDS ULTRA+ ═══
 * Яркая детская тема по мотивам любимого мультфильма про стройку, машинки и конструктор.
 * 10 узнаваемых героев: Грузовичок Лёва, Экскаватор Капу, Роботы Тик и Ток,
 * Погрузчик Грузик, Бетономешалка, Кран, Бульдозер, Каток и Вертолёт.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

export const GRAZOVICHKA_CAST: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  leva: {
    name: "Грузовичок Лёва",
    role: "Главный строитель · Синий кузов",
    emoji: "🚚",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#38bdf8" stroke="#facc15" stroke-width="5"/>
      <rect x="20" y="54" width="44" height="30" rx="6" fill="#2563eb" stroke="#1e3a8a" stroke-width="2.5"/>
      <path d="M64 46 H86 L96 62 V84 H64 Z" fill="#fb923c" stroke="#9a3412" stroke-width="2.5"/>
      <rect x="68" y="50" width="16" height="12" rx="3" fill="#e0f2fe"/>
      <path d="M58 44 Q74 30 92 44 Z" fill="#facc15" stroke="#ca8a04" stroke-width="2"/>
      <rect x="78" y="40" width="18" height="4" rx="2" fill="#facc15"/>
      <circle cx="78" cy="70" r="3" fill="#1e293b"/>
      <circle cx="88" cy="70" r="3" fill="#1e293b"/>
      <path d="M77 76 Q83 81 89 76" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="36" cy="86" r="11" fill="#1e293b" stroke="#f8fafc" stroke-width="3"/>
      <circle cx="36" cy="86" r="4" fill="#facc15"/>
      <circle cx="80" cy="86" r="11" fill="#1e293b" stroke="#f8fafc" stroke-width="3"/>
      <circle cx="80" cy="86" r="4" fill="#facc15"/>
    </svg>`),
  },
  kapu: {
    name: "Экскаватор Капу",
    role: "Лучший друг Лёвы · Жёлтый ковш",
    emoji: "🚜",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#fef08a" stroke="#22c55e" stroke-width="5"/>
      <rect x="44" y="46" width="46" height="34" rx="8" fill="#facc15" stroke="#a16207" stroke-width="2.5"/>
      <rect x="52" y="50" width="22" height="14" rx="3" fill="#e0f2fe"/>
      <path d="M44 62 L24 44 L16 62 L28 74 L34 62 Z" fill="#22c55e" stroke="#15803d" stroke-width="2.5"/>
      <circle cx="60" cy="57" r="2.8" fill="#1e293b"/>
      <circle cx="68" cy="57" r="2.8" fill="#1e293b"/>
      <path d="M56 71 Q66 77 76 71" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
      <rect x="40" y="80" width="54" height="14" rx="7" fill="#334155" stroke="#f8fafc" stroke-width="2.5"/>
      <circle cx="50" cy="87" r="4" fill="#facc15"/>
      <circle cx="67" cy="87" r="4" fill="#facc15"/>
      <circle cx="84" cy="87" r="4" fill="#facc15"/>
    </svg>`),
  },
  robotTik: {
    name: "Робот Тик",
    role: "Весёлый изобретатель · Красный",
    emoji: "🤖",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#fee2e2" stroke="#ef4444" stroke-width="5"/>
      <line x1="60" y1="18" x2="60" y2="32" stroke="#ef4444" stroke-width="4"/>
      <circle cx="60" cy="16" r="6" fill="#facc15"/>
      <rect x="36" y="32" width="48" height="36" rx="10" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>
      <rect x="43" y="40" width="34" height="16" rx="5" fill="#e0f2fe"/>
      <circle cx="52" cy="48" r="3.5" fill="#0284c7"/>
      <circle cx="68" cy="48" r="3.5" fill="#0284c7"/>
      <path d="M50 61 H70" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>
      <rect x="34" y="72" width="52" height="26" rx="8" fill="#f87171" stroke="#991b1b" stroke-width="2.5"/>
      <circle cx="48" cy="85" r="4" fill="#facc15"/>
      <circle cx="60" cy="85" r="4" fill="#22c55e"/>
      <circle cx="72" cy="85" r="4" fill="#38bdf8"/>
    </svg>`),
  },
  robotTok: {
    name: "Робот Ток",
    role: "Мастер деталей · Синий",
    emoji: "⚙️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#dbeafe" stroke="#2563eb" stroke-width="5"/>
      <line x1="48" y1="20" x2="54" y2="32" stroke="#2563eb" stroke-width="3.5"/>
      <line x1="72" y1="20" x2="66" y2="32" stroke="#2563eb" stroke-width="3.5"/>
      <circle cx="48" cy="18" r="4.5" fill="#fb923c"/>
      <circle cx="72" cy="18" r="4.5" fill="#fb923c"/>
      <rect x="36" y="32" width="48" height="36" rx="10" fill="#2563eb" stroke="#1e3a8a" stroke-width="2.5"/>
      <rect x="43" y="40" width="34" height="16" rx="5" fill="#fef08a"/>
      <circle cx="52" cy="48" r="3.5" fill="#1e293b"/>
      <circle cx="68" cy="48" r="3.5" fill="#1e293b"/>
      <path d="M51 60 Q60 66 69 60" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
      <rect x="34" y="72" width="52" height="26" rx="8" fill="#60a5fa" stroke="#1e3a8a" stroke-width="2.5"/>
      <rect x="46" y="79" width="28" height="12" rx="4" fill="#facc15"/>
    </svg>`),
  },
  gruzik: {
    name: "Погрузчик Грузик",
    role: "Сортировщик кубиков",
    emoji: "🏗️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#ffedd5" stroke="#f97316" stroke-width="5"/>
      <rect x="42" y="44" width="46" height="38" rx="8" fill="#f97316" stroke="#9a3412" stroke-width="2.5"/>
      <rect x="48" y="50" width="24" height="16" rx="4" fill="#e0f2fe"/>
      <path d="M24 38 V82 H42" fill="none" stroke="#334155" stroke-width="5" stroke-linecap="round"/>
      <rect x="20" y="62" width="16" height="16" rx="3" fill="#facc15" stroke="#a16207" stroke-width="2"/>
      <circle cx="56" cy="58" r="2.8" fill="#1e293b"/>
      <circle cx="66" cy="58" r="2.8" fill="#1e293b"/>
      <circle cx="50" cy="86" r="10" fill="#1e293b" stroke="#fff" stroke-width="2.5"/>
      <circle cx="80" cy="86" r="10" fill="#1e293b" stroke="#fff" stroke-width="2.5"/>
    </svg>`),
  },
  mixer: {
    name: "Бетономешалка",
    role: "Крутит весёлый барабан",
    emoji: "🌀",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#dcfce7" stroke="#16a34a" stroke-width="5"/>
      <ellipse cx="46" cy="58" rx="24" ry="18" transform="rotate(-18 46 58)" fill="#22c55e" stroke="#14532d" stroke-width="2.5"/>
      <path d="M32 52 L60 64" stroke="#facc15" stroke-width="5"/>
      <path d="M68 48 H88 L96 64 V82 H68 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="2.5"/>
      <circle cx="40" cy="86" r="10" fill="#1e293b" stroke="#fff" stroke-width="2.5"/>
      <circle cx="82" cy="86" r="10" fill="#1e293b" stroke="#fff" stroke-width="2.5"/>
    </svg>`),
  },
  crane: {
    name: "Подъёмный Кран",
    role: "Достаёт до самых звёзд",
    emoji: "🏗️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#fef9c3" stroke="#eab308" stroke-width="5"/>
      <path d="M34 84 L74 34 L82 40 L48 84 Z" fill="#facc15" stroke="#a16207" stroke-width="2.5"/>
      <line x1="78" y1="38" x2="78" y2="62" stroke="#334155" stroke-width="3"/>
      <polygon points="78,60 72,70 84,70" fill="#ef4444"/>
      <rect x="28" y="76" width="64" height="16" rx="8" fill="#2563eb" stroke="#1e3a8a" stroke-width="2.5"/>
    </svg>`),
  },
  bulldozer: {
    name: "Бульдозер",
    role: "Расчищает дорожку к страйку",
    emoji: "🚧",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#fae8ff" stroke="#c026d3" stroke-width="5"/>
      <rect x="44" y="44" width="46" height="36" rx="8" fill="#f59e0b" stroke="#92400e" stroke-width="2.5"/>
      <path d="M22 54 Q18 70 28 84 H40 V54 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>
      <rect x="42" y="80" width="50" height="14" rx="7" fill="#1e293b" stroke="#fff" stroke-width="2.5"/>
    </svg>`),
  },
  plane: {
    name: "Самолётик",
    role: "Приносит бонусы с неба",
    emoji: "✈️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#e0f2fe" stroke="#0284c7" stroke-width="5"/>
      <ellipse cx="60" cy="62" rx="34" ry="14" fill="#ffffff" stroke="#0284c7" stroke-width="2.5"/>
      <polygon points="52,62 68,62 58,34 46,34" fill="#ef4444"/>
      <polygon points="52,62 68,62 58,90 46,90" fill="#ef4444"/>
      <circle cx="76" cy="59" r="3" fill="#1e293b"/>
      <path d="M72 67 Q78 72 84 67" fill="none" stroke="#1e293b" stroke-width="2.2"/>
    </svg>`),
  },
  blocks: {
    name: "Весёлые Кубики",
    role: "Конструктор чемпионов",
    emoji: "🧱",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#fef3c7" stroke="#f59e0b" stroke-width="5"/>
      <rect x="26" y="58" width="32" height="32" rx="6" fill="#ef4444" stroke="#fff" stroke-width="2.5"/>
      <rect x="62" y="58" width="32" height="32" rx="6" fill="#22c55e" stroke="#fff" stroke-width="2.5"/>
      <rect x="44" y="26" width="32" height="32" rx="6" fill="#3b82f6" stroke="#fff" stroke-width="2.5"/>
      <text x="60" y="47" text-anchor="middle" font-size="16" font-weight="900" fill="#facc15" font-family="sans-serif">★</text>
    </svg>`),
  },
};

const grazovik_theme: ThemePlugin = {
  id: "grazovik",
  name: "Грузовичок Лёва",
  category: "kids",
  genre: "Детский мультфильм · Стройка",
  styleLabel: "KIDS+",
  emoji: "🚚",
  previewBg: "linear-gradient(135deg,#0284c7 0%,#38bdf8 52%,#facc15 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#0284c7] via-[#38bdf8] to-[#facc15]",
    headerBg: "bg-[#1e3a8a]/95 text-white border-b-4 border-[#facc15]",
    accent: "bg-gradient-to-r from-[#fb923c] to-[#facc15]",
    accentText: "text-[#fef08a]",
    cardBg: "bg-[#0c4a6e]/92",
    cardBorder: "border-[#facc15]/80 border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#e0f2fe]",
    tableHeaderBg: "bg-[#2563eb]/45",
    tableRowHover: "hover:bg-[#facc15]/20",
    tableRowActive: "bg-[#fb923c]/35 border-l-4 border-[#facc15]",
    timerBg: "bg-[#f97316]",
    timerBorder: "border-[#fef08a]",
    timerText: "text-white",
    tickerBg: "bg-[#1e3a8a]",
    tickerText: "text-[#fef08a]",
    glowColor: "rgba(250,204,21,0.75)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--grazovik",
    customCss: [
      ".tv-theme-grazovik{background:#0284c7}",
      ".tv-theme-grazovik td[data-active-frame=\"true\"]{background:rgba(250,204,21,.24);box-shadow:inset 0 0 0 2px #facc15}",
      ".tv-theme-grazovik [data-pin-state=\"fallen\"]{animation:levaPinHop .46s ease-out 1}",
      ".tv-theme-fx--grazovik{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-fx--grazovik{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-fx--grazovik{border:4px solid rgba(250,204,21,.65)}",
      "[data-quality=\"3\"] .tv-theme-fx--grazovik{border:4px solid rgba(250,204,21,.8);background-image:radial-gradient(6px 6px at 14% 25%,#facc15 75%,transparent),radial-gradient(6px 6px at 48% 64%,#fb923c 75%,transparent),radial-gradient(6px 6px at 82% 38%,#4ade80 75%,transparent);background-size:240px 240px;opacity:.55}",
      "[data-quality=\"4\"] .tv-theme-fx--grazovik,[data-quality=\"5\"] .tv-theme-fx--grazovik,[data-quality=\"6\"] .tv-theme-fx--grazovik{border:4px solid rgba(250,204,21,.9);background-image:radial-gradient(7px 7px at 12% 20%,#fef08a 40%,#facc15 80%,transparent),radial-gradient(7px 7px at 26% 58%,#fed7aa 40%,#fb923c 80%,transparent),radial-gradient(7px 7px at 44% 32%,#bbf7d0 40%,#22c55e 80%,transparent),radial-gradient(7px 7px at 64% 74%,#fecaca 40%,#ef4444 80%,transparent),radial-gradient(7px 7px at 84% 26%,#e0f2fe 40%,#38bdf8 80%,transparent);background-size:240px 240px;opacity:.68;animation:levaBlocksFloat 4s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-fx--grazovik::after,[data-quality=\"6\"] .tv-theme-fx--grazovik::after{content:\"🚚 БИ-БИП! ГРУЗОВИЧОК ЛЁВА ВЕЗЁТ СТРАЙКИ! 🧱\";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:7px 18px;border-radius:999px;background:linear-gradient(90deg,#2563eb,#fb923c,#facc15);border:3px solid #ffffff;color:#ffffff;font-size:13px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;text-shadow:0 1px 2px rgba(0,0,0,.45);transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:levaBanner 18s ease-in-out infinite}",
      "@keyframes levaBlocksFloat{0%{transform:translate3d(0,48px,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes levaBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}",
      "@keyframes levaPinHop{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-8px,0) rotate(16deg) scale(.86);opacity:.8}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.4}}",
    ].join("\n"),
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#0284c7] via-[#38bdf8] to-[#facc15]",
    textClass: "text-white",
    ballClass: "bg-[#fb923c]/35 border-4 border-[#fef08a]",
    emoji: "🚚",
    phase2: "БИ-БИП! ПОРА СОБИРАТЬ КУБИКИ!",
    cta: "Кати шар и помогай Грузовичку Лёве!",
  },
  standby: {
    color: "#38bdf8",
    rgb: "56,189,248",
    second: "#facc15",
    gradient: "from-sky-400 via-amber-300 to-orange-400",
  },
  welcome: {
    title: "БИ-БИП! ПРИВЕТ, ДРУЗЬЯ!",
    subtitle: "Грузовичок Лёва и Экскаватор Капу готовы к игре!",
    badge: "🚚 Грузовичок Лёва · Детская тема",
    borderColor: "#facc15",
    glowColor: "rgba(250,204,21,0.75)",
    emojis: ["🚚", "🚜", "🤖", "🧱"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#1d4ed8] via-[#0284c7] to-[#f59e0b]",
    trophy: "🏆",
    title: "УРА! ВСЕ КУБИКИ СОБРАНЫ!",
    subtitle: "ГРУЗОВИЧОК ЛЁВА ПОЗДРАВЛЯЕТ ЧЕМПИОНОВ!",
    winnerBadge: "🚚 ГЛАВНЫЙ СТРОИТЕЛЬ",
    titleClass: "text-[#fef08a]",
  },
  banners: {
    border: "#facc15",
    glow: "rgba(250,204,21,0.75)",
    badge: "Грузовичок Лёва",
    anim: "bounce",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#2563eb] via-[#fb923c] to-[#facc15]",
      border: "border-white",
      text: "text-white",
      font: "font-sans font-black tracking-wide",
    },
    emojis: {
      STRIKE: ["🚚", "🧱", "⭐", "🎉"],
      DOUBLE: ["🚚", "🚜", "⭐"],
      TRIPLE: ["🚚", "🤖", "🏆", "⭐"],
      TURKEY: ["🚚", "🚜", "🤖", "🏆", "🎉"],
      QUAD: ["👑", "🚚", "🚜", "🌟"],
      FIVE_PLUS: ["🌟", "👑", "🚚", "🎉"],
      PERFECT: ["🏆", "🚚", "🚜", "🤖", "⭐"],
      SPARE: ["🚚", "🧱", "✨", "👏"],
      SPLIT: ["🚜", "🧱", "✨"],
      FOUL: ["🚧", "⚠️", "🚚"],
      GUTTER: ["💨", "🚚", "🌈"],
      MISS: ["🧱", "🚚", "💪"],
      PLAYER_JOINED: ["🚚", "👋", "🧱", "✨"],
      PLAYER_LEFT: ["👋", "🚚", "🌈"],
      PLAYER_ELIMINATED: ["🚚", "⭐", "👏"],
      PLAYER_LIFE_LOST: ["🔧", "🚚", "💪"],
      _any: ["🚚", "🚜", "🧱"],
    },
    phrases: {
      good: [
        "ГРУЗОВИЧОК ЛЁВА: БИ-БИП! ОТЛИЧНЫЙ СТРАЙК, {NAME}!",
        "ЭКСКАВАТОР КАПУ: ВОТ ЭТО ДА, {NAME}! ВСЕ КЕГЛИ В КУЗОВЕ!",
        "РОБОТ ТИК И ТОК: СУПЕР-СБОРКА ОТ {NAME}! МОЛОДЕЦ!",
        "ПОГРУЗЧИК ГРУЗИК: ВСЕ КУБИКИ НА МЕСТЕ! БРАВО, {NAME}!",
      ],
      bad: [
        "ГРУЗОВИЧОК ЛЁВА: НЕ СДАВАЙСЯ, {NAME}! СЛЕДУЮЩИЙ БРОСОК БУДЕТ ТОЧНЫМ!",
        "ЭКСКАВАТОР КАПУ: ВСЁ ПОЛУЧИТСЯ, {NAME}! ПОДРОВНЯЕМ ДОРОЖКУ!",
        "РОБОТ ТИК: ПОДКРУТИМ КОЛЁСИКИ И ПОПРОБУЕМ ЕЩЁ РАЗ, {NAME}!",
      ],
      welcome: [
        "ГРУЗОВИЧОК ЛЁВА: БИ-БИП! ПРИВЕТ, {NAME}! ПОЕХАЛИ ИГРАТЬ!",
        "ЭКСКАВАТОР КАПУ: ВСТРЕЧАЕМ НОВОГО СТРОИТЕЛЯ — {NAME}!",
      ],
      farewell: [
        "ГРУЗОВИЧОК ЛЁВА: ПОКА-ПОКА, {NAME}! ПРИЕЗЖАЙ ЕЩЁ!",
        "РОБОТЫ ТИК И ТОК: СПАСИБО ЗА ВЕСЁЛУЮ ИГРУ, {NAME}!",
      ],
      eliminated: [
        "ГРУЗОВИЧОК ЛЁВА: ОТЛИЧНАЯ ИГРА, {NAME}! ТЫ НАСТОЯЩИЙ МОЛОДЕЦ!",
        "ЭКСКАВАТОР КАПУ: СПАСИБО ЗА ПОМОЩЬ НА СТРОЙКЕ, {NAME}!",
      ],
    },
  },
  mascots: [
    {
      name: GRAZOVICHKA_CAST.leva.name,
      role: GRAZOVICHKA_CAST.leva.role,
      avatar: GRAZOVICHKA_CAST.leva.avatar,
      emoji: "🚚",
      anim: "bounce",
      quotes: [
        "Грузовичок Лёва: Би-бип! Давай соберём все кегли в мой синий кузов, {NAME}!",
        "Вперёд к страйку, {NAME}! Мой моторчик готов!",
      ],
    },
    {
      name: GRAZOVICHKA_CAST.kapu.name,
      role: GRAZOVICHKA_CAST.kapu.role,
      avatar: GRAZOVICHKA_CAST.kapu.avatar,
      emoji: "🚜",
      anim: "sway",
      quotes: [
        "Экскаватор Капу: Я уже расчистил дорожку ковшом для твоего страйка, {NAME}!",
      ],
    },
    {
      name: GRAZOVICHKA_CAST.robotTik.name,
      role: GRAZOVICHKA_CAST.robotTik.role,
      avatar: GRAZOVICHKA_CAST.robotTik.avatar,
      emoji: "🤖",
      anim: "pulse",
      quotes: [
        "Робот Тик: Тик-так! Мои датчики показывают, что {NAME} сейчас выбьет страйк!",
      ],
    },
    {
      name: GRAZOVICHKA_CAST.robotTok.name,
      role: GRAZOVICHKA_CAST.robotTok.role,
      avatar: GRAZOVICHKA_CAST.robotTok.avatar,
      emoji: "⚙️",
      anim: "wobble",
      quotes: [
        "Робот Ток: Все шестерёнки настроены на победу {NAME}!",
      ],
    },
    {
      name: GRAZOVICHKA_CAST.gruzik.name,
      role: GRAZOVICHKA_CAST.gruzik.role,
      avatar: GRAZOVICHKA_CAST.gruzik.avatar,
      emoji: "🏗️",
      anim: "bounce",
      quotes: [
        "Погрузчик Грузик: Поднимаем настроение и готовимся к броску, {NAME}!",
      ],
    },
    {
      name: GRAZOVICHKA_CAST.mixer.name,
      role: GRAZOVICHKA_CAST.mixer.role,
      avatar: GRAZOVICHKA_CAST.mixer.avatar,
      emoji: "🌀",
      anim: "sway",
      quotes: [
        "Бетономешалка: Кручу-верчу, страйк для {NAME} привезти хочу!",
      ],
    },
    {
      name: GRAZOVICHKA_CAST.crane.name,
      role: GRAZOVICHKA_CAST.crane.role,
      avatar: GRAZOVICHKA_CAST.crane.avatar,
      emoji: "🏗️",
      anim: "float",
      quotes: [
        "Подъёмный Кран: Вижу сверху — бросок {NAME} будет супер-точным!",
      ],
    },
    {
      name: GRAZOVICHKA_CAST.bulldozer.name,
      role: GRAZOVICHKA_CAST.bulldozer.role,
      avatar: GRAZOVICHKA_CAST.bulldozer.avatar,
      emoji: "🚧",
      anim: "pulse",
      quotes: [
        "Бульдозер: Врум-врум! Смело кати шар, {NAME}!",
      ],
    },
    {
      name: GRAZOVICHKA_CAST.plane.name,
      role: GRAZOVICHKA_CAST.plane.role,
      avatar: GRAZOVICHKA_CAST.plane.avatar,
      emoji: "✈️",
      anim: "float",
      quotes: [
        "Самолётик: Передаю воздушный привет и удачу игроку {NAME}!",
      ],
    },
    {
      name: GRAZOVICHKA_CAST.blocks.name,
      role: GRAZOVICHKA_CAST.blocks.role,
      avatar: GRAZOVICHKA_CAST.blocks.avatar,
      emoji: "🧱",
      anim: "bounce",
      quotes: [
        "Весёлые Кубики: Собери башню из страйков, {NAME}!",
      ],
    },
  ],
  ballIndicator: {
    style: "leva-kids",
    custom: {
      frameBg: "bg-[#1e3a8a]/95",
      frameBorder: "border-[#facc15]",
      closedCls: "bg-gradient-to-br from-[#fb923c] to-[#facc15] border-white text-slate-950 scale-105",
      missCls: "bg-slate-900 border-sky-700 text-sky-300",
      aimCls: "bg-[#0284c7] border-[#facc15] text-[#fef08a] animate-pulse",
      readyCls: "bg-[#0c4a6e] border-[#38bdf8]/60 text-[#e0f2fe]/80",
      bonusCls: "bg-gradient-to-br from-[#facc15] via-[#4ade80] to-[#38bdf8] border-white text-slate-950 scale-105",
      closedIcon: "🚚",
      missIcon: "🧱",
      aimIcon: "🚚",
      ball1Icon: "🚚",
      ball2Icon: "🚜",
      bonusIcon: "⭐",
      label: "КУЗОВ ЛЁВЫ",
      labelColor: "text-[#fef08a]",
      shape: "rounded-full",
    },
  },
  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#2563eb",
    stripeColor: "#fb923c",
    numberColor: "#1e3a8a",
    fallenFill: "#0284c7",
    fallenStroke: "#facc15",
    fallenNumberColor: "#fef08a",
    deckBorder: "rgba(250,204,21,0.85)",
    deckGlow: "linear-gradient(to bottom, rgba(56,189,248,0.35), rgba(250,204,21,0.4))",
    strikeText: "🚚 БИ-БИП! СУПЕР-СТРАЙК!",
    fallEffect: "sparks",
  },
  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "leva_kids",
    reverbMix: 0.16,
    rhythmStyle: "детская-мультяшная-мелодия",
    tempoBpm: 120,
    scale: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33],
    strikeJingle: {
      notes: [261.63, 329.63, 392.0, 523.25, 659.25, 783.99],
      durs: [0.1, 0.1, 0.1, 0.12, 0.12, 0.3],
      wave: "triangle",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [392.0, 329.63, 392.0, 523.25, 440.0, 523.25, 659.25],
      durs: [0.14, 0.14, 0.14, 0.22, 0.14, 0.14, 0.36],
      wave: "triangle",
    },
    missJingle: {
      notes: [392.0, 349.23, 329.63, 293.66, 261.63],
      durs: [0.12, 0.12, 0.12, 0.12, 0.26],
      wave: "sine",
    },
    bgLoop: {
      notes: [261.63, 329.63, 392.0, 329.63, 440.0, 392.0, 329.63, 293.66],
      bass: [130.81, 130.81, 196.0, 196.0, 174.61, 174.61, 196.0, 130.81],
      stepMs: 210,
      wave: "triangle",
    },
    sfx: {
      strike: "leva_strike",
      spare: "leva_spare",
      miss: "leva_miss",
      foul: "leva_foul",
    },
  },
};

export default grazovik_theme;
