import React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { tvSounds } from "./tvSounds";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export const BANNER_CONFIG: Record<string, { text: string; color: string; glow: string }> = {
  STRIKE:    { text: "СТРАЙК!",           color: "text-amber-300",   glow: "drop-shadow-[0_0_40px_rgba(251,191,36,0.9)]" },
  SPARE:     { text: "СПЭР!",             color: "text-sky-300",     glow: "drop-shadow-[0_0_40px_rgba(56,189,248,0.8)]" },
  DOUBLE:    { text: "ДВА ПОДРЯД!",       color: "text-amber-300",   glow: "drop-shadow-[0_0_50px_rgba(251,191,36,0.9)]" },
  TRIPLE:    { text: "ТРИ ПОДРЯД!",       color: "text-orange-300",  glow: "drop-shadow-[0_0_50px_rgba(251,146,60,0.95)]" },
  TURKEY:    { text: "ТУРКИ!",            color: "text-orange-300",  glow: "drop-shadow-[0_0_60px_rgba(251,146,60,1)]" },
  QUAD:      { text: "4 СТРАЙКА!",        color: "text-orange-200",  glow: "drop-shadow-[0_0_60px_rgba(251,146,60,1)]" },
  FIVE_PLUS: { text: "5+ СТРАЙКОВ!",      color: "text-amber-200",   glow: "drop-shadow-[0_0_70px_rgba(251,191,36,1)]" },
  PERFECT:   { text: "ИДЕАЛЬНАЯ ИГРА!",   color: "text-yellow-200",  glow: "drop-shadow-[0_0_80px_rgba(254,240,138,1)]" },
  FOUL:      { text: "ЗАСТУП!",           color: "text-rose-400",    glow: "drop-shadow-[0_0_40px_rgba(244,63,94,0.9)]" },
  GUTTER:    { text: "МИМО!",             color: "text-slate-300",   glow: "drop-shadow-[0_0_30px_rgba(148,163,184,0.7)]" },
  SPLIT:     { text: "СПЛИТ!",            color: "text-purple-300",  glow: "drop-shadow-[0_0_40px_rgba(168,85,247,0.8)]" },
  MISS:      { text: "ПРОМАХ!",           color: "text-slate-400",   glow: "drop-shadow-[0_0_20px_rgba(100,116,139,0.5)]" },
};

export const CONFETTI_TYPES = new Set(["TURKEY", "QUAD", "FIVE_PLUS", "TRIPLE", "PERFECT", "STRIKE"]);

export const KIDS_ICONS: Record<string, {
  icons: string[];
  satellites: string[];
  color: string;
  ring: string;
  labels: string[];
}> = {
  STRIKE: {
    icons: ["🦄", "🚀", "🦖", "🦸‍♂️", "🐉", "🤖", "🧙‍♂️", "🦁"],
    satellites: ["⭐", "✨", "🎈", "🌟", "💫", "🎉", "🍭", "🌈"],
    color: "#fbbf24",
    ring: "rgba(251,191,36,0.70)",
    labels: ["СУПЕР-УДАР!", "КОСМОС!", "ВОЛШЕБНО!", "МОЛОДЕЦ!", "МЕГА-СТРАЙК!"],
  },
  SPARE: {
    icons: ["🐼", "🐶", "🦊", "🐨", "🐯", "🐧", "🐸", "🦉"],
    satellites: ["🎳", "✨", "🌟", "🎈", "💫", "👏", "🍀", "🎵"],
    color: "#38bdf8",
    ring: "rgba(56,189,248,0.68)",
    labels: ["УРА-А-А!", "ОТЛИЧНО!", "ДОБИЛ!", "СУПЕР!", "ТАК ДЕРЖАТЬ!"],
  },
  DOUBLE: {
    icons: ["🚀", "🦄", "🐉", "🦖", "🦸‍♀️", "🐬", "🐯", "🤖"],
    satellites: ["⭐", "🌟", "✨", "🎈", "💫", "🎊", "⚡", "🍭"],
    color: "#f59e0b",
    ring: "rgba(245,158,11,0.72)",
    labels: ["ДВА ПОДРЯД!", "ДВОЙНОЕ УРА!", "КРУТО!", "ВПЕРЁД!"],
  },
  TRIPLE: {
    icons: ["🔥", "🐉", "🦖", "🚀", "🦄", "🦁", "🧙‍♂️", "🦸‍♂️"],
    satellites: ["🌟", "✨", "🎈", "🏆", "💫", "🎉", "🌈", "⭐"],
    color: "#fb923c",
    ring: "rgba(251,146,60,0.78)",
    labels: ["ТРИ ПОДРЯД!", "ОГОНЬ!", "ФАНТАСТИКА!", "ЧЕМПИОН!"],
  },
  TURKEY: {
    icons: ["🦃", "🦄", "👑", "🚀", "🐉", "🦁", "🎪", "🦖"],
    satellites: ["⭐", "🌟", "🎈", "🍭", "✨", "🎊", "🎉", "💫"],
    color: "#fb923c",
    ring: "rgba(251,146,60,0.78)",
    labels: ["ВЕСЁЛЫЙ ТУРКИ!", "ТРИ СТРАЙКА!", "УРА-ТУРКИ!", "СУПЕР-СЕРИЯ!"],
  },
  QUAD: {
    icons: ["🏆", "👑", "🦸‍♂️", "🐉", "🦄", "🚀", "🧙‍♂️", "🦖"],
    satellites: ["⭐", "✨", "🌟", "🎉", "💫", "🎈", "🌈", "💎"],
    color: "#fde047",
    ring: "rgba(253,224,71,0.82)",
    labels: ["ЧЕТЫРЕ ПОДРЯД!", "СУПЕРГЕРОЙ!", "НЕВЕРОЯТНО!", "ЗВЕЗДА ИГРЫ!"],
  },
  FIVE_PLUS: {
    icons: ["👑", "🦄", "🚀", "🏆", "🐉", "🦸‍♀️", "🧙‍♂️", "🦁"],
    satellites: ["✨", "🌟", "💫", "🎊", "🎈", "⭐", "💎", "🌈"],
    color: "#fde047",
    ring: "rgba(253,224,71,0.88)",
    labels: ["КОРОЛЬ БОУЛИНГА!", "ВОЛШЕБНИК!", "СЕРИЯ МЕЧТЫ!", "БРАВО!"],
  },
  PERFECT: {
    icons: ["🎊", "👑", "🦄", "🏆", "🌈", "🚀", "🐉", "🎂"],
    satellites: ["⭐", "🌟", "✨", "🎈", "🍭", "💫", "💎", "🎉"],
    color: "#a7f3d0",
    ring: "rgba(167,243,208,0.90)",
    labels: ["300 БАЛЛОВ! ЧУДО!", "АБСОЛЮТНЫЙ ЧЕМПИОН!", "СКАЗОЧНАЯ ПОБЕДА!"],
  },
  FOUL: {
    icons: ["🙈", "🐵", "🐧", "🐸", "🦆", "🦀", "🐙", "🦥"],
    satellites: ["💫", "✨", "🫧", "🍀", "⭐", "🎈", "🎵", "🌼"],
    color: "#fb7185",
    ring: "rgba(251,113,133,0.62)",
    labels: ["ОЙ-ОЙ, ЛИНИЯ!", "ШАГ НАЗАД!", "НЕ ПЕРЕСТУПАЙ!", "НИЧЕГО СТРАШНОГО!"],
  },
  GUTTER: {
    icons: ["🐶", "🐱", "🐰", "🐻", "🐹", "🦔", "🐨", "🐥"],
    satellites: ["🍀", "✨", "🌟", "🫧", "💫", "🎈", "🌈", "🌻"],
    color: "#94a3b8",
    ring: "rgba(148,163,184,0.58)",
    labels: ["ПОЧТИ ПОПАЛ!", "СЛЕДУЮЩИЙ — В ЦЕЛЬ!", "УЛЫБНИСЬ!", "ВСЁ ПОЛУЧИТСЯ!"],
  },
  MISS: {
    icons: ["🐱", "🐰", "🐼", "🦊", "🐻‍❄️", "🦝", "🐿️", "🐣"],
    satellites: ["✨", "🍀", "🌟", "🫧", "💫", "🎈", "🌸", "⭐"],
    color: "#94a3b8",
    ring: "rgba(148,163,184,0.58)",
    labels: ["ВПЕРЁД ЗА СТРАЙКОМ!", "ХОРОШАЯ ПОПЫТКА!", "ПРИЦЕЛЬСЯ ЛУЧШЕ!", "ТЫ СМОЖЕШЬ!"],
  },
  SPLIT: {
    icons: ["😮", "🐯", "🐵", "🦸‍♂️", "🦒", "🦓", "🦘", "🦚"],
    satellites: ["✨", "⚡", "🌟", "💫", "🎈", "🍀", "🎯", "⭐"],
    color: "#c084fc",
    ring: "rgba(192,132,252,0.68)",
    labels: ["УХ ТЫ, СПЛИТ!", "ХИТРЫЕ КЕГЛИ!", "ЗАДАЧКА ДЛЯ ГЕРОЯ!", "ПОПРОБУЙ СОБРАТЬ!"],
  },
};

