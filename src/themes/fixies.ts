/**
 * ═══ ТЕМА BoWSys v5.33+ · «Фиксики» (Помогатор ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла:
 * 8 персонажей с векторными портретами, искры и шестерёнки,
 * джингл «Тыдыщ!» и звуки Помогатора прямо в блоке audio, пиндек и индикатор шаров.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

export const FIXIES_CAST: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  simka: {
    name: "Симка",
    role: "Мастер Помогатора",
    emoji: "🧡",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#431407" stroke="#fb923c" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#ea580c" stroke="#facc15" stroke-width="2"/>
      <path d="M36 52 L44 22 L60 36 L76 22 L84 52 Z" fill="#f97316" stroke="#fed7aa" stroke-width="2"/>
      <rect x="45" y="42" width="30" height="38" rx="14" fill="#fed7aa" stroke="#431407" stroke-width="2"/>
      <circle cx="53" cy="54" r="4" fill="#0284c7"/>
      <circle cx="67" cy="54" r="4" fill="#0284c7"/>
      <path d="M51 68 Q60 75 69 68" fill="none" stroke="#c2410c" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  nolik: {
    name: "Нолик",
    role: "Юный изобретатель",
    emoji: "💙",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#0c4a6e" stroke="#38bdf8" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#0284c7" stroke="#bae6fd" stroke-width="2"/>
      <path d="M38 50 L48 20 L60 34 L72 20 L82 50 Z" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2"/>
      <rect x="45" y="42" width="30" height="38" rx="14" fill="#fed7aa" stroke="#0c4a6e" stroke-width="2"/>
      <circle cx="53" cy="54" r="4" fill="#0284c7"/>
      <circle cx="67" cy="54" r="4" fill="#0284c7"/>
      <path d="M51 68 Q60 75 69 68" fill="none" stroke="#0369a1" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  papus: {
    name: "Папус",
    role: "Главный механик",
    emoji: "💚",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#064e3b" stroke="#34d399" stroke-width="4"/>
      <path d="M26 112 L34 80 L86 80 L94 112 Z" fill="#16a34a" stroke="#bbf7d0" stroke-width="2"/>
      <polygon points="44,44 60,14 76,44" fill="#22c55e" stroke="#dcfce7" stroke-width="2"/>
      <rect x="44" y="40" width="32" height="40" rx="14" fill="#fed7aa" stroke="#064e3b" stroke-width="2"/>
      <circle cx="53" cy="54" r="3.5" fill="#064e3b"/>
      <circle cx="67" cy="54" r="3.5" fill="#064e3b"/>
      <path d="M50 68 Q60 74 70 68" fill="none" stroke="#064e3b" stroke-width="2.5"/>
    </svg>`),
  },
  masya: {
    name: "Мася",
    role: "Хранительница порядка",
    emoji: "💗",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#831843" stroke="#f472b6" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#ec4899" stroke="#fbcfe8" stroke-width="2"/>
      <path d="M36 52 C38 22 82 22 84 52 Z" fill="#f472b6"/>
      <rect x="45" y="40" width="30" height="40" rx="14" fill="#fed7aa" stroke="#831843" stroke-width="2"/>
      <circle cx="53" cy="54" r="3.5" fill="#831843"/>
      <circle cx="67" cy="54" r="3.5" fill="#831843"/>
      <path d="M52 68 Q60 74 68 68" fill="none" stroke="#be185d" stroke-width="2.5"/>
    </svg>`),
  },
  dedus: {
    name: "Дедус",
    role: "Мудрый наставник",
    emoji: "🤎",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#422006" stroke="#facc15" stroke-width="4"/>
      <path d="M26 112 L36 80 L84 80 L94 112 Z" fill="#92400e" stroke="#fde68a" stroke-width="2"/>
      <path d="M40 44 L48 18 L56 36 L64 18 L72 36 L80 18 L84 44 Z" fill="#b45309"/>
      <rect x="45" y="38" width="30" height="42" rx="14" fill="#fed7aa" stroke="#422006" stroke-width="2"/>
      <rect x="46" y="48" width="12" height="8" rx="2" fill="#e0f2fe" stroke="#422006" stroke-width="1.8"/>
      <rect x="62" y="48" width="12" height="8" rx="2" fill="#e0f2fe" stroke="#422006" stroke-width="1.8"/>
      <path d="M50 66 Q60 72 70 66" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
    </svg>`),
  },
  fire: {
    name: "Файер",
    role: "Турбо-моторчик",
    emoji: "🔥",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#7f1d1d" stroke="#f97316" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#dc2626" stroke="#facc15" stroke-width="2"/>
      <polygon points="36,48 48,18 60,36 72,18 84,48" fill="#ef4444" stroke="#facc15" stroke-width="2"/>
      <rect x="45" y="40" width="30" height="40" rx="14" fill="#fed7aa" stroke="#7f1d1d" stroke-width="2"/>
      <circle cx="53" cy="54" r="3.5" fill="#7f1d1d"/>
      <circle cx="67" cy="54" r="3.5" fill="#7f1d1d"/>
      <path d="M50 68 Q60 75 70 68" fill="none" stroke="#dc2626" stroke-width="2.5"/>
    </svg>`),
  },
  igrek: {
    name: "Игрек",
    role: "Гений расчётов",
    emoji: "💜",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#3b0764" stroke="#c084fc" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#7e22ce" stroke="#e9d5ff" stroke-width="2"/>
      <rect x="44" y="24" width="32" height="22" rx="6" fill="#9333ea" stroke="#e9d5ff" stroke-width="2"/>
      <rect x="45" y="40" width="30" height="40" rx="14" fill="#fed7aa" stroke="#3b0764" stroke-width="2"/>
      <circle cx="52" cy="54" r="6" fill="#ffffff" stroke="#3b0764" stroke-width="2"/>
      <circle cx="68" cy="54" r="6" fill="#ffffff" stroke="#3b0764" stroke-width="2"/>
      <circle cx="52" cy="54" r="2.5" fill="#3b0764"/>
      <circle cx="68" cy="54" r="2.5" fill="#3b0764"/>
      <path d="M53 68 Q60 73 67 68" fill="none" stroke="#3b0764" stroke-width="2.2"/>
    </svg>`),
  },
  verta: {
    name: "Верта",
    role: "Звезда мастерской",
    emoji: "💛",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#713f12" stroke="#fde047" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#eab308" stroke="#ffffff" stroke-width="2"/>
      <path d="M36 52 C38 22 82 22 84 52 Z" fill="#facc15"/>
      <rect x="45" y="40" width="30" height="40" rx="14" fill="#fed7aa" stroke="#713f12" stroke-width="2"/>
      <circle cx="53" cy="54" r="3.5" fill="#16a34a"/>
      <circle cx="67" cy="54" r="3.5" fill="#16a34a"/>
      <path d="M52 68 Q60 74 68 68" fill="none" stroke="#ca8a04" stroke-width="2.5"/>
    </svg>`),
  },
};

const fixies_theme: ThemePlugin = {
  id: "fixies",
  name: "Фиксики",
  category: "kids",
  genre: "Мультсериал / Техно",
  styleLabel: "ULTRA+",
  emoji: "🔧",
  previewBg: "linear-gradient(135deg,#fffbeb 0%,#ea580c 50%,#0284c7 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#fffbeb] via-[#fef3c7] to-[#fed7aa]",
    headerBg: "bg-[#ea580c]/95 text-white border-b-4 border-[#0284c7]",
    accent: "bg-gradient-to-r from-[#ea580c] to-[#facc15]",
    accentText: "text-[#c2410c]",
    accentGlow: "shadow-none",
    cardBg: "bg-white/95",
    cardBorder: "border-[#fb923c] border-2",
    textPrimary: "text-[#431407]",
    textSecondary: "text-[#9a3412]",
    tableHeaderBg: "bg-[#ffedd5]",
    tableRowHover: "hover:bg-[#fff7ed]",
    tableRowActive: "bg-[#fdba74]/55 border-l-4 border-[#0284c7]",
    timerBg: "bg-[#0284c7]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#9a3412]",
    tickerText: "text-[#fef3c7]",
    glowColor: "rgba(234,88,12,0.22)",
    fontFamily: "font-sans font-bold",
    fxClass: "tv-theme-fx--fixies",
    customCss: [
      ".tv-theme-fixies{background:#fffbeb}",
      ".tv-theme-fixies td[data-active-frame=\"true\"]{background:rgba(2,132,199,.14);box-shadow:inset 0 0 0 1.5px #0284c7}",
      ".tv-theme-fixies [data-pin-state=\"fallen\"]{animation:fxPinSpark .44s steps(2,end) 1}",
      ".tv-theme-fx--fixies{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-fx--fixies{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-fx--fixies{border:3px solid rgba(234,88,12,.5)}",
      "[data-quality=\"3\"] .tv-theme-fx--fixies{border:3px solid rgba(2,132,199,.6);background-image:linear-gradient(rgba(2,132,199,.09) 1px,transparent 1px),linear-gradient(90deg,rgba(2,132,199,.09) 1px,transparent 1px),radial-gradient(circle 4px at 20% 25%,transparent 46%,#ea580c 56%,transparent 70%),radial-gradient(circle 4px at 56% 66%,transparent 46%,#0284c7 56%,transparent 70%),radial-gradient(circle 4px at 84% 34%,transparent 46%,#facc15 56%,transparent 70%);background-size:32px 32px,32px 32px,256px 256px;opacity:.5}",
      "[data-quality=\"4\"] .tv-theme-fx--fixies,[data-quality=\"5\"] .tv-theme-fx--fixies,[data-quality=\"6\"] .tv-theme-fx--fixies{border:3px solid rgba(234,88,12,.85);background-image:linear-gradient(rgba(2,132,199,.11) 1px,transparent 1px),linear-gradient(90deg,rgba(2,132,199,.11) 1px,transparent 1px),radial-gradient(circle 5px at 18% 22%,transparent 44%,#fff 52%,#ea580c 64%,transparent 76%),radial-gradient(circle 5px at 54% 64%,transparent 44%,#fff 52%,#0284c7 64%,transparent 76%),radial-gradient(circle 4px at 82% 32%,transparent 44%,#fef9c3 52%,#facc15 64%,transparent 76%);background-size:32px 32px,32px 32px,256px 256px;opacity:.52}",
      "[data-quality=\"4\"] .tv-theme-fx--fixies::before,[data-quality=\"5\"] .tv-theme-fx--fixies::before,[data-quality=\"6\"] .tv-theme-fx--fixies::before{content:\"\";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(20px 2.5px at 10% 18%,#fff 22%,#facc15 62%,transparent 76%),radial-gradient(16px 2px at 28% 44%,#fef9c3 26%,#ea580c 64%,transparent 78%),radial-gradient(24px 3px at 46% 68%,#fff 22%,#0284c7 62%,transparent 76%),radial-gradient(16px 2px at 64% 28%,#fef9c3 26%,#facc15 64%,transparent 78%),radial-gradient(20px 2.5px at 80% 82%,#fff 22%,#ea580c 62%,transparent 76%),radial-gradient(14px 2px at 92% 52%,#e0f2fe 26%,#0284c7 64%,transparent 78%);background-size:256px 256px;opacity:.62;animation:fxCurrent 2.4s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-fx--fixies,[data-quality=\"6\"] .tv-theme-fx--fixies{border:4px solid #facc15}",
      "[data-quality=\"5\"] .tv-theme-fx--fixies::after,[data-quality=\"6\"] .tv-theme-fx--fixies::after{content:\"\";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 14px at 16% 26%,#fff 24%,#facc15 62%,transparent 76%),radial-gradient(14px 3px at 34% 68%,#fef9c3 26%,#ea580c 64%,transparent 76%),radial-gradient(3px 16px at 52% 20%,#fff 24%,#0284c7 62%,transparent 76%),radial-gradient(16px 3px at 70% 62%,#fef9c3 26%,#facc15 64%,transparent 76%),radial-gradient(3px 14px at 86% 32%,#fff 24%,#ea580c 62%,transparent 76%),radial-gradient(12px 2.5px at 94% 78%,#e0f2fe 26%,#0284c7 64%,transparent 76%);background-size:256px 256px;opacity:.55;animation:fxSparks 3.2s linear infinite}",
      "[data-quality=\"4\"].tv-theme-fixies::after,[data-quality=\"5\"].tv-theme-fixies::after,[data-quality=\"6\"].tv-theme-fixies::after{content:\"🔧 ТЫДЫЩ! ПОМОГАТОР ЗАРЯЖЕН! ⚡\";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:10px;background:linear-gradient(90deg,#9a3412,#ea580c,#0284c7);border:2px solid #facc15;color:#fef3c7;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:fxBanner 18s ease-in-out infinite}",
      "@keyframes fxCurrent{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes fxSparks{0%{transform:translate3d(-48px,48px,0)}100%{transform:translate3d(0,-16px,0)}}",
      "@keyframes fxBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}",
      "@keyframes fxPinSpark{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(-5px,2px,0) rotate(-16deg) scale(.86);opacity:.8}100%{transform:translate3d(0,0,0) rotate(-12deg) scale(.75);opacity:.4}}",
    ].join("\n"),
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#fffbeb] via-[#fef3c7] to-[#fed7aa]",
    textClass: "text-[#c2410c] font-bold",
    ballClass: "bg-[#0284c7]/20 border-2 border-[#ea580c]/60",
    emoji: "🔧",
    phase2: "ПОМОГАТОР ЗАРЯЖЕН — ТЫДЫЩ!",
    cta: "Почини счёт идеальным страйком!",
  },

  standby: {
    color: "#ea580c",
    rgb: "234,88,12",
    second: "#0284c7",
    gradient: "from-orange-300 via-amber-400 to-sky-500",
  },

  welcome: {
    title: "ТЫДЫЩ! ПОМОГАТОР ЗАРЯЖЕН!",
    subtitle: "Большой-большой секрет победы · Выбей все 10 кеглей!",
    badge: "🔧 ФИКСИКИ · ТЫДЫЩ!",
    borderColor: "#ea580c",
    glowColor: "rgba(2,132,199,0.75)",
    emojis: ["🔧", "⚙️", "💡", "⚡"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#fffbeb] via-[#fef3c7] to-[#fed7aa]",
    trophy: "💡",
    title: "ТЫДЫЩ! ЗАДАЧА ВЫПОЛНЕНА!",
    subtitle: "ПОМОГАТОР ПОДТВЕРЖДАЕТ: ОТЛИЧНО!",
    winnerBadge: "🔧 ГЛАВНЫЙ ФИКСИК",
    titleClass: "text-[#c2410c] font-bold",
  },

  banners: {
    border: "#ea580c",
    glow: "rgba(234,88,12,0.8)",
    anim: "spark",
    badge: "🔧 Фиксики ULTRA+",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#9a3412] via-[#ea580c] to-[#0284c7]",
      border: "border-[#facc15]",
      text: "text-white",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🔧", "⚙️", "💡", "⚡", "💥"],
      DOUBLE: ["🔧", "💡", "⚡"],
      TRIPLE: ["💡", "🔧", "⚙️", "🔥"],
      TURKEY: ["👑", "🔧", "⚡", "🏆", "💡"],
      QUAD: ["💡", "👑", "🔧", "⚙️"],
      FIVE_PLUS: ["🌟", "👑", "🔧", "💡"],
      PERFECT: ["👑", "💎", "💡", "🌟", "🔧"],
      SPARE: ["⚙️", "🔩", "✨", "🔧"],
      SPLIT: ["🔩", "🔧", "⚙️"],
      FOUL: ["⚠️", "🚫", "🔩"],
      GUTTER: ["💨", "🔩", "🔧"],
      MISS: ["🔩", "💨", "🔧"],
      PLAYER_JOINED: ["🔧", "💡", "⚙️", "✨"],
      PLAYER_LEFT: ["👋", "🔧", "💡"],
      PLAYER_ELIMINATED: ["🔩", "🔧", "💡"],
      PLAYER_LIFE_LOST: ["💔", "🔩", "⚠️"],
      _any: ["🔧", "⚙️", "💡"],
    },
    phrases: {
      good: [
        "СИМКА: ТЫДЫЩ! {NAME} ПОЧИНИЛ СЧЁТ ОДНИМ УДАРОМ!",
        "ИГРЕК: ГЕНИАЛЬНАЯ ТРАЕКТОРИЯ РАСЧЁТА ОТ {NAME}!",
        "ПАПУС: ВСЕ МЕХАНИЗМЫ РАБОТАЮТ НА 100%, {NAME}!",
        "ФАЙЕР: ВОТ ЭТО ТУРБО-ЗАРЯД ОТ {NAME}!",
      ],
      bad: [
        "НОЛИК: ОЙ-ОЙ, ПОМОГАТОР ЗАРЯЖАЕТСЯ, {NAME}!",
        "ДЕДУС: ПРОВЕРЬ КОНТАКТЫ И ПРИЦЕЛЬСЯ ТОЧНЕЕ, {NAME}!",
        "МАСЯ: НИЧЕГО СТРАШНОГО, {NAME}, СЕЙЧАС ВСЁ ПОПРАВИМ!",
      ],
      welcome: [
        "СИМКА: ТЫДЫЩ! В КОМАНДУ ВСТУПАЕТ {NAME}!",
        "НОЛИК: НОВЫЙ МАСТЕР ПОМОГАТОРА — {NAME}!",
      ],
      farewell: [
        "ДЕДУС: ТЫДЫЩ! ОТЛИЧНАЯ РАБОТА, {NAME}!",
        "МАСЯ: ДО НОВОЙ ПОЧИНКИ КЕГЛЕЙ, {NAME}!",
      ],
      eliminated: [
        "НОЛИК: БАТАРЕЙКА СЕЛА У {NAME} · СПАСИБО ЗА ИГРУ!",
        "ДЕДУС: ЗАДАНИЕ ДЛЯ {NAME} ВЫПОЛНЕНО!",
      ],
    },
  },

  mascots: [
    {
      name: FIXIES_CAST.simka.name,
      role: FIXIES_CAST.simka.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🧡",
      anim: "bounce",
      quotes: ["Тыдыщ! {NAME} починит счёт одним страйком!", "А ну-ка, Помогатор и точный бросок, {NAME}!"],
    },
    {
      name: FIXIES_CAST.nolik.name,
      role: FIXIES_CAST.nolik.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "💙",
      anim: "jump-spin",
      quotes: ["Ура-ура, {NAME}! Запускаем шар прямо в центр!"],
    },
    {
      name: FIXIES_CAST.papus.name,
      role: FIXIES_CAST.papus.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "💚",
      anim: "salute",
      quotes: ["Механизм дорожки настроен на победу {NAME}!"],
    },
    {
      name: FIXIES_CAST.masya.name,
      role: FIXIES_CAST.masya.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "💗",
      anim: "sway",
      quotes: ["Аккуратный разбег — и все кегли упадут, {NAME}!"],
    },
    {
      name: FIXIES_CAST.dedus.name,
      role: FIXIES_CAST.dedus.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🤎",
      anim: "float",
      quotes: ["Большой-большой секрет страйка — спокойствие, {NAME}!"],
    },
    {
      name: FIXIES_CAST.fire.name,
      role: FIXIES_CAST.fire.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🔥",
      anim: "patrol",
      quotes: ["Добавим скорости этому шару, {NAME}!"],
    },
    {
      name: FIXIES_CAST.igrek.name,
      role: FIXIES_CAST.igrek.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "💜",
      anim: "pulse",
      quotes: ["Угол входа 6 градусов — успех гарантирован, {NAME}!"],
    },
    {
      name: FIXIES_CAST.verta.name,
      role: FIXIES_CAST.verta.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "💛",
      anim: "wobble",
      quotes: ["Покажи самый красивый бросок в мастерской, {NAME}!"],
    },
  ],

  ballIndicator: {
    style: "fixies-gears",
    custom: {
      frameBg: "bg-[#431407]/95",
      frameBorder: "border-[#fb923c]",
      closedCls: "bg-gradient-to-br from-[#ea580c] to-[#facc15] border-white text-[#431407] scale-105",
      missCls: "bg-[#290d04] border-[#9a3412] text-[#fdba74]",
      aimCls: "bg-[#0284c7] border-[#7dd3fc] text-white animate-pulse",
      readyCls: "bg-[#1a0803] border-[#fb923c]/35 text-[#fdba74]/55",
      bonusCls: "bg-gradient-to-br from-[#facc15] via-[#ea580c] to-[#0284c7] border-white text-white scale-105",
      closedIcon: "💡",
      missIcon: "🔩",
      aimIcon: "🔧",
      ball1Icon: "🔧",
      ball2Icon: "⚙️",
      bonusIcon: "⚡",
      label: "⚙️ ТЫДЫЩ",
      labelColor: "text-[#fdba74]",
      shape: "rounded-full",
    },
  },

  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#ea580c",
    stripeColor: "#0284c7",
    numberColor: "#431407",
    fallenFill: "#ffedd5",
    fallenStroke: "#fb923c",
    fallenNumberColor: "#9a3412",
    deckBorder: "rgba(234,88,12,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(234,88,12,0.3), rgba(2,132,199,0.32))",
    strikeText: "🔧 ТЫДЫЩ! СТРАЙК!",
    fallEffect: "shatter",
  },

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "gear_click",
    reverbMix: 0.22,
    rhythmStyle: "playful",
    tempoBpm: 130,
    scale: Array.of(440.0, 554.37, 659.25, 880.0, 659.25, 880.0),
    strikeJingle: {
      notes: [440.0, 554.37, 659.25, 880.0, 659.25, 880.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.32],
      wave: "triangle",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [440.0, 554.37, 659.25, 554.37, 440.0, 554.37, 659.25, 880.0, 587.33, 659.25, 739.99, 880.0, 739.99, 659.25, 587.33, 554.37, 440.0, 554.37, 659.25, 880.0, 987.77, 880.0, 739.99, 659.25, 554.37, 659.25, 880.0, 1108.73, 880.0, 1108.73, 880.0, 880.0],
      durs: [0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.45],
      wave: "triangle",
    },
    missJingle: {
      notes: [659.25, 587.33, 523.25, 440.0, 329.63],
      durs: [0.11, 0.11, 0.11, 0.11, 0.28],
      wave: "sine",
    },
    bgLoop: {
      notes: [440.0, 554.37, 659.25, 554.37, 440.0, 554.37, 659.25, 880.0, 587.33, 659.25, 739.99, 880.0, 739.99, 659.25, 587.33, 554.37],
      bass: [220.0, 277.19, 329.62, 277.19, 220.0, 277.19, 329.62, 440.0, 293.67, 329.62, 370.0, 440.0, 370.0, 329.62, 293.67, 277.19],
      stepMs: 175,
      wave: "triangle",
    },
    sfx: {
      strike: "fixies_strike",
      spare: "fixies_spare",
      miss: "fixies_miss",
      foul: "fixies_foul",
    },
  },
};

export default fixies_theme;
