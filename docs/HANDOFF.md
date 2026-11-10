# BoWSys — техническое описание и handoff

Версия сервера: **5.2.0**  
Прошивка FBox: **6.3.0** (`fbox32/Fbox7/build/fbox7-v6.3.0.bin`)  
Боевой ПК: `bowling@192.168.2.62` (`/home/bowling/BoWSys`)  
Локальная разработка: `/home/rog/BoWSys`, сервис `bowsys`

---

## 1. Что за система

BoWSys — замена QubicaAMF-шасси: ESP32 F-Box управляет реле пинсеттера и читает оптические датчики, сервер на Python/FastAPI ведёт игру, счёт, таймеры, камеру и отображение.

```
FBox32 (ESP32)  --UDP 8888/8890-->  FastAPI server  --REST/WebSocket-->  Админка / ТВ-панель
      |                                   |
      +-- датчики BD1/BD2/FOL/2ND          +-- OpenCV-камера (HTTP/RTSP) для кегль
      +-- реле PWR/CYC/1-2/LAMP            +-- данные: data/, registry/, runtime/logs/
```

### Порты

| Порт | Назначение |
|---|---|
| `3000` | HTTP API + WebSocket + раздача React-фронта |
| `8888/udp` | FBox → сервер: события, HB |
| `8890/udp` | сервер → FBox: команды |
| `80` | веб-интерфейс/снимок IP-камеры |
| `554` | RTSP-камера |
| `3232` | ArduinoOTA (прошивка FBox) |

---

## 2. Ключевые каталоги и файлы

| Путь | Содержимое |
|---|---|
| `server/main.py` | запуск: состояние, UDP, камера, тарифы, сессии, FastAPI |
| `server/api/fastapi_app.py` | REST/WS API, старт/стоп игры, preflight, камера, бэкапы |
| `server/modules/shot_controller.py` | обработка броска, гард, счёт, фолы, 2ND |
| `server/modules/camera_client.py` | получение кадров, детекция кегль, калибровка |
| `server/modules/state_manager.py` | состояние дорожек, снимки, восстановление после питания |
| `server/modules/settings_manager.py` | `data/settings.json`, значения по умолчанию |
| `server/modules/udp_listener.py` | приём событий FBox, HB |
| `server/modules/registry_manager.py` | реестр FBox, IP, версия, входы |
| `fbox32/Fbox7/Fbox7.ino`, `config.h` | прошивка, пины, таймеры |
| `data/laneN_calibration.json` | калибровка кегль дорожки N |
| `data/laneN_rake.json` | калибровка грабель |
| `data/lanes_snapshot.json` | активные игры, восстановление после перезапуска |
| `data/settings.json` | настройки игр/ТВ/таймеров |
| `server/config.yaml` | камеры, сеть, порты |
| `dist/` | собранный фронт (раздаётся сервером) |
| `runtime/logs/server.log` | рабочий лог |

---

## 3. Жизненный цикл игры и состояния

Статусы дорожки: `free → busy → time_expired → finished`.  
Состояния броска (`shot_state`): `IDLE → BD1_WAIT → BD2_WAIT → GUARD_DOWN → SHOT_READY → IDLE` (или `AWAIT_MANUAL` при сбое камеры).

### Старт НОВОЙ игры

`POST /api/lanes/{lane}/start`:

1. `state_mgr.start_game` — сброс игроков, фреймов, кегль (10 стоят), `pinsetter_2nd=false`.
2. `POWER_ON` на FBox.
3. **Preflight — только для новой игры** (см. раздел 4).
4. Рассылка `STATUS` на ТВ/админку.

Preflight не выполняется, если дорожка не `busy`, либо это не 1-й фрейм/1-й бросок. Это защищает от ложного пересчёта кегль при пробуждении.

### Сон и пробуждение

- Power Save выполняет **сама прошивка FBox**: `PWR_TIMEOUT_MS=60000` (60 с), новый NVS-ключ `pwr_save_ms`; сервер может переопределить через `SET_IDLE_TIMEOUT` (`pwrIdleTimeoutSec`, сейчас 70 с).
- По `PWR_TIMEOUT` сервер:
  - если `pwrSleepWhileBusy=true` — не будит, дорожка спит;
  - если `false` — поднимает PWR и ставит длинный idle-таймаут.