export const KIDS_THEME_MASCOTS: Record<string, string[]> = {
  fixies: ["🔧", "⚙️", "💡", "🔩", "🤖", "⚡"],
  kolobok: ["🥯", "🦊", "🐻", "🐰", "🐺", "🌻"],
  labubu: ["🧸", "💖", "🌸", "🎀", "🦄", "🍭"],
  popit: ["🫧", "🌈", "🍭", "🎈", "🦄", "✨"],
  minecraft: ["⛏️", "💎", "🟩", "🐷", "🐑", "🐺"],
  mario: ["🍄", "⭐", "🪙", "🐢", "🦖", "👑"],
  avatar: ["🌿", "🐉", "💙", "🦋", "🦚", "✨"],
  "new-year": ["🎄", "🎅", "⛄", "🎁", "🦌", "❄️"],
  "kids-cartoon": ["🦄", "🐻", "🐰", "🐼", "🐶", "🦊"],
  "kids-pop": ["🌈", "🦄", "🍭", "🎈", "🧸", "⭐"],
  "cartoon-modern": ["🎨", "🦄", "🚀", "🐶", "🌟", "🎈"],
  ocean: ["🐬", "🐳", "🐙", "🐠", "🐢", "🦀"],
  cosmic: ["🚀", "🛸", "👽", "🌟", "🪐", "☄️"],
  football: ["⚽", "🥅", "🏆", "🦁", "🐯", "🎉"],
  handoff: ["🏈", "🏆", "🦅", "⚡", "🎉", "🌟"],
  "pro-league": ["🏆", "🥇", "🎳", "⭐", "🔥", "👑"],
  "royal-gold": ["👑", "🦄", "🏰", "💎", "🐉", "✨"],
  "lego-classic": ["🧱", "🤖", "🚀", "🦖", "🦸‍♂️", "🏆"],
  zohan: ["✂️", "🥤", "🕺", "✨", "🌴", "🦩"],
  "mortal-kombat": ["🐉", "⚡", "🔥", "🥷", "👑", "🏆"],
  gta6: ["🌴", "🦩", "🏎️", "🌞", "🐬", "✨"],
  wot: ["🪖", "🎯", "🚀", "⭐", "🏆", "🔥"],
  jdm: ["🏎️", "💨", "🇯🇵", "⚡", "🔥", "🏁"],
  japan: ["🌸", "⛩️", "🐼", "🐉", "🎋", "✨"],
  "kill-bill": ["⚔️", "🐉", "⚡", "💛", "🐯", "🔥"],
  "prince-of-persia": ["⏳", "🗡️", "🏜️", "🐪", "👑", "✨"],
  pacman: ["🟡", "🍒", "👻", "🍓", "⭐", "🎮"],
  russia: ["🪆", "🐻", "❄️", "🚀", "⭐", "🇷🇺"],
  kuban: ["🌾", "🌻", "🐴", "🏆", "💛", "💚"],
  "matrix-green": ["💊", "🤖", "🔋", "🟢", "⚡", "✨"],
  "cyber-neon": ["🤖", "⚡", "🚀", "💫", "🔮", "🌟"],
  "neon-night": ["🕺", "🎶", "🪩", "✨", "🌟", "🎈"],
  "retro-8bit": ["👾", "🎮", "🕹️", "⭐", "🪙", "🚀"],
  "classic-wood": ["🎳", "🐻", "🦊", "🏆", "⭐", "✨"],
  "modern-dark": ["🎳", "🚀", "⭐", "🔥", "💎", "✨"],
  "minimal-light": ["🎳", "⭐", "🌈", "✨", "🎈", "🌟"],
  leather: ["🎩", "🦁", "🏆", "👑", "⭐", "✨"],
  paper: ["✏️", "📚", "🎨", "🚀", "⭐", "✨"],
  circuit: ["🔌", "🤖", "💡", "⚡", "🔋", "✨"],
  mechanism: ["⚙️", "🔧", "🚂", "⏱️", "💡", "✨"],
  military: ["🪖", "✈️", "🚁", "⭐", "🎖️", "🚀"],
};

export const THEME_ACCENT_META: Record<string, {
  border: string;
  glow: string;
  anim: "disco" | "pulse" | "float" | "spark";
  badge: string;
}> = {
  zohan:              { border: "#ec4899", glow: "rgba(236,72,153,0.65)", anim: "disco", badge: "✂️ ДИСКО-САЛОН" },
  "mortal-kombat":    { border: "#f59e0b", glow: "rgba(220,38,38,0.70)",  anim: "spark", badge: "🐉 MORTAL KOMBAT" },
  gta6:               { border: "#00f0ff", glow: "rgba(255,42,133,0.65)", anim: "disco", badge: "🌴 VICE CITY" },
  wot:                { border: "#fb923c", glow: "rgba(249,115,22,0.65)", anim: "spark", badge: "🪖 ТАНКОВЫЙ БОЙ" },
  jdm:                { border: "#ef4444", glow: "rgba(168,85,247,0.65)", anim: "spark", badge: "🏎️ JDM DRIFT" },
  japan:              { border: "#f472b6", glow: "rgba(244,114,182,0.65)",anim: "float", badge: "🌸 САКУРА" },
  "kill-bill":        { border: "#facc15", glow: "rgba(220,38,38,0.70)",  anim: "spark", badge: "⚔️ KILL BILL" },
  "prince-of-persia": { border: "#fcd34d", glow: "rgba(245,158,11,0.65)", anim: "float", badge: "⏳ ПЕСКИ ВРЕМЕНИ" },
  mario:              { border: "#facc15", glow: "rgba(59,130,246,0.65)", anim: "pulse", badge: "🍄 SUPER MARIO" },
  pacman:             { border: "#facc15", glow: "rgba(29,78,216,0.65)",  anim: "pulse", badge: "🟡 PAC-MAN" },
  minecraft:          { border: "#4ade80", glow: "rgba(34,197,94,0.65)",  anim: "pulse", badge: "⛏️ MINECRAFT" },
  russia:             { border: "#3b82f6", glow: "rgba(239,68,68,0.60)",  anim: "float", badge: "🇷🇺 РОССИЯ" },
  kuban:              { border: "#facc15", glow: "rgba(16,185,129,0.60)", anim: "float", badge: "🌾 КУБАНЬ" },
  football:           { border: "#22c55e", glow: "rgba(34,197,94,0.65)",  anim: "pulse", badge: "⚽ ФУТБОЛ" },
  handoff:            { border: "#f59e0b", glow: "rgba(245,158,11,0.65)", anim: "spark", badge: "🏈 HANDOFF" },
  "pro-league":       { border: "#38bdf8", glow: "rgba(56,189,248,0.65)", anim: "spark", badge: "🏆 PRO LEAGUE" },
  "royal-gold":       { border: "#fbbf24", glow: "rgba(251,191,36,0.75)", anim: "disco", badge: "👑 ROYAL GOLD" },
  "cyber-neon":       { border: "#22d3ee", glow: "rgba(217,70,239,0.70)", anim: "disco", badge: "⚡ CYBER NEON" },
  "neon-night":       { border: "#e879f9", glow: "rgba(232,121,249,0.65)",anim: "disco", badge: "🪩 NEON NIGHT" },
  "matrix-green":     { border: "#22c55e", glow: "rgba(34,197,94,0.75)",  anim: "spark", badge: "💊 MATRIX" },
  "retro-8bit":       { border: "#f43f5e", glow: "rgba(244,63,94,0.65)",  anim: "pulse", badge: "👾 8-BIT" },
  "lego-classic":     { border: "#ef4444", glow: "rgba(250,204,21,0.65)", anim: "pulse", badge: "🧱 LEGO" },
  "new-year":         { border: "#38bdf8", glow: "rgba(56,189,248,0.70)", anim: "float", badge: "🎄 НОВЫЙ ГОД" },
  labubu:             { border: "#f472b6", glow: "rgba(236,72,153,0.65)", anim: "float", badge: "🧸 LABUBU" },
  popit:              { border: "#a855f7", glow: "rgba(168,85,247,0.65)", anim: "pulse", badge: "🫧 POP IT" },
  ocean:              { border: "#06b6d4", glow: "rgba(6,182,212,0.65)",  anim: "float", badge: "🌊 ОКЕАН" },
  cosmic:             { border: "#818cf8", glow: "rgba(129,140,248,0.70)",anim: "float", badge: "🌌 КОСМОС" },
  avatar:             { border: "#22d3ee", glow: "rgba(6,182,212,0.70)",  anim: "float", badge: "🌿 ПАНДОРА" },
  fixies:             { border: "#f97316", glow: "rgba(249,115,22,0.65)", anim: "spark", badge: "🔧 ФИКСИКИ" },
  kolobok:            { border: "#facc15", glow: "rgba(245,158,11,0.65)", anim: "float", badge: "🥯 КОЛОБОК" },
  military:           { border: "#84cc16", glow: "rgba(132,204,22,0.60)", anim: "spark", badge: "🎖️ МИЛИТАРИ" },
};

