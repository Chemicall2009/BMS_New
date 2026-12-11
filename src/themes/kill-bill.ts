/**
 * ═══ ТЕМА BoWSys v5.33+ · «Убить Билла» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 * 8 персонажей с векторными портретами, взмахи катаны Хаттори Ханзо,
 * джинглы и удары барабанов тайко прямо в блоке audio, пиндек и индикатор шаров.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

export const KILL_BILL_CAST: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  mamba: {
    name: "Чёрная Мамба",
    role: "Мастер катаны",
    emoji: "⚔️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#09090b" stroke="#facc15" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#facc15" stroke="#09090b" stroke-width="2.5"/>
      <line x1="42" y1="82" x2="42" y2="112" stroke="#09090b" stroke-width="4"/>
      <line x1="78" y1="82" x2="78" y2="112" stroke="#09090b" stroke-width="4"/>
      <path d="M36 68 C36 26 84 26 84 68 Z" fill="#fde047" stroke="#b45309" stroke-width="2"/>
      <rect x="45" y="38" width="30" height="40" rx="14" fill="#fed7aa" stroke="#09090b" stroke-width="2.5"/>
      <circle cx="53" cy="52" r="3" fill="#09090b"/>
      <circle cx="67" cy="52" r="3" fill="#09090b"/>
      <path d="M52 67 H68" stroke="#09090b" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  hanzo: {
    name: "Хаттори Ханзо",
    role: "Великий оружейник",
    emoji: "🗡️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#18181b" stroke="#dc2626" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#27272a" stroke="#facc15" stroke-width="2"/>
      <rect x="44" y="34" width="32" height="44" rx="14" fill="#fed7aa" stroke="#09090b" stroke-width="2.5"/>
      <rect x="42" y="34" width="36" height="8" rx="3" fill="#ffffff" stroke="#09090b" stroke-width="1.8"/>
      <circle cx="53" cy="50" r="3" fill="#09090b"/>
      <circle cx="67" cy="50" r="3" fill="#09090b"/>
      <path d="M50 66 Q60 62 70 66" fill="none" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>
    </svg>`),
  },
  oren: {
    name: "О-Рен Ишии",
    role: "Королева Токио",
    emoji: "❄️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1e1b4b" stroke="#f8fafc" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#ffffff" stroke="#dc2626" stroke-width="2.5"/>
      <path d="M36 68 C36 24 84 24 84 68 Z" fill="#09090b"/>
      <circle cx="60" cy="22" r="9" fill="#09090b"/>
      <rect x="45" y="38" width="30" height="40" rx="14" fill="#ffedd5" stroke="#09090b" stroke-width="2"/>
      <circle cx="53" cy="52" r="3" fill="#09090b"/>
      <circle cx="67" cy="52" r="3" fill="#09090b"/>
      <path d="M54 67 H66" stroke="#dc2626" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  gogo: {
    name: "Гого Юбари",
    role: "Шар на цепи",
    emoji: "⛓️",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#450a0a" stroke="#facc15" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#18181b" stroke="#ffffff" stroke-width="2"/>
      <polygon points="52,82 60,92 68,82" fill="#dc2626"/>
      <path d="M36 66 C36 28 84 28 84 66 Z" fill="#09090b"/>
      <rect x="45" y="38" width="30" height="40" rx="14" fill="#fed7aa" stroke="#09090b" stroke-width="2"/>
      <circle cx="53" cy="52" r="3" fill="#09090b"/>
      <circle cx="67" cy="52" r="3" fill="#09090b"/>
      <path d="M52 67 Q60 73 68 67" fill="none" stroke="#dc2626" stroke-width="2.2"/>
    </svg>`),
  },
  paimei: {
    name: "Пэй Мэй",
    role: "Мастер кунг-фу",
    emoji: "🥋",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#7f1d1d" stroke="#facc15" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#f8fafc" stroke="#09090b" stroke-width="2"/>
      <rect x="45" y="34" width="30" height="42" rx="14" fill="#fed7aa" stroke="#09090b" stroke-width="2"/>
      <path d="M46 46 L56 49 M74 46 L64 49" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M52 66 L60 102 L68 66 Z" fill="#ffffff"/>
      <circle cx="53" cy="52" r="2.8" fill="#09090b"/>
      <circle cx="67" cy="52" r="2.8" fill="#09090b"/>
    </svg>`),
  },
  elle: {
    name: "Элли Драйвер",
    role: "Горная змея",
    emoji: "🐍",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#09090b" stroke="#dc2626" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#18181b" stroke="#dc2626" stroke-width="2"/>
      <path d="M36 68 C36 26 84 26 84 68 Z" fill="#fde047"/>
      <rect x="45" y="38" width="30" height="40" rx="14" fill="#fed7aa" stroke="#09090b" stroke-width="2"/>
      <circle cx="53" cy="52" r="5.5" fill="#09090b"/>
      <line x1="45" y1="46" x2="74" y2="56" stroke="#09090b" stroke-width="2.5"/>
      <circle cx="67" cy="52" r="3" fill="#0284c7"/>
      <path d="M53 67 H67" stroke="#dc2626" stroke-width="2.5"/>
    </svg>`),
  },
  bill: {
    name: "Билл",
    role: "Глава отряда",
    emoji: "🎩",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#18181b" stroke="#facc15" stroke-width="4"/>
      <path d="M26 112 L36 80 L84 80 L94 112 Z" fill="#09090b" stroke="#facc15" stroke-width="2"/>
      <rect x="45" y="34" width="30" height="44" rx="14" fill="#fed7aa" stroke="#09090b" stroke-width="2"/>
      <path d="M42 36 C44 22 76 22 78 36 Z" fill="#cbd5e1"/>
      <circle cx="53" cy="50" r="3" fill="#09090b"/>
      <circle cx="67" cy="50" r="3" fill="#09090b"/>
      <path d="M52 67 Q60 71 68 67" fill="none" stroke="#09090b" stroke-width="2.2"/>
    </svg>`),
  },
  budd: {
    name: "Бадд",
    role: "Сайдвиндер",
    emoji: "🤠",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#422006" stroke="#facc15" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#27272a" stroke="#facc15" stroke-width="2"/>
      <rect x="45" y="36" width="30" height="42" rx="14" fill="#fed7aa" stroke="#09090b" stroke-width="2"/>
      <ellipse cx="60" cy="34" rx="32" ry="6" fill="#78350f" stroke="#09090b" stroke-width="2"/>
      <rect x="46" y="20" width="28" height="14" rx="4" fill="#78350f" stroke="#09090b" stroke-width="2"/>
      <rect x="46" y="46" width="28" height="8" rx="2" fill="#09090b"/>
      <path d="M52 67 Q60 64 68 67" fill="none" stroke="#09090b" stroke-width="2.2"/>
    </svg>`),
  },
};

const kill_bill_theme: ThemePlugin = {
  id: "kill-bill",
  name: "Убить Билла",
  category: "movies",
  genre: "Боевик",
  styleLabel: "ULTRA+",
  emoji: "⚔️",
  previewBg: "linear-gradient(135deg,#facc15 0%,#eab308 50%,#09090b 50%,#dc2626 100%)",

  board: {
    bg: "bg-gradient-to-br from-[#facc15] via-[#eab308] to-[#ca8a04]",
    headerBg: "bg-[#09090b]/95 text-[#facc15] border-b-4 border-[#dc2626]",
    accent: "bg-[#dc2626]",
    accentText: "text-[#dc2626]",
    cardBg: "bg-[#fef9c3]/95",
    cardBorder: "border-[#09090b] border-[3px]",
    textPrimary: "text-[#09090b]",
    textSecondary: "text-[#18181b]",
    tableHeaderBg: "bg-[#09090b] text-[#facc15]",
    tableRowHover: "hover:bg-black/10",
    tableRowActive: "bg-[#dc2626]/25 border-l-4 border-[#09090b]",
    timerBg: "bg-[#dc2626]",
    timerBorder: "border-[#09090b]",
    timerText: "text-white",
    tickerBg: "bg-[#09090b]",
    tickerText: "text-[#facc15]",
    glowColor: "rgba(220,38,38,0.25)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--kill-bill",
    customCss: [
      ".tv-theme-kill-bill{background:#facc15}",
      ".tv-theme-kill-bill td[data-active-frame=\"true\"]{background:rgba(220,38,38,.18);box-shadow:inset 0 0 0 2px #09090b}",
      ".tv-theme-kill-bill [data-pin-state=\"fallen\"]{animation:kbPinSlash .42s steps(2,end) 1}",
      ".tv-theme-fx--kill-bill{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-fx--kill-bill{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-fx--kill-bill{border:4px solid #09090b}",
      "[data-quality=\"3\"] .tv-theme-fx--kill-bill{border:4px solid #09090b;background-image:radial-gradient(ellipse 5px 12px at 14% 18%,#dc2626 65%,#7f1d1d 92%,transparent),radial-gradient(ellipse 5px 12px at 52% 24%,#b91c1c 65%,#7f1d1d 92%,transparent),radial-gradient(ellipse 5px 12px at 86% 16%,#dc2626 65%,#7f1d1d 92%,transparent);background-size:256px 256px;opacity:.45}",
      "[data-quality=\"4\"] .tv-theme-fx--kill-bill,[data-quality=\"5\"] .tv-theme-fx--kill-bill,[data-quality=\"6\"] .tv-theme-fx--kill-bill{border:4px solid #09090b;background-image:radial-gradient(ellipse 5px 12px at 14% 18%,#dc2626 65%,#7f1d1d 92%,transparent),radial-gradient(ellipse 5px 12px at 52% 24%,#b91c1c 65%,#7f1d1d 92%,transparent),radial-gradient(ellipse 5px 12px at 86% 16%,#dc2626 65%,#7f1d1d 92%,transparent);background-size:256px 256px;opacity:.5}",
      "[data-quality=\"4\"] .tv-theme-fx--kill-bill::before,[data-quality=\"5\"] .tv-theme-fx--kill-bill::before,[data-quality=\"6\"] .tv-theme-fx--kill-bill::before{content:\"\";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(30px 3px at 18% 22%,#09090b 30%,#dc2626 68%,transparent 78%),radial-gradient(26px 2.5px at 46% 58%,#09090b 30%,#b91c1c 68%,transparent 78%),radial-gradient(34px 3px at 74% 34%,#09090b 30%,#dc2626 68%,transparent 78%),radial-gradient(22px 2px at 90% 76%,#09090b 30%,#7f1d1d 68%,transparent 78%);background-size:256px 256px;opacity:.65;animation:kbKatanaSweep 3.4s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-fx--kill-bill,[data-quality=\"6\"] .tv-theme-fx--kill-bill{border:5px solid #09090b}",
      "[data-quality=\"5\"] .tv-theme-fx--kill-bill::after,[data-quality=\"6\"] .tv-theme-fx--kill-bill::after{content:\"\";position:absolute;inset:-48px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 10px at 22% 34%,rgba(220,38,38,.5) 35%,transparent 75%),radial-gradient(circle 12px at 78% 68%,rgba(9,9,11,.35) 35%,transparent 75%);background-size:256px 256px;opacity:.55;animation:kbCrimsonFall 5.2s linear infinite}",
      "[data-quality=\"5\"].tv-theme-kill-bill::after,[data-quality=\"6\"].tv-theme-kill-bill::after{content:\"⚔️ КЛИНОК ХАТТОРИ ХАНЗО · ОДИН УДАР! 🔥\";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#09090b,#991b1b,#dc2626);border:2px solid #facc15;color:#facc15;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:kbBanner 18s ease-in-out infinite}",
      "@keyframes kbKatanaSweep{0%{transform:translate3d(-64px,-64px,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes kbCrimsonFall{0%{transform:translate3d(0,-48px,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes kbBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}",
      "@keyframes kbPinSlash{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(6px,2px,0) skewX(-22deg) scale(.85);opacity:.8}100%{transform:translate3d(0,0,0) skewX(-14deg) scale(.75);opacity:.38}}",
    ].join("\n"),
  },

  idle: {
    bgClass: "bg-gradient-to-br from-[#facc15] via-[#eab308] to-[#ca8a04]",
    textClass: "text-[#09090b] font-black uppercase",
    ballClass: "bg-[#09090b] border-2 border-[#dc2626]",
    emoji: "⚔️",
    phase2: "ВЫХВАТИ КАТАНУ ХАТТОРИ ХАНЗО!",
    cta: "Рассеки все 10 кеглей!",
  },

  standby: { color: "#facc15", rgb: "250,204,21", second: "#dc2626", gradient: "from-yellow-300 via-amber-400 to-red-600" },

  welcome: {
    title: "КЛИНОК ОБНАЖЁН · В БОЙ!",
    subtitle: "Стальная выдержка и молниеносный удар катаны!",
    badge: "⚔️ HATTORI HANZO",
    borderColor: "#09090b",
    glowColor: "rgba(220,38,38,0.75)",
    emojis: ["⚔️", "🐉", "🔥", "⚡"],
  },

  postGame: {
    bg: "bg-gradient-to-br from-[#09090b] via-[#1f0707] to-[#7f1d1d]",
    trophy: "⚔️",
    title: "МЕСТЬ СВЕРШИЛАСЬ! ФИНАЛ!",
    subtitle: "МАСТЕР КАТАНЫ НЕ ЗНАЕТ ПОРАЖЕНИЙ!",
    winnerBadge: "⚔️ BLACK MAMBA",
    titleClass: "text-[#facc15]",
  },

  banners: {
    border: "#09090b",
    glow: "rgba(220,38,38,0.85)",
    badge: "⚔️ Убить Билла ULTRA+",
    anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#09090b] via-[#7f1d1d] to-[#09090b]",
      border: "border-[#facc15]",
      text: "text-[#facc15]",
      font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["⚔️", "🩸", "🐉", "⚡", "💥"],
      DOUBLE: ["⚔️", "⚔️", "🔥"],
      TRIPLE: ["🐉", "⚔️", "🔥", "⚡"],
      TURKEY: ["👑", "⚔️", "🐉", "🔥", "🩸"],
      QUAD: ["🐉", "👑", "⚔️", "🔥"],
      FIVE_PLUS: ["⚡", "👑", "⚔️", "🐉"],
      PERFECT: ["👑", "⚔️", "🐉", "🏆", "🔥"],
      SPARE: ["🗡️", "⚔️", "⚡", "✨"],
      SPLIT: ["🔀", "⚔️", "🎯"],
      FOUL: ["⚠️", "🚫", "🩸"],
      GUTTER: ["💨", "⚔️", "🌑"],
      MISS: ["🌫️", "💨", "⚔️"],
      PLAYER_JOINED: ["⚔️", "🐉", "⚡", "✨"],
      PLAYER_LEFT: ["👋", "⚔️", "💫"],
      PLAYER_ELIMINATED: ["💀", "⚔️", "🩸"],
      PLAYER_LIFE_LOST: ["💔", "⚔️", "⚠️"],
      _any: ["⚔️", "💛", "🐉"],
    },
    phrases: {
      good: [
        "ЧЁРНАЯ МАМБА: ОДИН УДАР КАТАНЫ ОТ {NAME}!",
        "ХАТТОРИ ХАНЗО: ТЕХНИКА {NAME} БЕЗУПРЕЧНА — ВСЕ 10 ПОВЕРЖЕНЫ!",
        "ПЭЙ МЭЙ: СМЕРТЕЛЬНАЯ ТОЧНОСТЬ КЛИНКА {NAME}!",
        "ГОГО ЮБАРИ: СОКРУШИТЕЛЬНЫЙ УДАР СТАЛЬНЫМ ШАРОМ ОТ {NAME}!",
      ],
      bad: [
        "ПЭЙ МЭЙ: НЕ ОПУСКАЙ МЕЧ, {NAME} — СЛЕДУЮЩИЙ УДАР РЕШАЮЩИЙ!",
        "ХАТТОРИ ХАНЗО: СОБЕРИ ВОЛЮ В КУЛАК, {NAME}!",
        "О-РЕН ИШИИ: ЛЕДЯНОЕ СПОКОЙСТВИЕ ПРИНЕСЁТ ТЕБЕ ПОБЕДУ, {NAME}!",
      ],
      welcome: [
        "ЧЁРНАЯ МАМБА: НОВЫЙ ВОИН ВСТУПАЕТ В СХВАТКУ — {NAME}!",
        "ХАТТОРИ ХАНЗО: ПРИВЕТСТВУЕМ МАСТЕРА КЛИНКА {NAME}!",
      ],
      farewell: [
        "БИЛЛ: КЛИНОК В НОЖНАХ · ДОСТОЙНЫЙ БОЙ, {NAME}!",
        "ХАТТОРИ ХАНЗО: ЧЕСТЬ И СЛАВА ВОИНУ {NAME}!",
      ],
      eliminated: [
        "О-РЕН ИШИИ: ПОЕДИНОК ДЛЯ {NAME} ОКОНЧЕН — СРАЖАЛСЯ КАК ЛЕВ!",
        "ЭЛЛИ ДРАЙВЕР: {NAME} ВЫБЫВАЕТ ИЗ СХВАТКИ!",
      ],
    },
  },

  mascots: [
    {
      name: KILL_BILL_CAST.mamba.name,
      role: KILL_BILL_CAST.mamba.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "⚔️",
      anim: "patrol",
      quotes: ["Клинок Хаттори Ханзо ждёт удара, {NAME}!", "Один точный разрез — и все 10 лягут, {NAME}!"],
    },
    {
      name: KILL_BILL_CAST.hanzo.name,
      role: KILL_BILL_CAST.hanzo.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🗡️",
      anim: "salute",
      quotes: ["Если на твоём пути встанут кегли — они будут рассечены, {NAME}!"],
    },
    {
      name: KILL_BILL_CAST.oren.name,
      role: KILL_BILL_CAST.oren.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "❄️",
      anim: "sway",
      quotes: ["Токийский клан ждёт безупречного страйка, {NAME}!"],
    },
    {
      name: KILL_BILL_CAST.gogo.name,
      role: KILL_BILL_CAST.gogo.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "⛓️",
      anim: "jump-spin",
      quotes: ["Раскрути шар посильнее и смети всю пирамиду!"],
    },
    {
      name: KILL_BILL_CAST.paimei.name,
      role: KILL_BILL_CAST.paimei.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🥋",
      anim: "wobble",
      quotes: ["Техника пяти пальцев принесёт тебе чистый страйк!"],
    },
    {
      name: KILL_BILL_CAST.elle.name,
      role: KILL_BILL_CAST.elle.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🐍",
      anim: "pulse",
      quotes: ["Удар кобры должен быть быстрым и точным, {NAME}!"],
    },
    {
      name: KILL_BILL_CAST.bill.name,
      role: KILL_BILL_CAST.bill.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🎩",
      anim: "float",
      quotes: ["Покажи класс на этой дорожке, {NAME}!"],
    },
    {
      name: KILL_BILL_CAST.budd.name,
      role: KILL_BILL_CAST.budd.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🤠",
      anim: "bounce",
      quotes: ["Держи ритм и не сбавляй напор, {NAME}!"],
    },
  ],

  ballIndicator: {
    style: "killbill-katana",
    custom: {
      frameBg: "bg-[#09090b]/95",
      frameBorder: "border-[#dc2626]",
      closedCls: "bg-[#dc2626] border-[#facc15] text-[#facc15] scale-105",
      missCls: "bg-zinc-900 border-zinc-700 text-zinc-400",
      aimCls: "bg-[#facc15] border-[#dc2626] text-[#09090b] animate-pulse",
      readyCls: "bg-[#18181b] border-[#facc15]/40 text-[#facc15]/60",
      bonusCls: "bg-gradient-to-br from-[#facc15] to-[#dc2626] border-white text-[#09090b] scale-105",
      closedIcon: "⚔️",
      missIcon: "💨",
      aimIcon: "🎯",
      ball1Icon: "⚔️",
      ball2Icon: "🗡️",
      bonusIcon: "🐉",
      label: "⚔️ HANZO",
      labelColor: "text-[#facc15]",
      shape: "rounded-none",
    },
  },

  pinDeck: {
    standFill: "#fef9c3",
    standStroke: "#09090b",
    stripeColor: "#dc2626",
    numberColor: "#09090b",
    fallenFill: "#18181b",
    fallenStroke: "#dc2626",
    fallenNumberColor: "#facc15",
    deckBorder: "rgba(9,9,11,0.75)",
    deckGlow: "linear-gradient(to bottom, rgba(220,38,38,0.35), rgba(9,9,11,0.45))",
    strikeText: "⚔️ ОДИН УДАР КАТАНЫ!",
    fallEffect: "shatter",
  },

  audio: {
    leadWave: "sawtooth",
    subWave: "triangle",
    fx: "katana_taiko",
    reverbMix: 0.22,
    rhythmStyle: "action",
    tempoBpm: 134,
    scale: Array.of(329.63, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25),
    strikeJingle: {
      notes: [329.63, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.32],
      wave: "sawtooth",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [329.63, 329.63, 392.0, 440.0, 493.88, 440.0, 392.0, 329.63, 293.66, 293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0, 493.88, 587.33, 659.25, 783.99, 659.25, 659.25, 659.25],
      durs: [0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.175, 0.45],
      wave: "sawtooth",
    },
    missJingle: {
      notes: [493.88, 440.0, 392.0, 329.63, 246.94],
      durs: [0.11, 0.11, 0.11, 0.11, 0.28],
      wave: "triangle",
    },
    bgLoop: {
      notes: [329.63, 329.63, 392.0, 440.0, 493.88, 440.0, 392.0, 329.63, 293.66, 293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66],
      bass: [164.81, 164.81, 196.0, 220.0, 246.94, 220.0, 196.0, 164.81, 146.83, 146.83, 164.81, 196.0, 220.0, 196.0, 164.81, 146.83],
      stepMs: 175,
      wave: "sawtooth",
    },
    sfx: {
      strike: "kill-bill_strike",
      spare: "kill-bill_spare",
      miss: "kill-bill_miss",
      foul: "kill-bill_foul",
    },
  },
};

export default kill_bill_theme;
