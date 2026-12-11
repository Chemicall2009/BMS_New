/**
 * ═══ ТЕМА BoWSys v5.33+ · «Аватар» (Пандора ULTRA+) ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Биолюминесцентная палитра  3. GPU q=1..6 (z-index:1)
 *  4. Семена Древа Душ + споры (POT 256×256)  5. Анимации avt*
 *  6. ballIndicator.custom (+bonus 🐉)  7. welcome  8. postGame
 *  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const avatar_theme: ThemePlugin = {
  id: "avatar", name: "Аватар", category: "movies",
  genre: "Фантастика", styleLabel: "ULTRA+", emoji: "🌿",
  previewBg: "linear-gradient(135deg,#020617 0%,#0e7490 48%,#7e22ce 100%)",
  board: {
    bg: "bg-gradient-to-br from-[#020617] via-[#061c38] to-[#160d35]",
    headerBg: "bg-[#041830]/95 text-[#ecfeff] border-b-2 border-cyan-400/50",
    accent: "bg-gradient-to-r from-[#06b6d4] to-[#8b5cf6]",
    accentText: "text-[#67e8f9]",
    accentGlow: "shadow-none",
    cardBg: "bg-[#071930]/90",
    cardBorder: "border-[#22d3ee]/50 border-2",
    textPrimary: "text-[#ecfeff]",
    textSecondary: "text-[#7dd3fc]",
    tableHeaderBg: "bg-gradient-to-r from-[#0891b2]/30 via-[#6d28d9]/20 to-[#0891b2]/30",
    tableRowHover: "hover:bg-[#22d3ee]/15",
    tableRowActive: "bg-gradient-to-r from-[#06b6d4]/30 via-[#8b5cf6]/20 to-[#10b981]/20 border-l-4 border-[#67e8f9]",
    timerBg: "bg-[#0891b2]",
    timerBorder: "border-[#67e8f9]",
    timerText: "text-white",
    tickerBg: "bg-[#041e38]",
    tickerText: "text-[#a5f3fc]",
    glowColor: "rgba(34,211,238,0.28)",
    fontFamily: "font-sans font-black tracking-wide",
    fxClass: "tv-theme-fx--avatar",
    customCss: `.tv-theme-avatar{background:#020617}
.tv-theme-avatar td[data-active-frame="true"]{background:rgba(34,211,238,.15);box-shadow:inset 0 0 0 1.5px rgba(103,232,249,.65)}
.tv-theme-avatar [data-pin-state="fallen"]{animation:avtPinFloat .5s ease-out 1}
.tv-theme-fx--avatar{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--avatar{display:none!important}
[data-quality="2"] .tv-theme-fx--avatar{border:3px solid rgba(34,211,238,.55)}
[data-quality="3"] .tv-theme-fx--avatar{border:3px solid rgba(103,232,249,.65);background-image:radial-gradient(circle 10px at 18% 26%,rgba(236,254,255,.9) 18%,rgba(34,211,238,.42) 52%,transparent 75%),radial-gradient(circle 12px at 56% 68%,rgba(250,245,255,.88) 18%,rgba(168,85,247,.38) 52%,transparent 75%),radial-gradient(circle 8px at 84% 34%,#6ee7b7 35%,transparent 74%);background-size:256px 256px;opacity:.48}
[data-quality="4"] .tv-theme-fx--avatar,[data-quality="5"] .tv-theme-fx--avatar,[data-quality="6"] .tv-theme-fx--avatar{border:3px solid rgba(103,232,249,.82);background-image:radial-gradient(circle 11px at 16% 24%,rgba(236,254,255,.92) 18%,rgba(34,211,238,.45) 52%,transparent 75%),radial-gradient(circle 13px at 52% 68%,rgba(250,245,255,.9) 18%,rgba(168,85,247,.4) 52%,transparent 75%),radial-gradient(circle 9px at 82% 30%,#6ee7b7 38%,transparent 74%);background-size:256px 256px;opacity:.5}
[data-quality="4"] .tv-theme-fx--avatar::before,[data-quality="5"] .tv-theme-fx--avatar::before,[data-quality="6"] .tv-theme-fx--avatar::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(circle 14px at 18% 58%,rgba(236,254,255,.95) 20%,rgba(34,211,238,.45) 48%,transparent 76%),radial-gradient(circle 12px at 48% 24%,rgba(250,245,255,.9) 20%,rgba(192,132,252,.42) 48%,transparent 76%),radial-gradient(circle 10px at 76% 72%,rgba(236,253,245,.92) 20%,rgba(52,211,153,.42) 48%,transparent 76%),radial-gradient(circle 8px at 90% 34%,#a5f3fc 40%,transparent 75%);background-size:256px 256px;opacity:.68;animation:avtSeeds 7.5s linear infinite}
[data-quality="5"] .tv-theme-fx--avatar,[data-quality="6"] .tv-theme-fx--avatar{border:4px solid #67e8f9}
[data-quality="5"] .tv-theme-fx--avatar::after,[data-quality="6"] .tv-theme-fx--avatar::after{content:"";position:absolute;inset:-64px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(ellipse 14px 5px at 24% 40%,rgba(165,243,252,.85) 35%,transparent 76%),radial-gradient(ellipse 12px 4px at 62% 24%,rgba(216,180,254,.82) 35%,transparent 76%),radial-gradient(ellipse 15px 5px at 80% 74%,rgba(110,231,183,.82) 35%,transparent 76%);background-size:256px 256px;opacity:.55;animation:avtSpores 6.5s ease-in-out infinite alternate}
[data-quality="5"].tv-theme-avatar::after,[data-quality="6"].tv-theme-avatar::after{content:"🌿 ПАНДОРА · СВЯЗЬ С ЭЙВОЙ УСТАНОВЛЕНА! 🪼";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#0e7490,#6d28d9,#065f46);border:2px solid #67e8f9;color:#ecfeff;font-size:13px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:avtBanner 18s ease-in-out infinite}
@keyframes avtSeeds{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes avtSpores{0%{transform:translate3d(-28px,18px,0)}100%{transform:translate3d(28px,-18px,0)}}
@keyframes avtBanner{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes avtPinFloat{0%{transform:translate3d(0,0,0) scale(1);opacity:1}50%{transform:translate3d(0,-6px,0) rotate(14deg) scale(.85);opacity:.7}100%{transform:translate3d(0,0,0) rotate(12deg) scale(.75);opacity:.38}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-br from-[#020617] via-[#061c38] to-[#160d35]", textClass: "text-[#67e8f9] font-sans",
    ballClass: "bg-[#0891b2]/40 border-2 border-[#67e8f9]",
    emoji: "🌿", phase2: "ЭЙВА НАПРАВИТ ТВОЙ ШАР!", cta: "Сделай бросок в ритме Пандоры!",
  },
  standby: { color: "#67e8f9", rgb: "103,232,249", second: "#a855f7", gradient: "from-cyan-200 via-sky-400 to-purple-500" },
  welcome: {
    title: "ДОБРО ПОЖАЛОВАТЬ НА ПАНДОРУ!",
    subtitle: "Связь с Эйвой установлена · Удачной охоты!",
    badge: "🌿 ПАНДОРА · ЭЙВА", borderColor: "#22d3ee", glowColor: "rgba(34,211,238,0.75)",
    emojis: ["🌿","🪼","🐉","💠"],
  },
  postGame: {
    bg: "bg-gradient-to-br from-[#020617] via-[#061c38] to-[#160d35]", trophy: "🐉",
    title: "ОХОТА НА ПАНДОРЕ ЗАВЕРШЕНА!", subtitle: "ЭЙВА ПРИВЕТСТВУЕТ ВЕЛИКОГО ВОИНА!",
    winnerBadge: "🐉 ТОРУК МАКТО", titleClass: "text-[#67e8f9]",
  },
  banners: {
    border: "#22d3ee", glow: "rgba(34,211,238,0.8)", anim: "float", badge: "🌿 Пандора ULTRA+",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#041830] via-[#1e1b4b] to-[#064e3b]",
      border: "border-[#67e8f9]", text: "text-[#ecfeff]", font: "font-sans font-black tracking-wider",
    },
    emojis: {
      STRIKE: ["🌿","🐉","💙","✨","🪼"],
      DOUBLE: ["🪼","💠","🌿","✨"],
      TRIPLE: ["🐉","🌿","💠","🔥"],
      TURKEY: ["🐉","🔥","🌿","💙","👑"],
      QUAD: ["👑","🐉","💠","🌿"],
      FIVE_PLUS: ["🌟","🐉","💠","👑"],
      PERFECT: ["👑","🐉","💎","🌿","🏆"],
      SPARE: ["🌿","✨","💎","🦋"],
      SPLIT: ["🦋","🌿","✨"],
      FOUL: ["⚠️","🚫","🔻"],
      GUTTER: ["🍃","💨","🌿"],
      MISS: ["🌀","💨","🌿"],
      PLAYER_JOINED: ["🌿","🪼","💙","✨"],
      PLAYER_LEFT: ["🦋","🌿","💫"],
      PLAYER_ELIMINATED: ["🐉","🌑","🌿"],
      PLAYER_LIFE_LOST: ["💔","🪼","⚠️"],
      _any: ["🌿","💙","✨"],
    },
    phrases: {
      good: ["СИЛА ЭЙВЫ НАПРАВИЛА ШАР {NAME}!","{NAME} ПОКОРЯЕТ ПАНДОРУ ИДЕАЛЬНЫМ БРОСКОМ!","ДРЕВО ДУШ ЛИКУЕТ — БРАВО, {NAME}!","ПОЛЁТ ТОРУК МАКТО ОТ {NAME}!"],
      bad: ["СВЯЗЬ С ЭЙВОЙ ВОССТАНАВЛИВАЕТСЯ, {NAME}!","ПРИСЛУШАЙСЯ К ЛЕСУ, {NAME}!","ВЕТЕР ПАНДОРЫ УНЁС ШАР {NAME}!"],
      welcome: ["Я ТЕБЯ ВИЖУ, {NAME} — ДОБРО ПОЖАЛОВАТЬ В КЛАН!","ЭЙВА ПРИВЕТСТВУЕТ НОВОГО ВОИНА: {NAME}!"],
      farewell: ["ДО НОВОЙ ВСТРЕЧИ ПОД СЕНЬЮ ДРЕВА ДУШ, {NAME}!","ПУТЬ ВОИНА {NAME} НА СЕГОДНЯ ЗАВЕРШЁН!"],
      eliminated: ["ОХОТА ДЛЯ {NAME} ЗАВЕРШЕНА — ЭЙВА БЛАГОДАРИТ ЗА БОРЬБУ!","{NAME} ПОКИДАЕТ ТРОПУ ИСПЫТАНИЙ ПАНДОРЫ!"],
    },
  },
  mascots: [
    { name: "Джейк", role: "Воин На’ви", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23022c22%22%20stroke%3D%22%2322d3ee%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%2322d3ee%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%230284c7%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M36%2044%20C40%2024%2080%2024%2084%2044%20Z%22%20fill%3D%22%230f172a%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%23facc15%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%23facc15%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Ccircle%20cx%3D%2248%22%20cy%3D%2244%22%20r%3D%221.5%22%20fill%3D%22%23e0f2fe%22%2F%3E%3Ccircle%20cx%3D%2272%22%20cy%3D%2244%22%20r%3D%221.5%22%20fill%3D%22%23e0f2fe%22%2F%3E%3C%2Fsvg%3E", emoji: "🌿", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
    { name: "Нейтири", role: "Охотница Оматикайя", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23064e3b%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%2338bdf8%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%230369a1%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M34%2052%20C36%2022%2084%2022%2086%2052%20Z%22%20fill%3D%22%2309090b%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%23fde047%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%23fde047%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M44%2072%20L60%2078%20L76%2072%22%20fill%3D%22none%22%20stroke%3D%22%23facc15%22%20stroke-width%3D%223%22%2F%3E%3C%2Fsvg%3E", emoji: "🏹", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
    { name: "Икран", role: "Горный Банши", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%23083344%22%20stroke%3D%22%232dd4bf%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%232dd4bf%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%230d9488%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Cpolygon%20points%3D%2234%2C42%2052%2C26%2060%2C40%2068%2C26%2086%2C42%22%20fill%3D%22%23f97316%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%23fef08a%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%23fef08a%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E", emoji: "🐉", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
    { name: "Эйва", role: "Дух Пандоры", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20120%20120%22%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2256%22%20fill%3D%22%231e1b4b%22%20stroke%3D%22%23c084fc%22%20stroke-width%3D%225%22%2F%3E%3Cpath%20d%3D%22M24%20114%20C28%2084%2092%2084%2096%20114%20Z%22%20fill%3D%22%23c084fc%22%20opacity%3D%220.9%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2254%22%20r%3D%2224%22%20fill%3D%22%2338bdf8%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.2%22%2F%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2230%22%20r%3D%2210%22%20fill%3D%22%23a855f7%22%20opacity%3D%220.7%22%2F%3E%3Ccircle%20cx%3D%2251%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2269%22%20cy%3D%2252%22%20r%3D%223.2%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M51%2064%20Q60%2071%2069%2064%22%20fill%3D%22none%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%2F%3E%3C%2Fsvg%3E", emoji: "✨", anim: "float", quotes: ["Отличный бросок, {NAME}!", "Время страйка!"] },
  ],
  ballIndicator: {
    style: "pandora-seeds",
    custom: {
      frameBg: "bg-[#041830]/95", frameBorder: "border-cyan-400",
      closedCls: "bg-gradient-to-br from-[#06b6d4] to-[#8b5cf6] border-[#a5f3fc] text-white scale-105",
      missCls: "bg-slate-900 border-slate-700 text-slate-400",
      aimCls: "bg-[#0e7490]/90 border-[#67e8f9] text-[#ecfeff] animate-pulse",
      readyCls: "bg-[#031224] border-cyan-500/45 text-cyan-200/55",
      bonusCls: "bg-gradient-to-br from-[#6ee7b7] via-[#22d3ee] to-[#a855f7] border-white text-slate-950 scale-105",
      closedIcon: "💠", missIcon: "🍃", aimIcon: "🪼", bonusIcon: "🐉",
      label: "🌿 ЭЙВА", labelColor: "text-[#67e8f9]", shape: "rounded-full",
    },
  },
  pinDeck: {
    standFill: "#ecfeff", standStroke: "#22d3ee", stripeColor: "#a855f7", numberColor: "#041830",
    fallenFill: "#1e1b4b", fallenStroke: "#7e22ce", fallenNumberColor: "#d8b4fe",
    deckBorder: "rgba(103,232,249,0.55)",
    deckGlow: "linear-gradient(to bottom, rgba(168,85,247,0.28), rgba(34,211,238,0.38))",
    strikeText: "🌿 СИЛА ЭЙВЫ!", fallEffect: "sparks",
  },
  audio: {
    leadWave: "sine",
    subWave: "triangle",
    fx: "cosmic_pad",
    reverbMix: 0.20,
    rhythmStyle: "oriental",
    tempoBpm: 108,
    scale: Array.of(330.0, 370.0, 494.0, 659.0, 740.0, 880.0, 988.0, 1175.0),
    strikeJingle: {
      notes: [330.0, 494.0, 740.0, 880.0, 1175.0, 880.0, 740.0, 494.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "sine",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [330.0, 494.0, 740.0, 988.0, 1175.0, 988.0, 740.0, 494.0, 330.0, 494.0, 740.0, 880.0, 1175.0, 880.0, 740.0, 494.0, 330.0, 659.0, 880.0, 1175.0, 370.0, 1175.0, 880.0, 659.0, 330.0, 494.0, 740.0, 988.0, 1175.0, 988.0, 740.0, 494.0],
      durs: [0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.222, 0.42],
      wave: "sine",
    },
    missJingle: {
      notes: [659.0, 494.0, 370.0, 330.0],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "triangle",
    },
    bgLoop: {
      notes: [330.0, 494.0, 740.0, 988.0, 1175.0, 988.0, 740.0, 494.0, 330.0, 494.0, 740.0, 880.0, 1175.0, 880.0, 740.0, 494.0],
      bass: [165.0, 247.0, 370.0, 494.0, 587.5, 494.0, 370.0, 247.0, 165.0, 247.0, 370.0, 440.0, 587.5, 440.0, 370.0, 247.0],
      stepMs: 222,
      wave: "sine",
    },
    sfx: {
      strike: "avatar_strike",
      spare: "avatar_spare",
      miss: "avatar_miss",
      foul: "avatar_foul",
    },
  },
};
export default avatar_theme;
