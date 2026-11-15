# BoWSys — Спецификация рекламных материалов для TV-панели

**Версия:** 1.0 · **Дата:** 2026-11-14 · **Целевая версия BoWSys:** 5.12.1+

## 1. Назначение

Реклама встраивается в TV-панель во время простоя (`lane.status === "free"`) и в режиме ожидания (`tvMode === "sleep"`). В активной игре (`status === "busy"`) реклама **не показывается** — не мешать.

## 2. Форматы

**Video (rich-контент):**
- MP4 (H.264 Main/Baseline) — приоритет
- WebM (VP9) — опционально
- GIF — только короткое (≤3 сек)

**CSS-шаблоны (простые, генерируемые объявления):**
- text_fade — крупный текст с fade-in/out
- text_slide — текст, выезжающий с края
- countdown — обратный отсчёт
- qr_promo — QR-изображение + текст + CTA
- logo_kenburns — медленный zoom логотипа + текст

## 3. Технические требования (Video)

- Соотношение сторон: 16:9 обязательно
- Разрешение: 1920x1080 (приоритет), минимум 1280x720
- Frame rate: 24-30 fps
- Длительность: 5-15 сек (рекоменд. 10)
- Размер файла: ≤ 20 МБ
- Bitrate: ≤ 8 Mbps
- Звук: отсутствует (autoplay с audio блокируется браузером TV)
- Кодек: H.264 Main/Baseline, VP9

## 4. Safe Zones (безопасные зоны)

- Top-right 300x100 px — резерв под метку «Реклама» / логотип клуба (автоматически)
- Bottom 120 px — резерв под CTA / QR
- Основной контент — 80% центральной области (1536x864 при 1080p)

## 5. Текст

- Минимальный размер: 24 px при 1080p (читаемость с 5-7 м)
- Контраст текста к фону: ≥ 4.5:1 (WCAG AA)
- Максимум 7 слов на экран, 2 строки
- Без тонких шрифтов (light/thin)

## 6. Движение и фотосенситивность

ЗАПРЕЩЕНО:
- Мерцание > 3 раз/сек
- Полноэкранные белые/красные вспышки
- Переходы < 100 мс
- Стробоскоп

РАЗРЕШЕНО:
- Fade in/out 300-800 мс
- Slide 300-500 мс
- Ken Burns zoom 0.3-0.8x за 10 сек
- Пульсация 0.5-2 Гц на небольших элементах

## 7. Content Policy

Запрещено: медицинские/финансовые обещания без дисклеймера, табак, алкоголь >15%, азартные игры (кроме собственных акций клуба), политика, обнажённость.

Рекомендуется: указывать срок акции, условия («до 18:00», «при предъявлении карты»), QR на лендинг.

## 8. Метаданные (data/ads/ads.json)

Каждое объявление — объект с полями:

- id (string) — уникальный, генерируется автоматически
- name (string) — отображается в админке
- ad_type — "video" | "css_template"
- filename (string|null) — имя файла в data/ads/ (для video)
- mime (string) — MIME-тип
- kind — "video" | "image" | "css"
- size (int) — размер в байтах
- duration_sec (float) — длительность показа
- priority (int) — порядок в плейлисте
- enabled (bool) — включено
- target — "idle" | "sleep" | "both"
- schedule — {"from": "00:00", "to": "23:59", "days": [1..7]}
- css_template (object|null) — {template, params} для CSS
- created_at, updated_at (float) — timestamp

## 9. CSS-шаблоны — JSON-спека

Каждый шаблон — объект {template: string, params: object}. Рендерится TV через AdPlayer.tsx (src/modules/TvPanel/AdPlayer.tsx).

### 9.1. text_fade

Параметры: text, subtext, bg, fg. Duration: 8 сек.

    {"template": "text_fade", "duration_sec": 8, "params": {"text": "Скидка 20%", "subtext": "На игру до 18:00", "bg": "#0039A6", "fg": "#FFD700"}}

### 9.2. text_slide

Параметры: text, bg, fg, direction (left|right). Duration: 8 сек.

    {"template": "text_slide", "duration_sec": 8, "params": {"text": "Пицца в подарок", "bg": "#1a1a1a", "fg": "#ff6b6b", "direction": "left"}}

### 9.3. countdown

Параметры: title, from_sec, bg, fg. Duration: 10 сек.

    {"template": "countdown", "duration_sec": 10, "params": {"title": "До конца акции", "from_sec": 10, "bg": "#000", "fg": "#ff0000"}}

### 9.4. qr_promo

Параметры: text, qr_image (URL), bg, fg. Duration: 12 сек.

    {"template": "qr_promo", "duration_sec": 12, "params": {"text": "Забронируй дорожку", "qr_image": "https://example.com/qr.png", "bg": "#1a5a2e", "fg": "#fff"}}

Требование: QR сгенерировать заранее (qrencode -o qr.png "https://...") и положить в data/ads/. Шаблон встраивает img.

### 9.5. logo_kenburns

Параметры: text, subtext, logo (URL), bg, fg. Duration: 10 сек.

    {"template": "logo_kenburns", "duration_sec": 10, "params": {"text": "Наш новый клуб", "subtext": "Открытие 1 декабря", "logo": "https://.../logo.png", "bg": "#000", "fg": "#fff"}}

## 10. Режимы показа

- idle: lane.status === "free". Каждые idleIntervalSec (30) — 1 ad. Между — обычный idle show.
- sleep: tvMode === "sleep". Непрерывный loop по playlist.
- busy: lane.status === "busy". НЕ показывается.

## 11. Метка «Реклама»

В правом верхнем углу всегда отображается полупрозрачная плашка «Реклама» / «AD». Автоматически, не в контенте.

## 12. Quality tiers

- q1: только CSS-шаблоны (без видео)
- q2: video 720p, GIF
- q3: video 1080p, все CSS
- q4: + Ken Burns / parallax
- q5: + плавные переходы

## 13. Чек-лист перед загрузкой

- 16:9, ≥ 1280x720
- 5-15 сек, ≤ 20 МБ
- Без звука
- Нет мерцания > 3 Гц
- Текст ≥ 24 px, контраст ≥ 4.5:1
- CTA (если есть) в нижних 120 px
- Метка «Реклама» не перекрыта
