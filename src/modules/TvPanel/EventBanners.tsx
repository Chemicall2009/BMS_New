import { PLUGIN_THEMES } from "../../themes";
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
  PLAYER_JOINED: {
    icons: ["🎉","🦄","🚀","🎈","🌟","🤖","🦁","🎊"],
    satellites: ["✨","⭐","🎈","🌟","💫","🎉","🌈","🍀"],
    color: "#34d399", ring: "rgba(52,211,153,0.72)",
    labels: ["ПРИВЕТ В ИГРЕ!","УРА, НОВЫЙ ИГРОК!","ДОБРО ПОЖАЛОВАТЬ!","ПОГНАЛИ ВМЕСТЕ!"],
  },
  PLAYER_LEFT: {
    icons: ["👋","🐼","🦊","🐧","🌟","🎈","✨","🌈"],
    satellites: ["✨","💫","🌟","🎈","🍀","⭐","🌸","🎵"],
    color: "#38bdf8", ring: "rgba(56,189,248,0.68)",
    labels: ["ДО НОВЫХ ВСТРЕЧ!","СПАСИБО ЗА ИГРУ!","ПРИХОДИ ЕЩЁ!","ПОКА-ПОКА!"],
  },
  PLAYER_ELIMINATED: {
    icons: ["💀","👋","🐧","🦊","🌟","🎈"], satellites: ["✨","💫","🌟","🎈","🍀","⭐"],
    color: "#fb7185", ring: "rgba(251,113,133,0.72)",
    labels: ["ИГРА ОКОНЧЕНА!","СПАСИБО ЗА БОРЬБУ!","ВЫБЫВАЕТ ИЗ ТУРНИРА!"],
  },
  PLAYER_LIFE_LOST: {
    icons: ["💔","⚠️","🙈","🐻","💫","⚡"], satellites: ["❤️","✨","💫","🌟","🎈","🍀"],
    color: "#fbbf24", ring: "rgba(251,191,36,0.72)",
    labels: ["МИНУС ОДНА ЖИЗНЬ!","ОСТОРОЖНО, ЗОНА ВЫЛЕТА!","ДЕРЖИСЬ В ИГРЕ!"],
  },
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

Object.assign(THEME_ACCENT_META, {
  "modern-dark":    { border: "#3b82f6", glow: "rgba(59,130,246,0.55)",  anim: "float", badge: "🎳 MODERN DARK" },
  "classic-wood":   { border: "#f59e0b", glow: "rgba(217,119,6,0.55)",   anim: "float", badge: "🪵 CLASSIC WOOD" },
  "minimal-light":  { border: "#0f172a", glow: "rgba(15,23,42,0.35)",    anim: "float", badge: "⚪ MINIMAL" },
  "leather":        { border: "#c8944a", glow: "rgba(200,148,74,0.55)",  anim: "float", badge: "🥃 CLUB LEATHER" },
  "paper":          { border: "#a16207", glow: "rgba(161,98,7,0.45)",    anim: "float", badge: "📜 VINTAGE PAPER" },
  "circuit":        { border: "#10b981", glow: "rgba(16,185,129,0.65)",  anim: "spark", badge: "🔌 CIRCUIT" },
  "mechanism":      { border: "#38bdf8", glow: "rgba(56,189,248,0.60)",  anim: "spark", badge: "⚙️ MECHANISM" },
  "kids-pop":       { border: "#ec4899", glow: "rgba(236,72,153,0.65)",  anim: "pulse", badge: "🌈 KIDS POP" },
  "kids-cartoon":   { border: "#f59e0b", glow: "rgba(245,158,11,0.65)",  anim: "pulse", badge: "🦄 МУЛЬТЯШКИ" },
  "cartoon-modern": { border: "#ff3d7f", glow: "rgba(255,61,127,0.60)",  anim: "pulse", badge: "🎨 COMIC POP" },
});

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
    PLAYER_JOINED: [
      "ДОБРО ПОЖАЛОВАТЬ В ИГРУ, {NAME}!",
      "В КОМАНДЕ ПОПОЛНЕНИЕ — ВСТРЕЧАЕМ {NAME}!",
      "{NAME} ПРИСОЕДИНЯЕТСЯ К ПАРТИИ!",
      "УДАЧНЫХ БРОСКОВ, {NAME}!",
    ],
    PLAYER_LEFT: [
      "ДО НОВЫХ ВСТРЕЧ НА ДОРОЖКЕ, {NAME}!",
      "СПАСИБО ЗА ОТЛИЧНУЮ ИГРУ, {NAME}!",
      "{NAME} ЗАВЕРШАЕТ СВОЮ СЕРИЮ — БРАВО!",
      "ЖДЁМ СНОВА В КЛУБЕ, {NAME}!",
    ],
    PLAYER_ELIMINATED: [
      "💀 {NAME} ВЫБЫВАЕТ ИЗ БОРЬБЫ!",
      "РАУНД ЗАВЕРШЁН ДЛЯ {NAME} — СПАСИБО ЗА ИГРУ!",
      "{NAME} ПОКИДАЕТ АРЕНУ!",
    ],
    PLAYER_LIFE_LOST: [
      "💔 {NAME} ТЕРЯЕТ ОДНУ ЖИЗНЬ!",
      "ОПАСНАЯ ЗОНА ДЛЯ {NAME} — МИНУС ЖИЗНЬ!",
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
      "ВОТ ЭТО ПУШКА, {NAME}! РАЗЪЕБАЛ ПИРАМИДУ В ЩЕПКИ!",
      "ЕБАТЬ КОПАТЬ, {NAME}, ТЫ ЧТО ТВОРИШЬ НА ДОРОЖКЕ?!",
      "{NAME} ВЫЕБАЛ ВСЕ ДЕСЯТЬ КЕГЛЕЙ ЗА ОДИН ПОДХОД!",
      "ЧИСТЫЙ РАЗЪЁБ ОТ {NAME} — КЕГЛИ УЛЕТЕЛИ В КОСМОС, БЛЯДЬ!",
      "ХУЯК — И ПУСТО! {NAME}, ДА ТЫ ПРОСТО ЗВЕРЬ!",
      "ПИЗДЕЦ КЕГЛЯМ! {NAME} ПОКАЗАЛ, КТО ТУТ БАТЯ!",
      "ВОТ КАК НАДО ЕБАШИТЬ, {NAME}! СОЧНЕЙШИЙ СТРАЙК!",
      "{NAME}, СУКА, КАК ТЫ ЭТО СДЕЛАЛ?! ОХУЕННЫЙ УДАР!",
      "ВСЕ ДЕСЯТЬ В ХЛАМ! {NAME} РАСКАТАЛ ДОРОЖКУ В НОЛЬ!",
    ],
    DOUBLE: [
      "ДВА СТРАЙКА ПОДРЯД! {NAME}, ТЫ ЧТО, ОХУЕЛ ТАК ЕБАШИТЬ?!",
      "ДАБЛ, БЛЯДЬ! {NAME} РАЗБУШЕВАЛСЯ НЕ НА ШУТКУ!",
      "ВТОРОЙ РАЗЪЁБ ПОДРЯД ОТ {NAME} — ОСТАНОВИТЕ ЭТОГО МОНСТРА!",
      "{NAME} НЕ УСПОКАИВАЕТСЯ — ЕЩЁ ДЕСЯТЬ К ХУЯМ!",
      "ПИЗДАТЫЙ ДУБЛЬ ОТ {NAME}! СОПЕРНИКИ УЖЕ В АХУЕ!",
      "ДВА РАЗА ПОДРЯД В ДРЕБЕЗГИ — {NAME} НА КУРАЖЕ, БЛЯДЬ!",
      "КОМБО-РАЗЪЁБ! {NAME} ВЫБИВАЕТ ВТОРОЙ СТРАЙК ПОДРЯД!",
      "{NAME}, ДА ТЫ МАШИНА! ДВА ИДЕАЛЬНЫХ ВЫСТРЕЛА КРЯДУ!",
    ],
    TRIPLE: [
      "ТРИ СТРАЙКА ПОДРЯД! {NAME}, ТЫ ПРОСТО ПСИХ, БЛЯДЬ!",
      "ХЕТ-ТРИК РАЗЪЁБА! {NAME} УНИЧТОЖАЕТ ВСЁ ЖИВОЕ НА ДОРОЖКЕ!",
      "ОХУЕТЬ, ТРЁШКА ОТ {NAME}! НЕСИТЕ ЕМУ КОРОНУ И ВЫПИВКУ!",
      "{NAME} ЕБАШИТ КАК БОГ — ТРИ СТРАЙКА БЕЗ ОСТАНОВКИ!",
      "ПИЗДЕЦ СОПЕРНИКАМ! {NAME} ОФОРМИЛ ТРОЙНОЙ РАЗГРОМ!",
      "ТРИ В ЯБЛОЧКО, {NAME}! ДА ТЫ ЧИТЕР, БЛЯДЬ!",
      "СУКА, КРАСАВА! {NAME} ВЫБИЛ ТРЕТИЙ СТРАЙК ПОДРЯД!",
    ],
    TURKEY: [
      "ИНДЕЙКА, БЛЯДЬ! {NAME} НАКРЫЛ ПОЛЯНУ СТРАЙКОВ!",
      "ТРОЙНОЙ ПИЗДЕЦ ДЛЯ КЕГЛЕЙ ОТ {NAME} — КРАСАВЧИК!",
      "{NAME} УСТРОИЛ ПОЛНЫЙ БЕСПРЕДЕЛ — ТРЁШКА В КАРМАНЕ!",
      "ОХУЕННАЯ СЕРИЯ ОТ {NAME}! ВЕСЬ ЗАЛ В АХУЕ!",
      "ТРИ ПОДРЯД К ХУЯМ — {NAME} НЕ ОСТАВЛЯЕТ ШАНСОВ!",
      "ВОТ ЭТО БАТЯ! {NAME} РАЗМАЗАЛ КЕГЛИ В ТРЁХ ФРЕЙМАХ КРЯДУ!",
    ],
    SPARE: [
      "ДОБИЛ, БЛЯДЬ! {NAME} ВЫТАЩИЛ ЭТОТ ФРЕЙМ ЗА УШИ!",
      "КРАСАВА, {NAME}, ЗАКРЫЛ ОСТАТКИ — НЕ ВСЁ ПОТЕРЯНО!",
      "ВЫКРУТИЛСЯ, ХИТРЫЙ ЖУК! {NAME} ДОЖАЛ СПЭР!",
      "ЕЛЕ-ЕЛЕ, НО ЗАКРЫЛ, {NAME}! УВАЖУХА, БЛЯДЬ!",
      "ДОБИВАНИЕ ЗАСЧИТАНО! {NAME} НЕ ОБОСРАЛСЯ НА ВТОРОМ ШАРЕ!",
      "ПИЗДАТО ПОДЧИСТИЛ ДОРОЖКУ, {NAME} — НИ ОДНОЙ НЕ ОСТАВИЛ!",
      "ВЫТАЩИЛ НА ХАРАКТЕРЕ, {NAME}! СПЭР В КОПИЛКЕ!",
      "ХОРОШ, {NAME}! ЗАБРАЛ СВОЁ СО ВТОРОЙ ПОПЫТКИ, БЛЯДЬ!",
    ],
    SPLIT: [
      "ПИЗДЕЦ РАССТАНОВКА! {NAME}, КАК ТЫ ЭТО СДЕЛАЛ, РУКОЖОП?!",
      "РАЗЪЕБАЛ ПО КРАЯМ, А ЦЕНТР ПУСТОЙ — {NAME}, НУ ТЫ ЮВЕЛИР, БЛЯДЬ!",
      "ЖОПА-СПЛИТ ДЛЯ {NAME}! ПОПРОБУЙ ТЕПЕРЬ ЭТО ДОБИТЬ, ЕБЛАН!",
      "КЕГЛИ РАЗБЕЖАЛИСЬ В РАЗНЫЕ СТОРОНЫ ОТ ТАКОГО ПОЗОРА, {NAME}!",
      "ВОТ ЭТО ПОДСТАВА! {NAME} ОСТАВИЛ СЕБЕ САМЫЙ КОНЧЕНЫЙ СПЛИТ!",
      "ДЫРКА ПОСЕРЕДИНЕ — КАК В БЮДЖЕТЕ У {NAME}! ДОБИВАЙ, БЛЯДЬ!",
      "РАЗНЕСЛО В РАЗНЫЕ УГЛЫ! {NAME}, УДАЧИ С ЭТИМ ГЕМОРРОЕМ!",
    ],
    FOUL: [
      "ЗАСТУП, БЛЯДЬ! {NAME}, КУДА ТЫ ПРЁШЬСЯ ЗА ЛИНИЮ, ЕБЛАН?!",
      "ФОЛ! {NAME}, ТЫ ЕЩЁ ВМЕСТЕ С ШАРОМ В КЕГЛИ ПРЫГНИ, КЛОУН!",
      "НОГИ ЗА ЛИНИЕЙ, {NAME}! ОЧКИ СГОРЕЛИ К ХУЯМ!",
      "ДИСКВАЛИФИКАЦИЯ БРОСКА, {NAME}! СМОТРИ ПОД НОГИ, РУКОЖОП!",
      "ПИЗДЕЦ, {NAME} ПЕРЕСТУПИЛ ЛИНИЮ КАК СЛЕПОЙ КРОТ!",
      "БАРАНКА ЗА ЗАСТУП! {NAME} СЛИЛ БРОСОК НА РОВНОМ МЕСТЕ, БЛЯДЬ!",
      "ТОРМОЗИ КОПЫТА, {NAME}! ЗАСТУП — НОЛЬ ОЧКОВ, ЛОШАРА!",
    ],
    GUTTER: [
      "ПРЫГ-СКОК В КАНАВУ, {NAME}, ЕБЛАН!",
      "НУ ТЫ И ОБОСРАЛСЯ, {NAME}, ПРЯМО В ЖЁЛОБ!",
      "{NAME}, КРИВОРУКИЙ УЕБАН, КУДА ТЫ КИДАЕШЬ?!",
      "СЛИВ ЗАСЧИТАН, {NAME}! ЖЁЛОБ ТВОЙ РОДНОЙ ДОМ, ЛОШАРА!",
      "БЛЯДЬ, {NAME}, ТЫ СПЕЦИАЛЬНО В КАНАВУ ЦЕЛИЛСЯ, РУКОЖОП?!",
      "ШАР УЕХАЛ В КАНАЛИЗАЦИЮ! {NAME}, РУКИ ИЗ ЖОПЫ РАСТУТ!",
      "НОЛЬ, БЛЯДЬ, ЗЕРО! {NAME} ПОКОРМИЛ ЖЁЛОБ НА СЛАВУ!",
      "ПИЗДЕЦ КАКОЙ КОСОЙ БРОСОК ОТ {NAME} — ДАЖЕ ДО КЕГЛЕЙ НЕ ДОЕХАЛ!",
      "КРАСИВО ПОШЁЛ… ПРЯМО В КАНАВУ! {NAME}, ТЫ ЧЕМПИОН ПО ПРОЁБАМ!",
      "{NAME} ОТПРАВИЛ ШАР В ПОМОЙКУ — СТЫД И СРАМ, БЛЯДЬ!",
      "КАК МОЖНО БЫЛО ПРОМАЗАТЬ ПО ВСЕЙ ДОРОЖКЕ, {NAME}, ДОЛБОЁБ?!",
      "ЖЁЛОБ АПЛОДИРУЕТ СТОЯ! {NAME} СНОВА ОБОСРАЛСЯ!",
    ],
    MISS: [
      "МИМО КАССЫ, {NAME}! КЕГЛИ ДАЖЕ НЕ ШЕЛОХНУЛИСЬ, БЛЯДЬ!",
      "В ПУСТОТУ! {NAME}, ТЫ С ЗАКРЫТЫМИ ГЛАЗАМИ БРОСАЕШЬ, ЕБЛАН?!",
      "ПОЛНЫЙ ПРОЁБ ОТ {NAME} — НИ ОДНОЙ КЕГЛИ НЕ ЗАДЕЛ, РУКОЖОП!",
      "ВОЗДУХ СОТРЯС, А КЕГЛИ СТОЯТ И РЖУТ НАД {NAME}!",
      "ПИЗДЕЦ ПРИЦЕЛ У {NAME} — СБИТЬ БЫ ХОТЬ ОДНУ ДЛЯ ПРИЛИЧИЯ!",
      "ХОЛОСТОЙ ВЫСТРЕЛ ОТ {NAME}! ЛОШАРА ДНЯ!",
      "ДАЖЕ ВЕТЕР СБИЛ БЫ БОЛЬШЕ, ЧЕМ {NAME} СЕЙЧАС, БЛЯДЬ!",
      "НОЛЬ СБИТЫХ! {NAME}, МОЖЕТ ТЕБЕ ШАР ПОБОЛЬШЕ ВЫДАТЬ, КРИВОРУКИЙ?!",
      "КЕГЛИ СТОЯТ КАК ВКОПАННЫЕ, А {NAME} ОБТЕКАЕТ ОТ ПОЗОРА!",
      "ЭПИЧНЫЙ ПРОМАХ ОТ {NAME}! ПРОСТО БРАВО, ЕБЛАН!",
    ],
    PLAYER_JOINED: [
      "ВСТРЕЧАЕМ НОВОГО УЧАСТНИКА — {NAME} ВРЫВАЕТСЯ В ЭТОТ БЕСПРЕДЕЛ!",
      "{NAME} В ДЕЛЕ, БЛЯДЬ! СЕЙЧАС ПОСМОТРИМ, ИЗ ТОГО ЛИ МЕСТА РУКИ РАСТУТ!",
      "ПОДТЯНУЛСЯ {NAME} — НАЛИВАЙТЕ И ГОТОВЬТЕСЬ К РАЗЪЁБУ!",
      "ОПА, {NAME} ЗАЛЕТЕЛ НА ДОРОЖКУ! НЕ ОПОЗОРЬСЯ, БРАТАН!",
    ],
    PLAYER_LEFT: [
      "ПНХ С ДОРОЖКИ, {NAME}! СЛИЛСЯ КАК ПОСЛЕДНИЙ ЛОШАРА, БЛЯДЬ!",
      "СЪЕБИСЬ НАХУЙ С АРЕНЫ, {NAME} — НЕ ПОЗОРЬ КОМАНДУ!",
      "ВСЁ, {NAME} ВЫПИЗДЕН С ДОРОЖКИ! СКАТЕРТЬЮ ДОРОГА В ЖЁЛОБ!",
      "ВАЛИ ОТСЮДА НАХУЙ, {NAME} — БЕЗ ТЕБЯ ИГРА ПОЙДЁТ ВЕСЕЛЕЕ!",
    ],
    PLAYER_ELIMINATED: [
      "ВЫЛЕТЕЛ НАХУЙ С ТУРНИРА, {NAME}! ПНХ В ЗРИТЕЛЬНЫЙ ЗАЛ, ЕБЛАН!",
      "ПОЛНЫЙ РАЗГРОМ — {NAME} СЪЕБАЛСЯ С ДОРОЖКИ ПОСЛЕ ПОЗОРНОГО СЛИВА!",
      "ВСЁ, {NAME}, ТЫ ВЫБЫЛ НАХУЙ! ВАЛИ ЗАЛИЗЫВАТЬ КРИВЫЕ РУКИ!",
      "ОКОНЧАТЕЛЬНЫЙ ПИЗДЕЦ ДЛЯ {NAME} — ВЫШВЫРНУТ С АРЕНЫ НАХУЙ!",
    ],
  },
};

