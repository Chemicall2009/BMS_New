> ⚠️ Историческая карта структуры. Актуальный handoff 5.12.1: [HANDOFF.md](HANDOFF.md), изменения: [CHANGELOG.md](CHANGELOG.md).

# BoWSys — детальная структура каталогов

## Дерево проекта

```
/home/rog/BoWSys/
│
├── server/                          ═══ PYTHON BACKEND ═══
│   ├── main.py                      Точка входа, DI-контейнер
│   ├── config.yaml                  Конфиг камер / сети / портов
│   │
│   ├── api/                         ═══ REST + WebSocket ═══
│   │   ├── fastapi_app.py           Главный API (800+ строк)
│   │   ├── ws_api.py                WebSocketHub
│   │   └── system_api.py            /api/system/* (мониторинг, TV-сообщения)
│   │
│   └── modules/                     ═══ БИЗНЕС-ЛОГИКА ═══
│       ├── state_manager.py         Состояние дорожек, record_roll
│       ├── shot_controller.py       State machine броска + фол
│       ├── protocol.py              Константы и парсер UDP
│       ├── udp_listener.py          Приём событий FBox :8888
│       ├── udp_sender.py            Отправка команд FBox :8890
│       ├── registry_manager.py      Реестр устройств (IP/MAC)
│       ├── camera_client.py         OpenCV детектор кегль
│       ├── game_rules.py            BowlingScorer + TournamentTracker
│       ├── settings_manager.py      data/settings.json + pulse_ms()
│       ├── persistence.py           atomic_write_json
│       ├── log_handler.py           ring_buffer_handler
│       ├── lane_utils.py            lane_to_camel, compute_tv_mode
│       ├── tv_message_bus.py        TV-объявления (emoji/sticker/text)
│       ├── tariff_engine.py         Расчёт стоимости
│       ├── tariffs_manager.py       CRUD тарифов
│       ├── session_manager.py       Перенос/разделение игроков
│       ├── stats_manager.py         Смены, выручка
│       ├── club_records.py          Рекорды клуба
│       └── backup_manager.py        Бэкапы data/
│
├── fbox32/                          ═══ ESP32 ПРОШИВКА ═══
│   └── Fbox7/
│       ├── Fbox7.ino                Вся прошивка (~1200 строк)
│       ├── config.h                 Пины, константы, FW_VERSION
│       ├── secrets.h                WiFi SSID/PASS, OTA (не в git)
│       └── build/
│           └── fbox7-v6.3.0.bin     Скомпилированная прошивка
│
├── src/                             ═══ REACT FRONTEND ═══
│   ├── main.tsx                     Точка входа SPA
│   ├── App.tsx                      Router (/admin, /tv/N, /operator)
│   ├── types.ts                     TypeScript типы (Lane, BCM, Settings)
│   │
│   ├── modules/
│   │   ├── Equipment/               ═══ АДМИНКА ОБОРУДОВАНИЯ ═══
│   │   │   ├── EquipmentPanel.tsx        7 вкладок (обзор/камеры/BCM/...)
│   │   │   ├── CameraCalibrationModal.tsx 10-pin калибровка
│   │   │   └── CameraBindingModal.tsx     Привязка камеры
│   │   │
│   │   ├── TvPanel/                 ═══ TV-ПАНЕЛЬ ═══
│   │   │   ├── TvPanel.tsx               Главный экран (scoreboard)
│   │   │   ├── tvSounds.ts               Web Audio API синтез
│   │   │   ├── TickerBar.tsx             Бегущая строка
│   │   │   └── themes/
│   │   │       ├── modern-dark.css
│   │   │       ├── classic-wood.css
│   │   │       ├── neon-night.css
│   │   │       ├── retro.css
│   │   │       ├── minimal.css
│   │   │       └── modern-light.css
│   │   │
│   │   ├── FrontDesk/               ═══ АДМИНКА КАССЫ ═══
│   │   │   ├── LaneList.tsx             Список дорожек
│   │   │   ├── StartGameModal.tsx       Запуск игры
│   │   │   └── ShiftPanel.tsx           Открытие/закрытие смены
│   │   │
│   │   └── hooks/
│   │       ├── useWebSocket.ts          Глобальный WS
│   │       └── useApi.ts                HTTP-клиент
│   │
│   └── styles/
│       ├── index.css                Tailwind base
│       └── tv-extra.css             Все TV FX-анимации
│
├── dist/                            ═══ СБОРКА FRONTEND ═══
│   ├── index.html                   SPA shell (раздаётся сервером)
│   ├── assets/
│   │   ├── index-[hash].js          Bundled React app
│   │   └── index-[hash].css         Bundled styles
│   └── fonts/                       Локальные шрифты (офлайн)
│
├── tv/                              ═══ LEGACY VANILLA TV ═══
│   ├── index.html                   ES5-версия (не используется?)
│   ├── tv.js                        ES5 vanilla JS
│   ├── tv.css                       Стили vanilla
│   └── offline.html                 Заглушка при offline
│
├── data/                            ═══ RUNTIME ДАННЫЕ (persistent) ═══
│   ├── settings.json                Главные настройки (pulse*Ms, foul*)
│   ├── tariffs.json                 Тарифы
│   ├── messages.json                TV-объявления с TTL
│   ├── lanes_snapshot.json          Snapshot состояния дорожек
│   ├── lane1_calibration.json       10 ROI-мишеней камеры (дорожка 1)
│   ├── lane1_homography.npy         Гомография (numpy)
│   ├── lane1_rake.json              Калибровка грабель
│   ├── lane2_calibration.json       То же для дорожки 2
│   ├── ...
│   ├── club_records.json            Рекорды клуба
│   ├── stats.json                   Смены, выручка
│   ├── tournament.json              Турнирная таблица
│   ├── test/                        Тестовые кадры (/test-cam)
│   └── backups/                     30 последних бэкапов
│
├── registry/                        ═══ РЕЕСТР УСТРОЙСТВ ═══
│   ├── registry.json                FBox: {ip, mac, ver, lane_id, status}
│   └── lanes.json                   Статическая привязка: {fbox_ip, display_ip, theme}
│
├── runtime/                         ═══ RUNTIME ═══
│   └── logs/
│       └── server.log               Основной лог (2× из-за handler bug)
│
├── scripts/                         ═══ ЭКСПЛУАТАЦИЯ ═══
│   ├── start.sh                     Запуск локально
│   ├── stop.sh                      Остановка
│   ├── deploy.sh                    Деплой на 192.168.2.62
│   └── backup.sh                    Бэкап data/ + config.yaml
│
├── frontdesk/                       ═══ LEGACY HTML АДМИНКА ═══
│   └── index.html                   Опциональный HTML-фронт
│
├── _patch_backups/                  ═══ БЭКАПЫ ПАТЧЕЙ ═══
│   ├── 20261107-110807/             Каждый патч → свой timestamp
│   ├── 20261107-111718/
│   ├── 20261107-111939/
│   ├── 20261107-114801/
│   ├── 20261107-120505/
│   └── ...
│
├── backups/                         ═══ ПРОД-БЭКАПЫ ═══
│   └── prod-192.168.2.62-YYYYMMDD-HHMMSS/
│
├── apply_*.py                       ═══ ПАТЧ-СКРИПТЫ ═══
│   ├── apply_bowsys_patches.py
│   ├── apply_safe_patches.py
│   ├── apply_foul_tv_patch.py
│   ├── apply_tvpanel_ws_patch.py
│   ├── apply_tvpanel_ws_fixed.py
│   ├── apply_tvpanel_10th_frame.py
│   ├── apply_state_manager_game_over.py
│   ├── apply_state_manager_fix2.py
│   ├── apply_game_results_fix.py
│   └── apply_log_dedup.py (опционально)
│
├── bowSys.service                   systemd unit
├── package.json                     Node deps (React, Vite, Tailwind)
├── vite.config.ts                   Vite конфиг
├── tailwind.config.js               Tailwind конфиг
├── tsconfig.json                    TypeScript конфиг
└── README.md                        Описание проекта
```

