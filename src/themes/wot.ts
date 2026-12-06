import type { ThemePlugin } from "./types";

/**
 * Танки WoT — исправленная тема BoWSys v5.33+
 * Файл: src/themes/wot.ts
 *
 * Исправления против исходной версии:
 *  • accentGlow: shadow-none (был тяжёлый box-shadow — GPU-нарушение).
 *  • fx-слой z-index: 1 (был 35 — перекрывал таблицу счёта).
 *  • Уровень 3 — статичные частицы; анимация только с уровня 4.
 *  • Убран transform: scale(); только translate3d + opacity.
 *  • Слои ::before/::after с inset:-64px — есть место для сдвига.
 *  • Добавлен баннер на уровнях 5–6 и базовое правило .tv-theme-wot.
 *  • ballIndicator переведён на proleague-broadcast + custom.
 *  • audio: добавлен tempoBpm, scale через Array.of(...).
 *  • Фразы {{NAME}}, полные наборы эмодзи, маскоты anim: "pulse".
 *  • Удалён мёртвый кейфрейм wotRow.
 */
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
    cardBg: "bg-[#1f281a]/88",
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
    fontFamily: "font-mono",
    fxClass: "tv-theme-fx--wot",
    customCss: `.tv-theme-wot{background:#1a2216}
.tv-theme-fx--wot{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--wot{display:none!important}
[data-quality="2"] .tv-theme-fx--wot{border:3px solid rgba(249,115,22,.55)}
[data-quality="3"] .tv-theme-fx--wot{border:3px solid rgba(101,163,13,.65);background-image:linear-gradient(90deg,rgba(163,230,53,.07) 1px,transparent 1px),linear-gradient(rgba(163,230,53,.07) 1px,transparent 1px),radial-gradient(14px 10px at 24% 48%,transparent 56%,#fde047 60%,#b45309 70%,transparent 74%),radial-gradient(16px 12px at 68% 36%,transparent 56%,#fb923c 60%,#9a3412 70%,transparent 74%),radial-gradient(12px 9px at 84% 72%,transparent 56%,#bef264 60%,#3f6212 70%,transparent 74%);background-size:256px 256px,256px 256px,256px 256px,256px 256px,256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--wot,[data-quality="5"] .tv-theme-fx--wot,[data-quality="6"] .tv-theme-fx--wot{border:3px solid rgba(249,115,22,.8);background-image:linear-gradient(rgba(163,230,53,.06) 1px,transparent 1px),radial-gradient(18px 12px at 14% 20%,transparent 56%,#fde047 60%,#ea580c 70%,transparent 74%),radial-gradient(16px 12px at 46% 68%,transparent 56%,#fb923c 60%,#9a3412 70%,transparent 74%),radial-gradient(14px 10px at 78% 28%,transparent 56%,#bef264 60%,#3f6212 70%,transparent 74%),radial-gradient(2.5px 20px at 90% 76%,#fde047 40%,#ea580c 70%,transparent 78%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--wot::before,[data-quality="5"] .tv-theme-fx--wot::before,[data-quality="6"] .tv-theme-fx--wot::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(3px 22px at 12% 18%,#fde047 30%,#ea580c 70%,transparent 78%),radial-gradient(16px 11px at 28% 58%,transparent 56%,#fdba74 60%,#9a3412 70%,transparent 74%),radial-gradient(3px 24px at 46% 26%,#fef08a 30%,#b45309 70%,transparent 78%),radial-gradient(15px 11px at 64% 72%,transparent 56%,#d9f99d 60%,#3f6212 70%,transparent 74%),radial-gradient(3px 22px at 80% 22%,#fde047 30%,#ea580c 70%,transparent 78%),radial-gradient(14px 3px at 92% 62%,#fff 30%,#f97316 68%,transparent 76%);background-size:256px 256px;opacity:.6;animation:wotTracers 4.2s linear infinite}
[data-quality="5"] .tv-theme-fx--wot,[data-quality="6"] .tv-theme-fx--wot{border:4px solid #f97316}
[data-quality="5"] .tv-theme-fx--wot::after,[data-quality="6"] .tv-theme-fx--wot::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(16px 16px at 18% 76%,#fef08a 20%,rgba(249,115,22,.5) 58%,transparent 72%),radial-gradient(18px 18px at 82% 24%,#fed7aa 20%,rgba(234,88,12,.5) 58%,transparent 72%),radial-gradient(18px 2.5px at 52% 16%,#fff 30%,#ea580c 62%,transparent 75%),radial-gradient(14px 2px at 70% 62%,#fde047 30%,#b45309 65%,transparent 76%),radial-gradient(16px 2.5px at 86% 30%,#fff 30%,#f97316 62%,transparent 75%),radial-gradient(12px 1.5px at 94% 78%,#fff 30%,#fb923c 65%,transparent 76%);background-size:256px 256px;opacity:.55;animation:wotBoom 3.2s ease-in-out infinite alternate}
[data-quality="5"].tv-theme-wot::after,[data-quality="6"].tv-theme-wot::after{content:"🪖 ПОЛЕ БОЯ · ВСЕ ЦЕЛИ ПОРАЖЕНЫ! 💥";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#365314,#ea580c,#78350f);border:2px solid #fde047;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:wotBanner 18s ease-in-out infinite}
@keyframes wotTracers{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes wotBoom{0%{transform:translate3d(-28px,14px,0);opacity:.45}100%{transform:translate3d(28px,-14px,0);opacity:.95}}
@keyframes wotBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}`,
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
    badge: "🪖 ЕСТЬ ПРОБИТИЕ!",
    emojis: {
      STRIKE: ["🪖", "💥", "🎯", "🔥"],
      SPARE: ["🎯", "💥", "✅"],
      TURKEY: ["🎖️", "🔥", "🪖", "💥"],
      PERFECT: ["🎖️", "💎", "🪖", "🌟"],
      FOUL: ["⚠️", "🚫"],
      _any: ["🪖", "💥"],
    },
    phrases: {
      good: [
        "ЕСТЬ ПРОБИТИЕ! {{NAME}} УНИЧТОЖИЛ ВСЕ ЦЕЛИ!",
        "БОЕКОМПЛЕКТ ВЗОРВАН! ВЫСТРЕЛ {{NAME}}!",
        "{{NAME}} ПРОШИЛ БРОНЮ НАСКВОЗЬ!",
        "ТОЧНЫЙ ЗАЛП, {{NAME}}! ЦЕЛЬ ПОРАЖЕНА!",
      ],
      bad: [
        "РИКОШЕТ! ПЕРЕЗАРЯДКА И ПОВТОРНЫЙ ЗАЛП, {{NAME}}!",
        "{{NAME}}, СНАРЯД НЕ ПРОБИЛ БРОНЮ!",
        "ЦЕЛЬ УШЛА, {{NAME}}! ПЕРЕЗАРЯДКА!",
      ],
    },
  },

  mascots: [
    { emoji: "🪖", anim: "pulse", quotes: ["Орудие заряжено! Ждём выстрел!", "ЕСТЬ ПРОБИТИЕ, {{NAME}}!", "В БОЙ, {{NAME}}!"] },
    { emoji: "🎯", anim: "pulse", quotes: ["Сведение полное — огонь!", "ЦЕЛЬ ЗАХВАЧЕНА, {{NAME}}!"] },
  ],

  ballIndicator: {
    style: "proleague-broadcast",
    custom: {
      frameBg: "bg-[#141a11]/95",
      frameBorder: "border-[#f97316]",
      closedCls: "bg-gradient-to-br from-[#65a30d] to-[#f97316] border-[#fde047] text-white scale-105",
      missCls: "bg-slate-900 border-slate-700 text-slate-400",
      aimCls: "bg-[#3f6212]/90 border-[#fde047] text-[#fde047] animate-pulse",
      readyCls: "bg-slate-950 border-[#65a30d]/45 text-lime-200/55",
      closedIcon: "💥",
      missIcon: "💨",
      aimIcon: "🎯",
      label: "🪖 WoT",
      labelColor: "text-[#fb923c]",
      shape: "rounded-xl",
    },
  },

  audio: {
    leadWave: "sawtooth",
    subWave: "triangle",
    fx: "tank_cannon",
    reverbMix: 0.28,
    rhythmStyle: "action",
    tempoBpm: 122,
    scale: Array.of(220, 262, 294, 330, 392, 440, 523, 659),
  },
};

export default wot_theme;