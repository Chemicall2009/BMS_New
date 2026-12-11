/**
 * ═══ ТЕМА BoWSys v5.33+ · «Танки WoT» (Танковый Экшн ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

export const WOT_CAST: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  commander: {
    name: "Командир Ас",
    role: "Командир танка · Тактик боя",
    emoji: "🪖",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1a2216" stroke="#f97316" stroke-width="4.5"/>
      <path d="M24 114 L34 80 H86 L96 114 Z" fill="#3f6212" stroke="#bef264" stroke-width="2"/>
      <polygon points="44,86 46,91 51,91 47,94 48,99 44,96 40,99 41,94 37,91 42,91" fill="#fde047"/>
      <rect x="44" y="38" width="32" height="40" rx="14" fill="#fed7aa" stroke="#141a11" stroke-width="2"/>
      <path d="M36 56 C36 22 84 22 84 56 V66 H77 V50 H43 V66 H36 Z" fill="#1f281a" stroke="#65a30d" stroke-width="2"/>
      <rect x="46" y="28" width="6" height="14" rx="2" fill="#365314"/>
      <rect x="57" y="26" width="6" height="16" rx="2" fill="#365314"/>
      <rect x="68" y="28" width="6" height="14" rx="2" fill="#365314"/>
      <polygon points="60,34 62,39 67,39 63,42 64,47 60,44 56,47 57,42 53,39 58,39" fill="#ef4444"/>
      <circle cx="53" cy="55" r="3" fill="#141a11"/>
      <circle cx="67" cy="55" r="3" fill="#141a11"/>
      <path d="M52 67 Q60 72 68 67" fill="none" stroke="#141a11" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  gunner: {
    name: "Наводчик Снайпер",
    role: "Полное сведение · Точный залп",
    emoji: "🎯",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#141a11" stroke="#84cc16" stroke-width="4.5"/>
      <circle cx="60" cy="60" r="38" fill="none" stroke="#65a30d" stroke-width="2.5" stroke-dasharray="6 4"/>
      <circle cx="60" cy="60" r="20" fill="none" stroke="#f97316" stroke-width="2.5"/>
      <line x1="14" y1="60" x2="106" y2="60" stroke="#a3e635" stroke-width="2"/>
      <line x1="60" y1="14" x2="60" y2="106" stroke="#a3e635" stroke-width="2"/>
      <polygon points="60,52 66,64 54,64" fill="#f97316"/>
      <circle cx="60" cy="60" r="4" fill="#fde047"/>
      <text x="60" y="92" text-anchor="middle" font-size="10" font-weight="900" fill="#bef264" font-family="monospace">100% AIM</text>
    </svg>`),
  },
  loader: {
    name: "Заряжающий ББ",
    role: "Бронебойный калибр 122 мм",
    emoji: "💥",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1f281a" stroke="#ea580c" stroke-width="4.5"/>
      <rect x="46" y="48" width="28" height="48" rx="4" fill="#b45309" stroke="#fde047" stroke-width="2.5"/>
      <path d="M46 48 L60 20 L74 48 Z" fill="#f97316" stroke="#ffffff" stroke-width="2"/>
      <rect x="44" y="88" width="32" height="10" rx="2" fill="#78350f" stroke="#fde047" stroke-width="2"/>
      <rect x="46" y="64" width="28" height="8" fill="#ef4444"/>
      <text x="60" y="82" text-anchor="middle" font-size="10" font-weight="900" fill="#fef08a" font-family="monospace">APCR</text>
    </svg>`),
  },
  driver: {
    name: "Мехвод Рычаг",
    role: "Мастер манёвра и тарана",
    emoji: "⚙️",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1a2216" stroke="#bef264" stroke-width="4.5"/>
      <path d="M24 114 L34 80 H86 L96 114 Z" fill="#242e1e" stroke="#65a30d" stroke-width="2"/>
      <rect x="44" y="38" width="32" height="40" rx="14" fill="#fed7aa" stroke="#141a11" stroke-width="2"/>
      <path d="M36 52 C36 22 84 22 84 52 Z" fill="#141a11" stroke="#65a30d" stroke-width="2"/>
      <rect x="40" y="34" width="18" height="12" rx="4" fill="#38bdf8" stroke="#e2e8f0" stroke-width="2.2"/>
      <rect x="62" y="34" width="18" height="12" rx="4" fill="#38bdf8" stroke="#e2e8f0" stroke-width="2.2"/>
      <line x1="58" y1="40" x2="62" y2="40" stroke="#e2e8f0" stroke-width="2.5"/>
      <circle cx="53" cy="57" r="3" fill="#141a11"/>
      <circle cx="67" cy="57" r="3" fill="#141a11"/>
      <path d="M51 68 Q60 75 69 68" fill="none" stroke="#141a11" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  heavyTank: {
    name: "Тяжёлый Танк ИС-7",
    role: "Стальной кулак прорыва",
    emoji: "🛡️",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#141a11" stroke="#f97316" stroke-width="4.5"/>
      <path d="M38 52 Q60 36 80 52 Z" fill="#4d7c0f" stroke="#bef264" stroke-width="2"/>
      <rect x="76" y="44" width="32" height="6" rx="2" fill="#65a30d" stroke="#141a11" stroke-width="1.5"/>
      <rect x="104" y="42" width="6" height="10" rx="1" fill="#f97316"/>
      <path d="M22 68 L32 54 H88 L98 68 Z" fill="#3f6212" stroke="#bef264" stroke-width="2"/>
      <polygon points="58,57 60,61 64,61 61,63 62,67 58,65 54,67 55,63 52,61 56,61" fill="#ef4444"/>
      <rect x="18" y="68" width="84" height="18" rx="9" fill="#1e293b" stroke="#a3e635" stroke-width="2.5"/>
      <circle cx="30" cy="77" r="5" fill="#65a30d"/><circle cx="45" cy="77" r="5" fill="#65a30d"/>
      <circle cx="60" cy="77" r="5" fill="#65a30d"/><circle cx="75" cy="77" r="5" fill="#65a30d"/>
      <circle cx="90" cy="77" r="5" fill="#65a30d"/>
    </svg>`),
  },
  artillery: {
    name: "Артиллерия САУ",
    role: "Огневая поддержка с фланга",
    emoji: "🔥",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1f281a" stroke="#fde047" stroke-width="4.5"/>
      <line x1="62" y1="54" x2="98" y2="26" stroke="#84cc16" stroke-width="8" stroke-linecap="round"/>
      <circle cx="100" cy="24" r="9" fill="#f97316"/>
      <circle cx="100" cy="24" r="4" fill="#fef08a"/>
      <rect x="26" y="54" width="56" height="18" rx="4" fill="#365314" stroke="#bef264" stroke-width="2"/>
      <rect x="20" y="72" width="76" height="16" rx="8" fill="#0f172a" stroke="#f97316" stroke-width="2.5"/>
      <circle cx="34" cy="80" r="4.5" fill="#f97316"/><circle cx="52" cy="80" r="4.5" fill="#f97316"/>
      <circle cx="70" cy="80" r="4.5" fill="#f97316"/><circle cx="84" cy="80" r="4.5" fill="#f97316"/>
    </svg>`),
  },
};

const wot_theme: ThemePlugin = {
  id: "wot",
  name: "Танки WoT",
  category: "games",
  genre: "Танковый экшн",
  styleLabel: "ULTRA+",
  emoji: "🪖",
  previewBg: "linear-gradient(135deg,#1a2216 0%,#3f6212 55%,#ea580c 100%)",

  board: {
    bg: "bg-gradient-to-b from-[#1a2216] via-[#242e1e] to-[#121710]",
    headerBg: "bg-[#141a11]/95 text-[#ecfccb] border-b-2 border-[#65a30d]",
    accent: "bg-[#f97316]",
    accentText: "text-[#fb923c]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#1f281a]/90",
    cardBorder: "border-[#65a30d]/55 border-2",
    textPrimary: "text-[#ecfccb]",
    textSecondary: "text-[#a3e635]/85",
    tableHeaderBg: "bg-[#3f6212]/45",
    tableRowHover: "hover:bg-[#65a30d]/15",
    tableRowActive: "bg-[#f97316]/25 border-l-4 border-[#bef264]",
    timerBg: "bg-[#ea580c]",
    timerBorder: "border-[#bef264]",
    timerText: "text-white",
    tickerBg: "bg-[#141a11]",
    tickerText: "text-[#fb923c]",
    glowColor: "rgba(101,163,13,0.22)",
    fontFamily: "font-mono font-bold",
    fxClass: "tv-theme-fx--wot",
    customCss: [
      ".tv-theme-wot{background:#1a2216}",
      ".tv-theme-wot td[data-active-frame=\"true\"]{background:rgba(249,115,22,.16);box-shadow:inset 0 0 0 1.5px #bef264}",
      ".tv-theme-wot [data-pin-state=\"fallen\"]{animation:wotPinArmor .44s steps(2,end) 1}",
      ".tv-theme-fx--wot{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-fx--wot{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-fx--wot{border:3px solid rgba(249,115,22,.55)}",
      "[data-quality=\"3\"] .tv-theme-fx--wot{border:3px solid rgba(101,163,13,.65);background-image:linear-gradient(90deg,rgba(163,230,53,.07) 1px,transparent 1px),linear-gradient(rgba(163,230,53,.07) 1px,transparent 1px),radial-gradient(14px 10px at 24% 48%,transparent 56%,#fde047 60%,#b45309 70%,transparent 74%),radial-gradient(16px 12px at 68% 36%,transparent 56%,#fb923c 60%,#9a3412 70%,transparent 74%),radial-gradient(12px 9px at 84% 72%,transparent 56%,#bef264 60%,#3f6212 70%,transparent 74%);background-size:256px 256px;opacity:.45}",
      "[data-quality=\"4\"] .tv-theme-fx--wot,[data-quality=\"5\"] .tv-theme-fx--wot,[data-quality=\"6\"] .tv-theme-fx--wot{border:3px solid rgba(249,115,22,.8);background-image:linear-gradient(rgba(163,230,53,.06) 1px,transparent 1px),radial-gradient(18px 12px at 14% 20%,transparent 56%,#fde047 60%,#ea580c 70%,transparent 74%),radial-gradient(16px 12px at 46% 68%,transparent 56%,#fb923c 60%,#9a3412 70%,transparent 74%),radial-gradient(14px 10px at 78% 28%,transparent 56%,#bef264 60%,#3f6212 70%,transparent 74%),radial-gradient(2.5px 20px at 90% 76%,#fde047 40%,#ea580c 70%,transparent 78%);background-size:256px 256px;opacity:.45}",
      "[data-quality=\"4\"] .tv-theme-fx--wot::before,[data-quality=\"5\"] .tv-theme-fx--wot::before,[data-quality=\"6\"] .tv-theme-fx--wot::before{content:\"\";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 22px at 12% 18%,#fde047 30%,#ea580c 70%,transparent 78%),radial-gradient(16px 11px at 28% 58%,transparent 56%,#fdba74 60%,#9a3412 70%,transparent 74%),radial-gradient(3px 24px at 46% 26%,#fef08a 30%,#b45309 70%,transparent 78%),radial-gradient(15px 11px at 64% 72%,transparent 56%,#d9f99d 60%,#3f6212 70%,transparent 74%),radial-gradient(3px 22px at 80% 22%,#fde047 30%,#ea580c 70%,transparent 78%),radial-gradient(14px 3px at 92% 62%,#fff 30%,#f97316 68%,transparent 76%);background-size:256px 256px;opacity:.6;animation:wotTracers 4.2s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-fx--wot,[data-quality=\"6\"] .tv-theme-fx--wot{border:4px solid #f97316}",
      "[data-quality=\"5\"] .tv-theme-fx--wot::after,[data-quality=\"6\"] .tv-theme-fx--wot::after{content:\"\";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(16px 16px at 18% 76%,#fef08a 20%,rgba(249,115,22,.5) 58%,transparent 72%),radial-gradient(18px 18px at 82% 24%,#fed7aa 20%,rgba(234,88,12,.5) 58%,transparent 72%),radial-gradient(18px 2.5px at 52% 16%,#fff 30%,#ea580c 62%,transparent 75%),radial-gradient(14px 2px at 70% 62%,#fde047 30%,#b45309 65%,transparent 76%),radial-gradient(16px 2.5px at 86% 30%,#fff 30%,#f97316 62%,transparent 75%),radial-gradient(12px 1.5px at 94% 78%,#fff 30%,#fb923c 65%,transparent 76%);background-size:256px 256px;opacity:.55;animation:wotBoom 3.2s ease-in-out infinite alternate}",
      "[data-quality=\"5\"].tv-theme-wot::after,[data-quality=\"6\"].tv-theme-wot::after{content:\"🪖 ПОЛЕ БОЯ · ВСЕ ЦЕЛИ ПОРАЖЕНЫ! 💥\";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#365314,#ea580c,#78350f);border:2px solid #fde047;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:wotBanner 18s ease-in-out infinite}",
      "@keyframes wotTracers{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes wotBoom{0%{transform:translate3d(-28px,14px,0);opacity:.45}100%{transform:translate3d(28px,-14px,0);opacity:.95}}",
      "@keyframes wotBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}",
      "@keyframes wotPinArmor{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(5px,2px,0) skewX(-16deg) scale(.85);opacity:.8}100%{transform:translate3d(0,0,0) skewX(-10deg) scale(.75);opacity:.38}}",
    ].join("\n"),
  },
  idle: {
    bgClass: "bg-gradient-to-b from-[#1a2216] via-[#242e1e] to-[#121710]",
    textClass: "text-[#fb923c]",
    ballClass: "bg-[#4d7c0f]/40 border-2 border-[#f97316]",
    emoji: "🪖",
    phase2: "К БОЮ ГОТОВ!",
    cta: "Пробей броню всех 10 кеглей!",
  },
  standby: {
    color: "#fb923c",
    rgb: "251,146,60",
    second: "#84cc16",
    gradient: "from-lime-300 via-amber-400 to-orange-500",
  },
  welcome: {
    title: "В БОЙ! ОРУДИЕ ЗАРЯЖЕНО!",
    subtitle: "Сведение полное · Пробей броню всех 10 целей одним залпом!",
    badge: "🪖 WORLD OF TANKS",
    borderColor: "#f97316",
    glowColor: "rgba(249,115,22,0.8)",
    emojis: ["🪖", "💥", "🎯", "🔥"],
  },
  postGame: {
    bg: "bg-gradient-to-b from-[#1a2216] via-[#242e1e] to-[#121710]",
    trophy: "🪖",
    title: "БОЙ ОКОНЧЕН! ПОБЕДА!",
    subtitle: "ВСЕ ЦЕЛИ УНИЧТОЖЕНЫ!",
    winnerBadge: "🎖️ АС ТАНКОВЫХ БОЁВ",
    titleClass: "text-[#fb923c]",
  },
  banners: {
    border: "#f97316",
    glow: "rgba(249,115,22,0.85)",
    anim: "spark",
    badge: "🪖 Танки WoT ULTRA+",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#141a11] via-[#3f6212] to-[#c2410c]",
      border: "border-[#fde047]",
      text: "text-white",
      font: "font-mono font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🪖", "💥", "🎯", "🔥", "⚡"],
      DOUBLE: ["💥", "🪖", "🎯"],
      TRIPLE: ["🎖️", "🔥", "🪖", "💥"],
      TURKEY: ["🎖️", "🔥", "🪖", "💥", "👑"],
      QUAD: ["🎯", "👑", "🪖", "💥"],
      FIVE_PLUS: ["🌟", "👑", "🎖️", "🪖"],
      PERFECT: ["🎖️", "💎", "🪖", "🌟", "👑"],
      SPARE: ["🎯", "💥", "✅", "🪖"],
      SPLIT: ["🎯", "🪖", "⚠️"],
      FOUL: ["⚠️", "🚫", "💥"],
      GUTTER: ["💨", "🪖", "🎯"],
      MISS: ["🌫️", "💨", "🎯"],
      PLAYER_JOINED: ["🪖", "🎯", "💥", "✨"],
      PLAYER_LEFT: ["👋", "🪖", "🎯"],
      PLAYER_ELIMINATED: ["💀", "💥", "🪖"],
      PLAYER_LIFE_LOST: ["💔", "💥", "⚠️"],
      _any: ["🪖", "💥", "🎯"],
    },
    phrases: {
      good: [
        "ЕСТЬ ПРОБИТИЕ! {NAME} УНИЧТОЖИЛ ВСЕ ЦЕЛИ!",
        "БОЕКОМПЛЕКТ ВЗОРВАН! ВЫСТРЕЛ {NAME}!",
        "{NAME} ПРОШИЛ БРОНЮ НАСКВОЗЬ!",
        "ТОЧНЫЙ ЗАЛП, {NAME}! ЦЕЛЬ ПОРАЖЕНА!",
      ],
      bad: [
        "РИКОШЕТ! ПЕРЕЗАРЯДКА И ПОВТОРНЫЙ ЗАЛП, {NAME}!",
        "{NAME}, СНАРЯД НЕ ПРОБИЛ БРОНЮ!",
        "ЦЕЛЬ УШЛА, {NAME}! ПЕРЕЗАРЯДКА!",
      ],
      welcome: [
        "НОВЫЙ ЭКИПАЖ ВЫХОДИТ НА ПОЗИЦИЮ — {NAME}!",
        "В БОЙ ВСТУПАЕТ КОМАНДИР {NAME}!",
      ],
      farewell: [
        "БОЙ ЗАВЕРШЁН · ОТЛИЧНАЯ СЛУЖБА, КОМАНДИР {NAME}!",
        "ВОЗВРАЩЕНИЕ В АНГАР · БРАВО, {NAME}!",
      ],
      eliminated: [
        "ТАНК {NAME} ПОДБИТ — ВЫБЫВАЕТ ИЗ БОЯ!",
        "БОЕЗАПАС ДЛЯ {NAME} ИСЧЕРПАН · СПАСИБО ЗА БОЙ!",
      ],
    },
  },
  mascots: [
    { name: "Командир", role: "Танковый Ас", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23365314%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%231a2e05%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2384cc16%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2384cc16%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%233f6212%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2384cc16%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🪖", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Наводчик", role: "Снайпер Брони", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%233f6212%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2314532d%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%23365314%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M48%2068%20Q64%2081%2080%2068%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🎯", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Мехвод", role: "Мастер Манёвра", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23422006%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%231c1917%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2378350f%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2258%22%20r%3D%2226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M46%2069%20Q55%2062%2064%2068%20Q73%2062%2082%2069%20Q74%2075%2064%2071%20Q54%2075%2046%2069%20Z%22%20fill%3D%22%23292524%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚙️", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Тяж ИС-7", role: "Стальной Щит", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%231e293b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2394a3b8%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2394a3b8%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2250%22%20rx%3D%2214%22%20fill%3D%22%2364748b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Cline%20x1%3D%2264%22%20y1%3D%2234%22%20x2%3D%2264%22%20y2%3D%2218%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%223.5%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2216%22%20r%3D%225%22%20fill%3D%22%2394a3b8%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2394a3b8%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🛡️", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],
  ballIndicator: {
    style: "custom",
    custom: {
      frameBg: "bg-[#141a11]/95",
      frameBorder: "border-[#f97316] border-2",
      closedCls: "bg-gradient-to-br from-[#65a30d] to-[#f97316] border-2 border-[#fde047] text-white scale-110 shadow-lg",
      missCls: "bg-slate-900 border-2 border-slate-700 text-slate-400",
      aimCls: "bg-[#3f6212]/90 border-2 border-[#fde047] text-[#fde047] animate-pulse",
      readyCls: "bg-slate-950 border-2 border-[#65a30d]/60 text-lime-200/75",
      bonusCls: "bg-gradient-to-br from-[#fde047] via-[#f97316] to-[#65a30d] border-2 border-white text-slate-950 scale-110 shadow-lg",
      closedIcon: "💥",
      missIcon: "💨",
      aimIcon: "🎯",
      ball1Icon: "🚀",
      ball2Icon: "💣",
      bonusIcon: "🎖️",
      label: "🪖 БОЕКОМПЛЕКТ",
      labelColor: "text-[#fb923c]",
      shape: "rounded-xl",
    },
  },
  pinDeck: {
    standFill: "#ecfccb",
    standStroke: "#65a30d",
    stripeColor: "#ea580c",
    numberColor: "#141a11",
    fallenFill: "#1f281a",
    fallenStroke: "#f97316",
    fallenNumberColor: "#fdba74",
    deckBorder: "rgba(249,115,22,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(101,163,13,0.35), rgba(249,115,22,0.38))",
    strikeText: "🪖 ЕСТЬ ПРОБИТИЕ!",
    fallEffect: "shatter",
  },
  audio: {
    leadWave: "sawtooth",
    subWave: "triangle",
    fx: "tank_cannon",
    reverbMix: 0.20,
    rhythmStyle: "action",
    tempoBpm: 122,
    scale: Array.of(220.0, 262.0, 294.0, 330.0, 392.0, 440.0, 523.0, 659.0),
    strikeJingle: {
      notes: [220.0, 294.0, 392.0, 440.0, 659.0, 440.0, 392.0, 294.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sawtooth",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [220.0, 330.0, 440.0, 659.0, 440.0, 330.0, 220.0, 294.0, 392.0, 523.0, 659.0, 523.0, 392.0, 294.0, 220.0, 330.0, 440.0, 659.0, 262.0, 659.0, 440.0, 330.0, 220.0, 294.0, 392.0, 440.0, 659.0, 262.0, 659.0, 440.0, 392.0, 294.0],
      durs: [0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.197, 0.42],
      wave: "sawtooth",
    },
    missJingle: {
      notes: [330.0, 294.0, 262.0, 220.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "triangle",
    },
    bgLoop: {
      notes: [220.0, 330.0, 440.0, 659.0, 440.0, 330.0, 220.0, 294.0, 392.0, 523.0, 659.0, 523.0, 392.0, 294.0, 220.0, 330.0],
      bass: [110.0, 165.0, 220.0, 329.5, 220.0, 165.0, 110.0, 147.0, 196.0, 261.5, 329.5, 261.5, 196.0, 147.0, 110.0, 165.0],
      stepMs: 197,
      wave: "sawtooth",
    },
    sfx: {
      strike: "wot_strike",
      spare: "wot_spare",
      miss: "wot_miss",
      foul: "wot_foul",
    },
  },
};
export default wot_theme;
