> ⚠️ Историческая карта структуры. Актуальный handoff 5.12.1: [HANDOFF.md](HANDOFF.md), изменения: [CHANGELOG.md](CHANGELOG.md).

# BoWSys — полная структура проекта

## 1. Общая архитектура

```
┌─────────────┐  UDP:8888 (события)  ┌─────────────────┐
│             │ ───────────────────▶ │                 │
│  FBox32     │  UDP:8890 (команды)  │  Server         │◀──HTTP/RTSP── Camera
│  (ESP32)    │ ◀─────────────────── │  (FastAPI)      │
│             │  HB каждые 30 с      │                 │
└─────────────┘                       └────────┬────────┘
      │                                        │
      │ Реле: PWR, CYC, 1/2, LAMP              │ WebSocket :3000/ws
      │ Входы: BD1, BD2, FOL, 2ND              │ REST    :3000/api/*
      ▼                                        ▼
  Пинсеттер AMF                       ┌───────────────┐
  Датчики дорожки                     │  Frontend     │
                                      │  React SPA    │
                                      │  /admin /tv/N │
                                      └───────────────┘
```

**Роли:**
- **FBox32** — «руки»: читает датчики, дёргает реле. Локальная защита (таймауты, антидребезг). Не знает про очки.
- **Server** — «мозг»: state machine броска, скоринг, фолы, камера, решения по реле.
- **Frontend** — «лицо»: админка (FrontDesk, Equipment), TV-панель (scoreboard).

---

## 2. Корневая структура

```
/home/rog/BoWSys/
├── server/                    Python backend
├── fbox32/                    ESP32 прошивка
├── src/                       React frontend (исходники)
├── dist/                      React frontend (сборка, раздаётся сервером)
├── tv/                        Vanilla TV (legacy, возможно не используется)
├── data/                      Runtime-данные (настройки, калибровки, снимки)
├── registry/                  Реестр устройств (FBox IP, MAC, lane_id)
├── runtime/logs/              Логи сервера
├── scripts/                   start.sh, stop.sh, deploy.sh
├── frontdesk/                 Опциональный HTML-фронт (legacy)
├── _patch_backups/            Наши патчи (бэкапы перед изменениями)
├── config.yaml (в server/)    Камеры, сеть, порты
└── dist/index.html            SPA
```

---

## 3. Server (`server/`)

### 3.1. Точка входа

| Файл | Отвечает за |
|---|---|
| `server/main.py` | Запуск asyncio-цикла: инициализация StateManager, UDP listener, FastAPI, камеры. Загрузка `config.yaml`. Регистрация всех модулей как singletons. |

### 3.2. API (`server/api/`)

| Файл | Отвечает за |
|---|---|
| `api/fastapi_app.py` | **Главный API**: `/api/lanes/*`, `/api/camera/*`, `/api/settings`, `/api/registry`, `/api/display/lane/{id}`, WebSocket `/ws`, `/api/messages` (TV-объявления), `/api/backups`, `/api/tariffs`, `/api/stats`, `/api/health`. Здесь же — `create_app()` DI-контейнер. |
| `api/ws_api.py` | `WebSocketHub` — реестр подключений, broadcast по lane_id, роль (display/operator/admin). |
| `api/system_api.py` | Роутер `/api/system/*`: мониторинг сервера (CPU/RAM), питание, время, TV-сообщения (`/api/system/tv/messages`). |

### 3.3. Бизнес-логика (`server/modules/`)

#### Ядро броска и состояния

| Файл | Отвечает за |
|---|---|
| `modules/state_manager.py` | **Состояние дорожек**: `lanes[lane_id]` dict. `start_game`, `stop_game`, `record_roll` (вызов скоринга, продвижение фрейма/броска, определение game_completed). `_persist` → `data/lanes_snapshot.json`. |
| `modules/shot_controller.py` | **State machine броска**: `IDLE → BD1_WAIT → BD2_WAIT → GUARD_DOWN → SHOT_READY → IDLE`. Ранний гард (`_early_guard`), окно фола (`foul_pending`), анти-отскок BD2→BD1, решение по реле (`_decide_action`), STRIKE_PULSE/HALF_CYCLE/CYCLE. Обработчик всех FBox-событий (`handle_event`). |
| `modules/protocol.py` | **Константы протокола**: `EVT_BD1_TRIP`, `EVT_BD2_TRIP`, `EVT_SHOT_NOW`, `EVT_FOL_DETECTED`, `EVT_PWR_TIMEOUT`, `CMD_CYCLE`, `CMD_HALF_CYCLE`, `CMD_STRIKE_PULSE` и т.д. `parse_udp_event()` — ASCII-парсер входящих пакетов. `format_command()` — сериализатор. `FBoxEvent` dataclass. |