// 18+ — по 6 вариантов на каждое событие (с адресным обращением {NAME} к игроку)
export const TONE_BANNER: Record<string, Record<string, string[]>> = {
  kids: {},
  standard: {
    STRIKE: [
      "СТРАЙК!",
      "ЧИСТЫЙ СТРАЙК!",
      "{NAME}, В ТОЧКУ! СТРАЙК!",
      "ВСЕ ДЕСЯТЬ В ЦЕЛЬ!",
      "ИДЕАЛЬНЫЙ БРОСОК, {NAME}!",
      "МОЩНЫЙ УДАР — СТРАЙК!",
      "БЕЗУПРЕЧНОЕ ПОПАДАНИЕ!",
      "{NAME} СНОСИТ ВСЕ КЕГЛИ!",
    ],
    SPARE: [
      "СПЭР!",
      "ДОБИЛ ВСЕ КЕГЛИ!",
      "{NAME}, ОТЛИЧНОЕ ДОБИВАНИЕ!",
      "ТОЧНЫЙ ВТОРОЙ БРОСОК!",
      "СПЭР ЗАСЧИТАН, {NAME}!",
      "ЧИСТАЯ РАБОТА!",
      "СОБРАЛ ОСТАТОК!",
      "{NAME} ЗАКРЫВАЕТ ФРЕЙМ!",
    ],
    DOUBLE: [
      "ДВА СТРАЙКА ПОДРЯД!",
      "ДУБЛЬ ОТ {NAME}!",
      "СЕРИЯ НАБИРАЕТ ОБОРОТЫ!",
      "ВТОРОЙ СТРАЙК КРЯДУ!",
      "{NAME} НА КУРАЖЕ — ДУБЛЬ!",
      "ОТЛИЧНЫЙ ТЕМП — ДВА ПОДРЯД!",
      "ДВОЙНОЙ УДАР В ЦЕЛЬ!",
      "{NAME} ПРОДОЛЖАЕТ СЕРИЮ!",
    ],
    TRIPLE: [
      "ТРИ СТРАЙКА ПОДРЯД!",
      "ХЕТ-ТРИК ОТ {NAME}!",
      "ТРОЙНОЙ УДАР!",
      "{NAME} НЕ ОСТАНОВИТЬ!",
      "ТРИ ИЗ ТРЁХ В ДЕСЯТКУ!",
      "МОЩНАЯ СЕРИЯ — ТРИ СТРАЙКА!",
      "БРАВО, {NAME} — ТРИ ПОДРЯД!",
      "ФЕНОМЕНАЛЬНАЯ ТОЧНОСТЬ!",
    ],
    TURKEY: [
      "ТУРКИ! ТРИ СТРАЙКА ПОДРЯД!",
      "ТУРКИ В ИСПОЛНЕНИИ {NAME}!",
      "ХЕТ-ТРИК НА ДОРОЖКЕ!",
      "ТРИ СТРАЙКА КРЯДУ, {NAME}!",
      "БЛЕСТЯЩАЯ СЕРИЯ — ТУРКИ!",
      "{NAME} ОФОРМЛЯЕТ ТУРКИ!",
      "МАСТЕРСКИЙ ХЕТ-ТРИК!",
      "НЕУДЕРЖИМЫЙ {NAME} — ТУРКИ!",
    ],
    QUAD: [
      "ЧЕТЫРЕ СТРАЙКА ПОДРЯД!",
      "КВАДРО-СТРАЙК ОТ {NAME}!",
      "ЧЕТЫРЕ В РЯД — ФАНТАСТИКА!",
      "{NAME} ГРОМИТ ДОРОЖКУ!",
      "НЕВЕРОЯТНАЯ СЕРИЯ ИЗ ЧЕТЫРЁХ!",
      "ЧЕТВЁРТЫЙ СТРАЙК КРЯДУ!",
      "ВЫСШИЙ ПИЛОТАЖ ОТ {NAME}!",
      "ЧЕТЫРЕ ТОЧНЫХ ПОПАДАНИЯ!",
    ],
    FIVE_PLUS: [
      "ПЯТЬ И БОЛЕЕ СТРАЙКОВ ПОДРЯД!",
      "{NAME} ТВОРИТ ИСТОРИЮ НА ДОРОЖКЕ!",
      "ЛЕГЕНДАРНАЯ СЕРИЯ СТРАЙКОВ!",
      "АБСОЛЮТНОЕ ДОМИНИРОВАНИЕ {NAME}!",
      "СЕРИЯ МЕЧТЫ — ОСТАНОВИТЬ НЕВОЗМОЖНО!",
      "{NAME} В РЕЖИМЕ ЧЕМПИОНА!",
      "ФАНТАСТИЧЕСКАЯ СЕРИЯ ПОПАДАНИЙ!",
      "РЕКОРДНЫЙ ТЕМП ОТ {NAME}!",
    ],
    PERFECT: [
      "ИДЕАЛЬНАЯ ИГРА — 300 БАЛЛОВ!",
      "{NAME} ВЫБИВАЕТ МАКСИМУМ — 300!",
      "АБСОЛЮТНЫЙ РЕКОРД БОУЛИНГА!",
      "ДВЕНАДЦАТЬ СТРАЙКОВ ИЗ ДВЕНАДЦАТИ!",
      "ВЕЛИЧАЙШАЯ ПАРТИЯ ОТ {NAME}!",
      "300 ОЧКОВ — ИСТОРИЧЕСКИЙ ФИНАЛ!",
      "БЕЗУПРЕЧНОЕ МАСТЕРСТВО {NAME}!",
      "ЗОЛОТОЙ РЕЗУЛЬТАТ — 300 БАЛЛОВ!",
    ],
    FOUL: [
      "ЗАСТУП ЗА ЛИНИЮ!",
      "{NAME}, ЗАСТУП — БРОСОК НЕ ЗАСЧИТАН!",
      "ВНИМАНИЕ НА ЛИНИЮ ФОЛА!",
      "ФОЛ! НАСТУПИЛ ЗА ЧЕРТУ!",
      "{NAME}, ШАГ ДО ЛИНИИ — ЗАСТУП!",
      "ПЕРЕСЕЧЕНИЕ ЛИНИИ ФОЛА!",
      "ЗАСТУП! ОЧКИ ЗА БРОСОК СГОРЕЛИ!",
      "ОСТОРОЖНЕЕ У ЛИНИИ, {NAME}!",
    ],
    GUTTER: [
      "ШАР В ЖЁЛОБЕ!",
      "МИМО КЕГЛЕЙ — В ЖЁЛОБ!",
      "{NAME}, ШАР УШЁЛ В ЖЁЛОБ!",
      "УШЛО В СТОРОНУ!",
      "БЛИЗКО, НО В ЖЁЛОБ, {NAME}!",
      "СЛЕДУЮЩИЙ БРОСОК БУДЕТ ТОЧНЕЕ!",
      "ШАР СОШЁЛ В ЖЁЛОБ!",
      "НЕ ПОВЕЗЛО С ТРАЕКТОРИЕЙ, {NAME}!",
    ],
    MISS: [
      "ПРОМАХ!",
      "МИМО ЦЕЛИ!",
      "{NAME}, В ЭТОТ РАЗ МИМО!",
      "КЕГЛИ УСТОЯЛИ!",
      "ЧУТЬ В СТОРОНУ, {NAME}!",
      "СЛЕДУЮЩИЙ БРОСОК ЗА ТОБОЙ!",
      "ОСТАЛИСЬ СТОЯТЬ!",
      "ПРИЦЕЛЬСЯ ТОЧНЕЕ, {NAME}!",
    ],
    SPLIT: [
      "СПЛИТ! СЛОЖНАЯ ПОЗИЦИЯ!",
      "{NAME}, ВЫПАЛ СПЛИТ!",
      "КЕГЛИ ПО КРАЯМ — СПЛИТ!",
      "ПРОВЕРКА НА МАСТЕРСТВО — СПЛИТ!",
      "НЕПРОСТАЯ ЗАДАЧА ДЛЯ {NAME}!",
      "СПЛИТ НА ДОРОЖКЕ!",
      "ХИТРАЯ РАССТАНОВКА — СПЛИТ!",
      "{NAME}, ШАНС НА КРАСИВОЕ ДОБИВАНИЕ!",
    ],
  },
  adult: {
    STRIKE: [
      "{NAME}, ОХУЕТЬ, ВСЁ В ДРЕБЕЗГИ!",
      "СНЁС КЕГЛИ К ХУЯМ, {NAME}, КРАСАВА, БЛЯДЬ!",
      "ПИЗДАТО ПРИЛЕТЕЛО ОТ {NAME}, ХУЙЛАПАН!",
      "{NAME}, ПО ЕБАЛУ ДЕСЯТКЕ! МОЖЕШЬ ЖЕ, ЕБЛАН!",
      "ЁБАНЫЙ ВРОТ, {NAME}, ВОТ ЭТО ПУШКА!",
      "РАЗМОЗЖИЛ В ЩЕПКИ, {NAME}, РАСПИЗДЯЙ!",
    ],
    SPARE: [
      "{NAME}, ДОСОСАЛ-ТАКИ, ХИТРОЖОПЫЙ!",
      "{NAME} ВЫДРОЧИЛ ОСТАТКИ ДО КАПЛИ, ЕБАНАТ!",
      "ЕЛЕ ПОПАЛ, {NAME}, БЛЯДЬ, НО МОЛОДЕЦ!",
      "{NAME} ПОДЧИСТИЛ СВОЁ ГОМНО, МУДОЗВОН!",
      "С КРИВОЙ ЖОПОЙ, {NAME}, НО ДОБИЛ, ПИЗДЮК!",
      "{NAME} ВЫСКРЕБ ИЗ АНУСА, ЗАСЧИТАНО!",
    ],
    DOUBLE: [
      "{NAME}, ДВА РАЗА ПО ЕБАЛУ! НЕХУЙСТВЕННО!",
      "ВТОРОЙ ПОШЁЛ, {NAME}, НЕ ОБОСРИСЬ, ЕБАНАТ!",
      "ДА ТЫ СУКА ОПАСНЫЙ, {NAME}, ХУЙЛАПАН!",
      "{NAME}, ДВОЙНОЙ ВТЫК! БЛЯДЬ, ТАК ДЕРЖАТЬ!",
      "ОХУЕТЬ С ДВОЕЧКИ, {NAME}, МУДОЗВОН!",
      "У {NAME} ПОПЁРЛО, ЕБАТЬ! ПОШЁЛ В РАЗНОС!",
    ],
    TRIPLE: [
      "ТРИПЛ ОТ {NAME}, ЕБАТЬ ТЕБЯ В СРАКУ!",
      "ХЕТ-ТРИК, СУКА! {NAME}, ТЫ ЧЁ ТВОРИШЬ, ЕБАНАТ?!",
      "{NAME}, ТРОЙНОЙ ТРАХ! ВСЕ КЕГЛИ В СЛЁЗАХ!",
      "ТУРКИ ОТ {NAME}, БЛЯДЬ! ПОДАВИТЕСЬ, СУКИ!",
      "{NAME}: ТРИ ПОДРЯД — ЖОПА ГОРИТ!",
      "{NAME} — ЕБАНЫЙ ВОЛШЕБНИК, РАСПИЗДЯЙ!",
    ],
    TURKEY: [
      "ТРИПЛ ОТ {NAME}, ЕБАТЬ ТЕБЯ В СРАКУ!",
      "ХЕТ-ТРИК, СУКА! {NAME}, ТЫ ЧЁ ТВОРИШЬ, ЕБАНАТ?!",
      "{NAME}, ТРОЙНОЙ ТРАХ! ВСЕ КЕГЛИ В СЛЁЗАХ!",
      "ТУРКИ ОТ {NAME}, БЛЯДЬ! ПОДАВИТЕСЬ, СУКИ!",
      "{NAME}: ТРИ ПОДРЯД — ЖОПА ГОРИТ!",
      "{NAME} — ЕБАНЫЙ ВОЛШЕБНИК, РАСПИЗДЯЙ!",
    ],
    QUAD: [
      "ЧЕТЫРЕ ОТ {NAME}, СУКА! ИЗ КАКОГО ТЫ АДА?!",
      "{NAME} СОБРАЛ ТЕТРИС ИЗ СТРАЙКОВ, ЕБАНЫЙ ВРОТ!",
      "ЕБАТЬ-КОПАТЬ, {NAME}, ТЫ ЧЁ НЕУБИВАЕМЫЙ?!",
      "{NAME}: 4 В РЯД, ХУЙЛАПАН! НЕ ОСТАНАВЛИВАЙСЯ!",
      "КВАДРО-ПИЗДЕЦ ОТ {NAME}! КЕГЛИ В ПАНИКЕ!",
      "{NAME} УСТРОИЛ КВАДРАТНЫЙ АХУЙ, БЛЯДЬ!",
    ],
    FIVE_PLUS: [
      "5+ СТРАЙКОВ! {NAME}, ДА ТЫ ЧИТЕР, РАСПИЗДЯЙ?!",
      "{NAME} — СЕРИЙНЫЙ ЕБЛАН-УБИЙЦА КЕГЛЕЙ!",
      "ОХУЕТЬ И НЕ ВСТАТЬ, {NAME}, ТЫ ЧЁ ЗА МОНСТР?!",
      "ПЯТЁРА ОТ {NAME}, БЛЯДЬ! СНИМАЮ ТРУСЫ И ШЛЯПУ!",
      "{NAME} — АВТОМАТ КАЛАШНИКОВА, А НЕ ЧЕЛОВЕК!",
      "{NAME} ВКЛЮЧИЛ ПОЛНЫЙ РАЗЪЁБ ДОРОЖКИ!",
    ],
    PERFECT: [
      "300 БАЛЛОВ! {NAME} — БОГ, А ОСТАЛЬНЫЕ ЛОХИ!",
      "12 СТРАЙКОВ! ВЫЗЫВАЙТЕ НАРКОКОНТРОЛЬ ДЛЯ {NAME}!",
      "ИДЕАЛЬНЫЙ ТРАХ ОТ {NAME}! АХУЕТЬ И СДОХНУТЬ!",
      "ЕБАТЬ МОЙ ЛЫСЫЙ ЧЕРЕП, {NAME} НАБИЛ 300?!",
      "{NAME} СНЁС ЭТУ ЖИЗНЬ, ЕБАНАТ!",
      "ИСТОРИЧЕСКИЙ ПИЗДЕЦ ОТ {NAME}! СОСИТЕ ВСЕ!",
    ],
    FOUL: [
      "{NAME}, КУДА СВОЮ КЛЕШНЮ СУНЕШЬ, ЕБАНАТ?!",
      "ЗАСТУП У {NAME}, БЛЯДЬ! НОГИ ОТРЕЖУ, МУДОЗВОН!",
      "ЛИНИЯ ДЛЯ ДУРАКОВ, И {NAME} И ЕСТЬ ДУРАК!",
      "{NAME}, КУДА ПРЁШЬ, КРИВОНОГИЙ ПИЗДЮК?!",
      "{NAME} ЗАСТУПИЛ, СУКА! НОЛЬ ОЧКОВ И СРАМ!",
      "{NAME} ТОПЧЕТ ТРЕК, КАК СВИНЬЯ, ХУЙЛАПАН!",
    ],
    GUTTER: [
      "{NAME}, В ЖЁЛОБ, ЕБАНАТ?! ТЫ СЛЕПОЙ ИЛИ ДЕБИЛ?",
      "{NAME} СМАЧНО ОБОСРАЛСЯ В КАНАВУ, ДОЛБОЁБ!",
      "ШАР {NAME} УКАТИЛСЯ В ЖОПУ! КРАСИВО ПОШЁЛ!",
      "ПИЗДЕЦ, {NAME} ДОРОЖКУ ПЕРЕПУТАЛ, ХУЙЛАПАН?!",
      "АХАХАХ, {NAME}, СУКА, ЧИСТО В КАНАВУ!",
      "ЖЁЛОБ ТЕБЕ РОДНОЙ, {NAME}, РАСПИЗДЯЙ!",
    ],
    MISS: [
      "МИМО, {NAME}, ЕБЛАН! ТЫ КУДА СМОТРЕЛ?!",
      "{NAME} ПРОМАЗАЛ, КАК ПОСЛЕДНИЙ ЛОШАРА!",
      "НИ ОДНОЙ У {NAME}, БЛЯДЬ! ТЫ СЕРЬЁЗНО?!",
      "{NAME}, РУКИ ИЗ АНУСА ДОСТАНЬ, МУДОЗВОН!",
      "{NAME} ВОЗДУХ СНЁС, А КЕГЛИ РЖУТ, ПИЗДЮК!",
      "{NAME} ПРОЕБАЛ ВСЁ, ЧТО МОГ!",
    ],
    SPLIT: [
      "СПЛИТ У {NAME}, СУКА! ТЕПЕРЬ ПОПРОБУЙ СОБРАТЬ!",
      "{NAME} РАЗДРАКОНИЛ КЕГЛИ ПО УГЛАМ, ЕБАНАТ!",
      "РАЗДЕЛЕНИЕ ВЛАСТЕЙ ОТ {NAME}, БЛЯДЬ!",
      "У {NAME} ЖОПА ВРАЗНОС! УДАЧИ, МУДОЗВОН!",
      "{NAME} ПОСТАВИЛ РОГА, ХУЙЛАПАН!",
      "ШОК-СПЛИТ ОТ {NAME}! ВЫТАЩИШЬ — Я ОХУЕЮ!",
    ],
  },
};

