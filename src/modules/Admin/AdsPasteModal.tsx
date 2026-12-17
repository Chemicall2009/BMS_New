// AD_BUILDER_FX_V2: logo branding, expanded transitions and effects, live preview 16:9

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
const LOGO_STORAGE_KEY = "bowsys:ad_builder_logo_v1";

type Ad = {

  id: string; name: string; ad_type: string;

  url?: string | null; raw_url?: string | null;

  duration_sec: number; enabled: boolean;

  target: "idle" | "sleep" | "both"; kind?: string; size?: number;

};

const QR_API = "/api/qr?size=340x340&data=";

const BUILDER_THEMES = [

  { id: "neon", label: "Неон Майами", bg: "linear-gradient(135deg, #190826 0%, #7928ca 50%, #ff2a85 100%)", accent: "#00f0ff", text: "#ffffff" },

  { id: "gold", label: "VIP Золото", bg: "radial-gradient(circle at top, #291c06 0%, #090704 100%)", accent: "#fbbf24", text: "#fef3c7" },

  { id: "fire", label: "Горячая акция", bg: "linear-gradient(135deg, #7f1d1d 0%, #ea580c 100%)", accent: "#fde047", text: "#ffffff" },

  { id: "sport", label: "Спорт / Кубань", bg: "linear-gradient(135deg, #064e3b 0%, #15803d 100%)", accent: "#facc15", text: "#ffffff" },

  { id: "cyber", label: "Киберпанк", bg: "linear-gradient(135deg, #020617 0%, #0f172a 100%)", accent: "#22d3ee", text: "#f8fafc" },

  { id: "party", label: "День рождения", bg: "linear-gradient(135deg, #4c0519 0%, #be185d 50%, #7e22ce 100%)", accent: "#fde047", text: "#ffffff" },

  { id: "kids", label: "Детский праздник", bg: "linear-gradient(135deg, #0284c7 0%, #38bdf8 55%, #facc15 100%)", accent: "#fef08a", text: "#0f172a" },

  { id: "clean", label: "Светлый минимал", bg: "linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)", accent: "#2563eb", text: "#0f172a" },

];

const TRANSITIONS = [

  { id: "slideUp", label: "Выезд снизу" },

  { id: "zoomIn", label: "Зум камеры" },

  { id: "slideSide", label: "Вылет сбоку" },

  { id: "flipIn", label: "3D-разворот" },

  { id: "bounceIn", label: "Упругий отскок" },

  { id: "fadeIn", label: "Мягкий фейд" },
  { id: "blurIn", label: "Киношный blur" },
  { id: "elasticIn", label: "Эластичный вход" },
  { id: "dropIn", label: "Падение сверху" },

];

const FX_MODES = [

  { id: "particles", label: "✨ Частицы" },

  { id: "rays", label: "🌟 Лучи" },

  { id: "confetti", label: "🎉 Конфетти" },

  { id: "rings", label: "💫 Кольца" },

  { id: "sweep", label: "⚡ Световой блик" },
  { id: "aurora", label: "🌌 Северное сияние" },
  { id: "scanlines", label: "📺 Ретро scanlines" },
  { id: "pulse", label: "💓 Пульсирующий glow" },
  { id: "meteor", label: "☄️ Метеоры" },
  { id: "none", label: "🚀 Без FX (60 FPS)" },

];

