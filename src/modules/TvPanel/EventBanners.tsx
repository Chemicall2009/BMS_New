import React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { tvSounds } from "./tvSounds";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ── Event banner helpers ───────────────────────────────────
export const BANNER_CONFIG: Record<string, { text: string; color: string; glow: string }> = {
  STRIKE:   { text: "СТРАЙК!",           color: "text-amber-300",   glow: "drop-shadow-[0_0_40px_rgba(251,191,36,0.9)]" },
  SPARE:    { text: "СПЭР!",             color: "text-sky-300",     glow: "drop-shadow-[0_0_40px_rgba(56,189,248,0.8)]" },
  DOUBLE:   { text: "ДВА ПОДРЯД!",       color: "text-amber-300",   glow: "drop-shadow-[0_0_50px_rgba(251,191,36,0.9)]" },
  TRIPLE:   { text: "ТРИ ПОДРЯД!",       color: "text-orange-300",  glow: "drop-shadow-[0_0_50px_rgba(251,146,60,0.95)]" },
  TURKEY:   { text: "ТУРКИ!",            color: "text-orange-300",  glow: "drop-shadow-[0_0_60px_rgba(251,146,60,1)]" },
  QUAD:     { text: "4 СТРАЙКА!",        color: "text-orange-200",  glow: "drop-shadow-[0_0_60px_rgba(251,146,60,1)]" },
  FIVE_PLUS:{ text: "5+ СТРАЙКОВ!",      color: "text-amber-200",   glow: "drop-shadow-[0_0_70px_rgba(251,191,36,1)]" },
  PERFECT:  { text: "ИДЕАЛЬНАЯ ИГРА!",   color: "text-yellow-200",  glow: "drop-shadow-[0_0_80px_rgba(254,240,138,1)]" },
  FOUL:     { text: "ЗАСТУП!",           color: "text-rose-400",    glow: "drop-shadow-[0_0_40px_rgba(244,63,94,0.9)]" },
  GUTTER:   { text: "МИМО!",             color: "text-slate-300",   glow: "drop-shadow-[0_0_30px_rgba(148,163,184,0.7)]" },
  SPLIT:    { text: "СПЛИТ!",            color: "text-purple-300",  glow: "drop-shadow-[0_0_40px_rgba(168,85,247,0.8)]" },
  MISS:     { text: "ПРОМАХ!",           color: "text-slate-400",   glow: "drop-shadow-[0_0_20px_rgba(100,116,139,0.5)]" },
};
export const CONFETTI_TYPES = new Set(["TURKEY", "QUAD", "FIVE_PLUS", "TRIPLE", "PERFECT", "STRIKE"]);

// Озвучка под режим игры (детский / 18+)
export const KIDS_ICONS: Record<string, { icon: string; color: string; ring: string }> = {
  STRIKE:    { icon: "⭐", color: "#fbbf24", ring: "rgba(251,191,36,.55)" },
  SPARE:     { icon: "🎳", color: "#38bdf8", ring: "rgba(56,189,248,.55)" },
  DOUBLE:    { icon: "🌟", color: "#fbbf24", ring: "rgba(251,191,36,.55)" },
  TRIPLE:    { icon: "🔥", color: "#fb923c", ring: "rgba(251,146,60,.6)" },
  TURKEY:    { icon: "🦃", color: "#fb923c", ring: "rgba(251,146,60,.6)" },
  QUAD:      { icon: "🏆", color: "#fde047", ring: "rgba(253,224,71,.6)" },
  FIVE_PLUS: { icon: "👑", color: "#fde047", ring: "rgba(253,224,71,.65)" },
  PERFECT:   { icon: "🎊", color: "#a7f3d0", ring: "rgba(167,243,208,.6)" },
  FOUL:      { icon: "🙈", color: "#fb7185", ring: "rgba(251,113,133,.55)" },
  GUTTER:    { icon: "😅", color: "#94a3b8", ring: "rgba(148,163,184,.45)" },
  MISS:      { icon: "😬", color: "#94a3b8", ring: "rgba(148,163,184,.45)" },
  SPLIT:     { icon: "😮", color: "#c084fc", ring: "rgba(192,132,252,.55)" },
};