---

## Модуль за модулем — что внутри

### `server/` — Backend

#### `server/main.py`
**Роль:** сборка приложения.
- Загружает `config.yaml`
- Инициализирует `StateManager`, `UDPSender`, `RegistryManager`, `CameraClient`, `ShotController`
- Создаёт `asyncio.DatagramTransport` для UDP :8888 (listener) и :8890 (sender)
- Запускает FastAPI через `uvicorn` на :3000
- Регистрирует `broadcast_callback` (WS) в `shot_controller`
- Восстанавливает `lanes_snapshot.json` после рестарта

**Ключевые функции:**
```python
async def main():
    state_mgr = StateManager("data/lanes_snapshot.json")
    registry_mgr = RegistryManager("registry/registry.json", "registry/lanes.json")
    udp_sender = UDPSender()
    ws_hub = WebSocketHub()
    camera_client = CameraClient(config=camera_cfg)
    shot_ctrl = ShotController(state_mgr, udp_sender, registry_mgr, camera_client,
                               broadcast_callback=ws_hub.broadcast, config=cfg)
    await start_udp_listener(registry_mgr, shot_ctrl)
    app = create_app(...)
    config = uvicorn.Config(app, host="0.0.0.0", port=3000)
    await config.Server(config).serve()
```

---

#### `server/config.yaml`
**Роль:** статический конфиг (не меняется через UI).
```yaml
camera:
  enabled: true
  mode: classic          # classic | mock
  timeout_ms: 1500
  lanes:
    '1': {url: 'http://192.168.2.136/axis-cgi/jpg/image.cgi', auth_type: digest, username: bow, password: '...'}
    '2': {...}
    '3': {url: 'http://192.168.2.92/...'}
    '4': {url: 'http://192.168.2.92/...'}
  mock_showcase: false   # true → _SHOWCASE_MATCH сценарий

discovery:
  auto_send_set_server: true
  server_ip: 192.168.2.20

game:
  default_game_duration_min: 60
  guard_down_command: CYCLE
  guard_down_delay_ms: 1800
  lanes: [1, 2, 3, 4]
  post_impact_settle_ms: 2600

registry:
  heartbeat_timeout_s: 90
  lanes_path: registry/lanes.json
  registry_path: registry/registry.json

server:
  canonical_ip: 192.168.2.20
  host: 0.0.0.0
  port: 3000

udp:
  commands_port: 8890
  events_port: 8888
```

---

#### `server/api/fastapi_app.py` — **ГЛАВНЫЙ API** (800+ строк)

**Класс `create_app()`** — DI-контейнер, регистрирует все endpoints.

**Endpoints:**

| Группа | Endpoints |
|---|---|
| **Lanes** | `GET /api/lanes`, `GET /api/lanes/{id}`, `POST /api/lanes/{id}/start`, `POST /stop`, `POST /reopen`, `POST /preflight`, `POST /extend`, `POST /pause`, `POST /resume`, `POST /paid`, `PATCH /api/lanes/{id}`, `POST /players`, `DELETE /players/{i}`, `POST /link/{target}`, `POST /manual_shot`, `POST /finish_game`, `POST /test_banner` |
| **Players** | `POST /players/{i}/frames/{j}` (edit rolls), `PATCH /players/{i}` (rename) |
| **Camera** | `GET /api/camera/config`, `POST /config`, `POST /discover`, `POST /probe`, `POST /bind`, `GET /{lane}/calibration`, `POST /calibration`, `POST /calibrate/auto`, `GET/POST /rake_calibration`, `GET /rake_state`, `GET /snapshot`, `POST /test`, `POST /validate` |
| **TV** | `GET /api/tv/whoami`, `GET /api/display/lane/{id}`, `GET/POST /api/display/lane/{id}/theme` |
| **Messages** | `GET/POST /api/messages`, `DELETE /api/messages/{id}` |
| **Settings** | `GET/PUT /api/settings`, `GET/PUT /api/network/settings`, `GET/PUT /api/tariffs`, `GET/PUT /api/club/records` |
| **Registry** | `GET /api/registry`, `POST /api/discovery/scan`, `GET /pending`, `POST /bind` |
| **Stats** | `GET /api/stats`, `GET /api/logs`, `POST /api/shift/open`, `POST /api/shift/close`, `GET /api/health` |
| **Tournament** | `GET /api/tournament/{lane}/ranking`, `POST /reset`, `POST /update` |
| **Backups** | `GET /api/backups`, `POST /api/backups/create`, `POST /api/backups/restore` |
| **WebSocket** | `/ws` |
| **SPA** | `/`, `/admin`, `/tv/{lane}`, `/operator`, `/server`, `/equipment` — раздают `dist/index.html` |

**Ключевые функции:**

```python
def _manual_decide_action(ball, standing_pins, is_foul) -> str
    # strike_pulse | half_cycle | standard

async def _run_preflight(lane_id):
    # CYCLE → пауза → снимок → если 10 стоят: HALF_CYCLE; иначе: CYCLE

async def _manual_shot_impl(lane_id, payload, ...):
    # Fallback при сбое камеры. Использует _manual_decide_action,
    # после записи броска проверяет _completed → game_over=True + GAME_OVER broadcast

def format_display_state(lane, lane_id, ...):
    # Полный payload для TV: game/players/pins/last_shot/event_banner/foul_countdown
```

---

#### `server/api/ws_api.py`

```python
class WebSocketHub:
    subscribers: List[dict]   # {ws, lane_id, role}

    def register(ws) -> None
    def subscribe(ws, lane_id, role) -> None
    def unregister(ws) -> None

    async def broadcast(event_type, data)
    async def broadcast_to_lane(lane_id, event_type, data)
```

