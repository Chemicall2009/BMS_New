# BoWSys — технический handoff (актуально на 2026-11-19)

**Версия сервера:** `5.12.1` (`/api/version`, `/api/health`)  
**Версия прошивки FBox:** `6.5.1` (`fbox32/Fbox7/config.h`, HB `ver=6.5.1`)  
**Боевой ПК:** `bowling@192.168.2.62:/home/bowling/BoWSys`  
**Dev:** `/home/rog/BoWSys`, systemd-сервис `bowsys`

---

## 1. Текущее состояние (снимок)

| Параметр | Значение |
|---|---|
| Сервис | `bowsys` — active, 4 дорожки |
| API | `http://127.0.0.1:3000` |
| Версия API/фронта | `5.12.1` (badge в админке совпадает) |
| Прошивка (исходник) | `6.5.1` |
| Прошивка (собранный бинарник) | `fbox32/Fbox7/build/fbox7-v6.5.1.bin` (собран 2026-11-19) |
| Камера | **режим `mock`** в `server/config.yaml` (!) |
| Камеры по дорожкам | 1–2 → `.136`, 3–4 → `.92` |
| Боевой deploy | `PROD_HOST=192.168.2.62` |
| Канонический server IP в настройках | пока `192.168.2.20` (план `.5` ещё не применён) |

### Важные особенности текущей конфигурации

- `server/config.yaml`: `camera.mode: mock` — реальная камера сейчас **не используется**, детекция идёт mock-заглушкой. Для боевого режима вернуть `classic`.
- `data/settings.json`:
  - `foulsEnabled: false` (фолы сейчас выключены);
  - `guardDownDelayMs: 500`, `guardLeadMs: 700`, `strikeModifierWindowMs: 2500`;
  - `hybridSnapshotEnabled: true`, `cameraLatencyMs: 400`, `cameraSnapshotTimeoutMs: 2300`;
  - `sensorPolarity`: BD1/BD2 HIGH, FOL/2ND LOW;
  - `pwrIdleTimeoutSec: 70`, `pwrSleepWhileBusy: true`;
  - TV: тема `fixies`, разрешение `1280x720`, `quality: 5`, `scoreFontScale: 125`.
- `fbox32/Fbox7/config.h`: FOL отключён (`PIN_FOL -1`), 2ND на GPIO32, активный LOW; полярности могут переопределяться из админки (`SET_POLARITY`, FW 6.5.0+).
- Геометрия прошивки: `DIST_BD1_BD2_CM=30`, `DIST_BD2_PINS_CM=260`; Power Save `PWR_TIMEOUT_MS=60000`.
- В рабочем дереве есть **незакоммиченные изменения** (`git status`): `scripts/deploy.sh`, `server/api/fastapi_app.py`, `server/config.yaml`, `game_rules.py`, `shot_controller.py`, `state_manager.py`, `udp_sender.py`, `AdsPasteModal.tsx`, `AdPlayer.tsx`, `vision/README.md`; новый каталог `src/modules/ReklamaGen/`.

---

## 2. Архитектура и порты

```
ESP32 F-Box  --UDP 8888 (events)-->  FastAPI server  --WS/REST-->  React admin/TV
             <--UDP 8890 (cmd)----
                  HB каждые 30 с

Camera (HTTP/RTSP) --OpenCV--> Server
Android TV (ADB)  <---> Server
```

| Порт | Назначение |
|---|---|
| 3000 | HTTP API, WebSocket `/ws`, SPA admin/TV |
| 8888/udp | события FBox → сервер |
| 8890/udp | команды сервер → FBox |
| 81/tcp | WebSocket-отладка FBox |
| 80/tcp | HTTP-конфиг FBox |
| 3232/tcp | ArduinoOTA |
| 554/tcp | RTSP-камера |

---

## 3. Каталоги