export const TONE_BANNER: Record<string, Record<string, string[]>> = {
  // Детский режим — ТОЛЬКО иконки (EventBanner использует KIDS_ICONS), текстов нет.
  kids: {},

  // 18+ — только при tone=adult (проверка safeTone в EventBanner).
  adult: {
    STRIKE: [
      "ОХУЕТЬ, ВСЁ В ДРЕБЕЗГИ, ЕБАНАТ!",
      "ХУЙКНУЛ ТАК ХУЙКНУЛ, РАСПИЗДЯЙ!",
      "СНЁС БОМЖЕЙ, КРАСАВА, БЛЯДЬ!",
      "ПИЗДАТО ПРИЛЕТЕЛО, ХУЙЛАПАН!",
      "ПО ЕБАЛУ КЕГЛЯМ! МОЖЕШЬ ЖЕ, ЕБЛАН!",
      "ЁБАНЫЙ ВРОТ, ВОТ ЭТО БОМБА!",
      "ЕБАШЬ ЕЩЁ, МУДОЗВОН!",
      "РАЗМОЗЖИЛ В ХЛАМ, СУКА!",
    ],
    SPARE: [
      "ДОСОСАЛ-ТАКИ, ХИТРОЖОПЫЙ!",
      "ОБРЫГАН, НО ДОБИЛ! ЗАСЧИТАНО!",
      "ВЫДРОЧИЛ ВСЁ ДО КАПЛИ, ЕБАНАТ!",
      "ЕЛЕ ПОПАС, БЛЯДЬ, НО ЕБАТЬ МОЛОДЕЦ!",
      "ПОДЧИСТИЛ ГОМНО, МУДОЗВОН!",
      "ХУЙ С ТОБОЙ, СМЕШИ ДАЛЬШЕ!",
      "С РАКОМ, НО СДЕЛАЛ, ПИЗДЮК!",
      "ВЫСКРЕБ ИЗ ЖОПЫ, ПОЕХАЛИ!",
    ],
    DOUBLE: [
      "ДВА РАЗА ПО ЕБАЛУ! НЕХУЙСТВЕННО!",
      "ВТОРОЙ ПОШЁЛ, НЕ ОБОСРИСЬ, ЕБАНАТ!",
      "ДА ТЫ СУКА ОПАСНЫЙ, ХУЙЛАПАН!",
      "ДВОЙНОЙ ВТЫК! БЛЯДЬ, ТАК ДЕРЖАТЬ!",
      "ОХУЕТЬ С ДВОЕЧКИ, МУДОЗВОН!",
      "ПОПЁРЛО, ЕБАТЬ! СМАЗЫВАЙ ЛАНЕЙ!",
      "ВТОРОЙ В СЕРДЦЕ, ДОЛБОЁБ!",
      "СУЧИЙ ПОТРОХ, ПОШЁЛ В РАЗНОС!",
    ],
    TRIPLE: [
      "ТРИПЛ, ЕБАТЬ ТЕБЯ В СРАКУ!",
      "ХЕТ-ТРИК, СУКА! ТЫ ЧЁ, СУМА СШЁЛ, ЕБАНАТ?",
      "ПТИЧКА В АНУСЕ, А ТЫ В ОГНЕ, ХУЙЛАПАН!",
      "ХУЯРИШЬ КАК НЕВЕСОМЫЙ, ДОЛБОЁБ!",
      "ТРОЙНОЙ ТРАХ! ВСЕ КЕГЛИ В СЛЁЗАХ!",
      "ТУРКИ, БЛЯДЬ! ПОДАВИТЕСЬ, СУКИ!",
      "ТРИ ПОДРЯД — ЖОПА ГОРИТ!",
      "ЕБАНЫЙ ВОЛШЕБНИК, РАСПИЗДЯЙ!",
    ],
    TURKEY: [
      "ТРИПЛ, ЕБАТЬ ТЕБЯ В СРАКУ!",
      "ХЕТ-ТРИК, СУКА! ТЫ ЧЁ, СУМА СШЁЛ, ЕБАНАТ?",
      "ПТИЧКА В АНУСЕ, А ТЫ В ОГНЕ, ХУЙЛАПАН!",
      "ХУЯРИШЬ КАК НЕВЕСОМЫЙ, ДОЛБОЁБ!",
      "ТРОЙНОЙ ТРАХ! ВСЕ КЕГЛИ В СЛЁЗАХ!",
      "ТУРКИ, БЛЯДЬ! ПОДАВИТЕСЬ, СУКИ!",
      "ТРИ ПОДРЯД — ЖОПА ГОРИТ!",
      "ЕБАНЫЙ ВОЛШЕБНИК, РАСПИЗДЯЙ!",
    ],
    QUAD: [
      "ЧЕТЫРЕ, СУКА! ТЫ ИЗ КАКОГО АДА ПРИЛЕТЕЛ?!",
      "ТЕТРИС ИЗ СТРАЙКОВ, ЕБАНЫЙ ВРОТ!",
      "ЕБАТЬ-КОПАТЬ, ТЫ ЧЁ ТВОРИШЬ, ЕБАНАТ?!",
      "4 В РЯД, ХУЙЛАПАН! ТЕБЯ ТРАХНУТ ЗА ТАКОЕ!",
      "КВАДРО-ПИЗДЕЦ! НЕ ОСТАНАВЛИВАЙСЯ!",
      "ДА ТЫ УПОРОТЫЙ ПРОФИ, ДОЛБОЁБ!",
      "КВАДРАТНЫЙ АХУЙ, БЛЯДЬ!",
    ],
    FIVE_PLUS: [
      "5+ СТРАЙКОВ! ДА ТЫ СПЕЦИАЛЬНО ВПРЫСНУЛ?!",
      "АДАНУХА! ТЫ ИХ ВСЕХ ПОИМЕЛ, РАСПИЗДЯЙ!",
      "СЕРИЙНЫЙ ЕБЛАН-УБИЙЦА КЕГЛЕЙ!",
      "ОХУЕТЬ И НЕ ВСТАТЬ, ТЫ ЧЁ ЗА МОНСТР?!",
      "ПЯТЕРКА, БЛЯДЬ! СНИМАЮ ТРУСЫ И ШЛЯПУ!",
      "АВТОМАТ КАЛАШНИКОВА, А НЕ ЧЕЛОВЕК, МУДОЗВОН!",
      "ПОЛНЫЙ РАЗДОЛБАЙ-РЕЖИМ ВКЛЮЧЁН!",
    ],
    PERFECT: [
      "300 БАЛЛОВ! ПИЗДЕЦ, ТЫ БОГ, А МЫ ЛОХИ!",
      "12 СТРАЙКОВ! ВСЁ, СУКА, ВЫЗЫВАЙТЕ ПОЛИЦИЮ!",
      "ИДЕАЛЬНЫЙ ТРАХ! АХУЕТЬ И СДОХНУТЬ!",
      "ЕБАТЬ МОЙ ЛЫСЫЙ ЧЕРЕП, 300?!",
      "ТЫ СНЁС ЭТУ ЖИЗНЬ, ЕБАНАТ!",
      "ИСТОРИЧЕСКИЙ ПИЗДЕЦ! СОСИТЕ ВСЕ!",
      "ЛЕГЕНДА ЖОПНОГО БОУЛИНГА!",
    ],
    FOUL: [
      "КУДА СВОЮ КЛЕШНЮ СУНЕШЬ, ЕБАНАТ?!",
      "ЗАСТУП, БЛЯДЬ! НОГИ ОТРЕЖУ, МУДОЗВОН!",
      "ЛИНИЯ ДЛЯ ДУРАКОВ, А ТЫ И ЕСТЬ ДУРАК!",
      "КУДА ПРЁШЬ, КРИВОНОГИЙ ПИЗДЮК?!",
      "ЗАСТУПИЛ, СУКА! НОЛЬ ОЧКОВ И СРАМ!",
      "ГЛАЗА В ЖОПЕ? ЧЕТКО ЗА ЛИНИЕЙ!",
      "ТОПЧЕШЬ ТРЕК, КАК СВИНЬЯ, ХУЙЛАПАН!",
    ],
    GUTTER: [
      "В ЖЁЛОБ, ЕБАНАТ?! ТЫ СЛЕПОЙ ИЛИ ДЕБИЛ?",
      "СМАЧНО ОБОСРАЛСЯ В КАНАВУ, ДОЛБОЁБ!",
      "ОБА ШАРА В ЖОПУ! КРАСИВО ПОШЁЛ!",
      "ПИЗДЕЦ, ДОРОЖКУ ПЕРЕПУТАЛ, ХУЙЛАПАН?!",
      "АХАХАХ, СУКА, ЧИСТО В КАНАВУ!",
      "ОТДЫХАЙ, ДНО, ТВОЙ ШАР В ЖОПЕ!",
      "ДАЖЕ НЕ КОСНУЛСЯ, КРИВОРУКИЙ!",
      "ЖЁЛОБ ТЕБЕ РОДНОЙ, РАСПИЗДЯЙ!",
    ],
    MISS: [
      "МИМО, ЕБЛАН! ТЫ КУДА СМОТРЕЛ?!",
      "ПРОМАЗАЛ, КАК ПОСЛЕДНИЙ ЛОШАРА!",
      "НИ ОДНОЙ, БЛЯДЬ! ТЫ СЕРЬЁЗНО?!",
      "РУКИ ИЗ АНУСА ДОСТАНЬ, МУДОЗВОН!",
      "ВОЗДУХ СНЁС, А КЕГЛИ СМЕЮТСЯ, ПИЗДЮК!",
      "СРАНЫЙ СТРЕЛОК, ВСЁ МИМО!",
      "ПРОЕБАЛ ВСЁ, ЧТО МОГ!",
    ],
    SPLIT: [
      "СПЛИТ, СУКА! ТЕПЕРЬ СОСИ!",
      "РАЗДРАКОНИЛ КЕГЛИ ПО УГЛАМ, ЕБАНАТ!",
      "РАЗДЕЛЕНИЕ ВЛАСТЕЙ, БЛЯДЬ! НЕ ВЫБЬЕШЬ!",
      "ЖОПА ВРАЗНОС! УДАЧИ, МУДОЗВОН!",
      "РАЗВЁЛ ИХ КАК ЛОХОВ, А СЕМЬЮ НЕ СОБЕРЁШЬ!",
      "ПОСТАВИЛ РОГА, ХУЙЛАПАН!",
      "ШОК-СПЛИТ! ВЫТАЩИШЬ — ЕБАШУ СТОЙКУ!",
    ],
  },
};;