**События WS → клиентам:**
- `INIT_STATE` (при подключении)
- `STATUS`, `GAME_UPDATE`, `GAME_OVER`
- `SHOT_EVENT` (BD1_WAIT/BD2_WAIT/GUARD_DOWN/SHOT_READY/AWAIT_MANUAL)
- `FOUL_WARNING`, `FOUL_COUNTDOWN`, `FOUL_CONFIRMED`, `FOUL_CANCELLED`
- `TV_MESSAGE`, `MESSAGE_UPDATE`, `MESSAGE_CLEAR`
- `THEME_CHANGE`, `TARIFFS_UPDATE`, `STATS_UPDATE`, `SETTINGS_UPDATE`
- `REGISTRY_UPDATE`, `DISCOVERY_UPDATE`
- `CAMERA_FAILED`, `SENSOR_FAULT`, `SENSOR_FAULT_CLEARED`
- `SERVER_LOG` (ring buffer)
- `BOUNCE_DETECTED` (анти-отскок)

---

#### `server/api/system_api.py`
**Роутер `/api/system/*`:**
- `GET /monitor` — CPU/RAM/uptime
- `POST /power/reboot`, `/power/shutdown`
- `GET /time`
- `GET /tv/messages?lane=N&since=TS` — TV-объявления (polling 800 мс fallback)
- `POST /tv/messages` — отправить emoji/sticker/text

---

### `server/modules/` — бизнес-логика

#### `state_manager.py` — **КОНТЕЙНЕР СОСТОЯНИЯ**

```python
class ShotStatus:
    IDLE = "IDLE"
    BD1_WAIT = "BD1_WAIT"
    BD2_WAIT = "BD2_WAIT"
    GUARD_DOWN = "GUARD_DOWN"
    SHOT_READY = "SHOT_READY"
    AWAIT_MANUAL = "AWAIT_MANUAL"

class StateManager:
    lanes: Dict[int, dict]   # Главный источник истины

    def start_game(lane_id, players, duration_min, tariff, payment_type, ...)
    def stop_game(lane_id)
    def record_roll(lane_id, pins_knocked, is_foul=False)
        # → BowlingScorer.recalculate_player
        # → продвижение ball_in_frame/current_frame
        # → при all_done: game_completed_results (rolls НЕ сбрасываются)
        # → _persist()
    def _persist()
    def restore()
```

**Структура `lane`:**
```python
lane = {
    "id": 1,
    "status": "busy",            # free | busy | paused | time_expired | finished
    "mode": "time",              # time | game | mad_N
    "shot_state": "IDLE",
    "players": [
        {"name": "Игрок 1", "rolls": [10, 7, 3, ...], "frames": [...], "total_score": 60, "foul_rolls": []}
    ],
    "current_player_idx": 0,
    "current_frame": 5,
    "ball_in_frame": 2,
    "standing_pins": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    "foul": False,
    "foul_pending": None,        # или {token, deadline, window_sec}
    "event_banner": None,        # или {type, triggered_at, payload}
    "time_left_min": 47,
    "tariff": {...},
    "game_over": False,
    "game_results": None,
    "game_completed_results": [...],   # до публикации GAME_OVER
    "tournament_ranking": None,
    "club_records": None,
    "last_shot": {speed_cms, speed_kmh, pins_knocked, result},
    "pinsetter_2nd": False,
    "_shot_processing": False,   # защита от повторного броска
    "_guard_early_sent": False,
    "_suspected_reverse": False, # анти-отскок BD2→BD1
}
```

---

#### `shot_controller.py` — **STATE MACHINE БРОСКА** (~800 строк)

```python
class ShotController:
    def __init__(state_mgr, udp_sender, registry_mgr, camera_client, broadcast_callback, config)

    # Публичный API
    async def handle_event(event: FBoxEvent, lane_id: int)
    async def handle_discovery_event(event)

    # Обработчики событий FBox
    async def _handle_bd1_trip(lane, lane_id, event, fbox_ip)
    async def _handle_bd2_trip(lane, lane_id, event, fbox_ip)
    async def _handle_fol(lane, lane_id)
    async def _handle_shot_now(lane, lane_id, event, fbox_ip)
    async def _handle_pwr_timeout(lane, lane_id, event, fbox_ip)

    # Фол
    async def _confirm_foul(lane, lane_id, reason)
    async def _cancel_foul(lane, lane_id, token)
    async def _foul_pending_timer(lane_id, token, deadline)
    async def _foul_countdown_tick(lane_id, token, deadline)

    # Решение по реле
    def _decide_action(ball, standing_pins, prev_standing, is_foul) -> str
        # strike_pulse | half_cycle | standard

    # Импульсы (через настройки)
    def _pulse_ms(kind) -> int        # cycle | half | strike
    def _send_cycle(fbox_ip)
    def _send_half_cycle(fbox_ip)
    def _send_strike(fbox_ip)

    # Ранний гард
    def _schedule_early_guard(lane_id, to_pins_ms)
    async def _early_guard(lane_id, delay_s)

    # Вспомогательное
    def _rake_control_enabled() -> bool
    def _fouls_enabled() -> bool
    async def _start_new_game(lane, lane_id)     # сброс при первом броске после game_over
    async def _finalize_game(lane, lane_id, results)  # GAME_OVER broadcast
    async def _notify(event_type, data)          # → broadcast_callback
```

**Логика `_decide_action` (зафиксирована):**

| ball | standing | Условие | action |
|---|---|---|---|
| 1 | 0 | страйк | `strike_pulse` |
| 1 | 9 | сбита только 7 или только 10 | `half_cycle` |
| 1 | 10 | гуттер | `half_cycle` |
| 1 | 1-8 | партиал | `standard` |
| 2 | 0 | спэр | `standard` |
| 2 | 10 | гуттер | `half_cycle` |
| 2 | 1-9 | не добил | `standard` |
| 3 | 0 | 3-й страйк | `strike_pulse` |
| 3 | 10 | гуттер в бонусе | `half_cycle` |
| 3 | 1-9 | бонус закончился | `standard` |
| foul | 10 | — | `half_cycle` |
| foul | <10 | — | `standard` |

---

#### `protocol.py` — **КОНСТАНТЫ UDP**