#### Сеть / UDP

| Файл | Отвечает за |
|---|---|
| `modules/udp_listener.py` | **Приём FBox-событий** (порт 8888). Парсинг HB (включая `did=`, `drops=`), маршрутизация по `shot_controller.handle_event`. Обновляет `pinsetter_2nd` в lane state. |
| `modules/udp_sender.py` | **Отправка команд** FBox (порт 8890): `power_on/off`, `cycle(ip, ms)`, `half_cycle(ip, ms)`, `strike_pulse(ip, ms)`, `set_idle_timeout`, `set_timers`, `get_pins`, `reset`. |
| `modules/registry_manager.py` | **Реестр FBox**: `registry/registry.json` (MAC, IP, ver, lane_id). Auto-discovery через PONG, `SET_LANE`, `SET_SERVER`. |

#### Скоринг и игровая логика

| Файл | Отвечает за |
|---|---|
| `modules/game_rules.py` | **BowlingScorer**: `calculate_frame_scores`, `calculate_total_score`, `is_game_complete`, `get_game_results`, `recalculate_player`. **TournamentTracker**: сессии, wins/avg/rank. Singleton `tournament_tracker`. |
| `modules/club_records.py` | **Рекорды клуба**: `data/club_records.json` — best scores по дорожкам. |
| `modules/tariff_engine.py` | **Расчёт стоимости**: время/игры/MAD-режим, продление, `rebalance_tariff`. |
| `modules/session_manager.py` | **Перенос/разделение игроков** между дорожками (`transfer_lane`, `split_roster`). |
| `modules/tariffs_manager.py` | **CRUD тарифов**: `data/tariffs.json`. |
| `modules/stats_manager.py` | **Смены и статистика**: открытие/закрытие смены, выручка, средний чек. |

#### Камера и CV

| Файл | Отвечает за |
|---|---|
| `modules/camera_client.py` | **OpenCV-детектор кегль**: `get_standing_pins(lane_id)` → `[1..10]` или `None`. `test_lane_connection`, `detect_pins_detailed`, калибровка (`pin_positions`, `homography`, пороги), `get_rake_state` (грабли в исходном положении). Загрузка `laneN_calibration.json`, `laneN_homography.npy`, `laneN_rake.json`. |
| `server/config.yaml` | **Конфиг камер**: URL (JPEG/RTSP), auth, таймауты, привязка к дорожкам. |

#### Настройки и вспомогательное

| Файл | Отвечает за |
|---|---|
| `modules/settings_manager.py` | **Persistent settings**: `data/settings.json`. `DEFAULT_SETTINGS`, deep merge, atomic write. Helper `pulse_ms(settings_mgr, kind)` → `pulseCycleMs`/`pulseHalfCycleMs`/`pulseStrikeMs`. |
| `modules/persistence.py` | `atomic_write_json`, `safe_read_json` — безопасная запись (fsync, tmp-rename). |
| `modules/log_handler.py` | `ring_buffer_handler` — кольцевой буфер логов для `/api/logs`. |
| `modules/lane_utils.py` | `lane_to_camel` (snake→camel для API/TV), `lane_payload`, `compute_tv_mode` (play/warning/expired/sleep/idle). |
| `modules/tv_message_bus.py` | **Эфемерные TV-сообщения**: emoji/sticker/text/animation с TTL. `tv_bus.send/poll`. WS-instant через `set_ws_broadcast`. |
| `modules/backup_manager.py` | Бэкап `data/` → `data/backups/`, восстановление. |

---

## 4. FBox32 — прошивка (`fbox32/Fbox7/`)