// ====== v6.0.15 TV FX helpers ======
function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getBannerHex(type: string): string {
  const map: Record<string, string> = {
    STRIKE:  "#fbbf24", SPARE: "#38bdf8", TURKEY: "#fb923c",
    DOUBLE:  "#fbbf24", TRIPLE: "#fb923c", PERFECT: "#fef08a",
    FOUL:    "#f43f5e", GUTTER: "#94a3b8", SPLIT: "#a855f7",
    MISS:    "#64748b",
  };
  return map[type] || "#ffffff";
}

const EFFECT_VARIANTS: Record<string, string[]> = {
  STRIKE:    ["shockwave", "rays", "lightning", "confetti", "starburst", "supernova", "prism", "aurora", "bullet", "crossbow", "sniper-scope", "shuriken", "headshot", "noscope"],
  SPARE:     ["sweep", "sparkle", "rings", "shine", "bubbles", "aurora", "prism", "coin-rain"],
  DOUBLE:    ["rays", "confetti", "hearts", "sparkle", "shockwave", "supernova", "meteor", "fireworks"],
  TRIPLE:    ["flames", "shockwave", "confetti", "lightning", "bomb", "supernova", "vortex", "meteor", "volcano"],
  TURKEY:    ["flames", "confetti", "bomb", "slashes", "tornado", "supernova", "aurora", "meteor", "volcano", "fireworks"],
  QUAD:      ["flames", "bomb", "lightning", "tornado", "matrix", "supernova", "vortex", "pixels", "meteor"],
  FIVE_PLUS: ["rays", "bomb", "confetti", "starburst", "matrix", "supernova", "prism", "pixels", "fireworks", "money-rain"],
  PERFECT:   ["rays", "confetti", "bomb", "starburst", "tornado", "supernova", "aurora", "vortex", "fireworks", "money-rain", "trophy-rise", "shooting-star"],
  FOUL:      ["shake", "glitch", "vignette", "flash-red", "crack", "freeze", "spotlight", "earthquake", "lava-pour", "boxing-glove", "fist-punch", "skull-rain", "boo-rain", "crying", "pog"],
  GUTTER:    ["slowmo", "crack", "glitch", "vignette", "flash-red", "freeze", "spotlight", "boo-rain", "crying", "fist-punch", "tsunami", "pog"],
  MISS:      ["vignette", "glitch", "slowmo", "crack", "flash-red", "freeze", "spotlight", "boo-rain", "crying", "earthquake", "pog"],
  SPLIT:     ["crack", "slashes", "glitch", "rings", "vignette", "freeze", "electric", "shuriken", "axe", "pog"],
};

// Только для tone=adult — никогда не выбираются в kids/standard
// Только "жёсткие" мемы (кровь/жестокость) — остаются под защитой 18+.
// Soft memes (headshot, noscope, pog) перенесены в обычные EFFECT_VARIANTS.
const ADULT_EFFECT_VARIANTS: Partial<Record<string, string[]>> = {
  TURKEY:  ["fatality"],
  QUAD:    ["fatality"],
  PERFECT: ["fatality"],
};

// ═══ Per-theme banner style (font/shadow/filter/letter-spacing) ═══
export const THEME_BANNER_STYLE: Record<string, {
  fontFamily?: string;
  textShadow?: string;
  filter?: string;
  letterSpacing?: string;
}> = {
  minecraft: {
    fontFamily: 'ui-monospace, "Press Start 2P", "VT323", monospace',
    textShadow: '4px 4px 0 #000, 8px 8px 0 rgba(0,0,0,0.35)',
    letterSpacing: '0.06em',
  },
  "matrix-green": {
    fontFamily: 'ui-monospace, "JetBrains Mono", monospace',
    textShadow: '0 0 8px currentColor, 0 0 24px currentColor, 0 0 48px currentColor',
    letterSpacing: '0.10em',
  },
  russia: {
    fontFamily: '"PT Sans", "Roboto", sans-serif',
    textShadow: '0 4px 12px rgba(0,57,166,0.55), 0 2px 3px rgba(0,0,0,0.35)',
  },
  labubu: {
    fontFamily: '"Baloo 2", "Fredoka", cursive',
    textShadow: '0 6px 20px rgba(236,72,153,0.55), 0 2px 3px rgba(0,0,0,0.20)',
  },
  "royal-gold": {
    fontFamily: 'Georgia, "Times New Roman", serif',
    textShadow: '0 0 24px rgba(251,191,36,0.90), 0 4px 8px rgba(0,0,0,0.55)',
    letterSpacing: '0.02em',
  },
  "neon-night": {
    textShadow: '-2px 0 0 rgba(255,0,150,0.65), 2px 0 0 rgba(0,220,255,0.65), 0 0 30px currentColor',
  },
  "cyber-neon": {
    textShadow: '-3px 0 0 rgba(217,70,239,0.70), 3px 0 0 rgba(34,211,238,0.70), 0 0 40px rgba(34,211,238,0.80)',
    letterSpacing: '0.02em',
  },
  "retro-8bit": {
    fontFamily: 'ui-monospace, monospace',
    textShadow: '3px 3px 0 #000, -1px -1px 0 #f0f',
  },
  "classic-wood": {
    fontFamily: 'Georgia, "Times New Roman", serif',
    textShadow: '0 4px 8px rgba(0,0,0,0.70), 0 0 20px rgba(217,119,6,0.45)',
  },
  "kids-cartoon": {
    fontFamily: '"Fredoka", "Baloo 2", cursive',
    textShadow: '4px 4px 0 #000, 6px 6px 0 rgba(0,0,0,0.40)',
  },
  "lego-classic": {
    fontFamily: 'system-ui, "Segoe UI", sans-serif',
    textShadow: '3px 3px 0 #000, 0 4px 8px rgba(0,0,0,0.40)',
  },
  popit: {
    fontFamily: '"Fredoka One", "Bubblegum Sans", cursive',
    textShadow: '0 6px 16px rgba(139,92,246,0.55), 0 2px 3px rgba(0,0,0,0.25)',
  },
  handoff: {
    fontFamily: '"Bebas Neue", "Anton", sans-serif',
    textShadow: '0 4px 12px rgba(251,191,36,0.55), 0 2px 2px rgba(0,0,0,0.40)',
    letterSpacing: '0.05em',
  },
  circuit: {
    textShadow: '0 0 12px currentColor, 0 0 30px rgba(34,211,238,0.55), 0 2px 3px rgba(0,0,0,0.35)',
    letterSpacing: '0.05em',
  },
  mechanism: {
    fontFamily: 'ui-monospace, monospace',
    textShadow: '0 4px 12px rgba(245,158,11,0.55), 0 2px 3px rgba(0,0,0,0.35)',
    letterSpacing: '0.03em',
  },
  leather: {
    fontFamily: 'Georgia, "Times New Roman", serif',
    textShadow: '0 4px 10px rgba(0,0,0,0.60), 0 0 18px rgba(200,148,74,0.45)',
  },
  cosmic: {
    textShadow: '0 0 24px rgba(165,180,252,0.65), 0 4px 8px rgba(0,0,0,0.55)',
  },
  ocean: {
    textShadow: '0 0 24px rgba(34,211,238,0.55), 0 4px 8px rgba(0,0,0,0.45)',
  },

  football: {
    fontFamily: "'Arial Black', 'Helvetica Neue', system-ui, sans-serif",
    color: "#ffffff",
    WebkitTextStroke: "2.5px rgba(0,0,0,0.92)",
    textShadow: "0 2px 6px rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.8), 0 0 48px rgba(0,0,0,0.6)",
    letterSpacing: "0.08em",
  },
  kuban: {
    fontFamily: "'Rubik', 'Arial Black', system-ui, sans-serif",
    color: "#ffffff",
    WebkitTextStroke: "2.5px rgba(0,0,0,0.92)",
    textShadow: "0 2px 6px rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.8), 0 0 48px rgba(0,0,0,0.6)",
    letterSpacing: "0.10em",
  },
};