// Тематические акценты 18+ под активную тему ТВ-панели (с поддержкой {NAME})
export const ADULT_THEME_FLAVOR: Record<string, { good: string[]; bad: string[] }> = {
  "mortal-kombat": {
    good: ["FATALITY ПО КЕГЛЯМ ОТ {NAME}, БЛЯДЬ!", "ШАО КАН В АХУЕ ОТ УДАРА {NAME}!", "FLAWLESS VICTORY, {NAME}!"],
    bad:  ["{NAME} ОБОССАЛИ В РАУНДЕ! FINISH HIM!", "САБ-ЗИРО ЗАМОРОЗИЛ КРИВЫЕ РУКИ {NAME}!", "БРУТАЛЬНЫЙ ПРОЁБ {NAME} НА АРЕНЕ!"],
  },
  "minecraft": {
    good: ["КРИПЕР ВЗОРВАЛСЯ ОТ ЗАВИСТИ К {NAME}, БЛЯДЬ!", "АЛМАЗНЫЙ РАЗЪЁБ ОТ {NAME}!", "+100 К СКИЛЛУ В КУБАЧЕ ДЛЯ {NAME}!"],
    bad:  ["{NAME} УПАЛ В ЛАВУ С АЛМАЗАМИ, МУДОЗВОН!", "ДАЖЕ ЗОМБИ КИДАЕТ РОВНЕЕ, ЧЕМ {NAME}!", "КРИПЕР ОБОССАЛ БРОСОК {NAME}!"],
  },
  "gta6": {
    good: ["WASTED ДЛЯ КЕГЛЕЙ ОТ {NAME}! +5 ЗВЁЗД!", "ВАЙС-СИТИ В АХУЕ ОТ БЕСПРЕДЕЛА {NAME}!", "МИССИЯ ПРОЙДЕНА, {NAME}! +УВАЖЕНИЕ!"],
    bad:  ["ПОТРАЧЕНО, {NAME}! КОПЫ УЖЕ РЖУТ!", "{NAME} УГНАЛ ШАР ПРЯМО В КАНАВУ, ЛОШАРА!", "{NAME} ПРОЕБАЛ ОГРАБЛЕНИЕ НА РОВНОМ МЕСТЕ!"],
  },
  "wot": {
    good: ["ЕСТЬ ПРОБИТИЕ ОТ {NAME} В САМЫЙ АНУС КЕГЛЯМ!", "{NAME} ВЗОРВАЛ БОЕУКЛАДКУ, БЛЯДЬ!", "ВАНШОТ В ДЕСЯТКУ, ТАНКИСТ {NAME}!"],
    bad:  ["РИКОШЕТ В ЖЁЛОБ У {NAME}, РАЧИНА БЛЯДЬ!", "У {NAME} ГУСЛЯ СБИТА, СНАРЯД В НИКУДА!", "{NAME} НЕ ПРОБИЛ БРОНЮ ДАЖЕ ПЕРВОЙ КЕГЛИ!"],
  },
  "russia": {
    good: ["БОГАТЫРСКИЙ РАЗЪЁБ ПО-РУССКИ ОТ {NAME}!", "МЕДВЕДЬ С БАЛАЛАЙКОЙ В АХУЕ ОТ {NAME}!", "ЗА ВДВ И ЗА СТРАЙК {NAME}, БЛЯДЬ!"],
    bad:  ["МЕДВЕДЬ РУКАЛИЦО СДЕЛАЛ ОТ БРОСКА {NAME}!", "ЭХ, {NAME}, ЁБ ТВОЮ МАТЬ, МИМО КАССЫ!", "{NAME} КИНУЛ КАК ПОСЛЕ ТРЁХ ЛИТРОВ САМОГОНА!"],
  },
  "kuban": {
    good: ["КАЗАЧИЙ РАЗМАХ ОТ {NAME}, БЛЯДЬ! СЕМЕЧКИ ПОСЫПАЛИСЬ!", "КУБАНСКИЙ УРАГАН {NAME} СНЁС ВСЁ К ХУЯМ!", "ВОТ ЭТО ПО-НАШЕМУ, {NAME}!"],
    bad:  ["{NAME} КАК В ТРАКТОР ПЬЯНЫЙ ВЪЕБАЛСЯ, БЛЯДЬ!", "ДАЖЕ КУРЫ НА ХУТОРЕ ЗАСМЕЯЛИСЬ НАД {NAME}!", "КУБАНЬ НЕ ПРОЩАЕТ ТАКОЙ КРИВОРУКОСТИ {NAME}!"],
  },
  "football": {
    good: ["ГОООООЛ В ДЕВЯТКУ ОТ {NAME}, СУКА!", "ПЕНАЛЬТИ ОТ {NAME} ПРЯМО В ЕБАЛО КЕГЛЯМ!", "МЕССИ НЕРВНО КУРИТ, СМОТРЯ НА {NAME}!"],
    bad:  ["КРАСНАЯ КАРТОЧКА {NAME} ЗА ТАКОЙ ПОЗОР!", "{NAME} ПРОБИЛ ВЫШЕ ВОРОТ И В ЖЁЛОБ!", "СУДЬЯ ПРОДАЖНАЯ, А {NAME} КРИВОНОГИЙ!"],
  },
  "jdm": {
    good: ["ТУРБИНА {NAME} НАДУЛА СТРАЙК НА ОТСЕЧКЕ!", "ТОКИЙСКИЙ ДРИФТ {NAME} ПРЯМО В КАРМАН!", "{NAME} НА СУПРЕ — КЕГЛИ В ОЧКЕ!"],
    bad:  ["У {NAME} СТУКАНУЛ ДВИЖОК ПОСРЕДИ ДОРОЖКИ!", "{NAME} УЛЕТЕЛ В ОТБОЙНИК ВМЕСТО ПОВОРОТА!", "ВЫХЛОП У {NAME} ГРОМКИЙ, А ТОЛКУ НОЛЬ!"],
  },
  "japan": {
    good: ["САМУРАЙСКИЙ РАЗРЕЗ КАТАНОЙ ОТ {NAME}!", "САКУРА ОХУЕЛА ОТ ТОЧНОСТИ {NAME}!", "ХАРАКИРИ ДЛЯ ВСЕХ КЕГЛЕЙ ОТ {NAME}!"],
    bad:  ["ПОЗОР СЕМЬИ! {NAME}, ДЕЛАЙ ХАРАКИРИ, ЕБЛАН!", "СЭНСЕЙ ПЛАЧЕТ КРОВАВЫМИ СЛЕЗАМИ ИЗ-ЗА {NAME}!", "КАТАНА ИЗ ЖОПЫ РАСТЁТ У {NAME}!"],
  },
  "kill-bill": {
    good: ["ЧЁРНАЯ МАМБА {NAME} ВЫРЕЗАЛА ВСЕ 10!", "КРОВИЩА И ЩЕПКИ ОТ УДАРА {NAME}!", "ТАРАНТИНО АПЛОДИРУЕТ {NAME} СТОЯ, СУКА!"],
    bad:  ["{NAME} ПОХОРОНИЛИ ЗАЖИВО В ЖЁЛОБЕ!", "МЕСТЬ {NAME} НЕ УДАЛАСЬ, КРИВОРУКИЙ ПИЗДЮК!", "ДАЖЕ ОДНОГЛАЗАЯ КИДАЕТ ЛУЧШЕ, ЧЕМ {NAME}!"],
  },
  "mario": {
    good: ["МАММА МИА, ВОТ ЭТО ПИЗДЕЦ, {NAME}!", "{NAME} СОБРАЛ ВСЕ ЗОЛОТЫЕ МОНЕТКИ, ЕБАНАТ!", "СУПЕР-ЗВЕЗДА В ЖОПЕ {NAME} — СНЁС ВСЁ!"],
    bad:  ["ПРИНЦЕССА В ДРУГОМ ЗАМКЕ, А {NAME} В КАНАВЕ!", "{NAME} СЪЕЛ НЕ ТОТ ГРИБ И ПРОМАЗАЛ, БЛЯДЬ!", "GAME OVER ДЛЯ РЕПУТАЦИИ {NAME}!"],
  },
  "pacman": {
    good: ["ВАКА-ВАКА, {NAME} СОЖРАЛ ВСЕ КЕГЛИ, БЛЯДЬ!", "ПРИЗРАКИ В УЖАСЕ РАЗБЕЖАЛИСЬ ОТ {NAME}!", "{NAME} ПОБИЛ РЕКОРД АРКАДЫ К ХУЯМ!"],
    bad:  ["ПРИЗРАК СЪЕЛ ЖОПУ {NAME} НА ПОВОРОТЕ!", "{NAME}: ВАКА-ВАКА В ПУСТОЙ ЖЁЛОБ, ЛОШАРА!", "У {NAME} ЗАЖЕВАЛО КАССЕТУ, КРИВОРУКИЙ!"],
  },
  "royal-gold": {
    good: ["КОРОЛЕВСКИЙ РАЗЪЁБ ОТ {NAME}, ВАШЕ ВЕЛИЧЕСТВО!", "ЗОЛОТОЙ ДОЖДЬ ДЛЯ {NAME}, БЛЯДЬ!", "ЦАРСКИЙ УДАР {NAME} ПО ХОЛОПСКИМ КЕГЛЯМ!"],
    bad:  ["КАЗНИТЬ ХОЛОПА {NAME} ЗА ТАКОЙ ПРОМАХ!", "У {NAME} КОРОНА НА БЕКРЕНЬ, ШАР В КАНАВЕ!", "ПОЗОР ДВОРЯНСКОГО РОДА — ЭТО {NAME}!"],
  },
  "cyber-neon": {
    good: ["НЕЙРОСЕТЬ В АХУЕ ОТ ВЫСТРЕЛА {NAME}!", "КИБЕР-РАЗЪЁБ СИСТЕМЫ ОТ {NAME}, БЛЯДЬ!", "{NAME} ВЗЛОМАЛ МАТРИЦУ БОУЛИНГА!"],
    bad:  ["СИНИЙ ЭКРАН СМЕРТИ В МОЗГАХ {NAME}!", "404: ПРЯМЫЕ РУКИ У {NAME} НЕ НАЙДЕНЫ!", "БАГ В ПРОШИВКЕ {NAME} — ШАР В ЖЁЛОБЕ!"],
  },
  "cosmic": {
    good: ["ПОЕХАЛИ, {NAME}! КОСМИЧЕСКИЙ РАЗЪЁБ!", "ЧЁРНАЯ ДЫРА {NAME} ЗАСОСАЛА ВСЕ КЕГЛИ!", "МЕЖГАЛАКТИЧЕСКИЙ УРОВЕНЬ {NAME}, ЕБЛАН!"],
    bad:  ["ШАР {NAME} УЛЕТЕЛ В ОТКРЫТЫЙ КОСМОС МИМО!", "ИНОПЛАНЕТЯНЕ РЖУТ НАД БРОСКОМ {NAME}!", "КРУШЕНИЕ ШАТТЛА {NAME} В ЖЁЛОБ!"],
  },
  "zohan": {
    good: [
      "{NAME}, СДЕЛАЛ КЕГЛЯМ ШЁЛКОВУЮ УКЛАДКУ К ХУЯМ!",
      "ДИСКО-ДИСКО ОТ {NAME}, БЛЯДЬ! ПОЛИВАЙ ВСЁ ХУМУСОМ!",
      "НЕ ШУТИ С ЗОХАНОМ И С {NAME}! ФИЗЗИ-БУББЛЕХ В СТУДИЮ!",
    ],
    bad: [
      "{NAME}, ТЫ ПОДСТРИГ КЕГЛИ КАК МУДАК — ВСЁ В ЖЁЛОБ!",
      "У {NAME} ВМЕСТО ФЕНА РУКИ ИЗ ЖОПЫ, БЛЯДЬ!",
      "ДАЖЕ БЕЗРУКИЙ ПАРИКМАХЕР КИДАЕТ РОВНЕЕ, ЧЕМ {NAME}!",
    ],
  },
  "ocean": {
    good: ["ЦУНАМИ {NAME} СМЫЛО ВСЕ КЕГЛИ К ХУЯМ!", "КРАКЕН В АХУЕ ОТ МОЩИ {NAME}, БЛЯДЬ!", "{NAME} ВЫИГРАЛ МОРСКОЙ БОЙ ВСУХУЮ!"],
    bad:  ["{NAME} УТОНУЛ В ЖЁЛОБЕ, КАК ТИТАНИК!", "ДАЖЕ ОСЬМИНОГ ЖОПОЙ КИДАЕТ РОВНЕЕ {NAME}!", "РЫБЫ СМЕЮТСЯ НАД ПОЗОРОМ {NAME}!"],
  },
};