- Пробуждение — шаром: FBox включает PWR, шлёт `PWR_ON` и `BD1_TRIP`.
- **Первый бросок после сна учитывается как обычная попытка**: сервер НЕ сбрасывает фрейм, номер броска и стоящие кегли. Если дорожка уснула на 2-м броске — игрок продолжает с теми же кеглями.
- Preflight при пробуждении не запускается.

---

## 4. Preflight — проверка кегль при старте новой игры

Настройка: «Таймеры → Проверка кегль при старте» (`preflightEnabled`, по умолчанию `true`).  
Если выключен «Учитывать грабли» — preflight ничего не отправляет.

Алгоритм `_run_preflight(lane)` (текущая версия 5.2.0):

1. Проверка: только `status=busy`, `current_frame=1`, `ball_in_frame=1`; иначе `skipped:not_new_game`.
2. `CYCLE` — **всегда полный цикл** (не HALF), импульс из `pulseCycleMs` (700 мс).
3. Ожидание полного цикла пинсеттера `preflightCycleWaitSec` (по умолчанию 5 с).
4. Снимок камеры и детекция 10 кегль (таймаут 6 с).
5. Если ровно `[1..10]` — `action=all_standing`, флаг `pinsetter_2nd=false`.
6. Если стоят не все — **повторный `CYCLE`** один раз, ожидание и повторный снимок; `action=retry_cycle_N_pins`.
7. Если камера недоступна — доверяем результату `CYCLE` (`cycle_only_camera_unavailable`), игра стартует; `was_2nd` сохраняется в `preflight` для диагностики.
8. Ручной запуск: `POST /api/lanes/{lane}/preflight` (на не-новой игре — skipped).

Ручной запуск: `POST /api/lanes/{lane}/preflight`.

---

## 5. Алгоритм броска

### События от FBox

1. `BD1_TRIP` — шар прошёл первый датчик, открывается окно BD2.
2. `BD2_TRIP:dt=<ms>:spd=<см/с>:to=<мс>` — второй датчик, скорость и время до кегль.
3. `SHOT_NOW:spd=...:to=...` — шар дошёл до кегль + пауза стабилизации.
4. Сервер: гард, снимок, детекция, запись броска, решение по реле.

### Ранний гард (снижение задержки)

На `BD2_TRIP` сервер планирует задачу:

```
BD2 + to_pins_ms + guardLeadMs (по умолчанию 150 мс) → CYCLE
```

`CYCLE` уходит **не дожидаясь позднего SHOT_NOW**. При приходе `SHOT_NOW` повторный гард не отправляется, сервер ждёт только остаток `guardDownDelayMs` до снимка.

### Снимок и счёт

- снимок после гарда/паузы;
- детекция по ROI-мишеням (порог яркости, day/UV-профили);
- запись `rolls`, фреймов, счёта, баннера;
- `GAME_UPDATE`/`STATUS` на ТВ — очки, очередь, скорость;
- при `camera unavailable` → `AWAIT_MANUAL` (нужен ручной ввод кегль), игра не зависает.

### Реле после броска

| Условие | Команда |
|---|---|
| Страйк в 1-м броске (фрейм 1–9) | `STRIKE_PULSE` — **только PIN_LAMP G15**, без CYC |
| Гуттер / только 7 или 10 | `HALF_CYCLE` |
| Обычный бросок | без дополнительных команд, пинсеттер завершает цикл |
| 10-й фрейм, страйк | стандартный цикл (`CYCLE`/пинсеттер), без `STRIKE_PULSE` |
| Фол | стандартный цикл |

Цепочка страйка: `BD1/BD2 → CYCLE (гард) → STRIKE_PULSE (LAMP)`. Лишний CYC внутри `STRIKE_PULSE` удалён в прошивке 6.3.0.

### «Учитывать грабли» (`rakeControlEnabled`)

- **Вкл.** — сервер отправляет `CYCLE/HALF_CYCLE/STRIKE_PULSE`, управляет гардом.
- **Выкл.** — сервер **не отправляет никаких реле-команд** и не вмешивается в FBox; камера/счёт/ТВ работают, информация идёт на ТВ. FBox отрабатывает механику сам.

---

## 6. Датчики и полярность

