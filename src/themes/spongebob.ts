/**
 * Тема: Губка Боб: Бикини Боттом (spongebob) — BIKINI BOTTOM BOWLING
 * Все 11 компонентов самодостаточны внутри этого файла:
 * 8 персонажей с векторными портретами, пузырьки океана, розовые медузы,
 * универсальный индикатор шаров style: "custom", пиндек и весёлый звук.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

export const SPONGEBOB_CAST: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  spongebob: {
    name: "Губка Боб",
    role: "Шеф «Красти Краб»",
    emoji: "🧽",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#0e7490" stroke="#fde047" stroke-width="4"/>
      <rect x="34" y="22" width="52" height="58" rx="8" fill="#fde047" stroke="#422006" stroke-width="2.5"/>
      <rect x="34" y="80" width="52" height="12" fill="#ffffff" stroke="#422006" stroke-width="2"/>
      <rect x="34" y="92" width="52" height="14" rx="4" fill="#78350f" stroke="#422006" stroke-width="2"/>
      <polygon points="56,80 64,80 62,92 58,92" fill="#ef4444"/>
      <circle cx="42" cy="32" r="3" fill="#ca8a04"/>
      <circle cx="78" cy="34" r="3.5" fill="#ca8a04"/>
      <circle cx="41" cy="66" r="2.5" fill="#ca8a04"/>
      <circle cx="51" cy="48" r="8" fill="#ffffff" stroke="#422006" stroke-width="2"/>
      <circle cx="69" cy="48" r="8" fill="#ffffff" stroke="#422006" stroke-width="2"/>
      <circle cx="51" cy="48" r="3.5" fill="#38bdf8"/>
      <circle cx="69" cy="48" r="3.5" fill="#38bdf8"/>
      <circle cx="51" cy="48" r="1.5" fill="#0f172a"/>
      <circle cx="69" cy="48" r="1.5" fill="#0f172a"/>
      <path d="M46 62 Q60 72 74 62" fill="none" stroke="#422006" stroke-width="2.5" stroke-linecap="round"/>
      <rect x="53" y="66" width="5" height="6" fill="#ffffff" stroke="#422006" stroke-width="1.5"/>
      <rect x="62" y="66" width="5" height="6" fill="#ffffff" stroke="#422006" stroke-width="1.5"/>
    </svg>`),
  },
  patrick: {
    name: "Патрик",
    role: "Лучший друг",
    emoji: "⭐",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#155e75" stroke="#f472b6" stroke-width="4"/>
      <path d="M30 92 L90 92 L94 112 L26 112 Z" fill="#a3e635" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M34 92 L46 30 C50 14 70 14 74 30 L86 92 Z" fill="#f472b6" stroke="#831843" stroke-width="2.5"/>
      <circle cx="52" cy="52" r="6.5" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="68" cy="52" r="6.5" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="53" cy="52" r="2" fill="#0f172a"/>
      <circle cx="69" cy="52" r="2" fill="#0f172a"/>
      <path d="M48 68 Q60 77 72 68" fill="none" stroke="#831843" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  squidward: {
    name: "Сквидвард",
    role: "Ценитель искусства",
    emoji: "🎷",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#164e63" stroke="#5eead4" stroke-width="4"/>
      <path d="M34 112 L42 78 L78 78 L86 112 Z" fill="#b45309" stroke="#0f172a" stroke-width="2.5"/>
      <ellipse cx="60" cy="36" rx="24" ry="18" fill="#5eead4" stroke="#115e59" stroke-width="2.5"/>
      <rect x="46" y="44" width="28" height="34" rx="10" fill="#5eead4" stroke="#115e59" stroke-width="2.5"/>
      <circle cx="52" cy="48" r="6" fill="#fef08a" stroke="#115e59" stroke-width="2"/>
      <circle cx="68" cy="48" r="6" fill="#fef08a" stroke="#115e59" stroke-width="2"/>
      <rect x="50" y="46" width="4" height="4" fill="#7f1d1d"/>
      <rect x="66" y="46" width="4" height="4" fill="#7f1d1d"/>
      <ellipse cx="60" cy="60" rx="6" ry="11" fill="#2dd4bf" stroke="#115e59" stroke-width="2"/>
    </svg>`),
  },
  krabs: {
    name: "Мистер Крабс",
    role: "Босс «Красти Краб»",
    emoji: "🦀",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#450a0a" stroke="#ef4444" stroke-width="4"/>
      <path d="M28 112 C32 86 44 82 60 82 C76 82 88 86 92 112 Z" fill="#bae6fd" stroke="#0f172a" stroke-width="2.5"/>
      <ellipse cx="60" cy="62" rx="26" ry="20" fill="#ef4444" stroke="#7f1d1d" stroke-width="2.5"/>
      <rect x="47" y="24" width="8" height="24" rx="4" fill="#ef4444" stroke="#7f1d1d" stroke-width="2"/>
      <rect x="65" y="24" width="8" height="24" rx="4" fill="#ef4444" stroke="#7f1d1d" stroke-width="2"/>
      <circle cx="51" cy="30" r="5" fill="#fef08a"/>
      <circle cx="69" cy="30" r="5" fill="#fef08a"/>
      <path d="M46 66 Q60 76 74 66" fill="none" stroke="#7f1d1d" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  sandy: {
    name: "Сэнди",
    role: "Каратэ-белка",
    emoji: "🐿️",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1e3a8a" stroke="#38bdf8" stroke-width="4"/>
      <circle cx="60" cy="54" r="32" fill="rgba(186,230,253,0.35)" stroke="#ffffff" stroke-width="3"/>
      <path d="M32 112 C36 86 46 82 60 82 C74 82 84 86 88 112 Z" fill="#ffffff" stroke="#0284c7" stroke-width="2.5"/>
      <ellipse cx="60" cy="56" rx="18" ry="16" fill="#b45309" stroke="#451a03" stroke-width="2"/>
      <circle cx="53" cy="52" r="4.5" fill="#ffffff"/>
      <circle cx="67" cy="52" r="4.5" fill="#ffffff"/>
      <circle cx="53" cy="52" r="2" fill="#0f172a"/>
      <circle cx="67" cy="52" r="2" fill="#0f172a"/>
      <circle cx="78" cy="28" r="7" fill="#f472b6" stroke="#ffffff" stroke-width="1.5"/>
    </svg>`),
  },
  gary: {
    name: "Гэри",
    role: "Улитка-талисман",
    emoji: "🐌",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#083344" stroke="#f472b6" stroke-width="4"/>
      <circle cx="66" cy="68" r="24" fill="#f472b6" stroke="#831843" stroke-width="3"/>
      <path d="M66 68 m-12 0 a12 12 0 1 0 24 0 a8 8 0 1 0 -16 0" fill="none" stroke="#9333ea" stroke-width="3"/>
      <path d="M26 92 Q60 98 92 90 L88 98 Q56 104 26 96 Z" fill="#5eead4" stroke="#0f766e" stroke-width="2"/>
      <line x1="38" y1="88" x2="34" y2="48" stroke="#5eead4" stroke-width="4"/>
      <line x1="48" y1="88" x2="48" y2="48" stroke="#5eead4" stroke-width="4"/>
      <circle cx="34" cy="46" r="7" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>
      <circle cx="48" cy="46" r="7" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>
      <circle cx="34" cy="46" r="2.5" fill="#dc2626"/>
      <circle cx="48" cy="46" r="2.5" fill="#dc2626"/>
    </svg>`),
  },
  plankton: {
    name: "Планктон",
    role: "Охотник за формулой",
    emoji: "🦠",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#052e16" stroke="#4ade80" stroke-width="4"/>
      <path d="M48 32 L38 14 M72 32 L82 14" stroke="#16a34a" stroke-width="4" stroke-linecap="round"/>
      <rect x="44" y="32" width="32" height="58" rx="16" fill="#16a34a" stroke="#052e16" stroke-width="2.5"/>
      <circle cx="60" cy="52" r="10" fill="#fef08a" stroke="#052e16" stroke-width="2"/>
      <circle cx="60" cy="52" r="4" fill="#dc2626"/>
      <path d="M50 72 Q60 66 70 72" fill="none" stroke="#052e16" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  dutchman: {
    name: "Летучий Голландец",
    role: "Призрак морей",
    emoji: "👻",
    avatar: svgUri(`<svg xmlns="http://w3.org" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#022c22" stroke="#34d399" stroke-width="4"/>
      <path d="M32 98 C34 40 86 40 88 98 Q74 88 60 98 Q46 88 32 98 Z" fill="#34d399" stroke="#064e3b" stroke-width="2.5"/>
      <path d="M34 42 L60 22 L86 42 Z" fill="#065f46" stroke="#34d399" stroke-width="2"/>
      <circle cx="51" cy="54" r="5" fill="#fef08a"/>
      <circle cx="69" cy="54" r="5" fill="#fef08a"/>
      <path d="M48 70 Q60 78 72 70" fill="none" stroke="#064e3b" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
};

const spongebob_theme: ThemePlugin = {
  id: "spongebob",
  name: "Губка Боб",
  category: "kids",
  genre: "Мультсериал",
  styleLabel: "ULTRA+",
  emoji: "🧽",
  previewBg: "linear-gradient(135deg, #06b6d4 0%, #fde047 55%, #f472b6 100%)",

  board: {
    bg: "bg-gradient-to-b from-[#06b6d4] via-[#0e7490] to-[#164e63]",
    headerBg: "bg-[#fde047] border-b-4 border-[#0f172a] text-[#0f172a]",
    accent: "bg-gradient-to-r from-[#fde047] via-[#fb923c] to-[#f472b6]",
    accentText: "text-[#fde047]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#083344]/90",
    cardBorder: "border-[3px] border-[#fde047]/85",
    textPrimary: "text-white",
    textSecondary: "text-[#fef08a]",
    tableHeaderBg: "bg-[#042330]/95",
    tableRowHover: "hover:bg-[#fde047]/15",
    tableRowActive: "bg-gradient-to-r from-[#fde047]/28 via-[#f472b6]/20 to-[#38bdf8]/22",
    timerBg: "bg-[#f472b6]",
    timerBorder: "border-[3px] border-[#0f172a]",
    timerText: "text-white",
    tickerBg: "bg-[#042330]",
    tickerText: "text-[#fde047]",
    glowColor: "rgba(253,224,71,0.35)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--spongebob",
    customCss: [
      ".tv-theme-spongebob{background:radial-gradient(circle at 22% 14%,rgba(253,224,71,.26) 0%,transparent 36%),radial-gradient(circle at 80% 22%,rgba(255,255,255,.22) 0%,transparent 34%),linear-gradient(180deg,#06b6d4 0%,#0e7490 55%,#164e63 100%)}",
      ".tv-theme-spongebob td[data-active-frame=\"true\"]{background:rgba(253,224,71,.26);box-shadow:inset 0 0 0 3px #f472b6}",
      ".tv-theme-spongebob [data-pin-state=\"fallen\"]{animation:sbPinSplash .46s cubic-bezier(.34,1.56,.64,1) 1}",
      ".tv-theme-fx--spongebob{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-fx--spongebob{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-fx--spongebob{border:4px solid #fde047}",
      "[data-quality=\"3\"] .tv-theme-fx--spongebob,[data-quality=\"4\"] .tv-theme-fx--spongebob,[data-quality=\"5\"] .tv-theme-fx--spongebob,[data-quality=\"6\"] .tv-theme-fx--spongebob{border:4px solid #fde047;background-image:radial-gradient(circle 14px at 18% 22%,rgba(244,114,182,.34) 55%,transparent 72%),radial-gradient(circle 16px at 66% 32%,rgba(253,224,71,.32) 55%,transparent 72%),radial-gradient(circle 13px at 42% 76%,rgba(163,230,53,.3) 55%,transparent 72%);background-size:256px 256px;opacity:.65}",
      "[data-quality=\"4\"] .tv-theme-fx--spongebob::before,[data-quality=\"5\"] .tv-theme-fx--spongebob::before,[data-quality=\"6\"] .tv-theme-fx--spongebob::before{content:\"\";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 7px at 16% 80%,transparent 48%,rgba(255,255,255,.75) 60%,transparent 75%),radial-gradient(circle 9px at 54% 68%,transparent 48%,rgba(255,255,255,.7) 60%,transparent 75%),radial-gradient(circle 6px at 84% 86%,transparent 48%,rgba(255,255,255,.75) 60%,transparent 75%);background-size:256px 256px;opacity:.75;animation:sbBubblesRise 4.6s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-fx--spongebob::after,[data-quality=\"6\"] .tv-theme-fx--spongebob::after{content:\"\";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(16px 10px at 24% 28%,#f472b6 65%,transparent 78%),radial-gradient(18px 11px at 72% 64%,#ec4899 65%,transparent 78%);background-size:256px 256px;opacity:.58;animation:sbJellyDrift 6.8s linear infinite}",
      "[data-quality=\"4\"].tv-theme-spongebob::after,[data-quality=\"5\"].tv-theme-spongebob::after,[data-quality=\"6\"].tv-theme-spongebob::after{content:\"🍍 BIKINI BOTTOM · Я ГОТОВ! Я ГОТОВ!\";position:absolute;top:70px;right:22px;z-index:45;pointer-events:none;padding:6px 18px;border-radius:999px;background:#fde047;border:3px solid #0f172a;color:#0f172a;font-size:13px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;box-shadow:4px 4px 0 #0f172a;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;animation:sbSignBob 6.2s ease-in-out infinite}",
      "@keyframes sbBubblesRise{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(0,-64px,0)}}",
      "@keyframes sbJellyDrift{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes sbSignBob{0%,100%{transform:translate3d(0,0,0) rotate(-1.5deg)}50%{transform:translate3d(0,-5px,0) rotate(1.5deg)}}",
      "@keyframes sbPinSplash{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(0,-12px,0) rotate(20deg) scale(.9);opacity:.85}100%{transform:translate3d(0,0,0) rotate(14deg) scale(.75);opacity:.38}}",
    ].join("\n"),
  },

  idle: {
    bgClass: "bg-[#083344]",
    textClass: "text-[#fde047] font-sans font-black tracking-wide",
    ballClass: "bg-[#fde047]/30 border-2 border-[#fde047]",
    emoji: "🧽",
    phase2: "Я ГОТОВ! Я ГОТОВ! Я ГОТОВ!",
    cta: "ДОРОЖКА БИКИНИ БОТТОМ ЖДЁТ — БРОСАЙ!",
  },

  standby: {
    color: "#fde047",
    rgb: "253,224,71",
    second: "#f472b6",
    gradient: "from-[#fde047] via-[#fb923c] to-[#f472b6]",
  },

  welcome: {
    title: "ДОБРО ПОЖАЛОВАТЬ В БИКИНИ БОТТОМ!",
    subtitle: "Губка Боб, Патрик и Мистер Крабс уже жарят свежие Крабсбургеры за страйки!",
    badge: "🍍 BIKINI BOTTOM · КРАСТИ КРАБ",
    borderColor: "#fde047",
    glowColor: "rgba(253,224,71,0.75)",
    emojis: ["🧽", "⭐", "🍔", "🍍"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#06b6d4] via-[#0e7490] to-[#164e63]",
    trophy: "🏆",
    title: "КРАБСБУРГЕР-ПОБЕДА В БИКИНИ БОТТОМ!",
    subtitle: "Мистер Крабс и Губка Боб объявляют вас лучшими игроками океана!",
    winnerBadge: "🍍 ЧЕМПИОНЫ БИКИНИ БОТТОМ",
    titleClass: "text-[#fde047] font-black uppercase tracking-wide",
  },

  banners: {
    border: "#fde047",
    glow: "rgba(253,224,71,0.75)",
    anim: "bounce",
    badge: "🍍 BIKINI BOTTOM",
    bannerStyle: {
      bg: "rgba(4, 35, 48, 0.94)",
      border: "#fde047",
      text: "#fef08a",
      font: "font-sans font-black",
    },
    emojis: {
      STRIKE: ["🧽", "🍔", "🍍", "⭐"],
      DOUBLE: ["🧽", "⭐", "✨", "🎉"],
      TRIPLE: ["🔥", "🧽", "🍔", "🏆"],
      TURKEY: ["🍍", "🧽", "⭐", "💥"],
      QUAD: ["💥", "🦀", "🍔", "👑"],
      FIVE_PLUS: ["👑", "🧽", "🌈", "🎉"],
      PERFECT: ["🏆", "🍍", "👑", "✨"],
      SPARE: ["🍔", "🐌", "✨"],
      SPLIT: ["🔀", "🪼", "😮"],
      FOUL: ["🚨", "🦀", "⚠️"],
      GUTTER: ["🪼", "💨", "🧽"],
      MISS: ["🪼", "☁️", "🦠"],
      PLAYER_JOINED: ["🧽", "⭐", "🍍", "🍔"],
      PLAYER_LEFT: ["👋", "🐌", "🌊"],
      PLAYER_ELIMINATED: ["🪼", "💨", "🧽"],
      PLAYER_LIFE_LOST: ["💔", "🦀", "⚠️"],
      _any: ["🧽", "⭐", "🍔"],
    },
    phrases: {
      good: [
        "ГУБКА БОБ: Я ГОТОВ! {NAME} ВЫБИВАЕТ СОЧНЫЙ КРАБСБУРГЕР-СТРАЙК!",
        "ПАТРИК: УРА-А-А! {NAME}, ЭТО БЫЛО КРУЧЕ ЛОВЛИ МЕДУЗ!",
        "МИСТЕР КРАБС: АРРР, {NAME}! ЭТОТ СТРАЙК НА ВЕС ЗОЛОТА!",
        "СЭНДИ: КИ-ЙЯ! НАСТОЯЩИЙ ТЕХАССКИЙ УДАР ОТ {NAME}!",
        "ГЭРИ: МЯУ! (ПЕРЕВОД: ФАНТАСТИЧЕСКИЙ СТРАЙК, {NAME}!)",
      ],
      bad: [
        "ПЛАНКТОН: ХА-ХА! {NAME}, ТВОЙ ШАР ПОПАЛ В «ЧАМ БАККЕТ»!",
        "СКВИДВАРД: ОХ, {NAME}… ДАЖЕ Я БЫ СЫГРАЛ ЭТУ НОТУ ЛУЧШЕ!",
        "ПАТРИК: ЭЙ, {NAME}, А КЕГЛИ — ЭТО МАЙОНЕЗ?!",
        "ЛЕТУЧИЙ ГОЛЛАНДЕЦ: ЙО-ХО-ХО, {NAME}, ШАР УПЛЫЛ К МЕДУЗАМ!",
      ],
      welcome: [
        "ГУБКА БОБ: ПРИВЕТ, {NAME}! ДОБРО ПОЖАЛОВАТЬ В БИКИНИ БОТТОМ!",
        "ПАТРИК: УРА, {NAME} С НАМИ! ПОГНАЛИ КАТАТЬ ШАРЫ!",
        "МИСТЕР КРАБС: ДОБРО ПОЖАЛОВАТЬ В «КРАСТИ КРАБ», {NAME}!",
      ],
      farewell: [
        "ГУБКА БОБ: ПОКА, {NAME}! ЗАХОДИ НА СВЕЖИЕ КРАБСБУРГЕРЫ!",
        "СЭНДИ: ОТЛИЧНАЯ ИГРА, {NAME}! ДО ВСТРЕЧИ В БИКИНИ БОТТОМ!",
        "ГЭРИ: МЯУ-МЯУ! (ПЕРЕВОД: УДАЧИ, {NAME}!)",
      ],
      eliminated: [
        "ПЛАНКТОН: {NAME} ОТПРАВЛЯЕТСЯ ИЗУЧАТЬ СЕКРЕТНУЮ ФОРМУЛУ!",
        "ЛЕТУЧИЙ ГОЛЛАНДЕЦ: {NAME} ОТПРАВЛЯЕТСЯ НА КОРАБЛЬ ПРИЗРАКОВ!",
      ],
    },
  },

  mascots: [
    {
      name: SPONGEBOB_CAST.spongebob.name,
      role: SPONGEBOB_CAST.spongebob.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🧽",
      anim: "bounce",
      quotes: [
        "Я готов! Я готов! Пора выбить страйк!",
        "Секрет лучшего броска — щепотка веселья!",
        "Вперёд, Бикини Боттом верит в тебя!",
      ],
    },
    {
      name: SPONGEBOB_CAST.patrick.name,
      role: SPONGEBOB_CAST.patrick.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "⭐",
      anim: "wobble",
      quotes: [
        "А боулинг — это тоже музыкальный инструмент?",
        "Давай! Сбей все кегли, как медуз сачком!",
      ],
    },
    {
      name: SPONGEBOB_CAST.squidward.name,
      role: SPONGEBOB_CAST.squidward.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🎷",
      anim: "sway",
      quotes: [
        "Только не шумите… хотя бросок был неплох.",
        "Сыграю на кларнете, если выбьешь страйк.",
      ],
    },
    {
      name: SPONGEBOB_CAST.krabs.name,
      role: SPONGEBOB_CAST.krabs.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🦀",
      anim: "patrol",
      quotes: [
        "Аррр! Каждый страйк на вес золота!",
        "Покажи класс в «Красти Краб»!",
      ],
    },
    {
      name: SPONGEBOB_CAST.sandy.name,
      role: SPONGEBOB_CAST.sandy.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🐿️",
      anim: "jump-spin",
      quotes: [
        "Ки-йя! Покажи им техасскую силу!",
        "Наука и каратэ гарантируют точный удар!",
      ],
    },
    {
      name: SPONGEBOB_CAST.gary.name,
      role: SPONGEBOB_CAST.gary.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🐌",
      anim: "float",
      quotes: [
        "Мяу! (Перевод: Я верю в твой страйк!)",
        "Мяу-мяу! (Перевод: Отличный бросок!)",
      ],
    },
    {
      name: SPONGEBOB_CAST.plankton.name,
      role: SPONGEBOB_CAST.plankton.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🦠",
      anim: "pulse",
      quotes: [
        "Я раскрою секретную формулу твоего страйка!",
        "Муа-ха-ха! Посмотрим, как ты бросишь!",
      ],
    },
    {
      name: SPONGEBOB_CAST.dutchman.name,
      role: SPONGEBOB_CAST.dutchman.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "👻",
      anim: "float",
      quotes: [
        "Йо-хо-хо! Отправь все 10 кеглей на дно!",
        "Призрачная удача на твоей стороне!",
      ],
    },
  ],

  ballIndicator: {
    style: "custom",
    custom: {
      frameBg: "bg-[#042330]/95 shadow-[0_0_20px_rgba(253,224,71,0.3)]",
      frameBorder: "border-[3px] border-[#fde047]",
      label: "🍔 КРАБСБУРГЕРЫ",
      labelColor: "text-[#fde047]",
      shape: "rounded-full",
      aimCls: "bg-[#fde047] border-[#0f172a] text-[#0f172a] shadow-[0_0_16px_rgba(253,224,71,0.9)]",
      aimIcon: "🧽",
      ball1Icon: "🧽",
      ball2Icon: "🍔",
      closedCls: "bg-[#f472b6] border-white text-white",
      closedIcon: "✨",
      missCls: "bg-[#0e7490] border-cyan-200 text-white",
      missIcon: "🪼",
      readyCls: "bg-[#083344] border-[#fde047]/45 text-[#fef08a]/70",
      bonusCls: "bg-gradient-to-r from-[#fde047] via-[#fb923c] to-[#f472b6] border-white text-slate-950",
      bonusIcon: "🍍",
    },
  },

  pinDeck: {
    standFill: "#fef9c3",
    standStroke: "#fde047",
    stripeColor: "#f472b6",
    numberColor: "#042330",
    fallenFill: "#083344",
    fallenStroke: "#06b6d4",
    fallenNumberColor: "#fde047",
    deckBorder: "border-[#fde047]/80",
    deckGlow: "rgba(253,224,71,0.45)",
    strikeText: "🍍 Я ГОТОВ! СТРАЙК В БИКИНИ БОТТОМ!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "cartoon_boing",
    reverbMix: 0.22,
    rhythmStyle: "playful",
    tempoBpm: 132,
    scale: Array.of(392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99),
    strikeJingle: {
      notes: [392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.32],
      wave: "triangle",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 587.33, 493.88, 392.0, 493.88, 587.33, 659.25, 783.99, 659.25, 587.33, 493.88, 523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 493.88, 587.33, 659.25, 783.99, 987.77, 880.0, 783.99, 783.99],
      durs: [0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.45],
      wave: "triangle",
    },
    missJingle: {
      notes: [493.88, 440.0, 392.0, 293.66],
      durs: [0.11, 0.11, 0.11, 0.28],
      wave: "sine",
    },
    bgLoop: {
      notes: [392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 587.33, 493.88, 392.0, 493.88, 587.33, 659.25, 783.99, 659.25, 587.33, 493.88],
      bass: [196.0, 220.0, 246.94, 261.62, 293.67, 329.62, 293.67, 246.94, 196.0, 246.94, 293.67, 329.62, 392.0, 329.62, 293.67, 246.94],
      stepMs: 175,
      wave: "triangle",
    },
    sfx: {
      strike: "spongebob_strike",
      spare: "spongebob_spare",
      miss: "spongebob_miss",
      foul: "spongebob_foul",
    },
  },
};

export default spongebob_theme;