| Файл | Отвечает за |
|---|---|
| `Fbox7.ino` | **Вся прошивка ESP32**: ISR на BD1/BD2/FOL/2ND (RISING), machine `SHOT_IDLE → SHOT_BD2_WIN → SHOT_TIMING → SHOT_READY`. Расчёт `spd`/`to_pins` по `dt`. Обработка команд: `POWER_ON`, `CYCLE[:ms]`, `HALF_CYCLE[:ms]`, `STRIKE_PULSE[:ms]`, `SHOT_ACK`, `RESET`, `GET_PINS`, `SET_LANE`, `SET_SERVER`, `SET_IDLE_TIMEOUT`, `SET_TIMERS`, `PING`. HB каждые 30 с. WebSocket-отладка :81, HTTP-конфиг :80, ArduinoOTA :3232. Power Save 70 с. Антидребезг входов, FOL-маски после реле. |
| `config.h` | **Константы**: пины (`PIN_BD1=16`, `PIN_BD2=17`, `PIN_FOL=27`, `PIN_2ND=32`, `PIN_PWR=12`, `PIN_CYC=13`, `PIN_1_2=14`, `PIN_LAMP=15`), геометрия (`DIST_BD1_BD2_CM=30.0`, `DIST_BD2_PINS_CM=260.0`), длительности импульсов (дефолты), таймауты защиты, уровни (`RELAY_ON_LEVEL=HIGH`), версия (`FW_VERSION="6.3.0"`). |
| `secrets.h` | **Секреты**: WiFi SSID/PASS, OTA-пароль. Не коммитится в публичный репо. |

---

## 5. React Frontend (`src/`)

### 5.1. Оборудование

| Файл | Отвечает за |
|---|---|
| `modules/Equipment/EquipmentPanel.tsx` | **Панель оборудования**: 7 вкладок — Обзор, ESP32-CAM, BCM/FBox32, Автопоиск, Сеть и Сервер, Таймеры (`TimersPanel`), Мастер (`WizardPanel`). `RakeCalibrationCard` — калибровка грабель. `WizardPanel` — пошаговая диагностика (камера → кегли → грабли → таймеры → FBox). |
| `modules/Equipment/CameraCalibrationModal.tsx` | **10-pin калибровка**: клик по кадру → позиция кегли, drag/nudge, пороги `standing_threshold`/`fallen_threshold`, day/UV профили, тест `formatRoll`. |
| `modules/Equipment/CameraBindingModal.tsx` | **Привязка камеры**: URL/логин/пароль/auth_type, привязка к нескольким дорожкам, проверка кадра. |

### 5.2. TV

| Файл | Отвечает за |
|---|---|
| `modules/TvPanel/TvPanel.tsx` | **TV-панель (React)**: главный экран — score table (10 фреймов + итог), pin deck, speed gauge, current/next player, ticker. Overlays: free/idle (`IdleShow`), paused, settlement, post-game (`tv-postgame`). Event banner (STRIKE/SPARE/TURKEY/FOUL/...), FX-слои (shockwave/rays/confetti/...), `Shatter` для 3+ страйков. FOUL-отсчёт через self-contained WS. `formatRoll` — рендер `X`/`/`/`-`/`F`. `tv-extra.css` темы. |
| `modules/TvPanel/tvSounds.ts` | **Звуки через Web Audio API**: синтез без файлов. `event(type, variant)`, `tvMessage(style)`, `strike/spare/turkey/foul/gutter/...`. Autoplay unlock на первый жест. |
| `modules/TvPanel/TickerBar.tsx` | **Бегущая строка** с сообщениями (`state.messages`). |
| `modules/TvPanel/themes/*.css` | **Темы**: modern-dark, classic-wood, neon-night, retro, minimal, modern-light. Переключение через `--theme-css` link. |
| `tv-extra.css` | Расширенные FX: `tv-fx-*`, `anim-*`, `tv-msg-*`, idle-show, post-game, expired, sleep. |

### 5.3. Legacy Vanilla TV (`tv/`)

| Файл | Отвечает за |
|---|---|
| `tv/index.html` | **Legacy HTML** (возможно не используется — TV теперь React). |
| `tv/tv.js` | ES5 vanilla JS: WebSocket + polling, `render()`, banner, pin diagram. |
| `tv/tv.css` | Стили vanilla. |
| `tv/offline.html` | Заглушка при недоступности сервера (auto-reload каждые 10 с). |

> **Важно:** `tv.js`/`tv/index.html` — legacy. Реально TV идёт через `dist/` (React SPA, `/tv/{lane_id}`). Если `grep -rn "tv/tv.js" server/` пуст — legacy-файлы можно удалить.