| Путь | Что |
|---|---|
| `server/main.py` | запуск asyncio, DI |
| `server/api/fastapi_app.py` | REST/WS API, игры, камера, реклама, прошивки, Android TV |
| `server/modules/shot_controller.py` | state machine броска, preflight, анти-отскок, решения по реле |
| `server/modules/state_manager.py` | `lanes[]`, `record_roll`, `order_history`, snapshot |
| `server/modules/game_rules.py` | BowlingScorer, TournamentTracker |
| `server/modules/camera_client.py` | OpenCV-детекция, калибровка, эталоны |
| `server/modules/ads_manager.py` | реклама: файлы, HTML, CSS-шаблоны |
| `server/modules/android_tv_manager.py` | ADB-управление Android TV |
| `server/modules/firmware_manager.py` | OTA-прошивка, upload/rollback/GitHub |
| `src/modules/Admin/AdminPanel.tsx` | админка (левое меню + разделы) |
| `src/modules/TvPanel/TvPanel.tsx` | ТВ-панель |
| `src/modules/TvPanel/AdPlayer.tsx` | реклама на TV |
| `src/modules/ReklamaGen/` | Ad Studio (desktop) |
| `data/settings.json` | настройки игр/TV/рекламы/прошивок |
| `data/lanes_snapshot.json` | активные игры (snapshot) |
| `server/config.yaml` | камеры, порты |
| `docs/ads/AD_SPEC.md` | спецификация рекламы |

---

## 4. Админка и навигация

Левое меню:

**Администрирование**
- Панель дорожек
- Дашборд и аналитика
- Цены и тарифы
- Настройки
- Объявления
- ТВ-сообщения
- Система

**Оборудование и экраны**
- ТВ Панель
- Логи сервера
- Оборудование

Прямые URL: `/admin`, `/admin/settings`, `/admin/prices`, `/admin/messages`, `/admin/tv-messages`, `/admin/system`.

**Оборудование:** 9 вкладок — Обзор, Камеры, BCM/FBox, Автопоиск, Сеть/Сервер, Таймеры, Мастер, Android TV, Прошивка.

**Темы:** 29 per-lane тем (`modern-dark`, `classic-wood`, `neon-night`, `minimal-light`, `lego-classic`, `new-year`, `pro-league`, `cosmic`, `ocean`, `cyber-neon`, `royal-gold`, `kids-pop`, `matrix-green`, `cartoon-modern`, `kids-cartoon`, `minecraft`, `handoff`, `russia`, `labubu`, `popit`, `paper`, `circuit`, `mechanism`, `fixies`, `military`, `kolobok`, `avatar`, `football`, `kuban`).

---

## 5. Заказ, игра, preflight

### Заказ vs партия

- **Заказ** = `start_game → stop_game`; `order_id = laneN-<timestamp>`.
- **Партия** = 10 фреймов + бонусы 10-го; при завершении добавляется в `order_history`.
- `order_history` сохраняется в snapshot, сбрасывается при новом `start_game`.
- Турнирный рейтинг заказа: `/api/tournament/{lane}/ranking`, `/api/lanes/{lane}/show_rating`.

### Preflight v4 (новая игра)

Условия: `preflightEnabled=true`, `rakeControlEnabled=true`, только `frame=1`, `ball=1`.

| `pinsetter_2nd` | Камера | Действие |
|---|---|---|
| false | 10 кегль | **SKIP** |
| false | 0 кегль | `CYCLE` (если `preflightCycleOnPartial1st=true`) |
| false | 1–9 | `CYCLE` по умолчанию (`preflightCycleOnPartial1st=true`) |
| false | камера offline/mock | `CYCLE` (нельзя подтвердить дек — новый заказ начинается с полного комплекта) |
| true | 10 кегль | `HALF_CYCLE` |
| true | <10 | `CYCLE` |
| true | камера offline | `CYCLE` |
| — | `preflightEnabled=false` / `rakeControlEnabled=false` | SKIP |

Опционально: `preflightCycleOnPartial1st=false` — отключить CYCLE для неполного 1-го броска. По умолчанию включено: новый заказ должен начинаться с полного комплекта, даже если флаг 2ND устарел.

---

## 6. Алгоритм броска

