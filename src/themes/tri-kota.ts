/**
 * Тема: Три Кота (tri-kota) — МИУ-МИУ БОУЛИНГ
 * Все 11 компонентов самодостаточны внутри этого файла:
 * 8 персонажей с узнаваемыми векторными портретами, клубки ниток, кошачьи лапки,
 * универсальный индикатор шаров style: "custom", пиндек и весёлый звук.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

export const TRI_KOTA_CAST: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  karamelka: {
    name: "Карамелька",
    role: "Знает, что делать!",
    emoji: "🎀",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#ffe4e6" stroke="#f43f5e" stroke-width="4"/>
      <polygon points="34,112 46,78 74,78 86,112" fill="#f43f5e" stroke="#451a03" stroke-width="2.5"/>
      <polygon points="36,44 38,20 54,36" fill="#fb923c" stroke="#451a03" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="84,44 82,20 66,36" fill="#fb923c" stroke="#451a03" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="60" cy="58" rx="28" ry="23" fill="#fdba74" stroke="#451a03" stroke-width="2.5"/>
      <polygon points="50,34 60,39 50,44" fill="#ef4444" stroke="#451a03" stroke-width="1.8"/>
      <polygon points="70,34 60,39 70,44" fill="#ef4444" stroke="#451a03" stroke-width="1.8"/>
      <circle cx="60" cy="39" r="3" fill="#ef4444" stroke="#451a03" stroke-width="1.5"/>
      <circle cx="50" cy="56" r="5.5" fill="#ffffff" stroke="#451a03" stroke-width="2"/>
      <circle cx="70" cy="56" r="5.5" fill="#ffffff" stroke="#451a03" stroke-width="2"/>
      <circle cx="51" cy="56" r="2" fill="#451a03"/>
      <circle cx="69" cy="56" r="2" fill="#451a03"/>
      <polygon points="57,62 63,62 60,66" fill="#f43f5e"/>
      <path d="M53 68 Q60 74 67 68" fill="none" stroke="#451a03" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="25" y1="62" x2="40" y2="64" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="25" y1="69" x2="40" y2="68" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="80" y1="64" x2="95" y2="62" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="80" y1="68" x2="95" y2="69" stroke="#451a03" stroke-width="2" stroke-linecap="round"/></svg>`),
  },
  korzhik: {
    name: "Коржик",
    role: "Быстрее ветра!",
    emoji: "⚓",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#e0f2fe" stroke="#0284c7" stroke-width="4"/>
      <rect x="36" y="80" width="48" height="32" rx="10" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>
      <line x1="36" y1="90" x2="84" y2="90" stroke="#0284c7" stroke-width="4"/>
      <line x1="36" y1="100" x2="84" y2="100" stroke="#0284c7" stroke-width="4"/>
      <polygon points="36,46 38,22 54,38" fill="#fb923c" stroke="#451a03" stroke-width="2.5"/>
      <polygon points="84,46 82,22 66,38" fill="#fb923c" stroke="#451a03" stroke-width="2.5"/>
      <ellipse cx="60" cy="60" rx="28" ry="23" fill="#fdba74" stroke="#451a03" stroke-width="2.5"/>
      <ellipse cx="60" cy="34" rx="16" ry="7" fill="#ffffff" stroke="#0284c7" stroke-width="2.5"/>
      <circle cx="50" cy="58" r="5.5" fill="#ffffff" stroke="#451a03" stroke-width="2"/>
      <circle cx="70" cy="58" r="5.5" fill="#ffffff" stroke="#451a03" stroke-width="2"/>
      <circle cx="51" cy="58" r="2" fill="#451a03"/>
      <circle cx="69" cy="58" r="2" fill="#451a03"/>
      <polygon points="57,64 63,64 60,68" fill="#f97316"/>
      <path d="M52 70 Q60 76 68 70" fill="none" stroke="#451a03" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="25" y1="62" x2="40" y2="64" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="25" y1="69" x2="40" y2="68" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="80" y1="64" x2="95" y2="62" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="80" y1="68" x2="95" y2="69" stroke="#451a03" stroke-width="2" stroke-linecap="round"/></svg>`),
  },
  kompot: {
    name: "Компот",
    role: "Знаток сладостей",
    emoji: "🍬",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#dcfce7" stroke="#16a34a" stroke-width="4"/>
      <ellipse cx="60" cy="98" rx="30" ry="18" fill="#22c55e" stroke="#14532d" stroke-width="2.5"/>
      <polygon points="35,46 38,24 53,38" fill="#fb923c" stroke="#451a03" stroke-width="2.5"/>
      <polygon points="85,46 82,24 67,38" fill="#fb923c" stroke="#451a03" stroke-width="2.5"/>
      <ellipse cx="60" cy="60" rx="30" ry="24" fill="#fdba74" stroke="#451a03" stroke-width="2.5"/>
      <path d="M44 38 C46 24 74 24 76 38 Z" fill="#16a34a" stroke="#14532d" stroke-width="2"/>
      <circle cx="60" cy="24" r="4" fill="#fde047" stroke="#14532d" stroke-width="1.5"/>
      <circle cx="50" cy="58" r="5.5" fill="#ffffff" stroke="#451a03" stroke-width="2"/>
      <circle cx="70" cy="58" r="5.5" fill="#ffffff" stroke="#451a03" stroke-width="2"/>
      <circle cx="51" cy="58" r="2" fill="#451a03"/>
      <circle cx="69" cy="58" r="2" fill="#451a03"/>
      <polygon points="57,64 63,64 60,68" fill="#ec4899"/>
      <path d="M53 71 Q60 76 67 71" fill="none" stroke="#451a03" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="25" y1="62" x2="40" y2="64" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="25" y1="69" x2="40" y2="68" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="80" y1="64" x2="95" y2="62" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="80" y1="68" x2="95" y2="69" stroke="#451a03" stroke-width="2" stroke-linecap="round"/></svg>`),
  },
  papa: {
    name: "Папа Кот",
    role: "Мастер-кондитер",
    emoji: "🎂",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#fef3c7" stroke="#d97706" stroke-width="4"/>
      <path d="M28 112 C32 86 44 82 60 82 C76 82 88 86 92 112 Z" fill="#38bdf8" stroke="#0f172a" stroke-width="2.5"/>
      <polygon points="35,50 38,28 50,42" fill="#fb923c" stroke="#451a03" stroke-width="2.5"/><polygon points="85,50 82,28 70,42" fill="#fb923c" stroke="#451a03" stroke-width="2.5"/><ellipse cx="60" cy="62" rx="28" ry="22" fill="#fb923c" stroke="#451a03" stroke-width="2.5"/>
      <path d="M42 40 C38 24 50 18 60 22 C70 18 82 24 78 40 Z" fill="#ffffff" stroke="#451a03" stroke-width="2"/>
      <circle cx="50" cy="58" r="5" fill="#ffffff" stroke="#451a03" stroke-width="2"/>
      <circle cx="70" cy="58" r="5" fill="#ffffff" stroke="#451a03" stroke-width="2"/>
      <circle cx="51" cy="58" r="2" fill="#451a03"/>
      <circle cx="69" cy="58" r="2" fill="#451a03"/>
      <path d="M50 70 Q60 76 70 70" fill="none" stroke="#451a03" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="25" y1="62" x2="40" y2="64" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="25" y1="69" x2="40" y2="68" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="80" y1="64" x2="95" y2="62" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="80" y1="68" x2="95" y2="69" stroke="#451a03" stroke-width="2" stroke-linecap="round"/></svg>`),
  },
  mama: {
    name: "Мама Кисуля",
    role: "Вдохновение семьи",
    emoji: "👗",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#fce7f3" stroke="#ec4899" stroke-width="4"/>
      <polygon points="30,112 44,80 76,80 90,112" fill="#facc15" stroke="#451a03" stroke-width="2.5"/>
      <polygon points="36,46 38,22 54,38" fill="#fdba74" stroke="#451a03" stroke-width="2.5"/>
      <polygon points="84,46 82,22 66,38" fill="#fdba74" stroke="#451a03" stroke-width="2.5"/>
      <ellipse cx="60" cy="58" rx="27" ry="22" fill="#fed7aa" stroke="#451a03" stroke-width="2.5"/>
      <circle cx="50" cy="56" r="5.5" fill="#ffffff" stroke="#451a03" stroke-width="2"/>
      <circle cx="70" cy="56" r="5.5" fill="#ffffff" stroke="#451a03" stroke-width="2"/>
      <circle cx="51" cy="56" r="2" fill="#451a03"/>
      <circle cx="69" cy="56" r="2" fill="#451a03"/>
      <path d="M52 69 Q60 75 68 69" fill="none" stroke="#ec4899" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="25" y1="62" x2="40" y2="64" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="25" y1="69" x2="40" y2="68" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="80" y1="64" x2="95" y2="62" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="80" y1="68" x2="95" y2="69" stroke="#451a03" stroke-width="2" stroke-linecap="round"/></svg>`),
  },
  lapochka: {
    name: "Лапочка",
    role: "Подружка Карамельки",
    emoji: "🌸",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#fae8ff" stroke="#d946ef" stroke-width="4"/>
      <polygon points="34,112 46,80 74,80 86,112" fill="#f472b6" stroke="#451a03" stroke-width="2.5"/>
      <polygon points="38,46 40,22 54,38" fill="#ffffff" stroke="#451a03" stroke-width="2.5"/>
      <polygon points="82,46 80,22 66,38" fill="#ffffff" stroke="#451a03" stroke-width="2.5"/>
      <ellipse cx="60" cy="58" rx="27" ry="22" fill="#ffffff" stroke="#451a03" stroke-width="2.5"/>
      <circle cx="60" cy="36" r="6" fill="#f472b6" stroke="#451a03" stroke-width="1.8"/>
      <circle cx="50" cy="56" r="5.5" fill="#ffffff" stroke="#451a03" stroke-width="2"/>
      <circle cx="70" cy="56" r="5.5" fill="#ffffff" stroke="#451a03" stroke-width="2"/>
      <circle cx="51" cy="56" r="2" fill="#451a03"/>
      <circle cx="69" cy="56" r="2" fill="#451a03"/>
      <path d="M53 69 Q60 74 67 69" fill="none" stroke="#451a03" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="25" y1="62" x2="40" y2="64" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="25" y1="69" x2="40" y2="68" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="80" y1="64" x2="95" y2="62" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="80" y1="68" x2="95" y2="69" stroke="#451a03" stroke-width="2" stroke-linecap="round"/></svg>`),
  },
  gonya: {
    name: "Гоня",
    role: "Космонавт и мечтатель",
    emoji: "🚀",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#dbeafe" stroke="#2563eb" stroke-width="4"/>
      <rect x="34" y="80" width="52" height="32" rx="10" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2.5"/>
      <polygon points="36,46 38,22 54,38" fill="#94a3b8" stroke="#1e293b" stroke-width="2.5"/>
      <polygon points="84,46 82,22 66,38" fill="#94a3b8" stroke="#1e293b" stroke-width="2.5"/>
      <ellipse cx="60" cy="58" rx="27" ry="22" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.5"/>
      <circle cx="50" cy="56" r="5.5" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>
      <circle cx="70" cy="56" r="5.5" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>
      <circle cx="51" cy="56" r="2" fill="#1e293b"/>
      <circle cx="69" cy="56" r="2" fill="#1e293b"/>
      <path d="M52 69 Q60 74 68 69" fill="none" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="25" y1="62" x2="40" y2="64" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="25" y1="69" x2="40" y2="68" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="80" y1="64" x2="95" y2="62" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="80" y1="68" x2="95" y2="69" stroke="#451a03" stroke-width="2" stroke-linecap="round"/></svg>`),
  },
  sazhik: {
    name: "Сажик",
    role: "Весёлый пушистик",
    emoji: "🐈‍⬛",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#fef9c3" stroke="#eab308" stroke-width="4"/>
      <rect x="34" y="80" width="52" height="32" rx="10" fill="#facc15" stroke="#451a03" stroke-width="2.5"/>
      <polygon points="36,46 38,22 54,38" fill="#1e293b" stroke="#0f172a" stroke-width="2.5"/>
      <polygon points="84,46 82,22 66,38" fill="#1e293b" stroke="#0f172a" stroke-width="2.5"/>
      <ellipse cx="60" cy="58" rx="27" ry="22" fill="#1e293b" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="50" cy="56" r="5.5" fill="#ffffff"/>
      <circle cx="70" cy="56" r="5.5" fill="#ffffff"/>
      <circle cx="51" cy="56" r="2" fill="#0f172a"/>
      <circle cx="69" cy="56" r="2" fill="#0f172a"/>
      <path d="M53 69 Q60 74 67 69" fill="none" stroke="#facc15" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="25" y1="62" x2="40" y2="64" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="25" y1="69" x2="40" y2="68" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="80" y1="64" x2="95" y2="62" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><line x1="80" y1="68" x2="95" y2="69" stroke="#451a03" stroke-width="2" stroke-linecap="round"/></svg>`),
  },
};

const tri_kota_theme: ThemePlugin = {
  id: "tri-kota",
  name: "Три Кота",
  category: "kids",
  genre: "Мультфильм",
  styleLabel: "ULTRA+",
  emoji: "🐱",
  previewBg: "linear-gradient(135deg, #fff7ed 0%, #fdba74 45%, #f43f5e 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#fff7ed] via-[#ffedd5] to-[#fed7aa]",
    headerBg: "bg-[#f43f5e] border-b-4 border-[#9a3412] text-white",
    accent: "bg-gradient-to-r from-[#f43f5e] via-[#fb923c] to-[#facc15]",
    accentText: "text-[#e11d48]",
    accentGlow: "shadow-none",
    cardBg: "bg-white/95",
    cardBorder: "border-[3px] border-[#fb923c]",
    textPrimary: "text-[#431407]",
    textSecondary: "text-[#9a3412]",
    tableHeaderBg: "bg-[#ffedd5]",
    tableRowHover: "hover:bg-[#fed7aa]/45",
    tableRowActive: "bg-gradient-to-r from-[#fecdd3]/75 via-[#fef08a]/65 to-[#bae6fd]/55",
    timerBg: "bg-[#0284c7]",
    timerBorder: "border-[3px] border-white",
    timerText: "text-white",
    tickerBg: "bg-[#9a3412]",
    tickerText: "text-[#fef3c7]",
    glowColor: "rgba(244,63,94,0.28)",
    fontFamily: "font-sans font-black",
    fxClass: "tv-theme-fx--tri-kota",
    customCss: [
      ".tv-theme-tri-kota{background:radial-gradient(circle at 18% 18%,rgba(244,63,94,.16),transparent 36%),radial-gradient(circle at 82% 80%,rgba(250,204,21,.24),transparent 40%),#fff7ed}",
      ".tv-theme-tri-kota td[data-active-frame=\"true\"]{background:rgba(244,63,94,.18);box-shadow:inset 0 0 0 3px #f43f5e}",
      ".tv-theme-tri-kota [data-pin-state=\"fallen\"]{animation:tkPinHop .46s cubic-bezier(.34,1.56,.64,1) 1}",
      ".tv-theme-fx--tri-kota{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-fx--tri-kota{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-fx--tri-kota{border:4px solid #f43f5e}",
      "[data-quality=\"3\"] .tv-theme-fx--tri-kota,[data-quality=\"4\"] .tv-theme-fx--tri-kota,[data-quality=\"5\"] .tv-theme-fx--tri-kota,[data-quality=\"6\"] .tv-theme-fx--tri-kota{border:4px solid #f43f5e;background-image:radial-gradient(circle 9px at 16% 24%,#f43f5e 52%,transparent 68%),radial-gradient(circle 8px at 54% 66%,#0284c7 52%,transparent 68%),radial-gradient(circle 9px at 84% 30%,#22c55e 52%,transparent 68%),radial-gradient(circle 7px at 36% 78%,#f59e0b 52%,transparent 68%);background-size:256px 256px;opacity:.48}",
      "[data-quality=\"4\"] .tv-theme-fx--tri-kota::before,[data-quality=\"5\"] .tv-theme-fx--tri-kota::before,[data-quality=\"6\"] .tv-theme-fx--tri-kota::before{content:\"\";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 10px at 20% 25%,transparent 35%,#f43f5e 48%,#fda4af 62%,transparent 74%),radial-gradient(circle 10px at 64% 62%,transparent 35%,#0284c7 48%,#7dd3fc 62%,transparent 74%),radial-gradient(circle 9px at 82% 35%,transparent 35%,#22c55e 48%,#86efac 62%,transparent 74%);background-size:256px 256px;opacity:.56;animation:tkYarnDrop 5.8s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-fx--tri-kota::after,[data-quality=\"6\"] .tv-theme-fx--tri-kota::after{content:\"\";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 6px at 25% 32%,#facc15 60%,transparent 76%),radial-gradient(circle 7px at 72% 70%,#ec4899 60%,transparent 76%);background-size:256px 256px;opacity:.52;animation:tkConfettiDrift 6.4s linear infinite}",
      "[data-quality=\"4\"].tv-theme-tri-kota::after,[data-quality=\"5\"].tv-theme-tri-kota::after,[data-quality=\"6\"].tv-theme-tri-kota::after{content:\"🐱 МИУ-МИУ-МИУ! · ТРИ КОТА БОУЛИНГ!\";position:absolute;top:70px;right:22px;z-index:45;pointer-events:none;padding:6px 18px;border-radius:999px;background:linear-gradient(90deg,#f43f5e,#fb923c);border:3px solid #ffffff;color:#ffffff;font-size:13px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;box-shadow:0 6px 18px rgba(244,63,94,.45);transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;animation:tkSignBounce 6.5s ease-in-out infinite}",
      "@keyframes tkYarnDrop{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes tkConfettiDrift{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes tkSignBounce{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(0,-5px,0) scale(1.04)}}",
      "@keyframes tkPinHop{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(0,-12px,0) rotate(18deg) scale(.9);opacity:.85}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.38}}",
    ].join("\n"),
  },

  idle: {
    bgClass: "bg-[#fff7ed]",
    textClass: "text-[#e11d48] font-sans font-black tracking-wide",
    ballClass: "bg-[#fecdd3] border-2 border-[#f43f5e]",
    emoji: "🐱",
    phase2: "МИУ-МИУ-МИУ! ПОГНАЛИ КАТАТЬ!",
    cta: "КАРАМЕЛЬКА, КОРЖИК И КОМПОТ ЖДУТ ТЕБЯ!",
  },

  standby: {
    color: "#f43f5e",
    rgb: "244,63,94",
    second: "#fb923c",
    gradient: "from-[#f43f5e] via-[#fb923c] to-[#facc15]",
  },

  welcome: {
    title: "МИУ-МИУ-МИУ! НАЧИНАЕМ ВЕСЁЛУЮ ИГРУ!",
    subtitle: "Карамелька, Коржик и Компот уже приготовили клубки-шары для супер-страйков!",
    badge: "🐱 ТРИ КОТА · МИУ-МИУ АРЕНА",
    borderColor: "#f43f5e",
    glowColor: "rgba(244,63,94,0.65)",
    emojis: ["🐱", "🎀", "⚓", "🍬"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#fff7ed] via-[#ffedd5] to-[#fecdd3]",
    trophy: "🎂",
    title: "УРА! МИУ-МИУ ПОБЕДА!",
    subtitle: "Папа Кот и Мама Кисуля приготовили вкусный торт для всех чемпионов!",
    winnerBadge: "🐱 ЧЕМПИОНЫ МИУ-МИУ",
    titleClass: "text-[#e11d48] font-black uppercase tracking-wide",
  },

  banners: {
    border: "#f43f5e",
    glow: "rgba(244,63,94,0.65)",
    anim: "bounce",
    badge: "🐱 МИУ-МИУ-МИУ!",
    bannerStyle: {
      bg: "rgba(67, 20, 7, 0.92)",
      border: "#fb923c",
      text: "#fef08a",
      font: "font-sans font-black",
    },
    emojis: {
      STRIKE: ["🐱", "🎀", "🎉", "⭐"],
      DOUBLE: ["🐱", "🐱", "🧶", "✨"],
      TRIPLE: ["🔥", "🐱", "🎂", "🏆"],
      TURKEY: ["🐱", "🎀", "⚓", "🍬"],
      QUAD: ["💥", "🐱", "🎂", "👑"],
      FIVE_PLUS: ["👑", "🐱", "🌈", "🎉"],
      PERFECT: ["🏆", "🐱", "🎂", "👑"],
      SPARE: ["🧶", "🐾", "✨"],
      SPLIT: ["🔀", "🐱", "😮"],
      FOUL: ["🐾", "🎀", "🙈"],
      GUTTER: ["🧶", "💨", "🐱"],
      MISS: ["🐾", "☁️", "🍬"],
      PLAYER_JOINED: ["🐱", "🎀", "⚓", "🍬"],
      PLAYER_LEFT: ["👋", "🐾", "🐱"],
      PLAYER_ELIMINATED: ["🐾", "💤", "🐱"],
      PLAYER_LIFE_LOST: ["💔", "🐾", "🍬"],
      _any: ["🐱", "🎀", "🐾"],
    },
    phrases: {
      good: [
        "КАРАМЕЛЬКА: Я ЗНАЛА, ЧТО НАДО ДЕЛАТЬ! МИУ-МИУ-СТРАЙК ОТ {NAME}!",
        "КОРЖИК: УРА! БЫСТРЕЕ ВЕТРА! ВОТ ЭТО БРОСОК, {NAME}!",
        "КОМПОТ: ОГО, {NAME}! ЗА ТАКОЙ СТРАЙК ТОЧНО ПОЛАГАЕТСЯ КОНФЕТКА!",
        "ПАПА КОТ: БРАВО, {NAME}! СЕЙЧАС ИСПЕЧЁМ ПОБЕДНЫЙ ТОРТ!",
        "МАМА КИСУЛЯ: КАК КРАСИВО ПОЛУЧИЛОСЬ, {NAME}! МИУ-МИУ!",
      ],
      bad: [
        "КОМПОТ: ОЙ-ОЙ, {NAME}, ШАР УКАТИЛСЯ КАК КЛУБОЧЕК! НИЧЕГО СТРАШНОГО!",
        "КАРАМЕЛЬКА: Я ЗНАЮ, ЧТО НАДО ДЕЛАТЬ, {NAME}! В СЛЕДУЮЩИЙ РАЗ ПРИЦЕЛЬСЯ В ЦЕНТР!",
        "КОРЖИК: НЕ ПЕРЕЖИВАЙ, {NAME}, ДАЖЕ У КОТЯТ БЫВАЮТ ПРОМАХИ!",
        "САЖИК: МЯУ! ПОЧТИ ПОПАЛ, {NAME} — ПОПРОБУЙ ЕЩЁ РАЗ!",
      ],
      welcome: [
        "КАРАМЕЛЬКА, КОРЖИК И КОМПОТ: ПРИВЕТ, {NAME}! МИУ-МИУ-МИУ!",
        "ЛАПОЧКА: УРА, {NAME} ПРИСОЕДИНЯЕТСЯ К НАШЕЙ ВЕСЁЛОЙ ИГРЕ!",
        "ГОНЯ: ДОБРО ПОЖАЛОВАТЬ В КОСМИЧЕСКУЮ КОМАНДУ КОТЯТ, {NAME}!",
      ],
      farewell: [
        "МАМА КИСУЛЯ: ДО ВСТРЕЧИ, {NAME}! ЗАХОДИ ЕЩЁ ПОИГРАТЬ!",
        "ПАПА КОТ: СПАСИБО ЗА ЧУДЕСНУЮ ИГРУ, {NAME}! МИУ-МИУ!",
        "КОРЖИК: ПОКА-ПОКА, {NAME}! ЖДЁМ НА НОВЫЙ ЗАБЕГ!",
      ],
      eliminated: [
        "КОМПОТ: {NAME} ОТПРАВЛЯЕТСЯ ПИТЬ ЧАЙ С ПЕЧЕНЬКАМИ!",
        "КАРАМЕЛЬКА: ОТЛИЧНАЯ ПОПЫТКА, {NAME}! МИУ-МИУ!",
      ],
    },
  },

  mascots: [
    {
      name: TRI_KOTA_CAST.karamelka.name,
      role: TRI_KOTA_CAST.karamelka.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🎀",
      anim: "bounce",
      quotes: [
        "Я знаю, что надо делать! Надо выбить страйк!",
        "Миу-миу-миу! Целься прямо в серединку!",
        "У тебя обязательно получится супер-бросок!",
      ],
    },
    {
      name: TRI_KOTA_CAST.korzhik.name,
      role: TRI_KOTA_CAST.korzhik.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "⚓",
      anim: "patrol",
      quotes: [
        "Вперёд! Быстрее ветра к страйку!",
        "Эй, давай устроим самый весёлый матч!",
        "Кати шар смелее — все 10 кеглей упадут!",
      ],
    },
    {
      name: TRI_KOTA_CAST.kompot.name,
      role: TRI_KOTA_CAST.kompot.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🍬",
      anim: "wobble",
      quotes: [
        "Ой, а конфетка за страйк будет?",
        "Главное — не спешить и хорошо прицелиться!",
        "Миу-миу! Я болею за тебя!",
      ],
    },
    {
      name: TRI_KOTA_CAST.papa.name,
      role: TRI_KOTA_CAST.papa.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🎂",
      anim: "sway",
      quotes: [
        "Сейчас испечём настоящий победный торт!",
        "Отличная подача, будущие чемпионы!",
      ],
    },
    {
      name: TRI_KOTA_CAST.mama.name,
      role: TRI_KOTA_CAST.mama.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "👗",
      anim: "dance",
      quotes: [
        "Как красиво катится шар, миу-миу!",
        "Вы играете просто замечательно!",
      ],
    },
    {
      name: TRI_KOTA_CAST.lapochka.name,
      role: TRI_KOTA_CAST.lapochka.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🌸",
      anim: "jump-spin",
      quotes: [
        "Ой, как весело! Давай выбьем все кегли!",
        "Миу-миу-миу! Это будет супер-бросок!",
      ],
    },
    {
      name: TRI_KOTA_CAST.gonya.name,
      role: TRI_KOTA_CAST.gonya.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🚀",
      anim: "float",
      quotes: [
        "Запускаем шар на космическую орбиту!",
        "Поехали! Прямо в центр пирамиды!",
      ],
    },
    {
      name: TRI_KOTA_CAST.sazhik.name,
      role: TRI_KOTA_CAST.sazhik.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🐈‍⬛",
      anim: "bounce",
      quotes: [
        "Мяу! Чёрный котёнок приносит удачу!",
        "Покажи всем самый ловкий бросок!",
      ],
    },
  ],

  ballIndicator: {
    style: "custom",
    custom: {
      frameBg: "bg-[#431407]/95 shadow-[0_0_18px_rgba(244,63,94,0.3)]",
      frameBorder: "border-[3px] border-[#fb923c]",
      label: "🐱 МИУ-БРОСКИ",
      labelColor: "text-[#fde047]",
      shape: "rounded-full",
      aimCls: "bg-[#facc15] border-[#431407] text-[#431407] shadow-[0_0_15px_rgba(250,204,21,0.85)]",
      aimIcon: "🐱",
      ball1Icon: "🐱",
      ball2Icon: "🧶",
      closedCls: "bg-[#f43f5e] border-white text-white",
      closedIcon: "🎀",
      missCls: "bg-[#0284c7] border-sky-200 text-white",
      missIcon: "🐾",
      readyCls: "bg-[#7c2d12] border-[#fb923c]/50 text-[#fed7aa]/70",
      bonusCls: "bg-gradient-to-r from-[#f43f5e] via-[#fb923c] to-[#facc15] border-white text-slate-950",
      bonusIcon: "🎂",
    },
  },

  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#f43f5e",
    stripeColor: "#fb923c",
    numberColor: "#431407",
    fallenFill: "#ffedd5",
    fallenStroke: "#fdba74",
    fallenNumberColor: "#9a3412",
    deckBorder: "border-[#f43f5e]/75",
    deckGlow: "rgba(244,63,94,0.4)",
    strikeText: "🐱 МИУ-МИУ-МИУ! СТРАЙК!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "triangle",
    subWave: "sine",
    fx: "cartoon_boing",
    reverbMix: 0.22,
    rhythmStyle: "playful",
    tempoBpm: 130,
    scale: Array.of(523.25, 659.25, 783.99, 659.25, 523.25, 783.99, 1046.5),
    strikeJingle: {
      notes: [523.25, 659.25, 783.99, 659.25, 523.25, 783.99, 1046.5],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.32],
      wave: "triangle",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [523.25, 659.25, 783.99, 659.25, 523.25, 659.25, 783.99, 0, 587.33, 698.46, 880.0, 698.46, 587.33, 698.46, 880.0, 0, 523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 587.33, 523.25, 783.99, 659.25, 1046.5, 783.99, 1046.5, 1046.5, 1046.5],
      durs: [0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.45],
      wave: "triangle",
    },
    missJingle: {
      notes: [523.25, 493.88, 440.0, 392.0],
      durs: [0.11, 0.11, 0.11, 0.28],
      wave: "sine",
    },
    bgLoop: {
      notes: [523.25, 659.25, 783.99, 659.25, 523.25, 659.25, 783.99, 0, 587.33, 698.46, 880.0, 698.46, 587.33, 698.46, 880.0, 0],
      bass: [261.62, 329.62, 392.0, 329.62, 261.62, 329.62, 392.0, 0, 293.67, 349.23, 440.0, 349.23, 293.67, 349.23, 440.0, 0],
      stepMs: 175,
      wave: "triangle",
    },
    sfx: {
      strike: "tri-kota_strike",
      spare: "tri-kota_spare",
      miss: "tri-kota_miss",
      foul: "tri-kota_foul",
    },
  },
};

export default tri_kota_theme;