export function formatPlayerInsult(template: string, playerName?: string): string {
  const raw = String(playerName || "").trim();
  const isDefault = !raw || /^игрок\s*\d+$/i.test(raw);
  if (isDefault) {
    return template
      .replace(/\b(ОТ|У|ДЛЯ|ПРОТИВ|С|К|НАД|ИЗ-ЗА|БЕЗ)\s+\{NAME\}[,!]?/gi, "")
      .replace(/\{NAME\}[,:]?\s*/gi, "")
      .replace(/\s{2,}/g, " ")
      .replace(/^[,\s!:-]+/, "")
      .trim();
  }
  return template.replace(/\{NAME\}/gi, raw.toUpperCase());
}

export const THEME_BANNER_STYLE: Record<string, {
  fontFamily?: string;
  textShadow?: string;
  filter?: string;
  letterSpacing?: string;
  color?: string;
  WebkitTextStroke?: string;
}> = {
  minecraft: { fontFamily: 'ui-monospace, "Press Start 2P", "VT323", monospace', textShadow: '4px 4px 0 #000, 8px 8px 0 rgba(0,0,0,0.35)', letterSpacing: '0.06em' },
  "matrix-green": { fontFamily: 'ui-monospace, "JetBrains Mono", monospace', textShadow: '0 0 8px currentColor, 0 0 24px currentColor, 0 0 48px currentColor', letterSpacing: '0.10em' },
  russia: { fontFamily: '"PT Sans", "Roboto", sans-serif', textShadow: '0 4px 12px rgba(0,57,166,0.55), 0 2px 3px rgba(0,0,0,0.35)' },
  labubu: { fontFamily: '"Baloo 2", "Fredoka", cursive', textShadow: '0 6px 20px rgba(236,72,153,0.55), 0 2px 3px rgba(0,0,0,0.20)' },
  "royal-gold": { fontFamily: 'Georgia, "Times New Roman", serif', textShadow: '0 0 24px rgba(251,191,36,0.90), 0 4px 8px rgba(0,0,0,0.55)', letterSpacing: '0.02em' },
  "neon-night": { textShadow: '-2px 0 0 rgba(255,0,150,0.65), 2px 0 0 rgba(0,220,255,0.65), 0 0 30px currentColor' },
  "cyber-neon": { textShadow: '-3px 0 0 rgba(217,70,239,0.70), 3px 0 0 rgba(34,211,238,0.70), 0 0 40px rgba(34,211,238,0.80)', letterSpacing: '0.02em' },
  "retro-8bit": { fontFamily: 'ui-monospace, monospace', textShadow: '3px 3px 0 #000, -1px -1px 0 #f0f' },
  "classic-wood": { fontFamily: 'Georgia, "Times New Roman", serif', textShadow: '0 4px 8px rgba(0,0,0,0.70), 0 0 20px rgba(217,119,6,0.45)' },
  "kids-cartoon": { fontFamily: '"Fredoka", "Baloo 2", cursive', textShadow: '4px 4px 0 #000, 6px 6px 0 rgba(0,0,0,0.40)' },
  "lego-classic": { fontFamily: 'system-ui, "Segoe UI", sans-serif', textShadow: '3px 3px 0 #000, 0 4px 8px rgba(0,0,0,0.40)' },
  popit: { fontFamily: '"Fredoka One", "Bubblegum Sans", cursive', textShadow: '0 6px 16px rgba(139,92,246,0.55), 0 2px 3px rgba(0,0,0,0.25)' },
  handoff: { fontFamily: '"Bebas Neue", "Anton", sans-serif', textShadow: '0 4px 12px rgba(251,191,36,0.55), 0 2px 2px rgba(0,0,0,0.40)', letterSpacing: '0.05em' },
  circuit: { textShadow: '0 0 12px currentColor, 0 0 30px rgba(34,211,238,0.55), 0 2px 3px rgba(0,0,0,0.35)', letterSpacing: '0.05em' },
  mechanism: { fontFamily: 'ui-monospace, monospace', textShadow: '0 4px 12px rgba(245,158,11,0.55), 0 2px 3px rgba(0,0,0,0.35)', letterSpacing: '0.03em' },
  leather: { fontFamily: 'Georgia, "Times New Roman", serif', textShadow: '0 4px 10px rgba(0,0,0,0.60), 0 0 18px rgba(200,148,74,0.45)' },
  cosmic: { textShadow: '0 0 24px rgba(165,180,252,0.65), 0 4px 8px rgba(0,0,0,0.55)' },
  ocean: { textShadow: '0 0 24px rgba(34,211,238,0.55), 0 4px 8px rgba(0,0,0,0.45)' },
  football: { fontFamily: "'Arial Black', 'Helvetica Neue', system-ui, sans-serif", color: "#ffffff", textShadow: "0 2px 6px rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.8)", letterSpacing: "0.08em" },
  kuban: { fontFamily: "'Rubik', 'Arial Black', system-ui, sans-serif", color: "#ffffff", textShadow: "0 2px 6px rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.8)", letterSpacing: "0.10em" },
  zohan: { fontFamily: "system-ui, sans-serif", color: "#fef08a", textShadow: "-2px -2px 0 #be185d, 2px -2px 0 #be185d, -2px 2px 0 #be185d, 2px 2px 0 #be185d, 0 0 24px #ec4899, 0 4px 0 #083344", letterSpacing: "0.04em" },
};

