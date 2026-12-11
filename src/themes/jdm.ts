/**
 * Тема: JDM Дрифт (jdm) — НОЧНОЙ ТОКИО И НИТРО-БУСТ
 * Все 11 компонентов самодостаточны внутри этого файла:
 * 8 персонажей ночного автоспорта с векторными портретами, тахометр jdm-tachometer,
 * полные реплики всех 16 событий, пиндек и турбо-звук.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

export const JDM_CAST: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  dk: {
    name: "Король Дрифта",
    role: "Легенда тогэ",
    emoji: "👑",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#090d16" stroke="#ef4444" stroke-width="4"/>
      <path d="M26 112 L34 80 L86 80 L94 112 Z" fill="#dc2626" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="60" cy="52" r="28" fill="#f8fafc" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M36 48 H84 V60 C84 68 74 72 60 72 C46 72 36 68 36 60 Z" fill="#0f172a"/>
      <path d="M40 52 H80" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>
      <path d="M44 26 L52 18 L60 25 L68 18 L76 26 Z" fill="#facc15"/>
    </svg>`),
  },
  racer: {
    name: "Токийский Гонщик",
    role: "Мастер апекса",
    emoji: "🏎️",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#171923" stroke="#38bdf8" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
      <rect x="44" y="34" width="32" height="44" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="42" y="34" width="36" height="9" rx="3" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="60" cy="38.5" r="3" fill="#ef4444"/>
      <circle cx="53" cy="52" r="3" fill="#0f172a"/>
      <circle cx="67" cy="52" r="3" fill="#0f172a"/>
      <path d="M52 68 Q60 74 68 68" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`),
  },
  mechanic: {
    name: "Тюнинг-Механик",
    role: "Настройщик турбин",
    emoji: "🔧",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1e1b4b" stroke="#f97316" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#0f172a" stroke="#f97316" stroke-width="2"/>
      <rect x="44" y="34" width="32" height="44" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M40 36 H82 L76 24 H44 Z" fill="#ef4444"/>
      <circle cx="53" cy="50" r="3" fill="#0f172a"/>
      <circle cx="67" cy="50" r="3" fill="#0f172a"/>
      <path d="M52 67 Q60 72 68 67" fill="none" stroke="#0f172a" stroke-width="2.2"/>
    </svg>`),
  },
  queen: {
    name: "Дрифт-Королева",
    role: "Пилот ночного Сибуя",
    emoji: "⚡",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#240b36" stroke="#a855f7" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#a855f7" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M36 68 C36 26 84 26 84 68 Z" fill="#0f172a"/>
      <rect x="45" y="36" width="30" height="42" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="46" y="45" width="28" height="8" rx="3" fill="#38bdf8"/>
      <path d="M52 67 Q60 73 68 67" fill="none" stroke="#ec4899" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  nitro: {
    name: "Инженер Нитро",
    role: "Повелитель N2O",
    emoji: "🔥",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#450a0a" stroke="#f97316" stroke-width="4"/>
      <rect x="44" y="28" width="32" height="66" rx="14" fill="#38bdf8" stroke="#ffffff" stroke-width="2.5"/>
      <rect x="52" y="18" width="16" height="10" rx="3" fill="#ef4444"/>
      <text x="60" y="66" text-anchor="middle" font-size="14" font-weight="900" fill="#090d16" font-family="monospace">N2O</text>
    </svg>`),
  },
  samurai: {
    name: "Самурай Тогэ",
    role: "Призрак серпантинов",
    emoji: "⚔️",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#090d16" stroke="#ef4444" stroke-width="4"/>
      <path d="M26 112 L34 80 L86 80 L94 112 Z" fill="#18181b" stroke="#ef4444" stroke-width="2"/>
      <path d="M32 52 L60 22 L88 52 Z" fill="#dc2626" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="44" y="48" width="32" height="28" rx="10" fill="#18181b" stroke="#ef4444" stroke-width="2"/>
      <line x1="48" y1="58" x2="72" y2="58" stroke="#ef4444" stroke-width="3"/>
    </svg>`),
  },
  marshal: {
    name: "Стартер-Маршал",
    role: "Флагман заезда",
    emoji: "🏁",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#0f172a" stroke="#facc15" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#facc15" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="45" y="34" width="30" height="44" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="46" y="46" width="28" height="8" rx="3" fill="#0f172a"/>
      <path d="M52 67 Q60 72 68 67" fill="none" stroke="#0f172a" stroke-width="2.2"/>
    </svg>`),
  },
  djtokyo: {
    name: "DJ Токио",
    role: "Ритм ночной трассы",
    emoji: "🎧",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1e1b4b" stroke="#38bdf8" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#0284c7" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="45" y="34" width="30" height="44" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M38 50 C38 24 82 24 82 50" fill="none" stroke="#38bdf8" stroke-width="4"/>
      <rect x="34" y="44" width="8" height="16" rx="4" fill="#ef4444"/>
      <rect x="78" y="44" width="8" height="16" rx="4" fill="#ef4444"/>
      <circle cx="53" cy="52" r="3" fill="#0f172a"/>
      <circle cx="67" cy="52" r="3" fill="#0f172a"/>
      <path d="M52 67 Q60 73 68 67" fill="none" stroke="#0f172a" stroke-width="2.2"/>
    </svg>`),
  },
};

const jdm_theme: ThemePlugin = {
  id: "jdm",
  name: "JDM Дрифт",
  category: "games",
  genre: "Автоспорт",
  styleLabel: "ULTRA+",
  emoji: "🏎️",
  previewBg: "linear-gradient(135deg,#090d16 0%,#991b1b 55%,#38bdf8 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#090d16] via-[#171923] to-[#240b36]",
    headerBg: "bg-[#090d16]/95 text-slate-100 border-b-2 border-[#ef4444]",
    accent: "bg-gradient-to-r from-[#ef4444] to-[#f97316]",
    accentText: "text-[#f87171]",
    cardBg: "bg-[#111827]/85",
    cardBorder: "border-[#ef4444]/45 border-2",
    textPrimary: "text-slate-100",
    textSecondary: "text-slate-300",
    tableHeaderBg: "bg-[#ef4444]/20",
    tableRowHover: "hover:bg-[#a855f7]/12",
    tableRowActive: "bg-[#ef4444]/25 border-l-4 border-[#38bdf8]",
    timerBg: "bg-[#ef4444]",
    timerBorder: "border-white/30",
    timerText: "text-white",
    tickerBg: "bg-[#090d16]",
    tickerText: "text-[#f87171]",
    glowColor: "rgba(239,68,68,0.25)",
    fontFamily: "font-mono",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--jdm",
    customCss: [
      ".tv-theme-fx--jdm{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-fx--jdm{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-fx--jdm{border:3px solid #991b1b8c}",
      "[data-quality=\"3\"] .tv-theme-fx--jdm{border:3px solid #ef4444a6;background-image:repeating-linear-gradient(90deg,rgba(239,68,68,.18) 0px,rgba(239,68,68,.18) 32px,transparent 32px,transparent 72px),radial-gradient(20px 2px at 22% 34%,#ef4444 62%,transparent 78%),radial-gradient(18px 2px at 68% 68%,#38bdf8 62%,transparent 78%);background-size:256px 256px;opacity:.45}",
      "[data-quality=\"4\"] .tv-theme-fx--jdm,[data-quality=\"5\"] .tv-theme-fx--jdm,[data-quality=\"6\"] .tv-theme-fx--jdm{border:3px solid #ef4444d9;background-image:repeating-linear-gradient(90deg,rgba(239,68,68,.22) 0px,rgba(239,68,68,.22) 32px,transparent 32px,transparent 72px),radial-gradient(24px 2.5px at 20% 32%,#fff 30%,#ef4444 68%,transparent 80%),radial-gradient(22px 2.5px at 66% 66%,#fff 30%,#38bdf8 68%,transparent 80%);background-size:256px 256px;opacity:.5}",
      "[data-quality=\"4\"] .tv-theme-fx--jdm::before,[data-quality=\"5\"] .tv-theme-fx--jdm::before,[data-quality=\"6\"] .tv-theme-fx--jdm::before{content:\"\";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(38px 2.5px at 10% 16%,#fff 22%,#ef4444 62%,transparent 76%),radial-gradient(32px 2px at 28% 40%,#fef9c3 26%,#f97316 64%,transparent 78%),radial-gradient(42px 3px at 46% 64%,#fff 22%,#38bdf8 62%,transparent 76%),radial-gradient(30px 2px at 64% 26%,#fef9c3 26%,#a855f7 64%,transparent 78%),radial-gradient(36px 2.5px at 82% 80%,#fff 22%,#ef4444 62%,transparent 76%),radial-gradient(26px 2px at 94% 50%,#e0f2fe 26%,#38bdf8 64%,transparent 78%);background-size:256px 256px;opacity:.62;animation:jdA 3.6s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-fx--jdm,[data-quality=\"6\"] .tv-theme-fx--jdm{border:4px solid #ef4444}",
      "[data-quality=\"5\"] .tv-theme-fx--jdm::after,[data-quality=\"6\"] .tv-theme-fx--jdm::after{content:\"\";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(16px 12px at 16% 78%,rgba(148,163,184,.42) 42%,transparent 74%),radial-gradient(20px 14px at 38% 86%,rgba(203,213,225,.36) 42%,transparent 74%),radial-gradient(14px 11px at 60% 76%,rgba(148,163,184,.40) 42%,transparent 74%),radial-gradient(18px 13px at 82% 88%,rgba(203,213,225,.34) 42%,transparent 74%);background-size:256px 256px;opacity:.52;animation:jdB 5.4s ease-in-out infinite alternate}",
      "[data-quality=\"4\"].tv-theme-jdm::after,[data-quality=\"5\"].tv-theme-jdm::after,[data-quality=\"6\"].tv-theme-jdm::after{content:\"🏎️ NITRO BOOST · ТОКИЙСКИЙ ДРИФТ! 💨\";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:6px;background:linear-gradient(90deg,#090d16,#991b1b,#0369a1);border:2px solid #ef4444;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:jdBanner 18s ease-in-out infinite}",
      "@keyframes jdA{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes jdB{0%{transform:translate3d(-24px,6px,0)}100%{transform:translate3d(24px,-6px,0)}}",
      "@keyframes jdBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}",
    ].join("\n"),
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#090d16] via-[#171923] to-[#240b36]",
    textClass: "text-[#f87171]",
    ballClass: "bg-white/15 border-2 border-current",
    emoji: "🏎️",
    phase2: "НОЧНОЙ ДРИФТ ТОКИО — ГАЗ В ПОЛ!",
    cta: "Врубай закись азота на дорожке!",
  },

  standby: {
    color: "#ef4444",
    rgb: "239,68,68",
    second: "#38bdf8",
    gradient: "from-red-400 via-orange-500 to-sky-400",
  },

  welcome: {
    title: "НОЧНОЙ ТОКИО: СТАРТ ЗАЕЗДА!",
    subtitle: "Прогревай резину и сноси все 10 кеглей на полной скорости!",
    badge: "🏎️ JDM ДРИФТ · NITRO",
    borderColor: "#ef4444",
    glowColor: "rgba(239,68,68,0.8)",
    emojis: ["🏎️", "💨", "🔥", "🇯🇵"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#090d16] via-[#171923] to-[#240b36]",
    trophy: "🏎️",
    title: "ФИНИШ! РЕКОРД ТРАССЫ!",
    subtitle: "БЕЗУПРЕЧНЫЙ ДРИФТ И МАКСИМАЛЬНЫЙ БУСТ!",
    winnerBadge: "🏎️ DRIFT KING",
    titleClass: "text-[#f87171]",
  },

  banners: {
    border: "#ef4444",
    glow: "rgba(239,68,68,0.8)",
    badge: "🏎️ JDM Дрифт · NITRO",
    anim: "spark",
    bannerStyle: {
      bg: "rgba(9, 13, 22, 0.95)",
      border: "#ef4444",
      text: "#ffffff",
      font: "font-mono font-black",
    },
    emojis: {
      STRIKE: ["🏎️", "💨", "🔥", "🇯🇵"],
      DOUBLE: ["🏎️", "🏎️", "🔥", "⚡"],
      TRIPLE: ["🔥", "🏎️", "💨", "🏆"],
      TURKEY: ["👑", "🏎️", "🔥", "🏆"],
      QUAD: ["💎", "🏎️", "🔥", "👑"],
      FIVE_PLUS: ["👑", "💎", "🏎️", "⚡"],
      PERFECT: ["👑", "💎", "🏎️", "🌟"],
      SPARE: ["🏎️", "⚡", "✨"],
      SPLIT: ["🔀", "🔧", "⚡"],
      FOUL: ["⚠️", "🚫", "🏁"],
      GUTTER: ["💨", "🛞", "🏎️"],
      MISS: ["💨", "🔧", "🏎️"],
      PLAYER_JOINED: ["🏁", "🏎️", "🔥", "✨"],
      PLAYER_LEFT: ["👋", "🏁", "🏎️"],
      PLAYER_ELIMINATED: ["🔧", "💨", "🏎️"],
      PLAYER_LIFE_LOST: ["💔", "⚠️", "🔥"],
      _any: ["🏎️", "💨", "🔥"],
    },
    phrases: {
      good: [
        "КОРОЛЬ ДРИФТА: НИТРО-СТРАЙК! {NAME} В ИДЕАЛЬНОМ УГЛЕ ЗАНОСА!",
        "ТОКИЙСКИЙ ГОНЩИК: КРАСНАЯ ОТСЕЧКА НА ТАХОМЕТРЕ! БЕЗУПРЕЧНЫЙ АПЕКС ОТ {NAME}!",
        "ДРИФТ-КОРОЛЕВА: НОЧНОЙ ТОКИО ПОКОРЁН, {NAME}! СУПЕР-БУСТ!",
        "ИНЖЕНЕР НИТРО: ВПРЫСК N2O НА МАКСИМУМ — {NAME} СНЁС ВСЕ КЕГЛИ!",
      ],
      bad: [
        "ТЮНИНГ-МЕХАНИК: СБРОСЬ ГАЗ И НА ПОВТОРНЫЙ ВИРАЖ, {NAME}!",
        "САМУРАЙ ТОГЭ: ЛЁГКИЙ ЗАНОС НА КРАЮ ТРАССЫ — ВЫРУЛИВАЙ, {NAME}!",
        "СТАРТЕР-МАРШАЛ: ВНИМАНИЕ НА ЛИНИЮ СТАРТА, {NAME}!",
      ],
      welcome: [
        "СТАРТЕР-МАРШАЛ: 3… 2… 1… ЗЕЛЁНЫЙ СВЕТ! НА СТАРТЕ {NAME}!",
        "ТОКИЙСКИЙ ГОНЩИК: ДОБРО ПОЖАЛОВАТЬ НА НОЧНУЮ ТРАССУ ТОКИО, {NAME}!",
        "DJ ТОКИО: ВКЛЮЧАЕМ ТУРБО-БИТ ДЛЯ НОВОГО ПИЛОТА {NAME}!",
      ],
      farewell: [
        "СТАРТЕР-МАРШАЛ: ФИНИШНЫЙ ФЛАГ ДЛЯ {NAME}! ОТЛИЧНОЕ ВРЕМЯ КРУГА!",
        "КОРОЛЬ ДРИФТА: ДОСТОЙНЫЙ ЗАЕЗД, {NAME}! ЖДЁМ НА НОЧНОМ РЕВАНШЕ!",
      ],
      eliminated: [
        "ТЮНИНГ-МЕХАНИК: {NAME} ОТПРАВЛЯЕТСЯ НА ПИТ-СТОП ПОСЛЕ ЖАРКОГО ЗАЕЗДА!",
      ],
    },
  },

  mascots: [
    {
      name: JDM_CAST.dk.name,
      role: JDM_CAST.dk.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "👑",
      anim: "patrol",
      quotes: [
        "Держи угол в повороте — и все 10 кеглей твои!",
        "Настоящий Король Дрифта никогда не сбрасывает газ!",
      ],
    },
    {
      name: JDM_CAST.racer.name,
      role: JDM_CAST.racer.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🏎️",
      anim: "patrol",
      quotes: [
        "Турбина на 1.5 бара — пора входить в апекс!",
        "Покажи всем, как проходят ночной Сибуя!",
      ],
    },
    {
      name: JDM_CAST.mechanic.name,
      role: JDM_CAST.mechanic.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🔧",
      anim: "wobble",
      quotes: [
        "Сцепление прогрето, подвеска настроена на страйк!",
        "Чёткий выпуск шара — залог идеального круга!",
      ],
    },
    {
      name: JDM_CAST.queen.name,
      role: JDM_CAST.queen.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "⚡",
      anim: "dance",
      quotes: [
        "Неоновые огни Токио освещают твой победный бросок!",
        "Скорость и стиль — главное на этой дорожке!",
      ],
    },
    {
      name: JDM_CAST.nitro.name,
      role: JDM_CAST.nitro.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🔥",
      anim: "pulse",
      quotes: [
        "Кнопка NITRO заряжена — нажимай на полную!",
        "Дым покрышек и огонь из выхлопа за каждый страйк!",
      ],
    },
    {
      name: JDM_CAST.samurai.name,
      role: JDM_CAST.samurai.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "⚔️",
      anim: "salute",
      quotes: [
        "Один точный выпад — и пирамида кеглей повержена!",
        "Хладнокровие самурая на горном серпантине!",
      ],
    },
    {
      name: JDM_CAST.marshal.name,
      role: JDM_CAST.marshal.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🏁",
      anim: "bounce",
      quotes: [
        "Трасса свободна — жми газ в пол!",
        "Финишная прямая уже близко, покажи рекорд!",
      ],
    },
    {
      name: JDM_CAST.djtokyo.name,
      role: JDM_CAST.djtokyo.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🎧",
      anim: "sway",
      quotes: [
        "Добавим басов на каждый твой страйк!",
        "Ночной Токио танцует под ритм твоих побед!",
      ],
    },
  ],

  ballIndicator: {
    style: "jdm-tachometer",
    custom: {
      frameBg: "bg-[#090d16]/95",
      frameBorder: "border-[#ef4444]",
      closedCls: "bg-gradient-to-tr from-[#ef4444] to-[#f97316] border-[#fde047] text-white scale-105",
      missCls: "bg-[#111827] border-slate-600 text-slate-400",
      aimCls: "bg-[#38bdf8]/25 border-[#38bdf8] text-[#e0f2fe] animate-pulse",
      readyCls: "bg-[#060910] border-[#ef4444]/35 text-[#f87171]/45",
      closedIcon: "🔥",
      missIcon: "💨",
      aimIcon: "🏎️",
      ball1Icon: "🏎️",
      ball2Icon: "🔥",
      label: "🏎️ RPM",
      labelColor: "text-[#f87171]",
      shape: "rounded-full",
    },
  },

  pinDeck: {
    standFill: "#f8fafc",
    standStroke: "#ef4444",
    stripeColor: "#38bdf8",
    numberColor: "#090d16",
    fallenFill: "#111827",
    fallenStroke: "#991b1b",
    fallenNumberColor: "#f87171",
    deckBorder: "border-[#ef4444]/65",
    deckGlow: "rgba(239,68,68,0.45)",
    strikeText: "🏎️ NITRO STRIKE!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "sawtooth",
    subWave: "sawtooth",
    fx: "jdm_turbo",
    reverbMix: 0.22,
    rhythmStyle: "racing",
    tempoBpm: 144,
    scale: Array.of(246.94, 369.99, 493.88, 587.33, 739.99, 880.0, 987.77),
    strikeJingle: {
      notes: [246.94, 369.99, 493.88, 587.33, 739.99, 880.0, 987.77],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.32],
      wave: "sawtooth",
      subWave: "sawtooth",
    },
    welcomeJingle: {
      notes: [246.94, 369.99, 493.88, 440.0, 369.99, 329.63, 369.99, 493.88, 587.33, 554.37, 493.88, 440.0, 493.88, 587.33, 739.99, 659.25, 493.88, 369.99, 493.88, 587.33, 739.99, 880.0, 739.99, 587.33, 493.88, 587.33, 739.99, 880.0, 987.77, 880.0, 987.77, 987.77],
      durs: [0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.45],
      wave: "sawtooth",
    },
    missJingle: {
      notes: [369.99, 329.63, 246.94, 185.0, 123.47],
      durs: [0.11, 0.11, 0.11, 0.11, 0.28],
      wave: "sawtooth",
    },
    bgLoop: {
      notes: [246.94, 369.99, 493.88, 440.0, 369.99, 329.63, 369.99, 493.88, 587.33, 554.37, 493.88, 440.0, 493.88, 587.33, 739.99, 659.25],
      bass: [123.47, 185.0, 246.94, 220.0, 185.0, 164.81, 185.0, 246.94, 293.67, 277.19, 246.94, 220.0, 246.94, 293.67, 370.0, 329.62],
      stepMs: 160,
      wave: "sawtooth",
    },
    sfx: {
      strike: "jdm_strike",
      spare: "jdm_spare",
      miss: "jdm_miss",
      foul: "jdm_foul",
    },
  },
};

export default jdm_theme;