// ═══ Per-theme emoji for banner shower ═══
export const THEME_EMOJI: Record<string, Record<string, string[]>> = {
  _default: {
    STRIKE:     ["⭐", "✨", "🌟", "💫"],
    SPARE:      ["🎳", "👏", "✨"],
    DOUBLE:     ["⭐", "⭐", "✨"],
    TRIPLE:     ["🔥", "⭐", "✨"],
    TURKEY:     ["🦃", "🔥", "⭐"],
    QUAD:       ["🔥", "🏆", "⭐"],
    FIVE_PLUS:  ["👑", "🔥", "⭐"],
    PERFECT:    ["🎊", "👑", "⭐", "🏆"],
    FOUL:       ["🙈", "😅", "❌"],
    GUTTER:     ["😬", "😅"],
    MISS:       ["😬"],
    SPLIT:      ["😮", "💥"],
    _any:       ["✨"],
  },
  minecraft: {
    STRIKE:     ["⛏️", "💎", "🧱", "🟩"],
    TURKEY:     ["⛏️", "💎", "🧱", "🔥"],
    PERFECT:    ["💎", "👑", "⛏️", "🏆"],
    FOUL:       ["💀", "🧱"],
    _any:       ["🧱", "💎"],
  },
  russia: {
    STRIKE:     ["🪆", "❄️", "⭐", "🇷🇺"],
    SPARE:      ["🪆", "❄️"],
    PERFECT:    ["🪆", "❄️", "👑", "🏆"],
    FOUL:       ["❄️", "🥶"],
    _any:       ["❄️", "🪆"],
  },
  labubu: {
    STRIKE:     ["🧸", "💖", "🌸", "✨"],
    SPARE:      ["🧸", "💖"],
    TURKEY:     ["🧸", "💖", "🌸", "⭐"],
    PERFECT:    ["🧸", "👑", "💖", "🏆"],
    FOUL:       ["🧸", "😢"],
    _any:       ["💖", "🌸"],
  },
  "matrix-green": {
    STRIKE:     ["💊", "🔋", "✅", "🟢"],
    PERFECT:    ["💊", "👑", "✅", "🏆"],
    _any:       ["🟢", "💊"],
  },
  popit: {
    STRIKE:     ["🫧", "🎈", "🌈", "✨"],
    TURKEY:     ["🫧", "🎈", "🌈", "⭐"],
    PERFECT:    ["🫧", "🌈", "👑", "🏆"],
    _any:       ["🫧", "🌈"],
  },
  "kids-cartoon": {
    STRIKE:     ["⭐", "🦄", "🌟", "🎈"],
    TURKEY:     ["⭐", "🦄", "🎈", "🦃"],
    PERFECT:    ["🦄", "👑", "⭐", "🏆"],
    FOUL:       ["🐻", "😢"],
    _any:       ["⭐", "🎈"],
  },
  "new-year": {
    STRIKE:     ["🎄", "❄️", "🎁", "⭐"],
    TURKEY:     ["🎄", "❄️", "🎁", "🦃"],
    PERFECT:    ["🎄", "🎁", "👑", "🏆"],
    _any:       ["❄️", "🎁"],
  },
  "royal-gold": {
    STRIKE:     ["👑", "💎", "✨", "⭐"],
    PERFECT:    ["👑", "💎", "🏆", "⭐"],
    _any:       ["👑", "✨"],
  },
  ocean: {
    STRIKE:     ["🌊", "🐠", "🐚", "⭐"],
    TURKEY:     ["🌊", "🐠", "🐬", "🔥"],
    _any:       ["🌊", "🐠"],
  },
  cosmic: {
    STRIKE:     ["🌌", "⭐", "🚀", "✨"],
    PERFECT:    ["🌌", "🚀", "👑", "🏆"],
    _any:       ["🌌", "⭐"],
  },
  "cyber-neon": {
    STRIKE:     ["⚡", "🔥", "💫", "🌟"],
    PERFECT:    ["⚡", "👑", "💫", "🏆"],
    _any:       ["⚡", "💫"],
  },
  leather: {
    STRIKE:     ["🥃", "✨", "⭐", "👏"],
    _any:       ["✨", "⭐"],
  },
  circuit: {
    STRIKE:     ["⚡", "🔌", "💡", "⭐"],
    TURKEY:     ["⚡", "🔌", "🔥", "⭐"],
    _any:       ["⚡", "🔌"],
  },
  mechanism: {
    STRIKE:     ["⚙️", "🔧", "🛠️", "⭐"],
    TURKEY:     ["⚙️", "🛠️", "🔥", "⭐"],
    _any:       ["⚙️", "🔧"],
  },
  "lego-classic": {
    STRIKE:     ["🧱", "⭐", "✨", "🏆"],
    TURKEY:     ["🧱", "🔥", "⭐", "🏆"],
    _any:       ["🧱", "⭐"],
  },
  handoff: {
    STRIKE:     ["⚽", "🥅", "⭐", "🏆"],
    TURKEY:     ["⚽", "🥅", "🔥", "⭐"],
    _any:       ["⚽", "⭐"],
  },
  "kids-pop": {
    STRIKE:     ["🌈", "🎈", "⭐", "🎉"],
    TURKEY:     ["🌈", "🎈", "🔥", "🎉"],
    _any:       ["🌈", "🎈"],
  },
  "cartoon-modern": {
    STRIKE:     ["🎨", "⭐", "🌈", "✨"],
    TURKEY:     ["🎨", "🔥", "⭐", "✨"],
    _any:       ["🎨", "⭐"],
  },
  "pro-league": {
    STRIKE:     ["🏆", "⭐", "👏", "✨"],
    TURKEY:     ["🏆", "🔥", "⭐", "👑"],
    _any:       ["🏆", "⭐"],
  },

  football: {
    STRIKE: ["⚽", "🥅", "🏆"], SPARE: ["🥅", "👟", "✨"],
    DOUBLE: ["⚽", "⚽", "🔥"], TRIPLE: ["⚽", "⚽", "⚽", "🔥"],
    TURKEY: ["⚽", "⚽", "⚽", "🔥", "🏆"], QUAD: ["⚽", "⚽", "⚽", "⚽", "🏆"],
    FIVE_PLUS: ["⚽", "🏆", "🔥", "👑"], PERFECT: ["⚽", "🏆", "👑", "🥇"],
    FOUL: ["🟨", "🟥", "⚠️"], GUTTER: ["❌", "🚫"], MISS: ["😤", "❌"], SPLIT: ["😰", "💥"],
    _any: ["⚽", "🥅", "🏆"],
  },
  kuban: {
    STRIKE: ["🌾", "🏆", "💛", "💚"], SPARE: ["🌾", "✨", "💚"],
    DOUBLE: ["🌾", "🌾", "💛"], TRIPLE: ["🌾", "🌾", "🌾", "🔥"],
    TURKEY: ["🌾", "🌾", "🌾", "🔥", "🏆"], QUAD: ["🌾", "🌾", "🌾", "🌾", "🏆"],
    FIVE_PLUS: ["🌾", "🏆", "👑", "🔥"], PERFECT: ["🌾", "🏆", "👑", "🥇"],
    FOUL: ["🟨", "🟥", "💔"], GUTTER: ["❌", "💔"], MISS: ["😤", "💔"], SPLIT: ["😰", "💔"],
    _any: ["🌾", "🏆", "💛"],
  },
};