1. `BD1_TRIP` → открыть окно BD2.
2. `BD2_TRIP:dt:spd:to` — скорость и время до кегль.
3. `SHOT_NOW` — удар + пауза; сервер отправляет `CYCLE` (ранний гард **упразднён**).
4. Ждёт `strikeModifierWindowMs` (2500–2600 мс) — окно модификатора.
5. Снимок камеры: гибридный (pre-snapshot) или обычный.
6. `record_roll` → **немедленный** `GAME_UPDATE`/`STATUS` на ТВ (не ждём окно модификатора).
7. Решение по реле и ожидание `strikeModifierWindowMs` — уже после публикации счёта.

### Решение по реле (актуальная таблица)

| Условие | Команда |
|---|---|
| ball=1, standing=0 (страйк) | `STRIKE_PULSE` (только LAMP) |
| ball=1, standing=10 (гуттер) | `MOD_1_2` (только 1/2, без CYC) |
| ball=1, standing=9, сбита только 7/10 | `MOD_1_2` |
| ball=1, 1–8 стоят | `standard` (без доп. команд) |
| ball=2, standing=10 (гуттер) | `MOD_1_2` |
| ball=2, прочее | `standard` |
| ball=3, standing=0 | `STRIKE_PULSE` |
| ball=3, standing=10 | `MOD_1_2` |
| foul | `standard` / `MOD_1_2` при 10 кеглях |

`MOD_1_2` — импульс реле 1/2 (G14) **без CYC**, работает в окне после CYCLE.

### Анти-отскок BD2→BD1

- `bounceWindowMs=5000`;
- `BD2_TRIP` с `spd=0`/аномальным `dt` в окне → `_suspected_reverse`;
- следующий `BD1_TRIP` до `SHOT_NOW` — отскок, не учитывается;
- на TV `BOUNCE_DETECTED`.

### Фол

- `foulConfirmWindowSec` (текущее 8 с);
- `FOL_DETECTED` → `foul_pending` + countdown;
- `BD1_TRIP`/`SHOT_NOW` до deadline → фол;
- истечение окна → отмена.
- В текущем runtime `foulsEnabled=false`.

### 2ND и синхронизация

- `2ND` приходит в HB/событии; сервер хранит `pinsetter_2nd`, `pinsetter_2nd_at`.
- `/api/lanes/{id}/sync_2nd` — **read-only** диагностика (in_sync/mismatch); state machine не перезаписывает.
- Исправление состояния — через `ScoreEditModal` (✏️).

### Сон/пробуждение

- FBox: Power Save 60 с (`PWR_TIMEOUT_MS=60000`), сервер может переопределить `SET_IDLE_TIMEOUT` (`pwrIdleTimeoutSec=70`).
- `pwrSleepWhileBusy=true` — сон на активной дорожке разрешён;
- первый бросок после сна учитывается, фрейм/кегли не сбрасываются.

---

## 7. Протокол (FW 6.5.x)

### Server → FBox (8890)

```
POWER_ON / POWER_OFF
CYCLE[:ms]            (default 700)
HALF_CYCLE[:ms]       CYC + 1/2
MOD_1_2[:ms]          только 1/2 без CYC
STRIKE_PULSE[:ms]     только LAMP (G15)
SHOT_ACK
RESET
GET_PINS
SET_IDLE_TIMEOUT:<sec>
SET_TIMERS:bd2=..:safety=..:post=..:foul=..:guard=..
SET_POLARITY:bd1=high:bd2=high:fol=low:2nd=low
SET_LANE / SET_SERVER / SET_DEVICE_ID / PING
```

### FBox → Server (8888)

```
BD1_TRIP
BD2_TRIP:dt=<ms>:spd=<cm/s>:to=<ms>:kmh=<...>
SHOT_NOW:spd=<...>:to=<...>:kmh=<...>
PWR_ON / PWR_OFF / PWR_TIMEOUT:timeout_s=<s> / PWR_WAKEUP_LOCAL
CYC_PULSE / HALF_CYCLE_PULSE / MOD_1_2_SENT / STRIKE_PULSE_SENT
SHOT_ACKED / BD2_TIMEOUT / SHOT_TIMEOUT
SENSOR_FAULT:sensor=<BD1|BD2|FOL> / SENSOR_OK
FOL_DETECTED / 2ND_PULSE
HB:lane1:up=...:r=0XXX:mac=...:did=...:ver=6.5.1:bd1=..:bd2=..:fol=..:2nd=..:lamp=..:rssi=..:drops=..
```