export const THEME_EMOJI: Record<string, Record<string, string[]>> = {
  _default: { STRIKE: ["⭐", "✨", "🌟", "💫"], SPARE: ["🎳", "👏", "✨"], DOUBLE: ["⭐", "⭐", "✨"], TRIPLE: ["🔥", "⭐", "✨"], TURKEY: ["🦃", "🔥", "⭐"], QUAD: ["🔥", "🏆", "⭐"], FIVE_PLUS: ["👑", "🔥", "⭐"], PERFECT: ["🎊", "👑", "⭐", "🏆"], FOUL: ["🙈", "😅", "❌"], GUTTER: ["😬", "😅"], MISS: ["😬"], SPLIT: ["😮", "💥"], _any: ["✨"] },
  zohan: { STRIKE: ["✂️", "💇‍♂️", "🥤", "🥙"], SPARE: ["✂️", "🕺", "✨"], TURKEY: ["✂️", "🔥", "🥤", "🥙"], PERFECT: ["✂️", "👑", "🥤", "🏆"], FOUL: ["🥙", "🙈", "✂️"], _any: ["✂️", "🥤", "🕺"] },
};

function pickRandomLocal<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const ENTRY_LIST = ["pop", "slide", "zoom", "drop", "bounce-in", "slam-in", "zoom-blur-in"];


// Полное покрытие всех тем для стилей баннера, эмодзи и тематических акцентов 18+
Object.assign(THEME_BANNER_STYLE, {
  gta6: { fontFamily: "system-ui, sans-serif", color: "#00f0ff", textShadow: "-2px -2px 0 #ff2a85, 2px -2px 0 #ff2a85, -2px 2px 0 #ff2a85, 2px 2px 0 #ff2a85, 0 0 28px #ff2a85" },
  "kill-bill": { fontFamily: "system-ui, sans-serif", color: "#facc15", textShadow: "-2px -2px 0 #09090b, 2px -2px 0 #09090b, -2px 2px 0 #09090b, 2px 2px 0 #09090b, 5px 5px 0 #dc2626" },
  jdm: { fontFamily: "ui-monospace, monospace", color: "#ffffff", textShadow: "-3px 0 0 #ef4444, 3px 0 0 #a855f7, 0 0 25px rgba(239,68,68,0.85)" },
  japan: { fontFamily: "Georgia, serif", color: "#fbcfe8", textShadow: "0 0 25px rgba(244,114,182,0.9), 0 4px 10px rgba(0,0,0,0.75)" },
  wot: { fontFamily: "ui-monospace, monospace", color: "#fb923c", textShadow: "-2px -2px 0 #141a11, 2px 2px 0 #000, 0 0 24px rgba(249,115,22,0.8)" },
  "prince-of-persia": { fontFamily: "Georgia, serif", color: "#fcd34d", textShadow: "0 0 25px rgba(245,158,11,0.9), 0 0 40px rgba(45,212,191,0.5)" },
  mario: { fontFamily: "system-ui, sans-serif", color: "#ffffff", textShadow: "-2px -2px 0 #1e3a8a, 2px -2px 0 #1e3a8a, -2px 2px 0 #1e3a8a, 2px 2px 0 #1e3a8a, 0 4px 0 #000" },
  "mortal-kombat": { fontFamily: "Georgia, serif", color: "#f59e0b", textShadow: "-2px -2px 0 #7f1d1d, 2px 2px 0 #000, 0 0 28px #dc2626" },
  pacman: { fontFamily: "ui-monospace, monospace", color: "#facc15", textShadow: "-2px -2px 0 #1d4ed8, 2px 2px 0 #1d4ed8, 0 0 22px rgba(250,204,21,0.8)" },
  fixies: { fontFamily: "system-ui, sans-serif", color: "#ea580c", textShadow: "-2px -2px 0 #fff, 2px 2px 0 #431407" },
  military: { fontFamily: "ui-monospace, monospace", color: "#a3e635", textShadow: "2px 2px 0 #000, 0 0 20px rgba(101,163,13,0.7)" },
  kolobok: { fontFamily: "Georgia, serif", color: "#fef08a", textShadow: "-2px -2px 0 #92400e, 2px 2px 0 #451a03" },
  avatar: { fontFamily: "system-ui, sans-serif", color: "#67e8f9", textShadow: "0 0 24px rgba(6,182,212,0.9), 0 4px 8px #000" },
});

Object.assign(THEME_EMOJI, {
  minecraft: { STRIKE: ["⛏️", "💎", "🧱", "🟩"], TURKEY: ["⛏️", "💎", "🔥"], PERFECT: ["💎", "👑", "⛏️", "🏆"], FOUL: ["💀", "🧱"], _any: ["🧱", "💎"] },
  russia: { STRIKE: ["🪆", "❄️", "⭐", "🇷🇺"], PERFECT: ["🪆", "❄️", "👑", "🏆"], FOUL: ["❄️", "🥶"], _any: ["❄️", "🪆"] },
  labubu: { STRIKE: ["🧸", "💖", "🌸", "✨"], TURKEY: ["🧸", "💖", "🌸", "⭐"], PERFECT: ["🧸", "👑", "💖", "🏆"], _any: ["💖", "🌸"] },
  "matrix-green": { STRIKE: ["💊", "🔋", "✅", "🟢"], PERFECT: ["💊", "👑", "✅", "🏆"], _any: ["🟢", "💊"] },
  popit: { STRIKE: ["🫧", "🎈", "🌈", "✨"], PERFECT: ["🫧", "🌈", "👑", "🏆"], _any: ["🫧", "🌈"] },
  "kids-cartoon": { STRIKE: ["⭐", "🦄", "🌟", "🎈"], PERFECT: ["🦄", "👑", "⭐", "🏆"], _any: ["⭐", "🎈"] },
  "new-year": { STRIKE: ["🎄", "❄️", "🎁", "⭐"], PERFECT: ["🎄", "🎁", "👑", "🏆"], _any: ["❄️", "🎁"] },
  "royal-gold": { STRIKE: ["👑", "💎", "✨", "⭐"], PERFECT: ["👑", "💎", "🏆", "⭐"], _any: ["👑", "✨"] },
  ocean: { STRIKE: ["🌊", "🐠", "🐚", "⭐"], _any: ["🌊", "🐠"] },
  cosmic: { STRIKE: ["🌌", "⭐", "🚀", "✨"], PERFECT: ["🌌", "🚀", "👑", "🏆"], _any: ["🌌", "⭐"] },
  "cyber-neon": { STRIKE: ["⚡", "🔥", "💫", "🌟"], PERFECT: ["⚡", "👑", "💫", "🏆"], _any: ["⚡", "💫"] },
  football: { STRIKE: ["⚽", "🥅", "🏆"], TURKEY: ["⚽", "⚽", "⚽", "🔥", "🏆"], FOUL: ["🟨", "🟥", "⚠️"], _any: ["⚽", "🥅", "🏆"] },
  kuban: { STRIKE: ["🌾", "🏆", "💛", "💚"], TURKEY: ["🌾", "🌾", "🌾", "🔥", "🏆"], _any: ["🌾", "🏆", "💛"] },
  gta6: { STRIKE: ["🌴", "🦩", "🏎️", "💵"], PERFECT: ["👑", "🌴", "🏎️", "💎"], _any: ["🌴", "✨"] },
  "kill-bill": { STRIKE: ["⚔️", "🩸", "🐉", "⚡"], PERFECT: ["⚔️", "👑", "🐉", "🏆"], _any: ["⚔️", "💛"] },
  jdm: { STRIKE: ["🏎️", "💨", "🔥", "🇯🇵"], PERFECT: ["🏎️", "👑", "🔥", "🏆"], _any: ["🏎️", "💨"] },
  japan: { STRIKE: ["🌸", "⛩️", "🎴", "✨"], PERFECT: ["🌸", "👑", "⛩️", "🏆"], _any: ["🌸", "✨"] },
  wot: { STRIKE: ["🪖", "💥", "🎯", "🔥"], PERFECT: ["🪖", "👑", "💥", "🏆"], _any: ["🪖", "💥"] },
  "prince-of-persia": { STRIKE: ["⏳", "🗡️", "🏜️", "✨"], PERFECT: ["⏳", "👑", "🗡️", "🏆"], _any: ["⏳", "✨"] },
  mario: { STRIKE: ["🍄", "⭐", "🪙", "🔥"], PERFECT: ["⭐", "👑", "🍄", "🏆"], _any: ["🪙", "🍄"] },
  "mortal-kombat": { STRIKE: ["🐉", "🔥", "⚡", "💀"], PERFECT: ["🐉", "👑", "🔥", "🏆"], _any: ["🐉", "🔥"] },
  pacman: { STRIKE: ["🟡", "🍒", "👻", "⭐"], PERFECT: ["🟡", "👑", "🍒", "🏆"], _any: ["🟡", "👻"] },
  fixies: { STRIKE: ["🔧", "⚙️", "🔩", "💡"], _any: ["⚙️", "🔩"] },
  military: { STRIKE: ["🔫", "💥", "🎖️", "🪖"], _any: ["🪖", "💥"] },
  kolobok: { STRIKE: ["🥯", "🦊", "🐻", "🌟"], _any: ["🥯", "🌟"] },
  avatar: { STRIKE: ["🌿", "🐉", "💙", "✨"], _any: ["🌿", "💙"] },
});

