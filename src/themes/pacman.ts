/**
 * Тема: Pac-Man (pacman) — АРКАДНЫЙ ЛАБИРИНТ
 * Все 11 компонентов самодостаточны внутри этого файла:
 * 8 персонажей аркады с векторными портретами, лабиринт и точки-энерджайзеры,
 * полные реплики всех 16 событий, индикатор pacman-maze и ретро-звук.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

export const PACMAN_CAST: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  pacman: {
    name: "Пак-Ман",
    role: "Герой лабиринта",
    emoji: "🟡",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#05081c" stroke="#2563eb" stroke-width="4"/>
      <path d="M60 60 L96 36 A42 42 0 1 0 96 84 Z" fill="#facc15" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="62" cy="36" r="5" fill="#0f172a"/>
      <circle cx="96" cy="60" r="5" fill="#fef9c3"/>
      <circle cx="108" cy="60" r="4" fill="#fde047"/>
    </svg>`),
  },
  mspacman: {
    name: "Мисс Пак-Ман",
    role: "Королева аркады",
    emoji: "🎀",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#05081c" stroke="#f472b6" stroke-width="4"/>
      <path d="M60 60 L96 36 A42 42 0 1 0 96 84 Z" fill="#facc15" stroke="#0f172a" stroke-width="2.5"/>
      <polygon points="44,18 56,26 44,32" fill="#ef4444" stroke="#0f172a" stroke-width="2"/>
      <polygon points="66,18 56,26 66,32" fill="#ef4444" stroke="#0f172a" stroke-width="2"/>
      <circle cx="56" cy="26" r="3.5" fill="#38bdf8"/>
      <circle cx="64" cy="38" r="5" fill="#0f172a"/>
      <circle cx="88" cy="76" r="4" fill="#ef4444"/>
    </svg>`),
  },
  blinky: {
    name: "Блинки",
    role: "Красный призрак",
    emoji: "👻",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#05081c" stroke="#ef4444" stroke-width="4"/>
      <path d="M28 96 L28 54 C28 32 92 32 92 54 L92 96 L81 86 L70 96 L60 86 L50 96 L39 86 Z" fill="#ef4444" stroke="#0f172a" stroke-width="2.5"/>
      <ellipse cx="48" cy="54" rx="8" ry="10" fill="#ffffff"/>
      <ellipse cx="72" cy="54" rx="8" ry="10" fill="#ffffff"/>
      <circle cx="51" cy="54" r="4" fill="#1d4ed8"/>
      <circle cx="75" cy="54" r="4" fill="#1d4ed8"/>
    </svg>`),
  },
  pinky: {
    name: "Пинки",
    role: "Розовый стратег",
    emoji: "🌸",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#05081c" stroke="#f472b6" stroke-width="4"/>
      <path d="M28 96 L28 54 C28 32 92 32 92 54 L92 96 L81 86 L70 96 L60 86 L50 96 L39 86 Z" fill="#f472b6" stroke="#0f172a" stroke-width="2.5"/>
      <ellipse cx="48" cy="54" rx="8" ry="10" fill="#ffffff"/>
      <ellipse cx="72" cy="54" rx="8" ry="10" fill="#ffffff"/>
      <circle cx="46" cy="54" r="4" fill="#1d4ed8"/>
      <circle cx="70" cy="54" r="4" fill="#1d4ed8"/>
    </svg>`),
  },
  inky: {
    name: "Инки",
    role: "Голубой фантом",
    emoji: "💎",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#05081c" stroke="#38bdf8" stroke-width="4"/>
      <path d="M28 96 L28 54 C28 32 92 32 92 54 L92 96 L81 86 L70 96 L60 86 L50 96 L39 86 Z" fill="#38bdf8" stroke="#0f172a" stroke-width="2.5"/>
      <ellipse cx="48" cy="54" rx="8" ry="10" fill="#ffffff"/>
      <ellipse cx="72" cy="54" rx="8" ry="10" fill="#ffffff"/>
      <circle cx="48" cy="50" r="4" fill="#1d4ed8"/>
      <circle cx="72" cy="50" r="4" fill="#1d4ed8"/>
    </svg>`),
  },
  clyde: {
    name: "Клайд",
    role: "Оранжевый призрак",
    emoji: "🍊",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#05081c" stroke="#fb923c" stroke-width="4"/>
      <path d="M28 96 L28 54 C28 32 92 32 92 54 L92 96 L81 86 L70 96 L60 86 L50 96 L39 86 Z" fill="#fb923c" stroke="#0f172a" stroke-width="2.5"/>
      <ellipse cx="48" cy="54" rx="8" ry="10" fill="#ffffff"/>
      <ellipse cx="72" cy="54" rx="8" ry="10" fill="#ffffff"/>
      <circle cx="48" cy="58" r="4" fill="#1d4ed8"/>
      <circle cx="72" cy="58" r="4" fill="#1d4ed8"/>
    </svg>`),
  },
  frightened: {
    name: "Синий Призрак",
    role: "Режим энерджайзера",
    emoji: "💙",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#05081c" stroke="#60a5fa" stroke-width="4"/>
      <path d="M28 96 L28 54 C28 32 92 32 92 54 L92 96 L81 86 L70 96 L60 86 L50 96 L39 86 Z" fill="#2563eb" stroke="#93c5fd" stroke-width="2.5"/>
      <circle cx="48" cy="52" r="4" fill="#fef08a"/>
      <circle cx="72" cy="52" r="4" fill="#fef08a"/>
      <path d="M38 72 L45 67 L52 72 L60 67 L68 72 L75 67 L82 72" fill="none" stroke="#fef08a" stroke-width="3" stroke-linecap="round"/>
    </svg>`),
  },
  cherry: {
    name: "Бонусная Вишенка",
    role: "Джекпот +1000",
    emoji: "🍒",
    avatar: svgUri(`<svg xmlns="http://w3.org viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#05081c" stroke="#facc15" stroke-width="4"/>
      <path d="M46 74 Q56 42 78 28" fill="none" stroke="#22c55e" stroke-width="4" stroke-linecap="round"/>
      <path d="M74 80 Q76 48 78 28" fill="none" stroke="#22c55e" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="82" cy="28" rx="10" ry="5" fill="#4ade80" transform="rotate(-20 82 28)"/>
      <circle cx="44" cy="78" r="16" fill="#ef4444" stroke="#ffffff" stroke-width="2"/>
      <circle cx="74" cy="82" r="16" fill="#dc2626" stroke="#ffffff" stroke-width="2"/>
      <circle cx="39" cy="73" r="4" fill="#ffffff"/>
      <circle cx="69" cy="77" r="4" fill="#ffffff"/>
    </svg>`),
  },
};

const pacman_theme: ThemePlugin = {
  id: "pacman",
  name: "Pac-Man",
  category: "games",
  genre: "Ретро-аркада",
  styleLabel: "ULTRA+",
  emoji: "🟡",
  previewBg: "linear-gradient(135deg,#000 0%,#1d4ed8 65%,#facc15 100%)",

  board: {
    bg: "bg-black",
    headerBg: "bg-[#05081c]/95 text-white border-b-2 border-[#2563eb]",
    accent: "bg-[#facc15]",
    accentText: "text-[#facc15]",
    cardBg: "bg-[#05081c]/90",
    cardBorder: "border-[#2563eb] border-2",
    textPrimary: "text-white",
    textSecondary: "text-[#60a5fa]",
    tableHeaderBg: "bg-[#1d4ed8]/30",
    tableRowHover: "hover:bg-[#1d4ed8]/20",
    tableRowActive: "bg-[#facc15]/20 border-l-4 border-[#2563eb]",
    timerBg: "bg-[#2563eb]",
    timerBorder: "border-[#facc15]",
    timerText: "text-[#facc15]",
    tickerBg: "bg-[#05081c]",
    tickerText: "text-[#facc15]",
    glowColor: "rgba(37,99,235,0.28)",
    fontFamily: "font-mono uppercase",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--pacman",
    customCss: [
      ".tv-theme-fx--pacman{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}",
      "[data-quality=\"1\"] .tv-theme-fx--pacman{display:none!important}",
      "[data-quality=\"2\"] .tv-theme-fx--pacman{border:3px solid #2563eb8c}",
      "[data-quality=\"3\"] .tv-theme-fx--pacman{border:3px solid #facc15a6;background-image:radial-gradient(circle 3px at 18% 24%,#fde047 70%,transparent 80%),radial-gradient(circle 3px at 42% 24%,#fde047 70%,transparent 80%),radial-gradient(circle 3px at 66% 24%,#fde047 70%,transparent 80%),radial-gradient(circle 3px at 90% 24%,#fde047 70%,transparent 80%),linear-gradient(90deg,rgba(37,99,235,.20) 2px,transparent 2px),linear-gradient(rgba(37,99,235,.20) 2px,transparent 2px);background-size:256px 256px;opacity:.45}",
      "[data-quality=\"4\"] .tv-theme-fx--pacman,[data-quality=\"5\"] .tv-theme-fx--pacman,[data-quality=\"6\"] .tv-theme-fx--pacman{border:3px solid #facc15d9;background-image:radial-gradient(circle 4px at 14% 22%,#fef9c3 62%,#fde047 76%,transparent 84%),radial-gradient(circle 4px at 38% 22%,#fef9c3 62%,#fde047 76%,transparent 84%),radial-gradient(circle 4px at 62% 22%,#fef9c3 62%,#fde047 76%,transparent 84%),radial-gradient(circle 4px at 86% 22%,#fef9c3 62%,#fde047 76%,transparent 84%),linear-gradient(90deg,rgba(37,99,235,.26) 2px,transparent 2px),linear-gradient(rgba(37,99,235,.26) 2px,transparent 2px);background-size:256px 256px;opacity:.5}",
      "[data-quality=\"4\"] .tv-theme-fx--pacman::before,[data-quality=\"5\"] .tv-theme-fx--pacman::before,[data-quality=\"6\"] .tv-theme-fx--pacman::before{content:\"\";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 4px at 8% 30%,#fff 55%,#fde047 72%,transparent 82%),radial-gradient(circle 4px at 24% 30%,#fff 55%,#fde047 72%,transparent 82%),radial-gradient(circle 4px at 40% 30%,#fff 55%,#fde047 72%,transparent 82%),radial-gradient(circle 4px at 56% 30%,#fff 55%,#fde047 72%,transparent 82%),radial-gradient(circle 4px at 72% 30%,#fff 55%,#fde047 72%,transparent 82%),radial-gradient(circle 4px at 88% 30%,#fff 55%,#fde047 72%,transparent 82%);background-size:256px 256px;opacity:.62;animation:pacA 3.6s linear infinite}",
      "[data-quality=\"5\"] .tv-theme-fx--pacman,[data-quality=\"6\"] .tv-theme-fx--pacman{border:4px solid #facc15}",
      "[data-quality=\"5\"] .tv-theme-fx--pacman::after,[data-quality=\"6\"] .tv-theme-fx--pacman::after{content:\"\";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(9px 10px at 16% 62%,#f43f5e 72%,transparent 84%),radial-gradient(9px 10px at 36% 74%,#38bdf8 72%,transparent 84%),radial-gradient(9px 10px at 56% 60%,#fb923c 72%,transparent 84%),radial-gradient(9px 10px at 76% 76%,#f472b6 72%,transparent 84%),radial-gradient(9px 10px at 92% 64%,#a78bfa 72%,transparent 84%);background-size:256px 256px;opacity:.52;animation:pacB 5.4s ease-in-out infinite alternate}",
      "[data-quality=\"4\"].tv-theme-pacman::after,[data-quality=\"5\"].tv-theme-pacman::after,[data-quality=\"6\"].tv-theme-pacman::after{content:\"🟡 WAKA-WAKA · STAGE CLEAR! 🍒\";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:6px;background:linear-gradient(90deg,#05081c,#1d4ed8,#b45309);border:2px solid #facc15;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:pacBanner 18s ease-in-out infinite}",
      "@keyframes pacA{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}",
      "@keyframes pacB{0%{transform:translate3d(-28px,0,0)}100%{transform:translate3d(28px,0,0)}}",
      "@keyframes pacBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}",
    ].join("\n"),
  },

  idle: {
    bgClass: "bg-black",
    textClass: "text-[#facc15]",
    ballClass: "bg-white/15 border-2 border-current",
    emoji: "🟡",
    phase2: "ПРИГОТОВЬСЯ! ИГРОК 1 — ДОРОЖКА ЖДЁТ!",
    cta: "Съешь все кегли в лабиринте!",
  },

  standby: {
    color: "#facc15",
    rgb: "250,204,21",
    second: "#2563eb",
    gradient: "from-yellow-300 via-amber-400 to-blue-600",
  },

  welcome: {
    title: "READY PLAYER 1! УРОВЕНЬ НАЧАЛСЯ!",
    subtitle: "Собери все кегли в лабиринте и обойди призраков!",
    badge: "🟡 PAC-MAN · ARCADE",
    borderColor: "#facc15",
    glowColor: "rgba(250,204,21,0.8)",
    emojis: ["🟡", "🍒", "👻", "⭐"],
  },

  postGame: {
    bg: "bg-black",
    trophy: "🟡",
    title: "НОВЫЙ РЕКОРД! УРОВЕНЬ ПРОЙДЕН!",
    subtitle: "ВСЕ ПРИЗРАКИ ПОВЕРЖЕНЫ!",
    winnerBadge: "🟡 PAC-MASTER",
    titleClass: "text-[#facc15]",
  },

  banners: {
    border: "#facc15",
    glow: "rgba(250,204,21,0.8)",
    badge: "🟡 Pac-Man · ARCADE",
    anim: "spark",
    bannerStyle: {
      bg: "rgba(5, 8, 28, 0.95)",
      border: "#facc15",
      text: "#fef08a",
      font: "font-mono font-black",
    },
    emojis: {
      STRIKE: ["🟡", "🍒", "👻", "⭐"],
      DOUBLE: ["🟡", "🟡", "🍒", "✨"],
      TRIPLE: ["🔥", "🟡", "🍒", "🏆"],
      TURKEY: ["👑", "🟡", "🍒", "🏆"],
      QUAD: ["💎", "🟡", "🍒", "👑"],
      FIVE_PLUS: ["👑", "💎", "🟡", "⚡"],
      PERFECT: ["👑", "💎", "🟡", "🌟"],
      SPARE: ["🍒", "🟡", "✨"],
      SPLIT: ["🔀", "👻", "⚡"],
      FOUL: ["⚠️", "🚫", "👻"],
      GUTTER: ["👻", "💨", "🟡"],
      MISS: ["👻", "💔", "🟡"],
      PLAYER_JOINED: ["🟡", "🍒", "🕹️", "✨"],
      PLAYER_LEFT: ["👋", "👻", "🟡"],
      PLAYER_ELIMINATED: ["💀", "👻", "🟡"],
      PLAYER_LIFE_LOST: ["💔", "👻", "⚠️"],
      _any: ["🟡", "👻", "🍒"],
    },
    phrases: {
      good: [
        "ПАК-МАН: ВАКА-ВАКА-ВАКА! {NAME} СЪЕЛ ВСЕ 10 КЕГЛЕЙ ЗА РАЗ!",
        "БОНУСНАЯ ВИШЕНКА: +1000 БОНУСНЫХ ОЧКОВ ДЛЯ {NAME}!",
        "МИСС ПАК-МАН: БЛЕСТЯЩИЙ ПРОХОД ПО ЛАБИРИНТУ ОТ {NAME}!",
        "СИНИЙ ПРИЗРАК: О НЕТ, {NAME} АКТИВИРОВАЛ ЭНЕРДЖАЙЗЕР — СПАСАЙТЕСЬ!",
      ],
      bad: [
        "БЛИНКИ: ХА-ХА! ПРИЗРАК ПЕРЕКРЫЛ ДОРОГУ {NAME}!",
        "ПИНКИ: ЗАСАДА НА КРАЮ ЖЁЛОБА СРАБОТАЛА ПРОТИВ {NAME}!",
        "КЛАЙД: ОЙ, {NAME}, ПОХОЖЕ ТЫ ПОВЕРНУЛ НЕ В ТОТ КОРИДОР!",
        "ИНКИ: ПОТЕРЯЛ ЖИЗНЬ? ЖМИ START И ПРОДОЛЖАЙ, {NAME}!",
      ],
      welcome: [
        "ПАК-МАН: INSERT COIN! ДОБРО ПОЖАЛОВАТЬ В ЛАБИРИНТ, {NAME}!",
        "МИСС ПАК-МАН: READY PLAYER {NAME}! УРОВЕНЬ НАЧИНАЕТСЯ!",
        "БОНУСНАЯ ВИШЕНКА: НОВЫЙ ИГРОК {NAME} ВЫШЕЛ НА СТАРТ!",
      ],
      farewell: [
        "ПАК-МАН: GAME OVER — ОТЛИЧНЫЙ СЧЁТ В ТАБЛИЦЕ РЕКОРДОВ, {NAME}!",
        "МИСС ПАК-МАН: ДО НОВОЙ ВСТРЕЧИ В АРКАДЕ, {NAME}!",
        "КЛАЙД: СПАСИБО ЗА ИГРУ, {NAME}! ЖДЁМ НА СЛЕДУЮЩЕМ УРОВНЕ!",
      ],
      eliminated: [
        "БЛИНКИ: ПРИЗРАКИ НАСТИГЛИ {NAME} В ФИНАЛЬНОМ КОРИДОРЕ!",
        "СИНИЙ ПРИЗРАК: УРОВЕНЬ ЗАВЕРШЁН ДЛЯ {NAME}!",
      ],
    },
  },

  mascots: [
    { name: "Пакман", role: "Охотник", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%231e1b4b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M64%2C64%20L102%2C42%20A42%2C42%200%201%2C0%20102%2C86%20Z%22%20fill%3D%22%23facc15%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.8%22%2F%3E%3Ccircle%20cx%3D%2258%22%20cy%3D%2244%22%20r%3D%225%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2242%22%20r%3D%221.8%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🟡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Бинки", role: "Красный Призрак", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23450a0a%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M36%2052%20C36%2026%2092%2026%2092%2052%20C92%2074%2076%2088%2064%2088%20C52%2088%2036%2074%2036%2052%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%232563eb%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%232563eb%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "👻", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Инки", role: "Голубой Призрак", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23083344%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2306b6d4%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M36%2052%20C36%2026%2092%2026%2092%2052%20C92%2074%2076%2088%2064%2088%20C52%2088%2036%2074%2036%2052%20Z%22%20fill%3D%22%2322d3ee%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%231d4ed8%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%231d4ed8%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "💎", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Клайд", role: "Оранжевый Призрак", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23431407%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23fb923c%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23fb923c%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%23f97316%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M36%2052%20C36%2026%2092%2026%2092%2052%20C92%2074%2076%2088%2064%2088%20C52%2088%2036%2074%2036%2052%20Z%22%20fill%3D%22%23fb923c%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225.5%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2254%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%231d4ed8%22%2F%3E%3Ccircle%20cx%3D%2276%22%20cy%3D%2255%22%20r%3D%222.8%22%20fill%3D%22%231d4ed8%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%2254%22%20r%3D%221%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🍊", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],

  ballIndicator: {
    style: "pacman-maze",
    custom: {
      frameBg: "bg-black/95",
      frameBorder: "border-[#2563eb]",
      closedCls: "bg-[#facc15] border-white text-black scale-105",
      missCls: "bg-[#05081c] border-[#f43f5e] text-[#fda4af]",
      aimCls: "bg-[#2563eb] border-[#facc15] text-white animate-pulse",
      readyCls: "bg-black border-[#2563eb]/40 text-[#60a5fa]/50",
      closedIcon: "🍒",
      missIcon: "👻",
      aimIcon: "🟡",
      ball1Icon: "🟡",
      ball2Icon: "🍒",
      label: "🟡 WAKA",
      labelColor: "text-[#facc15]",
      shape: "rounded-full",
    },
  },

  pinDeck: {
    standFill: "#fef9c3",
    standStroke: "#2563eb",
    stripeColor: "#facc15",
    numberColor: "#05081c",
    fallenFill: "#05081c",
    fallenStroke: "#1d4ed8",
    fallenNumberColor: "#60a5fa",
    deckBorder: "border-[#2563eb]",
    deckGlow: "rgba(37,99,235,0.5)",
    strikeText: "🟡 WAKA-WAKA STRIKE!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "square",
    subWave: "triangle",
    fx: "pacman_waka",
    reverbMix: 0.22,
    rhythmStyle: "arcade",
    tempoBpm: 140,
    scale: Array.of(493.88, 987.77, 739.99, 622.25, 987.77, 739.99, 622.25, 1046.5),
    strikeJingle: {
      notes: [493.88, 987.77, 739.99, 622.25, 987.77, 739.99, 622.25, 1046.5],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.32],
      wave: "square",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [493.88, 987.77, 739.99, 622.25, 987.77, 739.99, 622.25, 0, 523.25, 1046.5, 783.99, 659.25, 1046.5, 783.99, 659.25, 0, 493.88, 987.77, 739.99, 622.25, 987.77, 739.99, 622.25, 0, 622.25, 659.25, 698.46, 739.99, 783.99, 880.0, 987.77, 1046.5],
      durs: [0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.165, 0.45],
      wave: "square",
    },
    missJingle: {
      notes: [622.25, 587.33, 554.37, 523.25, 493.88, 329.63],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.28],
      wave: "triangle",
    },
    bgLoop: {
      notes: [493.88, 987.77, 739.99, 622.25, 987.77, 739.99, 622.25, 0, 523.25, 1046.5, 783.99, 659.25, 1046.5, 783.99, 659.25, 0],
      bass: [246.94, 493.88, 370.0, 311.12, 493.88, 370.0, 311.12, 0, 261.62, 523.25, 392.0, 329.62, 523.25, 392.0, 329.62, 0],
      stepMs: 165,
      wave: "square",
    },
    sfx: {
      strike: "pacman_strike",
      spare: "pacman_spare",
      miss: "pacman_miss",
      foul: "pacman_foul",
    },
  },
};

export default pacman_theme;