### GPIO

| GPIO | Сигнал | Примечание |
|---|---|---|
| 12 | PWR | активный HIGH |
| 13 | CYC | импульс |
| 14 | 1/2 | импульс MOD_1_2/HALF |
| 15 | LAMP/STR | только страйк |
| 16 | BD1 | полярность `sensorPolarity.bd1` |
| 17 | BD2 | полярность `sensorPolarity.bd2` |
| 27 | FOL | **сейчас выключен** (`PIN_FOL -1`), полярность LOW |
| 32 | 2ND | активный LOW/настраивается |

---

## 8. Камера

- Режимы: `classic` (OpenCV) / `mock` / `yolo` не используется.
- Одна камера может быть привязана к 2 дорожкам; калибровка у каждой своя.
- Калибровка: 10 ROI-мишеней в пикселях реального кадра, форма `circle/ellipse`, пороги `standing_threshold`/`fallen_threshold`.
- Камера недоступна: HTTP-таймаут 1000 мс + негативный кеш на 8 с (`camera_error_cache_sec`) — повторные «Снимок с камеры»/калибровка не ждут сеть; детекция при броске кеш не использует и всегда пробует live.
- Эталоны: `data/lane{N}_ref_empty.jpg`, `_ref_full.jpg`; кнопки сохранения в калибровке; метрики NCC/Histogram/Edge/Variance + fallback threshold.
- Endpoints: `/api/camera/{lane}/test`, `/snapshot`, `/validate`, `/calibration`, `/rake_state`, `/reference_status`.
- Текущий runtime: `mode=mock`, поэтому реальная детекция отключена.

---

## 9. ТВ и реклама

- TV React `/tv/{lane}`; WS события `STATUS`, `GAME_UPDATE`, `GAME_OVER`, `TV_MESSAGE`, `FOUL_*`, `BOUNCE_DETECTED`.
- 29 per-lane тем, FX-пак, idle-show, post-game overlay, banner effects.
- 18+ тексты строго при `tone=adult`; пароль `adultPassword` (`boss1`).
- **Реклама:** `data/ads/ads.json`, файлы в `data/ads/`; AdPlayer показывает только `idle`/`sleep`, не во время игры.
- Поддерживаются MP4/WebM/GIF/PNG/JPEG/WebP и HTML-объявления (paste), CSS-шаблоны; API `/api/ads/*`.
- Ad Studio: `src/modules/ReklamaGen/ad_studio_desktop.py`, спецификация `docs/ads/AD_SPEC.md`.

---

## 9a. Привязка FBox к дорожкам

- Реестр хранит FBox как `fbox_laneN`; поле `lane_id` — `laneN`.
- `POST /api/registry/bind` принимает `ipAddress`, `laneId` (4 / "4" / "lane4"), `macAddress`, `force`.
  - находит существующую запись по IP/MAC (включая старый `fbox_lane1`) и **переносит** её, а не создаёт дубль;
  - проверяет, что целевая дорожка не занята другим FBox;
  - обновляет `registry/lanes.json` (`fbox_ip`) и отправляет `SET_LANE:lane4` (дважды, UDP);
  - старый ключ и старая static-привязка удаляются.
- `POST /api/registry/{id}/unbind` принимает `fbox_lane4` / `lane4` / `4` / IP / MAC, отправляет `SET_LANE:none`, удаляет запись и static-привязку.
- `DELETE /api/registry/{id}` — unbind + blacklist IP/MAC на 5 минут (HB/PONG игнорируются).
- `SET_LANE` ack от FBox сразу обновляет реестр (`LANE_SET`), не дожидаясь HB.
- На время переназначения сервер держит `desired_lanes[ip]`: если старая прошивка ещё присылает `HB:lane1`, запись не откатывается назад, пока не придёт новый lane/HB.
- UI Equipment показывает номер дорожки из `lane_id` с разбором `lane4`, а не `parseInt("lane4")`; unbound отображается как «Не привязан».
- Прошивка: `SET_LANE:none` сохраняет `unbound`, а не `lane1`.