// ═══ Emoji shower (floats around banner text) ═══
function EmojiShower({ emojis, count = 14 }: { emojis: string[]; count?: number }) {
  const items = React.useMemo(() => {
    return Array.from({ length: count }).map((_, i) => {
      const angle = (i * 137.5) % 360;
      const dist  = 120 + Math.random() * 220;
      return {
        emoji: emojis[i % Math.max(1, emojis.length)],
        dx:    Math.cos(angle * Math.PI / 180) * dist,
        dy:    Math.sin(angle * Math.PI / 180) * dist,
        delay: (i * 0.06) % 0.8,
        dur:   1.8 + Math.random() * 0.9,
        size:  24 + Math.random() * 34,
        rot:   -45 + Math.random() * 90,
      };
    });
  }, [emojis, count]);
  return (
    <div className="tv-emoji-shower" aria-hidden="true">
      {items.map((it, i) => (
        <span
          key={i}
          className="tv-emoji-shower__item"
          style={{
            left: "50%", top: "50%",
            fontSize: it.size,
            animationDelay: `${it.delay}s`,
            ["--dur" as any]: `${it.dur}s`,
            ["--dx"  as any]: `${it.dx}px`,
            ["--dy"  as any]: `${it.dy}px`,
            ["--rot" as any]: `${it.rot}deg`,
          }}
        >
          {it.emoji}
        </span>
      ))}
    </div>
  );
}


// Тематические эффекты: с 35% шансом заменяют обычный эффект события
const THEME_FX_OVERRIDES: Record<string, Partial<Record<string, string[]>>> = {
  minecraft: {
    STRIKE:  ["minecraft-tnt"],
    TURKEY:  ["minecraft-tnt"],
    QUAD:    ["minecraft-tnt"],
    PERFECT: ["minecraft-tnt"],
    FOUL:    ["minecraft-tnt"],
    GUTTER:  ["minecraft-tnt"],
  },
  russia: {
    STRIKE:  ["russia-matryoshka"],
    TURKEY:  ["russia-matryoshka"],
    PERFECT: ["russia-matryoshka"],
  },
  labubu: {
    STRIKE:  ["labubu-bear"],
    SPARE:   ["labubu-bear"],
    TURKEY:  ["labubu-bear"],
    PERFECT: ["labubu-bear"],
  },
  handoff: {
    STRIKE:  ["handoff-goal"],
    TURKEY:  ["handoff-goal"],
    PERFECT: ["handoff-goal"],
  },
  popit: {
    STRIKE:  ["popit-burst"],
    SPARE:   ["popit-burst"],
    TURKEY:  ["popit-burst"],
  },
};

// quality-gating: "лёгкие" работают везде, "тяжёлые" — только при quality >= 4
const HEAVY_EFFECTS = new Set([
  "earthquake", "volcano", "lava-pour", "fireworks", "meteor",
  "supernova", "tornado", "shooting-star", "fatality",
  "handoff-goal", "popit-burst", "minecraft-tnt",
  "money-rain", "skull-rain", "russia-matryoshka", "labubu-bear",
  "crying", "tsunami",
]);
const LIGHT_EFFECTS = new Set([
  "bullet", "crossbow", "sniper-scope", "shuriken", "axe",
  "coin-rain", "sweep", "sparkle", "rings", "shine", "bubbles",
  "glitch", "vignette", "flash-red", "shake", "pog", "headshot",
  "noscope", "boo-rain", "boxing-glove", "fist-punch",
  "crack", "slashes", "freeze", "spotlight", "electric",
]);

const ENTRY_VARIANTS = ["pop", "slide", "zoom", "drop", "spin-in", "flip-in", "bounce-in", "glitch-in", "gravity-fall", "wipe", "slam-in", "zoom-blur-in", "spin-flash-in"];

