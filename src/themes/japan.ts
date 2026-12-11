/**
 * ═══ ТЕМА BoWSys v5.33+ · «Сакура» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 * 8 персонажей Сада Сакуры с векторными портретами, лепестки и фонарики,
 * японская пентатоника кото и храмовые колокольчики прямо в блоке audio, пиндек и индикатор шаров.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

export const JAPAN_CAST: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  sensei: {
    name: "Мастер Сэнсэй",
    role: "Хранитель пути дзен",
    emoji: "🧘‍♂️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#240f2c" stroke="#f472b6" stroke-width="4"/>
      <path d="M26 112 L36 80 L84 80 L94 112 Z" fill="#f8fafc" stroke="#831843" stroke-width="2.5"/>
      <polygon points="48,80 60,96 72,80" fill="#db2777"/>
      <rect x="45" y="34" width="30" height="42" rx="14" fill="#fed7aa" stroke="#240f2c" stroke-width="2"/>
      <path d="M50 64 L60 94 L70 64 Z" fill="#ffffff"/>
      <path d="M48 50 Q53 47 58 50 M62 50 Q67 47 72 50" fill="none" stroke="#240f2c" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  geisha: {
    name: "Гейша Сакура",
    role: "Муза весеннего сада",
    emoji: "🌸",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#3b1542" stroke="#fbcfe8" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#ec4899" stroke="#fbcfe8" stroke-width="2"/>
      <path d="M36 68 C36 24 84 24 84 68 Z" fill="#09090b"/>
      <circle cx="80" cy="34" r="8" fill="#f472b6"/>
      <circle cx="80" cy="34" r="3" fill="#fde047"/>
      <rect x="45" y="38" width="30" height="40" rx="14" fill="#fdf2f8" stroke="#240f2c" stroke-width="2"/>
      <circle cx="53" cy="52" r="3" fill="#09090b"/>
      <circle cx="67" cy="52" r="3" fill="#09090b"/>
      <path d="M55 67 Q60 71 65 67" fill="none" stroke="#e11d48" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  samurai: {
    name: "Самурай Кэнси",
    role: "Мастер клинка",
    emoji: "⚔️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1f0d26" stroke="#f472b6" stroke-width="4"/>
      <path d="M26 112 L34 80 L86 80 L94 112 Z" fill="#831843" stroke="#fbcfe8" stroke-width="2"/>
      <path d="M32 48 L60 22 L88 48 Z" fill="#be185d" stroke="#fde047" stroke-width="2"/>
      <polygon points="56,22 60,10 64,22" fill="#fde047"/>
      <rect x="45" y="42" width="30" height="36" rx="12" fill="#fed7aa" stroke="#240f2c" stroke-width="2"/>
      <circle cx="53" cy="54" r="3" fill="#09090b"/>
      <circle cx="67" cy="54" r="3" fill="#09090b"/>
      <path d="M53 68 H67" stroke="#09090b" stroke-width="2.5"/>
    </svg>`),
  },
  ninja: {
    name: "Ниндзя Кагэ",
    role: "Тень ночного храма",
    emoji: "🥷",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1a0b24" stroke="#ec4899" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#09090b" stroke="#ec4899" stroke-width="2"/>
      <rect x="42" y="34" width="36" height="44" rx="16" fill="#09090b" stroke="#ec4899" stroke-width="2"/>
      <rect x="46" y="46" width="28" height="12" rx="4" fill="#fed7aa"/>
      <circle cx="53" cy="52" r="3" fill="#09090b"/>
      <circle cx="67" cy="52" r="3" fill="#09090b"/>
    </svg>`),
  },
  kitsune: {
    name: "Лисица Кицунэ",
    role: "Дух удачи",
    emoji: "🦊",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#3b1542" stroke="#fde047" stroke-width="4"/>
      <polygon points="36,52 40,20 56,42" fill="#ffffff" stroke="#db2777" stroke-width="2.5"/>
      <polygon points="84,52 80,20 64,42" fill="#ffffff" stroke="#db2777" stroke-width="2.5"/>
      <path d="M36 52 Q60 36 84 52 L60 88 Z" fill="#ffffff" stroke="#db2777" stroke-width="2.5"/>
      <circle cx="50" cy="56" r="3.5" fill="#db2777"/>
      <circle cx="70" cy="56" r="3.5" fill="#db2777"/>
      <circle cx="60" cy="78" r="4" fill="#09090b"/>
    </svg>`),
  },
  maneki: {
    name: "Манэки-нэко",
    role: "Кот счастья",
    emoji: "🐱",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#831843" stroke="#fde047" stroke-width="4"/>
      <polygon points="36,48 40,22 54,40" fill="#ffffff" stroke="#09090b" stroke-width="2"/>
      <polygon points="84,48 80,22 66,40" fill="#ffffff" stroke="#09090b" stroke-width="2"/>
      <ellipse cx="60" cy="60" rx="28" ry="24" fill="#ffffff" stroke="#09090b" stroke-width="2.5"/>
      <ellipse cx="60" cy="92" rx="12" ry="16" fill="#facc15" stroke="#78350f" stroke-width="2"/>
      <circle cx="50" cy="56" r="3.5" fill="#09090b"/>
      <circle cx="70" cy="56" r="3.5" fill="#09090b"/>
      <path d="M53 68 Q60 74 67 68" fill="none" stroke="#ec4899" stroke-width="2.5"/>
    </svg>`),
  },
  tea: {
    name: "Мастер Чайной",
    role: "Гармония матча",
    emoji: "🍵",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#14532d" stroke="#f472b6" stroke-width="4"/>
      <path d="M32 54 H88 C86 84 74 94 60 94 C46 94 34 84 32 54 Z" fill="#fbcfe8" stroke="#831843" stroke-width="3"/>
      <ellipse cx="60" cy="54" rx="28" ry="7" fill="#4ade80"/>
      <circle cx="52" cy="70" r="3.5" fill="#240f2c"/>
      <circle cx="68" cy="70" r="3.5" fill="#240f2c"/>
      <path d="M54 80 Q60 85 66 80" fill="none" stroke="#831843" stroke-width="2.2"/>
    </svg>`),
  },
  fuji: {
    name: "Дух Фудзи",
    role: "Сила вершины",
    emoji: "🗻",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#240f2c" stroke="#fbcfe8" stroke-width="4"/>
      <circle cx="60" cy="40" r="18" fill="#f43f5e"/>
      <polygon points="18,94 50,42 70,42 102,94" fill="#3b82f6" stroke="#ffffff" stroke-width="2"/>
      <polygon points="50,42 70,42 78,56 66,52 60,58 54,52 42,56" fill="#ffffff"/>
    </svg>`),
  },
};

const japan_theme: ThemePlugin = {
  id: "japan",
  name: "Сакура",
  category: "movies",
  genre: "Япония",
  styleLabel: "ULTRA+",
  emoji: "🌸",
  previewBg: "linear-gradient(135deg,#2d1436 0%,#f472b6 55%,#fbcfe8 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#1f0d26] via-[#3b1542] to-[#1a0b24]",
    headerBg: "bg-[#240f2c]/95 text-pink-50 border-b-2 border-pink-400/70",
    accent: "bg-gradient-to-r from-pink-500 to-rose-300",
    accentText: "text-pink-200",
    cardBg: "bg-[#2a1233]/90",
    cardBorder: "border-pink-400/50 border-2",
    textPrimary: "text-pink-50",
    textSecondary: "text-pink-200/85",
    tableHeaderBg: "bg-pink-500/20",
    tableRowHover: "hover:bg-pink-400/15",
    tableRowActive: "bg-pink-500/25 border-l-4 border-pink-300",
    timerBg: "bg-pink-600",
    timerBorder: "border-pink-200",
    timerText: "text-white",
    tickerBg: "bg-[#381340]",
    tickerText: "text-pink-100",
    glowColor: "rgba(244,114,182,0.26)",
    fontFamily: "font-serif font-bold",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--japan",
    customCss: `.tv-theme-japan{background:#1f0d26}
.tv-theme-japan td[data-active-frame="true"]{background:rgba(244,114,182,.16);box-shadow:inset 0 0 0 1.5px rgba(251,207,232,.65)}
.tv-theme-japan [data-pin-state="fallen"]{animation:jpPinPetal .5s ease-out 1}
.tv-theme-fx--japan{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--japan{display:none!important}
[data-quality="2"] .tv-theme-fx--japan{border:3px solid rgba(244,114,182,.55)}
[data-quality="3"] .tv-theme-fx--japan{border:3px solid rgba(251,207,232,.65);background-image:radial-gradient(7px 3.5px at 18% 24%,#fbcfe8 60%,#f472b6 75%,transparent),radial-gradient(6px 3px at 54% 68%,#fff 55%,#f9a8d4 75%,transparent),radial-gradient(7px 3.5px at 84% 32%,#f472b6 65%,transparent);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--japan,[data-quality="5"] .tv-theme-fx--japan,[data-quality="6"] .tv-theme-fx--japan{border:3px solid rgba(244,114,182,.85);background-image:radial-gradient(8px 4px at 14% 20%,#fff 30%,#f9a8d4 72%,transparent),radial-gradient(7px 3.5px at 46% 68%,#fbcfe8 35%,#ec4899 74%,transparent),radial-gradient(8px 4px at 78% 28%,#fff 30%,#f472b6 72%,transparent),radial-gradient(6px 3px at 88% 78%,#fde68a 40%,#f59e0b 76%,transparent);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--japan::before,[data-quality="5"] .tv-theme-fx--japan::before,[data-quality="6"] .tv-theme-fx--japan::before{content:"";position:absolute;inset:-64px -32px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(9px 4.5px at 12% 18%,#fff 28%,#f9a8d4 70%,transparent),radial-gradient(8px 4px at 28% 56%,#fbcfe8 32%,#ec4899 72%,transparent),radial-gradient(10px 5px at 46% 28%,#fff 28%,#f472b6 70%,transparent),radial-gradient(8px 4px at 64% 74%,#fce7f3 32%,#db2777 72%,transparent),radial-gradient(9px 4.5px at 80% 22%,#fff 28%,#f9a8d4 70%,transparent),radial-gradient(7px 3.5px at 92% 62%,#fbcfe8 32%,#f472b6 72%,transparent);background-size:256px 256px;opacity:.65;animation:jpSakura 5.2s ease-in-out infinite}
[data-quality="5"] .tv-theme-fx--japan,[data-quality="6"] .tv-theme-fx--japan{border:4px solid #fbcfe8}
[data-quality="5"] .tv-theme-fx--japan::after,[data-quality="6"] .tv-theme-fx--japan::after{content:"";position:absolute;inset:-48px -32px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(7px 9px at 16% 24%,#fff 25%,#fde047 62%,transparent 72%),radial-gradient(4.5px 9px at 34% 68%,#fff 28%,#f472b6 68%,transparent 76%),radial-gradient(7px 9px at 52% 18%,#fef08a 30%,#f59e0b 65%,transparent 74%),radial-gradient(4.5px 9px at 70% 62%,#fff 28%,#ec4899 68%,transparent 76%),radial-gradient(7px 9px at 86% 30%,#fff 25%,#fde047 62%,transparent 72%),radial-gradient(4.5px 8px at 94% 78%,#fbcfe8 30%,#f472b6 68%,transparent 76%);background-size:256px 256px;opacity:.55;animation:jpLantern 6.4s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-japan::after,[data-quality="5"].tv-theme-japan::after,[data-quality="6"].tv-theme-japan::after{content:"🌸 ГАРМОНИЯ И ТОЧНОСТЬ · БАНЗАЙ! 🏮";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#831843,#db2777,#f472b6);border:2px solid #fbcfe8;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:jpBanner 18s ease-in-out infinite}
@keyframes jpSakura{0%{transform:translate3d(-26px,-64px,0)}50%{transform:translate3d(26px,-32px,0)}100%{transform:translate3d(-26px,0,0)}}
@keyframes jpLantern{0%{transform:translate3d(22px,24px,0)}100%{transform:translate3d(-22px,-24px,0)}}
@keyframes jpBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes jpPinPetal{0%{transform:translate3d(0,0,0) scale(1);opacity:1}50%{transform:translate3d(-5px,-4px,0) rotate(-14deg) scale(.84);opacity:.7}100%{transform:translate3d(0,0,0) rotate(-10deg) scale(.75);opacity:.38}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#1f0d26] via-[#3b1542] to-[#1a0b24]",
    textClass: "text-pink-200",
    ballClass: "bg-pink-400/20 border-2 border-pink-300/60",
    emoji: "🌸",
    phase2: "САД САКУРЫ · ПУТЬ ТОЧНОСТИ!",
    cta: "Сделай свой идеальный бросок дзен!",
  },

  standby: { color: "#f472b6", rgb: "244,114,182", second: "#fbcfe8", gradient: "from-pink-300 via-rose-400 to-fuchsia-600" },

  welcome: {
    title: "ДОБРО ПОЖАЛОВАТЬ В САД САКУРЫ!",
    subtitle: "Гармония духа и точности · Пусть каждый бросок станет искусством!",
    badge: "🌸 ЯПОНИЯ · САКУРА",
    borderColor: "#f472b6",
    glowColor: "rgba(244,114,182,0.75)",
    emojis: ["🌸", "🏮", "⛩️", "🎴"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#1f0d26] via-[#3b1542] to-[#1a0b24]",
    trophy: "🏮",
    title: "БАНЗАЙ! ВЕЛИКАЯ ПОБЕДА!",
    subtitle: "ГАРМОНИЯ ДУХА И ТОЧНОСТИ БРОСКА!",
    winnerBadge: "🌸 МАСТЕР САКУРЫ",
    titleClass: "text-pink-200",
  },

  banners: {
    border: "#f472b6",
    glow: "rgba(244,114,182,0.75)",
    badge: "🌸 Сакура ULTRA+",
    anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#240f2c] via-[#831843] to-[#3b1542]",
      border: "border-pink-200",
      text: "text-pink-50",
      font: "font-serif font-black tracking-wide",
    },
    emojis: {
      STRIKE: ["🌸", "🏮", "✨", "🏆", "💥"],
      DOUBLE: ["🌸", "🏮", "✨"],
      TRIPLE: ["⛩️", "🌸", "🏮", "🔥"],
      TURKEY: ["👑", "🌸", "🏮", "🏆", "⛩️"],
      QUAD: ["🎴", "👑", "🌸", "🏮"],
      FIVE_PLUS: ["🌟", "👑", "🌸", "⛩️"],
      PERFECT: ["👑", "⛩️", "🌸", "🏆", "💎"],
      SPARE: ["🌸", "🏮", "✨", "🎴"],
      SPLIT: ["🎋", "🌸", "✨"],
      FOUL: ["⚠️", "🚫", "🏮"],
      GUTTER: ["🍃", "💨", "🌸"],
      MISS: ["🌬️", "💨", "🌸"],
      PLAYER_JOINED: ["🌸", "🏮", "⛩️", "✨"],
      PLAYER_LEFT: ["👋", "🌸", "💫"],
      PLAYER_ELIMINATED: ["🌑", "🍂", "🌸"],
      PLAYER_LIFE_LOST: ["💔", "🏮", "⚠️"],
      _any: ["🌸", "🏮", "✨"],
    },
    phrases: {
      good: [
        "МАСТЕР СЭНСЭЙ: БАНЗАЙ! ИДЕАЛЬНЫЙ СТРАЙК ОТ {NAME}!",
        "ГЕЙША САКУРА: ГАРМОНИЯ И ТОЧНОСТЬ, {NAME}!",
        "САМУРАЙ КЭНСИ: ПУТЬ МАСТЕРА — ВЕЛИКОЛЕПНЫЙ УДАР {NAME}!",
        "ЛИСИЦА КИЦУНЭ: ЛЕПЕСТКИ САКУРЫ КРУЖАТСЯ В ЧЕСТЬ {NAME}!",
      ],
      bad: [
        "МАСТЕР СЭНСЭЙ: СПОКОЙСТВИЕ ДЗЕН, {NAME}!",
        "МАСТЕР ЧАЙНОЙ: СЛЕДУЮЩИЙ БРОСОК ПРИНЕСЁТ УДАЧУ, {NAME}!",
        "ДУХ ФУДЗИ: ВЕТЕР С ВЕРШИНЫ УНЁС ШАР {NAME} — ДЕРЖИ РАВНОВЕСИЕ!",
      ],
      welcome: [
        "ГЕЙША САКУРА: ДОБРО ПОЖАЛОВАТЬ В ХРАМ ТОЧНОСТИ, {NAME}!",
        "МАНЭКИ-НЭКО: САКУРА РАСЦВЕТАЕТ В ЧЕСТЬ НОВОГО ИГРОКА: {NAME}!",
      ],
      farewell: [
        "МАСТЕР СЭНСЭЙ: ПОЧЁТ И УВАЖЕНИЕ, {NAME} — ДО НОВОЙ ВСТРЕЧИ!",
        "САМУРАЙ КЭНСИ: ПУТЬ ВОИНА {NAME} НА СЕГОДНЯ ЗАВЕРШЁН!",
      ],
      eliminated: [
        "НИНДЗЯ КАГЭ: ИСПЫТАНИЕ ДЛЯ {NAME} ЗАВЕРШЕНО — ДОСТОЙНАЯ БОРЬБА!",
        "ДУХ ФУДЗИ: {NAME} ПОКИДАЕТ ТУРНИР ПОД ЛЕПЕСТКАМИ САКУРЫ!",
      ],
    },
  },

  mascots: [
    {
      name: JAPAN_CAST.sensei.name,
      role: JAPAN_CAST.sensei.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🧘‍♂️",
      anim: "float",
      quotes: ["Гармония и точность приведут к страйку, {NAME}!", "Дыши ровно и отпусти шар в центр!"],
    },
    {
      name: JAPAN_CAST.geisha.name,
      role: JAPAN_CAST.geisha.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🌸",
      anim: "sway",
      quotes: ["Лепестки сакуры шепчут: Страйк, {NAME}!"],
    },
    {
      name: JAPAN_CAST.samurai.name,
      role: JAPAN_CAST.samurai.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "⚔️",
      anim: "salute",
      quotes: ["Один безупречный бросок решает исход поединка, {NAME}!"],
    },
    {
      name: JAPAN_CAST.ninja.name,
      role: JAPAN_CAST.ninja.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🥷",
      anim: "patrol",
      quotes: ["Быстрый и бесшумный удар в карман, {NAME}!"],
    },
    {
      name: JAPAN_CAST.kitsune.name,
      role: JAPAN_CAST.kitsune.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🦊",
      anim: "bounce",
      quotes: ["Удача Кицунэ на твоей стороне в этом фрейме!"],
    },
    {
      name: JAPAN_CAST.maneki.name,
      role: JAPAN_CAST.maneki.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🐱",
      anim: "pulse",
      quotes: ["Кот счастья призывает золотой страйк для {NAME}!"],
    },
    {
      name: JAPAN_CAST.tea.name,
      role: JAPAN_CAST.tea.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🍵",
      anim: "wobble",
      quotes: ["Спокойный разум — залог красивого финиша!"],
    },
    {
      name: JAPAN_CAST.fuji.name,
      role: JAPAN_CAST.fuji.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🗻",
      anim: "float",
      quotes: ["Духи Фудзи благословляют твой бросок, {NAME}!"],
    },
  ],

  ballIndicator: {
    style: "japan-lanterns",
    custom: {
      frameBg: "bg-[#240f2c]/95",
      frameBorder: "border-pink-400",
      closedCls: "bg-gradient-to-br from-pink-500 to-rose-300 border-white text-slate-950 scale-105",
      missCls: "bg-slate-950 border-rose-900 text-rose-400",
      aimCls: "bg-[#4a154b] border-pink-200 text-pink-100 animate-pulse",
      readyCls: "bg-[#1a0b24] border-pink-500/40 text-pink-200/55",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-pink-400 to-rose-300 border-white text-slate-950 scale-105",
      closedIcon: "🌸",
      missIcon: "🍃",
      aimIcon: "🏮",
      bonusIcon: "⛩️",
      label: "🌸 ДЗЕН",
      labelColor: "text-pink-200",
      shape: "rounded-full",
    },
  },

  pinDeck: {
    standFill: "#fdf2f8",
    standStroke: "#f472b6",
    stripeColor: "#db2777",
    numberColor: "#240f2c",
    fallenFill: "#2d1436",
    fallenStroke: "#f472b6",
    fallenNumberColor: "#fbcfe8",
    deckBorder: "rgba(251,207,232,0.55)",
    deckGlow: "linear-gradient(to bottom, rgba(244,114,182,0.28), rgba(251,207,232,0.38))",
    strikeText: "🌸 БАНЗАЙ! СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "sine",
    subWave: "sine",
    fx: "crystal_chime",
    reverbMix: 0.22,
    rhythmStyle: "oriental",
    tempoBpm: 106,
    scale: Array.of(293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 880.0),
    strikeJingle: {
      notes: [293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 880.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.32],
      wave: "sine",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63, 293.66, 440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 440.0, 392.0, 440.0, 523.25, 587.33, 783.99, 659.25, 587.33, 523.25, 440.0, 523.25, 587.33, 783.99, 880.0, 783.99, 880.0, 880.0],
      durs: [0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.21, 0.45],
      wave: "sine",
    },
    missJingle: {
      notes: [440.0, 392.0, 329.63, 293.66, 220.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.28],
      wave: "sine",
    },
    bgLoop: {
      notes: [293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63, 293.66, 440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 440.0],
      bass: [146.83, 164.81, 196.0, 220.0, 261.62, 220.0, 196.0, 164.81, 146.83, 220.0, 261.62, 293.67, 329.62, 293.67, 261.62, 220.0],
      stepMs: 210,
      wave: "sine",
    },
    sfx: {
      strike: "japan_strike",
      spare: "japan_spare",
      miss: "japan_miss",
      foul: "japan_foul",
    },
  },
};

export default japan_theme;