const QUICK_PRESETS = [

  { label: "🔥 2-й час в подарок", badge: "Акция клуба", title: "2-й ЧАС ИГРЫ В ПОДАРОК!", sub: "При бронировании дорожки от 2 часов в будние дни", footer: "Промокод: STRIKE · Подробности на ресепшн", qr: "", theme: "neon", transition: "zoomIn", fx: "particles" },

  { label: "🍕 Комбо на баре", badge: "Вкусно и быстро", title: "ПИЦЦА + НАПИТКИ К ДОРОЖКЕ", sub: "Большая пепперони и 2 литра лимонада со скидкой 25%", footer: "Закажите у официанта или по QR-меню", qr: "", theme: "fire", transition: "bounceIn", fx: "sweep" },

  { label: "🎂 День рождения", badge: "Праздник в клубе", title: "СКИДКА 20% ИМЕНИННИКАМ!", sub: "Поздравление на большом экране ТВ и десерт в подарок", footer: "Действует 3 дня до и после дня рождения", qr: "", theme: "party", transition: "flipIn", fx: "confetti" },

  { label: "🏆 Ночной турнир", badge: "Каждую пятницу", title: "ОТКРЫТЫЙ ТУРНИР ПО БОУЛИНГУ", sub: "Главный приз — сертификат на 5 часов игры и кубок клуба", footer: "Старт в 21:00 · Запись у администратора", qr: "", theme: "gold", transition: "slideSide", fx: "rays" },

  { label: "👶 Семейный день", badge: "Для всей семьи", title: "ЛЁГКИЕ ШАРЫ ДЛЯ ЮНЫХ ЧЕМПИОНОВ!", sub: "Лёгкие шары от 6 фунтов и специальный детский тариф до 17:00", footer: "Идеально для отдыха с детьми", qr: "", theme: "kids", transition: "bounceIn", fx: "confetti" },

  { label: "📱 QR-меню бара", badge: "Онлайн-заказ", title: "СКАНИРУЙ QR — ЗАКАЗЫВАЙ К ДОРОЖКЕ", sub: "Напитки, закуски и горячие блюда без очереди на баре", footer: "Наведите камеру смартфона на код", qr: "https://bowsys.local", theme: "cyber", transition: "slideUp", fx: "rings" },

  { label: "⚡ Счастливые часы", badge: "Спецтариф", title: "СЧАСТЛИВЫЕ ЧАСЫ: -30% НА ИГРУ", sub: "С понедельника по четверг с 12:00 до 16:00", footer: "Успейте забронировать свободную дорожку", qr: "", theme: "sport", transition: "zoomIn", fx: "sweep" },

  { label: "💎 VIP-карта гостя", badge: "Программа лояльности", title: "КЭШБЭК 15% НА КАЖДУЮ ИГРУ", sub: "Оформите карту клуба за 1 минуту и копите бонусные часы", footer: "Спросите карту у администратора", qr: "", theme: "clean", transition: "fadeIn", fx: "particles" },

  // Дополнительные рекламные сценарии для боулинг-клуба
  { label: "🎳 Миссия: Страйк", badge: "Челлендж дорожки", title: "СМОЖЕШЬ ВЫБИТЬ 3 СТРАЙКА?", sub: "Брось вызов друзьям и докажи, кто сегодня чемпион", footer: "Спроси администратора о призе за челлендж", qr: "", theme: "cyber", transition: "zoomIn", fx: "rays" },
  { label: "👑 Король дорожки", badge: "Турнирный вызов", title: "КТО СЕГОДНЯ КОРОЛЬ ДОРОЖКИ?", sub: "Покажи лучший результат вечера — пусть все увидят твой рекорд", footer: "Результаты и правила у администратора", qr: "", theme: "gold", transition: "flipIn", fx: "sweep" },
  { label: "🎁 Сюрприз гостю", badge: "Подарок от клуба", title: "У ТЕБЯ ЕСТЬ ШАНС НА СЮРПРИЗ!", sub: "Уточни у администратора, какие подарки доступны сегодня", footer: "Хорошая игра — ещё лучше настроение", qr: "", theme: "party", transition: "bounceIn", fx: "confetti" },
  { label: "🍔 Голодный страйк", badge: "Перерыв со вкусом", title: "СТРАЙК — И ПЕРЕКУС!", sub: "Попробуй меню бара: горячие закуски, пицца и напитки", footer: "Закажи прямо к своей дорожке", qr: "", theme: "fire", transition: "slideSide", fx: "sweep" },
  { label: "🥤 Освежись", badge: "Бар рядом", title: "ТВОЙ НАПИТОК УЖЕ ЖДЁТ", sub: "Выбери любимый напиток и продолжай игру с комфортом", footer: "Меню и заказ — у официанта", qr: "", theme: "neon", transition: "slideUp", fx: "particles" },
  { label: "📸 Фото на память", badge: "Сохрани момент", title: "ВАШ ВЕЧЕР — ВАША ИСТОРИЯ", sub: "Сделайте командное фото и сохраните эмоции этого вечера", footer: "Отметьте клуб в соцсетях", qr: "", theme: "party", transition: "zoomIn", fx: "confetti" },
  { label: "💥 Битва друзей", badge: "Дружеский баттл", title: "КТО ПОБЕДИТ В ВАШЕЙ КОМАНДЕ?", sub: "Поставьте дружеский спор на кон — победитель выбирает следующий заказ", footer: "Главное — играйте и веселитесь", qr: "", theme: "sport", transition: "bounceIn", fx: "rays" },
  { label: "🎯 Точность мастера", badge: "Проверь меткость", title: "НЕ СИЛА — А ТОЧНОСТЬ!", sub: "Собери серию точных бросков и прокачай свой стиль", footer: "Попробуй новый игровой челлендж", qr: "", theme: "cyber", transition: "zoomIn", fx: "rings" },
  { label: "🌈 Детский праздник", badge: "Яркие эмоции", title: "ПРАЗДНИК, КОТОРЫЙ ЗАПОМНИТСЯ!", sub: "Боулинг, веселье и отличное настроение для всей компании", footer: "Узнай варианты детских праздников у администратора", qr: "", theme: "kids", transition: "bounceIn", fx: "confetti" },
  { label: "🧸 Для маленьких игроков", badge: "Играем всей семьёй", title: "МАЛЕНЬКИЕ ШАРЫ — БОЛЬШИЕ ЭМОЦИИ!", sub: "Поможем подобрать шар и правила для начинающих игроков", footer: "Семейный отдых начинается здесь", qr: "", theme: "kids", transition: "slideUp", fx: "particles" },
  { label: "🎉 Корпоратив", badge: "Команда вне офиса", title: "СОБЕРИ КОМАНДУ НА БОУЛИНГ!", sub: "Неформальное общение, командные игры и яркий вечер", footer: "Пакеты для компаний — у менеджера клуба", qr: "", theme: "gold", transition: "flipIn", fx: "rays" },
  { label: "💌 Забронируй заранее", badge: "Планируй свой вечер", title: "ЛУЧШИЕ ДОРОЖКИ ЖДУТ ТЕБЯ!", sub: "Планируй встречу заранее — выбери удобное время", footer: "Бронирование на ресепшн или по QR", qr: "https://bowsys.local", theme: "clean", transition: "fadeIn", fx: "sweep" },
  { label: "⏰ Время играть", badge: "Не откладывай", title: "СЕЙЧАС — САМОЕ ВРЕМЯ ДЛЯ БОУЛИНГА!", sub: "Позови друзей, выбери дорожку и начни игру", footer: "Уточни свободные дорожки у администратора", qr: "", theme: "neon", transition: "zoomIn", fx: "rings" },
  { label: "🌙 Вечерний вайб", badge: "Вечер начинается", title: "ОТКЛЮЧИ РУТИНУ. ВКЛЮЧИ БОУЛИНГ.", sub: "Музыка, свет, компания и эмоции — всё для твоего вечера", footer: "Зови друзей — встречаемся в клубе", qr: "", theme: "cyber", transition: "slideSide", fx: "rays" },
  { label: "🪩 Party Mode", badge: "Вечеринка включена", title: "LET'S PLAY. LET'S PARTY!", sub: "Больше музыки, больше эмоций, больше страйков", footer: "Узнай о вечерних программах клуба", qr: "", theme: "party", transition: "flipIn", fx: "confetti" },
  { label: "🏅 Рекорд вечера", badge: "Лови свой рекорд", title: "ТВОЙ ЛИЧНЫЙ РЕКОРД — НАЧИНАЕТСЯ СЕЙЧАС", sub: "Сравни результаты, улучшай игру и удивляй друзей", footer: "Веди счёт и стремись к максимуму", qr: "", theme: "sport", transition: "zoomIn", fx: "sweep" },
  { label: "🧑‍🎓 Новичкам", badge: "Первый раз?", title: "НИКОГДА НЕ ИГРАЛ? САМЕ ВРЕМЯ!", sub: "Правила простые — эмоции настоящие. Научим за пару минут", footer: "Обратись к персоналу, мы поможем начать", qr: "", theme: "clean", transition: "fadeIn", fx: "particles" },
  { label: "💑 Свидание", badge: "Идея для двоих", title: "НЕОБЫЧНОЕ СВИДАНИЕ? ПОПРОБУЙ БОУЛИНГ!", sub: "Соревнование, смех и повод стать ближе", footer: "Забронируйте дорожку для вашего вечера", qr: "", theme: "party", transition: "slideUp", fx: "rings" },
  { label: "👯 Девичник", badge: "Время подруг", title: "ДЕВИЧНИК С ЯРКИМИ ЭМОЦИЯМИ!", sub: "Собирай подруг — игра, фото и праздничное настроение", footer: "Узнай о специальных предложениях клуба", qr: "", theme: "neon", transition: "bounceIn", fx: "confetti" },
  { label: "🎊 Мальчишник", badge: "Последний бросок?", title: "МАЛЬЧИШНИК НА ПОЛНУЮ!", sub: "Боулинг, дружеский турнир и весёлые воспоминания", footer: "Организуй компанию — детали у менеджера", qr: "", theme: "cyber", transition: "flipIn", fx: "rays" },
  { label: "📲 Подписка на клуб", badge: "Будь на связи", title: "НОВОСТИ, АКЦИИ И ТУРНИРЫ — В ТВОЁМ ТЕЛЕФОНЕ", sub: "Подпишись, чтобы не пропустить новые события и предложения", footer: "Сканируй QR-код и присоединяйся", qr: "https://bowsys.local", theme: "cyber", transition: "slideSide", fx: "sweep" },
  { label: "🎟️ Сертификат", badge: "Подарок с эмоциями", title: "ПОДАРИ НЕ ВЕЩЬ — ПОДАРИ ВЕЧЕР!", sub: "Сертификат на боулинг — отличный подарок друзьям и близким", footer: "Сертификаты доступны у администратора", qr: "", theme: "gold", transition: "zoomIn", fx: "particles" },
  { label: "🥳 Поздравление", badge: "Ваш праздник в эфире", title: "СЕГОДНЯ ВЫ — ЗВЁЗДЫ ДОРОЖКИ!", sub: "Празднуйте, играйте и пусть каждый бросок будет удачным", footer: "Закажите персональное поздравление у администратора", qr: "", theme: "party", transition: "bounceIn", fx: "confetti" },
  { label: "🧾 QR-оплата / заказ", badge: "Быстро и удобно", title: "ЗАКАЗ В ПАРУ КАСАНИЙ", sub: "Сканируй код, чтобы перейти к меню, заказу или оплате", footer: "QR-код ведёт на сервис клуба", qr: "https://bowsys.local", theme: "clean", transition: "fadeIn", fx: "sweep" },
  { label: "⚡ Финальный фрейм", badge: "Последний бросок", title: "ЗАКРОЙ ИГРУ КРАСИВО!", sub: "Собери команду и сыграй ещё один незабываемый фрейм", footer: "Продолжить игру? Спроси на ресепшн", qr: "", theme: "fire", transition: "zoomIn", fx: "rays" },
  { label: "🏆 Турнир: регистрация", badge: "Участие открыто", title: "ГОТОВ БОРОТЬСЯ ЗА ПОБЕДУ?", sub: "Регистрируйся на ближайший турнир клуба", footer: "Дата, формат и призы — у организатора", qr: "", theme: "sport", transition: "flipIn", fx: "sweep" },
  { label: "🍟 Перерыв с друзьями", badge: "Время подкрепиться", title: "ПЕРЕЗАРЯДКА МЕЖДУ ФРЕЙМАМИ", sub: "Закажи закуски и напитки, не теряя праздничного настроения", footer: "Меню бара — у официанта", qr: "", theme: "fire", transition: "slideUp", fx: "particles" },
  { label: "🧊 Ледяной эффект", badge: "Cool down", title: "ОХЛАДИСЬ. ПЕРЕЗАРЯДИСЬ. ИГРАЙ!", sub: "Освежающие напитки и комфортный отдых между играми", footer: "Спроси ассортимент бара", qr: "", theme: "cyber", transition: "fadeIn", fx: "rings" },
  { label: "🌟 Отзыв гостя", badge: "Нам важна обратная связь", title: "ПОНРАВИЛОСЬ? РАССКАЖИ!", sub: "Поделись впечатлениями — твой отзыв помогает клубу становиться лучше", footer: "Сканируй QR-код для отзыва", qr: "https://bowsys.local", theme: "gold", transition: "slideSide", fx: "particles" },
  { label: "🎮 Игровой режим", badge: "Level up", title: "ПРОКАЧАЙ СВОЮ ИГРУ!", sub: "Новые цели, новые рекорды, новые эмоции — каждый фрейм", footer: "Выбери свой челлендж сегодня", qr: "", theme: "cyber", transition: "zoomIn", fx: "rings" },
  { label: "💫 Спасибо за игру", badge: "До новых встреч", title: "СПАСИБО, ЧТО ИГРАЕШЬ С НАМИ!", sub: "Пусть этот вечер останется в памяти ярким — возвращайся снова", footer: "До встречи на дорожках!", qr: "", theme: "neon", transition: "fadeIn", fx: "particles" },
  { label: "🛎️ Помощь на дорожке", badge: "Нужна помощь?", title: "МЫ РЯДОМ — ПОМОЖЕМ!", sub: "Если нужна помощь с игрой, обувью или заказом — сообщи персоналу", footer: "Позови администратора или официанта", qr: "", theme: "clean", transition: "slideUp", fx: "sweep" },
  { label: "📣 Открытие / событие", badge: "Событие клуба", title: "СЕГОДНЯ В КЛУБЕ ОСОБЕННО!", sub: "Следи за событиями, тематическими вечерами и специальными программами", footer: "Актуальная программа — у администратора", qr: "", theme: "party", transition: "flipIn", fx: "confetti" },
  { label: "🕹️ Аркадный вайб", badge: "Retro game", title: "INSERT COIN. ROLL BALL. HAVE FUN.", sub: "Твой игровой вечер — твои правила", footer: "Выбирай дорожку и стартуй", qr: "", theme: "cyber", transition: "bounceIn", fx: "rays" },
  { label: "🍿 Попкорн / закуски", badge: "Snack time", title: "СМОТРИ, ИГРАЙ, ПЕРЕКУСИ!", sub: "Добавь к игре любимые закуски и напитки", footer: "Закажи в баре", qr: "", theme: "fire", transition: "slideSide", fx: "sweep" },
  { label: "🎇 Новый сезон", badge: "Новый сезон — новые цели", title: "НОВЫЙ СЕЗОН. НОВЫЙ РЕКОРД.", sub: "Начни сезон с яркой игры и новых побед", footer: "Запишись на турнир или приходи играть", qr: "", theme: "sport", transition: "zoomIn", fx: "rays" },
  { label: "🎄 Праздничный режим", badge: "Сезонное оформление", title: "ПРАЗДНИК В КЛУБЕ!", sub: "Подарки, тематические активности и атмосфера для всей компании", footer: "Узнай праздничную программу", qr: "", theme: "party", transition: "bounceIn", fx: "confetti" },
  { label: "🚀 Быстрый CTA", badge: "Действуй сейчас", title: "НЕ ПРОСТО СМОТРИ — ИГРАЙ!", sub: "Бронируй, заказывай, участвуй — выбери свой следующий шаг", footer: "Обратись к администратору", qr: "", theme: "neon", transition: "zoomIn", fx: "sweep" },
];