```python
UDP_EVENTS_PORT = 8888
UDP_COMMANDS_PORT = 8890

# События FBox → сервер
EVT_BD1_TRIP = "BD1_TRIP"
EVT_BD2_TRIP = "BD2_TRIP"
EVT_SHOT_NOW = "SHOT_NOW"
EVT_FOL_DETECTED = "FOL_DETECTED"
EVT_2ND_PULSE = "2ND_PULSE"
EVT_PWR_ON = "PWR_ON"
EVT_PWR_OFF = "PWR_OFF"
EVT_PWR_TIMEOUT = "PWR_TIMEOUT"
EVT_PWR_WAKEUP_LOCAL = "PWR_WAKEUP_LOCAL"
EVT_CYC_PULSE = "CYC_PULSE"
EVT_HALF_CYCLE_PULSE = "HALF_CYCLE_PULSE"
EVT_STRIKE_PULSE_SENT = "STRIKE_PULSE_SENT"
EVT_SHOT_ACKED = "SHOT_ACKED"
EVT_BD2_TIMEOUT = "BD2_TIMEOUT"
EVT_SHOT_TIMEOUT = "SHOT_TIMEOUT"
EVT_SENSOR_FAULT = "SENSOR_FAULT"
EVT_SENSOR_OK = "SENSOR_OK"
EVT_GUARD_SAFETY = "GUARD_SAFETY_FIRED"  # deprecated 6.1.7
EVT_HB = "HB"
EVT_PONG = "PONG"
EVT_SERVER_SET = "SERVER_SET"
EVT_LANE_SET = "LANE_SET"

# Команды сервер → FBox
CMD_POWER_ON = "POWER_ON"
CMD_POWER_OFF = "POWER_OFF"
CMD_CYCLE = "CYCLE"
CMD_HALF_CYCLE = "HALF_CYCLE"
CMD_STRIKE_PULSE = "STRIKE_PULSE"
CMD_SHOT_ACK = "SHOT_ACK"
CMD_PING = "PING"
CMD_RESET = "RESET"
CMD_GET_PINS = "GET_PINS"
CMD_SET_IDLE_TIMEOUT = "SET_IDLE_TIMEOUT"
CMD_SET_TIMERS = "SET_TIMERS"
CMD_SET_LANE = "SET_LANE"
CMD_SET_SERVER = "SET_SERVER"
CMD_SET_DEVICE_ID = "SET_DEVICE_ID"

@dataclass
class FBoxEvent:
    name: str
    params: dict
    lane_id: Optional[str]
    source_ip: str
    raw: str

def parse_udp_event(text: str, source_ip: str) -> Optional[FBoxEvent]
    # "HB:lane1:up=824:r=0000:mac=...:did=f0001:ver=6.3.0:bd1=1:bd2=1:fol=0:2nd=1:lamp=0:rssi=-38:drops=0"
    # "BD2_TRIP:dt=1134:spd=26:to=3000:kmh=0.9"

def format_command(cmd, param=None) -> str
    # format_command("CYCLE", 700) → "CYCLE:700"
```

---

#### `udp_listener.py`

```python
async def start_udp_listener(registry_mgr, shot_controller, host="0.0.0.0", port=8888)
    # → asyncio.create_datagram_endpoint

class BoWSysUDPProtocol(asyncio.DatagramProtocol):
    def datagram_received(data, addr)
        # → handle_udp_packet()

def handle_udp_packet(data, addr, registry_mgr, shot_controller, loop)
    # 1. parse_udp_event
    # 2. if HB: process_heartbeat (с did, drops, inputs), обновить pinsetter_2nd
    # 3. if LANE_SET: log
    # 4. иначе: loop.create_task(shot_controller.handle_event(event, lane_id))
```

---

#### `udp_sender.py`

```python
class UDPSender:
    def __init__(port=8890, transport=None)

    def send_raw(ip, command_str, port=None) -> bool
    def send_command(ip, command, port=None) -> bool

    # Питание
    def power_on(ip), power_off(ip)

    # Импульсы (длительность настраивается)
    def cycle(ip, duration_ms=None)        # "CYCLE:700"
    def half_cycle(ip, duration_ms=None)   # "HALF_CYCLE:700"
    def strike_pulse(ip, duration_ms=None) # "STRIKE_PULSE:700"

    # Служебные
    def shot_ack(ip)
    def reset(ip), get_pins(ip), ping(ip)
    def set_idle_timeout(ip, seconds)      # "SET_IDLE_TIMEOUT:70"
    def set_timers(ip, bd2, safety, post, foul, guard)
    def set_lane(ip, lane_id)
    def set_device_id(ip, device_id)
```

**Лог:** `[UDP→] CYCLE:700 → 192.168.2.95:8890`

---

#### `registry_manager.py`

```python
class RegistryManager:
    devices: Dict[str, dict]         # {"fbox_lane1": {ip, mac, ver, lane_id, status}}
    static_lanes: Dict[str, dict]    # {1: {fbox_ip, display_ip, theme}}
    pending_devices: Dict[str, dict] # {ip: {discovered_at, state}}

    def get_fbox_ip_for_lane(lane_id) -> Optional[str]
    def get_device(key) -> dict
    def update_device(key, ip_address, mac)
    def handle_pong(ip)
    def handle_server_set(ip)
    def process_heartbeat(lane_str, ip, up, r, ver, mac, inputs, rssi, did="", drops=0)
    def _normalize_lane_id(raw) -> "lane1"
    def _normalize_mac(raw) -> "AA:BB:CC:DD:EE:FF"
```

**Discovery flow:**
1. Сервер шлёт `PING` → broadcast `255.255.255.255:8890`
2. FBox отвечает `PONG` на source
3. Сервер шлёт `SET_SERVER:192.168.2.20`
4. FBox: `SERVER_SET` ack
5. Админ кликает «Привязать» → `SET_LANE:lane1` → FBox сохраняет в NVS

---

#### `camera_client.py`

```python
class CameraClient:
    enabled: bool
    mode: str           # "classic" | "mock"
    timeout_ms: int
    lanes_cfg: Dict[str, dict]
    data_dir: str

    # Основное
    async def get_standing_pins(lane_id) -> Optional[List[int]]
    async def get_snapshot_image(lane_id) -> np.ndarray

    # Калибровка
    def get_calibration_data(lane_id) -> dict
    def save_calibration(lane_id, pin_positions, pin_radius_px, ...)
    def detect_pins_detailed(frame, calibration) -> dict  # ratios, statuses

    # Грабли
    async def get_rake_state(lane_id, threshold=60) -> dict
    async def save_rake_calibration(lane_id, points)

    # Диагностика
    async def test_lane_connection(lane_id, payload) -> dict
    async def capture_frame_with_meta(lane_id) -> (frame, is_live, error)
    async def _fetch_frame_with_error(url) -> (frame, error)
```

**Алгоритм детекции (classic):**
1. Захват кадра (JPEG HTTP / RTSP)
2. Для каждой из 10 ROI-мишеней (позиция из `laneN_calibration.json`)
3. Извлечь яркость в круге радиусом `pin_radius_px` (HSV, V/S/Gray профиль)
4. Классифицировать: `standing_threshold` (>0.6) / `fallen_threshold` (<0.2) / uncertain

**Профили освещения:** `day` (обычный свет) и `uv` (Cosmic Bowling, УФ).

---

#### `game_rules.py` — **СКОРИНГ** (проверено 18/18)