## 10. Android TV и OTA

- `AndroidTVPanel` (Оборудование → Android TV): search ADB/mDNS, bind lane, reboot/wake/sleep/screen, open URL, screenshot, heartbeat.
- API `/api/android-tv/*`; registry `data/android_tvs.json`; ADB должен быть доступен серверу.
- Прошивка: `FirmwarePanel` + `/api/firmware/*` — upload bin, flash via espota, rollback, GitHub check/download; `server/modules/espota.py` вендорен.

---

## 11. Производительность

- `atomic_write_json` по умолчанию `fsync=false`; snapshot throttle 500 мс.
- `lastGame` рекурсивно вырезается из snapshot (231 KB → ~4 KB).
- OpenCV/детекция выполняется в `asyncio.to_thread`.
- `/api/system/*`, SystemPanel — CPU/RAM/lag.

---

## 12. Эксплуатация

```bash
cd /home/rog/BoWSys
./scripts/start.sh / ./scripts/stop.sh
systemctl status bowsys
journalctl -u bowsys -n 100 --no-pager
tail -f runtime/logs/server.log

curl -s http://127.0.0.1:3000/api/health
curl -s http://127.0.0.1:3000/api/version

# камера
curl -s -X POST http://127.0.0.1:3000/api/camera/1/test -H 'Content-Type: application/json' -d '{}'

# сборка/деплой
npx vite build
PROD_HOST=192.168.2.62 ./scripts/deploy.sh

# прошивка (собрать)
arduino-cli compile --fqbn esp32:esp32:esp32 --build-path /tmp/fboxbuild fbox32/Fbox7
```

Бэкапы: `data/backups/`, `/api/backups/create`; deploy сохраняет `data/`, `registry/registry.json`, `server/config.yaml`.

---

## 13. Диагностика

| Симптом | Проверить |
|---|---|
| Нет детекции кегль | `camera.mode` (сейчас `mock`), `/api/camera/1/test`, питание/URL камеры |
| ТВ не обновляется | `/ws`, `STATUS/GAME_UPDATE`, health, версия |
| Бросок не засчитан | `_suspected_reverse`, `bounceWindowMs`, `shot_state`, логи `ShotController` |
| 2ND рассинхрон | `/api/lanes/{id}/sync_2nd` (read-only), ScoreEditModal |
| Preflight не сработал | `preflightEnabled`, `rakeControlEnabled`, `pinsetter_2nd`, камера |
| Нет сна FBox | `PWR_TIMEOUT`, `pwrSleepWhileBusy`, `pwrIdleTimeoutSec` |
| Ошибка OTA | `server/modules/espota.py`, порт 3232, OTA-пароль |
| Реклама не идёт | `adsSettings.enabled`, target idle/sleep, `data/ads/ads.json` |

### Известные ограничения/риски

- Камера сейчас в `mock` — реальный CV не активен.
- FOL отключён в конфигурации прошивки; при необходимости включить пин и полярность.
- FBox 6.5.1 source vs собранный бинарник: бинарник обновлён 2026-11-19; на плату нужно залить.
- Планируемая боевая сеть (`server .5`, FBox `.10/.20/.30`, камеры `.11/.21/.31`, TV `.12/.22/.32`) **ещё не применена**: сейчас canonical `.20`, deploy `.62`.
- Незакоммиченные изменения в рабочем дереве — не потерять при деплое/коммите.
- Одна камера на две дорожки требует отдельной калибровки на каждую.

---

## 14. Чек-лист передачи

- [ ] `camera.mode=classic`, камера отвечает `/api/camera/1/test`.
- [ ] Версия API = версия фронта.
- [ ] Прошивка 6.5.1 залита, HB `ver=6.5.1`.
- [ ] Полярности датчиков соответствуют железу.
- [ ] Preflight/2ND/анти-отскок проверены на живой дорожке.
- [ ] TV: тема, реклама, idle/sleep, 18+ пароль.
- [ ] Android TV приставки привязаны, ADB доступен.
- [ ] Бэкап `data/` + `server/config.yaml` снят.
- [ ] Сеть `.5/.10...` настроена перед боевым запуском.
