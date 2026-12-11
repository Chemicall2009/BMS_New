/**
 * ═══ ТЕМА BoWSys v5.33+ · «Матрица» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 * 8 персонажей с векторными портретами, зелёный цифровой дождь,
 * электронные джинглы и цифровые SFX прямо в блоке audio, пиндек и индикатор шаров.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

export const ghostbustersTheme: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  neo: {
    name: "Охотники за привидениями",
    role: "Избранный",
    emoji: "👻",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#010804" stroke="#34d399" stroke-width="4"/>
      <path d="M26 112 L36 80 L84 80 L94 112 Z" fill="#09090b" stroke="#10b981" stroke-width="2"/>
      <rect x="45" y="34" width="30" height="44" rx="14" fill="#fed7aa" stroke="#09090b" stroke-width="2"/>
      <path d="M42 40 C44 22 76 22 78 40 Z" fill="#09090b"/>
      <rect x="44" y="47" width="14" height="7" rx="3" fill="#09090b" stroke="#34d399" stroke-width="1.5"/>
      <rect x="62" y="47" width="14" height="7" rx="3" fill="#09090b" stroke="#34d399" stroke-width="1.5"/>
      <line x1="58" y1="50" x2="62" y2="50" stroke="#34d399" stroke-width="1.5"/>
      <path d="M53 67 H67" stroke="#09090b" stroke-width="2.2"/>
    </svg>`),
  },
  morpheus: {
    name: "Морфеус",
    role: "Капитан «Навуходоносора»",
    emoji: "💊",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#03170b" stroke="#10b981" stroke-width="4"/>
      <path d="M26 112 L36 80 L84 80 L94 112 Z" fill="#18181b" stroke="#34d399" stroke-width="2"/>
      <polygon points="52,80 68,80 60,104" fill="#059669"/>
      <ellipse cx="60" cy="54" rx="16" ry="22" fill="#92400e" stroke="#09090b" stroke-width="2"/>
      <circle cx="52" cy="50" r="6" fill="#09090b" stroke="#e2e8f0" stroke-width="1.5"/>
      <circle cx="68" cy="50" r="6" fill="#09090b" stroke="#e2e8f0" stroke-width="1.5"/>
      <path d="M52 67 Q60 71 68 67" fill="none" stroke="#09090b" stroke-width="2.2"/>
    </svg>`),
  },
  trinity: {
    name: "Тринити",
    role: "Хакер-легенда",
    emoji: "🏍️",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#022c22" stroke="#6ee7b7" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#09090b" stroke="#34d399" stroke-width="2"/>
      <path d="M40 52 C40 24 80 24 80 52 Z" fill="#09090b"/>
      <rect x="45" y="36" width="30" height="42" rx="14" fill="#fed7aa" stroke="#09090b" stroke-width="2"/>
      <rect x="44" y="47" width="32" height="7" rx="2" fill="#09090b" stroke="#34d399" stroke-width="1.5"/>
      <path d="M53 67 H67" stroke="#09090b" stroke-width="2.2"/>
    </svg>`),
  },
  smith: {
    name: "Агент Смит",
    role: "Программа-страж",
    emoji: "👔",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#042411" stroke="#34d399" stroke-width="4"/>
      <path d="M26 112 L34 80 L86 80 L94 112 Z" fill="#18181b" stroke="#09090b" stroke-width="2"/>
      <polygon points="52,80 68,80 60,104" fill="#ffffff"/>
      <polygon points="58,80 62,80 61,102 59,102" fill="#09090b"/>
      <rect x="45" y="34" width="30" height="44" rx="14" fill="#fed7aa" stroke="#09090b" stroke-width="2"/>
      <path d="M42 38 C44 22 76 22 78 38 Z" fill="#334155"/>
      <rect x="44" y="46" width="32" height="8" rx="2" fill="#09090b"/>
      <path d="M52 67 Q60 64 68 67" fill="none" stroke="#09090b" stroke-width="2.2"/>
    </svg>`),
  },
  oracle: {
    name: "Пифия",
    role: "Провидица Матрицы",
    emoji: "🍪",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#064e3b" stroke="#a7f3d0" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#047857" stroke="#ecfdf5" stroke-width="2"/>
      <rect x="45" y="36" width="30" height="42" rx="14" fill="#b45309" stroke="#09090b" stroke-width="2"/>
      <path d="M40 46 C42 22 78 22 80 46 Z" fill="#3f2305"/>
      <circle cx="53" cy="52" r="3" fill="#09090b"/>
      <circle cx="67" cy="52" r="3" fill="#09090b"/>
      <path d="M51 66 Q60 73 69 66" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`),
  },
  niobe: {
    name: "Ниобе",
    role: "Пилот Зиона",
    emoji: "🚀",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#03170b" stroke="#34d399" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#451a03" stroke="#34d399" stroke-width="2"/>
      <rect x="45" y="36" width="30" height="42" rx="14" fill="#92400e" stroke="#09090b" stroke-width="2"/>
      <path d="M38 56 C38 24 82 24 82 56 Z" fill="#09090b"/>
      <circle cx="53" cy="52" r="3" fill="#09090b"/>
      <circle cx="67" cy="52" r="3" fill="#09090b"/>
      <path d="M52 67 Q60 72 68 67" fill="none" stroke="#ffffff" stroke-width="2.2"/>
    </svg>`),
  },
  merovingian: {
    name: "Меровинген",
    role: "Архитектор кодов",
    emoji: "🍷",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#021208" stroke="#6ee7b7" stroke-width="4"/>
      <path d="M26 112 L34 80 L86 80 L94 112 Z" fill="#1e293b" stroke="#6ee7b7" stroke-width="2"/>
      <polygon points="54,80 66,80 60,104" fill="#9f1239"/>
      <rect x="45" y="34" width="30" height="44" rx="14" fill="#fed7aa" stroke="#09090b" stroke-width="2"/>
      <path d="M42 38 C44 22 76 22 78 38 Z" fill="#1e293b"/>
      <circle cx="53" cy="50" r="3" fill="#09090b"/>
      <circle cx="67" cy="50" r="3" fill="#09090b"/>
      <path d="M52 67 Q60 72 68 67" fill="none" stroke="#09090b" stroke-width="2.2"/>
    </svg>`),
  },
  rabbit: {
    name: "Белый Кролик",
    role: "Сигнал пробуждения",
    emoji: "🐇",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#010804" stroke="#34d399" stroke-width="4"/>
      <ellipse cx="48" cy="30" rx="6" ry="20" fill="#ffffff" stroke="#10b981" stroke-width="2"/>
      <ellipse cx="72" cy="30" rx="6" ry="20" fill="#ffffff" stroke="#10b981" stroke-width="2"/>
      <circle cx="60" cy="66" r="24" fill="#ffffff" stroke="#10b981" stroke-width="2.5"/>
      <circle cx="52" cy="62" r="3.5" fill="#10b981"/>
      <circle cx="68" cy="62" r="3.5" fill="#10b981"/>
      <polygon points="57,68 63,68 60,72" fill="#f43f5e"/>
    </svg>`),
  },
};

const matrix_green_theme: ThemePlugin = {
  id: "ghostbusters",
  name: "Матрица",
  category: "movies",
  genre: "Мистика и комедия",
  styleLabel: "ULTRA+",
  emoji: "💊",
  previewBg: "linear-gradient(135deg,#060d18 0%,#0f291e 55%,#39ff14 100%)",
  board: {
    bg: "bg-gradient-to-b from-[#010804] via-[#03170b] to-[#060d18]",
    headerBg: "bg-[#021208]/95 text-emerald-50 border-b-2 border-emerald-500/55",
    accent: "bg-gradient-to-r from-emerald-600 to-green-400",
    accentText: "text-emerald-300",
    cardBg: "bg-[#03170b]/90",
    cardBorder: "border-emerald-500/45 border-2",
    textPrimary: "text-emerald-50",
    textSecondary: "text-emerald-400/85",
    tableHeaderBg: "bg-[#042411]",
    tableRowHover: "hover:bg-emerald-500/12",
    tableRowActive: "bg-emerald-950/90 border-l-4 border-emerald-400",
    timerBg: "bg-emerald-600",
    timerBorder: "border-emerald-300",
    timerText: "text-white",
    tickerBg: "bg-[#042411]",
    tickerText: "text-emerald-200",
    glowColor: "rgba(16,185,129,0.24)",
    fontFamily: "font-mono font-bold",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--matrix-green",
    customCss: [
      ".tv-theme-matrix-green{background:#010804}",
      ".tv-theme-matrix-green td[data-active-frame=\"true\"]{background:rgba(16,185,129,.16);box-shadow:inset 0 0 0 1.5px rgba(52,211,153,.7)}",
      ".tv-theme-matrix-green [data-pin-state=\"fallen\"]{animation:mxPinDecode .45s steps(2,end) 1}",
      ".tv-theme-fx--matrix-green{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-fx--matrix-green{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-fx--matrix-green{border:3px solid rgba(16,185,129,.5)}",
      "[data-quality=\"3\"] .tv-theme-fx--matrix-green{border:3px solid rgba(52,211,153,.65);background-image:radial-gradient(2px 10px at 16% 24%,#34d399 65%,transparent 78%),radial-gradient(2px 12px at 52% 68%,#10b981 65%,transparent 78%),radial-gradient(2px 10px at 84% 32%,#6ee7b7 65%,transparent 78%);background-size:256px 256px;opacity:.45}",
      "[data-quality=\"4\"] .tv-theme-fx--matrix-green,[data-quality=\"5\"] .tv-theme-fx--matrix-green,[data-quality=\"6\"] .tv-theme-fx--matrix-green{border:3px solid rgba(52,211,153,.85);background-image:radial-gradient(2.5px 14px at 12% 20%,#ecfdf5 30%,#34d399 72%,transparent 80%),radial-gradient(2.5px 16px at 44% 68%,#a7f3d0 30%,#10b981 72%,transparent 80%),radial-gradient(2.5px 14px at 78% 28%,#ecfdf5 30%,#34d399 72%,transparent 80%),radial-gradient(2px 12px at 88% 78%,#6ee7b7 35%,#059669 75%,transparent 82%);background-size:256px 256px;opacity:.48}",
      "[data-quality=\"4\"] .tv-theme-fx--matrix-green::before,[data-quality=\"5\"] .tv-theme-fx--matrix-green::before,[data-quality=\"6\"] .tv-theme-fx--matrix-green::before{content:\"\";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(2.5px 24px at 8% 16%,#fff 22%,#34d399 65%,transparent 78%),radial-gradient(3px 26px at 22% 54%,#d1fae5 25%,#10b981 68%,transparent 80%),radial-gradient(2.5px 22px at 38% 28%,#fff 22%,#34d399 65%,transparent 78%),radial-gradient(3px 28px at 54% 72%,#a7f3d0 25%,#059669 68%,transparent 80%),radial-gradient(2.5px 24px at 70% 20%,#fff 22%,#34d399 65%,transparent 78%),radial-gradient(3px 26px at 84% 60%,#d1fae5 25%,#10b981 68%,transparent 80%),radial-gradient(2px 20px at 94% 38%,#fff 25%,#6ee7b7 68%,transparent 80%);background-size:256px 256px;opacity:.68;animation:mxRain 2.8s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-fx--matrix-green,[data-quality=\"6\"] .tv-theme-fx--matrix-green{border:4px solid #34d399}",
      "[data-quality=\"5\"] .tv-theme-fx--matrix-green::after,[data-quality=\"6\"] .tv-theme-fx--matrix-green::after{content:\"\";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 20px at 15% 30%,#fff 25%,#6ee7b7 65%,transparent 78%),radial-gradient(3.5px 24px at 33% 70%,#fff 25%,#34d399 65%,transparent 78%),radial-gradient(3px 22px at 50% 18%,#fff 25%,#10b981 65%,transparent 78%),radial-gradient(3.5px 24px at 68% 64%,#fff 25%,#6ee7b7 65%,transparent 78%),radial-gradient(3px 20px at 86% 34%,#fff 25%,#34d399 65%,transparent 78%);background-size:256px 256px;opacity:.55;animation:mxFast 2.1s linear infinite}",
      "[data-quality=\"4\"].tv-theme-matrix-green::after,[data-quality=\"5\"].tv-theme-matrix-green::after,[data-quality=\"6\"].tv-theme-matrix-green::after{content:\"💊 СИСТЕМА ВЗЛОМАНА · ТЫ ИЗБРАННЫЙ! 🟢\";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#022c22,#059669,#10b981);border:2px solid #6ee7b7;color:#ecfdf5;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:mxBanner 18s ease-in-out infinite}",
      "@keyframes mxRain{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes mxFast{0%{transform:translate3d(0,-64px,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes mxBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}",
      "@keyframes mxPinDecode{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(-4px,2px,0) skewX(-16deg) scale(.86);opacity:.8}100%{transform:translate3d(0,0,0) skewX(-10deg) scale(.75);opacity:.38}}",
    ].join("\n"),
  },
  idle: {
    bgClass: "bg-gradient-to-b from-[#010804] via-[#03170b] to-[#060d18]",
    textClass: "text-emerald-300 font-mono",
    ballClass: "bg-emerald-500/20 border-2 border-emerald-400/60",
    emoji: "💊",
    phase2: "СЛЕДУЙ ЗА БЕЛЫМ ШАРОМ…",
    cta: "Ты Избранный — выбей страйк!",
  },
  standby: { color: "#34d399", rgb: "52,211,153", second: "#10b981", gradient: "from-emerald-300 via-green-400 to-emerald-600" },
  welcome: {
    title: "ПРОСНИСЬ · ДОБРО ПОЖАЛОВАТЬ В МАТРИЦУ!",
    subtitle: "Ложки нет, есть только шар · Следуй за белым кроликом!",
    badge: "💊 МАТРИЦА · КОД 01",
    borderColor: "#34d399",
    glowColor: "rgba(16,185,129,0.75)",
    emojis: ["💊", "🕶️", "🟢", "⚡"],
  },
  postGame: {
    bg: "bg-gradient-to-b from-[#010804] via-[#03170b] to-[#060d18]",
    trophy: "💊",
    title: "СИМУЛЯЦИЯ ПРОЙДЕНА!",
    subtitle: "КОД ПОБЕДЫ РАСШИФРОВАН!",
    winnerBadge: "🕶️ ИЗБРАННЫЙ",
    titleClass: "text-emerald-300 font-mono",
  },
  banners: {
    border: "#34d399",
    glow: "rgba(16,185,129,0.75)",
    badge: "💊 Матрица ULTRA+",
    anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#010804] via-[#064e3b] to-[#022c22]",
      border: "border-emerald-300",
      text: "text-emerald-100",
      font: "font-mono font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["💊", "🕶️", "🟢", "⚡", "💥"],
      DOUBLE: ["🟢", "🟢", "⚡"],
      TRIPLE: ["🕶️", "💊", "🟢", "🔥"],
      TURKEY: ["👑", "🕶️", "💊", "🟢", "⚡"],
      QUAD: ["🟢", "👑", "🕶️", "💊"],
      FIVE_PLUS: ["🚀", "🟢", "🕶️", "👑"],
      PERFECT: ["👑", "🕶️", "💊", "🏆", "🟢"],
      SPARE: ["🟢", "✨", "💊", "⚡"],
      SPLIT: ["🔀", "🟢", "🕶️"],
      FOUL: ["⚠️", "🚫", "🔴"],
      GUTTER: ["💨", "🟢", "💊"],
      MISS: ["📟", "💨", "🟢"],
      PLAYER_JOINED: ["🕶️", "💊", "🟢", "✨"],
      PLAYER_LEFT: ["👋", "🟢", "💫"],
      PLAYER_ELIMINATED: ["💀", "🔴", "🕶️"],
      PLAYER_LIFE_LOST: ["💔", "⚠️", "🟢"],
      _any: ["💊", "🟢", "🕶️"],
    },
    phrases: {
      good: [
        "НЕО: СИСТЕМА ВЗЛОМАНА, {NAME}! ТЫ ИЗБРАННЫЙ!",
        "МОРФЕУС: ОН НАЧИНАЕТ ВЕРИТЬ! ИДЕАЛЬНЫЙ КОД СТРАЙКА, {NAME}!",
        "ТРИНИТИ: {NAME} ОСТАНОВИЛ ПУЛИ И ВЫБИЛ ВСЕ 10!",
        "ПИФИЯ: Я ТАК И ЗНАЛА, ЧТО {NAME} ВЫБЬЕТ ЭТОТ СТРАЙК!",
      ],
      bad: [
        "ПИФИЯ: ЛОЖКИ НЕТ, {NAME} — ПОВТОРИ!",
        "МОРФЕУС: ПЕРЕЗАГРУЗКА МАТРИЦЫ ДЛЯ {NAME}!",
        "АГЕНТ СМИТ: СБОЙ КОДА, {NAME} — СЛЕДУЮЩИЙ БРОСОК РЕШАЮЩИЙ!",
      ],
      welcome: [
        "МОРФЕУС: НОВЫЙ ОПЕРАТОР В СЕТИ — ПРИВЕТСТВУЕМ {NAME}!",
        "БЕЛЫЙ КРОЛИК: {NAME} ПОДКЛЮЧИЛСЯ К МАТРИЦЕ!",
      ],
      farewell: [
        "ТРИНИТИ: ВЫХОД ИЗ МАТРИЦЫ ВЫПОЛНЕН · ДО ВСТРЕЧИ, {NAME}!",
        "МОРФЕУС: СЕАНС {NAME} ЗАВЕРШЁН — ОТЛИЧНЫЙ КОД!",
      ],
      eliminated: [
        "АГЕНТ СМИТ: АГЕНТЫ ПЕРЕХВАТИЛИ {NAME} — ВЫБЫВАЕТ ИЗ СИМУЛЯЦИИ!",
        "МЕРОВИНГЕН: СИМУЛЯЦИЯ ДЛЯ {NAME} ОКОНЧЕНА!",
      ],
    },
  },
  mascots: [
    {
      name: "Питер Венкман",
      role: "Лидер охотников",
      emoji: "🔫",
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23091526%22%20stroke%3D%22%2339ff14%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M22%20114%20L34%2078%20H86%20L98%20114%20Z%22%20fill%3D%22%23d6c7a9%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cline%20x1%3D%2238%22%20y1%3D%2278%22%20x2%3D%2246%22%20y2%3D%22114%22%20stroke%3D%22%231e293b%22%20stroke-width%3D%225%22%2F%3E%20%3Cline%20x1%3D%2282%22%20y1%3D%2278%22%20x2%3D%2274%22%20y2%3D%22114%22%20stroke%3D%22%231e293b%22%20stroke-width%3D%225%22%2F%3E%20%3Ccircle%20cx%3D%2280%22%20cy%3D%2294%22%20r%3D%227%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%222.5%22%2F%3E%20%3Crect%20x%3D%2244%22%20y%3D%2234%22%20width%3D%2232%22%20height%3D%2244%22%20rx%3D%2215%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222%22%2F%3E%20%3Cpath%20d%3D%22M42%2044%20C42%2022%2078%2022%2078%2044%20L73%2036%20L60%2040%20L47%2036%20Z%22%20fill%3D%22%23292524%22%2F%3E%20%3Ccircle%20cx%3D%2252%22%20cy%3D%2252%22%20r%3D%223%22%20fill%3D%22%230f172a%22%2F%3E%20%3Ccircle%20cx%3D%2268%22%20cy%3D%2252%22%20r%3D%223%22%20fill%3D%22%230f172a%22%2F%3E%20%3Cpath%20d%3D%22M51%2067%20Q61%2073%2070%2065%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%20%3Cpath%20d%3D%22M16%2090%20Q32%2082%2044%2092%22%20fill%3D%22none%22%20stroke%3D%22%23f97316%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%20%3Cpath%20d%3D%22M16%2090%20Q30%2096%2044%2088%22%20fill%3D%22none%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      anim: "bounce",
      quotes: [
        "Мы пришли, мы увидели, мы выбили страйк!",
        "Не скрещивайте лучи на дорожке!",
        "Эктоплазма чиста — кегли улетели!"
      ]
    },
    {
      name: "Рэй Стэнц",
      role: "Инженер протонов",
      emoji: "🥽",
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%230c192c%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M22%20114%20L34%2078%20H86%20L98%20114%20Z%22%20fill%3D%22%23d6c7a9%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cline%20x1%3D%2238%22%20y1%3D%2278%22%20x2%3D%2246%22%20y2%3D%22114%22%20stroke%3D%22%231e293b%22%20stroke-width%3D%225%22%2F%3E%20%3Cline%20x1%3D%2282%22%20y1%3D%2278%22%20x2%3D%2274%22%20y2%3D%22114%22%20stroke%3D%22%231e293b%22%20stroke-width%3D%225%22%2F%3E%20%3Crect%20x%3D%2244%22%20y%3D%2234%22%20width%3D%2232%22%20height%3D%2244%22%20rx%3D%2215%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222%22%2F%3E%20%3Cpath%20d%3D%22M42%2042%20C44%2024%2076%2024%2078%2042%20Z%22%20fill%3D%22%23451a03%22%2F%3E%20%3Crect%20x%3D%2242%22%20y%3D%2234%22%20width%3D%2216%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%2339ff14%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2262%22%20y%3D%2234%22%20width%3D%2216%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%2339ff14%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2252%22%20cy%3D%2254%22%20r%3D%223%22%20fill%3D%22%230f172a%22%2F%3E%20%3Ccircle%20cx%3D%2268%22%20cy%3D%2254%22%20r%3D%223%22%20fill%3D%22%230f172a%22%2F%3E%20%3Cpath%20d%3D%22M52%2067%20Q60%2074%2068%2067%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      anim: "patrol",
      quotes: [
        "Экто-сканер зашкаливает — пахнет страйком!",
        "Полная мощность протонного ранца!",
        "Ни одно привидение не устоит перед таким броском!"
      ]
    },
    {
      name: "Игон Спенглер",
      role: "Научный гений",
      emoji: "🧪",
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23091526%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M22%20114%20L34%2078%20H86%20L98%20114%20Z%22%20fill%3D%22%23d6c7a9%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cline%20x1%3D%2238%22%20y1%3D%2278%22%20x2%3D%2246%22%20y2%3D%22114%22%20stroke%3D%22%231e293b%22%20stroke-width%3D%225%22%2F%3E%20%3Cline%20x1%3D%2282%22%20y1%3D%2278%22%20x2%3D%2274%22%20y2%3D%22114%22%20stroke%3D%22%231e293b%22%20stroke-width%3D%225%22%2F%3E%20%3Crect%20x%3D%2244%22%20y%3D%2234%22%20width%3D%2232%22%20height%3D%2244%22%20rx%3D%2214%22%20fill%3D%22%23ffedd5%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222%22%2F%3E%20%3Cpath%20d%3D%22M40%2042%20C38%2014%2082%2014%2080%2042%20L74%2033%20L46%2033%20Z%22%20fill%3D%22%2378350f%22%2F%3E%20%3Ccircle%20cx%3D%2252%22%20cy%3D%2252%22%20r%3D%226.5%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3Ccircle%20cx%3D%2268%22%20cy%3D%2252%22%20r%3D%226.5%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3Cline%20x1%3D%2258.5%22%20y1%3D%2252%22%20x2%3D%2261.5%22%20y2%3D%2252%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2252%22%20cy%3D%2252%22%20r%3D%222.2%22%20fill%3D%22%230f172a%22%2F%3E%20%3Ccircle%20cx%3D%2268%22%20cy%3D%2252%22%20r%3D%222.2%22%20fill%3D%22%230f172a%22%2F%3E%20%3Cline%20x1%3D%2254%22%20y1%3D%2268%22%20x2%3D%2266%22%20y2%3D%2268%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.4%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      anim: "float",
      quotes: [
        "Вероятность страйка составляет 99.8%.",
        "Показатели ПСИ-энергии на пике!",
        "Траектория шара идеальна с точки зрения физики."
      ]
    },
    {
      name: "Уинстон Зеддмор",
      role: "Мастер ловушек",
      emoji: "⚡",
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%230c192c%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M22%20114%20L34%2078%20H86%20L98%20114%20Z%22%20fill%3D%22%23d6c7a9%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cline%20x1%3D%2238%22%20y1%3D%2278%22%20x2%3D%2246%22%20y2%3D%22114%22%20stroke%3D%22%231e293b%22%20stroke-width%3D%225%22%2F%3E%20%3Cline%20x1%3D%2282%22%20y1%3D%2278%22%20x2%3D%2274%22%20y2%3D%22114%22%20stroke%3D%22%231e293b%22%20stroke-width%3D%225%22%2F%3E%20%3Crect%20x%3D%2244%22%20y%3D%2234%22%20width%3D%2232%22%20height%3D%2244%22%20rx%3D%2215%22%20fill%3D%22%238d5524%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222%22%2F%3E%20%3Cpath%20d%3D%22M43%2040%20Q60%2024%2077%2040%20Z%22%20fill%3D%22%23090d16%22%2F%3E%20%3Ccircle%20cx%3D%2252%22%20cy%3D%2252%22%20r%3D%223%22%20fill%3D%22%23090d16%22%2F%3E%20%3Ccircle%20cx%3D%2268%22%20cy%3D%2252%22%20r%3D%223%22%20fill%3D%22%23090d16%22%2F%3E%20%3Cpath%20d%3D%22M51%2062%20Q60%2059%2069%2062%22%20fill%3D%22none%22%20stroke%3D%22%23090d16%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3Cpath%20d%3D%22M51%2068%20Q60%2075%2069%2068%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.4%22%20stroke-linecap%3D%22round%22%2F%3E%20%3Crect%20x%3D%2244%22%20y%3D%2292%22%20width%3D%2232%22%20height%3D%2212%22%20rx%3D%222%22%20fill%3D%22%23facc15%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222%22%2F%3E%20%3Cline%20x1%3D%2250%22%20y1%3D%2292%22%20x2%3D%2254%22%20y2%3D%22104%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%2F%3E%20%3Cline%20x1%3D%2260%22%20y1%3D%2292%22%20x2%3D%2264%22%20y2%3D%22104%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%2F%3E%20%3Cline%20x1%3D%2270%22%20y1%3D%2292%22%20x2%3D%2274%22%20y2%3D%22104%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%2F%3E%20%3C%2Fsvg%3E",
      anim: "salute",
      quotes: [
        "Ловушка открыта — все десять кеглей внутри!",
        "Если на дорожке призраки — звоните нам!",
        "Отличная работа, команда!"
      ]
    },
    {
      name: "Лизун",
      role: "Эктоплазменный гость",
      emoji: "👻",
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23052e16%22%20stroke%3D%22%2339ff14%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M30%2092%20C24%2062%2034%2026%2060%2026%20C86%2026%2096%2062%2090%2092%20C84%20104%2072%2096%2060%20102%20C48%2096%2036%20104%2030%2092%20Z%22%20fill%3D%22%234ade80%22%20stroke%3D%22%2315803d%22%20stroke-width%3D%223%22%2F%3E%20%3Ccircle%20cx%3D%2248%22%20cy%3D%2246%22%20r%3D%227%22%20fill%3D%22%23fef08a%22%20stroke%3D%22%2315803d%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2272%22%20cy%3D%2246%22%20r%3D%227%22%20fill%3D%22%23fef08a%22%20stroke%3D%22%2315803d%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2246%22%20r%3D%223%22%20fill%3D%22%23dc2626%22%2F%3E%20%3Ccircle%20cx%3D%2271%22%20cy%3D%2246%22%20r%3D%223%22%20fill%3D%22%23dc2626%22%2F%3E%20%3Cellipse%20cx%3D%2260%22%20cy%3D%2272%22%20rx%3D%2220%22%20ry%3D%2215%22%20fill%3D%22%237f1d1d%22%20stroke%3D%22%2315803d%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M50%2076%20Q60%2092%2070%2076%20Z%22%20fill%3D%22%23fb7185%22%2F%3E%20%3Crect%20x%3D%2248%22%20y%3D%2258%22%20width%3D%225%22%20height%3D%225%22%20rx%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%20%3Crect%20x%3D%2267%22%20y%3D%2258%22%20width%3D%225%22%20height%3D%225%22%20rx%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%20%3C%2Fsvg%3E",
      anim: "wobble",
      quotes: [
        "Бууу! Слизень одобряет этот бросок!",
        "Больше слизи, больше кеглей!",
        "Ням-ням, страйк на десерт!"
      ]
    },
    {
      name: "Зефирный человек",
      role: "Сладкий титан",
      emoji: "🧁",
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M22%20114%20C26%2084%2094%2084%2098%20114%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%23cbd5e1%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2236%2C86%2060%2C104%2084%2C86%2076%2C78%2060%2C92%2044%2C78%22%20fill%3D%22%232563eb%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.5%22%2F%3E%20%3Cpolygon%20points%3D%2250%2C94%2060%2C100%2050%2C106%22%20fill%3D%22%23ef4444%22%2F%3E%20%3Cpolygon%20points%3D%2270%2C94%2060%2C100%2070%2C106%22%20fill%3D%22%23ef4444%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2258%22%20r%3D%2224%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%23cbd5e1%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cellipse%20cx%3D%2260%22%20cy%3D%2234%22%20rx%3D%2222%22%20ry%3D%228%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%232563eb%22%20stroke-width%3D%222.5%22%2F%3E%20%3Crect%20x%3D%2244%22%20y%3D%2234%22%20width%3D%2232%22%20height%3D%226%22%20fill%3D%22%232563eb%22%2F%3E%20%3Crect%20x%3D%2253%22%20y%3D%2229%22%20width%3D%2214%22%20height%3D%225%22%20fill%3D%22%23ef4444%22%2F%3E%20%3Ccircle%20cx%3D%2251%22%20cy%3D%2254%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%20%3Ccircle%20cx%3D%2269%22%20cy%3D%2254%22%20r%3D%223.2%22%20fill%3D%22%230f172a%22%2F%3E%20%3Cpath%20d%3D%22M48%2064%20Q60%2076%2072%2064%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222%22%2F%3E%20%3C%2Fsvg%3E",
      anim: "pulse",
      quotes: [
        "Тяжёлый шар — как шаг Зефирного гиганта!",
        "Сладкая победа на дорожке!",
        "Никакой пощады для кеглей!"
      ]
    }
  ],
  ballIndicator: {
    style: "matrix-code",
    custom: {
      frameBg: "bg-[#021208]/95",
      frameBorder: "border-emerald-400",
      closedCls: "bg-emerald-500/30 border-emerald-300 text-emerald-100 scale-105",
      missCls: "bg-slate-950 border-red-700 text-red-400",
      aimCls: "bg-emerald-950 border-emerald-300 text-emerald-200 animate-pulse",
      readyCls: "bg-[#010804] border-emerald-500/40 text-emerald-300/50",
      bonusCls: "bg-gradient-to-br from-emerald-400 to-lime-300 border-white text-slate-950 scale-105",
      closedIcon: "🟢",
      missIcon: "🔴",
      aimIcon: "🎯",
      ball1Icon: "💊",
      ball2Icon: "🟢",
      bonusIcon: "🕶️",
      label: "💊 CODE",
      labelColor: "text-emerald-300",
      shape: "rounded-none",
    },
  },
  pinDeck: {
    standFill: "#ecfdf5",
    standStroke: "#34d399",
    stripeColor: "#059669",
    numberColor: "#022c22",
    fallenFill: "#022c22",
    fallenStroke: "#10b981",
    fallenNumberColor: "#6ee7b7",
    deckBorder: "rgba(52,211,153,0.6)",
    deckGlow: "linear-gradient(to bottom, rgba(16,185,129,0.28), rgba(52,211,153,0.38))",
    strikeText: "💊 СИСТЕМА ВЗЛОМАНА!",
    fallEffect: "glitch",
  },
  audio: {
    leadWave: "sawtooth",
    subWave: "sine",
    fx: "matrix_blip",
    reverbMix: 0.22,
    rhythmStyle: "synth",
    tempoBpm: 128,
    scale: Array.of(220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 659.25),
    strikeJingle: {
      notes: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 659.25],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.32],
      wave: "sawtooth",
      subWave: "sine",
    },
    welcomeJingle: {
      notes: [220.0, 261.63, 329.63, 293.66, 261.63, 246.94, 220.0, 196.0, 220.0, 329.63, 392.0, 349.23, 329.63, 293.66, 261.63, 246.94, 220.0, 261.63, 329.63, 440.0, 392.0, 349.23, 329.63, 293.66, 261.63, 329.63, 440.0, 523.25, 659.25, 523.25, 659.25, 659.25],
      durs: [0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.45],
      wave: "sawtooth",
    },
    missJingle: {
      notes: [329.63, 293.66, 261.63, 220.0, 164.81],
      durs: [0.11, 0.11, 0.11, 0.11, 0.28],
      wave: "sine",
    },
    bgLoop: {
      notes: [220.0, 261.63, 329.63, 293.66, 261.63, 246.94, 220.0, 196.0, 220.0, 329.63, 392.0, 349.23, 329.63, 293.66, 261.63, 246.94],
      bass: [110.0, 130.81, 164.81, 146.83, 130.81, 123.47, 110.0, 98.0, 110.0, 164.81, 196.0, 174.62, 164.81, 146.83, 130.81, 123.47],
      stepMs: 180,
      wave: "sawtooth",
    },
    sfx: {
      strike: "matrix-green_strike",
      spare: "matrix-green_spare",
      miss: "matrix-green_miss",
      foul: "matrix-green_foul",
    },
  },
};
export default matrix_green_theme;
