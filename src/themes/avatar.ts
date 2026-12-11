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
    { name: "Воин На’ви", role: "Охотник Пандоры", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23020617%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%230e7490%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M36%2052%20C36%2026%2092%2026%2092%2052%20C92%2074%2076%2088%2064%2088%20C52%2088%2036%2074%2036%2052%20Z%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23facc15%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%23facc15%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🌿", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Снайпер", role: "Мастер Страйков", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230e7490%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23020617%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%231e293b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M36%2052%20C36%2026%2092%2026%2092%2052%20C92%2074%2076%2088%2064%2088%20C52%2088%2036%2074%2036%2052%20Z%22%20fill%3D%22%23fde68a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2239%22%20y%3D%2247%22%20width%3D%2250%22%20height%3D%2214%22%20rx%3D%227%22%20fill%3D%22%2309090b%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2245%22%20y1%3D%2254%22%20x2%3D%2283%22%20y2%3D%2254%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M40%2062%20L88%2062%20L82%2084%20L64%2090%20L46%2084%20Z%22%20fill%3D%22%237e22ce%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.2%22%2F%3E%3Cpath%20d%3D%22M50%2070%20L78%2070%20M54%2077%20L74%2077%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⚡", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Валькирия", role: "Звезда Арены", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23020617%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M36%2052%20C36%2026%2092%2026%2092%2052%20C92%2074%2076%2088%2064%2088%20C52%2088%2036%2074%2036%2052%20Z%22%20fill%3D%22%23fdba74%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%237e22ce%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%225%22%20fill%3D%22%237e22ce%22%2F%3E%3Ccircle%20cx%3D%2253%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Ccircle%20cx%3D%2275%22%20cy%3D%2255%22%20r%3D%222%22%20fill%3D%22%23ffffff%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Титан", role: "Защитник Клуба", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23020617%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230f172a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M36%2052%20C36%2026%2092%2026%2092%2052%20C92%2074%2076%2088%2064%2088%20C52%2088%2036%2074%2036%2052%20Z%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%221.8%22%2F%3E%3Crect%20x%3D%2267%22%20y%3D%2248%22%20width%3D%2221%22%20height%3D%2212%22%20rx%3D%223%22%20fill%3D%22%2309090b%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%221.8%22%2F%3E%3Cline%20x1%3D%2261%22%20y1%3D%2252%22%20x2%3D%2267%22%20y2%3D%2252%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%222.2%22%2F%3E%3Cline%20x1%3D%2244%22%20y1%3D%2251%22%20x2%3D%2252%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cline%20x1%3D%2271%22%20y1%3D%2251%22%20x2%3D%2279%22%20y2%3D%2257%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.6%22%20opacity%3D%220.6%22%2F%3E%3Cpath%20d%3D%22M40%2062%20C40%2088%2088%2088%2088%2062%20C78%2068%2050%2068%2040%2062%20Z%22%20fill%3D%22%23334155%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M56%2070%20Q64%2075%2072%2070%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏆", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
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