Object.assign(ADULT_THEME_FLAVOR, {
  "modern-dark": {
    good: ["ЧИСТЫЙ РАЗЪЁБ В ТЕМНОТЕ ОТ {NAME}, БЛЯДЬ!", "КЛАССИЧЕСКИЙ ПИЗДЕЦ ДЛЯ ВСЕХ КЕГЛЕЙ ОТ {NAME}!"],
    bad:  ["{NAME} ОБОСРАЛСЯ В ПОЛНОЙ ТЕМНОТЕ, ЕБЛАН!", "ДАЖЕ В ТЕМНОТЕ ВИДНО, ЧТО У {NAME} РУКИ ИЗ ЖОПЫ!"],
  },
  "classic-wood": {
    good: ["ПОЛИРНУЛ ДОРОЖКУ КАК БАТЯ, {NAME}, БЛЯДЬ!", "ОЛДСКУЛЬНЫЙ РАЗЪЁБ ОТ {NAME}, МУЖИК!"],
    bad:  ["{NAME} ВЪЕБАЛСЯ КАК БУХОЙ В БАРЕ, ЕБАНАТ!", "СТАРЫЙ ПАРКЕТ ПЛАЧЕТ ОТ КРИВОРУКОСТИ {NAME}!"],
  },
  "neon-night": {
    good: ["НОЧНОЙ НЕОНОВЫЙ РАЗЪЁБ ОТ {NAME}, БЛЯДЬ!", "{NAME} ЗАЖЁГ ТАНЦПОЛ И ПОРВАЛ КЕГЛИ!"],
    bad:  ["{NAME} ПОГАСИЛ ВЕСЬ НЕОН СВОИМ ПОЗОРОМ, ЕБЛАН!", "НОЧНОЙ КЛУБ РЖЁТ НАД БРОСКОМ {NAME}!"],
  },
  "matrix-green": {
    good: ["{NAME} ВЫБРАЛ КРАСНУЮ ТАБЛЕТКУ И РАЗЪЕБАЛ ВСЁ!", "НЕО НЕРВНО КУРИТ, СМОТРЯ НА {NAME}, БЛЯДЬ!"],
    bad:  ["СБОЙ В МАТРИЦЕ МОЗГА У {NAME}, ЕБАНАТ!", "АГЕНТ СМИТ ОБОССАЛ БРОСОК {NAME}!"],
  },
  "retro-8bit": {
    good: ["8-БИТНЫЙ ПИЗДЕЦ ДЛЯ КЕГЛЕЙ ОТ {NAME}, БЛЯДЬ!", "НОВЫЙ ХАЙСКОР НА ДЕНДИ ОТ {NAME}!"],
    bad:  ["{NAME} ПРОЕБАЛ ПОСЛЕДНЮЮ ЖИЗНЬ НА ПЕРВОМ УРОВНЕ!", "ПИКСЕЛЬНЫЙ ПОЗОР {NAME} НА ВЕСЬ ЭКРАН!"],
  },
  "lego-classic": {
    good: ["{NAME} РАЗНЁС КЕГЛИ КАК КОНСТРУКТОР ЛЕГО, БЛЯДЬ!", "ДЕТАЛЬКИ ПОЛЕТЕЛИ ВО ВСЕ СТОРОНЫ ОТ {NAME}!"],
    bad:  ["ЧТОБ {NAME} НАСТУПИЛ БОСОЙ НОГОЙ НА КУБИК ЛЕГО!", "У {NAME} РУКИ ИЗ ДЕТАЛЕК НЕ ТЕМ КОНЦОМ ВСТАВЛЕНЫ!"],
  },
  "new-year": {
    good: ["НОВОГОДНИЙ РАЗЪЁБ ПОД ЁЛОЧКОЙ ОТ {NAME}, БЛЯДЬ!", "ДЕД МОРОЗ ОХУЕЛ ОТ ПОДАРКА {NAME}!"],
    bad:  ["{NAME} КИНУЛ КАК ПОСЛЕ ВЕДРА ОЛИВЬЕ, ЕБАНАТ!", "ОЛЕНИ САНТЫ РЖУТ НАД БРОСКОМ {NAME}!"],
  },
  "pro-league": {
    good: ["ЧЕМПИОНСКИЙ РАЗЪЁБ В ЛИГЕ ОТ {NAME}, БЛЯДЬ!", "ПРОФЕССИОНАЛЬНЫЙ УНИЧТОЖИТЕЛЬ КЕГЛЕЙ — {NAME}!"],
    bad:  ["ДИСКВАЛИФИКАЦИЯ {NAME} ЗА ТАКОЙ ПОЗОР, ЕБЛАН!", "ТРИБУНЫ СВИСТЯТ И ОРУТ: {NAME} — ДНО!"],
  },
  "handoff": {
    good: ["ТАЧДАУН И РАЗЪЁБ ОТ {NAME}, БЛЯДЬ!", "{NAME} ПРОЛОМИЛ ЗАЩИТУ КЕГЛЕЙ ВСУХУЮ!"],
    bad:  ["{NAME} ПОТЕРЯЛ МЯЧ И ОБОСРАЛСЯ НА ПОЛЕ, ЕБЛАН!", "ШТРАФНОЙ УДАР ПО РЕПУТАЦИИ {NAME}!"],
  },
  "labubu": {
    good: ["МИЛЫЙ ПЛЮШЕВЫЙ ПИЗДЕЦ ОТ {NAME}, БЛЯДЬ!", "ЛАБУБУ В АХУЕ ОТ МОЩИ {NAME}!"],
    bad:  ["ДАЖЕ ПЛЮШЕВЫЙ МОНСТР КИДАЕТ ЛУЧШЕ, ЧЕМ {NAME}!", "ЛАБУБУ ЗАКРЫЛ ГЛАЗА ОТ ПОЗОРА {NAME}!"],
  },
  "popit": {
    good: ["{NAME} ЛОПНУЛ ВСЕ 10 ПУПЫРОК К ХУЯМ, БЛЯДЬ!", "ЧПОК-РАЗЪЁБ НА ВСЮ ДОРОЖКУ ОТ {NAME}!"],
    bad:  ["{NAME} НЕ СМОГ ЛОПНУТЬ ДАЖЕ ОДНУ ПУПЫРКУ, ЕБЛАН!", "АНТИСТРЕСС НЕ ПОМОГ КРИВЫМ РУКАМ {NAME}!"],
  },
  "leather": {
    good: ["ДЖЕНТЛЬМЕНСКИЙ РАЗЪЁБ ПОД ВИСКИ ОТ {NAME}, БЛЯДЬ!", "БЛАГОРОДНЫЙ УДАР {NAME} В САМОЕ ЯБЛОЧКО!"],
    bad:  ["СЭР {NAME}, ВЫ ОБОСРАЛИСЬ НА КОВЁР, ЕБАНАТ!", "ДАЖЕ ПОСЛЕ ДВУХ БОКАЛОВ КИДАЮТ РОВНЕЕ {NAME}!"],
  },
  "paper": {
    good: ["{NAME} ВПИСАЛ ЖИРНЫЙ РАЗЪЁБ В ИСТОРИЮ, БЛЯДЬ!", "ШЕДЕВР НА БУМАГЕ И НА ДОРОЖКЕ ОТ {NAME}!"],
    bad:  ["{NAME} ПОДТЁРСЯ СВОИМ ПРОТОКОЛОМ, ЕБАНАТ!", "КЛЯКСА ПОЗОРА В ТЕТРАДКЕ У {NAME}!"],
  },
  "circuit": {
    good: ["КОРОТКОЕ ЗАМЫКАНИЕ И РАЗЪЁБ ОТ {NAME}, БЛЯДЬ!", "1000 ВОЛЬТ ТОЧНОСТИ ОТ {NAME}!"],
    bad:  ["У {NAME} ПЕРЕГОРЕЛИ ВСЕ КОНТАКТЫ В БАШКЕ, ЕБЛАН!", "НЕТ СИГНАЛА МЕЖДУ МОЗГОМ И РУКАМИ {NAME}!"],
  },
  "mechanism": {
    good: ["ШЕСТЕРЁНКИ РАЗМОЛОЛИ КЕГЛИ ОТ УДАРА {NAME}, БЛЯДЬ!", "МАШИНА РАЗЪЁБА {NAME} РАБОТАЕТ БЕЗ СБОЕВ!"],
    bad:  ["У {NAME} ЗАКЛИНИЛО ВСЕ ШЕСТЕРЁНКИ В ЖОПЕ, ЕБЛАН!", "БОЛТ ВМЕСТО СТРАЙКА ПОЛУЧИЛ {NAME}!"],
  },
  "fixies": {
    good: ["ТЫДЫЩ, БЛЯДЬ! {NAME} ПОЧИНИЛ СЧЁТ РАЗЪЁБОМ!", "ФИКСИКИ В АХУЕ ОТ УДАРА {NAME}!"],
    bad:  ["ТУТ ДАЖЕ ФИКСИКИ НЕ ПОЧИНЯТ РУКИ {NAME}, ЕБЛАН!", "ПОМОГАТОР СЛОМАЛСЯ ОТ ПОЗОРА {NAME}!"],
  },
  "military": {
    good: ["ПРЯМОЕ ПОПАДАНИЕ И РАЗЪЁБ ОТ БОЙЦА {NAME}, БЛЯДЬ!", "ОРДЕН ЗА УНИЧТОЖЕНИЕ КЕГЛЕЙ ДЛЯ {NAME}!"],
    bad:  ["ТРИ НАРЯДА ВНЕ ОЧЕРЕДИ {NAME} ЗА ТАКУЮ СТРЕЛЬБУ!", "МИМО ЦЕЛИ В МОЛОКО, САЛАГА {NAME}!"],
  },
  "kolobok": {
    good: ["{NAME} ПОКАТИЛ КАК КОЛОБОК И РАЗЪЕБАЛ ВСЕХ, БЛЯДЬ!", "ДАЖЕ ЛИСА ОХУЕЛА ОТ СКОРОСТИ {NAME}!"],
    bad:  ["ЛИСА СОЖРАЛА ШАР {NAME} В ЖЁЛОБЕ, ЕБАНАТ!", "УКАТИЛСЯ В КАНАВУ ОТ БАБУШКИ И ОТ ДЕДУШКИ, {NAME}!"],
  },
  "avatar": {
    good: ["ЭЙВА В АХУЕ ОТ МОЩИ {NAME}, БЛЯДЬ!", "НА'ВИ АПЛОДИРУЮТ РАЗЪЁБУ {NAME} НА ПАНДОРЕ!"],
    bad:  ["ЭЙВА ОТВЕРНУЛАСЬ ОТ КРИВОРУКОГО {NAME}, ЕБЛАН!", "ДАЖЕ ДРАКОН НЕ СПАСЁТ БРОСОК {NAME}!"],
  },
  "minimal-light": {
    good: ["МИНИМАЛИСТИЧНЫЙ ПИЗДЕЦ ОТ {NAME}, БЛЯДЬ!", "НИЧЕГО ЛИШНЕГО — ТОЛЬКО РАЗЪЁБ ОТ {NAME}!"],
    bad:  ["МИНИМУМ МОЗГОВ И НОЛЬ ОЧКОВ У {NAME}, ЕБЛАН!", "БЕЛЫЙ ШУМ ВМЕСТО БРОСКА У {NAME}!"],
  },
  "kids-pop": {
    good: ["РАДУЖНЫЙ РАЗЪЁБ ПО-ВЗРОСЛОМУ ОТ {NAME}, БЛЯДЬ!", "ЕДИНОРОГ В АХУЕ ОТ УДАРА {NAME}!"],
    bad:  ["РАДУГА ПОТУХЛА ОТ ПОЗОРА {NAME}, ЕБЛАН!", "ДАЖЕ В ДЕТСКОЙ ТЕМЕ {NAME} УМУДРИЛСЯ ОБОСРАТЬСЯ!"],
  },
  "kids-cartoon": {
    good: ["МУЛЬТЯШНЫЙ РАЗЪЁБ ОТ {NAME}, БЛЯДЬ!", "ВСЕ ЗВЕРЮШКИ В АХУЕ ОТ БРОСКА {NAME}!"],
    bad:  ["МИШКА ЗАКРЫЛ ЛАПАМИ ГЛАЗА ОТ ПОЗОРА {NAME}!", "МУЛЬТИК ЗАКОНЧИЛСЯ В ЖЁЛОБЕ ДЛЯ {NAME}, ЕБЛАН!"],
  },
  "cartoon-modern": {
    good: ["ЯРКИЙ РАЗЪЁБ НА ВЕСЬ ЭКРАН ОТ {NAME}, БЛЯДЬ!", "{NAME} НАРИСОВАЛ ИДЕАЛЬНЫЙ УДАР!"],
    bad:  ["КРИВОЙ ЭСКИЗ В КАНАВУ ОТ {NAME}, ЕБЛАН!", "ХУДОЖНИК ИЗ {NAME} ОТ СЛОВА ХУДО!"],
  },
});


