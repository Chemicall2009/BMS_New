/**
 * ═══ ТЕМА BoWSys v5.33+ · «Марио» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 * 8 персонажей Грибного королевства с векторными портретами, золотые монетки,
 * 8-битные джинглы и фоновая музыка прямо в блоке audio, пиндек и индикатор шаров.
 */
import type { ThemePlugin } from "./types";

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

export const MARIO_CAST: Record<string, { name: string; role: string; emoji: string; avatar: string }> = {
  mario: {
    name: "Марио",
    role: "Супер-герой",
    emoji: "🍄",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1d4ed8" stroke="#facc15" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#dc2626" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="44" y="82" width="32" height="30" fill="#2563eb"/>
      <circle cx="48" cy="90" r="3.5" fill="#facc15"/>
      <circle cx="72" cy="90" r="3.5" fill="#facc15"/>
      <rect x="44" y="38" width="32" height="42" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M36 40 C38 20 82 20 84 40 Z" fill="#dc2626" stroke="#0f172a" stroke-width="2"/>
      <circle cx="60" cy="30" r="7" fill="#ffffff"/>
      <text x="60" y="34" text-anchor="middle" font-size="11" font-weight="900" fill="#dc2626" font-family="sans-serif">M</text>
      <circle cx="52" cy="52" r="3" fill="#0f172a"/>
      <circle cx="68" cy="52" r="3" fill="#0f172a"/>
      <ellipse cx="60" cy="60" rx="7" ry="5" fill="#fdba74" stroke="#0f172a" stroke-width="1.5"/>
      <path d="M46 66 Q60 72 74 66" fill="none" stroke="#451a03" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`),
  },
  luigi: {
    name: "Луиджи",
    role: "Зелёный чемпион",
    emoji: "💚",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#064e3b" stroke="#4ade80" stroke-width="4"/>
      <path d="M28 112 L36 82 L84 82 L92 112 Z" fill="#16a34a" stroke="#0f172a" stroke-width="2.5"/>
      <rect x="44" y="82" width="32" height="30" fill="#1d4ed8"/>
      <rect x="45" y="36" width="30" height="44" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M36 38 C38 18 82 18 84 38 Z" fill="#16a34a" stroke="#0f172a" stroke-width="2"/>
      <circle cx="60" cy="28" r="7" fill="#ffffff"/>
      <text x="60" y="32" text-anchor="middle" font-size="11" font-weight="900" fill="#16a34a" font-family="sans-serif">L</text>
      <circle cx="52" cy="50" r="3" fill="#0f172a"/>
      <circle cx="68" cy="50" r="3" fill="#0f172a"/>
      <path d="M48 65 Q60 70 72 65" fill="none" stroke="#451a03" stroke-width="4" stroke-linecap="round"/>
    </svg>`),
  },
  peach: {
    name: "Принцесса Пич",
    role: "Королева страйков",
    emoji: "👑",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#831843" stroke="#f472b6" stroke-width="4"/>
      <path d="M26 112 L36 80 L84 80 L94 112 Z" fill="#f472b6" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M34 74 C34 28 86 28 86 74 Z" fill="#facc15" stroke="#b45309" stroke-width="2"/>
      <rect x="45" y="38" width="30" height="40" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <polygon points="48,26 54,16 60,24 66,16 72,26" fill="#facc15" stroke="#0f172a" stroke-width="1.8"/>
      <circle cx="53" cy="52" r="3.5" fill="#0284c7"/>
      <circle cx="67" cy="52" r="3.5" fill="#0284c7"/>
      <path d="M53 67 Q60 72 67 67" fill="none" stroke="#e11d48" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  bowser: {
    name: "Боузер",
    role: "Король Купа",
    emoji: "🔥",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#450a0a" stroke="#f97316" stroke-width="4"/>
      <polygon points="34,42 22,26 42,32" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>
      <polygon points="86,42 98,26 78,32" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>
      <ellipse cx="60" cy="62" rx="30" ry="26" fill="#16a34a" stroke="#0f172a" stroke-width="2.5"/>
      <ellipse cx="60" cy="70" rx="24" ry="16" fill="#fde68a" stroke="#0f172a" stroke-width="2"/>
      <path d="M44 36 L60 22 L76 36 Z" fill="#dc2626"/>
      <circle cx="50" cy="50" r="4.5" fill="#ef4444"/>
      <circle cx="70" cy="50" r="4.5" fill="#ef4444"/>
      <path d="M46 72 Q60 66 74 72" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>
    </svg>`),
  },
  yoshi: {
    name: "Йоши",
    role: "Верный динозаврик",
    emoji: "🦖",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#14532d" stroke="#86efac" stroke-width="4"/>
      <ellipse cx="60" cy="68" rx="28" ry="22" fill="#22c55e" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="50" cy="44" r="10" fill="#22c55e" stroke="#0f172a" stroke-width="2"/>
      <circle cx="70" cy="44" r="10" fill="#22c55e" stroke="#0f172a" stroke-width="2"/>
      <circle cx="50" cy="44" r="5" fill="#ffffff"/>
      <circle cx="70" cy="44" r="5" fill="#ffffff"/>
      <circle cx="51" cy="44" r="2.2" fill="#0f172a"/>
      <circle cx="69" cy="44" r="2.2" fill="#0f172a"/>
      <path d="M46 72 Q60 82 74 72" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  toad: {
    name: "Тоад",
    role: "Хранитель монеток",
    emoji: "🍄",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1e3a8a" stroke="#ffffff" stroke-width="4"/>
      <ellipse cx="60" cy="42" rx="34" ry="22" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="60" cy="36" r="10" fill="#ef4444"/>
      <circle cx="36" cy="44" r="7" fill="#ef4444"/>
      <circle cx="84" cy="44" r="7" fill="#ef4444"/>
      <rect x="44" y="54" width="32" height="32" rx="14" fill="#fed7aa" stroke="#0f172a" stroke-width="2.5"/>
      <circle cx="53" cy="66" r="3" fill="#0f172a"/>
      <circle cx="67" cy="66" r="3" fill="#0f172a"/>
      <path d="M53 76 Q60 82 67 76" fill="none" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`),
  },
  dk: {
    name: "Донки Конг",
    role: "Богатырь арены",
    emoji: "🦍",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#422006" stroke="#facc15" stroke-width="4"/>
      <ellipse cx="60" cy="62" rx="30" ry="28" fill="#78350f" stroke="#0f172a" stroke-width="2.5"/>
      <ellipse cx="60" cy="68" rx="22" ry="16" fill="#fde68a" stroke="#0f172a" stroke-width="2"/>
      <polygon points="56,88 64,88 62,108 58,108" fill="#dc2626"/>
      <circle cx="51" cy="50" r="4" fill="#ffffff"/>
      <circle cx="69" cy="50" r="4" fill="#ffffff"/>
      <circle cx="51" cy="50" r="2" fill="#0f172a"/>
      <circle cx="69" cy="50" r="2" fill="#0f172a"/>
      <path d="M48 70 Q60 78 72 70" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`),
  },
  star: {
    name: "Супер-Звезда",
    role: "Режим неуязвимости",
    emoji: "⭐",
    avatar: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="#1e1b4b" stroke="#fde047" stroke-width="4"/>
      <polygon points="60,18 72,46 102,48 79,68 86,98 60,82 34,98 41,68 18,48 48,46" fill="#facc15" stroke="#ffffff" stroke-width="2.5"/>
      <rect x="52" y="52" width="4" height="12" rx="2" fill="#0f172a"/>
      <rect x="64" y="52" width="4" height="12" rx="2" fill="#0f172a"/>
    </svg>`),
  },
};