| GPIO | Сигнал | Тип | Активный уровень |
|---|---|---|---|
| 12 | PWR | выход, реле | HIGH |
| 13 | CYC | выход, реле | HIGH |
| 14 | 1/2 | выход, реле | HIGH |
| 15 | LAMP / STR | выход | HIGH |
| 16 | BD1 | вход | **HIGH** (оптомодуль, RISING) |
| 17 | BD2 | вход | **HIGH** (RISING) |
| 27 | FOL | вход | **HIGH** (оптомодуль) |
| 32 | 2ND | вход | **HIGH** (оптомодуль) |

- FOL/2ND — активный HIGH по оптомодулю; прошивка 6.3.0 читает HB/GET_PINS как HIGH, ловит RISING.
- FOL имеет маску после реле (антидребезг/EMI), залипание HIGH > 2 с диагностируется как `SENSOR_FAULT:sensor=FOL`.
- `2ND` — флаг «блок шасси/механика во 2-м броске»: HB `2nd=`, событие `2ND_PULSE`; сервер хранит `pinsetter2nd`, `pinsetter2ndAt`, сбрасывает при новой игре/preflight.

---

## 7. Протокол: команды и события

### Сервер → FBox (8890)

| Команда | Назначение |
|---|---|
| `POWER_ON` / `POWER_OFF` | питание пинсеттера |
| `CYCLE[:ms]` | полный цикл/грабли в гард (по умолчанию 500) |
| `HALF_CYCLE[:ms]` | CYC + импульс 1/2 (возврат грабель/1-й бросок) |
| `STRIKE_PULSE` | **только LAMP G15** (в 6.3.0) |
| `SHOT_ACK` | закрыть броск без механики |
| `RESET` | снять все реле |
| `GET_PINS` | вернуть `PINS:...` |
| `SET_IDLE_TIMEOUT:<sec>` | переопределить Power Save |
| `SET_TIMERS:bd2=..:safety=..:post=..:foul=..:guard=..` | таймеры датчиков, только FW ≥ 6.2.0 |
| `PING` | проверка связи |

### FBox → сервер (8888)

`BD1_TRIP`, `BD2_TRIP:dt:spd:to`, `SHOT_NOW:spd:to`, `PWR_ON/OFF`, `PWR_TIMEOUT:timeout_s`, `PWR_WAKEUP_LOCAL`, `CYC_PULSE`, `HALF_CYCLE_PULSE`, `STRIKE_PULSE_SENT`, `SHOT_ACKED`, `SHOT_TIMEOUT`, `BD2_TIMEOUT`, `SENSOR_FAULT:sensor=BD1|BD2|FOL`, `SENSOR_OK`, `FOL_DETECTED`, `2ND_PULSE`, `GUARD_SAFETY_FIRED` (в 6.1.7+ отключено), `HB:...`.

HB формат 6.3.0:

```
HB:lane1:up=...:r=0XXX:mac=...:did=...:ver=6.3.0:
   bd1=0:bd2=0:fol=0:2nd=0:lamp=0:rssi=-40
```

---

## 8. Таймеры: кто за что отвечает

### Серверные (применяются сразу)

| Настройка | Смысл |
|---|---|
| `guardLeadMs` | через сколько после подлёта шара опускать гард |
| `guardDownDelayMs` | пауза после гарда до снимка |
| `rakeReturnTimeoutSec` | ожидание возврата грабель |
| `rakeThreshold` | порог датчика грабель |
| `foulConfirmWindowSec` | окно подтверждения фола |
| `pwrIdleTimeoutSec` | idle-таймаут сервера (сейчас 70 с; прошивка умеет 60 с) |
| `preflightEnabled` | проверка кегль при старте новой игры |
| `preflightCycleWaitSec` | ожидание полного цикла перед снимком (5 с) |
| `pulseCycleMs` / `pulseHalfCycleMs` / `pulseStrikeMs` | длительности импульсов (700 мс) |
| `foulCountdownEnabled` / `foulCountdownTickMs` | обратный отсчёт фола на ТВ |
| `bounceWindowMs` | окно анти-отскока BD2 |
| `rakeControlEnabled` | сервер управляет гардом или нет |
| `ballSpeedScale` | коэффициент отображения скорости |

### Прошивка FBox (после прошивки 6.3.0)

