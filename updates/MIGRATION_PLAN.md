# BoWSys Migration & Standardization Plan

## 1. Цели и задачи
Приведение программно-аппаратного комплекса BoWSys (ESP32 FBox32 v5.1 + Python Backend + React FrontDesk + ESP32 Display) к единому архитектурному стандарту, устранение дублирования серверов и протокольных нестыковок.

## 2. Архитектурные решения

### 2.1. Единый процесс Python Backend (FastAPI + uvicorn)
- **Порт 8000**: Единая точка входа для REST API (`/api/*`) и WebSocket (`/ws`).
- **Asyncio Event Loop**: Все подсистемы (UDP Listener :8888, UDP Sender :8890, FastAPI HTTP, FastAPI WebSocket, StateManager, ShotController, RegistryManager) работают в едином неблокирующем цикле событий.
- Удаляются устаревшие `SimpleRESTHandler` (HTTPServer в отдельном треде) и независимый `websockets.serve` на порту 8001.

### 2.2. Протокол обмена с клиентами (FrontDesk и Display)
- **Чистый WebSocket (RFC 6455)**:
  - Адрес: `ws://<server_ip>:8000/ws`
  - Формат сообщений: `{"type": "<EVENT_NAME>", "data": {...}}`
  - Поддерживаемые события: `STATUS`, `GAME_UPDATE`, `SHOT_EVENT`, `REGISTRY_UPDATE`, `ERROR_EVENT`.
- На стороне FrontDesk Express-сервер (`:3000`) в режиме разработки проксирует `/api/*` на `http://127.0.0.1:8000/api/*` и WebSocket `/ws` на `ws://127.0.0.1:8000/ws`.

### 2.3. Исправление сетевых параметров и конфигураций
- **Канонический IP сервера**: `192.168.2.20` (интерфейс `enp3s0`).
  - `registry/lanes.json`: `server.ip = "192.168.2.20"`.
  - `display/display.ino`: `SERVER_IP = "192.168.2.20"`, `WIFI_SSID = "Keenetic"`, `WIFI_PASS = "Gas9404009"`, `SERVER_PORT = 8000`, путь `/ws`.
  - Предупреждение о двойном сетевом интерфейсе (`wlan0` / `enp3s0`) добавлено в документацию и README с указанием настройки Server IP в FBox32 Web UI.
- **Очистка `registry/registry.json`**:
  - Устранение захардкоженных фейковых записей (`1700000000`).
  - При отсутствии реальных HB статус инициализируется как `unknown`.
- **Конфигурация**: `server/config.yaml` — единственный источник портов и путей.

## 3. Этапы реализации
1. **Подготовка и фикс конфигураций**: исправление `lanes.json`, `registry.json`, `config.yaml`.
2. **Миграция `server/` на FastAPI + uvicorn**:
   - `server/api/fastapi_app.py` / обновление `server/main.py`.
   - Интеграция WebSocket `/ws` с регистрацией в `WebSocketHub`.
   - Перенос REST-роутов в FastAPI `APIRouter`.
3. **Обновление FrontDesk & Express Proxy**:
   - Настройка проксирования `/api` и `/ws` в `server/index.ts`.
   - Обновление `src/App.tsx` для использования единого WebSocket-клиента.
4. **Обновление прошивки табло `display/display.ino`**:
   - Настройка Wi-Fi сети Keenetic.
   - Подключение WebSocket-клиента к `:8000/ws`.
   - Параметризация `LANE_ID`.
5. **Тестирование**:
   - `tests/test_game_rules.py`
   - `tests/test_udp_parsing.py`
   - `tests/test_api_lanes.py`
   - `tests/test_registry_hb.py`
   - `tests/test_ws_bridge.py`
6. **Скрипты запуска и автоматизации**:
   - `scripts/start_server.sh` (uvicorn / FastAPI).
   - `scripts/stop_all.sh` (корректная остановка всех процессов).
   - `scripts/fix_and_run.sh` (исправление awk и логов).
7. **Документация**:
   - Обновление `README.md` с пошаговыми инструкциями.
   - Обновление `docs/architecture.md`.

## 4. Post-migration fixes (Bugfixes)
- **UDPSender**: добавлен метод `send_command(ip, cmd, port)` для унификации команд (автопоиск, биндинг). Логирование приведено к виду `[UDP→] CMD → IP:PORT`.
- **RegistryManager**: исправлена загрузка `registry.json` — мок-данные (`1700000000`) игнорируются или помечаются как `unknown`.
- **RegistryManager**: добавлен метод `update_device` для ручной привязки (биндинга) через API.
- **Discovery**: уточнено, что активный `PING` поддерживается только в FBox32. ESP32-CAM и Display не отвечают на UDP PING (прошивка не поддерживает).
- **Registry**: `registry.json` очищен от тестовых данных.
- **FastAPI**: исправлены вызовы `udp_sender` в `/api/discovery/scan` и `/api/registry/bind`.

## 5. Ограничения и особенности
- **Автопоиск**: покрывает только FBox32.
- **MAC-адреса**: в Heartbeat-пакетах отсутствуют. Привязка в UI осуществляется по IP.
- **Сеть**: сервер должен иметь статический IP `192.168.2.20`. 

## 6. Требования к прошивке (v5.2.0+)
Для работы полного цикла автопоиска обязательна прошивка **FBox32 v5.2.0**:
- **PONG** отправляется на source port (находит платы до настройки).
- Команда **SET_SERVER:<ip>** для удаленной привязки.
- Автоматическая регистрация при первом Heartbeat.