const EXAMPLES = [

  {

    label: "Таймер акции", emoji: "⏱️",

    html: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>

*{box-sizing:border-box;margin:0;padding:0}

body{background:#0a0a0a;color:#ff3a1a;font-family:'Arial Black',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;overflow:hidden;text-align:center}

#n{font-size:clamp(160px,28vw,460px);line-height:1;font-variant-numeric:tabular-nums;animation:pulse 1s ease-in-out infinite}

p{font-size:clamp(24px,3.5vw,56px);color:#fff;font-weight:700;margin-top:2vh}

@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}

</style></head><body><div id="n">10</div><p>Счастливые часы на баре · Скидка 20%</p>

<script>let n=10;const el=document.getElementById('n');setInterval(()=>{n=(n>0?n-1:10);el.textContent=n;},1000);<\/script></body></html>`,

  },

  {

    label: "Неон Страйк", emoji: "🎳",

    html: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>

*{box-sizing:border-box;margin:0;padding:0}

body{background:radial-gradient(circle,#1e1b4b,#020617);color:#fff;font-family:'Arial Black',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;overflow:hidden;text-align:center}

h1{font-size:clamp(64px,12vw,190px);color:#38bdf8;text-shadow:0 0 30px rgba(56,189,248,0.8);animation:zoom .9s ease-out both}

p{font-size:clamp(24px,3.5vw,52px);margin-top:2vh;color:#fde047}

@keyframes zoom{from{opacity:0;transform:scale(0.8)}to{opacity:1;transform:none}}

</style></head><body><h1>ВЫБЕЙ 3 СТРАЙКА!</h1><p>Получи фирменный коктейль от бармена</p></body></html>`,

  },

];


function encodeBuilderState(state: any): string {
  try {
    const bytes = new TextEncoder().encode(JSON.stringify(state));
    let bin = "";
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return `<!-- BOWSYS_BUILDER_STATE:${btoa(bin)} -->`;
  } catch { return ""; }
}
function extractBuilderState(rawHtml: string): any | null {
  const m = rawHtml.match(/<!--\s*BOWSYS_BUILDER_STATE:([A-Za-z0-9+/=]+)\s*-->/);
  if (!m) return null;
  try {
    const bin = atob(m[1]);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch { return null; }
}

function buildBannerHtml(opts: {

  badge: string; title: string; subtitle: string; footer: string;

  qrUrl: string; themeId: string; transition: string; fx: string;
  logoData: string; logoPosition: string; logoScale: number;

}): string {

  const th = BUILDER_THEMES.find((x) => x.id === opts.themeId) || BUILDER_THEMES[0];

  const esc = (s: string) =>

    String(s || "")

      .replace(/&/g, "&amp;")

      .replace(/</g, "&lt;")

      .replace(/>/g, "&gt;")

      .replace(/"/g, "&quot;");

  const isLight = th.id === "clean" || th.id === "kids";

  const badgeBg = th.id === "kids" ? "#0f172a" : th.accent;

  const badgeColor = th.id === "kids" ? "#fde047" : isLight ? "#fff" : "#090d16";

  const qrImg = opts.qrUrl.trim()

    ? `<div class="qr-box"><img src="${QR_API}${encodeURIComponent(opts.qrUrl.trim())}" alt="QR"/><span>Сканируй</span></div>`

    : "";

  const logoPos: Record<string, string> = { "top-left": "top:3.5%;left:4%", "top-right": "top:10.5%;right:4%", "bottom-left": "bottom:3.5%;left:4%", "bottom-right": "bottom:3.5%;right:4%" };
  const logoHtml = opts.logoData ? `<div class="brand-logo" style="${logoPos[opts.logoPosition] || logoPos["top-right"]};width:${Math.max(6,Math.min(24,opts.logoScale))}vw"><img src="${opts.logoData}" alt="Logo"/></div>` : "";

  let fxHtml = "";

  let fxCss = "";

  if (opts.fx === "particles") {

    const dots = Array.from({ length: 18 }).map((_, i) =>

      `<span class="pt" style="left:${(i * 19) % 96 + 2}%;top:${(i * 29) % 90 + 5}%;animation-delay:${(i % 6) * 0.4}s;width:${8 + (i % 3) * 6}px;height:${8 + (i % 3) * 6}px"></span>`

    ).join("");

    fxHtml = `<div class="fx-layer">${dots}</div>`;

    fxCss = `.pt{position:absolute;border-radius:50%;background:${th.accent};opacity:0.45;animation:ptFloat 4s ease-in-out infinite alternate}

@keyframes ptFloat{0%{transform:translateY(0) scale(0.8)}100%{transform:translateY(-35px) scale(1.25)}}`;

  } else if (opts.fx === "rays") {

    fxHtml = `<div class="fx-rays"></div>`;

    fxCss = `.fx-rays{position:absolute;left:50%;top:50%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;background:conic-gradient(from 0deg,transparent 0 12deg,${th.accent}22 12deg 18deg,transparent 18deg 36deg);animation:raysSpin 22s linear infinite;pointer-events:none}

@keyframes raysSpin{to{transform:rotate(360deg)}}`;

  } else if (opts.fx === "confetti") {

    const colors = ["#fbbf24", "#f43f5e", "#38bdf8", "#34d399", "#a855f7"];

    const pieces = Array.from({ length: 24 }).map((_, i) =>

      `<i class="cf" style="left:${(i * 4.2) % 98}%;background:${colors[i % colors.length]};animation-delay:${(i % 8) * 0.25}s;animation-duration:${2.6 + (i % 4) * 0.4}s"></i>`

    ).join("");

    fxHtml = `<div class="fx-layer">${pieces}</div>`;

    fxCss = `.cf{position:absolute;top:-5%;width:12px;height:20px;border-radius:3px;animation:cfFall linear infinite}

@keyframes cfFall{0%{transform:translateY(0) rotate(0deg);opacity:1}100%{transform:translateY(112vh) rotate(540deg);opacity:0.2}}`;

  } else if (opts.fx === "rings") {

    fxHtml = `<div class="fx-ring r1"></div><div class="fx-ring r2"></div>`;

    fxCss = `.fx-ring{position:absolute;left:50%;top:50%;width:44vmin;height:44vmin;margin:-22vmin 0 0 -22vmin;border-radius:50%;border:3px solid ${th.accent}55;animation:ringPulse 3.6s ease-out infinite;pointer-events:none}

.fx-ring.r2{animation-delay:1.8s}

@keyframes ringPulse{0%{transform:scale(0.4);opacity:0.9}100%{transform:scale(2.6);opacity:0}}`;

  } else if (opts.fx === "sweep") {

    fxHtml = `<div class="fx-sweep"></div>`;

    fxCss = `.fx-sweep{position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,0.22) 50%,transparent 65%);animation:sweepMove 3.2s ease-in-out infinite;pointer-events:none}

@keyframes sweepMove{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}`;

  } else if (opts.fx === "aurora") {
    fxHtml = `<div class="aurora a1"></div><div class="aurora a2"></div><div class="aurora a3"></div>`;
    fxCss = `.aurora{position:absolute;width:85vw;height:75vh;border-radius:50%;pointer-events:none;will-change:transform,opacity;animation:auroraDrift 12s ease-in-out infinite alternate}.a1{background:radial-gradient(circle,rgba(34,211,238,.28) 0%,transparent 68%);left:-15%;top:-20%}.a2{background:radial-gradient(circle,rgba(168,85,247,.26) 0%,transparent 68%);right:-15%;top:5%;animation-delay:-4s}.a3{background:radial-gradient(circle,${th.accent}33 0%,transparent 68%);left:20%;bottom:-30%;animation-delay:-8s}@keyframes auroraDrift{from{transform:translate3d(-4%,0,0) rotate(-8deg) scale(.9)}to{transform:translate3d(8%,7%,0) rotate(12deg) scale(1.2)}}`;
  } else if (opts.fx === "scanlines") {
    fxHtml = `<div class="scanlines"></div>`;
    fxCss = `.scanlines{position:absolute;inset:0;background:repeating-linear-gradient(to bottom,transparent 0 3px,rgba(0,0,0,.13) 4px 5px);opacity:.32;animation:scan 8s linear infinite;pointer-events:none}@keyframes scan{to{background-position:0 20px}}`;
  } else if (opts.fx === "pulse") {
    fxHtml = `<div class="pulse-glow"></div>`;
    fxCss = `.pulse-glow{position:absolute;inset:5%;border:2px solid ${th.accent}66;border-radius:40px;box-shadow:0 0 45px ${th.accent}33,inset 0 0 45px ${th.accent}22;animation:glowPulse 2.8s ease-in-out infinite;pointer-events:none}@keyframes glowPulse{0%,100%{opacity:.35;transform:scale(.985)}50%{opacity:.9;transform:scale(1.015)}}`;
  } else if (opts.fx === "meteor") {
    const meteors = Array.from({length:8}).map((_,i)=>`<i class="meteor" style="left:${8+i*12}%;top:${(i*17)%65}%;animation-delay:${i*.65}s"></i>`).join("");
    fxHtml = `<div class="fx-layer">${meteors}</div>`;
    fxCss = `.meteor{position:absolute;width:100px;height:2px;background:linear-gradient(90deg,${th.accent},transparent);transform:rotate(-25deg);animation:meteorMove 3.5s linear infinite;opacity:0}@keyframes meteorMove{0%{transform:translate(-120px,-30px) rotate(-25deg);opacity:0}10%{opacity:.85}85%{opacity:.65}100%{transform:translate(65vw,30vh) rotate(-25deg);opacity:0}}`;
  }

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>

*{box-sizing:border-box;margin:0;padding:0}

body{background:${th.bg};color:${th.text};font-family:'Segoe UI',Roboto,'Arial Black',sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;overflow:hidden;padding:6vh 7vw;position:relative}

.fx-layer{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:1}

${fxCss}

.brand-logo{position:absolute;z-index:4;max-width:24vw;max-height:18vh;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 4px 12px rgba(0,0,0,.35));pointer-events:none}.brand-logo img{max-width:100%;max-height:18vh;object-fit:contain}

.wrap{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:5vw;width:100%;max-width:1620px;animation:tr-${opts.transition} 0.85s cubic-bezier(.2,1.25,.4,1) both}

.main{flex:1;min-width:0;text-align:${opts.qrUrl.trim() ? "left" : "center"}}

.badge{display:inline-block;padding:1vh 2.2vw;border-radius:999px;background:${badgeBg};color:${badgeColor};font-weight:900;font-size:clamp(16px,2vw,30px);text-transform:uppercase;letter-spacing:0.12em;margin-bottom:3vh}

h1{font-size:clamp(54px,8.2vw,144px);font-weight:900;line-height:0.98;letter-spacing:-0.02em;text-transform:uppercase}

.sub{font-size:clamp(24px,3.1vw,46px);font-weight:700;margin-top:3vh;opacity:0.92;line-height:1.25}

.foot{margin-top:4vh;font-size:clamp(20px,2.4vw,38px);font-weight:900;color:${th.id === "kids" ? "#0f172a" : th.accent};letter-spacing:0.04em}

.qr-box{flex-shrink:0;background:#fff;padding:20px;border-radius:28px;box-shadow:0 20px 50px rgba(0,0,0,0.4);display:flex;flex-direction:column;align-items:center;gap:12px}

.qr-box img{width:clamp(180px,22vw,340px);height:clamp(180px,22vw,340px);display:block}

.qr-box span{color:#0f172a;font-size:18px;font-weight:900;text-transform:uppercase;letter-spacing:0.1em}

@keyframes tr-slideUp{from{opacity:0;transform:translateY(48px)}to{opacity:1;transform:none}}

@keyframes tr-zoomIn{from{opacity:0;transform:scale(0.78)}to{opacity:1;transform:none}}

@keyframes tr-slideSide{from{opacity:0;transform:translateX(-70px)}to{opacity:1;transform:none}}

@keyframes tr-flipIn{from{opacity:0;transform:perspective(900px) rotateY(-35deg) scale(0.9)}to{opacity:1;transform:none}}

@keyframes tr-bounceIn{0%{opacity:0;transform:scale(0.5)}65%{opacity:1;transform:scale(1.05)}100%{transform:scale(1)}}

@keyframes tr-fadeIn{from{opacity:0}to{opacity:1}}
@keyframes tr-blurIn{from{opacity:0;transform:scale(1.04)}to{opacity:1;transform:none}}
@keyframes tr-elasticIn{0%{opacity:0;transform:scale(.5)}65%{opacity:1;transform:scale(1.08)}85%{transform:scale(.96)}100%{transform:scale(1)}}
@keyframes tr-dropIn{from{opacity:0;transform:translateY(-70px)}70%{transform:translateY(12px)}to{opacity:1;transform:none}}

</style></head><body>

${fxHtml}
${logoHtml}

<div class="wrap"><div class="main">

${opts.badge.trim() ? `<div class="badge">${esc(opts.badge)}</div>` : ""}

<h1>${esc(opts.title || "ДОБРО ПОЖАЛОВАТЬ!")}</h1>

${opts.subtitle.trim() ? `<div class="sub">${esc(opts.subtitle)}</div>` : ""}

${opts.footer.trim() ? `<div class="foot">${esc(opts.footer)}</div>` : ""}

</div>${qrImg}</div>
${encodeBuilderState(opts)}
</body></html>`;

}

export function AdsPasteModal({

  onClose, initialTab = "builder",

}: {

  onClose: () => void;

  initialTab?: "builder" | "paste" | "list" | "validate" | "settings";

}) {
  const [videoSoundOn, setVideoSoundOn] = React.useState<boolean>(false);
  React.useEffect(() => {
    fetch("/api/ads")
      .then((r) => r.ok ? r.json() : null)
      .then((d) => {
        if (!d) return;
        const st = d.adsSettings || d.settings || {};
        const isOn = st.videoSoundEnabled !== undefined ? Boolean(st.videoSoundEnabled) : Number(st.volume ?? 0) > 0;
        setVideoSoundOn(isOn);
      })
      .catch(() => {});
  }, []);


  const [tab, setTab] = useState<"builder" | "paste" | "list" | "validate" | "settings">(initialTab);

  const [ads, setAds] = useState<Ad[]>([]);

  const [adSearch, setAdSearch] = useState("");
  const [adFilter, setAdFilter] = useState<"all" | "enabled" | "disabled">("all");
  const [batchBusy, setBatchBusy] = useState(false);
  const [presetSearch, setPresetSearch] = useState("");

  const [validationMap, setValidationMap] = useState<Record<string, { errors: number; warnings: number; issues: any[]; loading?: boolean }>>({});

  const [playNowLane, setPlayNowLane] = useState<Record<string, number | null>>({});

  const [previewHtml, setPreviewHtml] = useState<string | null>(null);

  const [previewReplayKey, setPreviewReplayKey] = useState(0);

  const [settings, setSettings] = useState({

    enabled: true, showOnIdle: true, showOnSleep: true,

    idleIntervalSec: 30, sleepIntervalSec: 15, volume: 0,

  });

  const [busy, setBusy] = useState(false);

  const [msg, setMsg] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");

  const [html, setHtml] = useState("");

  const [duration, setDuration] = useState(10);

  const [target, setTarget] = useState<"idle" | "sleep" | "both">("both");

  const savedLogo = useMemo(() => {
    try { return JSON.parse(localStorage.getItem(LOGO_STORAGE_KEY) || "null"); } catch { return null; }
  }, []);
  const [laneCount, setLaneCount] = useState(8);
  const [bBadge, setBBadge] = useState("Акция клуба");

  const [bTitle, setBTitle] = useState("2-й ЧАС ИГРЫ В ПОДАРОК!");

  const [bSub, setBSub] = useState("При бронировании дорожки от 2 часов в будние дни");

  const [bFooter, setBFooter] = useState("Промокод: STRIKE · Подробности на ресепшн");

  const [bQr, setBQr] = useState("");

  const [bTheme, setBTheme] = useState("neon");

  const [bTransition, setBTransition] = useState("zoomIn");

  const [bFx, setBFx] = useState("particles");
  const [bLogoData, setBLogoData] = useState(savedLogo?.logoData || "");
  const [bLogoPosition, setBLogoPosition] = useState(savedLogo?.logoPosition || "top-right");
  const [bLogoScale, setBLogoScale] = useState(savedLogo?.logoScale || 14);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [fileError, setFileError] = useState("");

  const [bulkAds, setBulkAds] = useState<any[]>([]);

  const [bulkSaving, setBulkSaving] = useState(false);

  const taRef = useRef<HTMLTextAreaElement | null>(null);

  const reload = useCallback(async () => {

    try {

      const j = await (await fetch("/api/ads")).json();

      setAds(Array.isArray(j.ads) ? j.ads : []);

      if (j.settings) setSettings((prev) => ({ ...prev, ...j.settings }));

    } catch (e: any) {

      setMsg("Ошибка: " + (e?.message || e));

    }

  }, []);

  useEffect(() => { reload(); }, [reload]);
  useEffect(() => {
    try {
      if (bLogoData) localStorage.setItem(LOGO_STORAGE_KEY, JSON.stringify({ logoData: bLogoData, logoPosition: bLogoPosition, logoScale: bLogoScale }));
      else localStorage.removeItem(LOGO_STORAGE_KEY);
    } catch {}
  }, [bLogoData, bLogoPosition, bLogoScale]);

  useEffect(() => {
    fetch("/api/lanes").then((r) => r.ok ? r.json() : null).then((st) => {
      const n = Array.isArray(st?.lanes) ? st.lanes.length : Number(st?.laneCount || 0);
      if (n > 0) setLaneCount(Math.min(48, n));
    }).catch(() => {});
  }, []);


  function resetForm() {

    setEditingId(null); setName(""); setHtml(""); setDuration(10); setTarget("both");

  }

  function applyPreset(pr: (typeof QUICK_PRESETS)[number]) {

    setBBadge(pr.badge); setBTitle(pr.title); setBSub(pr.sub); setBFooter(pr.footer);

    setBQr(pr.qr); setBTheme(pr.theme); setBTransition(pr.transition); setBFx(pr.fx);

    setPreviewReplayKey((k) => k + 1);

  }

  async function saveHtmlPayload(payloadHtml: string, payloadName: string) {

    if (!payloadHtml.trim()) { setMsg("Пустой контент баннера"); return; }

    setBusy(true); setMsg("");

    try {

      const r = await fetch("/api/ads/paste", {

        method: "POST", headers: { "Content-Type": "application/json" },

        body: JSON.stringify({

          id: editingId || undefined, name: payloadName || "Реклама",

          html: payloadHtml, duration_sec: Math.min(120, Math.max(3, Number(duration) || 10)), target,

        }),

      });

      const j = await r.json();

      if (!r.ok) throw new Error(j?.detail || "save failed");

      setMsg(editingId ? "✅ Обновлено" : "✅ Сохранено — появится на TV в течение 15 сек");

      window.dispatchEvent(new Event("bowsys:ads_update"));

      resetForm();

      await reload();

      setTab("list");

    } catch (e: any) {

      setMsg("❌ " + (e?.message || e));

    } finally { setBusy(false); }

  }

  async function del(id: string) {
    if (!confirm("Удалить рекламный ролик?")) return;
    setBusy(true); setMsg("");
    try {
      const r = await fetch(`/api/ads/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      window.dispatchEvent(new Event("bowsys:ads_update"));
      setMsg("Реклама удалена"); await reload();
    } catch (e: any) { setMsg("❌ Не удалось удалить: " + (e?.message || e)); }
    finally { setBusy(false); }
  }

  async function toggle(ad: Ad) {
    setBusy(true); setMsg("");
    try {
      const r = await fetch(`/api/ads/${encodeURIComponent(ad.id)}`, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !ad.enabled }),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      window.dispatchEvent(new Event("bowsys:ads_update")); await reload();
    } catch (e: any) { setMsg("❌ Не удалось изменить статус: " + (e?.message || e)); }
    finally { setBusy(false); }
  }

  async function bulkSetEnabled(enabled: boolean) {
    const list = ads.filter((ad) => ad.enabled !== enabled);
    if (!list.length || batchBusy) return;
    setBatchBusy(true); setMsg("");
    const failed: string[] = [];
    for (const ad of list) {
      try {
        const r = await fetch(`/api/ads/${encodeURIComponent(ad.id)}`, {
          method: "PUT", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ enabled }),
        });
        if (!r.ok) failed.push(ad.name);
      } catch { failed.push(ad.name); }
    }
    setBatchBusy(false); window.dispatchEvent(new Event("bowsys:ads_update")); await reload();
    setMsg(failed.length ? `⚠️ Обработано; ошибки (${failed.length}): ${failed.join(", ")}` : `✅ ${enabled ? "Включено" : "Выключено"}: ${list.length} роликов`);
  }

  async function edit(ad: Ad) {

    setEditingId(ad.id); setName(ad.name); setDuration(ad.duration_sec); setTarget(ad.target);

    try {
      const r = await fetch(ad.raw_url || `/api/ads/${ad.id}/raw`);
      const rawText = r.ok ? await r.text() : "";
      setHtml(rawText);
      const st = extractBuilderState(rawText);
      if (st) {
        setBBadge(st.badge ?? ""); setBTitle(st.title ?? ad.name);
        setBSub(st.subtitle ?? ""); setBFooter(st.footer ?? "");
        setBQr(st.qrUrl ?? ""); setBTheme(st.themeId || "neon");
        setBTransition(st.transition || "zoomIn"); setBFx(st.fx || "particles");
        if (st.logoData !== undefined) setBLogoData(st.logoData);
        if (st.logoPosition) setBLogoPosition(st.logoPosition);
        if (st.logoScale) setBLogoScale(st.logoScale);
        setPreviewReplayKey((k) => k + 1);
        setTab("builder");
        setMsg(`✏️ Слайд «${ad.name}» открыт в Конструкторе`);
        return;
      }
    } catch { setHtml(""); }
    setTab("paste");

  }

  async function saveSettings() {

    setBusy(true); setMsg("");

    try {

      const r = await fetch("/api/settings/ads", {

        method: "PUT", headers: { "Content-Type": "application/json" },

        body: JSON.stringify(settings),

      });

      if (!r.ok) throw new Error("save failed");

      window.dispatchEvent(new Event("bowsys:ads_update"));

      setMsg("✅ Настройки рекламы сохранены");

    } catch (e: any) {

      setMsg("❌ " + (e?.message || e));

    } finally { setBusy(false); }

  }

  function loadExample(i: number) {

    setHtml(EXAMPLES[i].html);

    if (!name) setName(EXAMPLES[i].label);

    setTimeout(() => taRef.current?.focus(), 50);

  }

  const handleAdFile = async (file: File) => {

    setFileError(""); setBulkAds([]);

    const isVideoFile = /\.(mp4|avi|webm)$/i.test(file.name);
    const maxMb = isVideoFile ? 150 : 5;
    if (file.size > maxMb * 1024 * 1024) {
      setFileError(`Файл слишком большой: ${(file.size / 1024 / 1024).toFixed(2)} MB > ${maxMb} MB`);
      return;
    }

    const fname = file.name.toLowerCase();

    const baseName = file.name.replace(/\.(html?|json|jpe?g|png|webp|mp4|avi|webm)$/i, "");

    if (/\.(mp4|avi|webm)$/i.test(fname)) {
      if (file.size > 150 * 1024 * 1024) {
        setFileError("Видеофайл больше 150 МБ");
        return;
      }
      setBusy(true);
      setFileError("");
      setMsg(fname.endsWith(".avi")
        ? "⏳ Загрузка и конвертация AVI в MP4 для ТВ (может занять 10–30 сек)..."
        : "⏳ Загрузка видеоролика на сервер...");
      try {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("name", (name.trim() && name !== "Реклама" ? name.trim() : baseName) || "Видеоролик");
        fd.append("duration_sec", String(Math.min(300, Math.max(3, Number(duration) || 15))));
        fd.append("target", target || "both");
        const r = await fetch("/api/ads/upload", { method: "POST", body: fd });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.ok) {
          throw new Error(j?.detail || `Ошибка загрузки (HTTP ${r.status})`);
        }
        window.dispatchEvent(new Event("bowsys:ads_update"));
        await reload();
        setTab("list");
        setMsg(`🎬 Видеоролик «${j.ad?.name || baseName}» добавлен в ротацию (${j.ad?.duration_sec || duration} сек)`);
      } catch (e: any) {
        setFileError(e?.message || "Ошибка загрузки видео");
        setMsg("");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (/\.(jpe?g|png|webp)$/i.test(fname)) {

      const reader = new FileReader();

      reader.onload = () => {

        const dataUrl = String(reader.result || "");

        const imgHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>*{margin:0;padding:0;box-sizing:border-box}body{background:#000;height:100vh;overflow:hidden;display:flex;align-items:center;justify-content:center}img{width:100%;height:100%;object-fit:contain;animation:kb 12s ease-in-out infinite alternate}@keyframes kb{0%{transform:scale(1)}100%{transform:scale(1.06)}}</style></head><body><img src="${dataUrl}" alt=""/></body></html>`;

        setEditingId(null); setName(baseName); setHtml(imgHtml); setTarget("both"); setTab("paste");

      };

      reader.readAsDataURL(file);

      return;

    }

    const isJson = fname.endsWith(".json");

    const isHtml = fname.endsWith(".html") || fname.endsWith(".htm");

    if (!isJson && !isHtml) { setFileError("Поддерживаются видео (.mp4, .avi, .webm), картинки (.jpg, .png, .webp), .html и .json"); return; }

    let text = "";

    try { text = await file.text(); }

    catch (e: any) { setFileError(`Не удалось прочитать файл: ${e?.message || e}`); return; }

    if (isHtml) { setEditingId(null); setName(baseName); setHtml(text); setTarget("both"); return; }

    try {

      const parsed = JSON.parse(text);

      const arr: any[] | null = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.ads) ? parsed.ads : null;

      if (arr) {

        const clean = arr

          .filter((a: any) => a && (a.content || a.html))

          .map((a: any) => ({

            name: a.name || `Ad ${Math.random().toString(36).slice(2, 6)}`,

            ad_type: a.ad_type || (a.html ? "html" : "css_template"),

            content: a.content ?? a.html ?? "",

            target: a.target || "both",

            enabled: a.enabled !== false,

          }));

        if (clean.length === 0) { setFileError("В JSON нет ни одного объявления с полем content/html"); return; }

        setBulkAds(clean);

      } else if (parsed && typeof parsed === "object") {

        setEditingId(null); setName(parsed.name || baseName);

        setHtml(parsed.content ?? parsed.html ?? "");

        setTarget((parsed.target || "both") as any);

        if (parsed.duration_sec) setDuration(Number(parsed.duration_sec));

      } else {

        setFileError("JSON должен быть объектом или массивом объявлений");

      }

    } catch (e: any) {

      setFileError(`Невалидный JSON: ${e?.message || e}`);

    }

  };

  const saveBulkAds = async () => {

    if (bulkAds.length === 0 || bulkSaving) return;

    setBulkSaving(true); setFileError("");

    const created: string[] = [];

    const failed: { name: string; err: string }[] = [];

    for (const ad of bulkAds) {

      try {

        const r = await fetch("/api/ads/paste", {

          method: "POST", headers: { "Content-Type": "application/json" },

          body: JSON.stringify({ name: ad.name || "Реклама", html: ad.content ?? ad.html ?? "", duration_sec: Math.min(120, Math.max(3, Number(ad.duration_sec ?? ad.duration) || 10)), target: ["idle", "sleep", "both"].includes(ad.target) ? ad.target : "both" }),

        });

        if (!r.ok) {

          const j = await r.json().catch(() => ({}));

          failed.push({ name: ad.name, err: j?.detail || `HTTP ${r.status}` });

        } else { created.push(ad.name); }

      } catch (e: any) {

        failed.push({ name: ad.name, err: e?.message || "сеть" });

      }

    }

    setBulkSaving(false); setBulkAds([]);

    window.dispatchEvent(new Event("bowsys:ads_update"));

    await reload();

    if (failed.length === 0) { setMsg(`✅ Добавлено ${created.length} объявл.`); setTab("list"); }

    else { setFileError(`Добавлено ${created.length}, ошибок ${failed.length}`); }

  };

  const validateAd = async (adId: string) => {

    setValidationMap((m) => ({ ...m, [adId]: { errors: 0, warnings: 0, issues: [], loading: true } }));

    try {

      const raw = await fetch(`/api/ads/${adId}/raw`).then((r) => r.text());

      const r = await fetch("/api/ads/validate", {

        method: "POST", headers: { "Content-Type": "application/json" },

        body: JSON.stringify({ html: raw }),

      });

      if (!r.ok) throw new Error("HTTP " + r.status);

      const j = await r.json();

      setValidationMap((m) => ({ ...m, [adId]: { errors: j.errors, warnings: j.warnings, issues: j.issues || [] } }));

    } catch (e: any) {

      setValidationMap((m) => ({ ...m, [adId]: { errors: 999, warnings: 0, issues: [{ level: "err", rule: 0, msg: String(e) }] } }));

    }

  };

  const validateAll = async () => {

    for (const a of (ads || []).filter((x) => x.ad_type === "html")) { await validateAd(a.id); }

  };

  const makeTvSafe = async (adId: string) => {

    const ad = (ads || []).find((a) => a.id === adId);

    if (!ad) return;

    try {

      const raw = await fetch(`/api/ads/${adId}/raw`).then((r) => r.text());

      const r = await fetch("/api/ads/tv-safe-html", {

        method: "POST", headers: { "Content-Type": "application/json" },

        body: JSON.stringify({ html: raw }),

      });

      if (!r.ok) throw new Error("HTTP " + r.status);

      const j = await r.json();

      if (!j.ok) throw new Error(j.detail || "transform failed");

      const save = await fetch("/api/ads/paste", {

        method: "POST", headers: { "Content-Type": "application/json" },

        body: JSON.stringify({ id: adId, name: ad.name, html: j.html, duration_sec: Number(ad.duration_sec || 10), target: ad.target || "both" }),

      });

      if (!save.ok) throw new Error("save failed");

      await reload();

      setValidationMap((m) => ({ ...m, [adId]: { errors: j.after?.errors ?? 0, warnings: j.after?.warnings ?? 0, issues: [] } }));

      setMsg(`✅ Оптимизировано для TV: ошибок ${j.after?.errors ?? 0}`);

    } catch (e: any) {

      setMsg("❌ Ошибка TV-safe: " + (e?.message || e));

    }

  };

  const playNow = async (adId: string, laneId: number | null, ad: any) => {

    try {

      const r = await fetch(`/api/ads/${adId}/play-now`, {

        method: "POST", headers: { "Content-Type": "application/json" },

        body: JSON.stringify({ lane_id: laneId, duration_sec: Number(ad?.duration_sec || 10), name: ad?.name }),

      });

      if (!r.ok) throw new Error("HTTP " + r.status);

      setMsg(laneId ? `▶ Запущено на дорожке ${laneId}` : "▶ Запущено на всех ТВ-панелях");

    } catch (e: any) {

      setMsg("❌ Ошибка запуска: " + (e?.message || e));

    }

  };

  const builderPreviewHtml = buildBannerHtml({

    badge: bBadge, title: bTitle, subtitle: bSub, footer: bFooter,

    qrUrl: bQr, themeId: bTheme, transition: bTransition, fx: bFx,
    logoData: bLogoData, logoPosition: bLogoPosition, logoScale: bLogoScale,

  });

  return (

    <div className="fixed inset-0 z-[300] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"

      onClick={() => !busy && onClose()}>

      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-6xl max-h-[94vh] flex flex-col overflow-hidden"

        onClick={(e) => e.stopPropagation()}>

        {/* Header */}

        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">

          <div>

            <h2 className="text-lg font-black uppercase italic tracking-tight text-slate-900">📺 Конструктор и управление рекламой ТВ</h2>

            <p className="text-xs text-slate-500">Готовые шаблоны, спецэффекты, переходы и мгновенный показ на дорожках</p>

          </div>
                            <button
                type="button"
                onClick={async () => {
                  const nextOn = !videoSoundOn;
                  setVideoSoundOn(nextOn);
                  try {
                    const curRes = await fetch("/api/ads");
                    const curJson = curRes.ok ? await curRes.json() : {};
                    const curSt = curJson?.adsSettings || curJson?.settings || {};
                    const nextVol = nextOn ? (Number(curSt.volume || 0) > 0 ? Number(curSt.volume) : 75) : 0;
                    await fetch("/api/settings/ads", {
                      method: "PUT",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ ...curSt, videoSoundEnabled: nextOn, volume: nextVol }),
                    });
                  } catch {}
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider border transition flex items-center gap-1.5 ${
                  videoSoundOn
                    ? "bg-emerald-600 text-white border-emerald-500 shadow-sm"
                    : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
                }`}
                title="Включить или отключить звук у видеороликов на ТВ-панелях"
              >
                {videoSoundOn ? "🔊 Звук видео: ВКЛ" : "🔇 Звук видео: ВЫКЛ"}
              </button>
              <button onClick={onClose} className="size-9 rounded-xl hover:bg-slate-100 text-slate-500 font-bold">✕</button>

        </div>

        {/* Tabs */}

        <div className="flex flex-wrap gap-1 px-5 py-2.5 bg-slate-50 border-b border-slate-100 shrink-0">

          {[

            { id: "builder", label: "🎨 Конструктор" },

            { id: "paste", label: editingId ? "✏️ Редактор HTML" : "🎬 Видео / Фото / HTML" },

            { id: "list", label: `📋 Список (${ads.length})` },

            { id: "validate", label: "🔍 Проверка TV" },

            { id: "settings", label: "⚙️ Настройки" },

          ].map((t) => (

            <button key={t.id} onClick={() => setTab(t.id as any)}

              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all ${tab === t.id ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-200"}`}>

              {t.label}

            </button>

          ))}

          {editingId && (

            <button onClick={resetForm} className="ml-auto px-3 py-2 rounded-xl bg-amber-100 text-amber-700 text-xs font-bold">Отменить правку</button>

          )}

        </div>

        {msg && <div className="mx-5 mt-3 px-3.5 py-2 rounded-xl bg-blue-50 text-blue-800 text-xs font-bold shrink-0">{msg}</div>}

        <div className="flex-1 overflow-y-auto p-5 space-y-4">

          {/* 1. BUILDER */}

          {tab === "builder" && (

            <div className="space-y-4">

              <div>

                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Библиотека шаблонов · {QUICK_PRESETS.length} готовых идей</p>
                  <input value={presetSearch} onChange={(e) => setPresetSearch(e.target.value)} placeholder="Поиск шаблона…" className="w-44 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs outline-none focus:border-blue-400" />
                </div>
                <div className="flex flex-wrap gap-1.5">

                  {QUICK_PRESETS.filter((pr) => pr.label.toLowerCase().includes(presetSearch.toLowerCase()) || pr.title.toLowerCase().includes(presetSearch.toLowerCase()) || pr.badge.toLowerCase().includes(presetSearch.toLowerCase())).map((pr, idx) => (

                    <button key={idx} type="button" onClick={() => applyPreset(pr)}

                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-800 text-xs font-bold transition-all">

                      {pr.label}

                    </button>

                  ))}

                </div>

              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

                <div className="space-y-3">

                  <div className="grid grid-cols-2 gap-3">

                    <div>

                      <label className="text-[10px] font-bold text-slate-500 uppercase">Плашка сверху</label>

                      <input value={bBadge} onChange={(e) => setBBadge(e.target.value)}

                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold" />

                    </div>

                    <div>

                      <label className="text-[10px] font-bold text-slate-500 uppercase">Длительность (сек)</label>

                      <input type="number" min={3} max={120} value={duration}

                        onChange={(e) => setDuration(parseInt(e.target.value) || 10)}

                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold" />

                    </div>

                  </div>

                  <div>

                    <label className="text-[10px] font-bold text-slate-500 uppercase">Главный заголовок</label>

                    <input value={bTitle} onChange={(e) => setBTitle(e.target.value)}

                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-black" />

                  </div>

                  <div>

                    <label className="text-[10px] font-bold text-slate-500 uppercase">Описание акции / текст</label>

                    <input value={bSub} onChange={(e) => setBSub(e.target.value)}

                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />

                  </div>

                  <div>

                    <label className="text-[10px] font-bold text-slate-500 uppercase">Подпись снизу / телефон</label>

                    <input value={bFooter} onChange={(e) => setBFooter(e.target.value)}

                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold" />

                  </div>

                  <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-black text-indigo-700 uppercase">Логотип клуба / брендинг</label>
                      {bLogoData && <button type="button" onClick={() => {setBLogoData(""); if(logoInputRef.current) logoInputRef.current.value="";}} className="text-[10px] font-bold text-rose-600">Удалить логотип</button>}
                    </div>
                    <input ref={logoInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(e) => {
                      const f=e.target.files?.[0]; if(!f) return;
                      if(f.size>2*1024*1024){setMsg("Логотип больше 2 МБ — выбери файл меньшего размера");e.target.value="";return;}
                      const reader=new FileReader();reader.onload=()=>{setBLogoData(String(reader.result||""));setPreviewReplayKey(k=>k+1);};reader.onerror=()=>setMsg("Не удалось прочитать файл логотипа");reader.readAsDataURL(f);
                    }} className="w-full text-xs" />
                    {bLogoData && <div className="flex items-center gap-2"><div className="h-12 w-20 rounded-lg bg-slate-900 flex items-center justify-center p-1"><img src={bLogoData} className="max-w-full max-h-full object-contain" alt="Logo preview"/></div><span className="text-[10px] text-slate-600">Логотип встраивается в HTML и не требует отдельного файла на ТВ.</span></div>}
                    <div className="grid grid-cols-2 gap-2">
                      <select value={bLogoPosition} onChange={(e)=>{setBLogoPosition(e.target.value);setPreviewReplayKey(k=>k+1);}} className="px-2 py-2 rounded-lg border border-indigo-200 bg-white text-xs font-bold">
                        <option value="top-left">Сверху слева</option><option value="top-right">Сверху справа</option><option value="bottom-left">Снизу слева</option><option value="bottom-right">Снизу справа</option>
                      </select>
                      <label className="flex items-center gap-2 text-[10px] font-bold text-slate-600">Размер {bLogoScale}% <input type="range" min="6" max="24" value={bLogoScale} onChange={(e)=>{setBLogoScale(Number(e.target.value));setPreviewReplayKey(k=>k+1);}} className="w-full"/></label>
                    </div>
                  </div>

                  <div>

                    <label className="text-[10px] font-bold text-slate-500 uppercase">QR-ссылка (необяз.)</label>

                    <input value={bQr} onChange={(e) => setBQr(e.target.value)} placeholder="https://..."

                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono" />

                  </div>

                  <div className="grid grid-cols-2 gap-3">

                    <div>

                      <label className="text-[10px] font-bold text-slate-500 uppercase">Анимация появления</label>

                      <select value={bTransition}

                        onChange={(e) => { setBTransition(e.target.value); setPreviewReplayKey((k) => k + 1); }}

                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white">

                        {TRANSITIONS.map((tr) => (<option key={tr.id} value={tr.id}>{tr.label}</option>))}

                      </select>

                    </div>

                    <div>

                      <label className="text-[10px] font-bold text-slate-500 uppercase">Спецэффект фона</label>

                      <select value={bFx}

                        onChange={(e) => { setBFx(e.target.value); setPreviewReplayKey((k) => k + 1); }}

                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white">

                        {FX_MODES.map((fx) => (<option key={fx.id} value={fx.id}>{fx.label}</option>))}

                      </select>

                    </div>

                  </div>

                  <div>

                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1.5">Цветовая тема</label>

                    <div className="grid grid-cols-4 gap-2">

                      {BUILDER_THEMES.map((th) => (

                        <button key={th.id} type="button" onClick={() => setBTheme(th.id)}

                          className={`p-2 rounded-xl border-2 text-left transition-all ${bTheme === th.id ? "border-blue-600 ring-2 ring-blue-200" : "border-slate-200"}`}>

                          <div className="h-4 rounded-md mb-1" style={{ background: th.bg }} />

                          <span className="text-[9px] font-bold text-slate-700">{th.label}</span>

                        </button>

                      ))}

                    </div>

                  </div>

                  <div className="flex gap-2">

                    <select value={target} onChange={(e) => setTarget(e.target.value as any)}

                      className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold">

                      <option value="both">Idle + Sleep</option>

                      <option value="idle">Только Idle</option>

                      <option value="sleep">Только Sleep</option>

                    </select>

                    <button type="button" disabled={busy || !bTitle.trim()}

                      onClick={() => saveHtmlPayload(builderPreviewHtml, bTitle.slice(0, 32))}

                      className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-600/20 disabled:opacity-50">

                      {busy ? "Сохранение..." : "💾 Создать и добавить в ротацию"}

                    </button>

                  </div>

                </div>

                {/* Live preview 16:9 */}

                <div className="space-y-2">

                  <div className="flex items-center justify-between">

                    <p className="text-[10px] font-bold text-slate-500 uppercase">Живое превью на ТВ (16:9)</p>

                    <button type="button" onClick={() => setPreviewReplayKey((k) => k + 1)}

                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[10px] font-black text-slate-700">

                      🔄 Повторить анимацию

                    </button>

                  </div>

                  <div className="rounded-2xl overflow-hidden border-4 border-slate-900 shadow-xl bg-black" style={{ aspectRatio: "16/9" }}>

                    <iframe key={previewReplayKey} srcDoc={builderPreviewHtml}

                      className="w-full h-full border-0" sandbox="allow-scripts" title="builder-preview" />

                  </div>

                </div>

              </div>

            </div>

          )}

          {/* 2. PASTE / FILE */}

          {tab === "paste" && (

            <div className="space-y-3">

              <div className="grid grid-cols-3 gap-3">

                <div>

                  <label className="text-[10px] font-bold text-slate-500 uppercase">Название</label>

                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Акция клуба"

                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />

                </div>

                <div>

                  <label className="text-[10px] font-bold text-slate-500 uppercase">Длительность (сек)</label>

                  <input type="number" min={3} max={120} value={duration}

                    onChange={(e) => setDuration(parseInt(e.target.value) || 10)}

                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />

                </div>

                <div>

                  <label className="text-[10px] font-bold text-slate-500 uppercase">Где показывать</label>

                  <select value={target} onChange={(e) => setTarget(e.target.value as any)}

                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold">

                    <option value="both">Idle + Sleep</option>

                    <option value="idle">Только Idle</option>

                    <option value="sleep">Только Sleep</option>

                  </select>

                </div>

              </div>

              <div className="border-2 border-dashed border-slate-300 rounded-2xl p-4 bg-slate-50/70"

                onDragOver={(e) => e.preventDefault()}

                onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) handleAdFile(f); }}>

                <input ref={fileInputRef} type="file" accept=".mp4,.avi,.webm,.html,.htm,.json,.jpg,.jpeg,.png,.webp" className="hidden"

                  onChange={(e) => { const f = e.target.files?.[0]; if (f) handleAdFile(f); e.target.value = ""; }} />

                <div className="flex items-center justify-between gap-3">

                  <div>

                    <p className="text-xs font-bold text-slate-700">🎬 Загрузить видеоролик (MP4 / AVI), картинку (JPG/PNG/WebP), HTML или JSON</p>

                    <p className="text-[10px] text-slate-400 mt-0.5">Видео MP4 и AVI (до 150 МБ) сразу добавляются в ротацию ТВ; AVI автоматически конвертируется в MP4</p>

                  </div>

                  <button type="button" onClick={() => fileInputRef.current?.click()}

                    className="shrink-0 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-black uppercase">

                    Выбрать файл

                  </button>

                </div>

                {fileError && <p className="mt-2 text-xs font-bold text-rose-600">⚠ {fileError}</p>}

                {bulkAds.length > 0 && (

                  <div className="mt-2 flex items-center justify-between gap-2 p-2 rounded-xl bg-blue-50 border border-blue-200">

                    <span className="text-xs font-bold text-blue-800">📦 Найдено {bulkAds.length} объявл.</span>

                    <button onClick={saveBulkAds} disabled={bulkSaving}

                      className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold disabled:opacity-50">

                      {bulkSaving ? "..." : "Сохранить все"}

                    </button>

                  </div>

                )}

              </div>

              <div>

                <div className="flex items-center justify-between mb-1.5">

                  <label className="text-[10px] font-bold text-slate-500 uppercase">HTML-код баннера</label>

                  <div className="flex gap-1.5">

                    {EXAMPLES.map((ex, i) => (

                      <button key={i} onClick={() => loadExample(i)}

                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[10px] font-bold">

                        {ex.emoji} {ex.label}

                      </button>

                    ))}

                  </div>

                </div>

                <textarea ref={taRef} value={html} onChange={(e) => setHtml(e.target.value)}

                  spellCheck={false} rows={12} placeholder="<!DOCTYPE html>..."

                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono resize-y" />

              </div>

              <div className="flex gap-2">

                <button onClick={() => saveHtmlPayload(html, name)} disabled={busy || !html.trim()}

                  className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider disabled:opacity-50">

                  {busy ? "..." : editingId ? "💾 Обновить" : "💾 Сохранить и показать"}

                </button>

                {html.trim() && (

                  <button type="button" onClick={() => setPreviewHtml(html)}

                    className="px-4 py-3 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 font-bold text-xs">

                    👁 Предпросмотр

                  </button>

                )}

                <button type="button" onClick={() => setHtml("")}

                  className="px-4 py-3 rounded-xl bg-slate-100 text-slate-600 font-bold text-xs">Очистить</button>

              </div>

            </div>

          )}

          {/* 3. LIST */}

          {tab === "list" && (

            <div className="space-y-3">
              <div className="flex flex-wrap gap-2 items-center rounded-xl bg-slate-50 border p-3">
                <input value={adSearch} onChange={(e) => setAdSearch(e.target.value)} placeholder="🔎 Поиск рекламы по названию..." className="flex-1 min-w-[180px] px-3 py-2 rounded-lg border text-sm" />
                <select value={adFilter} onChange={(e) => setAdFilter(e.target.value as typeof adFilter)} className="px-3 py-2 rounded-lg border text-sm">
                  <option value="all">Все статусы</option><option value="enabled">Включённые</option><option value="disabled">Выключенные</option>
                </select>
                <button disabled={batchBusy} onClick={() => bulkSetEnabled(true)} className="px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold disabled:opacity-50">Включить всё</button>
                <button disabled={batchBusy} onClick={() => bulkSetEnabled(false)} className="px-3 py-2 rounded-lg bg-slate-700 text-white text-xs font-bold disabled:opacity-50">Выключить всё</button>
              </div>

              {ads.length === 0 && <p className="text-sm text-slate-400 text-center py-8">Пока нет сохранённых рекламных роликов</p>}

              {ads.filter((ad) => (adSearch.trim() === "" || ad.name.toLowerCase().includes(adSearch.trim().toLowerCase())) && (adFilter === "all" || (adFilter === "enabled" ? ad.enabled : !ad.enabled))).map((ad) => (

                <div key={ad.id}

                  className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl border ${ad.enabled ? "border-slate-200 bg-white shadow-sm" : "border-slate-100 bg-slate-50 opacity-60"}`}>

                  <div className="flex items-center gap-3 min-w-0">

                    <span className="text-xl shrink-0">

                      {ad.ad_type === "html" ? "📄" : ad.ad_type === "css_template" ? "✨" : ad.kind === "video" ? "🎬" : "🖼️"}

                    </span>

                    <div className="min-w-0">

                      <p className="text-sm font-bold text-slate-800 truncate">{ad.name}</p>

                      <p className="text-[10px] text-slate-400">{ad.duration_sec} сек · режим: {ad.target}</p>

                    </div>

                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">

                    <select className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700"

                      value={playNowLane[ad.id] ?? ""}

                      onChange={(e) => setPlayNowLane((m) => ({ ...m, [ad.id]: e.target.value === "" ? null : Number(e.target.value) }))}>

                      <option value="">Все ТВ</option>

                      {Array.from({ length: laneCount }, (_, i) => i + 1).map((n) => (<option key={n} value={n}>Дор. {n}</option>))}

                    </select>

                    <button onClick={() => playNow(ad.id, playNowLane[ad.id] ?? null, ad)}

                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black"

                      title="Показать прямо сейчас на ТВ">📺 На TV</button>

                    {ad.ad_type === "html" && (

                      <button onClick={async () => {

                        const raw = await fetch(ad.raw_url || `/api/ads/${ad.id}/raw`).then((r) => r.text());

                        setPreviewHtml(raw);

                      }} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 text-xs" title="Предпросмотр">👁</button>

                    )}

                    {ad.ad_type === "html" && (

                      <button onClick={() => edit(ad)} className="p-1.5 rounded-lg hover:bg-blue-100 text-blue-600 text-xs" title="Редактировать">✏️</button>

                    )}

                    <button onClick={() => toggle(ad)}

                      className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black ${ad.enabled ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}>

                      {ad.enabled ? "ВКЛ" : "ВЫКЛ"}

                    </button>

                    <button onClick={() => del(ad.id)} className="p-1.5 rounded-lg hover:bg-rose-100 text-rose-500 text-xs" title="Удалить">🗑</button>

                  </div>

                </div>

              ))}

            </div>

          )}

          {/* 4. VALIDATE */}

          {tab === "validate" && (

            <div className="space-y-3">

              <div className="flex items-center justify-between">

                <div>

                  <h3 className="text-sm font-black text-slate-800">Проверка совместимости с ТВ-приставками</h3>

                  <p className="text-[11px] text-slate-400">Автоматическая оптимизация тяжёлых теней, blur и внешних скриптов</p>

                </div>

                <button onClick={validateAll}

                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black">🔍 Проверить все</button>

              </div>

              {(ads || []).filter((a) => a.ad_type === "html").map((ad) => {

                const v = validationMap[ad.id];

                const vc = !v ? "bg-slate-100 text-slate-500"

                  : v.loading ? "bg-slate-100 text-slate-500"

                  : v.errors > 0 ? "bg-rose-100 text-rose-700"

                  : v.warnings > 0 ? "bg-amber-100 text-amber-700"

                  : "bg-emerald-100 text-emerald-700";

                const vlabel = !v ? "не проверено" : v.loading ? "..."

                  : v.errors > 0 ? `❌ ${v.errors}` : v.warnings > 0 ? `⚠️ ${v.warnings}` : "✅ TV-safe";

                return (

                  <div key={ad.id} className="p-3 rounded-2xl border border-slate-200 space-y-2">

                    <div className="flex flex-wrap items-center justify-between gap-2">

                      <div className="flex items-center gap-2 min-w-0">

                        <span className="text-sm font-bold text-slate-800 truncate">{ad.name}</span>

                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${vc}`}>{vlabel}</span>

                      </div>

                      <div className="flex gap-1.5">

                        <button onClick={() => validateAd(ad.id)} disabled={!!v?.loading}

                          className="px-2.5 py-1 rounded-lg bg-blue-100 hover:bg-blue-200 text-xs font-bold text-blue-700 disabled:opacity-50">🔍 Проверить</button>

                        {v && v.errors > 0 && (

                          <button onClick={() => makeTvSafe(ad.id)}

                            className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold">🚀 Исправить под TV</button>

                        )}

                      </div>

                    </div>

                    {v && v.issues.length > 0 && (

                      <div className="text-[10px] font-mono text-slate-500 space-y-0.5">

                        {v.issues.slice(0, 5).map((it: any, i: number) => (

                          <div key={i}>• {it.level === "err" ? "❌" : "⚠️"} [r{it.rule}] {it.msg}</div>

                        ))}

                      </div>

                    )}

                  </div>

                );

              })}

            </div>

          )}

          {/* 5. SETTINGS */}

          {tab === "settings" && (

            <div className="space-y-4 max-w-md">
              <div className="space-y-2 rounded-xl border p-3 bg-slate-50">
                <p className="text-xs font-black uppercase tracking-wide text-slate-500">Управление показом</p>
                {[{key:"enabled",label:"Рекламная система включена"},{key:"showOnIdle",label:"Показывать при Idle"},{key:"showOnSleep",label:"Показывать при Sleep"}].map((item) => (
                  <label key={item.key} className="flex items-center justify-between gap-3 text-sm font-semibold">
                    {item.label}<input type="checkbox" checked={Boolean(settings[item.key as keyof typeof settings])} onChange={(e) => setSettings({ ...settings, [item.key]: e.target.checked })} className="h-4 w-4 accent-blue-600" />
                  </label>
                ))}
              </div>
              <div>

                <label className="text-[10px] font-bold text-slate-500 uppercase">Интервал в Idle (сек)</label>

                <input type="number" min={10} max={300} value={settings.idleIntervalSec}

                  onChange={(e) => setSettings({ ...settings, idleIntervalSec: Math.max(10, parseInt(e.target.value) || 30) })}

                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold" />

              </div>

              <div>

                <label className="text-[10px] font-bold text-slate-500 uppercase">Интервал в Sleep (сек)</label>

                <input type="number" min={5} max={120} value={settings.sleepIntervalSec}

                  onChange={(e) => setSettings({ ...settings, sleepIntervalSec: Math.max(5, parseInt(e.target.value) || 15) })}

                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold" />

              </div>

              <div>

                <div className="flex justify-between items-center mb-1">

                  <label className="text-[10px] font-bold text-slate-500 uppercase">Громкость видеороликов</label>

                  <span className="text-xs font-mono font-black text-blue-600">{settings.volume ?? 0}%</span>

                </div>

                <input type="range" min={0} max={100} step={5} value={settings.volume ?? 0}

                  onChange={(e) => setSettings({ ...settings, volume: parseInt(e.target.value) || 0 })}

                  className="w-full accent-blue-600" />

                <p className="text-[10px] text-slate-400 mt-1">0% = без звука. На ТВ-боксах может потребоваться клик по экрану для активации аудио.</p>

              </div>

              <button onClick={saveSettings} disabled={busy}

                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider disabled:opacity-50">

                {busy ? "..." : "💾 Сохранить настройки рекламы"}

              </button>

            </div>

          )}

        </div>

        {/* Preview modal 16:9 */}

        {previewHtml && (

          <div className="fixed inset-0 z-[350] bg-black/85 flex items-center justify-center p-4" onClick={() => setPreviewHtml(null)}>

            <div className="w-full max-w-4xl space-y-3" onClick={(e) => e.stopPropagation()}>

              <div className="flex items-center justify-between text-white">

                <p className="text-sm font-bold">Предпросмотр на экране ТВ (16:9)</p>

                <button onClick={() => setPreviewHtml(null)} className="px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold">Закрыть ✕</button>

              </div>

              <div className="rounded-2xl overflow-hidden border-4 border-white/20 bg-black" style={{ aspectRatio: "16/9" }}>

                <iframe srcDoc={previewHtml} className="w-full h-full border-0" sandbox="allow-scripts" title="preview-full" />

              </div>

            </div>

          </div>

        )}

      </div>

    </div>

  );

}