```python
class BowlingScorer:
    @staticmethod
    def calculate_frame_scores(rolls, max_frames=10) -> List[dict]
        # Возвращает: [{frame, rolls, global_start, is_strike, is_spare,
        #               frame_score, cumulative_score, completed}]

    @classmethod
    def calculate_total_score(rolls, max_frames=10) -> int
    @classmethod
    def is_game_complete(rolls, max_frames=10) -> bool
    @classmethod
    def get_game_results(players, max_frames=10) -> List[dict]
        # [{slot, name, score, place}], sorted by score

    @classmethod
    def recalculate_player(player, max_frames=10) -> dict
        # Обновляет player.frames и player.total_score

class TournamentTracker:
    sessions: Dict[str, Dict[str, dict]]
    def record_game(session_id, game_results)
    def get_ranking(session_id) -> List[dict]
    def replace_ranking(session_id, rows)
    def reset_session(session_id)

tournament_tracker = TournamentTracker("data/tournament.json")
```

---

#### `settings_manager.py`

```python
DEFAULT_SETTINGS = {
    "clubName": "Боулинг Центр",
    "laneCount": 4,
    "currency": "RUB",
    "taxRate": 20,
    "gameSettings": {
        # foul
        "foulsEnabled": True,
        "foulConfirmWindowSec": 5,
        "foulCountdownEnabled": True,
        "foulCountdownTickMs": 100,
        # guard / rake
        "guardDownCommand": "CYCLE",
        "guardDownDelayMs": 1800,
        "guardLeadMs": 150,
        "rakeReturnTimeoutSec": 15,
        "rakeThreshold": 60,
        "rakeControlEnabled": True,
        "preflightEnabled": True,
        # pulse durations
        "pulseCycleMs": 700,
        "pulseHalfCycleMs": 700,
        "pulseStrikeMs": 700,
        # anti-bounce
        "bounceWindowMs": 5000,
        # protective timers
        "sensorFaultWaitMs": 4000,
        "safetyToPinsMs": 3500,
        "postImpactMs": 2600,
        "foulLockMs": 400,
        "safeGuardMs": 2500,
        # misc
        "pwrIdleTimeoutSec": 70,
        "pwrSleepWhileBusy": True,
        "ballSpeedScale": 1.0,
    },
    "tvSettings": {"themeId": "modern-dark", "resolution": "1920x1080", "scale": 100, "quality": 3, ...},
    "networkSettings": {canonicalIp, subnetMask, gateway, broadcastIp, udpEventsPort, ...}
}

def pulse_ms(settings_mgr, kind: str) -> int
    # kind: "cycle" | "half" | "strike" → 700

class SettingsManager:
    def __init__(path="data/settings.json")
    def get() -> dict
    def update(patch) -> dict   # deep_merge + atomic_write
```

---

#### `persistence.py`

```python
def atomic_write_json(path, data, fsync=False)
    # tmp → rename → fsync, без риска порванной записи

def safe_read_json(path, default=None)
    # try/except с fallback
```

---

#### `lane_utils.py`

```python
def lane_to_camel(lane) -> dict
    # snake_case → camelCase для API/TV:
    #   current_frame → currentFrame
    #   ball_in_frame → ballInFrame
    #   foul_pending → foulPending
    #   event_banner → eventBanner
    #   total_score → totalScore
    # и т.д.

def lane_payload(lane_id, lane) -> dict
    # {"lane_id": N, "lane": camel_lane}

def compute_tv_mode(lane) -> str
    # "idle" | "play" | "warning" | "expired" | "sleep"
```

**⚠ Известный баг:** `lane_to_camel` не рекурсирует в `players[]` — `total_score` внутри `players` остаётся snake. TvPanel использует fallback.

---

#### `tv_message_bus.py`

```python
class TVMessageBus:
    _history: List[dict]

    def send(lane_id, kind, content, duration_ms=3000, style="default", ...) -> dict
        # kind: "emoji" | "sticker" | "text" | "animation"
        # style: "default" | "celebration" | "warning" | "fun"
        # → добавляет в _history → broadcast через WS (set_ws_broadcast)

    def poll(lane_id, since_ts=0.0, limit=10) -> List[dict]
        # Для polling fallback (800 мс)

tv_bus = TVMessageBus()
```

---

#### `tariff_engine.py`, `tariffs_manager.py`, `session_manager.py`, `stats_manager.py`, `club_records.py`, `backup_manager.py`

| Файл | Роль |
|---|---|
| `tariff_engine.py` | `extend_session`, `rebalance_tariff`, расчёт времени/игр/MAD |
| `tariffs_manager.py` | CRUD `data/tariffs.json` |
| `session_manager.py` | `transfer_lane(src, dst)` — перенос игрока, `split_roster(src, dst, indices)` — разделение |
| `stats_manager.py` | Смена (open/close), выручка, `compose(active, total)` |
| `club_records.py` | Top-5 рекордов, `update(lane_id, results)` |
| `backup_manager.py` | `create()`, `restore(name)`, `list_backups()` |

---

### `fbox32/Fbox7/` — ESP32 прошивка

#### `Fbox7.ino` (~1200 строк)

**Структура:**

```cpp
// 1. ISR (RISING, активный HIGH)
void IRAM_ATTR isrBD1()   { flagBD1 = true; lastBD1Trig = millis(); }
void IRAM_ATTR isrBD2()   { flagBD2 = true; }
void IRAM_ATTR isrFOL()   { flagFOL = true; }
void IRAM_ATTR isr2ND()   { flag2ND = true; }

// 2. State machine броска
enum ShotState { SHOT_IDLE, SHOT_BD2_WIN, SHOT_TIMING, SHOT_READY };
ShotState shotState = SHOT_IDLE;

void onBD1Trip()   { /* открыть окно BD2 */ }
void onBD2Trip()   { /* dt → spd = 30*1000/dt; to = 260*1000/spd */ }
void tickShot()    { /* SHOT_TIMING → по времени → SHOT_NOW */ }
void onFOLPulse()  { queueUdp("FOL_DETECTED"); _foulCycAt = millis(); }
void on2NDPulse()  { queueUdp("2ND_PULSE"); }

// 3. Реле
struct RelayState { bool on; uint32_t offAt; };
RelayState relays[3];   // PWR, CYC, 1/2
uint32_t _lampOffAt;

bool relaySet(idx, on, durMs)   // с MAX_ACTIVE_RELAYS, FOL-маской
bool pinWrite(pin, on)
bool startSequence(pinA, durA, gap, pinB, durB)   // для HALF_CYCLE
bool startHalfCycle(halfMs)     // CYC + gap + 1/2
bool startStrikePulse(lampMs)   // только LAMP (6.3.0)
void tickSeq()                  // продвижение sequence

// 4. UDP
void sendUdpNow(s)
void queueUdp(s)        // очередь 32 пакета, счётчик drops
void flushUdpQueue()

// 5. Обработчик команд
void handleServerCommand(cmd, remote_ip, remote_port) {
    // POWER_ON, POWER_OFF, CYCLE[:ms], HALF_CYCLE[:ms], STRIKE_PULSE[:ms],
    // SHOT_ACK, RESET, GET_PINS, PING,
    // SET_IDLE_TIMEOUT, SET_SERVER, SET_LANE, SET_DEVICE_ID, SET_TIMERS
}

// 6. Heartbeat (каждые 30 с)
void sendHeartbeat() {
    // "HB:lane1:up=824:r=0000:mac=8440E3D8CBB0:did=f0001:ver=6.3.0:bd1=1:bd2=1:fol=0:2nd=1:lamp=0:rssi=-38:drops=0"
}

// 7. Discovery (если server не настроен)
void handleDiscovery() {
    // "FBOX_HELLO:mac=...:lane=lane1:ver=6.3.0" → 255.255.255.255:8888
}

// 8. Power Save (70 с бездействия)
if (relays[0].on && (now - lastActivityMs > _idleTimeoutMs)) {
    relaySet(0, false, 0);
    queueUdp("PWR_TIMEOUT:timeout_s=70");
}

// 9. WebSocket debug :81
// 10. HTTP config :80  (static IP, server IP, lane ID)
// 11. ArduinoOTA :3232
```