function FxLayer({ variant, color, quality = 3 }: { variant: string; color: string; quality?: number }) {
  switch (variant) {
    case "shockwave":
      return (
        <>
          {[0, 0.2, 0.4].map((delay, i) => (
            <div key={i}
              className="tv-fx-shockwave absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
              style={{ width: 200, height: 200, borderColor: color, borderStyle: "solid", animationDelay: `${delay}s` }}
            />
          ))}
        </>
      );
    case "lightning":
      return <div className="tv-fx-lightning absolute inset-0 pointer-events-none" style={{ backgroundColor: color, mixBlendMode: "screen" }} />;
    case "rays":
      return (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <div className="tv-fx-rays w-96 h-96 relative">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i}
                className="absolute left-1/2 top-1/2 origin-bottom"
                style={{
                  width: 4, height: 200,
                  background: `linear-gradient(to top, ${color}, transparent)`,
                  transform: `translate(-50%, -100%) rotate(${i * 30}deg)`,
                }}
              />
            ))}
          </div>
        </div>
      );
    case "sweep":
      return (
        <div className="tv-fx-sweep absolute inset-y-0 left-0 w-1/2 pointer-events-none"
          style={{ background: `linear-gradient(90deg, transparent, ${color}80, transparent)` }} />
      );
    case "sparkle":
      return (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i}
              className="tv-fx-sparkle absolute text-3xl"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 0.5}s`,
                color,
              }}
            >✦</div>
          ))}
        </div>
      );
    case "flames":
      return (
        <div className="absolute inset-x-0 bottom-1/4 flex justify-center gap-4 pointer-events-none">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="tv-fx-flames text-7xl" style={{ animationDelay: `${i * 0.1}s` }}>🔥</div>
          ))}
        </div>
      );
    case "shake":
      return <div className="tv-fx-shake-hard absolute inset-0 pointer-events-none" style={{ backgroundColor: `${color}15` }} />;
    case "glitch":
      return <div className="tv-fx-glitch absolute inset-0 pointer-events-none" style={{ background: `repeating-linear-gradient(0deg, transparent, transparent 8px, ${color}40 8px, ${color}40 10px)` }} />;
    case "vignette":
      return (
        <div
          className="tv-fx-vignette absolute inset-0 pointer-events-none"
          style={{
            boxShadow: `inset 0 0 200px 60px ${color}`,
            color,
          }}
        />
      );
    case "slowmo":
      return <div className="tv-fx-slowmo absolute inset-0 pointer-events-none" style={{ backgroundColor: `${color}20` }} />;
    case "flash-red":
      return <div className="tv-fx-flash-red absolute inset-0 pointer-events-none" style={{ backgroundColor: color }} />;
    case "crack":
      return <div className="tv-fx-crack absolute inset-0 pointer-events-none" style={{ backgroundColor: `${color}25` }} />;
    case "bomb":
      return (
        <div className="tv-fx-explosion absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
             style={{ width: 620, height: 620, color }} />
      );
    case "rings":
      return (
        <>
          {[0, 0.25, 0.5].map((d, i) => (
            <div key={i}
              className="tv-fx-pulse-waves absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{ width: 240, height: 240, border: `3px solid ${color}`, animationDelay: `${d}s` }} />
          ))}
        </>
      );
    case "starburst":
      return (
        <div className="tv-fx-starburst absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
             style={{
               width: 560, height: 560, borderRadius: "50%",
               background: `conic-gradient(from 0deg, transparent 0 9deg, ${color} 9deg 11deg, transparent 11deg 22deg)`,
             }} />
      );
    case "matrix":
      return (
        <div className="tv-fx-matrix absolute inset-x-0 top-0 pointer-events-none" style={{
          height: "45%",
          background: `repeating-linear-gradient(90deg, ${color}33 0 2px, transparent 2px 20px)`,
        }} />
      );
    case "hearts":
      return (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 14 }).map((_, i) => (
            <div key={i} className="tv-fx-hearts absolute"
                 style={{ left: `${(i * 7) % 100}%`, bottom: 0, color, fontSize: 30, animationDelay: `${(i % 5) * 0.15}s` }}>♥</div>
          ))}
        </div>
      );
    case "slashes":
      return (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="tv-fx-slashes absolute"
                 style={{
                   top: `${15 + i * 16}%`, left: 0, width: "100%", height: 6,
                   background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
                   animationDelay: `${i * 0.06}s`,
                 }} />
          ))}
        </div>
      );
    case "tornado":
      return (
        <div className="tv-fx-tornado absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
             style={{ width: 460, height: 460, background: `conic-gradient(from 0deg, transparent, ${color}, transparent 60%)` }} />
      );
    case "rain":
      return (
        <div className="tv-fx-rain absolute inset-0 pointer-events-none"
             style={{ background: `repeating-linear-gradient(100deg, ${color}33 0 2px, transparent 2px 26px)` }} />
      );
    case "snow":
      return (
        <div className="tv-fx-snow absolute inset-0 pointer-events-none"
             style={{ background: `radial-gradient(circle, ${color} 1.5px, transparent 2px) 0 0/36px 36px` }} />
      );
    case "bubbles":
      return (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} className="tv-fx-bubbles absolute rounded-full"
                 style={{
                   left: `${(i * 6.3) % 100}%`, bottom: 0,
                   width: 18 + (i % 4) * 8, height: 18 + (i % 4) * 8,
                   border: `2px solid ${color}`, opacity: 0.5,
                   animationDelay: `${(i % 6) * 0.25}s`,
                 }} />
          ))}
        </div>
      );
    case "spiral":
      return (
        <div className="tv-fx-spiral absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
             style={{ width: 520, height: 520, borderRadius: "50%", background: `conic-gradient(from 0deg, ${color}, transparent, ${color})` }} />
      );
    case "shine":
      return (
        <div className="tv-fx-shine absolute inset-y-0 left-0 w-1/3 pointer-events-none"
             style={{ background: `linear-gradient(90deg, transparent, ${color}80, transparent)` }} />
      );
    case "supernova":
      return (
        <>
          <div className="tv-fx-supernova absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
               style={{ width: 700, height: 700, background: `radial-gradient(circle, #fff 0%, ${color} 14%, transparent 58%)` }} />
          {[0, 0.18, 0.36].map((d, i) => (
            <div key={i} className="tv-fx-shockwave absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
                 style={{ width: 240, height: 240, borderColor: color, borderStyle: "solid", animationDelay: `${d}s` }} />
          ))}
        </>
      );
    case "aurora":
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[0, 1, 2].map((i) => (
            <div key={i} className="tv-fx-aurora absolute inset-x-0 pointer-events-none"
                 style={{ top: `${10 + i * 22}%`, height: "38%",
                          background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
                          animationDelay: `${i * 0.25}s`, opacity: 0.55 }} />
          ))}
        </div>
      );
    case "prism":
      return (
        <div className="tv-fx-prism absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
             style={{ width: 640, height: 640,
                      background: `conic-gradient(from 0deg, transparent, ${color}, transparent 30%, ${color}80, transparent 60%, ${color}, transparent)` }} />
      );
    case "vortex":
      return (
        <div className="tv-fx-vortex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
             style={{ width: 680, height: 680, border: `6px solid ${color}`,
                      borderRadius: "50%", boxShadow: `0 0 80px ${color}` }} />
      );
    case "meteor":
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="tv-fx-meteor absolute"
                 style={{ top: `${(i * 17) % 90}%`, left: `${(i * 13) % 90}%`,
                          background: `linear-gradient(90deg, transparent, ${color})`,
                          animationDelay: `${(i % 5) * 0.09}s` }} />
          ))}
        </div>
      );
    case "pixels":
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 40 }).map((_, i) => (
            <div key={i} className="tv-fx-pixel absolute"
                 style={{ left: `${(i * 11) % 100}%`, top: `${(i * 17) % 100}%`,
                          backgroundColor: color, animationDelay: `${(i % 9) * 0.05}s` }} />
          ))}
        </div>
      );
    case "freeze":
      return (
        <>
          <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(circle, transparent 35%, ${color}55 100%)` }} />
          <div className="tv-fx-snow absolute inset-0 pointer-events-none"
               style={{ background: `radial-gradient(circle, #fff 1.6px, transparent 2px) 0 0/30px 30px` }} />
        </>
      );
    case "spotlight":
      return (
        <div className="tv-fx-spotlight absolute inset-0 pointer-events-none"
             style={{ background: `conic-gradient(from 200deg at 50% 0%, transparent 0 15deg, ${color}55 15deg 22deg, transparent 22deg 30deg)` }} />
      );
    case "electric":
      return (
        <>
          <div className="tv-fx-lightning absolute inset-0 pointer-events-none" style={{ backgroundColor: color, mixBlendMode: "screen" }} />
          <div className="tv-fx-rays absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 pointer-events-none">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="absolute left-1/2 top-1/2 origin-bottom"
                   style={{ width: 2, height: 230, background: `linear-gradient(to top, ${color}, transparent)`,
                            transform: `translate(-50%, -100%) rotate(${i * 45}deg)` }} />
            ))}
          </div>
        </>
      );
    case "bullet":
      return (
        <div className="tv-fx-bullet-scene absolute inset-0 pointer-events-none">
          <div className="tv-fx-crosshair absolute left-1/2 top-1/2" style={{ borderColor: color }} />
          <div className="tv-fx-bullet-trail absolute left-1/2 top-1/2" style={{ background: `linear-gradient(90deg, transparent, ${color})` }} />
          <div className="tv-fx-bullet-flash absolute left-1/2 top-1/2" style={{ background: `radial-gradient(circle, #fff 0%, ${color} 40%, transparent 70%)` }} />
        </div>
      );
    case "crossbow":
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="tv-fx-crossbow-arrow absolute" style={{ color }}>
            <svg viewBox="0 0 200 20" width="200" height="20" fill="none" stroke="currentColor" strokeWidth="3">
              <line x1="0" y1="10" x2="180" y2="10" />
              <polygon points="180,10 200,10 175,0" fill="currentColor" />
              <path d="M0,0 L0,20 M10,5 L10,15" />
            </svg>
          </div>
          <div className="tv-fx-crossbow-impact absolute left-1/2 top-1/2" style={{ backgroundColor: color }} />
        </div>
      );
    case "sniper-scope":
      return (
        <div className="tv-fx-scope absolute inset-0 pointer-events-none">
          <div className="tv-fx-scope-ring" style={{ borderColor: color }} />
          <div className="tv-fx-scope-cross-h" style={{ background: color }} />
          <div className="tv-fx-scope-cross-v" style={{ background: color }} />
        </div>
      );
    case "shuriken":
      return (
        <div className="tv-fx-shuriken absolute left-1/2 top-1/2" style={{ color }}>✦</div>
      );
    case "axe":
      return (
        <div className="tv-fx-axe absolute left-1/2 top-1/2">🪓</div>
      );
    case "earthquake":
      return (
        <>
          <div className="tv-fx-earthquake-layer absolute inset-0 pointer-events-none" />
          <div className="tv-fx-dust-left absolute left-0 top-0 bottom-0 w-32 pointer-events-none" style={{ background: `linear-gradient(90deg, ${color}99, transparent)` }} />
          <div className="tv-fx-dust-right absolute right-0 top-0 bottom-0 w-32 pointer-events-none" style={{ background: `linear-gradient(-90deg, ${color}99, transparent)` }} />
          <div className="tv-fx-dust-bottom absolute left-0 right-0 bottom-0 h-24 pointer-events-none" style={{ background: `linear-gradient(0deg, ${color}99, transparent)` }} />
        </>
      );
    case "lava-pour": {
      const useBlur = quality >= 4;
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden" style={useBlur ? { filter: "blur(4px)" } : undefined}>
          <div className="tv-fx-lava-pour absolute left-0 right-0 top-0"
               style={{ background: "linear-gradient(180deg, #ff4500 0%, #ff8c00 40%, #ffd700 100%)" }} />
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="tv-fx-lava-drop absolute"
                 style={{ left: `${(i * 8.3) % 100}%`,
                          background: `linear-gradient(180deg, ${color}, #ff4500)`,
                          animationDelay: `${(i % 6) * 0.15}s` }} />
          ))}
        </div>
      );
    }
    case "volcano":
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="tv-fx-volcano-erupt absolute left-1/2 bottom-0"
               style={{ background: `radial-gradient(ellipse at bottom, ${color}, #ff4500 60%, transparent 85%)` }} />
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} className="tv-fx-volcano-spark absolute"
                 style={{ left: `${42 + (i * 3.7) % 16}%`, backgroundColor: color,
                          animationDelay: `${(i % 6) * 0.1}s` }} />
          ))}
        </div>
      );
    case "tsunami":
      return (
        <div className="tv-fx-tsunami absolute inset-y-0 left-0 pointer-events-none"
             style={{ background: `linear-gradient(90deg, transparent, ${color}66 20%, ${color}99 50%, ${color}66 80%, transparent)` }} />
      );
    case "fireworks":
      return (
        <>
          {[
            { x: 25, y: 30, d: 0 },
            { x: 70, y: 25, d: 0.15 },
            { x: 45, y: 55, d: 0.3 },
            { x: 80, y: 60, d: 0.45 },
            { x: 20, y: 70, d: 0.6 },
          ].map((p, i) => (
            <div key={i} className="tv-fx-firework-burst absolute pointer-events-none"
                 style={{ left: `${p.x}%`, top: `${p.y}%`, color,
                          animationDelay: `${p.d}s` }} />
          ))}
        </>
      );
    case "money-rain":
    case "coin-rain":
    case "skull-rain":
    case "crying":
    case "russia-matryoshka":
    case "labubu-bear": {
      const emojiMap: Record<string, string> = {
        "money-rain": "💵", "coin-rain": "🪙", "skull-rain": "💀",
        "crying": "😭", "russia-matryoshka": "🪆", "labubu-bear": "🧸",
      };
      const emoji = emojiMap[variant] || "✨";
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="tv-fx-fall-emoji absolute"
                 style={{ left: `${(i * 5.1) % 100}%`, fontSize: 32 + (i % 4) * 10,
                          animationDelay: `${(i % 9) * 0.12}s`,
                          animationDuration: `${1.8 + (i % 5) * 0.3}s` }}>{emoji}</div>
          ))}
        </div>
      );
    }
    case "boo-rain":
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 14 }).map((_, i) => (
            <div key={i} className="tv-fx-rise-emoji absolute"
                 style={{ left: `${(i * 7.3) % 100}%`, fontSize: 36,
                          animationDelay: `${(i % 6) * 0.15}s` }}>
              {["👎", "👻", "🥱"][i % 3]}
            </div>
          ))}
        </div>
      );
    case "trophy-rise":
      return <div className="tv-fx-trophy-rise absolute left-1/2 bottom-0">🏆</div>;
    case "shooting-star":
      return (
        <div className="tv-fx-shooting-star absolute pointer-events-none"
             style={{ background: `linear-gradient(90deg, transparent, ${color}, #fff)` }} />
      );
    case "boxing-glove":
      return <div className="tv-fx-boxing-glove absolute left-1/2 top-1/2">🥊</div>;
    case "fist-punch":
      return (
        <div className="tv-fx-fist-punch absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="tv-fx-fist-ring" style={{ borderColor: color }} />
        </div>
      );
    case "fatality":
      return (
        <>
          <div className="tv-fx-fatality-bg absolute inset-0 pointer-events-none" />
          <div className="tv-fx-fatality-text absolute inset-0 flex items-center justify-center pointer-events-none">FATALITY</div>
        </>
      );
    case "pog":
      return (
        <div className="tv-fx-pog absolute inset-0 pointer-events-none">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="tv-fx-pog-emoji absolute"
                 style={{ left: `${(i * 8.3) % 100}%`, top: `${10 + (i * 11) % 75}%`,
                          animationDelay: `${(i % 6) * 0.1}s` }}>😲</div>
          ))}
        </div>
      );
    case "headshot":
      return (
        <>
          <div className="tv-fx-headshot-cross absolute left-1/2 top-1/2" style={{ borderColor: color }} />
          <div className="tv-fx-headshot-text absolute inset-0 flex items-center justify-center pointer-events-none">HEADSHOT</div>
        </>
      );
    case "noscope":
      return (
        <div className="tv-fx-noscope absolute inset-0 flex items-center justify-center pointer-events-none"
             style={{ color }}>360° NO SCOPE</div>
      );
    case "minecraft-tnt":
      return (
        <>
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="tv-fx-mc-block absolute"
                   style={{ left: `${(i * 13) % 90}%`, top: `${(i * 17) % 80}%`,
                            animationDelay: `${(i % 4) * 0.08}s` }} />
            ))}
          </div>
          <div className="tv-fx-explosion absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
               style={{ width: 620, height: 620, color: "#7CB342" }} />
        </>
      );
    case "handoff-goal":
      return (
        <>
          <div className="tv-fx-goal-net absolute inset-0 pointer-events-none"
               style={{ background: `radial-gradient(ellipse at center, transparent 30%, ${color}44 65%, ${color}88 100%)` }} />
          <div className="tv-fx-goal-ball absolute">⚽</div>
          <div className="tv-fx-goal-text absolute inset-0 flex items-center justify-center pointer-events-none">ГОЛ!</div>
        </>
      );
    case "popit-burst":
      return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} className="tv-fx-popit-bubble absolute"
                 style={{ left: `${(i * 4.3) % 100}%`, top: `${(i * 7.1) % 100}%`,
                          borderColor: color, animationDelay: `${(i % 8) * 0.08}s` }} />
          ))}
        </div>
      );
    default:
      return null;
  }
}

