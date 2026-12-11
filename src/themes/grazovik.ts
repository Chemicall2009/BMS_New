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
    { name: "Дальнобойщик", role: "Король Трассы", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2338bdf8%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23facc15%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🚛", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23facc15%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2338bdf8%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%232563eb%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2338bdf8%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%232563eb%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%232563eb%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2338bdf8%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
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