**setup():**
```cpp
pinMode(PIN_BD1, INPUT_PULLUP);  attachInterrupt(...);
Serial.begin(115200); loadServerIP(); loadLaneId(); ...
WiFi.begin(WIFI_SSID, WIFI_PASS);
ArduinoOTA.begin();
udp.begin(8889);  udpCmd.begin(8890);
ws.begin(); http.begin();
initWatchdog();
```

**loop():**
```cpp
esp_task_wdt_reset();
ArduinoOTA.handle(); ws.loop(); http.handleClient();
handleDiscovery();
udpCmd.parsePacket() → handleServerCommand();
// ISR флаги → onBD1Trip/onBD2Trip/onFOLPulse/on2NDPulse
tickShot(); tickSeq();
// HB каждые 30 с, STATUS broadcast каждые 500 мс
```

---

#### `config.h`

```cpp
// Идентификация
#define LANE_ID_DEFAULT     "lane1"
#define FW_VERSION          "6.3.0"     // было 6.1.7, пропатчено
#define OTA_HOST            "amf-fbox-01"

// Пины
#define PIN_BD1   16
#define PIN_BD2   17
#define PIN_FOL   27
#define PIN_2ND   32
#define PIN_LED   2
#define PIN_PWR   12
#define PIN_CYC   13
#define PIN_1_2   14
#define PIN_LAMP  15

// Реле
#define RELAY_ON_LEVEL   HIGH
#define RELAY_OFF_LEVEL  LOW
#define MAX_ACTIVE_RELAYS 2

// Геометрия (пропатчено: было 300/2600, ×10)
#define DIST_BD1_BD2_CM   30.0f
#define DIST_BD2_PINS_CM  260.0f

// Валидация скорости
#define MIN_DT_MS         20
#define MAX_DT_MS         3500
#define MAX_TO_PINS_MS    3000
#define DEF_TO_PINS_MS    250

// Тайминги камеры
#define POST_IMPACT_MS    2600

// Импульсы (дефолты, сервер переопределяет)
#define DEF_CYC_MS          500
#define RELAY_MAX_PULSE_MS  10000
#define HALF_CYC_CYC_MS     300
#define HALF_CYC_GAP_MS     400
#define HALF_CYC_HALF_MS    800    // переопределяется HALF_CYCLE:<ms>
#define STRIKE_LAMP_MS      500    // переопределяется STRIKE_PULSE:<ms>

// Антидребезг
#define DEBOUNCE_BD_MS      500
#define DEBOUNCE_FOL_MS     500
#define DEBOUNCE_2ND_MS     200

// Защитные таймеры
#define SAFE_BD2_WAIT_MS    4600
#define SAFE_TO_PINS_MS     3500
#define SAFE_GUARD_MS       2500
#define FOUL_CYC_LOCK_MS    800    // переопределяется SET_TIMERS:foul=400
#define PWR_TIMEOUT_MS      70000

// Сеть / порты
#define UDP_PC_PORT         8888
#define UDP_LOCAL_PORT      8889
#define UDP_CMD_PORT        8890
#define WS_PORT             81
#define HTTP_PORT           80
#define OTA_PORT            3232

// FOL EMI / blanking
#define FOUL_BLANK_AFTER_OFF_MS  500
#define FOUL_BLANK_AFTER_ON_MS   150
#define FOUL_BLANK_AFTER_SEQ_MS  2000
#define FOUL_BLANK_BOOT_MS       1000
#define INPUT_BOOT_BLANK_MS      1500
```

---

#### `secrets.h` (не в git)

```cpp
#define WIFI_SSID     "Keenetic-XXXX"
#define WIFI_PASS     "XXXXXXXX"
#define WIFI_SSID_ALT "..."
#define WIFI_PASS_ALT "..."
#define OTA_PASS      "XXXXXXXX"
```

---

### `src/` — React Frontend

#### `src/App.tsx`
- Router: `/admin` (FrontDesk), `/operator`, `/tv/:lane`, `/equipment`, `/server`
- WebSocket (глобальный) — `useWebSocket()`
- `INIT_STATE` при подключении

#### `src/modules/Equipment/EquipmentPanel.tsx` (~1500 строк)

**Главный компонент `EquipmentPanel`:**
- `activeSubTab`: `"overview" | "cameras" | "bcms" | "discovery" | "network" | "timers" | "wizard"`
- Состояние: `camerasSafe`, `bcmsSafe`, `cameraConfig`, `discoveredDevices`, `localNet`

**Дочерние компоненты:**

| Компонент | Роль |
|---|---|
| `renderCameraCard(cam)` | ESP32-CAM карточка: стрим, статус, confidence, кнопка «Калибровка» |
| `renderBCMCard(bcm)` | FBox32: реле, пины, RSSI, uptime |
| `RakeCalibrationCard` | Калибровка грабель: 2-4 точки на кадре |
| `TimersPanel({settings, onUpdateSettings})` | Все таймеры: бросок, грабли, защитные FBox, фол, PWR, TV |
| `WizardPanel({settings, cameraConfig, bcms})` | Пошаговая диагностика (5 шагов) |
| `TimerNum` | Универсальный input number |

**Группы контролов (TimersPanel):**
- **Бросок / грабли:** preflightEnabled, rakeControlEnabled, guardDownCommand, guardDownDelayMs, rakeReturnTimeoutSec, rakeThreshold
- **Защитные FBox:** sensorFaultWaitMs, safetyToPinsMs, postImpactMs, foulLockMs, safeGuardMs, guardLeadMs, ballSpeedScale
- **Фол:** foulConfirmWindowSec, foulsEnabled
- **PWR:** pwrIdleTimeoutSec, pwrSleepWhileBusy
- **TV:** warnMinutes, sleepTimeoutMin

---

#### `src/modules/TvPanel/TvPanel.tsx` (~1500 строк)

