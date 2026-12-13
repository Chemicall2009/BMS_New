# BoWSys — CHANGELOG

## [5.5] — 2026-12-14

### Безопасность и контроль доступа (RBAC)
* **Серверная PIN-авторизация** (`server/modules/auth_manager.py`): перенос сотрудников, ролей и смен из браузерного localStorage на сервер (`data/staff.json`), хеширование PIN-кодов через PBKDF2-HMAC-SHA256, защита от брутфорса и выдача сессионных токенов Bearer.
* **Централизованный RBAC Middleware** (`server/api/fastapi_app.py`): проверка прав доступа (`manageLanes`, `editScores`, `manageShifts`, `manageTvAds`, `managePrices`, `manageSystem`) на критические API-маршруты, маскирование паролей `adultPassword` и `otaPassword` в `GET /api/settings` и WebSocket.
* **UI контроля доступа** (`PinLockModal.tsx`, `StaffManagementModule.tsx`): экран входа по PIN, фильтрация меню по правам роли, переключатель строгого режима и вкладка «📜 Журнал аудита».

### Администрирование и обслуживание БД
* **Безопасная очистка БД и данных** (`POST /api/system/reset-data`): кнопка очистки статистики, кассы, смен, рекордов и дорожек в разделе «Сервер и БД» с обязательным предварительным авто-бэкапом и подтверждением кодовым словом `ОЧИСТИТЬ`.

### Рекламный модуль ТВ-панелей
* **Видеоролики MP4 и AVI** (`ads_manager.py`, `AdsPasteModal.tsx`, `AdPlayer.tsx`): поддержка загрузки видео до 150 МБ, автоматическое транскодирование AVI → MP4 через ffmpeg, авто-определение длительности через ffprobe и мгновенный запуск видео по кнопке «📺 На TV».

### Android TV и оборудование
* **Киоск Android TV** (`android_tv_manager.py`, `kioskBowsys/`): синхронизация пакета `ru.bowsys.kiosk`, маршрутизация `onNewIntent` через ADB и исправление привязки портов.


## [5.12.1] — 2026-11-19

### Добавлено
- **Реклама на TV**: `ads_manager.py`, `AdPlayer.tsx`, `AdsPasteModal.tsx`, HTML/видео/CSS-шаблоны, Ad Studio (`src/modules/ReklamaGen/`), API `/api/ads/*`, спецификация `docs/ads/AD_SPEC.md`.
- **Android TV**: `android_tv_manager.py`, вкладка Equipment → Android TV, ADB discovery/команды/heartbeat/screenshot, API `/api/android-tv/*`.
- **OTA-прошивка**: `firmware_manager.py`, `espota.py`, вкладка Equipment → Прошивка, upload/flash/rollback/GitHub, API `/api/firmware/*`.
- Tournament/order: формат партии (`mode=game`, `games=N`), рейтинг заказа, post-game overlay.
- Per-lane темы: 29 тем, включая football/kuban; обновлённый левый sidebar админки.
- Adaptive/persistent состояние: 2ND sync (read-only), snapshot, order_history.

### Исправлено
- Анти-отскок BD2→BD1 v4: не теряется 2-й бросок.
- Preflight v4: безопасные SKIP-сценарии, работа с `pinsetter_2nd`.
- 2ND_SYNC_V2: не сбрасывать `ball_in_frame` по устаревшему HB.
- Performance: `fsync=false`, throttle snapshot 500 мс, `<lastGame>` recursive strip, OpenCV в `to_thread`.
- 10-й фрейм, game_completed_results, players.name migration.
- `safeTone` и пароль 18+ (`boss1`) — защита от утечек adult-контента.

### FBox / оборудование
- Исправлена привязка FBox к дорожкам: `lane4` больше не отображается как `lane1` (parseInt баг), старые записи `fbox_lane1` удаляются при переносе, static `lanes.json` обновляется.
- Unbind/delete принимают `fbox_laneN` / `laneN` / IP / MAC; delete реально blacklist-ит устройство.
- `SET_LANE` ack обновляет реестр; `desired_lanes` защищает от старого HB во время переназначения.
- Прошивка: `SET_LANE:none` → `unbound`; сборка 6.5.1 обновлена.

### Текущая конфигурация
- Camera mode: `mock` (переключить на `classic` для боевого режима).
- FBox: 6.5.1; FOL отключён; 2ND активный LOW; полярности настраиваются через `SET_POLARITY`.
- Deploy: `PROD_HOST=192.168.2.62`; планируемая боевая сеть `.5/.10...` ещё не применена.

### Известные ограничения
- Реальная камера выключена (`mock`).
- FOL отключён в `config.h`.
- Бинарник 6.5.1 собран, но на плату ещё не залит.
- Часть изменений не закоммичена (`git status`).
