/**
 * Тема: Симпсоны (simpsons) — SPRINGFIELD BOWLING
 * Все 10 персонажей Спрингфилда с узнаваемыми векторными портретами,
 * облака заставки, падающие пончики и индивидуальные реакции на броски.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

export const SIMPSONS_CAST: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  homer: {
    name: "Гомер",
    role: "Фанат пончиков",
    emoji: "🍩",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#0369a1" stroke="#facc15" stroke-width="4"/>
      <path d="M26 112 C30 86 44 82 60 82 C76 82 90 86 94 112 Z" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M44 82 L44 36 C44 18 76 18 76 36 L76 82 Z" fill="#facc15" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M52 21 Q60 11 66 21" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M56 20 Q64 11 70 21" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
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
  marge: {
    name: "Мардж",
    role: "Душа команды",
    emoji: "💙",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1e3a8a" stroke="#60a5fa" stroke-width="4"/>
      <rect x="44" y="10" width="32" height="44" rx="16" fill="#2563eb" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M30 112 C34 88 44 84 60 84 C76 84 86 88 90 112 Z" fill="#84cc16" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="46" y="46" width="28" height="38" rx="13" fill="#facc15" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="53" cy="56" r="6.5" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="67" cy="56" r="6.5" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="54" cy="56" r="2" fill="#0f172a"/>
      <circle cx="68" cy="56" r="2" fill="#0f172a"/>
      <path d="M51 72 Q60 76 69 72" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="48" cy="84" r="3.5" fill="#ef4444" stroke="#0f172a" stroke-width="1.5"/>
      <circle cx="56" cy="86" r="3.5" fill="#ef4444" stroke="#0f172a" stroke-width="1.5"/>
      <circle cx="64" cy="86" r="3.5" fill="#ef4444" stroke="#0f172a" stroke-width="1.5"/>
      <circle cx="72" cy="84" r="3.5" fill="#ef4444" stroke="#0f172a" stroke-width="1.5"/>
    </svg>`),
  },
  bart: {
    name: "Барт",
    role: "Мастер трюков",
    emoji: "🛹",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#7c2d12" stroke="#fb923c" stroke-width="4"/>
      <path d="M30 112 C34 86 44 82 60 82 C76 82 86 86 90 112 Z" fill="#f97316" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M44 82 L44 34 L48 22 L53 32 L58 20 L63 32 L68 20 L73 32 L76 24 L76 82 Z" fill="#facc15" stroke="#0f172a" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="52" cy="50" r="7" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="68" cy="50" r="7" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="53" cy="50" r="2" fill="#0f172a"/>
      <circle cx="69" cy="50" r="2" fill="#0f172a"/>
      <path d="M49 67 Q60 75 71 66" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  lisa: {
    name: "Лиза",
    role: "Стратег и джаз",
    emoji: "🎷",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#831843" stroke="#f472b6" stroke-width="4"/>
      <path d="M32 112 C36 86 46 82 60 82 C74 82 84 86 88 112 Z" fill="#ef4444" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M36 48 L34 32 L46 34 L50 18 L60 30 L70 18 L74 34 L86 32 L84 48 L76 80 L44 80 Z" fill="#facc15" stroke="#0f172a" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="52" cy="52" r="7" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="68" cy="52" r="7" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="53" cy="52" r="2" fill="#0f172a"/>
      <circle cx="69" cy="52" r="2" fill="#0f172a"/>
      <path d="M51 68 Q60 74 69 68" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="50" cy="82" r="3" fill="#ffffff" stroke="#0f172a" stroke-width="1.2"/>
      <circle cx="60" cy="84" r="3" fill="#ffffff" stroke="#0f172a" stroke-width="1.2"/>
      <circle cx="70" cy="82" r="3" fill="#ffffff" stroke="#0f172a" stroke-width="1.2"/>
    </svg>`),
  },
  maggie: {
    name: "Мэгги",
    role: "Талисман удачи",
    emoji: "👶",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#0c4a6e" stroke="#38bdf8" stroke-width="4"/>
      <path d="M34 112 C38 88 46 84 60 84 C74 84 82 88 86 112 Z" fill="#38bdf8" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M38 52 L36 36 L48 38 L52 24 L60 34 L68 24 L72 38 L84 36 L82 52 L74 82 L46 82 Z" fill="#facc15" stroke="#0f172a" stroke-width="2.5"/>
      <polygon points="50,24 60,30 50,35" fill="#38bdf8" stroke="#0f172a" stroke-width="1.8"/>
      <polygon points="70,24 60,30 70,35" fill="#38bdf8" stroke="#0f172a" stroke-width="1.8"/>
      <circle cx="52" cy="54" r="7" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="68" cy="54" r="7" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="52" cy="54" r="2" fill="#0f172a"/>
      <circle cx="68" cy="54" r="2" fill="#0f172a"/>
      <circle cx="60" cy="70" r="6" fill="#ef4444" stroke="#0f172a" stroke-width="2"/>
    </svg>`),
  },
  barney: {
    name: "Барни",
    role: "Легенда клуба",
    emoji: "🍺",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#3b0764" stroke="#c084fc" stroke-width="4"/>
      <path d="M24 112 C28 84 42 80 60 80 C78 80 92 84 96 112 Z" fill="#9333ea" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="44" y="38" width="32" height="42" rx="14" fill="#facc15" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M40 42 C42 22 78 22 80 42 L74 34 L46 34 Z" fill="#78350f" stroke="#0f172a" stroke-width="2"/>
      <circle cx="52" cy="50" r="6.5" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="68" cy="50" r="6.5" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="52" cy="50" r="2" fill="#0f172a"/>
      <circle cx="68" cy="50" r="2" fill="#0f172a"/>
      <ellipse cx="60" cy="67" rx="13" ry="9" fill="#d97706" stroke="#0f172a" stroke-width="2"/>
    </svg>`),
  },
  flanders: {
    name: "Фландерс",
    role: "Добрый соседушка",
    emoji: "🤓",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#064e3b" stroke="#34d399" stroke-width="4"/>
      <path d="M28 112 C32 86 44 82 60 82 C76 82 88 86 92 112 Z" fill="#16a34a" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M52 82 L60 94 L68 82 Z" fill="#f472b6"/>
      <rect x="45" y="36" width="30" height="44" rx="14" fill="#facc15" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M44 40 C46 24 74 24 76 40 Z" fill="#78350f" stroke="#0f172a" stroke-width="2"/>
      <circle cx="52" cy="49" r="7" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="68" cy="49" r="7" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="52" cy="49" r="2" fill="#0f172a"/>
      <circle cx="68" cy="49" r="2" fill="#0f172a"/>
      <path d="M47 66 C52 60 68 60 73 66 C68 70 52 70 47 66 Z" fill="#78350f" stroke="#0f172a" stroke-width="2"/>
    </svg>`),
  },
  krusty: {
    name: "Клоун Красти",
    role: "Шоумен Спрингфилда",
    emoji: "🤡",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#4c0519" stroke="#f43f5e" stroke-width="4"/>
      <circle cx="34" cy="42" r="14" fill="#14b8a6" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="86" cy="42" r="14" fill="#14b8a6" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M28 112 C32 86 44 82 60 82 C76 82 88 86 92 112 Z" fill="#9333ea" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="44" y="36" width="32" height="44" rx="15" fill="#fef9c3" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="52" cy="48" r="6.5" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="68" cy="48" r="6.5" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="60" cy="57" r="5.5" fill="#ef4444" stroke="#0f172a" stroke-width="2"/>
      <path d="M48 68 Q60 76 72 68" fill="none" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>
    </svg>`),
  },
  nelson: {
    name: "Нельсон",
    role: "Критик промахов",
    emoji: "👉",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#7c2d12" stroke="#fb923c" stroke-width="4"/>
      <path d="M30 112 C34 88 44 84 60 84 C76 84 86 88 90 112 Z" fill="#ec4899" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M44 84 L44 38 C44 22 76 22 76 38 L76 84 Z" fill="#facc15" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M40 38 L48 20 L56 34 L64 18 L72 34 L80 22 L84 38" fill="none" stroke="#78350f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="52" cy="52" r="6" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="68" cy="52" r="6" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="53" cy="52" r="2" fill="#0f172a"/>
      <circle cx="69" cy="52" r="2" fill="#0f172a"/>
      <path d="M48 70 Q60 78 72 70" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  burns: {
    name: "Мистер Бёрнс",
    role: "Босс АЭС",
    emoji: "⚛️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#052e16" stroke="#a3e635" stroke-width="4"/>
      <path d="M28 112 C32 86 44 82 60 82 C76 82 88 86 92 112 Z" fill="#166534" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M44 82 L44 34 C44 18 76 18 76 34 L76 82 Z" fill="#fde68a" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M48 34 Q60 28 72 34" fill="none" stroke="#d1d5db" stroke-width="2"/>
      <circle cx="52" cy="50" r="6" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="68" cy="50" r="6" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="53" cy="50" r="2" fill="#0f172a"/>
      <circle cx="69" cy="50" r="2" fill="#0f172a"/>
      <path d="M50 68 Q60 62 70 68" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>
      <path d="M56 44 L52 40 M64 44 L68 40" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`),
  },
};

const simpsons_theme: ThemePlugin = {
  id: "simpsons",
  name: "Симпсоны",
  category: "movies",
  genre: "Мультсериал",
  styleLabel: "ULTRA+",
  emoji: "🍩",
  previewBg: "linear-gradient(135deg, #0284c7 0%, #facc15 55%, #f472b6 100%)",

  board: {
    bg: "bg-gradient-to-b from-[#0284c7] via-[#0369a1] to-[#1e3a8a]",
    headerBg: "bg-[#ffd90f] border-b-4 border-[#0f172a] text-[#0f172a]",
    accent: "bg-gradient-to-r from-[#ffd90f] via-[#fbbf24] to-[#ff5ca8]",
    accentText: "text-[#ffd90f]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#0c2d5e]/92",
    cardBorder: "border-[3px] border-[#0f172a] ring-2 ring-[#ffd90f]/75",
    textPrimary: "text-white",
    textSecondary: "text-[#fef08a]",
    tableHeaderBg: "bg-[#071d3d]/95",
    tableRowHover: "hover:bg-[#ffd90f]/15",
    tableRowActive: "bg-gradient-to-r from-[#ffd90f]/30 via-[#ff5ca8]/25 to-[#38bdf8]/20",
    timerBg: "bg-[#ff5ca8]",
    timerBorder: "border-[3px] border-[#0f172a]",
    timerText: "text-white",
    tickerBg: "bg-[#0f172a]",
    tickerText: "text-[#ffd90f]",
    glowColor: "rgba(255,217,15,0.38)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--simpsons",
    customCss: [
      ".tv-theme-simpsons{background:radial-gradient(circle at 18% 14%,rgba(255,255,255,.28) 0%,transparent 32%),radial-gradient(circle at 78% 22%,rgba(255,255,255,.22) 0%,transparent 36%),linear-gradient(180deg,#0ea5e9 0%,#0369a1 52%,#1e3a8a 100%)}",
      ".tv-theme-simpsons td[data-active-frame=\"true\"]{background:rgba(255,217,15,.28);box-shadow:inset 0 0 0 3px #ff5ca8}",
      ".tv-theme-simpsons [data-pin-state=\"fallen\"]{animation:simpPinBounce .48s cubic-bezier(.34,1.56,.64,1) 1}",
      ".tv-theme-fx--simpsons{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-fx--simpsons{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-fx--simpsons{border:4px solid #ffd90f}",
      "[data-quality=\"3\"] .tv-theme-fx--simpsons,[data-quality=\"4\"] .tv-theme-fx--simpsons,[data-quality=\"5\"] .tv-theme-fx--simpsons,[data-quality=\"6\"] .tv-theme-fx--simpsons{border:4px solid #ffd90f;background-image:radial-gradient(38px 18px at 20% 18%,rgba(255,255,255,.45) 72%,transparent),radial-gradient(46px 20px at 68% 28%,rgba(255,255,255,.38) 72%,transparent),radial-gradient(34px 16px at 42% 76%,rgba(255,255,255,.32) 72%,transparent);background-size:256px 256px;opacity:.65}",
      "[data-quality=\"4\"] .tv-theme-fx--simpsons::before,[data-quality=\"5\"] .tv-theme-fx--simpsons::before,[data-quality=\"6\"] .tv-theme-fx--simpsons::before{content:\"\";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 11px at 16% 24%,transparent 40%,#ff5ca8 52%,#d97706 66%,transparent 76%),radial-gradient(circle 10px at 56% 64%,transparent 40%,#ffd90f 52%,#d97706 66%,transparent 76%),radial-gradient(circle 11px at 84% 36%,transparent 40%,#ff5ca8 52%,#d97706 66%,transparent 76%);background-size:256px 256px;opacity:.72;animation:simpDonutRain 6.2s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-fx--simpsons::after,[data-quality=\"6\"] .tv-theme-fx--simpsons::after{content:\"\";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 6px at 28% 82%,#a3e635 55%,transparent 74%),radial-gradient(circle 8px at 74% 74%,#84cc16 55%,transparent 74%),radial-gradient(circle 5px at 46% 32%,#bef264 55%,transparent 74%);background-size:256px 256px;opacity:.62;animation:simpNuclearRise 5.2s linear infinite}",
      "[data-quality=\"4\"].tv-theme-simpsons::after,[data-quality=\"5\"].tv-theme-simpsons::after,[data-quality=\"6\"].tv-theme-simpsons::after{content:\"🍩 SPRINGFIELD BOWLING · УУУУ, ПОНЧИКИ!\";position:absolute;top:70px;right:22px;z-index:45;pointer-events:none;padding:6px 18px;border-radius:999px;background:#ffd90f;border:3px solid #0f172a;color:#0f172a;font-size:13px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;box-shadow:4px 4px 0 #0f172a;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:simpSignWobble 7s ease-in-out infinite}",
      "@keyframes simpDonutRain{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes simpNuclearRise{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(0,-64px,0)}}",
      "@keyframes simpSignWobble{0%,100%{transform:translate3d(0,0,0) rotate(-1.5deg)}50%{transform:translate3d(0,-4px,0) rotate(1.5deg)}}",
      "@keyframes simpPinBounce{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(0,-12px,0) rotate(-22deg) scale(.9);opacity:.85}100%{transform:translate3d(0,0,0) rotate(-14deg) scale(.75);opacity:.38}}",
    ].join("\n"),
  },

  idle: {
    bgClass: "bg-[#071e3d]",
    textClass: "text-[#facc15] font-sans font-black tracking-wide",
    ballClass: "bg-[#f472b6]/30 border-2 border-[#facc15]",
    emoji: "🍩",
    phase2: "УУУУ, ПОНЧИКИ И СТРАЙКИ!",
    cta: "БОРД СПРИНГФИЛДА ЖДЁТ — БРОСАЙ!",
  },

  standby: {
    color: "#facc15",
    rgb: "250,204,21",
    second: "#f472b6",
    gradient: "from-[#facc15] via-[#fbbf24] to-[#f472b6]",
  },

  welcome: {
    title: "ДОБРО ПОЖАЛОВАТЬ В БОУЛИНГ-КЛУБ БАРНИ!",
    subtitle: "Гомер, Мардж, Барт и Лиза уже заказали коробку розовых пончиков за страйки!",
    badge: "🍩 SPRINGFIELD · 742 EVERGREEN TERRACE",
    borderColor: "#facc15",
    glowColor: "rgba(250,204,21,0.78)",
    emojis: ["🍩", "🍺", "🛹", "🎷"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#071e3d] via-[#0c356a] to-[#0a2647]",
    trophy: "🏆",
    title: "ВУ-ХУ! СЛАДКАЯ ПОБЕДА В СПРИНГФИЛДЕ!",
    subtitle: "Команда «Приятели по боулингу» гордится этим счётом!",
    winnerBadge: "🍩 ЧЕМПИОН СПРИНГФИЛДА",
    titleClass: "text-[#facc15] font-black uppercase tracking-wide",
  },

  banners: {
    border: "#facc15",
    glow: "rgba(250,204,21,0.78)",
    anim: "pulse",
    badge: "🍩 SPRINGFIELD",
    bannerStyle: {
      bg: "rgba(6, 24, 48, 0.94)",
      border: "#facc15",
      text: "#fde047",
      font: "font-sans font-black",
    },
    emojis: {
      STRIKE: ["🍩", "💥", "🏆", "⭐"],
      DOUBLE: ["🍩", "🍩", "✨", "🎉"],
      TRIPLE: ["🔥", "🍩", "🍺", "🏆"],
      TURKEY: ["🦃", "🍩", "🔥", "💥"],
      QUAD: ["💥", "🍩", "🛹", "🏆"],
      FIVE_PLUS: ["👑", "🍩", "⚡", "🎉"],
      PERFECT: ["🏆", "🍩", "👑", "✨"],
      SPARE: ["🍩", "👏", "✨"],
      SPLIT: ["🔀", "🍩", "😮"],
      FOUL: ["🚨", "🍩", "⚠️"],
      GUTTER: ["🕳️", "💨", "🍩"],
      MISS: ["😬", "💨", "🍩"],
      PLAYER_JOINED: ["🍩", "🛹", "🎷", "✨"],
      PLAYER_LEFT: ["👋", "🍩", "☁️"],
      PLAYER_ELIMINATED: ["🕳️", "🍩", "💨"],
      PLAYER_LIFE_LOST: ["💔", "🍩", "⚠️"],
      _any: ["🍩", "⭐", "✨"],
    },
    phrases: {
      good: [
        "ГОМЕР: УУУУ, ПОНЧИК-СТРАЙК ОТ {NAME}! ВУ-ХУ!",
        "БАРТ: АЙ КАРАМБА! {NAME} СНЁС ВСЕ КЕГЛИ НА СКЕЙТЕ!",
        "ЛИЗА: ИДЕАЛЬНАЯ ГЕОМЕТРИЯ БРОСКА, {NAME}!",
        "МАРДЖ: ХМММ… ВОТ ЭТО ЧЕМПИОНСКИЙ УДАР, {NAME}!",
        "КЛОУН КРАСТИ: ХЕЙ-ХЕЙ! НАСТОЯЩЕЕ ШОУ ОТ {NAME}!",
        "МИСТЕР БЁРНС: ПРЕВОСХОДНО, {NAME}… ПРОСТО ПРЕВОСХОДНО!",
      ],
      bad: [
        "НЕЛЬСОН: ХА-ХА! {NAME} ЗАПУСТИЛ ШАР ПРЯМО В ЖЁЛОБ!",
        "ГОМЕР: Д’ОУ! ПОХОЖЕ, {NAME} ДУМАЛ О РОЗОВЫХ ПОНЧИКАХ!",
        "ФЛАНДЕРС: НИЧЕГО СТРАШНОГО, СОСЕДУШКА {NAME}, В СЛЕДУЮЩИЙ РАЗ ПОЛУЧИТСЯ!",
        "БАРНИ: ЭЙ, {NAME}, ПРОСТО ПРЕДСТАВЬ, ЧТО КЕГЛИ — ЭТО КЕГЛИ!",
      ],
      welcome: [
        "ФЛАНДЕРС: ПРИВЕТ-ПРИВЕТИК, СОСЕДУШКА {NAME}! ДОБРО ПОЖАЛОВАТЬ В СПРИНГФИЛД!",
        "ГОМЕР: ВУ-ХУ! {NAME} ПРИСОЕДИНЯЕТСЯ К «ПРИЯТЕЛЯМ ПО БОУЛИНГУ»!",
        "БАРТ: АЙ КАРАМБА, {NAME} В ДЕЛЕ! ПОГНАЛИ КАТАТЬ!",
      ],
      farewell: [
        "МАРДЖ: ДО ВСТРЕЧИ В СПРИНГФИЛДЕ, {NAME}! ЗАХОДИ НА ПОНЧИКИ!",
        "ФЛАНДЕРС: ПОКА-ПОКА, СОСЕДУШКА {NAME}! УДАЧИ!",
        "ГОМЕР: ПОКА, {NAME}! Я ДОЕМ ТВОЙ ПОНЧИК!",
      ],
      eliminated: [
        "НЕЛЬСОН: ХА-ХА! {NAME} ВЫБЫВАЕТ ИЗ ТУРНИРА СПРИНГФИЛДА!",
        "МИСТЕР БЁРНС: ВЫПУСТИТЬ ГОНЧИХ! {NAME} ЗАВЕРШАЕТ ИГРУ!",
      ],
    },
  },

  mascots: [
    {
      name: SIMPSONS_CAST.homer.name,
      role: SIMPSONS_CAST.homer.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🍩",
      anim: "bounce",
      quotes: [
        "Уууу, розовый пончик с посыпкой за страйк!",
        "Ву-ху! Выбей все 10 кеглей!",
        "Ммм… свежий страйк на дорожке!",
      ],
    },
    {
      name: SIMPSONS_CAST.marge.name,
      role: SIMPSONS_CAST.marge.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "💙",
      anim: "sway",
      quotes: [
        "Хммм… я верю в твой страйк!",
        "Главное — получать удовольствие от игры!",
        "Отличная подача, так держать!",
      ],
    },
    {
      name: SIMPSONS_CAST.bart.name,
      role: SIMPSONS_CAST.bart.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🛹",
      anim: "patrol",
      quotes: [
        "Ай карамба! Круче этого броска только мой скейт!",
        "Не парься, просто запускай шар прямо в центр!",
        "Сделай их всех на этой дорожке!",
      ],
    },
    {
      name: SIMPSONS_CAST.lisa.name,
      role: SIMPSONS_CAST.lisa.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🎷",
      anim: "dance",
      quotes: [
        "Сыграем победный джаз после твоего страйка!",
        "Точный угол атаки — залог успеха!",
        "Ты играешь как настоящий виртуоз!",
      ],
    },
    {
      name: SIMPSONS_CAST.maggie.name,
      role: SIMPSONS_CAST.maggie.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "👶",
      anim: "bounce",
      quotes: [
        "Чмок-чмок! Приношу удачу на страйк!",
        "Самый милый болельщик на дорожке!",
      ],
    },
    {
      name: SIMPSONS_CAST.barney.name,
      role: SIMPSONS_CAST.barney.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🍺",
      anim: "wobble",
      quotes: [
        "Добро пожаловать в Боулинг-клуб Барни!",
        "Ещё один страйк в копилку легенд!",
      ],
    },
    {
      name: SIMPSONS_CAST.flanders.name,
      role: SIMPSONS_CAST.flanders.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🤓",
      anim: "salute",
      quotes: [
        "Привет-приветик, соседушка! Отличный бросок!",
        "Славный-преславный страйк на подходе!",
      ],
    },
    {
      name: SIMPSONS_CAST.krusty.name,
      role: SIMPSONS_CAST.krusty.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🤡",
      anim: "jump-spin",
      quotes: [
        "Хей-хей! Это шоу Красти на дорожке!",
        "Больше страйков, больше веселья!",
      ],
    },
    {
      name: SIMPSONS_CAST.nelson.name,
      role: SIMPSONS_CAST.nelson.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "👉",
      anim: "patrol",
      quotes: [
        "Ха-ха! Попробуй сбить их все!",
        "Неплохо, но сможешь ли повторить?",
      ],
    },
    {
      name: SIMPSONS_CAST.burns.name,
      role: SIMPSONS_CAST.burns.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "⚛️",
      anim: "pulse",
      quotes: [
        "Превосходно… Смиттерс, запиши этот страйк!",
        "Энергия Спрингфилдской АЭС на твоей стороне!",
      ],
    },
  ],

  ballIndicator: {
    style: "simpsons-donuts",
    custom: {
      frameBg: "bg-[#051630]/95 shadow-[inset_0_0_18px_rgba(255,217,15,0.2)]",
      frameBorder: "border-[3px] border-[#ffd90f]",
      label: "ПОНЧИКИ ГОМЕРА",
      labelColor: "text-[#ffd90f]",
      shape: "rounded-full",
      aimCls: "bg-[#ffd90f] text-slate-950 border-[3px] border-slate-950 ring-2 ring-white shadow-[0_0_18px_rgba(255,217,15,0.9)] animate-pulse",
      aimIcon: "🍩",
      ball1Icon: "🍩",
      ball2Icon: "🧁",
      ball1Label: "ШАР 1",
      ball2Label: "ШАР 2",
      closedCls: "bg-[#ff5ca8] text-white border-[3px] border-slate-950 ring-2 ring-pink-200 shadow-[0_0_15px_rgba(255,92,168,0.85)]",
      closedIcon: "✨",
      missCls: "bg-[#0284c7] text-white border-[3px] border-slate-950 ring-1 ring-sky-200",
      missIcon: "☁️",
      readyCls: "bg-[#0a264d] text-[#fde047]/70 border-2 border-[#ffd90f]/45",
      bonusCls: "bg-[#a3e635] text-slate-950 border-[3px] border-slate-950 ring-2 ring-[#ffd90f] shadow-[0_0_18px_rgba(163,230,53,0.9)]",
      bonusIcon: "☢️",
    },
  },

  pinDeck: {
    standFill: "#fef9c3",
    standStroke: "#ffd90f",
    stripeColor: "#ff5ca8",
    numberColor: "#040d1a",
    fallenFill: "#082040",
    fallenStroke: "#0284c7",
    fallenNumberColor: "#facc15",
    deckBorder: "border-[#ffd90f]/80",
    deckGlow: "rgba(255,217,15,0.5)",
    strikeText: "🍩 ВУ-ХУ! ПОНЧИК-СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "cartoon_boing",
    reverbMix: 0.22,
    rhythmStyle: "playful",
    tempoBpm: 126,
    scale: Array.of(261.63, 329.63, 369.99, 440.0, 392.0, 329.63, 261.63, 523.25),
    strikeJingle: {
      notes: [261.63, 329.63, 369.99, 440.0, 392.0, 329.63, 261.63, 523.25],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.32],
      wave: "triangle",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [261.63, 329.63, 369.99, 440.0, 392.0, 329.63, 261.63, 220.0, 185.0, 185.0, 185.0, 196.0, 0, 185.0, 185.0, 185.0, 196.0, 233.08, 261.63, 329.63, 369.99, 440.0, 392.0, 329.63, 261.63, 220.0, 261.63, 329.63, 392.0, 440.0, 523.25, 523.25],
      durs: [0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.45],
      wave: "triangle",
    },
    missJingle: {
      notes: [392.0, 369.99, 329.63, 261.63, 196.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.28],
      wave: "sine",
    },
    bgLoop: {
      notes: [261.63, 329.63, 369.99, 440.0, 392.0, 329.63, 261.63, 220.0, 185.0, 185.0, 185.0, 196.0, 0, 185.0, 185.0, 185.0],
      bass: [130.81, 164.81, 185.0, 220.0, 196.0, 164.81, 130.81, 110.0, 92.5, 92.5, 92.5, 98.0, 0, 92.5, 92.5, 92.5],
      stepMs: 180,
      wave: "triangle",
    },
    sfx: {
      strike: "simpsons_strike",
      spare: "simpsons_spare",
      miss: "simpsons_miss",
      foul: "simpsons_foul",
    },
  },
};

export default simpsons_theme;