**Топ-уровень:**
```typescript
export const TvPanel = ({ lane, settings }) => {
    // Состояния:
    // - activeBanner (STRIKE/SPARE/...)
    // - tvMsg (TV_MESSAGE emoji/sticker)
    // - foulLeft (отсчёт фола)
    // - postGameVisible (overlay 90 с)
    // - tvMode ("idle" | "play" | "warning" | "expired" | "sleep")

    if (!lane || lane.status === "free") {
        if (tvMode === "sleep") return <SleepShow .../>
        return <IdleShow .../>
    }
    return <основной экран />
}
```

**Дочерние компоненты:**

| Компонент | Роль |
|---|---|
| `EventBanner({ type, laneKey, tone, quality })` | STRIKE/SPARE/FOUL/TURKEY/... + FX-слой |
| `FxLayer({ variant, color })` | shockwave / rays / lightning / confetti / flames / shake / ... |
| `Confetti({ color, count })` | Падающие прямоугольники |
| `Shatter()` | Разлёт осколков для 3+ страйков |
| `IdleShow({ laneId, clubName })` | Анимированная заставка свободной дорожки (5 фаз) |
| `IdlePins({ variant })` | SVG-кегли |
| `SleepShow({ clubName, laneId })` | Спящий режим (волны) |
| `PinSVG` | Реалистичная SVG-кегля с полосами |
| `formatRoll(idx)` | X / / / - / F / число |
| `calcPlayerScore(player)` | Fallback total |
| `pickRandom`, `pickContentAnim`, `pickBannerAnim` | Выбор эффекта |

**Основной экран:**
- Header: клуб, дорожка, тариф, таймер, статус, звук, foul-pending, счёт
- Score table: 10 фреймов × N игроков
- Footer: pin-deck, speed, current/next player
- TickerBar
- Overlays: paused, settlement, post-game, expired, sleep

**Темы (`THEMES`):**
```typescript
const THEMES = {
    "modern-dark": { bg, headerBg, accent, ... },
    "classic-wood": {...},
    "neon-night": {...},
    "minimal-light": {...},
    "retro-8bit": {...},
    "pro-league": {...},
    "cosmic": {...},
    "ocean": {...},
    "cyber-neon": {...},
    "royal-gold": {...},
    "kids-pop": {...},
    "matrix-green": {...},
};
```

**Tone (озвучка):**
- `standard` — STRIKE!, SPARE!, ЗАСТУП!
- `kids` — эмодзи (⭐, 🎳, 🦃), без текста
- `adult` — нецензурная лексика (TONE_BANNER.adult)

**Quality (производительность):**
- `quality: 1` — без FX, только текст
- `quality: 2` — базовые FX, без confetti
- `quality: 3` — все FX + confetti
- `quality: 4-5` — extended (Shatter, shake)

---

#### `src/modules/TvPanel/tvSounds.ts`

```typescript
class TVSoundEngine {
    ctx: AudioContext | null
    enabled: boolean
    _volume: number
    unlocked: boolean

    init()                   // создать AudioContext
    unlock()                 // resume() после первого жеста
    setEnabled(v)
    setVolume(v)

    // Синтез
    tone(freq, dur, when, type, gain)
    slide(from, to, dur, when, type, gain)
    thump(when, gain)

    // События (5 вариантов)
    event(type, variantIndex)  // STRIKE/SPARE/TURKEY/.../FOUL/GUTTER/MISS/SPLIT
    strike(), spare(), double(), triple(), turkey(), quad(),
    fivePlus(), perfect(), foul(), gutter(), miss(), split(),

    // TV-сообщения
    tvMessage(style)         // celebration/warning/fun/default
    button()
}

export const tvSounds = new TVSoundEngine();
```

**Notes map:**
```typescript
const notesMap = {
    STRIKE:    [523, 659, 784, 1046],
    SPARE:     [659, 784, 1046],
    TURKEY:    [523, 659, 784, 1046, 1318, 1568],
    FOUL:      [233, 196, 155, 116],   // нисходящие
    ...
};
```

---

#### `src/modules/TvPanel/themes/*.css`

CSS-переменные для каждой темы:
```css
:root {
    --bg: #030712;
    --header-bg: rgba(15, 23, 42, 0.75);
    --accent: #2563eb;
    --accent-text: #3b82f6;
    --accent-glow: 0 0 30px rgba(37, 99, 235, 0.35);
    --card-bg: rgba(15, 23, 42, 0.5);
    --card-border: rgba(255, 255, 255, 0.08);
    --text-primary: #ffffff;
    --text-secondary: #94a3b8;
    --timer-bg: #2563eb;
    --ticker-bg: #1e293b;
    --event-strike: #f59e0b;
    --event-foul: #ef4444;
    --font-family: ...;
}
```

Переключение: `document.getElementById('theme-css').href = '/tv/themes/{name}.css'`.

---

#### `src/styles/tv-extra.css` (~2000 строк)

**Группы:**

| Группа | Что |
|---|---|
| `tv-fx-*` | shockwave, rays, lightning, sweep, sparkle, flames, shake, glitch, vignette, slowmo, flash-red, crack, explosion, rings, starburst, matrix, hearts, slashes, tornado, rain, snow, bubbles, spiral, shine |
| `anim-*` | 17 continuous animations: bounce, wobble, spin, pulse, float, shake, flip, slide, tada, jello, heartbeat, zoom-fade, swing, roll, shine, rainbow, flicker |
| `tv-msg-*` | TV-сообщения (overlay, rain, sparkle, gradient) |
| `tv-postgame*` | Post-game overlay |
| `tv-expired-*` | Время истекло |
| `tv-sleep-*` | Спящий режим |
| `tv-warn-*` | Warning (последние минуты) |
| `tv-foul-pending*` | Ожидание фола |
| `tv-adult-*` | Значок 18+ |
| `tv-rake-*` | «Грабли работают» |
| `tv-idle-*` | Idle show (заставка) |
| `tv-theme-*` | Модификаторы тем |
| `tv-res-hd/2k/4k` | Плотность для разрешений |
| `tv-kids-*` | Детские баннеры |

---

### `tv/` — Legacy Vanilla TV

| Файл | Роль | Статус |
|---|---|---|
| `tv/index.html` | ES5-версия TV | ⚠️ Legacy, вероятно не используется |
| `tv/tv.js` | ES5 vanilla JS | ⚠️ Legacy — при FOUL не обрабатывает `FOUL_*` events |
| `tv/tv.css` | Стили vanilla | ⚠️ Legacy |
| `tv/offline.html` | Заглушка при offline | Используется если настроен |

**Проверка:**
```bash
grep -rn "tv/tv.js\|tv/index.html" server/  # если пусто — можно удалять
```

---

### `data/` — Runtime