---

## 6. Данные и runtime

### 6.1. `data/` (persistent)

| Файл | Что внутри |
|---|---|
| `data/settings.json` | `gameSettings`, `tvSettings`, `networkSettings`, `pulse*Ms`, `foul*` — всё, что меняется в админке. |
| `data/tariffs.json` | Тарифы (цена/час, игры). |
| `data/tariffs_list.json` (если есть) | Список для UI. |
| `data/messages.json` | Активные TV-объявления с TTL. |
| `data/lanes_snapshot.json` | Состояние всех дорожек (для восстановления после рестарта). |
| `data/lane{N}_calibration.json` | 10 ROI-мишеней кегль для дорожки N. |
| `data/lane{N}_homography.npy` | Гомография (плоскость пин-дека). |
| `data/lane{N}_rake.json` | Калибровка грабель (2–4 точки). |
| `data/club_records.json` | Рекорды клуба. |
| `data/stats.json` | Смены, выручка. |
| `data/tournament.json` | Турнирная таблица (по `order_id`). |
| `data/backups/` | Авто-бэкапы (30 последних). |
| `data/test/` | Тестовые кадры (`/test-cam`). |

### 6.2. `registry/`

| Файл | Что внутри |
|---|---|
| `registry/registry.json` | `{fbox_lane1: {ip, mac, ver, status, last_seen}}`. |
| `registry/lanes.json` | Статическая привязка: `{1: {fbox_ip, display_ip, theme}}`. |

### 6.3. Логи

| | |
|---|---|
| `runtime/logs/server.log` | Основной лог (дублирование 2× — косметический баг). |
| `journalctl -u bowsys` | Systemd-журнал. |

---

## 7. Поток данных — один бросок

```
1. Шар катится
   BD1 (GPIO16) HIGH→LOW → FBox: onBD1Trip() → UDP "BD1_TRIP"
   BD2 (GPIO17) HIGH→LOW → FBox: onBD2Trip() → UDP "BD2_TRIP:dt=..:spd=..:to=.."
       ├── shot_controller._handle_bd2_trip
       │     └── _schedule_early_guard(to_pins + 150ms)
       │           └── через to_pins+150мс: udp_sender.cycle(ip, 700)
       │
   FBox ждёт to_pins + POST_IMPACT (2600) → UDP "SHOT_NOW:spd=..:to=.."
       └── shot_controller._handle_shot_now:
             1. guard уже опущен? (early) → пауза остаток guardDownDelayMs
             2. CameraClient.get_standing_pins() → [standing]
             3. state_mgr.record_roll(pins_knocked) → обновить frames/ball/frame
             4. _decide_action(ball, standing, foul) → strike_pulse | half_cycle | standard
             5. udp_sender.strike_pulse(ip, 700) / half_cycle(ip, 700)
             6. ws_hub.broadcast("GAME_UPDATE", lane) → TV
             7. _start_rake_watch → ждать возврата грабель (по камере)

2. FOL (GPIO27) HIGH → FBox: onFOLPulse() → UDP "FOL_DETECTED"
   shot_controller._handle_fol:
     - foulsEnabled? kids? — фильтр
     - foul_pending = {token, deadline=now+8s}
     - _foul_pending_timer (asyncio.sleep 8s) → FOUL_CANCELLED
     - _foul_countdown_tick (100 мс) → FOUL_COUNTDOWN на TV
   Если пришёл BD1_TRIP/SHOT_NOW до deadline:
     - _confirm_foul → foul=true, event_banner=FOUL
     - record_roll(pins, is_foul=true) → roll_value=0
     - _decide_action → half_cycle (если 10 стоят) или standard

3. Если game_completed:
   state_mgr.record_roll → game_completed_results (rolls НЕ сбрасываются)
   fastapi_app._manual_shot_impl / shot_controller._handle_shot_now:
     - if _completed:
       - lane.game_over=True
       - lane.game_results = _completed
       - ws_hub.broadcast("GAME_OVER", ...)
     - TV: post-game overlay 90 с

4. Power Save:
   FBox: 70 с бездействия → relaySet(PWR, off) → UDP "PWR_TIMEOUT:timeout_s=70"
   Сервер: если busy + pwrSleepWhileBusy=false → power_on + extend idle
```

---

## 8. Ключевые контракты между модулями

