/**
 * ═══ ТЕМА BoWSys v5.33+ · «Фиксики» (Помогатор ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри этого файла.
 */
import type { ThemePlugin } from "./types";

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
    customCss: `.tv-theme-fixies{background:#fffbeb}\n.tv-theme-fixies td[data-active-frame="true"]{background:rgba(2,132,199,.14);box-shadow:inset 0 0 0 1.5px #0284c7}\n.tv-theme-fixies [data-pin-state="fallen"]{animation:fxPinSpark .44s steps(2,end) 1}\n.tv-theme-fx--fixies{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}\n[data-quality="1"] .tv-theme-fx--fixies{display:none!important}\n[data-quality="2"] .tv-theme-fx--fixies{border:3px solid rgba(234,88,12,.5)}\n[data-quality="3"] .tv-theme-fx--fixies{border:3px solid rgba(2,132,199,.6);background-image:linear-gradient(rgba(2,132,199,.09) 1px,transparent 1px),linear-gradient(90deg,rgba(2,132,199,.09) 1px,transparent 1px),radial-gradient(circle 4px at 20% 25%,transparent 46%,#ea580c 56%,transparent 70%),radial-gradient(circle 4px at 56% 66%,transparent 46%,#0284c7 56%,transparent 70%),radial-gradient(circle 4px at 84% 34%,transparent 46%,#facc15 56%,transparent 70%);background-size:32px 32px,32px 32px,256px 256px;opacity:.5}\n[data-quality="4"] .tv-theme-fx--fixies,[data-quality="5"] .tv-theme-fx--fixies,[data-quality="6"] .tv-theme-fx--fixies{border:3px solid rgba(234,88,12,.85);background-image:linear-gradient(rgba(2,132,199,.11) 1px,transparent 1px),linear-gradient(90deg,rgba(2,132,199,.11) 1px,transparent 1px),radial-gradient(circle 5px at 18% 22%,transparent 44%,#fff 52%,#ea580c 64%,transparent 76%),radial-gradient(circle 5px at 54% 64%,transparent 44%,#fff 52%,#0284c7 64%,transparent 76%),radial-gradient(circle 4px at 82% 32%,transparent 44%,#fef9c3 52%,#facc15 64%,transparent 76%);background-size:32px 32px,32px 32px,256px 256px;opacity:.52}\n[data-quality="4"] .tv-theme-fx--fixies::before,[data-quality="5"] .tv-theme-fx--fixies::before,[data-quality="6"] .tv-theme-fx--fixies::before{content:"";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(20px 2.5px at 10% 18%,#fff 22%,#facc15 62%,transparent 76%),radial-gradient(16px 2px at 28% 44%,#fef9c3 26%,#ea580c 64%,transparent 78%),radial-gradient(24px 3px at 46% 68%,#fff 22%,#0284c7 62%,transparent 76%),radial-gradient(16px 2px at 64% 28%,#fef9c3 26%,#facc15 64%,transparent 78%),radial-gradient(20px 2.5px at 80% 82%,#fff 22%,#ea580c 62%,transparent 76%),radial-gradient(14px 2px at 92% 52%,#e0f2fe 26%,#0284c7 64%,transparent 78%);background-size:256px 256px;opacity:.62;animation:fxCurrent 2.4s linear infinite}\n[data-quality="5"] .tv-theme-fx--fixies,[data-quality="6"] .tv-theme-fx--fixies{border:4px solid #facc15}\n[data-quality="5"] .tv-theme-fx--fixies::after,[data-quality="6"] .tv-theme-fx--fixies::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 14px at 16% 26%,#fff 24%,#facc15 62%,transparent 76%),radial-gradient(14px 3px at 34% 68%,#fef9c3 26%,#ea580c 64%,transparent 76%),radial-gradient(3px 16px at 52% 20%,#fff 24%,#0284c7 62%,transparent 76%),radial-gradient(16px 3px at 70% 62%,#fef9c3 26%,#facc15 64%,transparent 76%),radial-gradient(3px 14px at 86% 32%,#fff 24%,#ea580c 62%,transparent 76%),radial-gradient(12px 2.5px at 94% 78%,#e0f2fe 26%,#0284c7 64%,transparent 76%);background-size:256px 256px;opacity:.55;animation:fxSparks 3.2s linear infinite}\n[data-quality="4"].tv-theme-fixies::after,[data-quality="5"].tv-theme-fixies::after,[data-quality="6"].tv-theme-fixies::after{content:"🔧 ТЫДЫЩ! ПОМОГАТОР ЗАРЯЖЕН! ⚡";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:10px;background:linear-gradient(90deg,#9a3412,#ea580c,#0284c7);border:2px solid #facc15;color:#fef3c7;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:fxBanner 18s ease-in-out infinite}\n@keyframes fxCurrent{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}\n@keyframes fxSparks{0%{transform:translate3d(-48px,48px,0)}100%{transform:translate3d(0,-16px,0)}}\n@keyframes fxBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}\n@keyframes fxPinSpark{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(-5px,2px,0) rotate(-16deg) scale(.86);opacity:.8}100%{transform:translate3d(0,0,0) rotate(-12deg) scale(.75);opacity:.4}}`,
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
        "ТЫДЫЩ! {NAME} ПОЧИНИЛ СЧЁТ!",
        "ГЕНИАЛЬНАЯ ИДЕЯ, {NAME}!",
        "ВСЕ МЕХАНИЗМЫ РАБОТАЮТ, {NAME}!",
      ],
      bad: [
        "ПОМОГАТОР ЗАРЯЖАЕТСЯ, {NAME}!",
        "ПРОВЕРЬ КОНТАКТЫ И ПОВТОРИ, {NAME}!",
      ],
      welcome: [
        "ТЫДЫЩ! В КОМАНДУ ВСТУПАЕТ {NAME}!",
        "НОВЫЙ МАСТЕР ПОМОГАТОРА — {NAME}!",
      ],
      farewell: [
        "ТЫДЫЩ! ОТЛИЧНАЯ РАБОТА, {NAME}!",
        "ДО НОВОЙ ПОЧИНКИ КЕГЛЕЙ, {NAME}!",
      ],
      eliminated: [
        "БАТАРЕЙКА СЕЛА У {NAME} · СПАСИБО ЗА ИГРУ!",
        "ЗАДАНИЕ ДЛЯ {NAME} ВЫПОЛНЕНО!",
      ],
    },
  },

  mascots: [
    {
      emoji: "🔧",
      anim: "float",
      quotes: [
        "Тыдыщ! {NAME} починит счёт одним страйком!",
        "А ну-ка, отвёртку и точный бросок, {NAME}!",
      ],
    },
    {
      emoji: "⚙️",
      anim: "patrol",
      quotes: [
        "Механизм дорожки настроен на победу {NAME}!",
      ],
    },
    {
      emoji: "💡",
      anim: "pulse",
      quotes: [
        "Лампочка гениальной идеи зажглась для {NAME}!",
      ],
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
    reverbMix: 0.12,
    rhythmStyle: "playful",
    tempoBpm: 128,
    scale: Array.of(440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66),
  },
};

export default fixies_theme;