// Тематические акценты 18+ под активную тему ТВ-панели (с поддержкой {NAME})
export const ADULT_THEME_FLAVOR: Record<string, { good: string[]; bad: string[]; leave?: string[] }> = {
  "mortal-kombat": {
    good: ["ПОЛНЫЙ РАЗГРОМ КЕГЛЕЙ ОТ {NAME}, БЛЯДЬ!", "ШАО КАН В АХУЕ ОТ УДАРА {NAME}!", "ЧИСТАЯ ПОБЕДА, {NAME}!"],
    bad:  ["{NAME} ОБОССАЛИ В РАУНДЕ! ДОБИВАЙ!", "САБ-ЗИРО ЗАМОРОЗИЛ КРИВЫЕ РУКИ {NAME}!", "БРУТАЛЬНЫЙ ПРОЁБ {NAME} НА АРЕНЕ!"],
  },
  "minecraft": {
    good: ["КРИПЕР ВЗОРВАЛСЯ ОТ ЗАВИСТИ К {NAME}, БЛЯДЬ!", "АЛМАЗНЫЙ РАЗЪЁБ ОТ {NAME}!", "+100 К СКИЛЛУ В КУБАЧЕ ДЛЯ {NAME}!"],
    bad:  ["{NAME} УПАЛ В ЛАВУ С АЛМАЗАМИ, МУДОЗВОН!", "ДАЖЕ ЗОМБИ КИДАЕТ РОВНЕЕ, ЧЕМ {NAME}!", "КРИПЕР ОБОССАЛ БРОСОК {NAME}!"],
  },
  "gta6": {
    good: ["ПОТРАЧЕНО ДЛЯ КЕГЛЕЙ ОТ {NAME}! +5 ЗВЁЗД!", "ВАЙС-СИТИ В АХУЕ ОТ БЕСПРЕДЕЛА {NAME}!", "МИССИЯ ПРОЙДЕНА, {NAME}! +УВАЖЕНИЕ!"],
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
    bad:  ["ПРИНЦЕССА В ДРУГОМ ЗАМКЕ, А {NAME} В КАНАВЕ!", "{NAME} СЪЕЛ НЕ ТОТ ГРИБ И ПРОМАЗАЛ, БЛЯДЬ!", "КОНЕЦ ИГРЫ ДЛЯ РЕПУТАЦИИ {NAME}!"],
  },
  "pacman": {
    good: ["АМ-НЯМ, {NAME} СОЖРАЛ ВСЕ КЕГЛИ, БЛЯДЬ!", "ПРИЗРАКИ В УЖАСЕ РАЗБЕЖАЛИСЬ ОТ {NAME}!", "{NAME} ПОБИЛ РЕКОРД АРКАДЫ К ХУЯМ!"],
    bad:  ["ПРИЗРАК СЪЕЛ ЖОПУ {NAME} НА ПОВОРОТЕ!", "{NAME}: АМ-НЯМ В ПУСТОЙ ЖЁЛОБ, ЛОШАРА!", "У {NAME} ЗАЖЕВАЛО КАССЕТУ, КРИВОРУКИЙ!"],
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
      "ДИСКО-ДИСКО ОТ {NAME}, БЛЯДЬ! ПОЛИВАЙ ВСЁ УГОЩЕНИЕОМ!",
      "НЕ ШУТИ С ЗОХАНОМ И С {NAME}! СЛАДКОЙ ГАЗИРОВКИ В СТУДИЮ!",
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


// По 4 уникальных визуальных оформления самого баннера для каждой темы
export const THEME_VISUAL_VARIANTS: Record<string, Array<{
  className: string;
  style?: React.CSSProperties;
}>> = {
  zohan: [
    { className: "rounded-full px-10 py-3.5 border-2 backdrop-blur-md", style: { background: "linear-gradient(135deg, rgba(2,132,199,0.92), rgba(190,24,93,0.90))", borderColor: "#fde047", boxShadow: "0 0 40px rgba(236,72,153,0.75), 0 12px 36px rgba(0,0,0,0.85)" } },
    { className: "rounded-2xl -skew-x-6 px-10 py-3.5 border-y-2 border-x-[6px] backdrop-blur-md", style: { background: "repeating-linear-gradient(-45deg, rgba(8,47,73,0.94) 0px, rgba(8,47,73,0.94) 14px, rgba(131,24,67,0.92) 14px, rgba(131,24,67,0.92) 28px)", borderColor: "#06b6d4", boxShadow: "0 0 38px rgba(6,182,212,0.7), 0 12px 36px rgba(0,0,0,0.85)" } },
    { className: "rounded-none w-full max-w-[88vw] py-3.5 px-8 border-y-2 border-x-0", style: { background: "linear-gradient(90deg, transparent 0%, rgba(131,24,67,0.92) 22%, rgba(2,132,199,0.92) 78%, transparent 100%)", borderColor: "#f472b6", boxShadow: "0 0 35px rgba(244,114,182,0.65)" } },
    { className: "rounded-3xl px-10 py-3.5 border-2 ring-4 ring-yellow-300/30 backdrop-blur-lg", style: { background: "radial-gradient(circle at top, rgba(236,72,153,0.88), rgba(8,47,73,0.95))", borderColor: "#fde047", boxShadow: "0 0 44px rgba(253,224,71,0.55), 0 14px 40px rgba(0,0,0,0.9)" } },
  ],
  "mortal-kombat": [
    { className: "rounded-lg px-10 py-3.5 border-2 backdrop-blur-md", style: { background: "linear-gradient(180deg, rgba(127,29,29,0.95), rgba(9,5,5,0.96))", borderColor: "#f59e0b", boxShadow: "0 0 42px rgba(220,38,38,0.8), 0 14px 40px rgba(0,0,0,0.92)" } },
    { className: "rounded-none -skew-x-12 px-11 py-3.5 border-y-2 border-x-[8px]", style: { background: "linear-gradient(135deg, rgba(9,5,5,0.96), rgba(153,27,27,0.92))", borderColor: "#dc2626", boxShadow: "0 0 40px rgba(245,158,11,0.65), 0 14px 40px rgba(0,0,0,0.9)" } },
    { className: "rounded-none w-full max-w-[88vw] py-3.5 px-8 border-y-2 border-x-0", style: { background: "linear-gradient(90deg, transparent 0%, rgba(127,29,29,0.95) 25%, rgba(127,29,29,0.95) 75%, transparent 100%)", borderColor: "#f59e0b", boxShadow: "0 0 38px rgba(220,38,38,0.75)" } },
    { className: "rounded-2xl px-10 py-3.5 border-2 ring-4 ring-amber-500/25", style: { background: "radial-gradient(circle at center, rgba(185,28,28,0.9), rgba(9,5,5,0.97))", borderColor: "#fbbf24", boxShadow: "0 0 48px rgba(220,38,38,0.85)" } },
  ],
  gta6: [
    { className: "rounded-full px-10 py-3.5 border-2 backdrop-blur-md", style: { background: "linear-gradient(135deg, rgba(59,13,76,0.94), rgba(8,47,73,0.94))", borderColor: "#00f0ff", boxShadow: "0 0 42px rgba(255,42,133,0.75), 0 12px 36px rgba(0,0,0,0.85)" } },
    { className: "rounded-xl -skew-x-6 px-10 py-3.5 border-y-2 border-x-[6px]", style: { background: "linear-gradient(90deg, rgba(25,8,38,0.96), rgba(131,24,67,0.90))", borderColor: "#ff2a85", boxShadow: "0 0 40px rgba(0,240,255,0.65), 0 12px 36px rgba(0,0,0,0.88)" } },
    { className: "rounded-none w-full max-w-[88vw] py-3.5 px-8 border-y-2 border-x-0", style: { background: "linear-gradient(90deg, transparent, rgba(59,13,76,0.94) 20%, rgba(14,116,144,0.92) 80%, transparent)", borderColor: "#00f0ff", boxShadow: "0 0 36px rgba(255,42,133,0.65)" } },
    { className: "rounded-3xl px-10 py-3.5 border-2 ring-4 ring-pink-500/25", style: { background: "linear-gradient(180deg, rgba(25,8,38,0.95), rgba(76,5,25,0.94))", borderColor: "#f472b6", boxShadow: "0 0 45px rgba(255,42,133,0.75)" } },
  ],
  wot: [
    { className: "rounded-md px-10 py-3.5 border-2", style: { background: "linear-gradient(180deg, rgba(36,46,30,0.96), rgba(18,23,16,0.97))", borderColor: "#f97316", boxShadow: "0 0 34px rgba(249,115,22,0.65), 0 12px 36px rgba(0,0,0,0.9)" } },
    { className: "rounded-none -skew-x-6 px-10 py-3.5 border-y-2 border-x-[8px]", style: { background: "repeating-linear-gradient(45deg, rgba(26,34,22,0.96) 0px, rgba(26,34,22,0.96) 16px, rgba(45,58,36,0.95) 16px, rgba(45,58,36,0.95) 32px)", borderColor: "#84cc16", boxShadow: "0 0 32px rgba(132,204,22,0.55), 0 12px 36px rgba(0,0,0,0.9)" } },
    { className: "rounded-none w-full max-w-[88vw] py-3.5 px-8 border-y-2 border-x-0", style: { background: "linear-gradient(90deg, transparent, rgba(20,26,17,0.96) 22%, rgba(20,26,17,0.96) 78%, transparent)", borderColor: "#fb923c", boxShadow: "0 0 36px rgba(249,115,22,0.6)" } },
    { className: "rounded-xl px-10 py-3.5 border-2 ring-4 ring-lime-500/20", style: { background: "radial-gradient(circle at top, rgba(63,98,18,0.92), rgba(18,23,16,0.97))", borderColor: "#f97316", boxShadow: "0 0 40px rgba(249,115,22,0.65)" } },
  ],
  minecraft: [
    { className: "rounded-none px-10 py-3.5 border-4", style: { background: "rgba(30,30,30,0.96)", borderColor: "#8bc34a", boxShadow: "6px 6px 0 #000, 0 0 32px rgba(124,179,66,0.65)" } },
    { className: "rounded-none px-10 py-3.5 border-4", style: { background: "linear-gradient(180deg, rgba(63,63,70,0.96), rgba(24,24,27,0.97))", borderColor: "#22d3ee", boxShadow: "6px 6px 0 #000, 0 0 34px rgba(34,211,238,0.6)" } },
    { className: "rounded-none w-full max-w-[88vw] py-3.5 px-8 border-y-4 border-x-0", style: { background: "linear-gradient(90deg, transparent, rgba(24,24,27,0.96) 20%, rgba(24,24,27,0.96) 80%, transparent)", borderColor: "#aeea00", boxShadow: "0 0 32px rgba(174,234,0,0.55)" } },
    { className: "rounded-sm px-10 py-3.5 border-4 ring-4 ring-lime-400/20", style: { background: "rgba(20,83,45,0.94)", borderColor: "#fde047", boxShadow: "6px 6px 0 #000, 0 0 36px rgba(74,222,128,0.65)" } },
  ],
  football: [
    { className: "rounded-full px-10 py-3.5 border-2", style: { background: "linear-gradient(135deg, rgba(10,40,16,0.95), rgba(26,77,38,0.94))", borderColor: "#00e676", boxShadow: "0 0 36px rgba(0,230,118,0.65), 0 12px 36px rgba(0,0,0,0.85)" } },
    { className: "rounded-xl -skew-x-6 px-10 py-3.5 border-y-2 border-x-[6px]", style: { background: "linear-gradient(90deg, rgba(4,20,8,0.96), rgba(22,101,52,0.94))", borderColor: "#facc15", boxShadow: "0 0 36px rgba(250,204,21,0.55), 0 12px 36px rgba(0,0,0,0.85)" } },
    { className: "rounded-none w-full max-w-[88vw] py-3.5 px-8 border-y-2 border-x-0", style: { background: "linear-gradient(90deg, transparent, rgba(10,40,16,0.96) 22%, rgba(10,40,16,0.96) 78%, transparent)", borderColor: "#00e676", boxShadow: "0 0 34px rgba(0,230,118,0.6)" } },
    { className: "rounded-2xl px-10 py-3.5 border-2 ring-4 ring-emerald-400/20", style: { background: "radial-gradient(circle at top, rgba(21,128,61,0.92), rgba(4,20,8,0.96))", borderColor: "#ffffff", boxShadow: "0 0 38px rgba(0,230,118,0.65)" } },
  ],
  kuban: [
    { className: "rounded-full px-10 py-3.5 border-2", style: { background: "linear-gradient(135deg, rgba(7,89,133,0.95), rgba(120,53,15,0.94))", borderColor: "#fde047", boxShadow: "0 0 38px rgba(251,191,36,0.65), 0 12px 36px rgba(0,0,0,0.85)" } },
    { className: "rounded-xl -skew-x-6 px-10 py-3.5 border-y-2 border-x-[6px]", style: { background: "linear-gradient(90deg, rgba(12,74,110,0.96), rgba(190,18,60,0.90))", borderColor: "#fbbf24", boxShadow: "0 0 38px rgba(245,158,11,0.65)" } },
    { className: "rounded-none w-full max-w-[88vw] py-3.5 px-8 border-y-2 border-x-0", style: { background: "linear-gradient(90deg, transparent, rgba(12,74,110,0.96) 20%, rgba(120,53,15,0.95) 80%, transparent)", borderColor: "#fde047", boxShadow: "0 0 34px rgba(253,224,71,0.55)" } },
    { className: "rounded-3xl px-10 py-3.5 border-2 ring-4 ring-amber-300/25", style: { background: "radial-gradient(circle at center, rgba(3,105,161,0.94), rgba(120,53,15,0.96))", borderColor: "#f59e0b", boxShadow: "0 0 42px rgba(251,191,36,0.65)" } },
  ],
  russia: [
    { className: "rounded-full px-10 py-3.5 border-2", style: { background: "linear-gradient(180deg, rgba(15,23,42,0.95) 0%, rgba(0,57,166,0.92) 55%, rgba(213,43,30,0.92) 100%)", borderColor: "#ffffff", boxShadow: "0 0 36px rgba(59,130,246,0.65), 0 12px 36px rgba(0,0,0,0.85)" } },
    { className: "rounded-xl -skew-x-6 px-10 py-3.5 border-y-2 border-x-[6px]", style: { background: "linear-gradient(90deg, rgba(0,57,166,0.95), rgba(15,23,42,0.95), rgba(213,43,30,0.92))", borderColor: "#60a5fa", boxShadow: "0 0 36px rgba(239,68,68,0.55)" } },
    { className: "rounded-none w-full max-w-[88vw] py-3.5 px-8 border-y-2 border-x-0", style: { background: "linear-gradient(90deg, transparent, rgba(0,57,166,0.94) 24%, rgba(0,57,166,0.94) 76%, transparent)", borderColor: "#f8fafc", boxShadow: "0 0 34px rgba(59,130,246,0.6)" } },
    { className: "rounded-2xl px-10 py-3.5 border-2 ring-4 ring-blue-400/25", style: { background: "radial-gradient(circle at top, rgba(0,57,166,0.94), rgba(15,23,42,0.97))", borderColor: "#ef4444", boxShadow: "0 0 38px rgba(59,130,246,0.65)" } },
  ],
  "royal-gold": [
    { className: "rounded-full px-10 py-3.5 border-2", style: { background: "linear-gradient(135deg, rgba(26,18,6,0.96), rgba(58,39,8,0.94))", borderColor: "#fbbf24", boxShadow: "0 0 42px rgba(251,191,36,0.75), 0 12px 36px rgba(0,0,0,0.9)" } },
    { className: "rounded-xl -skew-x-6 px-10 py-3.5 border-y-2 border-x-[6px]", style: { background: "linear-gradient(90deg, rgba(11,8,5,0.97), rgba(69,45,10,0.94))", borderColor: "#f59e0b", boxShadow: "0 0 40px rgba(245,158,11,0.65)" } },
    { className: "rounded-none w-full max-w-[88vw] py-3.5 px-8 border-y-2 border-x-0", style: { background: "linear-gradient(90deg, transparent, rgba(26,18,6,0.96) 20%, rgba(26,18,6,0.96) 80%, transparent)", borderColor: "#fde047", boxShadow: "0 0 38px rgba(253,224,71,0.6)" } },
    { className: "rounded-3xl px-10 py-3.5 border-2 ring-4 ring-amber-400/30", style: { background: "radial-gradient(circle at center, rgba(69,45,10,0.94), rgba(11,8,5,0.98))", borderColor: "#fbbf24", boxShadow: "0 0 46px rgba(251,191,36,0.8)" } },
  ],
  "cyber-neon": [
    { className: "rounded-full px-10 py-3.5 border-2", style: { background: "linear-gradient(135deg, rgba(5,8,24,0.96), rgba(49,16,66,0.94))", borderColor: "#22d3ee", boxShadow: "0 0 42px rgba(34,211,238,0.75), 0 12px 36px rgba(0,0,0,0.9)" } },
    { className: "rounded-xl -skew-x-6 px-10 py-3.5 border-y-2 border-x-[6px]", style: { background: "linear-gradient(90deg, rgba(10,18,48,0.96), rgba(88,28,135,0.92))", borderColor: "#e879f9", boxShadow: "0 0 40px rgba(217,70,239,0.7)" } },
    { className: "rounded-none w-full max-w-[88vw] py-3.5 px-8 border-y-2 border-x-0", style: { background: "linear-gradient(90deg, transparent, rgba(10,18,48,0.96) 20%, rgba(10,18,48,0.96) 80%, transparent)", borderColor: "#22d3ee", boxShadow: "0 0 38px rgba(34,211,238,0.65)" } },
    { className: "rounded-2xl px-10 py-3.5 border-2 ring-4 ring-cyan-400/25", style: { background: "radial-gradient(circle at center, rgba(21,94,117,0.92), rgba(5,8,24,0.97))", borderColor: "#d946ef", boxShadow: "0 0 44px rgba(217,70,239,0.75)" } },
  ],
};

// Расширяем STANDARD_THEME_FLAVOR — добавляем по 8 вариантов good и 8 вариантов bad для ключевых тем
export const STANDARD_THEME_FLAVOR: Record<string, { good: string[]; bad: string[] }> = {
  "modern-dark": {
    good: ["ЧИСТАЯ ТОЧНОСТЬ НА ДОРОЖКЕ, {NAME}!", "БЕЗУПРЕЧНЫЙ КОНТРОЛЬ БРОСКА!", "МОЩНЫЙ И ТОЧНЫЙ УДАР В ЦЕЛЬ!", "УВЕРЕННАЯ ИГРА В ИСПОЛНЕНИИ {NAME}!"],
    bad: ["ПОПРАВИМ ТРАЕКТОРИЮ В СЛЕДУЮЩЕМ ХОДЕ, {NAME}", "РАЗМИНКА ПЕРЕД ТОЧНЫМ БРОСКОМ", "СОСРЕДОТОЧЬСЯ НА ЛИНИИ ПРИЦЕЛА!", "СЛЕДУЮЩИЙ БРОСОК БУДЕТ ТОЧНЕЕ, {NAME}!"],
  },
  "classic-wood": {
    good: ["КЛАССИКА БОУЛИНГА В ИСПОЛНЕНИИ {NAME}!", "ИДЕАЛЬНЫЙ ПРОКАТ ПО ПАРКЕТУ!", "БЛАГОРОДНЫЙ УДАР В КАРМАН!", "МАСТЕРСТВО ПРОВЕРЕННОЕ ВРЕМЕНЕМ, {NAME}!"],
    bad: ["ПАРКЕТ ЛЮБИТ МЯГКИЙ ПОСЫЛ, {NAME}", "ПРИСТРЕЛКА К ДОРОЖКЕ ПРОЙДЕНА", "СЛЕДУЮЩИЙ ПРОКАТ БУДЕТ ТОЧНЕЕ, {NAME}", "НЕ ТОРОПИСЬ — ВЫБЕРИ ЛИНИЮ!"],
  },
  "neon-night": {
    good: ["НОЧНОЙ ДРАЙВ В САМУЮ ДЕСЯТКУ, {NAME}!", "ЯРКИЙ ХИТ НА ТАНЦПОЛЕ ДОРОЖКИ!", "ЗАЖИГАТЕЛЬНЫЙ БРОСОК ОТ {NAME}!", "ВЕСЬ ЗАЛ В РИТМЕ ТВОЕЙ ПОБЕДЫ!"],
    bad: ["ПОЙМАЙ РИТМ В СЛЕДУЮЩЕМ БРОСКЕ, {NAME}!", "РАЗМИНКА ПЕРЕД ГЛАВНЫМ ХИТОМ ВЕЧЕРА", "НЕ СБАВЛЯЙ ТЕМП ВЕЧЕРИНКИ, {NAME}!", "СЛЕДУЮЩИЙ ТРЕК БУДЕТ ПОБЕДНЫМ!"],
  },
  "cyber-neon": {
    good: ["КИБЕР-ТОЧНОСТЬ 100 ПРОЦЕНТОВ, {NAME}!", "ИДЕАЛЬНЫЙ АЛГОРИТМ ПОПАДАНИЯ!", "СИСТЕМА ФИКСИРУЕТ МАКСИМУМ, {NAME}!", "НЕОНОВЫЙ ИМПУЛЬС ПРЯМО В ЦЕЛЬ!"],
    bad: ["КАЛИБРОВКА ТРАЕКТОРИИ, {NAME}", "НЕЗНАЧИТЕЛЬНОЕ ОТКЛОНЕНИЕ СЕНСОРОВ", "ПЕРЕЗАПУСК ПРИЦЕЛА НА СЛЕДУЮЩИЙ ХОД", "СИНХРОНИЗАЦИЯ УЛУЧШИТСЯ, {NAME}!"],
  },
  "royal-gold": {
    good: ["КОРОЛЕВСКИЙ УДАР В ДЕСЯТКУ, {NAME}!", "БЛЕСТЯЩИЙ ЗОЛОТОЙ РЕЗУЛЬТАТ!", "ТРИУМФ ВЫСШЕЙ ПРОБЫ ОТ {NAME}!", "БЕЗУПРЕЧНОЕ ИСПОЛНЕНИЕ!"],
    bad: ["КОРОЛЕВСКОЕ СПОКОЙСТВИЕ, {NAME} — ВСЁ ВПЕРЕДИ!", "ДАЖЕ МАСТЕРАМ НУЖНА ПРИСТРЕЛКА", "СЛЕДУЮЩИЙ ХОД БУДЕТ ЗОЛОТЫМ, {NAME}", "ДЕРЖИТЕ ВЫСОКИЙ КЛАСС!"],
  },
  russia: {
    good: ["БОГАТЫРСКИЙ РАЗМАХ НА ДОРОЖКЕ, {NAME}!", "МОЩЬ И ТОЧНОСТЬ В КАЖДОМ БРОСКЕ!", "ПОБЕДНЫЙ УДАР В САМУЮ ДЕСЯТКУ!", "БРАВО, {NAME} — НАСТОЯЩИЙ ХАРАКТЕР!"],
    bad: ["НИЧЕГО, {NAME} — ВПЕРЕДИ РЕШАЮЩИЙ БРОСОК!", "РАЗМИНКА ПЕРЕД БОЛЬШИМ УДАРОМ", "СОБЕРИСЬ — ПОБЕДА ЗА НАМИ, {NAME}!", "ПОПРАВИМ ПРИЦЕЛ В СЛЕДУЮЩЕМ ФРЕЙМЕ!"],
  },
  kuban: {
    good: ["КУБАНСКИЙ РАЗМАХ НА ПОЛНУЮ МОЩЬ, {NAME}!", "ЗОЛОТОЙ УРОЖАЙ ОЧКОВ НА ДОРОЖКЕ!", "С КАЗАЧЬЕЙ УДАЛЬЮ В ДЕСЯТКУ, {NAME}!", "ЯРКАЯ ПОБЕДА В ЭТОМ ФРЕЙМЕ!"],
    bad: ["ПОДДАДИМ ЖАРУ В СЛЕДУЮЩЕМ БРОСКЕ, {NAME}!", "НЕБОЛЬШОЙ ПРОМАХ — НЕ БЕДА", "ДЕРЖИ КАЗАЧИЙ ХАРАКТЕР, {NAME}!", "СЛЕДУЮЩИЙ УДАР БУДЕТ ТОЧНЕЕ!"],
  },
  football: {
    good: ["ГОЛ В ДЕВЯТКУ ОТ {NAME}!", "БЕЗУПРЕЧНЫЙ ПЕНАЛЬТИ ПО КЕГЛЯМ!", "ЧЕМПИОНСКИЙ УДАР В СТВОР!", "ЧИСТАЯ ПОБЕДА В ЭТОМ РОЗЫГРЫШЕ, {NAME}!"],
    bad: ["МЯЧ ПРОШЁЛ В САНТИМЕТРАХ ОТ ШТАНГИ, {NAME}", "РАЗМИНКА ПЕРЕД РЕШАЮЩИМ УДАРОМ!", "ТРЕНЕР ЖДЁТ ТОЧНЫЙ ПАС В ЦЕНТР, {NAME}", "В СЛЕДУЮЩЕЙ АТАКЕ ТОЧНО ЗАБЬЁМ!"],
  },
};

Object.assign(STANDARD_THEME_FLAVOR, {
  zohan: {
    good: ["ШЁЛКОВО-ГЛАДКИЙ СТРАЙК, {NAME}!", "ДИСКО-УДАР В САМУЮ ДЕСЯТКУ!", "БЕЗУПРЕЧНАЯ УКЛАДКА КЕГЛЕЙ ОТ {NAME}!", "КЛАССИЧЕСКИЙ СТИЛЬ ЗОХАНА — ЧИСТАЯ РАБОТА!", "ИДЕАЛЬНАЯ ПРИЧЁСКА ДЛЯ ВСЕХ ДЕСЯТИ КЕГЛЕЙ!", "НАСТОЯЩИЙ МАСТЕР САЛОНА НА ДОРОЖКЕ, {NAME}!", "ЗАРЯД СЛАДКОЙ ГАЗИРОВКИ В КАЖДОМ БРОСКЕ!", "ВЕСЬ ТАНЦПОЛ АПЛОДИРУЕТ БРОСКУ {NAME}!"],
    bad: ["НУЖНА НОВАЯ УКЛАДКА БРОСКА, {NAME}", "СЛЕГКА СБИЛСЯ С РИТМА ДИСКО", "ПОЧТИ ШЁЛКОВО — ПОПРАВИМ В СЛЕДУЮЩЕМ!", "НЕ ТЕРЯЙ РИТМ, {NAME}!", "ВРЕМЯ ОСВЕЖИТЬ ПРИЦЕЛ ПЕРЕД СЛЕДУЮЩИМ ХОДОМ", "НЕБОЛЬШАЯ ПАУЗА НА ЧАШЕЧКУ УГОЩЕНИЕА", "ПОПРАВЛЯЕМ ТРАЕКТОРИЮ В СЛЕДУЮЩЕМ ФРЕЙМЕ, {NAME}", "ДИСКО ПРОДОЛЖАЕТСЯ — УДАЧА ВПЕРЕДИ!"],
  },
  "mortal-kombat": {
    good: ["БЕЗУПРЕЧНАЯ ПОБЕДА, {NAME}!", "СОКРУШИТЕЛЬНОЕ КОМБО ПО КЕГЛЯМ!", "ИСПЫТАНИЕ СИЛЫ ПРОЙДЕНО НА ОТЛИЧНО!", "ЧИСТЫЙ НОКАУТ ДЛЯ ВСЕХ ДЕСЯТИ!", "МАСТЕРСКИЙ УДАР ЧЕМПИОНА АРЕНЫ, {NAME}!", "АБСОЛЮТНОЕ ПРЕВОСХОДСТВО В ЭТОМ РАУНДЕ!", "МОЛНИЕНОСНАЯ АТАКА ПРЯМО В ЦЕНТР!", "РЕШАЮЩИЙ ПРИЁМ В ИСПОЛНЕНИИ {NAME}!"],
    bad: ["РАУНД ЗА КЕГЛЯМИ — СОБЕРИСЬ, {NAME}!", "БЛОК НЕ ПРОБИТ — СЛЕДУЮЩИЙ УДАР РЕШАЮЩИЙ!", "ОСТРЫЙ МОМЕНТ НА АРЕНЕ", "НЕ СДАВАЙСЯ, {NAME} — РЕВАНШ ВПЕРЕДИ!", "ЗАЩИТА КЕГЛЕЙ ВЫДЕРЖАЛА ПЕРВЫЙ НАТИСК", "ГОТОВИМ НОВУЮ КОМБИНАЦИЮ НА СЛЕДУЮЩИЙ ХОД", "ТОЧНОСТЬ ВЕРНЁТСЯ В СЛЕДУЮЩЕМ РАУНДЕ, {NAME}", "АРЕНЕ НУЖЕН БОЛЕЕ ТОЧНЫЙ ВЫПАД!"],
  },
  gta6: {
    good: ["МИССИЯ ВЫПОЛНЕНА, {NAME}!", "МАКСИМАЛЬНЫЙ УРОВЕНЬ ДРАЙВА НА ДОРОЖКЕ!", "ИДЕАЛЬНЫЙ ЗАЕЗД В СТИЛЕ ВАЙС-СИТИ!", "БЕЗУПРЕЧНЫЙ КОНТРОЛЬ ТРАЕКТОРИИ, {NAME}!", "ВЫСШИЙ БАЛЛ НА ПОБЕРЕЖЬЕ ОУШЕН-ДРАЙВ!", "ЧИСТОЕ ИСПОЛНЕНИЕ БЕЗ ЕДИНОЙ ОШИБКИ!", "КОРОЛЬ НОЧНОГО ПРОСПЕКТА НА ДОРОЖКЕ, {NAME}!", "МАКСИМАЛЬНЫЙ РЕСПЕКТ ЗА ТАКОЙ УДАР!"],
    bad: ["МИССИЯ НА ПАУЗЕ — ПОВТОРИМ ПОПЫТКУ, {NAME}!", "РЕЗКИЙ ПОВОРОТ НЕ В ТУ СТОРОНУ", "СБРОС СКОРОСТИ — ВПЕРЕДИ НОВЫЙ ЗАЕЗД!", "НЕ СБАВЛЯЙ ОБОРОТЫ, {NAME}!", "СЛЕГКА УШЛИ С ТРАССЫ НА ВИРАЖЕ", "ПЕРЕЗАПУСК МАРШРУТА НА СЛЕДУЮЩИЙ ФРЕЙМ", "ПОЙМАЕМ НУЖНУЮ ВОЛНУ В СЛЕДУЮЩЕМ БРОСКЕ, {NAME}", "ВЕЧЕР В ВАЙС-СИТИ ТОЛЬКО НАЧИНАЕТСЯ!"],
  },
  wot: {
    good: ["ПРЯМОЕ ПОПАДАНИЕ, {NAME}!", "ЦЕЛЬ ПОРАЖЕНА С ПЕРВОГО ВЫСТРЕЛА!", "ТОЧНЫЙ РАСЧЁТ — ПОЛНЫЙ РАЗГРОМ!", "ОРУДИЕ СРАБОТАЛО БЕЗУПРЕЧНО, {NAME}!", "ИДЕАЛЬНОЕ СВЕДЕНИЕ И ВЫСТРЕЛ В ДЕСЯТКУ!", "МАСТЕР ТАНКОВОГО ПРОРЫВА НА ДОРОЖКЕ!", "ВСЕ МИШЕНИ УНИЧТОЖЕНЫ ОДНИМ ЗАЛПОМ, {NAME}!", "ВЫСШАЯ НАГРАДА ЗА МЕТКОСТЬ В БОЮ!"],
    bad: ["РИКОШЕТ — СКОРРЕКТИРУЙ ПРИЦЕЛ, {NAME}!", "СНАРЯД ПРОШЁЛ ПО КАСАТЕЛЬНОЙ", "ПЕРЕЗАРЯДКА — СЛЕДУЮЩИЙ ВЫСТРЕЛ В ЦЕЛЬ!", "НУЖНА ПОПРАВКА НА ВЕТЕР, {NAME}", "СВЕДЕНИЕ СБИЛОСЬ В ПОСЛЕДНИЙ МОМЕНТ", "МЕНЯЕМ ПОЗИЦИЮ ДЛЯ СЛЕДУЮЩЕГО ЗАЛПА", "ЭКИПАЖ ГОТОВ К НОВОМУ ВЫСТРЕЛУ, {NAME}!", "ПОЛНОЕ СВЕДЕНИЕ ПРИНЕСЁТ ПОБЕДУ!"],
  },
  jdm: {
    good: ["ИДЕАЛЬНЫЙ ДРИФТ В КАРМАН, {NAME}!", "НА МАКСИМАЛЬНЫХ ОБОРОТАХ В ДЕСЯТКУ!", "ЧИСТАЯ ТРАЕКТОРИЯ НОЧНОГО ТОКИО!", "ТУРБО-УДАР ОТ {NAME}!", "БЕЗУПРЕЧНОЕ ВХОЖДЕНИЕ В ПОВОРОТ НА СКОРОСТИ!", "ЛУЧШЕЕ ВРЕМЯ КРУГА НА ЭТОЙ ДОРОЖКЕ, {NAME}!", "МОТОР НА ПИКЕ МОЩНОСТИ — ВСЕ ДЕСЯТЬ!", "МАСТЕР НОЧНЫХ ТРАСС В ДЕЛЕ!"],
    bad: ["ЗАНОС НА ВХОДЕ В ПОВОРОТ, {NAME}", "СЛЕГКА ПЕРЕКРУТИЛ РУЛЬ НА ВИРАЖЕ", "ПРОГРЕВАЕМ РЕЗИНУ ПЕРЕД СЛЕДУЮЩИМ ЗАЕЗДОМ!", "ВЫРАВНИВАЕМ ТРАЕКТОРИЮ, {NAME}!", "СБРОС ГАЗА ПЕРЕД СЛЕДУЮЩИМ ПОВОРОТОМ", "НАСТРАИВАЕМ БАЛАНС НА НОВЫЙ КРУГ", "ТУРБИНА РАСКРУТИТСЯ В СЛЕДУЮЩЕМ ФРЕЙМЕ, {NAME}", "ДЕРЖИ ДУГУ ПОВОРОТА ПЛАВНЕЕ!"],
  },
  minecraft: {
    good: ["АЛМАЗНАЯ ТОЧНОСТЬ БРОСКА, {NAME}!", "КРАФТ ИДЕАЛЬНОГО СТРАЙКА ЗАВЕРШЁН!", "НОВЫЙ УРОВЕНЬ ОПЫТА НА ДОРОЖКЕ!", "ВСЕ БЛОКИ РАЗБИТЫ С ОДНОГО УДАРА, {NAME}!", "ЗАЧАРОВАННЫЙ БРОСОК НА МАКСИМАЛЬНЫЙ УРОН!", "РЕДКАЯ НАХОДКА — ЧИСТАЯ ДЕСЯТКА, {NAME}!", "ИДЕАЛЬНАЯ ПОСТРОЙКА ПОБЕДНОЙ СЕРИИ!", "МАСТЕР ВЫЖИВАНИЯ НА БОУЛИНГ-АРЕНЕ!"],
    bad: ["НУЖНО ПОДПРАВИТЬ ТРАЕКТОРИЮ БЛОКА, {NAME}", "ЧУТЬ В СТОРОНУ ОТ АЛМАЗНОЙ ЖИЛЫ", "СОБИРАЕМ РЕСУРСЫ НА СЛЕДУЮЩИЙ ХОД", "ПОСТРОИМ СЕРИЮ В СЛЕДУЮЩЕМ ФРЕЙМЕ, {NAME}!", "НЕБОЛЬШАЯ ОШИБКА В КООРДИНАТАХ БРОСКА", "ОБНОВЛЯЕМ СНАРЯЖЕНИЕ ПЕРЕД НОВЫМ РАУНДОМ", "СЛЕДУЮЩИЙ БРОСОК ПРИНЕСЁТ БОЛЬШЕ ОПЫТА, {NAME}", "ПРОДОЛЖАЕМ ИССЛЕДОВАТЬ ДОРОЖКУ!"],
  },
});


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
  matrix: {
    good: [
      "НЕО: ОН ИЗБРАННЫЙ, БЛЯДЬ! {NAME} ОСТАНОВИЛ ПУЛИ И РАЗНЁС КЕГЛИ!",
      "МОРФЕУС: {NAME} ВЫБРАЛ КРАСНУЮ ТАБЛЕТКУ И РАЗЪЕБАЛ МАТРИЦУ!",
      "ТРИНИТИ: ОХУЕННЫЙ ВЗЛОМ СИСТЕМЫ ОТ {NAME}!",
    ],
    bad: [
      "АГЕНТ СМИТ: МИСТЕР {NAME}, ВЫ ПОЛНЫЙ БЕЗДАРЬ И СБОЙ В МАТРИЦЕ!",
      "НЕО УВЕРНУЛСЯ, А ВОТ {NAME} СНОВА ОБОСРАЛСЯ В ЖЁЛОБ, ЕБЛАН!",
      "СИНЯЯ ТАБЛЕТКА ДЛЯ ЛОШАРЫ {NAME} — РУКИ ИЗ ЖОПЫ!",
    ],
  },
  witcher: {
    good: [
      "ГЕРАЛЬТ: ЗАРАЗА, ВОТ ЭТО ПИЗДАТЫЙ УДАР ОТ {NAME}! ШЕВЕЛИСЬ, ПЛОТВА!",
      "ЛЮТИК: ЧЕКАННОЙ МОНЕТОЙ НАГРАДИТЕ {NAME} ЗА ЭТОТ РАЗЪЁБ, БЛЯДЬ!",
      "ЙЕННИФЭР: МОЩНАЯ МАГИЯ ХАОСА ОТ {NAME} — ВСЕ КЕГЛИ В ПЕПЕЛ!",
    ],
    bad: [
      "ГЕРАЛЬТ: ХОЛЕРА… {NAME} БРОСАЕТ ХУЖЕ ПЬЯНОГО КРАСНОЛЮДА, ЕБЛАН!",
      "ЛЮТИК: ОХ, {NAME}, ПРО ЭТОТ ПОЗОРНЫЙ ПРОЁБ Я БАЛЛАДУ НЕ СПОЮ!",
      "УТОПЕЦ ИЗ КАНАВЫ РЖЁТ НАД КРИВОРУКИМ {NAME}, БЛЯДЬ!",
    ],
  },
  stalker: {
    good: [
      "СИДОРОВИЧ: НУ ТЫ ДАЁШЬ, {NAME}! РАЗЪЕБАЛ ВСЕ КЕГЛИ КАК АРТЕФАКТЫ!",
      "МОНОЛИТ УСЛЫШАЛ ТЕБЯ, {NAME} — ОХУЕННЫЙ ВЫБРОС ПО КЕГЛЯМ, БЛЯДЬ!",
      "ЧИКИ-БРИКИ И В ДАМКИ! {NAME} ПОЛОЖИЛ ВСЕХ НАПОВАЛ!",
    ],
    bad: [
      "СИДОРОВИЧ: ТЫ ЧТО МНЕ ЭТО ПРИНЁС, {NAME}?! ПОЛНАЯ ХУЙНЯ, А НЕ БРОСОК!",
      "БАНДИТЫ: ПАЦАНЫ, СМОТРИТЕ — {NAME} МАСЛИНУ ПОЙМАЛ ПРЯМО В ЖЁЛОБ, ЛОШАРА!",
      "КРОВОСОС В ШОКЕ ОТ ТОГО, КАКОЙ {NAME} КРИВОРУКИЙ ОТМЫЧКА, БЛЯДЬ!",
    ],
  },
  "cs-go": {
    good: [
      "ХЕДШОТ, БЛЯДЬ! {NAME} ЗАТАЩИЛ КЛАТЧ 1 В 10!",
      "АК-47 В ДЕЛЕ — {NAME} РАЗЪЕБАЛ ПЛЭНТ В ДРЕБЕЗГИ!",
      "MVP РАУНДА {NAME}! ВОТ ЭТО ПИЗДАТЫЙ СПРЕЙ ПО КЕГЛЯМ!",
    ],
    bad: [
      "РАШ Б НЕ УДАЛСЯ — {NAME} СЛИЛСЯ В ПЕРВОЙ ЖЕ КАНАВЕ, НУБ!",
      "ФЛЕШКУ СЕБЕ ПОД НОГИ КИНУЛ, ЕБЛАН?! {NAME} ОБОСРАЛСЯ В ЭКО-РАУНДЕ!",
      "ТИММЕЙТЫ КИКАЮТ {NAME} ЗА ТАКИЕ КРИВЫЕ РУКИ, БЛЯДЬ!",
    ],
  },
  dota: {
    good: [
      "RAMPAGE, БЛЯДЬ!! {NAME} РАЗНЁС ТРОН И ВСЕ ДЕСЯТЬ КЕГЛЕЙ!",
      "УЛЬТА ОТ {NAME} ЗАШЛА ИДЕАЛЬНО — ПИЗДАТЫЙ ТИМФАЙТ!",
      "ГГ ВП, {NAME}! СОЛЯРА ЗАЛИТА ПО ПОЛНОЙ!",
    ],
    bad: [
      "РЕПОРТ {NAME} ЗА ФИД В ЖЁЛОБ, РАК КРИВОРУКИЙ!",
      "ГДЕ ВАРДЫ, ЕБЛАН?! {NAME} ОБОСРАЛСЯ НА МИДУ В САЛАТ!",
      "ПУДЖ ХУКНУЛ БЫ ТОЧНЕЕ, ЧЕМ БЕЗДАРНЫЙ {NAME}, БЛЯДЬ!",
    ],
  },
  tanks: {
    good: [
      "ЕСТЬ ПРОБИТИЕ, БЛЯДЬ! {NAME} ВЗОРВАЛ БОЕУКЛАДКУ ВСЕМ КЕГЛЯМ!",
      "ФУГАС НА МАКСИМУМ — {NAME} РАЗНЁС ПИРАМИДУ В ЩЕПКИ!",
    ],
    bad: [
      "РИКОШЕТ В ЖЁЛОБ! {NAME}, У ТЕБЯ СТВОЛ ГНУТЫЙ, ЕБЛАН?!",
      "АНГАР ЖДЁТ ТЕБЯ, РАК! {NAME} СЛИЛСЯ НА ПЕРВОЙ МИНУТЕ, БЛЯДЬ!",
    ],
  },
  football: {
    good: [
      "ГОООООЛ, БЛЯДЬ!! {NAME} ВКОЛОТИЛ В ДЕВЯТКУ БЕЗ ШАНСОВ!",
      "ПЕНАЛЬТИ РЕАЛИЗОВАН НА 100% — {NAME} РАЗЪЕБАЛ ВОРОТА!",
    ],
    bad: [
      "ВЫШЕ ВОРОТ, ДЕРЕВО! {NAME} БЬЁТ КАК СБОРНАЯ ПОСЛЕ БАНКЕТА!",
      "КРАСНАЯ КАРТОЧКА ЗА ТАКОЙ ПОЗОР, {NAME}, КРИВОНОГИЙ ЕБЛАН!",
    ],
  },
  hockey: {
    good: [
      "ЩЕЛЧОК ОТ СИНЕЙ ЛИНИИ — И В СЕТКЕ, БЛЯДЬ! {NAME} КРАСАВА!",
      "СИЛОВОЙ ПРИЁМ ОТ {NAME} — КЕГЛИ РАЗЛЕТЕЛИСЬ ПО БОРТАМ!",
    ],
    bad: [
      "ШАЙБА УЛЕТЕЛА ЗА БОРТ, ЕБЛАН! {NAME} СЛОМАЛ КЛЮШКУ О КРИВЫЕ РУКИ!",
      "НА СКАМЕЙКУ ШТРАФНИКОВ ЛОШАРУ {NAME} — ПОЛНЫЙ ПРОЁБ!",
    ],
  },
  formula1: {
    good: [
      "ПОУЛ-ПОЗИШН, БЛЯДЬ! {NAME} ПРОЛЕТЕЛ ТРАССУ КАК РАКЕТА!",
      "ЛУЧШИЙ КРУГ ОТ {NAME} — ПИЗДАТАЯ СКОРОСТЬ НА ПРЯМОЙ!",
    ],
    bad: [
      "ВЫЛЕТ В ГРАВИЙ! {NAME} РАЗБИЛ БОЛИД ОБ ЖЁЛОБ, КРИВОРУКИЙ!",
      "ПИТ-СТОП ЗАТЯНУЛСЯ НА ВЕЧНОСТЬ — {NAME} ОБОСРАЛСЯ НА СТАРТЕ!",
    ],
  },
  ufc: {
    good: [
      "НОКАУТ В ПЕРВОМ РАУНДЕ, БЛЯДЬ! {NAME} ВЫРУБИЛ ВСЕ КЕГЛИ!",
      "БРУТАЛЬНОЕ ДОБИВАНИЕ ОТ {NAME} — ЧЕМПИОНСКИЙ ПОЯС ТВОЙ!",
    ],
    bad: [
      "ТЕБЯ УДУШИЛИ В ПАРТЕРЕ, ЛОШАРА! {NAME} ПОСТУЧАЛ ПО ЖЁЛОБУ!",
      "РЕФЕРИ ОСТАНАВЛИВАЕТ ЭТОТ ПОЗОР ОТ {NAME}, БЛЯДЬ!",
    ],
  },
  boxing: {
    good: [
      "АППЕРКОТ В ЧЕЛЮСТЬ! {NAME} ОТПРАВИЛ КЕГЛИ В ГЛУБОКИЙ НОКАУТ, БЛЯДЬ!",
      "УДАР КАК У ТАЙСОНА — {NAME} РАЗНЁС РИНГ В ЩЕПКИ!",
    ],
    bad: [
      "ДЕВЯТЬ… ДЕСЯТЬ — АУТ! {NAME} УПАЛ ЛИЦОМ В ЖЁЛОБ, ЕБЛАН!",
      "ВЫБРАСЫВАЙТЕ ПОЛОТЕНЦЕ — У {NAME} РУКИ ИЗ ЖОПЫ!",
    ],
  },
  disco: {
    good: [
      "ЗАЖЁГ ТАНЦПОЛ К ХУЯМ, {NAME}, БЛЯДЬ! ВОТ ЭТО ДИСКО-РАЗЪЁБ!",
      "ЗЕРКАЛЬНЫЙ ШАР В ШОКЕ ОТ ТАКОГО ХИТА ОТ {NAME}!",
    ],
    bad: [
      "ТЫ ТАНЦУЕШЬ КАК БРЕВНО, {NAME}! ПОЗОРНЫЙ ПРОЁБ НА ТАНЦПОЛЕ!",
      "ДИДЖЕЙ ВЫКЛЮЧИЛ МУЗЫКУ ОТ ТАКОЙ ХУЙНИ В ИСПОЛНЕНИИ {NAME}!",
    ],
  },
  "rock-concert": {
    good: [
      "РОК-Н-РОЛЛ, БЛЯДЬ!! {NAME} РАЗБИЛ ГИТАРУ ОБ ВСЕ ДЕСЯТЬ КЕГЛЕЙ!",
      "СЛЭМ НА ДОРОЖКЕ! {NAME} ВЗОРВАЛ СТАДИОН ОХУЕННЫМ СТРАЙКОМ!",
    ],
    bad: [
      "ФАЛЬШИВАЯ НОТА, ЕБЛАН! {NAME} ОСВИСТАЛИ И ЗАКИДАЛИ БУТЫЛКАМИ!",
      "УСИЛИТЕЛЬ СГОРЕЛ ОТ ТАКОГО ПОЗОРА ОТ {NAME}, БЛЯДЬ!",
    ],
  },
  "retro-80s": {
    good: [
      "СИНТВЕЙВ-РАЗЪЁБ, БЛЯДЬ! {NAME} УЛЕТЕЛ В НЕОНОВЫЙ ЗАКАТ!",
      "VHS-КАССЕТА ЗАПИСАЛА ЭТОТ ПИЗДАТЫЙ СТРАЙК ОТ {NAME}!",
    ],
    bad: [
      "ПЛЁНКУ ЗАЖЕВАЛО, ЕБЛАН! {NAME} СЛИЛ БРОСОК КАК В 80-Х!",
      "НЕОН ПОГАС ОТ СТЫДА ЗА КРИВОРУКОГО {NAME}!",
    ],
  },
  western: {
    good: [
      "БАХ-БАХ — И ВСЕ В ГРОБУ, БЛЯДЬ! {NAME} САМЫЙ БЫСТРЫЙ СТРЕЛОК!",
      "ШЕРИФ В АХУЕ! {NAME} РАЗНЁС САЛУН ОДНИМ ВЫСТРЕЛОМ!",
    ],
    bad: [
      "ОСЕЧКА, КОВБОЙ-ЛОШАРА! {NAME} ПРОСТРЕЛИЛ СЕБЕ САПОГ В ЖЁЛОБЕ!",
      "В РОЗЫСК ЗА ТАКУЮ КРИВОРУКУЮ ХУЙНЮ — {NAME} ПОЗОР ДИКОГО ЗАПАДА!",
    ],
  },
  samurai: {
    good: [
      "ОДНИМ ВЗМАХОМ КАТАНЫ, БЛЯДЬ! {NAME} РАЗРУБИЛ ВСЕ КЕГЛИ ПОПОЛАМ!",
      "ЧЕСТЬ САМУРАЯ — {NAME} ПОКАЗАЛ СМЕРТЕЛЬНУЮ ТОЧНОСТЬ!",
    ],
    bad: [
      "ПОРА ДЕЛАТЬ СЭППУКУ, {NAME} — ТАКОГО ПОЗОРА КЛАН НЕ ПРОСТИТ, ЕБЛАН!",
      "МЕЧ ВЫПАЛ ИЗ КРИВЫХ РУК {NAME} ПРЯМО В ЖЁЛОБ!",
    ],
  },
  vikings: {
    good: [
      "ЗА ОДИНА И ВАЛЬГАЛЛУ, БЛЯДЬ!! {NAME} РАЗМОЗЖИЛ КЕГЛИ СЕКИРОЙ!",
      "ЯРОСТЬ БЕРСЕРКА ОТ {NAME} — ПИЗДАТЫЙ НАБЕГ НА ДОРОЖКУ!",
    ],
    bad: [
      "В ВАЛЬГАЛЛУ ТАКИХ КРИВОРУКИХ НЕ БЕРУТ, {NAME}, ЛОШАРА!",
      "ДРАККАР УТОНУЛ В ЖЁЛОБЕ — {NAME} ОБОСРАЛСЯ ПЕРЕД ВСЕМИ ВИКИНГАМИ!",
    ],
  },
  zombies: {
    good: [
      "В ХЕДШОТ ВСЕМ МЕРТВЯКАМ, БЛЯДЬ! {NAME} ЗАЧИСТИЛ ДОРОЖКУ!",
      "БЕНЗОПИЛА В ДЕЛЕ — {NAME} ПЕРЕМОЛОЛ ВСЕ КЕГЛИ В ФАРШ!",
    ],
    bad: [
      "МОЗГИ СЪЕДЕНЫ! {NAME} БРОСАЕТ КАК БЕЗРУКИЙ ЗОМБИ, ЕБЛАН!",
      "ОРДА МЕРТВЯКОВ РЖЁТ НАД ТЕМ, КАК {NAME} СЛИЛСЯ В КАНАВУ!",
    ],
  },
  halloween: {
    good: [
      "КОШЕЛЁК ИЛИ ЖИЗНЬ, БЛЯДЬ! {NAME} УСТРОИЛ АДСКИЙ РАЗЪЁБ!",
      "ВЕДЬМЫ В ВОСТОРГЕ ОТ ОХУЕННОГО СТРАЙКА {NAME}!",
    ],
    bad: [
      "ТЫКВА ВМЕСТО ГОЛОВЫ У {NAME} — ШАР УКАТИЛСЯ В АД, ЕБЛАН!",
      "ДАЖЕ ПРИВИДЕНИЯ В ШОКЕ ОТ ТАКОЙ ПОЗОРНОЙ ХУЙНИ ОТ {NAME}!",
    ],
  },
  "new-year": {
    good: [
      "С НОВЫМ ГОДОМ, БЛЯДЬ!! {NAME} ВЗОРВАЛ ХЛОПУШКУ ПО ВСЕМ КЕГЛЯМ!",
      "ДЕД МОРОЗ НАЛИВАЕТ {NAME} ЗА ЭТОТ ПИЗДАТЫЙ СТРАЙК!",
    ],
    bad: [
      "ПЕРЕБРАЛ ОЛИВЬЕ И ШАМПАНСКОГО, {NAME}?! ШАР В СУГРОБЕ, ЕБЛАН!",
      "ВМЕСТО ПОДАРКА — УГОЛЬ В ЖОПУ ЗА ТАКОЙ ПРОЁБ, {NAME}!",
    ],
  },
  space: {
    good: [
      "ПОЕХАЛИ, БЛЯДЬ!! {NAME} ЗАПУСТИЛ КЕГЛИ НА ОРБИТУ!",
      "ЧЁРНАЯ ДЫРА ЗАСОСАЛА ВСЕ ДЕСЯТЬ КЕГЛЕЙ ПОСЛЕ УДАРА {NAME}!",
    ],
    bad: [
      "ХЬЮСТОН, У НАС ПИЗДЕЦ — {NAME} КРИВОРУКИЙ КОСМОНАВТ!",
      "ШАР УЛЕТЕЛ В ОТКРЫТЫЙ КОСМОС МИМО ВСЕХ ПЛАНЕТ, {NAME}, ЛОШАРА!",
    ],
  },
  ocean: {
    good: [
      "ЦУНАМИ, БЛЯДЬ!! {NAME} СМЫЛ ВСЕ КЕГЛИ К ЧЕРТЯМ!",
      "ПОСЕЙДОН В АХУЕ ОТ МОЩИ УДАРА {NAME}!",
    ],
    bad: [
      "ПОШЁЛ НА ДНО КАК ТИТАНИК, {NAME}, ЕБЛАН!",
      "ДАЖЕ КАМБАЛА БРОСИТ РОВНЕЕ, ЧЕМ {NAME}, БЛЯДЬ!",
    ],
  },
  jungle: {
    good: [
      "ТАРЗАН ОРЁТ НА ВЕСЬ ЛЕС, БЛЯДЬ! {NAME} РАЗНЁС ДЖУНГЛИ!",
      "ХИЩНЫЙ РАЗЪЁБ ОТ {NAME} — ВСЕ КЕГЛИ В НОКАУТЕ!",
    ],
    bad: [
      "ОБЕЗЬЯНЫ КИДАЮТСЯ БАНАНАМИ В КРИВОРУКОГО {NAME}, ЛОШАРА!",
      "УВЯЗ В БОЛОТЕ ПО САМЫЕ УШИ — {NAME} ОБОСРАЛСЯ НА ОХОТЕ!",
    ],
  },
  unicorn: {
    good: [
      "РАДУЖНЫЙ РАЗЪЁБ, БЛЯДЬ!! {NAME} ПРОТКНУЛ РОГОМ ВСЕ ДЕСЯТЬ КЕГЛЕЙ!",
      "БЛЁСТКИ И ПОЛНЫЙ ПИЗДЕЦ ДЛЯ КЕГЛЕЙ ОТ {NAME}!",
    ],
    bad: [
      "ЕДИНОРОГ НАСРАЛ РАДУГОЙ НА ТВОЙ ПРИЦЕЛ, {NAME}, ЕБЛАН!",
      "ДАЖЕ В СКАЗОЧНОМ ЛЕСУ ТАКИХ РУКОЖОПОВ КАК {NAME} НЕ ВИДЕЛИ!",
    ],
  },
  kolobok: {
    good: [
      "Я ОТ БАБУШКИ УШЁЛ И ВСЕ КЕГЛИ РАЗЪЕБАЛ, БЛЯДЬ! {NAME} МОЩЬ!",
      "КОЛОБОК ПРОКАТИЛСЯ КАК КАТОК ПО ВСЕМ ДЕСЯТИ ОТ {NAME}!",
    ],
    bad: [
      "ЛИСА СОЖРАЛА ТВОЙ ШАР В ЖЁЛОБЕ, {NAME}, ПРОСТОФИЛЯ!",
      "КАТИЛСЯ КОЛОБОК И ОБОСРАЛСЯ В КАНАВЕ — БРАВО, {NAME}, ЕБЛАН!",
    ],
  },
  avatar: {
    good: [
      "ЭЙВА С НАМИ, БЛЯДЬ! {NAME} РАЗНЁС ВСЁ НА ПАНДОРЕ!",
      "ПОЛЁТ НА ИКРАНЕ И ОХУЕННЫЙ СТРАЙК ОТ {NAME}!",
    ],
    bad: [
      "ТЫ НЕ НА’ВИ, ТЫ КРИВОРУКИЙ ЗЕМЛЯНИН, {NAME}, ЛОШАРА!",
      "ДЕРЕВО ДУШ ПЛАЧЕТ ОТ ТАКОГО ПОЗОРА ОТ {NAME}, БЛЯДЬ!",
    ],
  },
  zohan: {
    good: [
      "НЕ ШУТИТЕ С ЗОХАНОМ, БЛЯДЬ!! {NAME} СДЕЛАЛ ВСЕМ СЛАДКО И ГЛАДКО!",
      "ДИСКО-УДАР С НОГИ ОТ {NAME} — ВСЕ КЕГЛИ В АХУЕ!",
    ],
    bad: [
      "ХУМУС ВМЕСТО МОЗГОВ У {NAME} — ШАР В КАНАВЕ, ЕБЛАН!",
      "ЗОХАН БЫ ТЕБЯ ПОДСТРИГ НАЛЫСО ЗА ТАКОЙ ПРОЁБ, {NAME}!",
    ],
  },
  "neon-dark": {
    good: [
      "НЕОНОВЫЙ ПЕРЕГРУЗ, БЛЯДЬ! {NAME} ВЗОРВАЛ ЛАЗЕРЫ НА ДОРОЖКЕ!",
      "ОХУЕННЫЙ КИБЕР-СТРАЙК ОТ {NAME}!",
    ],
    bad: [
      "ЛАМПОЧКА ПЕРЕГОРЕЛА У {NAME} — РУКИ ИЗ ЖОПЫ, ЛОШАРА!",
      "В НЕОНОВОЙ ТЕМНОТЕ {NAME} СНОВА ОБОСРАЛСЯ В ЖЁЛОБ!",
    ],
  },
  "classic-wood": {
    good: [
      "СТАРАЯ ШКОЛА ЕБАШИТ! {NAME} РАЗНЁС ПАРКЕТ В ЩЕПКИ, БЛЯДЬ!",
      "КЛАССИЧЕСКИЙ ПИЗДАТЫЙ СТРАЙК ОТ {NAME}!",
    ],
    bad: [
      "ДЕРЕВЯННЫЕ РУКИ У {NAME} — ШАР УКАТИЛСЯ В ПОМОЙКУ, ЕБЛАН!",
      "ДЕДЫ В ЗАЛЕ РЖУТ НАД ТАКИМ ПОЗОРОМ ОТ {NAME}!",
    ],
  },
  "luxury-gold": {
    good: [
      "ЗОЛОТОЙ РАЗЪЁБ, БЛЯДЬ! {NAME} БРОСАЕТ НА МИЛЛИОН ДОЛЛАРОВ!",
      "VIP-СТРАЙК ОТ {NAME} — ШАМПАНСКОЕ В СТУДИЮ!",
    ],
    bad: [
      "ДЕНЬГИ ЕСТЬ, А РУК НЕТ — {NAME} ОБОСРАЛСЯ В VIP-ЛОЖЕ, ЕБЛАН!",
      "ПОЗОЛОЧЕННЫЙ ПРОЁБ ОТ {NAME} — ДАЖЕ ОХРАНА СМЕЁТСЯ!",
    ],
  },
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


Object.assign(ADULT_THEME_FLAVOR, {
  "futurama": { ...(ADULT_THEME_FLAVOR["futurama"] || { good: [], bad: [] }), leave: ["БЕНДЕР: ПОЦЕЛУЙ МОЙ БЛЕСТЯЩИЙ ЗАД И ПНХ В ШЛЮЗ, {NAME}!", "ПРОФЕССОР: ХОРОШИЕ НОВОСТИ — МЫ ВЫШВЫРНУЛИ {NAME} НАХУЙ В ОТКРЫТЫЙ КОСМОС!", "ЛИЛА: ЗАЛЕЗАЙ В ПНЕВМОТРУБУ И СЪЕБИСЬ С ЭКСПРЕССА, {NAME}, ЕБЛАН!", "ЗОЙДБЕРГ: ВУУУ-ВУУУ! ДАЖЕ Я НЕ ТАКОЙ ЖАЛКИЙ, КАК ВЫЛЕТЕВШИЙ {NAME}!"] },
  "simpsons": { ...(ADULT_THEME_FLAVOR["simpsons"] || { good: [], bad: [] }), leave: ["ГОМЕР: Д’ОУ! СЪЕБИСЬ НАХУЙ ИЗ СПРИНГФИЛДА, {NAME} — МНЕ БОЛЬШЕ ПОНЧИКОВ ДОСТАНЕТСЯ!", "НЕЛЬСОН: ХА-ХА! ПНХ С ДОРОЖКИ, ЛОШАРА {NAME}!", "МИСТЕР БЁРНС: СМИТТЕРС, ВЫПУСТИТЬ ГОНЧИХ И ВЫШВЫРНУТЬ ЭТОГО БЕЗДАРЯ {NAME} НАХУЙ!", "БАРТ: АЙ КАРАМБА, {NAME}, ВАЛИ ОТСЮДА И НЕ ПОЗОРЬ МОЙ СКЕЙТ!"] },
  "marvel": { ...(ADULT_THEME_FLAVOR["marvel"] || { good: [], bad: [] }), leave: ["ДЭДПУЛ: ТИТРЫ ПОШЛИ, {NAME}! СЪЕБИСЬ НАХУЙ С ЭКРАНА, НЕУДАЧНИК!", "ЖЕЛЕЗНЫЙ ЧЕЛОВЕК: ДЖАРВИС, ВЫШВЫРНИ ЭТОГО МЕТАЛЛОЛОМНОГО {NAME} ИЗ БАШНИ МСТИТЕЛЕЙ!", "ДОКТОР СТРЭНДЖ: Я ОТКРЫЛ ПОРТАЛ ПРЯМО НАХУЙ — ПРОВАЛИВАЙ, {NAME}!", "ХАЛК: ХАЛК ВЫКИНУТЬ СЛАБАКА {NAME} С ДОРОЖКИ!! ПНХ!"] },
  "tri-kota": { ...(ADULT_THEME_FLAVOR["tri-kota"] || { good: [], bad: [] }), leave: ["КАРАМЕЛЬКА: Я ЗНАЛА, ЧТО НАДО ДЕЛАТЬ — ВЫГНАТЬ {NAME} НАХУЙ С ДОРОЖКИ!", "КОРЖИК: МИУ-МИУ, {NAME}, СЪЕБИСЬ ОТСЮДА БЫСТРЕЕ ВЕТРА, РУКОЖОП!", "КОМПОТ: ПНХ, {NAME}! ТВОИ КОНФЕТЫ И ОЧКИ ТЕПЕРЬ НАШИ, ЛОШАРА!", "ПАПА КОТ: ТОРТ НЕ ДЛЯ ТЕБЯ, {NAME} — ВАЛИ НАХУЙ ИЗ КОМАНДЫ!"] },
  "spongebob": { ...(ADULT_THEME_FLAVOR["spongebob"] || { good: [], bad: [] }), leave: ["МИСТЕР КРАБС: АРРР, {NAME}, СЪЕБИСЬ НАХУЙ ИЗ «КРАСТИ КРАБ» — ТЫ УВОЛЕН!", "ПЛАНКТОН: ХА-ХА! ВЫЛЕТЕЛ КАК ПРОБКА, {NAME} — ПНХ В «ЧАМ БАККЕТ»!", "СКВИДВАРД: НАКОНЕЦ-ТО ТИШИНА! ВАЛИ НАХУЙ ИЗ БИКИНИ БОТТОМ, {NAME}!", "ЛЕТУЧИЙ ГОЛЛАНДЕЦ: ЙО-ХО-ХО, {NAME}, ОТПРАВЛЯЙСЯ НАХУЙ НА ДНО МОРСКОЕ!"] },
  "watermelon": { ...(ADULT_THEME_FLAVOR["watermelon"] || { good: [], bad: [] }), leave: ["МИСТЕР АРБУЗ: ВЫПЛЮНУЛИ КАК КОСТОЧКУ! СЪЕБИСЬ НАХУЙ С ФЕСТИВАЛЯ, {NAME}!", "ХИТРЫЙ СЕМЕЧКО: ХА-ХА, {NAME}, ВАЛИ НАХУЙ В КОМПОСТ, КРИВОРУКИЙ!", "ДОЛЬКА ФРЕШ: ТЫ СКИС, {NAME} — ПНХ С ДОРОЖКИ, НЕ ПОРТИ ЛЕТО!", "КАПИТАН ЛАЙМ: СКАТЕРТЬЮ ДОРОГА НАХУЙ, {NAME} — БЕЗ ТЕБЯ СЛАЩЕ!"] },
  "pro-league": { ...(ADULT_THEME_FLAVOR["pro-league"] || { good: [], bad: [] }), leave: ["ГЛАВНЫЙ СУДЬЯ: КРАСНАЯ КАРТОЧКА И ПОЖИЗНЕННЫЙ БАН! СЪЕБИСЬ НАХУЙ С АРЕНЫ, {NAME}!", "КОММЕНТАТОР: ЭТО БЫЛ САМЫЙ ПОЗОРНЫЙ ВЫЛЕТ В ИСТОРИИ — ПНХ ИЗ ЭФИРА, {NAME}!", "ТРЕНЕР ПРО-ЛИГИ: СОБИРАЙ ШМОТКИ И ВАЛИ НАХУЙ В ЛЮБИТЕЛИ, {NAME}, БЕЗДАРЬ!", "ВЕДУЩАЯ СТУДИИ: КАМЕРЫ ВЫКЛЮЧЕНЫ ДЛЯ ЛОШАРЫ {NAME} — ПРОВАЛИВАЙ НАХУЙ!"] },
  "pacman": { ...(ADULT_THEME_FLAVOR["pacman"] || { good: [], bad: [] }), leave: ["БЛИНКИ: ХА-ХА! МЫ СОЖРАЛИ ТЕБЯ С ПОТРОХАМИ, {NAME} — ПНХ ИЗ ЛАБИРИНТА!", "GAME OVER, ЕБЛАН! ЖЕТОНЫ КОНЧИЛИСЬ — СЪЕБИСЬ НАХУЙ ОТ АВТОМАТА, {NAME}!", "ПАК-МАН: ВАКА-ВАКА, {NAME} ВЫЛЕТЕЛ НАХУЙ С УРОВНЯ КАК ПОСЛЕДНИЙ НУБ!", "КЛАЙД: ВАЛИ ОТСЮДА НАХУЙ, {NAME} — ПРИЗРАКИ ВЫПИСАЛИ ТЕБЕ ПИНКА!"] },
  "jdm": { ...(ADULT_THEME_FLAVOR["jdm"] || { good: [], bad: [] }), leave: ["КОРОЛЬ ДРИФТА: ТОТАЛ, БЛЯДЬ! СЪЕБИСЬ НАХУЙ С ТРАССЫ НА ЭВАКУАТОРЕ, {NAME}!", "ТЮНИНГ-МЕХАНИК: ТЫ УШАТАЛ ТАЧКУ В ХЛАМ, {NAME} — ПНХ В ГАРАЖ ПЕШКОМ!", "САМУРАЙ ТОГЭ: ПОЗОРНЫЙ СХОД С ДИСТАНЦИИ — ВАЛИ НАХУЙ ИЗ ТОКИО, {NAME}!", "СТАРТЕР-МАРШАЛ: ЧЁРНЫЙ ФЛАГ ДЛЯ ЕБЛАНА {NAME}! УБИРАЙСЯ НАХУЙ С ТРЕКА!"] },
  "mortal-kombat": { ...(ADULT_THEME_FLAVOR["mortal-kombat"] || { good: [], bad: [] }), leave: ["ШАО КАН: FATALITY!! ТЫ НИЧТОЖЕСТВО, {NAME} — СЪЕБИСЬ НАХУЙ С АРЕНЫ!", "СКОРПИОН: GET OVER HERE… И ПНХ ОТСЮДА В ПРЕИСПОДНЮЮ, {NAME}!", "САБ-ЗИРО: ТЫ ЗАМЁРЗ ОТ СВОЕГО ПОЗОРА, {NAME} — ВАЛИ НАХУЙ, СЛАБАК!", "ШАНГ ЦУНГ: ТВОЯ ДУША СЛИТА В УНИТАЗ, {NAME} — ПРОВАЛИВАЙ НАХУЙ!"] },
  "mario": { ...(ADULT_THEME_FLAVOR["mario"] || { good: [], bad: [] }), leave: ["БОУЗЕР: ХА-ХА! ПНХ В КАНАЛИЗАЦИОННУЮ ТРУБУ, {NAME}, КРИВОРУКИЙ САНТЕХНИК!", "GAME OVER, {NAME}! ЖИЗНИ КОНЧИЛИСЬ — СЪЕБИСЬ НАХУЙ ИЗ ГРИБНОГО КОРОЛЕВСТВА!", "ПРИНЦЕССА ПИЧ: ТАКОЙ ЛОШАРА КАК {NAME} МНЕ НЕ НУЖЕН — ВАЛИ НАХУЙ!", "ЛУИДЖИ: ДАЖЕ Я СТЫЖУСЬ ЗА ТЕБЯ, {NAME} — ПРОВАЛИВАЙ НАХУЙ С УРОВНЯ!"] },
  "minecraft": { ...(ADULT_THEME_FLAVOR["minecraft"] || { good: [], bad: [] }), leave: ["КРИПЕР: Ш-Ш-Ш… БАБАХ!! СЪЕБИСЬ НАХУЙ С СЕРВЕРА, НУБ {NAME}!", "АДМИН ЗАБАНИЛ {NAME} НАХУЙ ЗА КРИВЫЕ РУКИ И ГРИФЕРСТВО В ЖЁЛОБЕ!", "{NAME} СГОРЕЛ В ЛАВЕ СО ВСЕМ ЛУТОМ — ПНХ НА СПАВН, ЛОШАРА!", "ЭНДЕРМЕН ВЫШВЫРНУЛ {NAME} НАХУЙ В КРАЙ БЕЗ ОБРАТНОГО БИЛЕТА!"] },
  "gta": { ...(ADULT_THEME_FLAVOR["gta"] || { good: [], bad: [] }), leave: ["WASTED!! ПОТРАЧЕНО НАХУЙ, {NAME} — ВАЛИ С РАЙОНА, ЛОШАРА!", "СИДЖЕЙ: ТЫ ОПОЗОРИЛ ВСЮ БАНДУ, {NAME} — СЪЕБИСЬ НАХУЙ С ГРОУВ-СТРИТ!", "КОПЫ ПОВЯЗАЛИ БЕЗДАРЯ {NAME} И ОТПРАВИЛИ НАХУЙ НА ШКОНАРЬ!", "МИССИЯ ПРОВАЛЕНА С ТРЕСКОМ — ПНХ ИЗ ЛОС-САНТОСА, {NAME}!"] },
  "cyberpunk": { ...(ADULT_THEME_FLAVOR["cyberpunk"] || { good: [], bad: [] }), leave: ["ДЖОННИ СИЛЬВЕРХЭНД: СЪЕБИСЬ НАХУЙ ИЗ НАЙТ-СИТИ, КОРПОРАТИВНЫЙ ПЁС {NAME}!", "КРИТИЧЕСКИЙ СБОЙ МОЗГА: {NAME} ОТКЛЮЧЁН НАХУЙ ОТ СЕТИ КАК ПОЛНЫЙ ЛОХ!", "ТВОИ ДЕШЁВЫЕ ИМПЛАНТЫ СГОРЕЛИ, {NAME} — ПНХ НА СВАЛКУ!", "АРАСАКА ВЫКИНУЛА ОТРАБОТАННЫЙ МАТЕРИАЛ {NAME} НАХУЙ НА МОРОЗ!"] },
  "shrek": { ...(ADULT_THEME_FLAVOR["shrek"] || { good: [], bad: [] }), leave: ["ШРЕК: ЧТО ТЫ ЗАБЫЛ НА МОЁМ БОЛОТЕ?! СЪЕБИСЬ НАХУЙ ОТСЮДА, {NAME}!", "ОСЁЛ: НУ ТЫ И ОБОСРАЛСЯ, {NAME} — ПНХ В ТРИДЕВЯТОЕ ЦАРСТВО, ЛОШАРА!", "ЛОРД ФАРКУАД: ВЫШВЫРНУТЬ ЭТОГО УРОДА {NAME} НАХУЙ ЗА КРЕПОСТНУЮ СТЕНУ!", "КОТ В САПОГАХ: С ТАКИМИ КРИВЫМИ ЛАПАМИ ТЕБЕ ТОЛЬКО НАХУЙ ИДТИ, {NAME}!"] },
  "rick-and-morty": { ...(ADULT_THEME_FLAVOR["rick-and-morty"] || { good: [], bad: [] }), leave: ["РИК: СЪЕБИСЬ НАХУЙ В ДРУГОЕ ИЗМЕРЕНИЕ, {NAME}, ТЫ СЛИШКОМ ТУПОЙ ДЛЯ ЭТОЙ ИГРЫ!", "МОРТИ: О БОЖЕ, {NAME}, ТЕБЯ ВЫКИНУЛИ НАХУЙ ИЗ ЦИТАДЕЛИ РИКОВ!", "МИСТЕР МИСИКС: Я ВЫПОЛНИЛ ЗАДАЧУ — ПОСЛАЛ {NAME} НАХУЙ С ДОРОЖКИ!", "ДЖЕРРИ: ПОЗДРАВЛЯЮ, {NAME}, ТЫ ДАЖЕ ЖАЛЧЕ МЕНЯ — ПНХ ОТСЮДА!"] },
  "pirates": { ...(ADULT_THEME_FLAVOR["pirates"] || { good: [], bad: [] }), leave: ["ДЖЕК ВОРОБЕЙ: ЗА БОРТ ЭТОГО СУХОПУТНОГО ЕБЛАНА {NAME}! ПНХ К АКУЛАМ!", "ЧЁРНАЯ МЕТКА ДЛЯ {NAME} — СЪЕБИСЬ НАХУЙ С «ЧЁРНОЙ ЖЕМЧУЖИНЫ»!", "РАЗРАЗИ МЕНЯ ГРОМ, {NAME}, ТЫ ХУДШИЙ МАТРОС — ВАЛИ НАХУЙ НА РЕЮ!", "КРАКЕН УТАЩИЛ ЛОШАРУ {NAME} НАХУЙ В ПУЧИНУ ПОЗОРА!"] },
  "harry-potter": { ...(ADULT_THEME_FLAVOR["harry-potter"] || { good: [], bad: [] }), leave: ["СНЕГГ: ВЫ ИСКЛЮЧЕНЫ ИЗ ХОГВАРТСА, {NAME} — СЪЕБИСЬ НАХУЙ НА СВОЕЙ МЕТЛЕ!", "ВОЛАН-ДЕ-МОРТ: АВАДА КЕДАВРА, {NAME}! ПНХ ОТСЮДА, ЖАЛКИЙ МАГЛ!", "ДОББИ ПЕРЕДАЛ {NAME} НОСОК — ТЕПЕРЬ ТЫ СВОБОДЕН ИДТИ НАХУЙ!", "РАСПРЕДЕЛЯЮЩАЯ ШЛЯПА ОТПРАВИЛА {NAME} НАХУЙ В ЧУЛАН ПОД ЛЕСТНИЦЕЙ!"] },
  "star-wars": { ...(ADULT_THEME_FLAVOR["star-wars"] || { good: [], bad: [] }), leave: ["ДАРТ ВЕЙДЕР: ТВОЯ НЕУДАЧА РАЗДРАЖАЕТ МЕНЯ — СЪЕБИСЬ НАХУЙ С ЗВЕЗДЫ СМЕРТИ, {NAME}!", "МАГИСТР ЙОДА: НАХУЙ ИДТИ ТЫ ДОЛЖЕН, {NAME} — СИЛЫ В ТЕБЕ НОЛЬ!", "ИМПЕРАТОР: ВЫБРОСИТЬ ЭТОГО КОСОГО ШТУРМОВИКА {NAME} НАХУЙ В РЕАКТОР!", "ЧУБАККА РЫЧИТ: АРРРГХ!! (ПЕРЕВОД: ПНХ С «ТЫСЯЧЕЛЕТНЕГО СОКОЛА», {NAME}!)"] },
  "witcher": { ...(ADULT_THEME_FLAVOR["witcher"] || { good: [], bad: [] }), leave: ["ГЕРАЛЬТ: ЗАРАЗА, {NAME}, СЪЕБИСЬ НАХУЙ В КАЭР МОРХЕН И НЕ МЕШАЙ ОХОТЕ!", "ЛЮТИК: Я СПОЮ БАЛЛАДУ О ТОМ, КАК {NAME} ПОЗОРНО ПОШЁЛ НАХУЙ С АРЕНЫ!", "ЙЕННИФЭР: ТЕЛЕПОРТИРУЮ ЭТОГО БЕЗДАРЯ {NAME} НАХУЙ В ВЫГРЕБНУЮ ЯМУ!", "КРАСНОЛЮДЫ: ПНХ ИЗ ТРАКТИРА, {NAME} — У ТЕБЯ ДАЖЕ ЧЕКАННОЙ МОНЕТЫ НЕТ!"] },
  "stalker": { ...(ADULT_THEME_FLAVOR["stalker"] || { good: [], bad: [] }), leave: ["СИДОРОВИЧ: НУ ВСЁ, {NAME}, ПНХ ИЗ БУНКЕРА — ТАКИХ ОТМЫЧЕК Я НЕ ДЕРЖУ!", "БАНДИТЫ: СЪЕБИСЬ НАХУЙ ЗА ПЕРИМЕТР, ЛОШАРА {NAME} — ЗОНА ТЕБЯ НЕ ПРИНЯЛА!", "ВЫБРОС НАКРЫЛ БЕЗДАРЯ {NAME} — ВАЛИ НАХУЙ НА КОРДОН, КРИВОРУКИЙ!", "ДОЛГ И СВОБОДА ЕДИНОГЛАСНО ПОСЛАЛИ {NAME} НАХУЙ ИЗ ЗОНЫ!"] },
  "cs-go": { ...(ADULT_THEME_FLAVOR["cs-go"] || { good: [], bad: [] }), leave: ["ВОТЭКИК ПРОШЁЛ УСПЕШНО! {NAME} ВЫЛЕТЕЛ НАХУЙ С СЕРВЕРА ЗА РАКОВАНИЕ!", "VAC-БАН ЗА КРИВЫЕ РУКИ! СЪЕБИСЬ НАХУЙ В СИЛЬВЕР-1, {NAME}!", "ТИММЕЙТЫ: ПНХ С КАТКИ, {NAME}, ТЫ СЛИЛ ВСЕ РАУНДЫ, ЕБЛАН!", "ТЕБЯ ЗАРЕЗАЛИ НА СПАВНЕ, {NAME} — ВАЛИ НАХУЙ В СПЕКТАТОРЫ!"] },
  "dota": { ...(ADULT_THEME_FLAVOR["dota"] || { good: [], bad: [] }), leave: ["ЛИВНУЛ КАК ПОСЛЕДНИЙ РАК! СЪЕБИСЬ НАХУЙ В ЛОУ-ПРИОРИТИ, {NAME}!", "4 РЕПОРТА ЗА ФИД — ПНХ ИЗ ДОТЫ, БЕЗДАРНЫЙ {NAME}!", "ТРОН УПАЛ ИЗ-ЗА ТЕБЯ, ЕБЛАН {NAME} — ВАЛИ НАХУЙ УДАЛЯТЬ ИГРУ!", "ГАБЕН ЛИЧНО ВЫПИСАЛ {NAME} ПУТЁВКУ НАХУЙ НА 2000 MMR!"] },
  "tanks": { ...(ADULT_THEME_FLAVOR["tanks"] || { good: [], bad: [] }), leave: ["АНГАР ЖДЁТ ТЕБЯ, РАК {NAME}! СЪЕБИСЬ НАХУЙ С ПОЛЯ БОЯ!", "РИКОШЕТ В ЖЁЛОБ! ПНХ ИЗ МАТЧА, КРИВОРУКИЙ {NAME}!", "БОЕУКЛАДКА ВЗОРВАЛАСЬ ОТ ПОЗОРА — ВАЛИ НАХУЙ, {NAME}!", "КОМАНДИР: ВЫШВЫРНУТЬ ЭКИПАЖ {NAME} НАХУЙ ИЗ ТАНКА!"] },
  "football": { ...(ADULT_THEME_FLAVOR["football"] || { good: [], bad: [] }), leave: ["КРАСНАЯ КАРТОЧКА, {NAME}! СЪЕБИСЬ НАХУЙ С ПОЛЯ В РАЗДЕВАЛКУ!", "СУДЬЯ: ПНХ С МАТЧА, ЛОШАРА {NAME} — ТЫ ПОЗОР ФУТБОЛА!", "ТРЕНЕР: ЗАМЕНА! УБРАТЬ БЕЗДАРЯ {NAME} НАХУЙ НА СКАМЕЙКУ!", "ФАНАТЫ: ВАЛИ НАХУЙ ИЗ КОМАНДЫ, {NAME}, КРИВОНОГИЙ!"] },
  "hockey": { ...(ADULT_THEME_FLAVOR["hockey"] || { good: [], bad: [] }), leave: ["УДАЛЕНИЕ ДО КОНЦА МАТЧА! СЪЕБИСЬ НАХУЙ НА СКАМЕЙКУ ШТРАФНИКОВ, {NAME}!", "ШАЙБА В ЛИЦО ОТ ПОЗОРА — ПНХ С ПЛОЩАДКИ, {NAME}!", "ТРЕНЕР: ВЫШВЫРНУТЬ {NAME} НАХУЙ ИЗ КОМАНДЫ ЗА ТАКУЮ ИГРУ!", "ВРАТАРЬ: ПРОПУСТИЛ ВСЁ — ВАЛИ НАХУЙ, КРИВОРУКИЙ {NAME}!"] },
  "formula1": { ...(ADULT_THEME_FLAVOR["formula1"] || { good: [], bad: [] }), leave: ["ЧЁРНЫЙ ФЛАГ, {NAME}! СЪЕБИСЬ НАХУЙ В БОКСЫ И НЕ ВЫХОДИ!", "ДВИГАТЕЛЬ СГОРЕЛ ОТ ПОЗОРА — ПНХ С ТРАССЫ, ЛОШАРА {NAME}!", "ДИСКВАЛИФИКАЦИЯ! ВАЛИ НАХУЙ ИЗ ПАДДОКА, БЕЗДАРЬ {NAME}!", "ПИТ-СТОП НАВСЕГДА — ВЫШВЫРНУЛИ {NAME} НАХУЙ ИЗ ЧЕМПИОНАТА!"] },
  "ufc": { ...(ADULT_THEME_FLAVOR["ufc"] || { good: [], bad: [] }), leave: ["РЕФЕРИ ОСТАНАВЛИВАЕТ БОЙ! СЪЕБИСЬ НАХУЙ ИЗ ОКТАГОНА, {NAME}!", "НОКАУТ ПОЗОРом — ПНХ С РИНГА, ЛОШАРА {NAME}!", "САБМИШЕН ОТ УНИЖЕНИЯ! ВАЛИ НАХУЙ В РАЗДЕВАЛКУ, {NAME}!", "ДИСКВАЛИФИКАЦИЯ ЗА КРИВЫЕ УДАРЫ — ВЫШВЫРНУЛИ {NAME} НАХУЙ!"] },
  "boxing": { ...(ADULT_THEME_FLAVOR["boxing"] || { good: [], bad: [] }), leave: ["ПОЛОТЕНЦЕ ВЫЛЕТЕЛО! СЪЕБИСЬ НАХУЙ С РИНГА, {NAME}!", "НОКАУТ В ПЕРВОМ РАУНДЕ ПОЗОРА — ПНХ, ЛОШАРА {NAME}!", "СУДЬЯ: ВАЛИ НАХУЙ В УГОЛ, БЕЗДАРЬ {NAME} — БОЙ ОКОНЧЕН!", "ТРЕНЕР: ВЫШВЫРНУТЬ {NAME} НАХУЙ ИЗ ЗАЛА ЗА ТАКУЮ РАБОТУ!"] },
  "beer-pub": { ...(ADULT_THEME_FLAVOR["beer-pub"] || { good: [], bad: [] }), leave: ["БАРМЕН: ВСЁ, {NAME}, ХВАТИТ БУХАТЬ — СЪЕБИСЬ НАХУЙ ИЗ БАРА ДОМОЙ!", "ОХРАНА ВЫВЕЛА ПЬЯНОГО РУКОЖОПА {NAME} НАХУЙ НА СВЕЖИЙ ВОЗДУХ!", "ПУСТАЯ КРУЖКА И НОЛЬ МОЗГОВ — ПНХ ИЗ ПАБА, {NAME}, ЛОШАРА!", "СЧЁТ ОПЛАЧЕН, А ТЫ ПОСЛАН НАХУЙ — СКАТЕРТЬЮ ДОРОГА, {NAME}!"] },
  "casino": { ...(ADULT_THEME_FLAVOR["casino"] || { good: [], bad: [] }), leave: ["ТЫ ПРОИГРАЛ ВСЁ ДО ТРУСОВ, {NAME} — ОХРАНА, ВЫШВЫРНИТЕ ЕГО НАХУЙ ИЗ КАЗИНО!", "ФИШКИ КОНЧИЛИСЬ, ЕБЛАН! СЪЕБИСЬ НАХУЙ ОТ СТОЛА, НЕУДАЧНИК {NAME}!", "КРУПЬЕ: СТАВОК БОЛЬШЕ НЕТ ДЛЯ ЛОШАРЫ {NAME} — ПНХ НА УЛИЦУ!", "БАНКРОТ И ПОЗОРНИК {NAME} ОТПРАВЛЯЕТСЯ НАХУЙ ПЕШКОМ ДОМОЙ!"] },
  "russia": { ...(ADULT_THEME_FLAVOR["russia"] || { good: [], bad: [] }), leave: ["ВСЁ, {NAME}, НАИГРАЛСЯ — ДАВАЙ, ДО СВИДАНИЯ, ПНХ С ДОРОЖКИ!", "МЕДВЕДЬ УКАЗАЛ ТЕБЕ НА ВЫХОД, {NAME} — ВАЛИ НАХУЙ В БЕРЛОГУ!", "С ТАКИМИ РУКАМИ ТОЛЬКО В ЛАПТУ ИГРАТЬ — СЪЕБИСЬ НАХУЙ, {NAME}!", "ПОЗОР НА ВСЮ ДЕРЕВНЮ! ПРОВАЛИВАЙ НАХУЙ, {NAME}, БЕЗДАРЬ!"] },
  "kuban": { ...(ADULT_THEME_FLAVOR["kuban"] || { good: [], bad: [] }), leave: ["НЕ ЛЮБО, {NAME}! ВЫГНАЛИ НАХУЙ СО СТАНИЦЫ ЗА ТАКОЙ ПОЗОР!", "КАЗАКИ ДАЛИ ПИНКА ПОД ЗАД — СЪЕБИСЬ НАХУЙ С КУБАНИ, {NAME}!", "ВАЛИ НАХУЙ В ОГОРОД ПУГАЛОМ РАБОТАТЬ, КРИВОРУКИЙ {NAME}!", "ПНХ С ХУТОРА, {NAME} — ДАЖЕ КАРТОШКУ ТЕБЕ ДОВЕРИТЬ НЕЛЬЗЯ!"] },
  "matrix": { ...(ADULT_THEME_FLAVOR["matrix"] || { good: [], bad: [] }), leave: ["АГЕНТ СМИТ: МИСТЕР {NAME}, ВЫ УДАЛЕНЫ ИЗ МАТРИЦЫ НАХУЙ!", "НЕО: СЪЕБИСЬ В РЕАЛЬНОСТЬ, {NAME} — ТЫ НЕ ИЗБРАННЫЙ, ТЫ ЛОШАРА!", "СИСТЕМА ВЫДАЛА ОШИБКУ: {NAME} ВЫШВЫРНУТ НАХУЙ ИЗ СИМУЛЯЦИИ!", "МОРОФЕУС: КРАСНАЯ ТАБЛЕТКА БЫЛА ДЛЯ ТЕБЯ ЯДОМ — ПНХ, {NAME}!"] },
  "disco": { ...(ADULT_THEME_FLAVOR["disco"] || { good: [], bad: [] }), leave: ["ДИДЖЕЙ ВЫКЛЮЧИЛ МУЗЫКУ! СЪЕБИСЬ НАХУЙ С ТАНЦПОЛА, {NAME}!", "ЗЕРКАЛЬНЫЙ ШАР РАЗБИЛСЯ ОТ ПОЗОРА — ПНХ, ЛОШАРА {NAME}!", "ОХРАНА: ВЫШВЫРНУТЬ ЭТОГО БЕЗДАРЯ {NAME} НАХУЙ ИЗ КЛУБА!", "ВАЛИ НАХУЙ, {NAME} — ТВОИ ДВИЖЕНИЯ ОСКОРБЛЯЮТ ДИСКО!"] },
  "rock-concert": { ...(ADULT_THEME_FLAVOR["rock-concert"] || { good: [], bad: [] }), leave: ["ФАЛЬШИВАЯ НОТА! СЪЕБИСЬ НАХУЙ СО СЦЕНЫ, {NAME}!", "ЗРИТЕЛИ ЗАКИДАЛИ БУТЫЛКАМИ — ПНХ, ЛОШАРА {NAME}!", "УСИЛИТЕЛЬ СГОРЕЛ ОТ ТВОЕГО ПОЗОРА — ВАЛИ НАХУЙ ИЗ ЗАЛА, {NAME}!", "РОК-Н-РОЛЛ МЁРТВ, КАК И ТВОЯ КАРЬЕРА — СЪЕБИСЬ НАХУЙ, {NAME}!"] },
  "retro-80s": { ...(ADULT_THEME_FLAVOR["retro-80s"] || { good: [], bad: [] }), leave: ["ПЛЁНКУ ЗАЖЕВАЛО! СЪЕБИСЬ НАХУЙ В ПРОШЛОЕ, {NAME}!", "НЕОН ПОГАС ОТ СТЫДА — ПНХ, ЛОШАРА {NAME}!", "VHS-КАССЕТА СТИРАЕТ ТЕБЯ НАХУЙ ИЗ ИСТОРИИ, {NAME}!", "ВАЛИ НАХУЙ В 80-Е, {NAME} — ТАМ ТВОЁ МЕСТО!"] },
  "western": { ...(ADULT_THEME_FLAVOR["western"] || { good: [], bad: [] }), leave: ["ОСЕЧКА, КОВБОЙ! СЪЕБИСЬ НАХУЙ ИЗ САЛУНА, {NAME}!", "ШЕРИФ: ВЫШВЫРНУТЬ ЭТОГО ЛОШАРУ {NAME} НАХУЙ В ПЫЛЬ!", "РОЗЫСК ОБЪЯВЛЕН — ВАЛИ НАХУЙ ИЗ ГОРОДА, БЕЗДАРЬ {NAME}!", "ПНХ НА ДИКИЙ ЗАПАД, {NAME} — ТАМ ТЕБЯ ЖДЁТ ВИШЕЛИЦА!"] },
  "samurai": { ...(ADULT_THEME_FLAVOR["samurai"] || { good: [], bad: [] }), leave: ["СЭППУКУ ДЛЯ ТЕБЯ, {NAME}! СЪЕБИСЬ НАХУЙ С ЧЕСТЬЮ!", "МЕЧ ВЫПАЛ ИЗ КРИВЫХ РУК — ПНХ, ЛОШАРА {NAME}!", "КЛАН ОТРЕКАЕТСЯ ОТ ТЕБЯ НАХУЙ — ВАЛИ, БЕЗДАРЬ {NAME}!", "ПОЗОР НА ВЕСЬ РОД — СЪЕБИСЬ НАХУЙ В ИЗГНАНИЕ, {NAME}!"] },
  "vikings": { ...(ADULT_THEME_FLAVOR["vikings"] || { good: [], bad: [] }), leave: ["В ВАЛЬГАЛЛУ ТАКИХ НЕ БЕРУТ! СЪЕБИСЬ НАХУЙ, {NAME}!", "ДРАККАР УТОНУЛ ОТ ПОЗОРА — ПНХ, ЛОШАРА {NAME}!", "ОДИН ОТВЕРНУЛСЯ НАХУЙ — ВАЛИ ИЗ ПЛЕМЕНИ, БЕЗДАРЬ {NAME}!", "БЕРСЕРК В ЯРОСТИ: ВЫШВЫРНУТЬ {NAME} НАХУЙ В МОРЕ!"] },
  "zombies": { ...(ADULT_THEME_FLAVOR["zombies"] || { good: [], bad: [] }), leave: ["МОЗГИ СЪЕДЕНЫ! СЪЕБИСЬ НАХУЙ ОТ ОРДЫ, {NAME}!", "ЗОМБИ-АПОКАЛИПСИС ДЛЯ ЛОШАРЫ {NAME} — ПНХ В МОГИЛУ!", "БЕНЗОПИЛА ЗАГЛОХЛА ОТ ПОЗОРА — ВАЛИ НАХУЙ, БЕЗДАРЬ {NAME}!", "ВЫЖИВАНИЕ ОТМЕНЕНО — СЪЕБИСЬ НАХУЙ, {NAME}!"] },
  "halloween": { ...(ADULT_THEME_FLAVOR["halloween"] || { good: [], bad: [] }), leave: ["ТЫКВА ВМЕСТО ГОЛОВЫ! СЪЕБИСЬ НАХУЙ С ПРАЗДНИКА, {NAME}!", "ПРИВИДЕНИЯ В ШОКЕ ОТ ПОЗОРА — ПНХ, ЛОШАРА {NAME}!", "ВЕДЬМА: ВЫШВЫРНУТЬ {NAME} НАХУЙ В КОТЁЛ!", "КОШЕЛЁК ИЛИ ЖИЗНЬ? НИ ТОГО, НИ ДРУГОГО — ВАЛИ НАХУЙ, {NAME}!"] },
  "new-year": { ...(ADULT_THEME_FLAVOR["new-year"] || { good: [], bad: [] }), leave: ["ДЕД МОРОЗ ОТМЕНИЛ ПОДАРКИ! СЪЕБИСЬ НАХУЙ ИЗ НОВОГО ГОДА, {NAME}!", "ЁЛКА УПАЛА ОТ ПОЗОРА — ПНХ, ЛОШАРА {NAME}!", "ОЛИВЬЕ ПРОКИС — ВАЛИ НАХУЙ СО ПРАЗДНИКА, БЕЗДАРЬ {NAME}!", "СНЕГУРОЧКА: ВЫШВЫРНУТЬ {NAME} НАХУЙ В СУГРОБ!"] },
  "space": { ...(ADULT_THEME_FLAVOR["space"] || { good: [], bad: [] }), leave: ["ХЬЮСТОН, У НАС ПРОБЛЕМА! СЪЕБИСЬ НАХУЙ С ОРБИТЫ, {NAME}!", "КОСМОС НЕ ДЛЯ ЛОШАР — ПНХ, БЕЗДАРЬ {NAME}!", "ГРАВИТАЦИЯ ВЫШВЫРНУЛА {NAME} НАХУЙ В ОТКРЫТЫЙ ВАКУУМ!", "ВАЛИ НАХУЙ НА ЗЕМЛЮ, {NAME} — КОСМОС ТЕБЯ НЕ ПРИНЯЛ!"] },
  "ocean": { ...(ADULT_THEME_FLAVOR["ocean"] || { good: [], bad: [] }), leave: ["ПОШЁЛ НА ДНО! СЪЕБИСЬ НАХУЙ ИЗ ОКЕАНА, {NAME}!", "АКУЛЫ В ШОКЕ ОТ ПОЗОРА — ПНХ, ЛОШАРА {NAME}!", "ТИТАНИК 2.0: ВЫШВЫРНУТЬ {NAME} НАХУЙ ЗА БОРТ!", "ВАЛИ НАХУЙ НА БЕРЕГ, БЕЗДАРЬ {NAME}!"] },
  "jungle": { ...(ADULT_THEME_FLAVOR["jungle"] || { good: [], bad: [] }), leave: ["ТАРЗАН: СЪЕБИСЬ НАХУЙ ИЗ ДЖУНГЛЕЙ, {NAME}!", "ОБЕЗЬЯНЫ КИДАЮТСЯ БАНАНАМИ — ПНХ, ЛОШАРА {NAME}!", "ЛИСТАНЫ ВЫШВЫРНУЛИ {NAME} НАХУЙ В БОЛОТО!", "ВАЛИ НАХУЙ В ЦИВИЛИЗАЦИЮ, БЕЗДАРЬ {NAME}!"] },
  "unicorn": { ...(ADULT_THEME_FLAVOR["unicorn"] || { good: [], bad: [] }), leave: ["ЕДИНОРОГ НАСРАЛ РАДУГОЙ! СЪЕБИСЬ НАХУЙ ИЗ СКАЗКИ, {NAME}!", "МАГИЯ ПОКИНУЛА ЛОШАРУ {NAME} — ПНХ!", "ФЕИ: ВЫШВЫРНУТЬ {NAME} НАХУЙ ИЗ ВОЛШЕБНОГО ЛЕСА!", "ВАЛИ НАХУЙ В РЕАЛЬНОСТЬ, БЕЗДАРЬ {NAME}!"] },
  "kolobok": { ...(ADULT_THEME_FLAVOR["kolobok"] || { good: [], bad: [] }), leave: ["ЛИСА СОЖРАЛА! СЪЕБИСЬ НАХУЙ ИЗ СКАЗКИ, {NAME}!", "КОЛОБОК УКАТИЛСЯ ОТ ПОЗОРА — ПНХ, ЛОШАРА {NAME}!", "БАБУШКА: ВЫШВЫРНУТЬ {NAME} НАХУЙ ИЗ ПЕЧКИ!", "ВАЛИ НАХУЙ ПО ДОРОЖКЕ, БЕЗДАРЬ {NAME}!"] },
  "avatar": { ...(ADULT_THEME_FLAVOR["avatar"] || { good: [], bad: [] }), leave: ["ЭЙВА ОТВЕРНУЛАСЬ! СЪЕБИСЬ НАХУЙ С ПАНДОРЫ, {NAME}!", "НА'ВИ: ПНХ, ЛОШАРА {NAME} — ТЫ НЕ СВОЙ!", "ИКРАН ВЫШВЫРНУЛ {NAME} НАХУЙ С НЕБА!", "ВАЛИ НАХУЙ НА ЗЕМЛЮ, БЕЗДАРЬ {NAME}!"] },
  "zohan": { ...(ADULT_THEME_FLAVOR["zohan"] || { good: [], bad: [] }), leave: ["ЗОХАН: СЪЕБИСЬ НАХУЙ С САЛОНА, {NAME}!", "ХУМУС ПРОКИС ОТ ПОЗОРА — ПНХ, ЛОШАРА {NAME}!", "СТИЛИСТ: ВЫШВЫРНУТЬ {NAME} НАХУЙ ИЗ ПАРИКМАХЕРСКОЙ!", "ВАЛИ НАХУЙ, БЕЗДАРЬ {NAME} — ТЫ НЕ СТИЛЬНЫЙ!"] },
  "neon-dark": { ...(ADULT_THEME_FLAVOR["neon-dark"] || { good: [], bad: [] }), leave: ["НЕОН ПОГАС! СЪЕБИСЬ НАХУЙ ИЗ ТЕМНОТЫ, {NAME}!", "ЛАЗЕРЫ ОТКЛЮЧЕНЫ — ПНХ, ЛОШАРА {NAME}!", "КИБЕР-БЕЗОПАСНОСТЬ: ВЫШВЫРНУТЬ {NAME} НАХУЙ ИЗ СЕТИ!", "ВАЛИ НАХУЙ В ОФФЛАЙН, БЕЗДАРЬ {NAME}!"] },
  "classic-wood": { ...(ADULT_THEME_FLAVOR["classic-wood"] || { good: [], bad: [] }), leave: ["ПАРКЕТ СКРИПИТ ОТ ПОЗОРА! СЪЕБИСЬ НАХУЙ ИЗ ЗАЛА, {NAME}!", "ДЕДЫ В ШОКЕ — ПНХ, ЛОШАРА {NAME}!", "СТАРАЯ ШКОЛА: ВЫШВЫРНУТЬ {NAME} НАХУЙ НА УЛИЦУ!", "ВАЛИ НАХУЙ, БЕЗДАРЬ {NAME} — КЛАССИКА НЕ ДЛЯ ТЕБЯ!"] },
  "luxury-gold": { ...(ADULT_THEME_FLAVOR["luxury-gold"] || { good: [], bad: [] }), leave: ["ЗОЛОТО ПОТЕМНЕЛО! СЪЕБИСЬ НАХУЙ ИЗ VIP-ЛОЖИ, {NAME}!", "ОХРАНА: ПНХ, ЛОШАРА {NAME} — ТЫ НЕ ДОСТОИН!", "ШАМПАНСКОЕ ВЫДОХЛОСЬ — ВЫШВЫРНУТЬ {NAME} НАХУЙ!", "ВАЛИ НАХУЙ В ЭКОНОМ, БЕЗДАРЬ {NAME}!"] },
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

  const pluginCustomPool = React.useMemo(() => {
    const plB = themeId ? PLUGIN_THEMES[themeId]?.banners : undefined;
    if (!plB?.phrases) return undefined;
    if (type === "PLAYER_JOINED" && (plB.phrases as any).welcome?.length) return (plB.phrases as any).welcome;
    if (type === "PLAYER_LEFT" && (plB.phrases as any).farewell?.length) return (plB.phrases as any).farewell;
    return undefined;
  }, [themeId, type]);

  const effectivePool = (safeTone !== "adult" && pluginCustomPool?.length) ? pluginCustomPool : tonePool;

  const toneText = React.useMemo(
    () => (effectivePool && effectivePool.length ? formatPlayerInsult(pickRandomLocal(effectivePool), playerName) : ""),
    [laneKey, type, safeTone, playerName, effectivePool]
  );

  const rosterFallback =
    type === "PLAYER_JOINED"
      ? formatPlayerInsult(pickRandomLocal(TONE_BANNER.standard.PLAYER_JOINED), playerName)
      : type === "PLAYER_LEFT"
      ? formatPlayerInsult(pickRandomLocal(TONE_BANNER.standard.PLAYER_LEFT), playerName)
      : "";
  const title = String(
    (safeTone === "adult" || safeTone === "standard")
      ? (toneText || cfg.text || rosterFallback)
      : (rosterFallback || cfg.text || "")
  );

  const adultFlavor = React.useMemo(() => {
    if (safeTone !== "adult" || !themeId) return "";
    const fl = ADULT_THEME_FLAVOR[themeId] || {
      good: [
        "ЧИСТЫЙ РАЗЪЁБ ОТ {NAME}, БЛЯДЬ! ВСЕ КЕГЛИ В ХЛАМ!",
        "ОХУЕННЫЙ УДАР ОТ {NAME} — ВОТ КАК НАДО ЕБАШИТЬ!",
      ],
      bad: [
        "{NAME} ОБОСРАЛСЯ ПО ПОЛНОЙ — РУКИ РАСТУТ ИЗ ЖОПЫ!",
        "ПОЗОРНЫЙ СЛИВ ОТ {NAME}, ЕБЛАН — ДАЖЕ СЛЕПОЙ ПОПАЛ БЫ!",
      ],
    };
    const isLeave = ["PLAYER_LEFT", "PLAYER_ELIMINATED"].includes(type);
    const isBad = ["FOUL", "GUTTER", "MISS", "SPLIT"].includes(type);
    const defaultLeave = [
      "ПНХ С ДОРОЖКИ, {NAME}! ТВОЙ ПОЗОР ОФИЦИАЛЬНО ЗАКОНЧЕН!",
      "ВАЛИ ОТСЮДА НАХУЙ, {NAME} — БЕЗ ТЕБЯ ВОЗДУХ ЧИЩЕ!",
      "СКАТЕРТЬЮ ДОРОГА В ЖЁЛОБ, {NAME}, КРИВОРУКИЙ ЕБЛАН!",
      "ВСЁ, {NAME}, СЪЕБАЛСЯ С АРЕНЫ — НЕ ПОЗОРЬСЯ БОЛЬШЕ!",
    ];
    const pool = isLeave ? (fl.leave && fl.leave.length ? fl.leave : defaultLeave) : isBad ? fl.bad : fl.good;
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
      if (ctx && ctx.state === "running" && type !== "PLAYER_JOINED") tvSounds.event(type, 0);
    } catch {}
  }, [laneKey, type]);

  // ═══ Яркий тематический Hero-баннер входа/выхода игрока (PLAYER_JOINED / PLAYER_LEFT) ═══
  if (type === "PLAYER_JOINED" || type === "PLAYER_LEFT") {
    const isJoin = type === "PLAYER_JOINED";
    const cleanName = String(playerName || "").trim() || "Игрок";
    const initials = cleanName.slice(0, 2).toUpperCase();
    const themePool =
      (themeId && THEME_EMOJI[themeId]?.[type]) ||
      (themeId && THEME_EMOJI[themeId]?._any) ||
      (isJoin ? ["🎳", "✨", "🔥", "🏆"] : ["👋", "🎳", "✨", "🌟"]);
    const leftIcon = themePool[0] || (isJoin ? "🎉" : "👋");
    const rightIcon = themePool[1] || themePool[0] || "🎳";
    const cornerIcon = themePool[2] || (isJoin ? "⚡" : "💫");
    const statusPill = isJoin
      ? (safeTone === "kids" ? "🎈 НОВЫЙ ДРУГ В ИГРЕ!" : "➕ НОВЫЙ ИГРОК В ИГРЕ")
      : (safeTone === "kids" ? "👋 СПАСИБО ЗА ИГРУ!" : "👋 ИГРОК ЗАВЕРШИЛ ПАРТИЮ");
    const accentColor = themeAccent.border || (isJoin ? "#34d399" : "#38bdf8");
    const glowColor = themeAccent.glow || (isJoin ? "rgba(52,211,153,0.75)" : "rgba(56,189,248,0.75)");

    return (
      <div className="fixed inset-x-0 top-1/2 -translate-y-1/2 z-[165] pointer-events-none flex items-center justify-center px-6 select-none">
        <div
          className={cn(
            `relative tv-fx-enter-${entry} w-full max-w-[min(86vw,1080px)] rounded-[2.2rem] px-8 py-6 md:px-12 md:py-8 bg-slate-950/92 backdrop-blur-xl border-[3px] overflow-hidden`
          )}
          style={{
            borderColor: accentColor,
            boxShadow: `0 0 65px ${glowColor}, 0 24px 64px rgba(0,0,0,0.92), inset 0 0 36px ${glowColor}`,
          }}
        >
          {/* Тематическая градиентная подсветка внутри карточки */}
          <div
            className="absolute inset-0 opacity-25 pointer-events-none"
            style={{
              background: `radial-gradient(circle at 20% 50%, ${accentColor}, transparent 55%), radial-gradient(circle at 85% 50%, ${accentColor}, transparent 60%)`,
            }}
          />

          {/* Верхняя светящаяся полоса */}
          <div
            className="absolute top-0 inset-x-0 h-1.5"
            style={{ background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)` }}
          />

          <div className="relative z-10 flex items-center justify-between gap-6">
            {/* Левый тематический аватар игрока с инициалами */}
            <div className="relative shrink-0 hidden sm:flex items-center justify-center">
              <div
                className="w-20 h-20 md:w-24 md:h-24 rounded-full flex items-center justify-center font-black text-3xl md:text-4xl text-white border-[3px]"
                style={{
                  borderColor: accentColor,
                  background: `radial-gradient(circle at 30% 30%, ${accentColor}, #0f172a 85%)`,
                  boxShadow: `0 0 30px ${glowColor}`,
                }}
              >
                {initials}
              </div>
              <span className="absolute -bottom-1 -right-2 text-3xl md:text-4xl drop-shadow-[0_4px_10px_rgba(0,0,0,0.85)] animate-bounce">
                {cornerIcon}
              </span>
            </div>

            {/* Центральный блок: статус + бейдж темы + крупная фраза */}
            <div className="flex-1 min-w-0 text-center">
              <div className="flex flex-wrap items-center justify-center gap-2.5 mb-2.5">
                <span
                  className="inline-flex items-center gap-2 px-4 py-1 rounded-full text-xs md:text-sm font-black uppercase tracking-[0.2em] text-slate-950 shadow-lg"
                  style={{ backgroundColor: accentColor }}
                >
                  <span>{leftIcon}</span>
                  <span>{statusPill}</span>
                </span>
                {themeAccent.badge && (
                  <span
                    className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-widest border text-white bg-black/55"
                    style={{ borderColor: accentColor }}
                  >
                    {themeAccent.badge}
                  </span>
                )}
              </div>

              <h1
                className="font-black uppercase leading-tight text-white break-words"
                style={{
                  fontSize: title.length > 34
                    ? "clamp(1.45rem, 2.9vw, 3.1rem)"
                    : "clamp(1.85rem, 3.8vw, 4.0rem)",
                  fontFamily: themeBanner.fontFamily,
                  color: themeBanner.color || "#ffffff",
                  textShadow: themeBanner.textShadow || `0 0 28px ${glowColor}, 0 4px 12px rgba(0,0,0,0.95)`,
                  letterSpacing: themeBanner.letterSpacing || "0.02em",
                }}
              >
                {title}
              </h1>
            </div>

            {/* Правый тематический символ с анимацией */}
            <div className="shrink-0 hidden sm:flex flex-col items-center justify-center">
              <span
                className="text-5xl md:text-6xl leading-none drop-shadow-[0_8px_18px_rgba(0,0,0,0.85)] animate-pulse"
              >
                {rightIcon}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (safeTone === "kids") {
    const k = KIDS_ICONS[type] || {
      icons: ["🦄", "🚀", "🦖", "🦸‍♂️"],
      satellites: ["⭐", "✨", "🎈", "🌟", "💫", "🎉"],
      color: "#fbbf24",
      ring: "rgba(251,191,36,0.65)",
      labels: ["СУПЕР!"],
    };
    const isChestReward = ["STRIKE", "SPARE", "DOUBLE", "TRIPLE", "TURKEY", "QUAD", "FIVE_PLUS", "PERFECT"].includes(type);
    const THEME_CHEST_TITLES: Record<string, string[]> = {
      fixies: ["Главный Фиксик 🔧", "Мастер гаечек ⚙️", "Изобретатель дня 💡"],
      kolobok: ["Герой сказки 🥯", "Быстрее Лисы 🦊", "Лесной чемпион 🐻"],
      "lego-classic": ["Мастер-строитель 🧱", "Супер-инженер 👷", "Лего-чемпион 🏆"],
      cosmic: ["Космический капитан 🚀", "Звёздный рейнджер 🌟", "Покоритель галактики 🪐"],
      ocean: ["Повелитель волн 🌊", "Капитан глубин 🐬", "Морской чемпион 🐙"],
      minecraft: ["Алмазный мастер 💎", "Герой кубов ⛏️", "Чемпион сервера 🏆"],
      "kids-pop": ["Радужный герой 🌈", "Друг единорога 🦄", "Звёздный чемпион ⭐"],
      "kids-pop-ultra-v2": ["Волшебник арены ✨", "Супер-звезда 🦄", "Король радуги 🌈"],
      "kids-cartoon": ["Мульт-герой 🐻", "Супер-чемпион 🦁", "Повелитель кеглей 👑"],
      popit: ["Мастер Поп-Ит 🫧", "Супер-щелчок 🎈", "Чемпион антистресса 🌈"],
      labubu: ["Друг Лабубу 🧸", "Плюшевый чемпион 💖", "Звёздный малыш 🌸"],
      futurama: ["Капитан Экспресса 🚀", "Друг Бендера 🤖", "Герой 3000 года 🛸"],
      simpsons: ["Король пончиков 🍩", "Звезда Спрингфилда ⭐", "Супер-скейтер 🛹"],
      marvel: ["Герой Мстителей 🛡️", "Мастер Реактора 🦾", "Повелитель Грома ⚡"],
      "tri-kota": ["Мастер Миу-Миу 🎀", "Друг Котят 🐱", "Чемпион сладостей 🍬"],
      spongebob: ["Шеф Красти Краб 🍔", "Друг Губки Боба 🧽", "Герой Бикини Боттом 🍍"],
    };
    const defaultTitles = [
      "Повелитель кеглей 👑",
      "Звёздный снайпер ⭐",
      "Супер-молния ⚡",
      "Волшебный бросок 🪄",
      "Чемпион дорожки 🏆",
      "Мастер страйков 🚀",
    ];
    const chestPool = (themeId && THEME_CHEST_TITLES[themeId]) || defaultTitles;
    const chestTitle = isChestReward ? pickRandomLocal(chestPool) : "";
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
      <div className="fixed inset-x-0 bottom-[104px] z-[150] pointer-events-none flex justify-center px-6 select-none">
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
            {isChestReward && chestTitle && (
              <div className="mt-2 inline-flex items-center gap-2 px-4 py-1 rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-pink-400 text-slate-950 text-xs md:text-sm font-black uppercase tracking-wider shadow-lg border-2 border-white animate-bounce">
                <span>🎁</span>
                <span>Сундук сюрпризов: {chestTitle}</span>
              </div>
            )}
          </div>

          <span className="tv-kids-side-right text-4xl md:text-5xl leading-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)]">
            {sideRight}
          </span>
        </div>
      </div>
    );
  }


  const visualVariant = React.useMemo(() => Math.floor(Math.random() * 4), [laneKey, type]);
  const defaultVariants: Array<{ className: string; style?: React.CSSProperties }> = [
    {
      className: "rounded-full px-10 py-3.5 bg-slate-950/88 backdrop-blur-md border-2",
      style: { borderColor: themeAccent.border, boxShadow: `0 0 38px ${themeAccent.glow}, 0 12px 40px rgba(0,0,0,0.85)` },
    },
    {
      className: "rounded-xl -skew-x-6 px-10 py-3.5 bg-slate-950/90 backdrop-blur-md border-y-2 border-x-[6px]",
      style: { borderColor: themeAccent.border, boxShadow: `0 0 38px ${themeAccent.glow}, 0 12px 40px rgba(0,0,0,0.85)` },
    },
    {
      className: "rounded-none w-full max-w-[88vw] py-3.5 px-8 bg-gradient-to-r from-transparent via-slate-950/92 to-transparent border-y-2 border-x-0",
      style: { borderColor: themeAccent.border, boxShadow: `0 0 36px ${themeAccent.glow}` },
    },
    {
      className: "rounded-2xl px-9 py-3.5 bg-slate-900/92 backdrop-blur-lg border-2 ring-4 ring-white/15",
      style: { borderColor: themeAccent.border, boxShadow: `0 0 42px ${themeAccent.glow}, 0 14px 42px rgba(0,0,0,0.88)` },
    },
  ];
  const themeVisualPool = (themeId && THEME_VISUAL_VARIANTS[themeId]) || defaultVariants;
  const activeVisual = themeVisualPool[visualVariant % themeVisualPool.length];

  return (
    <div className="fixed inset-x-0 bottom-[104px] z-[150] pointer-events-none flex flex-col items-center justify-end px-6 select-none">
      <div
        className={cn(
          `relative tv-fx-enter-${entry} text-center max-w-[88vw]`,
          activeVisual.className
        )}
        style={activeVisual.style}
      >
        {visualVariant === 0 && (
          <>
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full animate-ping" style={{ backgroundColor: themeAccent.border }} />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full animate-ping" style={{ backgroundColor: themeAccent.border }} />
          </>
        )}
        {safeTone === "adult" && quality >= 2 && emojiSet.length > 0 && (
          <div className="flex justify-center gap-3 mb-1 text-2xl md:text-3xl leading-none select-none">
            {emojiSet.slice(0, 5).map((em, idx) => (
              <span key={idx} className="animate-bounce" style={{ animationDelay: `${idx * 0.08}s` }}>{em}</span>
            ))}
          </div>
        )}
        {(() => {
          const plMascots: any[] = (themeId && (PLUGIN_THEMES[themeId] as any)?.mascots) || [];
          const avatarMascots = plMascots.filter((m: any) => m && m.avatar);
          if (avatarMascots.length === 0) return null;
          const isBadShot = ["FOUL", "GUTTER", "MISS", "SPLIT"].includes(type);
          const goodNames = ["Симка", "Нолик", "Папус", "Мася", "Дедус", "Файер", "Игрек", "Верта", "Чёрная Мамба", "Хаттори Ханзо", "Пэй Мэй", "Гого Юбари", "Фрай", "Лила", "Бендер", "Профессор", "Эми", "Нибблер", "Гомер", "Мардж", "Барт", "Лиза", "Мэгги", "Барни", "Клоун Красти", "Железный человек", "Капитан Америка", "Тор", "Халк", "Человек-паук", "Чёрная Пантера", "Карамелька", "Коржик", "Папа Кот", "Мама Кисуля", "Лапочка", "Гоня", "Губка Боб", "Патрик", "Мистер Крабс", "Сэнди", "Гэри", "Комментатор", "Капитан Лиги", "Рекордсмен 300", "ТВ-Оператор"];
          const badNames = ["О-Рен Ишии", "Элли Драйвер", "Билл", "Бадд", "Зойдберг", "Киф", "Гермес", "Запп Бранниган", "Нельсон", "Фландерс", "Мистер Бёрнс", "Дэдпул", "Доктор Стрэндж", "Чёрная Вдова", "Грут", "Компот", "Сажик", "Планктон", "Сквидвард", "Летучий Голландец", "Главный Судья", "Аналитик", "Тренер Про-Лиги", "Ведущая Студии"];
          const filtered = avatarMascots.filter((m: any) => (isBadShot ? badNames : goodNames).includes(m.name));
          const pool = filtered.length > 0 ? filtered : avatarMascots;
          const actor = pool[Math.floor(Math.random() * pool.length)];
          return (
            <div className="flex flex-col items-center gap-1 mb-2">
              <img
                src={actor.avatar}
                alt={actor.name || ""}
                className="w-14 h-14 md:w-16 md:h-16 rounded-full border-2 border-cyan-300 bg-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.8)] animate-bounce"
                draggable={false}
              />
              {actor.name && (
                <span className="text-[9px] font-black uppercase text-cyan-200">
                  {actor.name}{actor.role ? ` · ${actor.role}` : ""}
                </span>
              )}
            </div>
          );
        })()}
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

// ─── Авторегистрация баннеров, эмодзи и акцентов из плагинов src/themes/ ───
for (const [id, pl] of Object.entries(PLUGIN_THEMES)) {
  if (pl.banners) {
    THEME_ACCENT_META[id] = {
      border: pl.banners.border || "#38bdf8",
      glow: pl.banners.glow || "rgba(56,189,248,0.65)",
      anim: pl.banners.anim || "spark",
      badge: pl.banners.badge || `${pl.emoji} ${pl.name.toUpperCase()}`,
    };
    if (pl.banners.emojis) {
      THEME_EMOJI[id] = pl.banners.emojis as Record<string, string[]>;
    }
  }
}
