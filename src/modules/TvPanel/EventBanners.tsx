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
  ocean: ["🐬", "🐳", "🐙", "🐠", "🐢", "🦀"],
  cosmic: ["🚀", "🛸", "👽", "🌟", "🪐", "☄️"],
  football: ["⚽", "🥅", "🏆", "🦁", "🐯", "🎉"],
  "royal-gold": ["👑", "🦄", "🏰", "💎", "🐉", "✨"],
  "lego-classic": ["🧱", "🤖", "🚀", "🦖", "🦸‍♂️", "🏆"],
  zohan: ["✂️", "🥤", "🕺", "✨", "🌴", "🦩"],
};

// 18+ — по 6 вариантов на каждое событие (с адресным обращением {NAME} к игроку)
export const TONE_BANNER: Record<string, Record<string, string[]>> = {
  kids: {},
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
  const tonePool = safeTone === "standard" ? undefined : TONE_BANNER[safeTone]?.[type];

  const toneText = React.useMemo(
    () => (tonePool && tonePool.length ? formatPlayerInsult(pickRandomLocal(tonePool), playerName) : ""),
    [laneKey, type, safeTone, playerName]
  );

  const title = safeTone === "adult" ? (toneText || cfg.text) : cfg.text;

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
  const emojiSet: string[] = themeEmojiMap[type] || themeEmojiMap._any || [];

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
        {quality >= 2 && emojiSet.length > 0 && (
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