export function EventBanner({
  type,
  laneKey,
  tone = "standard",
  quality = 3,
  themeId,
  playerName,
}: {
  type: string;
  laneKey: string;
  tone?: string;
  quality?: number;
  themeId?: string;
  playerName?: string;
}) {
  const cfg = BANNER_CONFIG[type];
  if (!cfg) return null;

  const safeTone = tone === "adult" ? "adult" : tone === "kids" ? "kids" : "standard";
  const tonePool = TONE_BANNER[safeTone]?.[type];

  const toneText = React.useMemo(
    () => (tonePool && tonePool.length ? formatPlayerInsult(pickRandomLocal(tonePool), playerName) : ""),
    [laneKey, type, safeTone, playerName]
  );

  const title = (safeTone === "adult" || safeTone === "standard") ? (toneText || cfg.text) : cfg.text;

  const adultFlavor = React.useMemo(() => {
    if (safeTone !== "adult" || !themeId) return "";
    const fl = ADULT_THEME_FLAVOR[themeId];
    if (!fl) return "";
    const isBad = ["FOUL", "GUTTER", "MISS", "SPLIT"].includes(type);
    const pool = isBad ? fl.bad : fl.good;
    return pool && pool.length ? formatPlayerInsult(pickRandomLocal(pool), playerName) : "";
  }, [laneKey, type, safeTone, themeId, playerName]);

  const entry = React.useMemo(() => pickRandomLocal(ENTRY_LIST), [laneKey, type]);
  const themeBanner = (themeId && THEME_BANNER_STYLE[themeId]) || {};
  const themeEmojiMap = (themeId && THEME_EMOJI[themeId]) || THEME_EMOJI._default || {};
  const emojiSet: string[] = themeEmojiMap[type] || themeEmojiMap._any || ["✨"];
  const themeAccent = (themeId && THEME_ACCENT_META[themeId]) || {
    border: "rgba(255,255,255,0.22)",
    glow: "rgba(56,189,248,0.35)",
    anim: "float" as const,
    badge: "",
  };
  const leftThemeEmoji = emojiSet.at(0) || "✨";
  const rightThemeEmoji = emojiSet.at(-1) || emojiSet.at(1) || "⭐";

  React.useEffect(() => {
    try {
      const ctx = (tvSounds as any)?.ctx;
      if (ctx && ctx.state === "running") tvSounds.event(type, 0);
    } catch {}
  }, [laneKey, type]);

  if (safeTone === "kids") {
    const k = KIDS_ICONS[type] || {
      icons: ["🦄", "🚀", "🦖", "🦸‍♂️"],
      satellites: ["⭐", "✨", "🎈", "🌟", "💫", "🎉"],
      color: "#fbbf24",
      ring: "rgba(251,191,36,0.65)",
      labels: ["СУПЕР!"],
    };
    const mascotPool = (themeId && KIDS_THEME_MASCOTS[themeId]) || k.icons;
    const heroEmoji = pickRandomLocal(mascotPool);
    const otherIcons = k.icons.filter((ic) => ic !== heroEmoji);
    const sideLeft = otherIcons.at(0) || k.icons.at(0) || "🎳";
    const sideRight = otherIcons.at(-1) || k.icons.at(1) || "🌟";
    const sat1 = k.satellites.at(0) || "⭐";
    const sat2 = k.satellites.at(1) || "✨";
    const sat3 = k.satellites.at(2) || "🎈";
    const sat4 = k.satellites.at(3) || "🌟";
    const kidsLabel = pickRandomLocal(k.labels);

    return (
      <div className="fixed inset-x-0 bottom-[104px] z-50 pointer-events-none flex justify-center px-6 select-none">
        <div
          className="tv-kids-stage relative flex items-center gap-6 px-10 py-3.5 rounded-full bg-slate-950/80 backdrop-blur-md border-2"
          style={{
            borderColor: k.color,
            boxShadow: `0 0 38px ${k.ring}, 0 12px 36px rgba(0,0,0,0.80)`,
          }}
        >
          <span className="tv-kids-orbit tv-kids-orbit-1 text-2xl">{sat1}</span>
          <span className="tv-kids-orbit tv-kids-orbit-2 text-2xl">{sat2}</span>
          <span className="tv-kids-orbit tv-kids-orbit-3 text-xl">{sat3}</span>
          <span className="tv-kids-orbit tv-kids-orbit-4 text-2xl">{sat4}</span>

          <span className="tv-kids-side-left text-4xl md:text-5xl leading-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)]">
            {sideLeft}
          </span>

          <div className="flex flex-col items-center">
            <span
              className="tv-kids-hero text-6xl md:text-7xl leading-none"
              style={{ filter: `drop-shadow(0 0 18px ${k.ring})` }}
            >
              {heroEmoji}
            </span>
            <span
              className="mt-1.5 text-lg md:text-xl font-black uppercase tracking-wider leading-none"
              style={{ color: k.color, textShadow: "0 2px 6px rgba(0,0,0,0.95)" }}
            >
              {kidsLabel}
            </span>
          </div>

          <span className="tv-kids-side-right text-4xl md:text-5xl leading-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)]">
            {sideRight}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-x-0 bottom-[104px] z-[95] pointer-events-none flex flex-col items-center justify-end px-6">
      <div className={`relative tv-fx-enter-${entry} text-center max-w-[92vw] px-8 py-4 rounded-3xl bg-slate-950/80 backdrop-blur-md border border-white/15 shadow-[0_12px_48px_rgba(0,0,0,0.85)]`}>
        {safeTone === "adult" && quality >= 2 && emojiSet.length > 0 && (
          <div className="flex justify-center gap-3 mb-1 text-2xl md:text-3xl leading-none select-none">
            {emojiSet.slice(0, 5).map((em, idx) => (
              <span key={idx} className="animate-bounce" style={{ animationDelay: `${idx * 0.08}s` }}>{em}</span>
            ))}
          </div>
        )}
        <h1
          className={cn("font-black not-italic uppercase tracking-normal leading-tight text-center", cfg.color, cfg.glow)}
          style={{
            fontSize: title.length > 32
              ? "clamp(1.2rem, 2.5vw, 2.6rem)"
              : title.length > 20
                ? "clamp(1.45rem, 3.1vw, 3.2rem)"
                : "clamp(1.8rem, 4.0vw, 4.2rem)",
            overflowWrap: "anywhere",
            wordBreak: "break-word",
            textShadow: themeBanner.textShadow || "0 4px 20px rgba(0,0,0,.85)",
            fontFamily: themeBanner.fontFamily,
            letterSpacing: themeBanner.letterSpacing,
            color: themeBanner.color,
            WebkitTextStroke: "0px transparent",
            paintOrder: "stroke fill",
            wordSpacing: "0.14em",
          }}
        >
          {title}
        </h1>
        {safeTone === "adult" && adultFlavor && (
          <div
            className="mt-2 inline-block px-5 py-1.5 rounded-xl bg-rose-950/90 border border-rose-500/80 text-rose-200 font-black uppercase tracking-wider shadow-[0_0_24px_rgba(244,63,94,0.55)]"
            style={{ fontSize: "clamp(0.85rem, 1.55vw, 1.45rem)" }}
          >
            🔞 {adultFlavor}
          </div>
        )}
      </div>
    </div>
  );
}
