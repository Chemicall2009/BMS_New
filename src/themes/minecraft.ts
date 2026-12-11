/**
 * ═══ ТЕМА BoWSys v5.33+ · «Minecraft» ULTRA+ ═══
 * Все 11 компонентов самодостаточны внутри файла:
 *  1. Разметка/типографика  2. Палитра  3. GPU q=1..6 (z-index:1)
 *  4. Частицы POT 256×256  5. Анимации  6. ballIndicator.custom (+bonus)
 *  7. welcome  8. postGame  9. banners + bannerStyle  10. mascots ×3  11. pinDeck
 */
import type { ThemePlugin } from "./types";

const minecraft_theme: ThemePlugin = {
  id: "minecraft", name: "Minecraft", category: "games",
  genre: "Песочница", styleLabel: "ULTRA+", emoji: "⛏️",
  previewBg: "linear-gradient(135deg,#365314 0%,#4d7c0f 45%,#0e7490 100%)",
  board: {
    bg: "bg-gradient-to-b from-[#162606] via-[#1f330a] to-[#23180f]",
    headerBg: "bg-[#1a2c08] text-lime-100 border-b-4 border-[#65a30d]",
    accent: "bg-[#22d3ee]",
    accentText: "text-[#67e8f9]",
    cardBg: "bg-[#1e150e]/95",
    cardBorder: "border-[#65a30d] border-4",
    textPrimary: "text-stone-100",
    textSecondary: "text-lime-300",
    tableHeaderBg: "bg-[#365314]/85",
    tableRowHover: "hover:bg-[#4d7c0f]/30",
    tableRowActive: "bg-[#0e7490]/45 border-l-4 border-[#22d3ee]",
    timerBg: "bg-[#16a34a]",
    timerBorder: "border-lime-200",
    timerText: "text-white",
    tickerBg: "bg-[#1c140d]",
    tickerText: "text-[#67e8f9]",
    glowColor: "rgba(34,211,238,0.22)",
    fontFamily: "font-sans font-black",
    accentGlow: "shadow-none",
    fxClass: "tv-theme-fx--minecraft",
    customCss: `.tv-theme-minecraft{background:#162606}
.tv-theme-minecraft td[data-active-frame="true"]{background:rgba(34,211,238,.16);box-shadow:inset 0 0 0 2px #22d3ee}
.tv-theme-minecraft [data-pin-state="fallen"]{animation:mcPinBlock .45s steps(2,end) 1}
.tv-theme-fx--minecraft{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1;transform:translateZ(0);backface-visibility:hidden;will-change:opacity,transform}
[data-quality="1"] .tv-theme-fx--minecraft{display:none!important}
[data-quality="2"] .tv-theme-fx--minecraft{border:4px solid #65a30d}
[data-quality="3"] .tv-theme-fx--minecraft{border:4px solid #84cc16;background-image:radial-gradient(5px 5px at 18% 24%,#22d3ee 55%,transparent 60%),radial-gradient(5px 5px at 54% 68%,#4ade80 55%,transparent 60%),radial-gradient(5px 5px at 84% 32%,#facc15 55%,transparent 60%);background-size:256px 256px;opacity:.45}
[data-quality="4"] .tv-theme-fx--minecraft,[data-quality="5"] .tv-theme-fx--minecraft,[data-quality="6"] .tv-theme-fx--minecraft{border:4px solid #22d3ee;background-image:radial-gradient(6px 6px at 14% 22%,#67e8f9 50%,#0891b2 68%,transparent 72%),radial-gradient(5px 5px at 46% 66%,#bef264 50%,#65a30d 68%,transparent 72%),radial-gradient(6px 6px at 78% 28%,#fde047 50%,#ca8a04 68%,transparent 72%),radial-gradient(5px 5px at 88% 78%,#22d3ee 50%,#0e7490 68%,transparent 72%);background-size:256px 256px;opacity:.42}
[data-quality="4"] .tv-theme-fx--minecraft::before,[data-quality="5"] .tv-theme-fx--minecraft::before,[data-quality="6"] .tv-theme-fx--minecraft::before{content:"";position:absolute;inset:-64px 0;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(6px 6px at 10% 18%,#fff 25%,#22d3ee 60%,transparent 66%),radial-gradient(5px 5px at 26% 56%,#fef08a 30%,#84cc16 62%,transparent 68%),radial-gradient(7px 7px at 42% 30%,#cffafe 25%,#06b6d4 60%,transparent 66%),radial-gradient(5px 5px at 58% 76%,#fef08a 30%,#eab308 62%,transparent 68%),radial-gradient(6px 6px at 74% 22%,#fff 25%,#4ade80 60%,transparent 66%),radial-gradient(5px 5px at 88% 64%,#cffafe 30%,#22d3ee 62%,transparent 68%);background-size:256px 256px;opacity:.55;animation:mcXpUp 6.5s linear infinite}
[data-quality="5"] .tv-theme-fx--minecraft,[data-quality="6"] .tv-theme-fx--minecraft{border:4px solid #67e8f9}
[data-quality="5"] .tv-theme-fx--minecraft::after,[data-quality="6"] .tv-theme-fx--minecraft::after{content:"";position:absolute;inset:-48px;transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;background-image:radial-gradient(7px 7px at 16% 24%,#fff 25%,#22d3ee 58%,transparent 64%),radial-gradient(6px 6px at 34% 68%,#fef08a 30%,#4ade80 60%,transparent 66%),radial-gradient(7px 7px at 52% 18%,#fff 25%,#38bdf8 58%,transparent 64%),radial-gradient(6px 6px at 68% 62%,#fef08a 30%,#facc15 60%,transparent 66%),radial-gradient(7px 7px at 84% 30%,#fff 25%,#22d3ee 58%,transparent 64%),radial-gradient(6px 6px at 94% 78%,#fef08a 30%,#a855f7 60%,transparent 66%);background-size:256px 256px;opacity:.45;animation:mcGemDrift 7.5s ease-in-out infinite alternate}
[data-quality="4"].tv-theme-minecraft::after,[data-quality="5"].tv-theme-minecraft::after,[data-quality="6"].tv-theme-minecraft::after{content:"🏆 ДОСТИЖЕНИЕ: АЛМАЗНЫЙ СТРАЙК! 💎";position:absolute;top:66px;right:22px;z-index:45;pointer-events:none;padding:7px 14px;border-radius:0;background:#292524;border:3px solid #22d3ee;color:#facc15;font-size:13px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;transform:translate3d(130%,0,0);backface-visibility:hidden;will-change:transform,opacity;animation:mcAdvPop 18s ease-in-out infinite}
@keyframes mcXpUp{0%{transform:translate3d(0,64px,0)}100%{transform:translate3d(0,0,0)}}
@keyframes mcGemDrift{0%{transform:translate3d(-20px,-16px,0)}100%{transform:translate3d(20px,16px,0)}}
@keyframes mcAdvPop{0%,70%{transform:translate3d(130%,0,0);opacity:0}75%,91%{transform:translate3d(0,0,0);opacity:1}96%,100%{transform:translate3d(130%,0,0);opacity:0}}
@keyframes mcPinBlock{0%{transform:translate3d(0,0,0) scale(1);opacity:1}45%{transform:translate3d(0,-5px,0) rotate(-14deg) scale(.84);opacity:.78}100%{transform:translate3d(0,0,0) rotate(-12deg) scale(.75);opacity:.38}}`,
  },
  idle: {
    bgClass: "bg-gradient-to-b from-[#162606] via-[#1f330a] to-[#23180f]", textClass: "text-[#67e8f9]", ballClass: "bg-[#22d3ee]/20 border-4 border-lime-400",
    emoji: "⛏️", phase2: "ДОБУДЬ АЛМАЗНЫЙ СТРАЙК!", cta: "Запусти шар в шахту приключений!",
  },
  standby: { color: "#22d3ee", rgb: "34,211,238", second: "#65a30d", gradient: "from-lime-400 via-emerald-500 to-cyan-400" },
  welcome: {
    title: "НОВЫЙ МИР СОЗДАН · ВПЕРЁД ЗА АЛМАЗАМИ!",
    subtitle: "Алмазная кирка наготове · Собери максимум сфер опыта XP!",
    badge: "⛏️ MINECRAFT · CRAFT",
    borderColor: "#22d3ee",
    glowColor: "rgba(34,211,238,0.75)",
    emojis: ["⛏️","💎","🧱","💚"],
  },
  postGame: {
    bg: "bg-gradient-to-b from-[#162606] via-[#1f330a] to-[#23180f]",
    trophy: "💎",
    title: "ДОСТИЖЕНИЕ ВЫПОЛНЕНО!",
    subtitle: "ПОЛНЫЙ СУНДУК АЛМАЗОВ И ОПЫТА!",
    winnerBadge: "⛏️ АЛМАЗНЫЙ МАСТЕР",
    titleClass: "text-[#67e8f9]",
  },
  banners: {
    border: "#22d3ee", glow: "rgba(34,211,238,0.75)", badge: "⛏️ Minecraft ULTRA+", anim: "spark",
    bannerStyle: {
      bg: "bg-gradient-to-r from-[#1a2c08] via-[#292524] to-[#0e7490]",
      border: "border-[#22d3ee]",
      text: "text-[#facc15]",
      font: "font-sans font-black tracking-wide",
    },
    emojis: {
      STRIKE: ["💎","⛏️","💚","🔥","💥"],
      DOUBLE: ["💎","💎","💚"],
      TRIPLE: ["💚","💎","⛏️","🔥"],
      TURKEY: ["👑","💎","⛏️","🏆","💚"],
      QUAD: ["💎","👑","⛏️","💚"],
      FIVE_PLUS: ["🌟","👑","💎","⛏️"],
      PERFECT: ["👑","💎","⛏️","🏆","💚"],
      SPARE: ["💚","⛏️","✨","🧱"],
      SPLIT: ["🧱","⛏️","💎"],
      FOUL: ["🧨","⚠️","💥"],
      GUTTER: ["🕳️","💨","⛏️"],
      MISS: ["🧱","💨","⛏️"],
      PLAYER_JOINED: ["⛏️","💎","💚","✨"],
      PLAYER_LEFT: ["👋","⛏️","💎"],
      PLAYER_ELIMINATED: ["💀","🧨","⛏️"],
      PLAYER_LIFE_LOST: ["💔","⛏️","⚠️"],
      _any: ["⛏️","💎","💚"],
    },
    phrases: {
      good: ["АЛМАЗНЫЙ СТРАЙК ОТ {NAME}! +100 XP!","КРИТИЧЕСКИЙ УДАР КИРКОЙ, {NAME}!","ПОЛНЫЙ СУНДУК ПОБЕДЫ, {NAME}!"],
      bad: ["КРИПЕР НЕ ПРОЙДЁТ, {NAME}!","ДОБУДЕМ ВСЕ КЕГЛИ НА СЛЕДУЮЩЕМ ХОДУ, {NAME}!"],
      welcome: ["{NAME} ПРИСОЕДИНИЛСЯ К СЕРВЕРУ!","НОВЫЙ ИГРОК НА СЕРВЕРЕ — ПРИВЕТСТВУЕМ {NAME}!"],
      farewell: ["{NAME} ВЫШЕЛ С СЕРВЕРА · ДО НОВЫХ КРАФТОВ!","ОТЛИЧНАЯ ДОБЫЧА, {NAME}!"],
      eliminated: ["{NAME} УПАЛ В ЛАВУ ТУРНИРА — ВЫБЫВАЕТ!","ПРИКЛЮЧЕНИЕ ДЛЯ {NAME} ОКОНЧЕНО!"],
    },
  },
  mascots: [
    { name: "Стив", role: "Шахтёр Алмазов", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%2314532d%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23052e16%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%234ade80%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%234ade80%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%230284c7%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%2338bdf8%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2252%22%20rx%3D%226%22%20fill%3D%22%23d97706%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Crect%20x%3D%2246%22%20y%3D%2248%22%20width%3D%2210%22%20height%3D%2210%22%20fill%3D%22%231e3a8a%22%2F%3E%3Crect%20x%3D%2272%22%20y%3D%2248%22%20width%3D%2210%22%20height%3D%2210%22%20fill%3D%22%231e3a8a%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "⛏️", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Крипер", role: "Взрывной гость", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23166534%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23052e16%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2386efac%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2386efac%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2315803d%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%234ade80%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2252%22%20rx%3D%226%22%20fill%3D%22%2322c55e%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Crect%20x%3D%2246%22%20y%3D%2248%22%20width%3D%2210%22%20height%3D%2210%22%20fill%3D%22%2309090b%22%2F%3E%3Crect%20x%3D%2272%22%20y%3D%2248%22%20width%3D%2210%22%20height%3D%2210%22%20fill%3D%22%2309090b%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "💥", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Алекс", role: "Лучник Крафта", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23065f46%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23022c22%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%2334d399%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%2334d399%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2316a34a%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23a3e635%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2252%22%20rx%3D%226%22%20fill%3D%22%23fed7aa%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Crect%20x%3D%2246%22%20y%3D%2248%22%20width%3D%2210%22%20height%3D%2210%22%20fill%3D%22%2315803d%22%2F%3E%3Crect%20x%3D%2272%22%20y%3D%2248%22%20width%3D%2210%22%20height%3D%2210%22%20fill%3D%22%2315803d%22%2F%3E%3Cpath%20d%3D%22M53%2070%20Q64%2078%2075%2070%22%20fill%3D%22none%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🏹", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
    { name: "Эндермен", role: "Странник Края", avatar: "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22bg%22%20cx%3D%2235%25%22%20cy%3D%2228%25%22%20r%3D%2275%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%232e1065%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%2309090b%22%2F%3E%3C%2FradialGradient%3E%3ClinearGradient%20id%3D%22shine%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%22100%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220.35%22%2F%3E%3Cstop%20offset%3D%2255%25%22%20stop-color%3D%22%23ffffff%22%20stop-opacity%3D%220%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2260%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22%23c084fc%22%20stroke-width%3D%225%22%2F%3E%3Ccircle%20cx%3D%2264%22%20cy%3D%2264%22%20r%3D%2254%22%20fill%3D%22none%22%20stroke%3D%22%23c084fc%22%20stroke-width%3D%221.5%22%20stroke-opacity%3D%220.55%22%2F%3E%3Cpath%20d%3D%22M20%20122%20C24%2088%20104%2088%20108%20122%20Z%22%20fill%3D%22%2309090b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M44%2092%20L64%20114%20L84%2092%22%20fill%3D%22none%22%20stroke%3D%22%23a855f7%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2234%22%20width%3D%2252%22%20height%3D%2252%22%20rx%3D%226%22%20fill%3D%22%2318181b%22%20stroke%3D%22%2309090b%22%20stroke-width%3D%222.6%22%2F%3E%3Crect%20x%3D%2246%22%20y%3D%2248%22%20width%3D%2210%22%20height%3D%2210%22%20fill%3D%22%23e879f9%22%2F%3E%3Crect%20x%3D%2272%22%20y%3D%2248%22%20width%3D%2210%22%20height%3D%2210%22%20fill%3D%22%23e879f9%22%2F%3E%3Cpath%20d%3D%22M20%2046%20A48%2048%200%200%201%20108%2046%20A54%2042%200%200%200%2020%2046%20Z%22%20fill%3D%22url%28%23shine%29%22%2F%3E%3C%2Fsvg%3E", emoji: "🔮", anim: "float", quotes: ["Мощный бросок, {NAME}!", "Идём на страйк!"] },
  ],
  ballIndicator: {
    style: "minecraft-blocks",
    custom: {
      frameBg: "bg-[#292524]/95",
      frameBorder: "border-[#65a30d]",
      closedCls: "bg-[#0e7490] border-[#22d3ee] text-white scale-105",
      missCls: "bg-stone-900 border-stone-700 text-stone-400",
      aimCls: "bg-[#365314] border-[#facc15] text-[#facc15] animate-pulse",
      readyCls: "bg-[#1c1917] border-[#65a30d]/50 text-lime-200/60",
      bonusCls: "bg-gradient-to-br from-[#22d3ee] to-[#4ade80] border-white text-slate-950 scale-105",
      closedIcon: "💎",
      missIcon: "🧱",
      aimIcon: "🎯",
      bonusIcon: "👑",
      label: "⛏️ CRAFT",
      labelColor: "text-[#67e8f9]",
      shape: "rounded-none",
    },
  },
  pinDeck: {
    standFill: "#f5f5f4",
    standStroke: "#65a30d",
    stripeColor: "#22d3ee",
    numberColor: "#1a2c08",
    fallenFill: "#292524",
    fallenStroke: "#65a30d",
    fallenNumberColor: "#bef264",
    deckBorder: "rgba(34,211,238,0.65)",
    deckGlow: "linear-gradient(to bottom, rgba(101,163,13,0.35), rgba(34,211,238,0.35))",
    strikeText: "💎 АЛМАЗНЫЙ СТРАЙК!",
    fallEffect: "shatter",
  },
  audio: {
    leadWave: "square",
    subWave: "triangle",
    fx: "craft_xp",
    reverbMix: 0.20,
    rhythmStyle: "arcade",
    tempoBpm: 120,
    scale: Array.of(261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5, 1318.5),
    strikeJingle: {
      notes: [261.63, 392.0, 659.25, 783.99, 1318.5, 783.99, 659.25, 392.0],
      durs: [0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.11, 0.3],
      wave: "square",
      subWave: "triangle",
    },
    welcomeJingle: {
      notes: [261.63, 329.63, 392.0, 523.25, 659.25, 523.25, 392.0, 329.63, 261.63, 329.63, 392.0, 659.25, 783.99, 659.25, 392.0, 329.63, 261.63, 392.0, 659.25, 783.99, 1318.5, 783.99, 659.25, 392.0, 261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1318.5, 1318.5],
      durs: [0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.42],
      wave: "square",
    },
    missJingle: {
      notes: [523.25, 392.0, 329.63, 261.63],
      durs: [0.11, 0.11, 0.11, 0.26],
      wave: "triangle",
    },
    bgLoop: {
      notes: [261.63, 329.63, 392.0, 523.25, 659.25, 523.25, 392.0, 329.63, 261.63, 329.63, 392.0, 659.25, 783.99, 659.25, 392.0, 329.63],
      bass: [130.81, 164.81, 196.0, 261.62, 329.62, 261.62, 196.0, 164.81, 130.81, 164.81, 196.0, 329.62, 392.0, 329.62, 196.0, 164.81],
      stepMs: 200,
      wave: "square",
    },
    sfx: {
      strike: "minecraft_strike",
      spare: "minecraft_spare",
      miss: "minecraft_miss",
      foul: "minecraft_foul",
    },
  },
};
export default minecraft_theme;
