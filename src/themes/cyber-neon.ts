/**
 * ═══ ТЕМА BoWSys v5.33+ · «Кибер-неон» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const cyber_neon_theme: ThemePlugin = {
  id: "cyber-neon", name: "Кибер-неон", category: "games",
  genre: "Хай-тек", styleLabel: "ULTRA+", emoji: "⚡",
  previewBg: "linear-gradient(135deg,#050818 0%,#0891b2 55%,#d946ef 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#050818] via-[#081230] to-[#140724]",
    headerBg: "bg-[#0a1230]/95 text-cyan-50 border-b-2 border-cyan-400/60",
    accent: "bg-gradient-to-r from-cyan-500 to-fuchsia-500",
    accentText: "text-cyan-300",
    cardBg: "bg-[#0b122b]/90",
    cardBorder: "border-cyan-400/50 border-2",
    textPrimary: "text-cyan-50",
    textSecondary: "text-cyan-200/85",
    tableHeaderBg: "bg-cyan-500/20",
    tableRowHover: "hover:bg-cyan-400/15",
    tableRowActive: "bg-gradient-to-r from-cyan-500/25 to-fuchsia-500/20 border-l-4 border-cyan-300",
    timerBg: "bg-fuchsia-600",
    timerBorder: "border-cyan-300",
    timerText: "text-white",
    tickerBg: "bg-[#08122e]",
    tickerText: "text-cyan-300",
    glowColor: "rgba(34,211,238,0.28)",
    fontFamily: "font-mono font-bold",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--cyber-neon",
    customCss: `.tv-theme-cyber-neon{background:#050818}
.tv-theme-cyber-neon td[data-active-frame="true"]{background:rgba(34,211,238,.16);box-shadow:inset 0 0 0 1.5px rgba(34,211,238,.7)}
.tv-theme-cyber-neon [data-pin-state="fallen"]{animation:cnPinZap .42s steps(2,end) 1}
.tv-theme-fx--cyber-neon{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--cyber-neon{display:none!important}
[data-quality="2"] .tv-theme-fx--cyber-neon{border:3px solid rgba(34,211,238,.55)}
[data-quality="3"] .tv-theme-fx--cyber-neon{border:3px solid rgba(34,211,238,.7);background-image:linear-gradient(90deg,rgba(34,211,238,.12) 1px,transparent 1px),linear-gradient(rgba(217,70,239,.1) 1px,transparent 1px);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--cyber-neon,[data-quality="5"] .tv-theme-fx--cyber-neon,[data-quality="6"] .tv-theme-fx--cyber-neon{border:3px solid rgba(34,211,238,.85);background-image:linear-gradient(90deg,rgba(34,211,238,.12) 1px,transparent 1px),linear-gradient(rgba(217,70,239,.1) 1px,transparent 1px);background-size:256px 256px;opacity:.52}
[data-quality="4"] .tv-theme-fx--cyber-neon::before,[data-quality="5"] .tv-theme-fx--cyber-neon::before,[data-quality="6"] .tv-theme-fx--cyber-neon::before{content:"";position:absolute;inset:0 -64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(28px 3px at 18% 24%,#cffafe 30%,#22d3ee 65%,transparent 78%),radial-gradient(24px 3px at 54% 64%,#fae8ff 30%,#e879f9 65%,transparent 78%),radial-gradient(30px 3px at 84% 38%,#bae6fd 30%,#38bdf8 65%,transparent 78%);background-size:256px 256px;opacity:.7;animation:cnDataStream 2.8s linear infinite}
[data-quality="5"] .tv-theme-fx--cyber-neon,[data-quality="6"] .tv-theme-fx--cyber-neon{border:4px solid #22d3ee}
[data-quality="5"] .tv-theme-fx--cyber-neon::after,[data-quality="6"] .tv-theme-fx--cyber-neon::after{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 12px at 22% 30%,transparent 52%,#22d3ee 56%,#0891b2 64%,transparent 68%),radial-gradient(circle 12px at 78% 70%,transparent 52%,#e879f9 56%,#a21caf 64%,transparent 68%);background-size:256px 256px;opacity:.55;animation:cnNodes 5.5s ease-in-out infinite alternate}
[data-quality="5"].tv-theme-cyber-neon::after,[data-quality="6"].tv-theme-cyber-neon::after{content:"⚡ CYBER OVERDRIVE · ТРАЕКТОРИЯ 100%! 🤖";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#0891b2,#6d28d9,#a21caf);border:2px solid #67e8f9;color:#fff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:cnBanner 18s ease-in-out infinite}
@keyframes cnDataStream{0%{transform:translate3d(-64px,0,0)}100%{transform:translate3d(0,0,0)}}
@keyframes cnNodes{0%{transform:translate3d(0,-28px,0)}100%{transform:translate3d(0,28px,0)}}
@keyframes cnBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes cnPinZap{0%{transform:translate3d(0,0,0) scale(1);opacity:1}40%{transform:translate3d(5px,0,0) skewX(18deg) scale(.88);opacity:.8}100%{transform:translate3d(0,0,0) skewX(-12deg) scale(.75);opacity:.38}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#050818] via-[#081230] to-[#140724]", textClass: "text-cyan-300 font-mono", ballClass: "bg-cyan-600/30 border-2 border-cyan-400",
    emoji: "⚡", phase2: "ТРАЕКТОРИЯ: 100% СТРАЙК!", cta: "Активируй кибер-бросок!",
  },
  standby: { color: "#22d3ee", rgb: "34,211,238", second: "#d946ef", gradient: "from-cyan-300 via-blue-500 to-fuchsia-500" },
  welcome: {
    title: "CYBER LANE · ИНИЦИАЛИЗАЦИЯ!",
    subtitle: "Лазерный прицел откалиброван · Готов к серии страйков!",
    badge: "⚡ CYBER GRID · v2.8",
    borderColor: "#22d3ee",
    glowColor: "rgba(34,211,238,0.75)",
    emojis: ["⚡","🤖","💠","🎯"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#050818] via-[#081230] to-[#140724]",
    trophy: "⚡",
    title: "СИМУЛЯЦИЯ ЗАВЕРШЕНА!",
    subtitle: "ПРОТОКОЛ ЧЕМПИОНА АКТИВИРОВАН!",
    winnerBadge: "⚡ CYBER OVERLORD",
    titleClass: "text-cyan-300",
  },
  banners: {
    border: "#22d3ee", glow: "rgba(34,211,238,0.85)", badge: "⚡ Кибер-неон ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#050818] via-[#0c1e4a] to-[#2e1065]",
      border: "border-cyan-300",
      text: "text-cyan-100",
      font: "font-mono font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["⚡","🤖","💠","🔥","💥"],
      DOUBLE: ["⚡","⚡","💠"],
      TRIPLE: ["🔥","⚡","🤖","💠"],
      TURKEY: ["👑","⚡","🤖","🔥","💠"],
      QUAD: ["💠","👑","⚡","🔥"],
      FIVE_PLUS: ["🚀","💠","⚡","👑"],
      PERFECT: ["👑","💠","⚡","🏆","🤖"],
      SPARE: ["🎯","⚡","💠","✨"],
      SPLIT: ["🔀","⚡","🎯"],
      FOUL: ["⚠️","🚫","🔻"],
      GUTTER: ["🔌","💨","⚡"],
      MISS: ["📡","💨","⚡"],
      PLAYER_JOINED: ["🤖","⚡","💠","✨"],
      PLAYER_LEFT: ["👋","⚡","💫"],
      PLAYER_ELIMINATED: ["💀","⚡","🤖"],
      PLAYER_LIFE_LOST: ["💔","⚠️","⚡"],
      _any: ["⚡","💠","🤖"],
    },
    phrases: {
      good: ["OVERDRIVE! {NAME} ПРОБИЛ КИБЕР-ЗАЩИТУ!","100% ТОЧНОСТЬ У {NAME}!","ЛАЗЕРНЫЙ ИМПУЛЬС ОТ {NAME}!","{NAME} ВЫБИЛ ВСЕ КЕГЛИ В РЕЖИМЕ ТУРБО!"],
      bad: ["КАЛИБРОВКА ПРИЦЕЛА, {NAME}!","ПОМЕХИ В КАНАЛЕ СВЯЗИ, {NAME}!","ПЕРЕЗАПУСК ТРАЕКТОРИИ ДЛЯ {NAME}!"],
      welcome: ["НОВЫЙ ИГРОК АВТОРИЗОВАН — {NAME}!","ПОДКЛЮЧЕНИЕ КИБЕР-АТЛЕТА {NAME} ВЫПОЛНЕНО!"],
      farewell: ["СЕССИЯ {NAME} ЗАВЕРШЕНА · ДО НОВЫХ РЕКОРДОВ!","{NAME} ВЫШЕЛ ИЗ КИБЕР-АРЕНЫ!"],
      eliminated: ["АККАУНТ {NAME} ОТКЛЮЧЁН ОТ ТУРНИРА!","{NAME} ВЫБЫЛ ИЗ КИБЕР-ГОНКИ!"],
    },
  },
  mascots: [
    { emoji: "🤖", anim: "patrol", quotes: ["СИСТЕМА: ОЖИДАНИЕ БРОСКА, {NAME}…","ТРАЕКТОРИЯ РАССЧИТАНА НА 100%, {NAME}!"] },
    { emoji: "⚡", anim: "pulse", quotes: ["Протокол победы загружен, {NAME}!","Заряд на максимуме — бросай, {NAME}!"] },
    { emoji: "💠", anim: "float", quotes: ["Кристальная точность ждёт тебя, {NAME}!"] },
  ],
  ballIndicator: {
    style: "cyber-hud",
    custom: {
      frameBg: "bg-[#0a1230]/95",
      frameBorder: "border-cyan-400",
      closedCls: "bg-cyan-500/30 border-cyan-300 text-cyan-100 scale-105",
      missCls: "bg-slate-950 border-fuchsia-700 text-fuchsia-400",
      aimCls: "bg-fuchsia-600/30 border-fuchsia-300 text-white animate-pulse",
      readyCls: "bg-[#050818] border-cyan-500/40 text-cyan-300/50",
      bonusCls: "bg-gradient-to-br from-cyan-400 to-fuchsia-500 border-white text-slate-950 scale-105",
      closedIcon: "⚡",
      missIcon: "💨",
      aimIcon: "🎯",
      bonusIcon: "💠",
      label: "⚡ HUD",
      labelColor: "text-cyan-300",
      shape: "rounded-lg",
    },
  },
  pinDeck: {
    standFill: "#ecfeff",
    standStroke: "#22d3ee",
    stripeColor: "#06b6d4",
    numberColor: "#050818",
    fallenFill: "#0f172a",
    fallenStroke: "#d946ef",
    fallenNumberColor: "#f0abfc",
    deckBorder: "rgba(34,211,238,0.6)",
    deckGlow: "linear-gradient(to bottom, rgba(34,211,238,0.28), rgba(217,70,239,0.35))",
    strikeText: "⚡ OVERDRIVE STRIKE!",
    fallEffect: "glitch",
  },
  audio: {
    leadWave: "sawtooth", subWave: "sine", fx: "laser_zap", reverbMix: 0.28, rhythmStyle: "synth", tempoBpm: 126, scale: Array.of(294,349,440,523,587,698,880,1047),
  },
};
export default cyber_neon_theme;