function Confetti({ color, count = 22 }: { color: string; count?: number }) {
  const colors = ["#fbbf24", "#f59e0b", "#ef4444", "#3b82f6", "#8b5cf6", "#10b981", color];
  return (
    <div className="tv-confetti-layer">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="tv-confetti-piece"
          style={{
            left: `${(i * 4.7) % 100}%`,
            backgroundColor: colors[i % colors.length],
            animationDelay: `${(i * 0.08) % 0.6}s`,
            animationDuration: `${1.8 + (i % 4) * 0.3}s`,
          }}
        />
      ))}
    </div>
  );
}
// ====== end v6.0.15 helpers ======

export function EventBanner({ type, laneKey, tone = "standard", quality = 3, themeId }: { type: string; laneKey: string; tone?: string; quality?: number; themeId?: string }) {
  const cfg = BANNER_CONFIG[type];
  if (!cfg) return null;
  // Жёсткая страховка: тексты 18+ доступны только при tone=adult
  const safeTone = tone === "adult" ? "adult" : tone === "kids" ? "kids" : "standard";
  const tonePool = safeTone === "standard" ? undefined : TONE_BANNER[safeTone]?.[type];
  const toneText = React.useMemo(
    () => (tonePool && tonePool.length ? pickRandom(tonePool) : ""),
    [laneKey, type, safeTone]
  );
  const title = safeTone === "adult" ? (toneText || cfg.text) : cfg.text;

  // v14: thematic override (35%) + adult gating + quality filter
  const variant = React.useMemo(() => {
    // 1. Тематический эффект — шанс 35%
    const themeOverride = themeId ? THEME_FX_OVERRIDES[themeId]?.[type] : null;
    if (themeOverride && themeOverride.length > 0 && Math.random() < 0.35) {
      const tv = pickRandom(themeOverride);
      if (quality < 4 && HEAVY_EFFECTS.has(tv)) return "shockwave";
      return tv;
    }
    // 2. Собираем пул
    let pool = [...(EFFECT_VARIANTS[type] || ["shockwave"])];
    if (safeTone === "adult") {
      pool.push(...(ADULT_EFFECT_VARIANTS[type] || []));
    }
    // 3. Quality-фильтр
    if (quality < 4) pool = pool.filter(v => !HEAVY_EFFECTS.has(v));
    if (!pool.length) pool = ["shockwave"];
    return pickRandom(pool);
  }, [laneKey, type, safeTone, themeId, quality]);
  const variants = EFFECT_VARIANTS[type] || ["shockwave"];
  React.useEffect(() => {
    try {
      const idx = variants.indexOf(variant);
      tvSounds.event(type, idx < 0 ? 0 : idx);
    } catch {}
  }, [laneKey, type, variant]);
  const entry = React.useMemo(
    () => pickRandom(ENTRY_VARIANTS),
    [laneKey, type]
  );
  const hexColor = getBannerHex(type);
  const showConfetti = CONFETTI_TYPES.has(type) || ["confetti", "supernova", "prism", "starburst", "aurora"].includes(variant);

  // ── vN: per-theme banner style + emoji shower ──
  const themeBanner = (themeId && THEME_BANNER_STYLE[themeId]) || {};
  const themeEmojiMap = (themeId && THEME_EMOJI[themeId]) || THEME_EMOJI._default;
  const emojiSet: string[] = themeEmojiMap[type] || themeEmojiMap._any || [];
  const showEmojiShower = quality >= 2 && emojiSet.length > 0 && safeTone !== "kids";
  const emojiCount = quality >= 4 ? 20 : (quality >= 3 ? 14 : 8);

  if (safeTone === "kids") {
    const k = KIDS_ICONS[type] || { icon: "🎳", color: "#fbbf24", ring: "rgba(251,191,36,.55)" };
    return (
      <>
        <div className="absolute inset-0 z-[85] pointer-events-none overflow-hidden">
          {quality >= 2 && <FxLayer variant={variant} color={k.color} quality={quality} />}
          {quality >= 3 && CONFETTI_TYPES.has(type) && <Confetti color={k.color} count={26} />}
        </div>
        <div className="absolute inset-0 z-[90] flex items-center justify-center pointer-events-none">
          <div className="absolute inset-0 tv-banner-veil" />
          <div className="tv-kids-banner" style={{ ["--kids-color" as any]: k.color, ["--kids-ring" as any]: k.ring }}>
            <span className="tv-kids-emoji">{k.icon}</span>
            <span className="tv-kids-star s1">✦</span>
            <span className="tv-kids-star s2">✦</span>
            <span className="tv-kids-star s3">✦</span>
            <span className="tv-kids-star s4">✦</span>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Fx layer */}
      <div className="absolute inset-0 z-[85] pointer-events-none overflow-hidden">
        {quality >= 2 && <FxLayer variant={variant} color={hexColor} quality={quality} />}
        {showConfetti && quality >= 3 && (
          <Confetti
            color={hexColor}
            count={type === "PERFECT" ? 64 : 34}
          />
        )}
        {showEmojiShower && <EmojiShower emojis={emojiSet} count={emojiCount} />}
      </div>

      {/* Banner text */}
      <div className="absolute inset-0 z-[90] flex items-center justify-center pointer-events-none">
        <div className="absolute inset-0 tv-banner-veil" />
        <div className={`relative tv-fx-enter-${entry} text-center`}>
          <h1 className={cn("tv-event-banner-text font-black italic uppercase tracking-tighter leading-none text-center", cfg.color, cfg.glow)}
            style={{
              fontSize: title.length > 26
                ? "clamp(1.35rem, min(5.6vw, 9vh), 5.4rem)"
                : title.length > 17
                  ? "clamp(1.6rem, min(7.4vw, 11vh), 7rem)"
                  : "clamp(1.9rem, min(9.4vw, 13vh), 9rem)",
              maxWidth: "92vw",
              overflowWrap: "anywhere",
              wordBreak: "break-word",
              lineHeight: 0.95,
              paddingInline: "0.1em",
              textShadow: themeBanner.textShadow || "0 8px 36px rgba(0,0,0,.65), 0 2px 2px rgba(0,0,0,.5)",
              fontFamily: themeBanner.fontFamily,
              letterSpacing: themeBanner.letterSpacing,
              filter: themeBanner.filter,
            }}>
            {title}
          </h1>
        </div>
      </div>
    </>
  );
}