| Файл | Формат | Что внутри |
|---|---|---|
| `settings.json` | JSON | Главные настройки (pulse*Ms, foul*, tv*) |
| `tariffs.json` | JSON | `[{id, name, price, mode}]` |
| `messages.json` | JSON | `[{id, text, lanes, severity, expires_at}]` |
| `lanes_snapshot.json` | JSON | Все lane dicts (для восстановления) |
| `lane1_calibration.json` | JSON | `{pin_positions: {1: [x,y], ...}, pin_radius_px, standing_threshold, fallen_threshold}` |
| `lane1_homography.npy` | NumPy | Матрица 3×3 |
| `lane1_rake.json` | JSON | `{points: [{x,y,r}], configured: bool}` |
| `club_records.json` | JSON | `{best: [{name, score, lane, date}], games_played, updated}` |
| `stats.json` | JSON | `{shift: {opened_at, closed_at, ...}, revenue, ...}` |
| `tournament.json` | JSON | `{sessions: {order_id: {player_name: {games, wins, total, best}}}}` |
| `backups/` | dir | `YYYYMMDD-HHMMSS/` бэкапы |
| `test/` | dir | Тестовые кадры |

---

### `registry/` — Реестр устройств

| Файл | Формат |
|---|---|
| `registry.json` | `{fbox_lane1: {ip, mac, ver, lane_id, status, last_seen, inputs: {...}, relays: {...}, rssi, uptimeSec}}` |
| `lanes.json` | `{1: {fbox_ip, display_ip, theme}}` |

---

### `runtime/logs/`

| Файл | Что |
|---|---|
| `server.log` | Основной лог (2× из-за двойного handler) |

---

### `scripts/`

| Файл | Роль |
|---|---|
| `start.sh` | `uvicorn server.main:app` (или `python -m server.main`) |
| `stop.sh` | `pkill -f server.main` |
| `deploy.sh` | `rsync` на `bowling@192.168.2.62`, сохранение `data/` + `config.yaml` |
| `backup.sh` | `tar czf data/ config.yaml registry/` |

---

### `_patch_backups/`

Каждый `apply_*.py` создаёт `<timestamp>/` с копиями изменённых файлов:
```
20261107-120505/
├── server/
│   └── modules/
│       └── state_manager.py    ← бэкап ПЕРЕД патчем
├── src/
│   └── modules/
│       └── TvPanel/
│           └── TvPanel.tsx
└── fbox32/
    └── Fbox7/
        ├── config.h
        └── Fbox7.ino
```

Откат: `python3 apply_*.py --revert` → восстанавливает из последнего `_patch_backups/<timestamp>/`.

---

## Сводная таблица «файл → модуль»

| # | Файл | Модуль |
|---|---|---|
| 1 | `server/main.py` | Bootstrap |
| 2 | `server/api/fastapi_app.py` | REST + WS API |
| 3 | `server/api/ws_api.py` | WebSocket Hub |
| 4 | `server/api/system_api.py` | System router |
| 5 | `server/modules/state_manager.py` | Lane state + scoring |
| 6 | `server/modules/shot_controller.py` | Shot state machine |
| 7 | `server/modules/protocol.py` | UDP protocol |
| 8 | `server/modules/udp_listener.py` | UDP receive |
| 9 | `server/modules/udp_sender.py` | UDP send |
| 10 | `server/modules/registry_manager.py` | Device registry |
| 11 | `server/modules/camera_client.py` | OpenCV detector |
| 12 | `server/modules/game_rules.py` | Bowling scorer |
| 13 | `server/modules/settings_manager.py` | Settings |
| 14 | `server/modules/persistence.py` | Atomic JSON |
| 15 | `server/modules/log_handler.py` | Ring buffer |
| 16 | `server/modules/lane_utils.py` | snake→camel |
| 17 | `server/modules/tv_message_bus.py` | TV messages |
| 18 | `server/modules/tariff_engine.py` | Pricing |
| 19 | `server/modules/tariffs_manager.py` | Tariffs CRUD |
| 20 | `server/modules/session_manager.py` | Transfers |
| 21 | `server/modules/stats_manager.py` | Stats |
| 22 | `server/modules/club_records.py` | Records |
| 23 | `server/modules/backup_manager.py` | Backups |
| 24 | `fbox32/Fbox7/Fbox7.ino` | ESP32 firmware |
| 25 | `fbox32/Fbox7/config.h` | Hardware constants |
| 26 | `fbox32/Fbox7/secrets.h` | WiFi/OTA (не в git) |
| 27 | `src/modules/Equipment/EquipmentPanel.tsx` | Admin equipment |
| 28 | `src/modules/Equipment/CameraCalibrationModal.tsx` | 10-pin calib |
| 29 | `src/modules/Equipment/CameraBindingModal.tsx` | Camera bind |
| 30 | `src/modules/TvPanel/TvPanel.tsx` | TV display |
| 31 | `src/modules/TvPanel/tvSounds.ts` | Web Audio synthesis |
| 32 | `src/modules/TvPanel/TickerBar.tsx` | Ticker |
| 33 | `src/modules/TvPanel/themes/*.css` | Themes |
| 34 | `src/styles/tv-extra.css` | TV FX |
| 35 | `tv/tv.js` | Legacy vanilla |
| 36 | `data/settings.json` | Runtime settings |
| 37 | `data/laneN_*.json` | Calibration |
| 38 | `data/club_records.json` | Records |
| 39 | `registry/registry.json` | FBox registry |
| 40 | `registry/lanes.json` | Static lane map |
| 41 | `runtime/logs/server.log` | Logs |
| 42 | `server/config.yaml` | Static config |
| 43 | `apply_*.py` | Patch scripts |

---

## Как ориентироваться

**«Хочу добавить фичу по броску»** → `server/modules/shot_controller.py` (`_handle_shot_now`, `_decide_action`)

**«Хочу добавить фичу по фолам»** → `shot_controller._handle_fol`, `_confirm_foul`, `_foul_countdown_tick` + `TvPanel.tsx` (WS handler)

**«Хочу изменить камеру»** → `server/modules/camera_client.py` + `src/modules/Equipment/CameraCalibrationModal.tsx`

**«Хочу добавить настройку»** → `settings_manager.py` `DEFAULT_SETTINGS` + `EquipmentPanel.tsx` `TimersPanel` + `shot_controller._pulse_ms`/`_get_gs`

**«Хочу изменить TV-вид»** → `src/modules/TvPanel/TvPanel.tsx` + `src/styles/tv-extra.css` + `themes/*.css`

**«Хочу изменить скоринг»** → `server/modules/game_rules.py` (проверено 18/18 сценариев — **не ломать**)

**«Хочу изменить железо»** → `fbox32/Fbox7/config.h` (пины, геометрия) + `Fbox7.ino` (логика)

**«Хочу изменить протокол»** → `server/modules/protocol.py` + `protocol.md` + `protocol.json` + `Fbox7.ino` `handleServerCommand`

**«Хочу изменить калибровку»** → `data/laneN_calibration.json` + `CameraCalibrationModal.tsx`

**«Хочу изменить тарифы»** → `data/tariffs.json` + `tariff_engine.py` + `tariffs_manager.py`

**«Хочу изменить сеть/discovery»** → `udp_listener.py` + `udp_sender.py` + `registry_manager.py`

Эта карта позволяет найти нужный файл по любому функциональному запросу.
