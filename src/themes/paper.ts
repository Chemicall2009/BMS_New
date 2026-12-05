import type { ThemePlugin } from "./types";

const paper_theme: ThemePlugin = {
  id: "paper",
  name: "Пергамент · Летопись ULTRA+",
  category: "classic",
  emoji: "📜",
  previewBg: "linear-gradient(135deg, #f5efe6 0%, #d97706 55%, #7c2d12 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#f8f3ea] via-[#efe5d5] to-[#e4d3b8]",
    headerBg: "bg-[#fffbf5]/95 text-[#292524] border-b-2 border-[#b45309]/50",
    accent: "bg-gradient-to-r from-[#b45309] to-[#991b1b]",
    accentText: "text-[#991b1b]",
    cardBg: "bg-[#fffdf9]/95",
    cardBorder: "border-[#c2a878] border-2",
    textPrimary: "text-[#1c1917]",
    textSecondary: "text-[#78350f]",
    tableHeaderBg: "bg-[#e7d8c1]/65",
    tableRowHover: "hover:bg-[#f5ebd9]",
    tableRowActive: "bg-[#fde68a]/45 border-l-4 border-[#991b1b]",
    timerBg: "bg-[#991b1b]",
    timerBorder: "border-[#fde68a]",
    timerText: "text-[#fffbeb]",
    tickerBg: "bg-[#451a03]",
    tickerText: "text-[#fef3c7]",
    glowColor: "rgba(180,83,9,0.22)",
    fontFamily: "font-serif",
    fxClass: "tv-theme-fx--paper",
    accentGlow: "shadow-none",
    customCss: `
      .tv-theme-paper { background: #f5efe6; }
      .tv-theme-fx--paper {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        z-index: 35;
        transform: translateZ(0);
        backface-visibility: hidden;
        will-change: opacity, transform;
      }

      /* Уровень 1 (Эконом): отключение всех эффектов */
      [data-quality="1"] .tv-theme-fx--paper { display: none !important; }

      /* Уровень 2 (Базовый): благородная бронзовая рамка манускрипта */
      [data-quality="2"] .tv-theme-fx--paper {
        border: 3px solid rgba(180, 83, 9, 0.45);
      }

      /* Уровень 3 (Стандарт): тёплое мерцание золотых чернил (POT-тайл 256x256) */
      [data-quality="3"] .tv-theme-fx--paper {
        border: 3px solid rgba(180, 83, 9, 0.65);
        background-image:
          radial-gradient(3px 3px at 16% 24%, #d97706 75%, transparent),
          radial-gradient(3px 3px at 50% 66%, #991b1b 75%, transparent),
          radial-gradient(3px 3px at 84% 34%, #b45309 75%, transparent);
        background-size: 256px 256px;
        animation: paperInkGlow 2.8s ease-in-out infinite;
      }

      /* Уровень 4 (Высокий): восходящие золотые искры свечей и чернильной пыльцы (::before, GPU translate3d) */
      [data-quality="4"] .tv-theme-fx--paper,
      [data-quality="5"] .tv-theme-fx--paper,
      [data-quality="6"] .tv-theme-fx--paper {
        border: 3px solid rgba(153, 27, 27, 0.78);
        background-image:
          radial-gradient(4px 4px at 14% 20%, #fef3c7 35%, #d97706 75%, transparent),
          radial-gradient(3.5px 3.5px at 46% 68%, #fee2e2 35%, #991b1b 75%, transparent),
          radial-gradient(4px 4px at 78% 28%, #fde68a 35%, #b45309 75%, transparent),
          radial-gradient(3px 3px at 90% 80%, #f59e0b 65%, transparent);
        background-size: 256px 256px;
        animation: paperInkGlow 2.1s ease-in-out infinite;
      }
      [data-quality="4"] .tv-theme-fx--paper::before,
      [data-quality="5"] .tv-theme-fx--paper::before,
      [data-quality="6"] .tv-theme-fx--paper::before {
        content: "";
        position: absolute;
        inset: -64px 0;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        background-image:
          radial-gradient(3px 15px at 12% 18%, #ffffff 30%, #f59e0b 75%, transparent),
          radial-gradient(4px 4px at 26% 56%, #fef3c7 35%, #b45309 75%, transparent),
          radial-gradient(3px 17px at 42% 30%, #ffffff 30%, #991b1b 75%, transparent),
          radial-gradient(4.5px 4.5px at 58% 76%, #fde68a 35%, #d97706 75%, transparent),
          radial-gradient(3px 15px at 74% 22%, #ffffff 30%, #b45309 75%, transparent),
          radial-gradient(4px 4px at 88% 64%, #fee2e2 35%, #991b1b 75%, transparent);
        background-size: 256px 256px;
        animation: paperCandleRise 3.5s linear infinite;
      }

      /* Уровень 5 и 6 (ULTRA+): встречный рой сусального золота и сургуча (::after) + периодический свиток */
      [data-quality="5"] .tv-theme-fx--paper,
      [data-quality="6"] .tv-theme-fx--paper {
        border: 4px solid #b45309;
      }
      [data-quality="5"] .tv-theme-fx--paper::after,
      [data-quality="6"] .tv-theme-fx--paper::after {
        content: "";
        position: absolute;
        inset: -48px;
        transform: translate3d(0, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        background-image:
          radial-gradient(5px 5px at 14% 26%, #ffffff 30%, #f59e0b 72%, transparent),
          radial-gradient(4px 4px at 32% 70%, #fee2e2 35%, #991b1b 75%, transparent),
          radial-gradient(5px 5px at 50% 18%, #ffffff 30%, #d97706 72%, transparent),
          radial-gradient(4.5px 4.5px at 68% 64%, #fef3c7 35%, #b45309 75%, transparent),
          radial-gradient(5px 5px at 84% 34%, #ffffff 30%, #f59e0b 72%, transparent),
          radial-gradient(4px 4px at 94% 80%, #fee2e2 35%, #991b1b 75%, transparent);
        background-size: 256px 256px;
        animation: paperGoldLeafSwarm 2.9s ease-in-out infinite alternate;
      }

      [data-quality="4"].tv-theme-paper::after,
      [data-quality="5"].tv-theme-paper::after,
      [data-quality="6"].tv-theme-paper::after {
        content: "📜 ВПИСАНО В ЛЕТОПИСЬ КЛУБА! ✒️";
        position: absolute;
        top: 66px;
        right: 22px;
        z-index: 45;
        pointer-events: none;
        padding: 6px 16px;
        border-radius: 999px;
        background: linear-gradient(90deg, #78350f 0%, #b45309 50%, #991b1b 100%);
        border: 2px solid #fde68a;
        color: #fffbeb;
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        transform: translate3d(130%, 0, 0);
        backface-visibility: hidden;
        will-change: transform, opacity;
        animation: paperScrollSlide 16s ease-in-out infinite;
      }

      @keyframes paperInkGlow {
        0%, 100% { opacity: 0.52; }
        50%      { opacity: 1; }
      }
      @keyframes paperCandleRise {
        0%   { transform: translate3d(0, 64px, 0); opacity: 0.72; }
        50%  { opacity: 1; }
        100% { transform: translate3d(0, 0, 0); opacity: 0.72; }
      }
      @keyframes paperGoldLeafSwarm {
        0%   { transform: translate3d(-22px, -18px, 0); opacity: 0.55; }
        50%  { opacity: 1; }
        100% { transform: translate3d(22px, 18px, 0); opacity: 0.75; }
      }
      @keyframes paperScrollSlide {
        0%, 68%   { transform: translate3d(130%, 0, 0); opacity: 0; }
        73%       { transform: translate3d(0, 0, 0); opacity: 1; }
        91%       { transform: translate3d(0, 0, 0); opacity: 1; }
        96%, 100% { transform: translate3d(130%, 0, 0); opacity: 0; }
      }
    `,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#f8f3ea] via-[#efe5d5] to-[#e4d3b8]",
    textClass: "text-[#991b1b]",
    ballClass: "bg-[#b45309]/15 border-2 border-[#b45309]/50",
    emoji: "📜",
    phase2: "ВРЕМЯ ВПИСАТЬ ИМЯ В ЛЕТОПИСЬ!",
    cta: "Сделай свой лучший бросок!",
  },
  standby: {
    color: "#b45309",
    rgb: "180,83,9",
    second: "#991b1b",
    gradient: "from-amber-200 via-amber-500 to-red-800",
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#f8f3ea] via-[#efe5d5] to-[#e4d3b8]",
    trophy: "📜",
    title: "ЛЕТОПИСЬ ЗАВЕРШЕНА!",
    subtitle: "РЕЗУЛЬТАТ СКРЕПЛЁН СУРГУЧНОЙ ПЕЧАТЬЮ!",
    winnerBadge: "✒️ МАСТЕР КЛАССИКИ",
    titleClass: "text-[#991b1b]",
  },
  banners: {
    border: "#b45309",
    glow: "rgba(180,83,9,0.65)",
    anim: "spark",
    badge: "📜 Пергамент · Летопись ULTRA+",
    emojis: {
      STRIKE: ["📜", "✒️", "🏆", "✨"],
      SPARE: ["✒️", "📜", "✨"],
      TURKEY: ["👑", "📜", "✒️", "🏆"],
      _any: ["📜", "✒️"],
    },
    phrases: {
      good: [
        "ВПИСАНО ЗОЛОТЫМИ БУКВАМИ: {NAME}!",
        "ЛЕГЕНДАРНЫЙ БРОСОК В АРХИВЕ, {NAME}!",
        "ПЕЧАТЬ МАСТЕРА ДЛЯ {NAME}!",
      ],
      bad: [
        "ПРОДОЛЖАЕМ ЛЕТОПИСЬ, {NAME}!",
        "СЛЕДУЮЩАЯ СТРАНИЦА БУДЕТ ПОБЕДНОЙ, {NAME}!",
      ],
    },
  },
  mascots: [
    {
      emoji: "📜",
      anim: "pulse",
      quotes: ["ВПИСАНО ЗОЛОТЫМИ БУКВАМИ: {NAME}!", "ПЕЧАТЬ МАСТЕРА ДЛЯ {NAME}!"],
    },
  ],
  ballIndicator: { style: "royal-crest" },
  audio: {
    leadWave: "sine",
    subWave: "sine",
    fx: "crystal_chime",
    reverbMix: 0.12,
    rhythmStyle: "warm",
    scale: Array.of(523, 587, 659, 698, 784, 880, 988, 1047),
  },
};
export default paper_theme;