| Модуль | Владеет | Потребляет | Отдаёт |
|---|---|---|---|
| **FBox** | Реле, датчики | UDP-команды | UDP-события, HB |
| **udp_listener** | Парсинг UDP :8888 | Пакеты FBox | `handle_event` в shot_controller |
| **shot_controller** | State machine броска, решения реле | FBox-события, settings, camera | UDP-команды, WS broadcast |
| **state_manager** | `lanes[]`, фреймы/броски | `record_roll` от shot_controller | `get_lane`, snapshot |
| **camera_client** | Кегли, грабли | URL камеры, калибровка | `standing_pins`, `rake_state` |
| **game_rules** | Скоринг, cum | `rolls[]` | `frames[]`, `total_score` |
| **settings_manager** | `settings.json` | PUT `/api/settings` | `pulse_ms()`, геттеры |
| **fastapi_app** | REST + WS | Все модули | HTTP/WS клиентам |
| **TvPanel.tsx** | Рендер | WS `GAME_UPDATE`/`STATUS`/`FOUL_*`/`GAME_OVER` | DOM |
| **EquipmentPanel.tsx** | Админка оборудования | REST `/api/*` | DOM |

---

## 9. Что было сломано и починено (контекст из сессии)

| # | Проблема | Где | Как исправлено |
|---|---|---|---|
| 1 | `snap is not defined` | `EquipmentPanel.tsx` | `useState("")` в `WizardPanel` |
| 2 | `DIST_*` ×10 | `config.h` | 30 / 260 |
| 3 | Импульсы 500/1000 | `settings_manager`, `shot_controller`, `fastapi_app` | `pulse*Ms` в `settings.json`, `pulse_ms()` helper |
| 4 | `foulsEnabled=false` | `settings.json`, `settings_manager` | true |
| 5 | `foulLockMs=2600` блокировал CYCLE | `settings.json` | 400 |
| 6 | Фол: `standing=10 → HALF_CYCLE`, ball=3, strike в 10-м | `shot_controller._decide_action` | все ветки |
| 7 | `__bowsys_ws === undefined` | `TvPanel.tsx` | self-contained WS + reconnect |
| 8 | 10-й фрейм: только 2 броска, «10» вместо «X» | `TvPanel.tsx` | `formatRoll`, `frameRolls.map` |
| 9 | cum = total для всех фреймов | `TvPanel.tsx` | из `frame.cumulative_score` |
| 10 | `rolls` сбрасывались при game_over | `state_manager.record_roll` | не сбрасываются |
| 11 | `game_results` не публиковались | `fastapi_app`, `state_manager` | `if _completed:` без game_over |

---

## 10. Что осталось «на будущее»

| | |
|---|---|
| Дублирование лога (2× на сообщение) | `apply_log_dedup.py` был в одном из сообщений |
| `lane_to_camel` не рекурсирует в `players` | TV использует fallback, но правильнее починить |
| `lane.lastGame` рекурсия (23 KB `/api/lanes/1`) | срезать при отдаче |
| `tv.js` vanilla | legacy, можно удалить если не используется |
| `STRIKE_CYC_MS`/`STRIKE_GAP_MS` | мёртвый код в `config.h` |
| `SENSOR_OK` формат | прошивка шлёт без `:sensor=` — расхождение с `protocol.md` |

---

## 11. Быстрый навигатор

**Хочешь добавить фичу по броску?** → `shot_controller.py` (`_handle_shot_now`, `_decide_action`)
**По фолам?** → `shot_controller._handle_fol`, `_confirm_foul`, `_foul_countdown_tick`
**По камере?** → `camera_client.py`, `CameraCalibrationModal.tsx`
**По настройкам?** → `settings_manager.py` (DEFAULT_SETTINGS + `pulse_ms`)
**По TV?** → `TvPanel.tsx`, `tv-extra.css`, `tvSounds.ts`
**По скорингу?** → `game_rules.py` (проверено 18/18 сценариев)
**По железу?** → `Fbox7.ino`, `config.h`, `wiring.md`
**По протоколу?** → `protocol.py`, `protocol.md`, `protocol.json`
**По сети/регистру?** → `udp_listener.py`, `udp_sender.py`, `registry_manager.py`

Это — карта проекта. Если нужна детализация по конкретному модулю (функции, классы, поля) — скажи какой.