| Настройка | Смысл |
|---|---|
| `sensorFaultWaitMs` | ожидание BD2 (sensor fault) |
| `safetyToPinsMs` | защитное время до кегль |
| `postImpactMs` | пауза после удара |
| `foulLockMs` | блокировка реле после FOL |
| `safeGuardMs` | авто-сброс SHOT_READY |

Старые прошивки (<6.2.0) `SET_TIMERS` не понимают: сервер им не отправляет команду.

---

## 9. Камера и калибровка

- Одна камера может быть привязана к двум дорожкам; у каждой — **своя** калибровка (`laneN_calibration.json`, `laneN_homography.npy`, `laneN_rake.json`).
- URL может быть HTTP JPEG или RTSP; авторизация `auto/basic/digest`.
- Калибровка кегль: 10 ROI-мишеней; координаты сохраняются в **пикселях реального кадра** (поддержка 1280×800, 1920×1080, 800×583 и др.).
- Пороги:
  - `standing_threshold` / `fallen_threshold` — классификация;
  - `day` / `uv` профили: `v_min`, `s_max`, `gray_min`.
- Проверка и тест:
  - `GET /api/camera/{lane}/calibration` — калибровка + свежий снимок + `is_live/warning/width/height`;
  - `GET /api/camera/{lane}/snapshot` — живой кадр с `no-store`;
  - `POST /api/camera/{lane}/test` — распознавание с аннотацией;
  - `POST /api/camera/{lane}/validate` — проверка камеры, геометрии, порогов;
  - `POST /api/lanes/{lane}/preflight` — проверка кегль перед стартом.
- Детектор: OpenCV, offline, **без нейросетей**. Режимы `classic` или `mock`.
- Если камера недоступна — снимок вернёт эталон/предупреждение, бросок уйдёт в `AWAIT_MANUAL`.

---

## 10. ТВ-панель и админка

- WebSocket `/ws`, события `INIT_STATE`, `STATUS`, `GAME_UPDATE`, `SETTINGS_UPDATE`, `GAME_OVER`.
- Сервер шлёт `STATUS/GAME_UPDATE` после `BD2`, гарда, записи броска и смены состояния; в lane payload есть `players`, `rolls`, `currentPlayerIndex`, `spd_cms`, `speedKmh`, `pinsetter2nd`, `preflight`.
- ТВ-панель берёт скорость из `speedKmh` (серверный пересчёт), дополнительно применяется `ballSpeedScale`.
- Админка: дорожки, таймеры, камера-калибровка (зум, day/UV, пороги), оборудование (FBox: BD1/BD2/STRIKE/FOUL/2ND, RSSI), мастер проверки.
- Настройки сохраняются в `data/settings.json`; камера — `server/config.yaml`.

---

## 11. Эксплуатация: команды

```bash
# локально
cd /home/rog/BoWSys
./scripts/start.sh
./scripts/stop.sh
systemctl status bowsys
journalctl -u bowsys -n 100 --no-pager
tail -f runtime/logs/server.log

# health
curl -s http://127.0.0.1:3000/api/health

# камера
curl -s -X POST http://127.0.0.1:3000/api/camera/1/test -H 'Content-Type: application/json' -d '{}'
curl -s http://127.0.0.1:3000/api/camera/1/calibration

# preflight
curl -s -X POST http://127.0.0.1:3000/api/lanes/1/preflight

# сборка фронта
npx vite build

# деплой на боевой
PROD_HOST=192.168.2.62 ./scripts/deploy.sh

# прошивка
arduino-cli compile --fqbn esp32:esp32:esp32 --build-path /tmp/fboxbuild fbox32/Fbox7
# затем залить fbox32/Fbox7/build/fbox7-v6.3.0.bin через ArduinoOTA/HTTP FBox
```

Данные при деплое сохраняются: `data/`, `registry/registry.json`, `server/config.yaml`.

### Бэкапы

- серверные: `data/backups/` (30 последних), `POST /api/backups/create`;
- боевой ПК перед экспериментами:
  `/home/rog/Документы/deepseek-harness/default-workspace/backups/prod-192.168.2.62-20261106-113930`;
- локальная копия конфига до восстановления: `backups/local-before-restore-oldcam-114042`.

---

## 12. Диагностика проблем