const mario_theme: ThemePlugin = {
  id: "mario",
  name: "Марио",
  category: "games",
  genre: "Аркада",
  styleLabel: "ULTRA+",
  emoji: "🍄",
  previewBg: "linear-gradient(180deg,#2563eb 0%,#60a5fa 68%,#16a34a 68%,#b45309 100%)",

  board: {
    bg: "bg-gradient-to-b from-[#1d4ed8] via-[#3b82f6] to-[#60a5fa]",
    headerBg: "bg-[#b91c1c]/95 text-white border-b-4 border-[#facc15]",
    accent: "bg-[#facc15]",
    accentText: "text-[#facc15]",
    cardBg: "bg-white/95",
    cardBorder: "border-[#1e3a8a] border-2",
    textPrimary: "text-[#0f172a]",
    textSecondary: "text-[#1d4ed8]",
    tableHeaderBg: "bg-[#facc15]/55",
    tableRowHover: "hover:bg-[#3b82f6]/10",
    tableRowActive: "bg-[#facc15]/40 border-l-4 border-[#dc2626]",
    timerBg: "bg-[#16a34a]",
    timerBorder: "border-white",
    timerText: "text-white",
    tickerBg: "bg-[#9a3412]",
    tickerText: "text-[#fef08a]",
    glowColor: "rgba(250,204,21,0.28)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--mario",
    customCss: `.tv-theme-mario{background:#1d4ed8}
.tv-theme-mario td[data-active-frame="true"]{background:rgba(250,204,21,.22);box-shadow:inset 0 0 0 2px #dc2626}
.tv-theme-mario [data-pin-state="fallen"]{animation:marioPinCoin .45s ease-out 1}
.tv-theme-fx--mario{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--mario{display:none!important}
[data-quality="2"] .tv-theme-fx--mario{border:4px solid #facc15}
[data-quality="3"] .tv-theme-fx--mario{border:4px solid #facc15;background-image:radial-gradient(ellipse 6px 9px at 18% 26%,#fef08a 40%,#eab308 75%,transparent),radial-gradient(ellipse 6px 9px at 54% 64%,#fef08a 40%,#eab308 75%,transparent),radial-gradient(ellipse 6px 9px at 84% 32%,#fef08a 40%,#eab308 75%,transparent);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--mario,[data-quality="5"] .tv-theme-fx--mario,[data-quality="6"] .tv-theme-fx--mario{border:4px solid #facc15;background-image:radial-gradient(ellipse 6px 9px at 18% 26%,#fef08a 40%,#eab308 75%,transparent),radial-gradient(ellipse 6px 9px at 54% 64%,#fef08a 40%,#eab308 75%,transparent),radial-gradient(ellipse 6px 9px at 84% 32%,#fef08a 40%,#eab308 75%,transparent);background-size:256px 256px;opacity:.52}
[data-quality="4"] .tv-theme-fx--mario::before,[data-quality="5"] .tv-theme-fx--mario::before,[data-quality="6"] .tv-theme-fx--mario::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(ellipse 7px 10px at 18% 60%,#fff 30%,#facc15 70%,transparent),radial-gradient(ellipse 7px 10px at 54% 35%,#fff 30%,#eab308 70%,transparent),radial-gradient(ellipse 7px 10px at 82% 72%,#fff 30%,#facc15 70%,transparent);background-size:256px 256px;opacity:.68;animation:marioCoinRise 4.2s linear infinite}
[data-quality="5"] .tv-theme-fx--mario,[data-quality="6"] .tv-theme-fx--mario{border:4px solid #fde047}
[data-quality="5"] .tv-theme-fx--mario::after,[data-quality="6"] .tv-theme-fx--mario::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 12px at 24% 34%,#fff 25%,#facc15 55%,transparent 75%),radial-gradient(circle 12px at 76% 62%,#fff 25%,#ef4444 55%,transparent 75%);background-size:256px 256px;opacity:.55;animation:marioStarHop 5.5s ease-in-out infinite alternate}
[data-quality="5"].tv-theme-mario::after,[data-quality="6"].tv-theme-mario::after{content:"🍄 SUPER STAR · СОБЕРИ ВСЕ МОНЕТКИ! ⭐";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#b91c1c,#f59e0b,#16a34a);border:2px solid #fff;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:marioBanner 18s ease-in-out infinite}
@keyframes marioCoinRise{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes marioStarHop{0%{transform:translate3d(-24px,18px,0)}100%{transform:translate3d(24px,-18px,0)}}
@keyframes marioBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes marioPinCoin{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-7px,0) rotate(18deg) scale(.85);opacity:.78}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.4}}`,
  },

  idle: {
    bgClass: "bg-gradient-to-b from-[#1d4ed8] via-[#3b82f6] to-[#60a5fa]",
    textClass: "text-[#facc15] font-black uppercase",
    ballClass: "bg-[#dc2626] border-4 border-white",
    emoji: "🍄",
    phase2: "МАММА МИА, ПОГНАЛИ В БОУЛИНГ!",
    cta: "Собери все золотые монетки!",
  },

  standby: { color: "#facc15", rgb: "250,204,21", second: "#ef4444", gradient: "from-yellow-300 via-amber-400 to-red-500" },

  welcome: {
    title: "ВПЕРЁД! СТАРТ УРОВНЯ!",
    subtitle: "Выбивай бонус-блоки и собирай золотые монетки!",
    badge: "🍄 СУПЕР-БОУЛИНГ",
    borderColor: "#facc15",
    glowColor: "rgba(250,204,21,0.75)",
    emojis: ["🍄", "⭐", "🪙", "🔥"],
  },

  postGame: {
    bg: "bg-gradient-to-b from-[#1d4ed8] to-[#1e3a8a]",
    trophy: "⭐",
    title: "ПОБЕДА! УРОВЕНЬ ПРОЙДЕН!",
    subtitle: "ВСЕ ЗОЛОТЫЕ ЗВЁЗДЫ СОБРАНЫ!",
    winnerBadge: "🍄 SUPER CHAMPION",
    titleClass: "text-[#facc15]",
  },

  banners: {
    border: "#facc15",
    glow: "rgba(250,204,21,0.85)",
    badge: "🍄 Марио ULTRA+",
    anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#b91c1c] via-[#d97706] to-[#15803d]",
      border: "border-[#facc15]",
      text: "text-white",
      font: "font-sans font-black tracking-wide",
    },
    emojis: {
      STRIKE: ["🍄", "⭐", "🪙", "🔥", "💥"],
      DOUBLE: ["🪙", "🪙", "⭐"],
      TRIPLE: ["⭐", "🍄", "🔥", "🪙"],
      TURKEY: ["👑", "⭐", "🍄", "🔥", "🪙"],
      QUAD: ["⭐", "👑", "🍄", "🪙"],
      FIVE_PLUS: ["🌟", "👑", "🍄", "⭐"],
      PERFECT: ["👑", "⭐", "🍄", "🏆", "🪙"],
      SPARE: ["🪙", "🍄", "✨", "👏"],
      SPLIT: ["❓", "🍄", "🪙"],
      FOUL: ["🐢", "⚠️", "🍄"],
      GUTTER: ["🕳️", "💨", "🍄"],
      MISS: ["🐢", "💨", "🪙"],
      PLAYER_JOINED: ["🍄", "⭐", "🪙", "✨"],
      PLAYER_LEFT: ["👋", "🍄", "⭐"],
      PLAYER_ELIMINATED: ["🕳️", "🐢", "🍄"],
      PLAYER_LIFE_LOST: ["💔", "🍄", "⚠️"],
      _any: ["🪙", "🍄", "⭐"],
    },
    phrases: {
      good: [
        "МАРИО: МАММА МИА! {NAME} ВЫБИВАЕТ БОНУС-ЖИЗНЬ 1-UP!",
        "ПРИНЦЕССА ПИЧ: БРАВО, {NAME}! ВСЕ ЗОЛОТЫЕ ЗВЁЗДЫ СОБРАНЫ!",
        "ЛУИДЖИ: ОГО-ГО, {NAME}! НАСТОЯЩИЙ СУПЕР-УДАР!",
        "СУПЕР-ЗВЕЗДА: НЕУЯЗВИМОСТЬ АКТИВИРОВАНА ДЛЯ {NAME}!",
      ],
      bad: [
        "БОУЗЕР: МУА-ХА-ХА! {NAME} УГОДИЛ В ТРУБУ!",
        "ТОАД: НЕ СДАВАЙСЯ, {NAME} — ПРЫГАЙ ЗА СЛЕДУЮЩИМ ШАРОМ!",
        "ЙОШИ: БОНУС-БЛОК ЖДЁТ СЛЕДУЮЩЕГО БРОСКА, {NAME}!",
      ],
      welcome: [
        "МАРИО: PLAYER READY! ПРИВЕТСТВУЕМ {NAME} В ГРИБНОМ КОРОЛЕВСТВЕ!",
        "ТОАД: {NAME} ВЫХОДИТ НА УРОВЕНЬ — СОБИРАЙ МОНЕТКИ!",
      ],
      farewell: [
        "ПРИНЦЕССА ПИЧ: СПАСИБО ЗА СУПЕР-ИГРУ, {NAME}!",
        "МАРИО: УРОВЕНЬ ЗАВЕРШЁН ДЛЯ {NAME} · ДО НОВОЙ ВСТРЕЧИ!",
      ],
      eliminated: [
        "БОУЗЕР: GAME OVER ДЛЯ {NAME} — ОТЛИЧНАЯ ПОПЫТКА!",
        "ЛУИДЖИ: {NAME} ЗАВЕРШАЕТ ПРОХОЖДЕНИЕ ТУРНИРА!",
      ],
    },
  },

  mascots: [
    {
      name: MARIO_CAST.mario.name,
      role: MARIO_CAST.mario.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🍄",
      anim: "bounce",
      quotes: ["Мамма миа, {NAME}! Пора прыгать за страйком!", "Время собрать все золотые монетки, {NAME}!"],
    },
    {
      name: MARIO_CAST.luigi.name,
      role: MARIO_CAST.luigi.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23ef4444%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "💚",
      anim: "jump-spin",
      quotes: ["Вперёд, {NAME}! Выбей бонус-блок одним ударом!"],
    },
    {
      name: MARIO_CAST.peach.name,
      role: MARIO_CAST.peach.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "👑",
      anim: "sway",
      quotes: ["Грибное королевство верит в твой страйк, {NAME}!"],
    },
    {
      name: MARIO_CAST.bowser.name,
      role: MARIO_CAST.bowser.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🔥",
      anim: "wobble",
      quotes: ["Посмотрим, сможешь ли ты разбить мою пирамиду кеглей!"],
    },
    {
      name: MARIO_CAST.yoshi.name,
      role: MARIO_CAST.yoshi.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🦖",
      anim: "patrol",
      quotes: ["Йоши! Вперёд к финишному флагу, {NAME}!"],
    },
    {
      name: MARIO_CAST.toad.name,
      role: MARIO_CAST.toad.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%23f59e0b%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23ef4444%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Ccircle%20cx%3D%2249%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2271%22%20cy%3D%2256%22%20r%3D%224.2%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2250.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2272.5%22%20cy%3D%2254.5%22%20r%3D%221.4%22%20fill%3D%22%23fff%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🍄",
      anim: "pulse",
      quotes: ["+100 монеток за точный бросок, {NAME}!"],
    },
    {
      name: MARIO_CAST.dk.name,
      role: MARIO_CAST.dk.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M48%2070%20Q60%2082%2072%2070%20Z%22%20fill%3D%22%23ffffff%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "🦍",
      anim: "patrol",
      quotes: ["Запусти шар как бочку прямо в центр!"],
    },
    {
      name: MARIO_CAST.star.name,
      role: MARIO_CAST.star.role,
      avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e3a8a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%224.5%22%2F%3E%20%3Cpath%20d%3D%22M24%20114%20L34%2084%20H86%20L96%20114%20Z%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2224%22%20fill%3D%22%23fef3c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpolygon%20points%3D%2238%2C40%2045%2C22%2060%2C34%2075%2C22%2082%2C40%22%20fill%3D%22%23f59e0b%22%20stroke%3D%22%23fff%22%20stroke-width%3D%222%22%2F%3E%20%3Crect%20x%3D%2240%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2263%22%20y%3D%2250%22%20width%3D%2217%22%20height%3D%2210%22%20rx%3D%223%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222%22%2F%3E%3Cline%20x1%3D%2257%22%20y1%3D%2254%22%20x2%3D%2263%22%20y2%3D%2254%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%222.5%22%2F%3E%20%3Cpath%20d%3D%22M49%2071%20Q60%2080%2071%2071%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%20%3C%2Fsvg%3E",
      emoji: "⭐",
      anim: "float",
      quotes: ["Супер-звезда активирована — вперёд, {NAME}!"],
    },
  ],

  ballIndicator: {
    style: "mario-blocks",
    custom: {
      frameBg: "bg-[#b91c1c]/95",
      frameBorder: "border-[#facc15]",
      closedCls: "bg-[#facc15] border-white text-[#0f172a] scale-105",
      missCls: "bg-slate-800 border-slate-500 text-slate-300",
      aimCls: "bg-[#16a34a] border-[#facc15] text-white animate-pulse",
      readyCls: "bg-[#7f1d1d] border-[#facc15]/50 text-[#fef08a]/70",
      bonusCls: "bg-gradient-to-br from-[#facc15] via-[#ef4444] to-[#16a34a] border-white text-white scale-105",
      closedIcon: "🪙",
      missIcon: "🐢",
      aimIcon: "❓",
      bonusIcon: "⭐",
      label: "🍄 1-UP",
      labelColor: "text-[#facc15]",
      shape: "rounded-xl",
    },
  },

  pinDeck: {
    standFill: "#ffffff",
    standStroke: "#1e3a8a",
    stripeColor: "#dc2626",
    numberColor: "#1e3a8a",
    fallenFill: "#fef08a",
    fallenStroke: "#d97706",
    fallenNumberColor: "#9a3412",
    deckBorder: "rgba(250,204,21,0.7)",
    deckGlow: "linear-gradient(to bottom, rgba(250,204,21,0.35), rgba(22,163,74,0.35))",
    strikeText: "🍄 БОНУС-ЖИЗНЬ! УРОВЕНЬ ПРОЙДЕН!",
    fallEffect: "sparks",
  },

  audio: {
    leadWave: "square",
    subWave: "triangle",
    fx: "mario_coin",
    reverbMix: 0.22,
    rhythmStyle: "arcade",
    tempoBpm: 132,
    scale: Array.of(659.25, 659.25, 659.25, 523.25, 659.25, 783.99, 392.0, 1046.5),
    strikeJingle: {
      notes: [659.25, 659.25, 659.25, 523.25, 659.25, 783.99, 392.0, 1046.5],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.32],
      wave: "square",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [659.25, 659.25, 0, 659.25, 0, 523.25, 659.25, 0, 783.99, 0, 0, 0, 392.0, 0, 0, 0, 523.25, 0, 0, 392.0, 0, 0, 329.63, 0, 0, 440.0, 0, 493.88, 0, 466.16, 440.0, 0, 392.0, 659.25, 783.99, 880.0, 0, 698.46, 783.99, 0, 659.25, 0, 523.25, 587.33, 493.88, 0, 0, 0, 523.25, 659.25, 783.99, 1046.5, 0, 783.99, 1046.5, 1318.5],
      durs: [0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.45],
      wave: "square",
    },
    missJingle: {
      notes: [493.88, 698.46, 698.46, 659.25, 587.33, 523.25],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.28],
      wave: "triangle",
    },
    bgLoop: {
      notes: [659.25, 659.25, 0, 659.25, 0, 523.25, 659.25, 0, 783.99, 0, 0, 0, 392.0, 0, 0, 0],
      bass: [329.62, 329.62, 0, 329.62, 0, 261.62, 329.62, 0, 392.0, 0, 0, 0, 196.0, 0, 0, 0],
      stepMs: 135,
      wave: "square",
    },
    sfx: {
      strike: "mario_strike",
      spare: "mario_spare",
      miss: "mario_miss",
      foul: "mario_foul",
    },
  },
};

export default mario_theme;
