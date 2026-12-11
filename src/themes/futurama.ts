/**
 * Тема: Футурама 3000 (futurama) — PLANET EXPRESS BOWLING
 * Все 10 персонажей с узнаваемыми векторными портретами, корабль Planet Express,
 * панорама Нью-Нью-Йорка, пневмопочта и индивидуальные реакции на броски.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

// Узнаваемые векторные портреты всех 10 персонажей Футурамы (0 KB сети, мгновенный рендер)
export const FUTURAMA_CAST: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  fry: {
    name: "Фрай",
    role: "Главный болельщик",
    emoji: "🥤",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#0c2d48" stroke="#22d3ee" stroke-width="4"/>
      <path d="M26 112 C28 86 42 80 60 80 C78 80 92 86 94 112 Z" fill="#dc2626"/>
      <path d="M48 80 L60 112 L72 80 Z" fill="#ffffff"/>
      <rect x="48" y="42" width="26" height="38" rx="12" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M36 46 L42 18 L55 30 L64 14 L72 30 L86 24 L80 46 Z" fill="#f97316" stroke="#0f172a" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="53" cy="52" r="7" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="67" cy="52" r="7" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="54" cy="52" r="2" fill="#0f172a"/>
      <circle cx="68" cy="52" r="2" fill="#0f172a"/>
      <path d="M50 68 Q60 74 70 67" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
      <rect x="16" y="64" width="16" height="24" rx="4" fill="#a3e635" stroke="#0f172a" stroke-width="2"/>
      <text x="24" y="79" font-size="7" font-weight="900" text-anchor="middle" fill="#dc2626" font-family="sans-serif">SLURM</text>
    </svg>`),
  },
  leela: {
    name: "Лила",
    role: "Капитан корабля",
    emoji: "🚀",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1e1b4b" stroke="#a855f7" stroke-width="4"/>
      <path d="M30 112 C34 86 44 82 60 82 C76 82 86 86 90 112 Z" fill="#ffffff"/>
      <path d="M72 24 C96 20 104 48 92 72 C84 58 80 42 72 36 Z" fill="#9333ea" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="46" y="40" width="28" height="42" rx="13" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M40 44 C42 22 68 18 78 36 C66 32 52 34 40 44 Z" fill="#9333ea" stroke="#0f172a" stroke-width="2.5"/>
      <ellipse cx="60" cy="52" rx="11" ry="9" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="61" cy="52" r="3" fill="#0f172a"/>
      <path d="M51 70 Q60 75 69 70" fill="none" stroke="#ec4899" stroke-width="3" stroke-linecap="round"/>
    </svg>`),
  },
  bender: {
    name: "Бендер",
    role: "Главный шоумен",
    emoji: "🤖",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#082f49" stroke="#22d3ee" stroke-width="4"/>
      <line x1="60" y1="10" x2="60" y2="24" stroke="#94a3b8" stroke-width="4"/>
      <circle cx="60" cy="9" r="4" fill="#cbd5e1" stroke="#0f172a" stroke-width="2"/>
      <path d="M40 86 L40 42 C40 28 80 28 80 42 L80 86 Z" fill="#94a3b8" stroke="#0f172a" stroke-width="3"/>
      <path d="M26 112 L34 86 L86 86 L94 112 Z" fill="#64748b" stroke="#0f172a" stroke-width="3"/>
      <rect x="37" y="42" width="46" height="16" rx="8" fill="#1e293b" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="51" cy="50" r="6.5" fill="#fef08a"/>
      <circle cx="69" cy="50" r="6.5" fill="#fef08a"/>
      <rect x="50" y="49" width="3" height="3" fill="#0f172a"/>
      <rect x="68" y="49" width="3" height="3" fill="#0f172a"/>
      <rect x="46" y="65" width="28" height="11" rx="4" fill="#fef9c3" stroke="#0f172a" stroke-width="2"/>
      <line x1="53" y1="65" x2="53" y2="76" stroke="#0f172a" stroke-width="1.5"/>
      <line x1="60" y1="65" x2="60" y2="76" stroke="#0f172a" stroke-width="1.5"/>
      <line x1="67" y1="65" x2="67" y2="76" stroke="#0f172a" stroke-width="1.5"/>
      <line x1="46" y1="70.5" x2="74" y2="70.5" stroke="#0f172a" stroke-width="1.5"/>
    </svg>`),
  },
  farnsworth: {
    name: "Профессор",
    role: "Изобретатель",
    emoji: "🧪",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#052e16" stroke="#a3e635" stroke-width="4"/>
      <path d="M26 112 L36 82 L84 82 L94 112 Z" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M44 82 L44 34 C44 18 76 18 76 34 L76 82 Z" fill="#fde68a" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="51" cy="50" r="10" fill="#bae6fd" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="71" cy="50" r="10" fill="#bae6fd" stroke="#0f172a" stroke-width="2.5"/>
      <line x1="47" y1="47" x2="53" y2="53" stroke="#ffffff" stroke-width="2"/>
      <line x1="67" y1="47" x2="73" y2="53" stroke="#ffffff" stroke-width="2"/>
      <path d="M50 71 Q60 66 70 72" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  zoidberg: {
    name: "Зойдберг",
    role: "Корабельный врач",
    emoji: "🦞",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#450a0a" stroke="#f87171" stroke-width="4"/>
      <path d="M26 112 C30 84 44 80 60 80 C76 80 90 84 94 112 Z" fill="#d1fae5" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M42 72 L42 36 C42 20 78 20 78 36 L78 72 Z" fill="#ef4444" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="51" cy="44" r="7" fill="#e0f2fe" stroke="#0f172a" stroke-width="2"/>
      <circle cx="69" cy="44" r="7" fill="#e0f2fe" stroke="#0f172a" stroke-width="2"/>
      <circle cx="51" cy="44" r="2" fill="#0f172a"/>
      <circle cx="69" cy="44" r="2" fill="#0f172a"/>
      <path d="M45 58 C43 72 48 76 50 62 C52 76 58 76 60 62 C62 76 68 76 70 62 C72 76 77 72 75 58" fill="#ef4444" stroke="#0f172a" stroke-width="2"/>
    </svg>`),
  },
  amy: {
    name: "Эми",
    role: "Энергия и драйв",
    emoji: "💖",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#500724" stroke="#f472b6" stroke-width="4"/>
      <path d="M30 112 C34 86 44 82 60 82 C76 82 86 86 90 112 Z" fill="#f472b6" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M34 48 L40 24 L60 20 L80 24 L86 48 L76 42 L44 42 Z" fill="#0f172a"/>
      <rect x="45" y="40" width="30" height="40" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="53" cy="52" r="4" fill="#0f172a"/>
      <circle cx="67" cy="52" r="4" fill="#0f172a"/>
      <path d="M51 66 Q60 74 69 66 Z" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
    </svg>`),
  },
  hermes: {
    name: "Гермес",
    role: "Контролёр счёта",
    emoji: "📋",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#064e3b" stroke="#34d399" stroke-width="4"/>
      <path d="M28 112 C32 86 44 82 60 82 C76 82 88 86 92 112 Z" fill="#15803d" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="44" y="40" width="32" height="40" rx="14" fill="#b45309" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M38 44 C36 26 48 20 60 22 C72 20 84 26 82 44" fill="none" stroke="#451a03" stroke-width="8" stroke-linecap="round"/>
      <rect x="46" y="48" width="12" height="8" rx="2" fill="#e0f2fe" stroke="#0f172a" stroke-width="2"/>
      <rect x="62" y="48" width="12" height="8" rx="2" fill="#e0f2fe" stroke="#0f172a" stroke-width="2"/>
      <line x1="58" y1="52" x2="62" y2="52" stroke="#0f172a" stroke-width="2"/>
      <path d="M52 68 L68 68" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  nibbler: {
    name: "Нибблер",
    role: "Любимец детей",
    emoji: "⭐",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1e1b4b" stroke="#facc15" stroke-width="4"/>
      <path d="M26 112 L38 78 L82 78 L94 112 Z" fill="#dc2626"/>
      <line x1="60" y1="14" x2="60" y2="28" stroke="#0f172a" stroke-width="4"/>
      <circle cx="60" cy="14" r="6" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="60" cy="14" r="2" fill="#0f172a"/>
      <ellipse cx="60" cy="54" rx="26" ry="24" fill="#0f172a"/>
      <circle cx="48" cy="48" r="7" fill="#ffffff"/>
      <circle cx="72" cy="48" r="7" fill="#ffffff"/>
      <circle cx="49" cy="48" r="2" fill="#0f172a"/>
      <circle cx="71" cy="48" r="2" fill="#0f172a"/>
      <ellipse cx="60" cy="64" rx="18" ry="8" fill="#fde68a"/>
      <polygon points="48,66 51,73 54,66" fill="#ffffff"/>
      <polygon points="66,66 69,73 72,66" fill="#ffffff"/>
    </svg>`),
  },
  zapp: {
    name: "Запп Бранниган",
    role: "Звёздный капитан",
    emoji: "🎖️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#4c0519" stroke="#fbbf24" stroke-width="4"/>
      <path d="M24 112 C28 84 42 80 60 80 C78 80 92 84 96 112 Z" fill="#9f1239" stroke="#fbbf24" stroke-width="3"/>
      <rect x="44" y="38" width="32" height="42" rx="14" fill="#fdba74" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M42 40 C42 22 78 22 78 40 C68 34 52 34 42 40 Z" fill="#fde047" stroke="#0f172a" stroke-width="2"/>
      <circle cx="52" cy="50" r="5" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="68" cy="50" r="5" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="53" cy="50" r="2" fill="#0f172a"/>
      <circle cx="69" cy="50" r="2" fill="#0f172a"/>
      <rect x="49" y="63" width="22" height="8" rx="3" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
    </svg>`),
  },
  kif: {
    name: "Киф",
    role: "Помощник капитана",
    emoji: "🛸",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#052e16" stroke="#86efac" stroke-width="4"/>
      <path d="M32 112 C36 86 46 82 60 82 C74 82 84 86 88 112 Z" fill="#9f1239" stroke="#fbbf24" stroke-width="2"/>
      <path d="M46 80 L44 36 C44 18 76 18 76 36 L74 80 Z" fill="#bbf7d0" stroke="#0f172a" stroke-width="2.5"/>
      <ellipse cx="52" cy="48" rx="6" ry="8" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <ellipse cx="68" cy="48" rx="6" ry="8" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="52" cy="48" r="2" fill="#0f172a"/>
      <circle cx="68" cy="48" r="2" fill="#0f172a"/>
      <path d="M53 68 Q60 64 67 68" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`),
  },
};

const futurama_theme: ThemePlugin = {
  id: "futurama",
  name: "Футурама 3000",
  category: "movies",
  genre: "Фантастика 3000",
  styleLabel: "ULTRA+",
  emoji: "🚀",
  previewBg: "linear-gradient(135deg, #050a18 0%, #0e3a47 45%, #ef4444 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#021c24] via-[#063940] to-[#082430]",
    headerBg: "bg-[#04242b]/95 border-b-2 border-[#a3e635]/60",
    accent: "bg-gradient-to-r from-[#00f0ff] via-[#a3e635] to-[#ef4444]",
    accentText: "text-[#a3e635]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#042830]/90",
    cardBorder: "border-2 border-[#00f0ff]/45",
    textPrimary: "text-white",
    textSecondary: "text-[#99f6e4]",
    tableHeaderBg: "bg-[#02181f]/95",
    tableRowHover: "hover:bg-[#a3e635]/10",
    tableRowActive: "bg-gradient-to-r from-[#00f0ff]/22 via-[#a3e635]/18 to-[#ef4444]/15",
    timerBg: "bg-[#02181f]/95",
    timerBorder: "border-2 border-[#a3e635]/75",
    timerText: "text-[#00f0ff]",
    tickerBg: "bg-[#02181f]",
    tickerText: "text-[#a3e635]",
    glowColor: "rgba(163,230,53,0.3)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--futurama",
    customCss: [
      ".tv-theme-futurama{background:radial-gradient(circle at 84% 16%,rgba(163,230,53,.18),transparent 42%),radial-gradient(circle at 12% 84%,rgba(0,240,255,.18),transparent 45%),repeating-linear-gradient(90deg,transparent 0px,transparent 118px,rgba(0,240,255,.07) 118px,rgba(0,240,255,.07) 126px),#021c24}",
      ".tv-theme-futurama td[data-active-frame=\"true\"]{background:rgba(163,230,53,.22);box-shadow:inset 0 0 0 2px #00f0ff}",
      ".tv-theme-futurama [data-pin-state=\"fallen\"]{animation:futTubeZap .42s ease-out 1}",
      ".tv-theme-fx--futurama{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-fx--futurama{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-fx--futurama{border:3px solid rgba(0,240,255,.65)}",
      "[data-quality=\"3\"] .tv-theme-fx--futurama{border:3px solid rgba(0,240,255,.8);background-image:radial-gradient(circle 4px at 20% 25%,#a3e635 60%,transparent 75%),radial-gradient(circle 3px at 62% 55%,#00f0ff 60%,transparent 75%),radial-gradient(circle 4px at 84% 72%,#ef4444 60%,transparent 75%);background-size:256px 256px;opacity:.52}",
      "[data-quality=\"4\"] .tv-theme-fx--futurama::before,[data-quality=\"5\"] .tv-theme-fx--futurama::before,[data-quality=\"6\"] .tv-theme-fx--futurama::before{content:\"\";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(28px 2px at 18% 22%,#00f0ff 80%,transparent),radial-gradient(34px 2px at 58% 64%,#a3e635 80%,transparent),radial-gradient(24px 2px at 82% 38%,#ef4444 80%,transparent);background-size:256px 256px;opacity:.65;animation:futWarpStreaks 2.8s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-fx--futurama::after,[data-quality=\"6\"] .tv-theme-fx--futurama::after{content:\"\";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(8px 18px at 15% 30%,#a3e635 65%,transparent 78%),radial-gradient(8px 18px at 50% 70%,#00f0ff 65%,transparent 78%),radial-gradient(8px 18px at 85% 45%,#ef4444 65%,transparent 78%);background-size:256px 256px;opacity:.55;animation:futCapsuleLift 4.8s linear infinite}",
      "[data-quality=\"4\"].tv-theme-futurama::after,[data-quality=\"5\"].tv-theme-futurama::after,[data-quality=\"6\"].tv-theme-futurama::after{content:\"🚀 PLANET EXPRESS · ДОСТАВКА 3000\";position:absolute;top:68px;right:22px;z-index:45;pointer-events:none;padding:6px 18px;border-radius:999px;background:linear-gradient(90deg,#064e3b,#0e7490);border:2px solid #a3e635;color:#ecfccb;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;box-shadow:0 0 24px rgba(163,230,53,.6);transform:translate3d(135%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:futExpressPass 15s ease-in-out infinite}",
      "@keyframes futWarpStreaks{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(-64px,0,0)}}",
      "@keyframes futCapsuleLift{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(0,-64px,0)}}",
      "@keyframes futExpressPass{0%,60%{transform:translate3d(135%,0,0);opacity:0}67%,87%{transform:translate3d(0,0,0);opacity:1}94%,100%{transform:translate3d(-145%,0,0);opacity:0}}",
      "@keyframes futTubeZap{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-10px,0) scale(.86);opacity:.8}100%{transform:translate3d(0,0,0) rotate(14deg) scale(.75);opacity:.38}}",
    ].join("\n"),
  },

  idle: {
    bgClass: "bg-[#050a18]",
    textClass: "text-[#22d3ee] font-sans font-black tracking-wider",
    ballClass: "bg-[#0e3a47] border-2 border-[#22d3ee]",
    emoji: "🚀",
    phase2: "ХОРОШИЕ НОВОСТИ, НАРОД!",
    cta: "ПНЕВМОПОЧТА ГОТОВА — БРОСАЙ ШАР!",
  },

  standby: {
    color: "#22d3ee",
    rgb: "34,211,238",
    second: "#ef4444",
    gradient: "from-[#22d3ee] via-[#38bdf8] to-[#ef4444]",
  },

  welcome: {
    title: "ХОРОШИЕ НОВОСТИ, НАРОД! PLANET EXPRESS BOWLING!",
    subtitle: "Фрай, Лила, Бендер и весь экипаж 3000 года готовы к космическому запуску!",
    badge: "🚀 PLANET EXPRESS · НЬЮ-НЬЮ-ЙОРК",
    borderColor: "#22d3ee",
    glowColor: "rgba(34,211,238,0.78)",
    emojis: ["🚀", "🤖", "🥤", "🧪"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#050a18] via-[#0a2333] to-[#081526]",
    trophy: "🏆",
    title: "ДОСТАВКА ВЫПОЛНЕНА НА 100%!",
    subtitle: "Профессор Фарнсворт, Лила и Бендер поздравляют чемпионов 3000 года!",
    winnerBadge: "🚀 ЭКИПАЖ PLANET EXPRESS · 3000",
    titleClass: "text-[#22d3ee] font-black uppercase tracking-wider",
  },

  banners: {
    border: "#22d3ee",
    glow: "rgba(34,211,238,0.78)",
    anim: "spark",
    badge: "🚀 PLANET EXPRESS",
    bannerStyle: {
      bg: "rgba(5, 15, 32, 0.94)",
      border: "#22d3ee",
      text: "#a5f3fc",
      font: "font-sans font-black",
    },
    emojis: {
      STRIKE: ["🚀", "💥", "🤖", "⚡"],
      DOUBLE: ["🚀", "🚀", "🧪", "✨"],
      TRIPLE: ["🔥", "🚀", "🤖", "🏆"],
      TURKEY: ["🛸", "🔥", "🚀", "💥"],
      QUAD: ["💥", "🚀", "👽", "🏆"],
      FIVE_PLUS: ["👑", "🚀", "🛸", "⚡"],
      PERFECT: ["🏆", "🚀", "👑", "✨"],
      SPARE: ["🧪", "🤖", "✨"],
      SPLIT: ["🔀", "🛸", "⚡"],
      FOUL: ["🚨", "📋", "⚠️"],
      GUTTER: ["🕳️", "🦞", "🛸"],
      MISS: ["🦞", "💨", "🧪"],
      PLAYER_JOINED: ["🚀", "🥤", "🤖", "✨"],
      PLAYER_LEFT: ["👋", "🛸", "🚀"],
      PLAYER_ELIMINATED: ["🕳️", "🤖", "🚀"],
      PLAYER_LIFE_LOST: ["💔", "🚨", "🧪"],
      _any: ["🚀", "🤖", "🧪"],
    },
    phrases: {
      good: [
        "ФРАЙ: УРА, {NAME}! ЭТО БЫЛО ЛУЧШЕ, ЧЕМ БЕСПЛАТНАЯ ПИЦЦА!",
        "ЛИЛА: ВОТ ЭТО НАСТОЯЩИЙ КАПИТАНСКИЙ БРОСОК, {NAME}!",
        "БЕНДЕР: ВОТ ЭТО Я НАЗЫВАЮ БЛЕСТЯЩИМ РЕЗУЛЬТАТОМ, {NAME}!",
        "ПРОФЕССОР: ХОРОШИЕ НОВОСТИ! {NAME} ОБНАРУЖИЛ ГИПЕР-СТРАЙК!",
        "ЭМИ: ВАУ, {NAME}, ЭТО БЫЛО ПРОСТО КОСМИЧЕСКИ!",
        "НИББЛЕР: ПИУ-ПИУ! КОСМИЧЕСКИЙ СТРАЙК ОТ {NAME}!",
      ],
      bad: [
        "ЗОЙДБЕРГ: ВУУУ! {NAME}, ЭТО БЫЛО… НЕОЖИДАННО!",
        "КИФ: О НЕТ, {NAME}, СНОВА ПРОМАХ… СТОИТ ПОПРОБОВАТЬ ЕЩЁ РАЗ!",
        "ГЕРМЕС: {NAME}, ЭТОТ БРОСОК НЕ ПРОШЁЛ БЮРОКРАТИЧЕСКУЮ ПРОВЕРКУ!",
        "ЗАПП БРАННИГАН: Я НИКОГДА НЕ ПРОИГРЫВАЮ, {NAME}! ПОЧТИ НИКОГДА!",
      ],
      welcome: [
        "ФРАЙ: ДОБРО ПОЖАЛОВАТЬ В 3000 ГОД, {NAME}! КАЖЕТСЯ, Я ПОНЯЛ ПРАВИЛА… ПОЧТИ!",
        "ЛИЛА: ДОБРО ПОЖАЛОВАТЬ НА БОРТ PLANET EXPRESS, {NAME}!",
        "ГЕРМЕС: НОВЫЙ ЧЛЕН ЭКИПАЖА {NAME} ОФИЦИАЛЬНО ЗАРЕГИСТРИРОВАН!",
      ],
      farewell: [
        "ЭМИ: ДО ВСТРЕЧИ, {NAME}! КТО ГОТОВ К СЛЕДУЮЩЕМУ РАУНДУ?",
        "БЕНДЕР: ПОКА, {NAME}! ПОБЕДИТЕЛЮ ПОЛАГАЕТСЯ ЗОЛОТО. МНЕ ТОЖЕ!",
        "ЛИЛА: ОТЛИЧНЫЙ ПОЛЁТ, {NAME}! ЖДЁМ В НОВОМ РЕЙСЕ!",
      ],
      eliminated: [
        "ГЕРМЕС: {NAME} ОТПРАВЛЯЕТСЯ В ПНЕВМОТРУБУ ВЫБЫВШИХ!",
        "ЗАПП БРАННИГАН: ТАКТИЧЕСКОЕ ОТСТУПЛЕНИЕ ДЛЯ {NAME}!",
      ],
    },
  },

  mascots: [
    { name: "Бендер-3000", role: "Робот Галактики", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230c2d48%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2322d3ee%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2250%22%20rx%3D%2214%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Cline%20x1%3D%2264%22%20y1%3D%2234%22%20x2%3D%2264%22%20y2%3D%2218%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%223.5%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2216%22%20r%3D%225%22%20fill%3D%22%23dc2626%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M46%2067%20Q64%2082%2082%2067%20Z%22%20fill%3D%22%237f1d1d%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpolygon%20points%3D%2250%2C67%2054%2C74%2058%2C67%2062%2C74%2066%2C67%2070%2C74%2074%2C67%2078%2C74%2080%2C67%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🤖", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2322d3ee%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%230c2d48%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2250%22%20rx%3D%2214%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Cline%20x1%3D%2264%22%20y1%3D%2234%22%20x2%3D%2264%22%20y2%3D%2218%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%223.5%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2216%22%20r%3D%225%22%20fill%3D%22%23dc2626%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%23dc2626%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230c2d48%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2250%22%20rx%3D%2214%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Cline%20x1%3D%2264%22%20y1%3D%2234%22%20x2%3D%2264%22%20y2%3D%2218%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%223.5%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2216%22%20r%3D%225%22%20fill%3D%22%23dc2626%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23dc2626%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23dc2626%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%230c2d48%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2250%22%20rx%3D%2214%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Cline%20x1%3D%2264%22%20y1%3D%2234%22%20x2%3D%2264%22%20y2%3D%2218%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%223.5%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2216%22%20r%3D%225%22%20fill%3D%22%23dc2626%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%23dc2626%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],

  ballIndicator: {
    style: "futurama-tubes",
    custom: {
      frameBg: "bg-[#030b17]/95 shadow-[inset_0_0_18px_rgba(0,240,255,0.18)]",
      frameBorder: "border-2 border-[#00f0ff]/75",
      label: "КАПСУЛЫ ЭКСПРЕССА",
      labelColor: "text-[#00f0ff]",
      shape: "rounded-xl",
      aimCls: "bg-[#00f0ff] text-slate-950 border-2 border-white shadow-[0_0_18px_rgba(0,240,255,0.85)] animate-pulse",
      aimIcon: "🚀",
      ball1Icon: "🚀",
      ball2Icon: "🛸",
      ball1Label: "ШАР 1",
      ball2Label: "ШАР 2",
      closedCls: "bg-[#a3e635] text-slate-950 border-2 border-white shadow-[0_0_14px_rgba(163,230,53,0.75)]",
      closedIcon: "💥",
      missCls: "bg-[#ff2a55]/90 text-white border-2 border-rose-200",
      missIcon: "🛸",
      readyCls: "bg-[#06182c] text-[#67e8f9]/65 border border-[#00f0ff]/35",
      bonusCls: "bg-gradient-to-r from-[#00f0ff] via-[#a855f7] to-[#ef4444] text-white border-2 border-white shadow-[0_0_18px_rgba(168,85,247,0.8)]",
      bonusIcon: "⚡",
    },
  },

  pinDeck: {
    standFill: "#e0f2fe",
    standStroke: "#00f0ff",
    stripeColor: "#ef4444",
    numberColor: "#040d1a",
    fallenFill: "#081829",
    fallenStroke: "#0e7490",
    fallenNumberColor: "#22d3ee",
    deckBorder: "border-[#00f0ff]/75",
    deckGlow: "rgba(0,240,255,0.5)",
    strikeText: "🚀 ДОСТАВКА СТРАЙКА ВЫПОЛНЕНА!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "sine",
    subWave: "triangle",
    fx: "space_laser",
    reverbMix: 0.22,
    rhythmStyle: "cosmic",
    tempoBpm: 124,
    scale: Array.of(329.63, 329.63, 440.0, 440.0, 493.88, 493.88, 659.25, 880.0),
    strikeJingle: {
      notes: [329.63, 329.63, 440.0, 440.0, 493.88, 493.88, 659.25, 880.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.32],
      wave: "sine",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [329.63, 329.63, 440.0, 440.0, 493.88, 493.88, 440.0, 392.0, 329.63, 329.63, 440.0, 440.0, 493.88, 493.88, 659.25, 587.33, 493.88, 440.0, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99, 659.25, 493.88, 440.0, 329.63, 440.0, 493.88, 659.25, 880.0],
      durs: [0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.185, 0.45],
      wave: "sine",
    },
    missJingle: {
      notes: [440.0, 392.0, 329.63, 220.0],
      durs: [0.11, 0.11, 0.11, 0.28],
      wave: "triangle",
    },
    bgLoop: {
      notes: [329.63, 329.63, 440.0, 440.0, 493.88, 493.88, 440.0, 392.0, 329.63, 329.63, 440.0, 440.0, 493.88, 493.88, 659.25, 587.33],
      bass: [164.81, 164.81, 220.0, 220.0, 246.94, 246.94, 220.0, 196.0, 164.81, 164.81, 220.0, 220.0, 246.94, 246.94, 329.62, 293.67],
      stepMs: 185,
      wave: "sine",
    },
    sfx: {
      strike: "futurama_strike",
      spare: "futurama_spare",
      miss: "futurama_miss",
      foul: "futurama_foul",
    },
  },
};

export default futurama_theme;