| Симптом | Причина / действие |
|---|---|
| ТВ показывает только скорость | детектор падал (`_bp`), теперь исправлено; проверьте лог `Camera` и `/api/camera/{lane}/test`; при `AWAIT_MANUAL` нужна камера/ручной ввод |
| Нет сна FBox | Power Save в прошивке 70 с; проверьте `PWR_TIMEOUT` в логе и настройку `pwrSleepWhileBusy`; старые NVS-ключи больше не влияют |
| Лишний CYC после страйка | прошивка <6.3.0; в 6.3.0 `STRIKE_PULSE` = только LAMP |
| `unknown: SET_TIMERS` | прошивка <6.2.0; обновите до 6.3.0 (сообщение больше не спамится) |
| FOL не реагирует | FOL активен HIGH; проверьте `fol=1` в HB, залипание >2 с даст `SENSOR_FAULT:FOL`; фолы включены в настройках |
| 2ND не учитывается | нужна 6.3.0 (HB `2nd=`), проверьте индикатор 2ND в админке |
| Камера 401 | логин/пароль/`auth_type` дорожки, URL; проверьте `/api/camera/{lane}/test` |
| Камера показывает эталон | нет живого кадра; проверьте питание/сеть/URL `.92` |
| Калибровка «плывёт» | координаты должны быть в пикселях реального кадра; перекалибруйте после смены разрешения |
| PWR мигает | задайте `pwrSleepWhileBusy` true (сон разрешён) или используйте прошивку 6.3.0 (70 с, без серверного 3600) |

---

## 13. Известные ограничения

- Камера `192.168.2.92` периодически недоступна с сервера (сеть/питание) — автоподсчёт зависит от неё.
- Preflight и автосчёт требуют камеры; без неё — `AWAIT_MANUAL`.
- Автоматический запуск новой игры после `GAME_OVER` (первый бросок) не делает preflight: шар уже брошен; preflight доступен при старте через API/админку.
- `GUARD_SAFETY_FIRED` отключён в прошивке 6.1.7+ (по требованию).
- Старые калибровки, сохранённые до исправления разрешения, могут требовать перекалибровки.

---

## 13a. Актуально на 2026-11-07 (правки владельца)

- Сервер: **5.2.0** (`src/version.ts`, `SERVER_VERSION`), есть `/api/version`, badge версии в админке.
- FBox: **6.3.0**, геометрия `DIST_BD1_BD2_CM=30`, `DIST_BD2_PINS_CM=260`; PWR auto-sleep **60 с**.
- Новые настройки: `pulseCycleMs/pulseHalfCycleMs/pulseStrikeMs` (700), `foulCountdownEnabled`, `foulCountdownTickMs`, `bounceWindowMs`, `guardLeadMs`, `preflightCycleWaitSec`, `camera...`.
- Preflight переделан владельцем: всегда полный CYCLE, ожидание 5 с, проверка камеры, при неполном комплекте — повторный CYCLE.
- UI: версия-бейдж, темы дорожек (19 тем), PWA `/admin`, ScoreEditModal, adult-protection, TV: 10-й фрейм, пост-игра, FOUL countdown, новые FX.
- Документация структуры: `docs/structure.md`, детальная — `docs/structure det.md`; старые `docs/protocol.md`/`wiring.md` синхронизированы 2026-11-06.
- Бинарник 6.3.0 в `build/` пересобран из текущего исходника (2026-11-07); предыдущий сохранён как `fbox7-v6.3.0-20261106.bin`.

## 14. Checklist при передаче

- [ ] Прошивка FBox 6.3.0 залита, версия в HB `ver=6.3.0`.
- [ ] В админке: `Учитывать грабли` — нужное положение.
- [ ] `Проверка кегль при старте` — включена.
- [ ] `pwrSleepWhileBusy` — по политике зала.
- [ ] Камера: `/api/camera/1/test` возвращает `ok`, калибровка валидна.
- [ ] ТВ получает `STATUS/GAME_UPDATE` (очки, очередь, скорость).
- [ ] Preflight на новой игре: полный CYCLE → 10/10; иначе повторный CYCLE.
- [ ] Пробуждение после сна: первый бросок учитывается, кегли не сбрасываются.
- [ ] Бэкап `data/` и `server/config.yaml` снят.
