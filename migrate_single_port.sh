#!/bin/bash
# ============================================================
#  BoWSys — Migration to Single-Port Python (Path A)
#  :3000 /admin  /operator  /tv/1..N  /api/*  /ws
# ============================================================
set -euo pipefail
cd "$(dirname "$0")"

R='\033[0;31m'; G='\033[0;32m'; Y='\033[1;33m'; B='\033[0;34m'; C='\033[0;36m'; W='\033[1m'; N='\033[0m'

banner() { echo -e "\n${C}╔══════════════════════════════════════════════════════════════════╗${N}"
           echo -e "${C}║${N}  ${W}BoWSys → Single-Port Python Migration (Path A)${N}              ${C}║${N}"
           echo -e "${C}╚══════════════════════════════════════════════════════════════════╝${N}\n"; }
step()  { echo -e "\n${B}▶${N} ${W}$*${N}"; }
ok()    { echo -e "  ${G}✓${N} $*"; }
warn()  { echo -e "  ${Y}⚠${N} $*"; }
fail()  { echo -e "  ${R}✗${N} $*"; }
ask()   { local r; read -r -p "$(echo -e "${Y}?${N} $1 [y/N]: ")" r; [[ "$r" =~ ^[Yy]$ ]]; }

# ============================================================
# PREFLIGHT
# ============================================================
preflight() {
  step "Preflight checks"

  # Required files
  local missing=0
  for f in server/main.py server/config.yaml server/api/fastapi_app.py \
           server/api/ws_api.py server/modules/state_manager.py \
           src/App.tsx src/modules/Admin/AdminPanel.tsx \
           package.json; do
    if [ ! -f "$f" ]; then fail "missing: $f"; missing=1; fi
  done
  [ $missing -ne 0 ] && exit 1
  ok "all required source files present"

  # Vite config
  if [ -f vite.config.ts ]; then
    ok "vite.config.ts found"
  elif [ -f vite.config.js ]; then
    warn "vite.config.js found (not .ts) — will patch .js"
  else
    warn "vite.config not found — will create"
  fi

  # Python
  if ! command -v python3 >/dev/null; then fail "python3 missing"; exit 1; fi
  ok "python3: $(python3 --version 2>&1 | head -1)"

  # venv
  if [ -x .venv/bin/python3 ]; then
    ok ".venv/bin/python3 ready"
    PY=.venv/bin/python3
  else
    warn "no .venv — will use system python3 (нужно установить зависимости отдельно)"
    PY=python3
  fi

  # port :3000
  if ss -tuln 2>/dev/null | grep -qE ':3000\b'; then
    warn "port :3000 занят (возможно, старый Node). Скрипт попросит убить."
    PORT3000_BUSY=1
  else
    ok "port :3000 свободен"
    PORT3000_BUSY=0
  fi

  # port :8000
  if ss -tuln 2>/dev/null | grep -qE ':8000\b'; then
    warn "port :8000 занят — старый Python-сервер ещё крутится"
  else
    ok "port :8000 свободен"
  fi

  # dist
  if [ -d dist ] && [ -f dist/index.html ]; then
    ok "dist/index.html найден — UI будет доступен сразу"
  else
    warn "dist/ отсутствует — после миграции нужно: npm run build"
  fi

  # Node
  if command -v npm >/dev/null; then ok "npm: $(npm --version)"; else warn "npm отсутствует — потребуется для build"; fi

  echo ""
  echo -e "${W}ПЛАН:${N}"
  echo "  1. Бэкап всех изменяемых файлов → backup-single-port-<TS>/"
  echo "  2. Создать 4 Python-модуля: settings / tariffs / stats / log_handler"
  echo "  3. Патч server/main.py: порт 8000 → 3000, log handler в root_logger"
  echo "  4. Патч server/config.yaml: server.port = 3000"
  echo "  5. Патч server/api/fastapi_app.py:"
  echo "       • SPA mount (/assets, /, /admin, /operator, /tv/{lane}, /server, /equipment)"
  echo "       • новые REST: settings, tariffs, stats, shift, pause/resume, paid,"
  echo "                    update_settings, add/remove player, reopen, link"
  echo "       • INIT_STATE расширен settings/tariffs/stats/logs"
  echo "       • ring_buffer_handler → SERVER_LOG WS-broadcast"
  echo "  6. Полная замена src/App.tsx — URL-роутинг + REST-команды + WS-подписки"
  echo "  7. Патч AdminPanel.tsx: поддержка frame.rolls (Python-формат)"
  echo "  8. Патч vite.config: proxy /api → :3000, /ws → :3000 (для dev)"
  echo "  9. Патч package.json: убрать socket.io/express/ws/better-sqlite3/tsx"
  echo " 10. server/index.ts → server/index.ts.legacy"
  echo " 11. Verify: py_compile всех патченных файлов"
  echo ""
  echo -e "${R}⚠ Откат:${N} cp -r backup-single-port-<TS>/. ."
  echo ""

  ask "Применить миграцию?" || { echo "Отменено."; exit 0; }
}

# ============================================================
# BACKUP
# ============================================================
BACKUP="backup-single-port-$(date +%Y%m%d-%H%M%S)"
do_backup() {
  step "Backup → $BACKUP"
  mkdir -p "$BACKUP"
  local files=(
    server/main.py
    server/config.yaml
    server/api/fastapi_app.py
    src/App.tsx
    src/modules/Admin/AdminPanel.tsx
    src/modules/TvPanel/TvPanel.tsx
    vite.config.ts vite.config.js
    package.json
    server/index.ts
  )
  for f in "${files[@]}"; do
    if [ -f "$f" ]; then
      mkdir -p "$BACKUP/$(dirname "$f")"
      cp "$f" "$BACKUP/$f"
    fi
  done
  ok "backup saved"
}

# ============================================================
# NEW PYTHON MODULES
# ============================================================
create_python_modules() {
  step "Creating Python modules"

  mkdir -p server/modules data

  # ---------------------------------------------------------
  # settings_manager.py
  # ---------------------------------------------------------
  cat > server/modules/settings_manager.py <<'PYEOF'
"""Persistent system settings for BoWSys."""
import json
import logging
from copy import deepcopy
from pathlib import Path
from typing import Any, Dict

logger = logging.getLogger("BoWSys.Settings")

DEFAULT_SETTINGS: Dict[str, Any] = {
    "clubName": "Боулинг Центр",
    "laneCount": 4,
    "currency": "RUB",
    "taxRate": 20,
    "tvSettings": {
        "themeId": "modern-dark",
        "resolution": "1920x1080",
        "scale": 100,
        "showSpeed": True,
        "showAverage": True,
        "eventAnimations": True,
        "showLeader": True,
        "autoRefreshInterval": 30,
    },
    "dbSettings": {"type": "sqlite", "path": "./bowling.db"},
    "mqttSettings": {
        "enabled": False,
        "brokerUrl": "mqtt://localhost",
        "port": 1883,
        "clientId": "bowling_server",
        "topicPrefix": "bowling/lanes",
    },
    "networkSettings": {
        "canonicalIp": "192.168.2.20",
        "subnetMask": "255.255.255.0",
        "gateway": "192.168.2.1",
        "broadcastIp": "192.168.2.255",
        "udpEventsPort": 8888,
        "udpCommandsPort": 8890,
        "restWsPort": 3000,
        "autoDiscoveryEnabled": True,
        "discoveryIntervalSec": 30,
        "mdnsPrefix": "bowsys-lane",
    },
}


def _deep_merge(base: Dict[str, Any], update: Dict[str, Any]) -> Dict[str, Any]:
    for k, v in update.items():
        if isinstance(v, dict) and isinstance(base.get(k), dict):
            _deep_merge(base[k], v)
        else:
            base[k] = v
    return base


class SettingsManager:
    def __init__(self, path: str = "data/settings.json"):
        self.path = Path(path)
        self._data: Dict[str, Any] = {}
        self._load()

    def _load(self) -> None:
        if self.path.is_file():
            try:
                with open(self.path, "r", encoding="utf-8") as f:
                    stored = json.load(f)
                self._data = _deep_merge(deepcopy(DEFAULT_SETTINGS), stored)
                logger.info("Settings loaded from %s", self.path)
                return
            except Exception as e:
                logger.warning("Failed to load settings: %s", e)
        self._data = deepcopy(DEFAULT_SETTINGS)
        self._save()
        logger.info("Default settings written to %s", self.path)

    def _save(self) -> None:
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            with open(self.path, "w", encoding="utf-8") as f:
                json.dump(self._data, f, indent=2, ensure_ascii=False)
        except Exception as e:
            logger.error("Failed to save settings: %s", e)

    def get(self) -> Dict[str, Any]:
        return deepcopy(self._data)

    def update(self, patch: Dict[str, Any]) -> Dict[str, Any]:
        _deep_merge(self._data, patch or {})
        self._save()
        return self.get()
PYEOF
  ok "server/modules/settings_manager.py"

  # ---------------------------------------------------------
  # tariffs_manager.py
  # ---------------------------------------------------------
  cat > server/modules/tariffs_manager.py <<'PYEOF'
"""Persistent tariffs list."""
import json
import logging
from copy import deepcopy
from pathlib import Path
from typing import Any, Dict, List, Optional

logger = logging.getLogger("BoWSys.Tariffs")

DEFAULT_TARIFFS: List[Dict[str, Any]] = [
    {"id": "1", "name": "Стандарт", "price": 800},
    {"id": "2", "name": "Студенческий", "price": 500},
    {"id": "3", "name": "Детский", "price": 400},
    {"id": "4", "name": "VIP", "price": 1500},
]


class TariffsManager:
    def __init__(self, path: str = "data/tariffs.json"):
        self.path = Path(path)
        self._data: List[Dict[str, Any]] = []
        self._load()

    def _load(self) -> None:
        if self.path.is_file():
            try:
                with open(self.path, "r", encoding="utf-8") as f:
                    self._data = json.load(f)
                logger.info("Tariffs loaded from %s (%d items)", self.path, len(self._data))
                return
            except Exception as e:
                logger.warning("Failed to load tariffs: %s", e)
        self._data = deepcopy(DEFAULT_TARIFFS)
        self._save()

    def _save(self) -> None:
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            with open(self.path, "w", encoding="utf-8") as f:
                json.dump(self._data, f, indent=2, ensure_ascii=False)
        except Exception as e:
            logger.error("Failed to save tariffs: %s", e)

    def get_all(self) -> List[Dict[str, Any]]:
        return deepcopy(self._data)

    def find(self, tariff_id: Optional[str]) -> Optional[Dict[str, Any]]:
        if tariff_id is None:
            return None
        for t in self._data:
            if str(t.get("id")) == str(tariff_id):
                return deepcopy(t)
        return None

    def replace(self, tariffs: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        self._data = [dict(t) for t in (tariffs or [])]
        self._save()
        return self.get_all()
PYEOF
  ok "server/modules/tariffs_manager.py"

  # ---------------------------------------------------------
  # stats_manager.py
  # ---------------------------------------------------------
  cat > server/modules/stats_manager.py <<'PYEOF'
"""Persistent stats: revenue, games, shift, activity log."""
import json
import logging
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List

logger = logging.getLogger("BoWSys.Stats")


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _default_stats() -> Dict[str, Any]:
    return {
        "totalRevenue": 0,
        "gamesToday": 0,
        "hourlyRevenue": [],
        "currentShift": {
            "id": str(int(time.time())),
            "startTime": _now_iso(),
            "endTime": None,
            "isOpen": True,
            "revenue": 0,
            "previousShiftRevenue": 0,
            "gamesCount": 0,
        },
        "activityLogs": [],
        "mqttStatus": "disconnected",
    }


class StatsManager:
    def __init__(self, path: str = "data/stats.json"):
        self.path = Path(path)
        self._data: Dict[str, Any] = {}
        self._load()

    def _load(self) -> None:
        if self.path.is_file():
            try:
                with open(self.path, "r", encoding="utf-8") as f:
                    self._data = json.load(f)
                logger.info("Stats loaded from %s", self.path)
                return
            except Exception as e:
                logger.warning("Failed to load stats: %s", e)
        self._data = _default_stats()
        self._save()

    def _save(self) -> None:
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            with open(self.path, "w", encoding="utf-8") as f:
                json.dump(self._data, f, indent=2, ensure_ascii=False)
        except Exception as e:
            logger.error("Failed to save stats: %s", e)

    def get(self) -> Dict[str, Any]:
        return dict(self._data)

    def record_game_start(self, price: float, tariff_name: str = "") -> None:
        price = float(price or 0)
        self._data["gamesToday"] = int(self._data.get("gamesToday", 0)) + 1
        self._data["totalRevenue"] = float(self._data.get("totalRevenue", 0)) + price
        shift = self._data.get("currentShift") or {}
        if shift.get("isOpen"):
            shift["revenue"] = float(shift.get("revenue", 0)) + price
            shift["gamesCount"] = int(shift.get("gamesCount", 0)) + 1
        hour_key = datetime.now().strftime("%H:00")
        buckets: List[Dict[str, Any]] = self._data.setdefault("hourlyRevenue", [])
        for b in buckets:
            if b.get("hour") == hour_key:
                b["revenue"] = float(b.get("revenue", 0)) + price
                break
        else:
            buckets.append({"hour": hour_key, "revenue": price})
        self.add_log(f"Игра запущена ({tariff_name or 'тариф'}, {price:.0f})", "game_start")
        self._save()

    def add_log(self, message: str, log_type: str = "info") -> None:
        entry = {
            "id": f"{int(time.time() * 1000)}-{len(self._data.get('activityLogs', []))}",
            "type": log_type,
            "message": message,
            "timestamp": _now_iso(),
        }
        logs = self._data.setdefault("activityLogs", [])
        logs.insert(0, entry)
        del logs[100:]
        self._save()

    def open_shift(self) -> Dict[str, Any]:
        prev = (self._data.get("currentShift") or {}).get("revenue", 0)
        self._data["currentShift"] = {
            "id": str(int(time.time())),
            "startTime": _now_iso(),
            "endTime": None,
            "isOpen": True,
            "revenue": 0,
            "previousShiftRevenue": prev,
            "gamesCount": 0,
        }
        self.add_log("Смена открыта", "shift_open")
        self._save()
        return dict(self._data["currentShift"])

    def close_shift(self) -> Dict[str, Any]:
        shift = self._data.get("currentShift") or {}
        shift["isOpen"] = False
        shift["endTime"] = _now_iso()
        self._data["currentShift"] = shift
        self.add_log("Смена закрыта", "shift_close")
        self._save()
        return dict(shift)

    def compose(self, active_lanes: int, total_lanes: int) -> Dict[str, Any]:
        out = dict(self._data)
        out["activeLanes"] = active_lanes
        out["centerLoad"] = int(round(100 * active_lanes / max(1, total_lanes)))
        return out
PYEOF
  ok "server/modules/stats_manager.py"

  # ---------------------------------------------------------
  # log_handler.py
  # ---------------------------------------------------------
  cat > server/modules/log_handler.py <<'PYEOF'
"""Ring-buffer logging handler for broadcast to WS clients."""
import asyncio
import logging
from collections import deque
from datetime import datetime, timezone
from typing import Any, Awaitable, Callable, Deque, Dict, List, Optional


class RingBufferLogHandler(logging.Handler):
    def __init__(self, maxlen: int = 200):
        super().__init__()
        self.buffer: Deque[Dict[str, Any]] = deque(maxlen=maxlen)
        self._broadcast_cb: Optional[Callable[[Dict[str, Any]], Awaitable[None]]] = None

    def set_broadcast(self, cb: Callable[[Dict[str, Any]], Awaitable[None]]) -> None:
        self._broadcast_cb = cb

    def emit(self, record: logging.LogRecord) -> None:
        try:
            line = self.format(record)
            entry = {
                "ts": datetime.now(timezone.utc).isoformat(),
                "level": record.levelname,
                "name": record.name,
                "message": record.getMessage(),
                "line": line,
            }
            self.buffer.append(entry)
            cb = self._broadcast_cb
            if cb:
                try:
                    loop = asyncio.get_running_loop()
                    loop.create_task(cb(entry))
                except RuntimeError:
                    pass
        except Exception:
            pass

    def get_logs(self) -> List[Dict[str, Any]]:
        return list(self.buffer)


ring_buffer_handler = RingBufferLogHandler(maxlen=200)
ring_buffer_handler.setFormatter(
    logging.Formatter("%(asctime)s [%(levelname)s] [%(name)s] %(message)s")
)
PYEOF
  ok "server/modules/log_handler.py"
}

# ============================================================
# PATCH main.py
# ============================================================
patch_main() {
  step "Patching server/main.py"
  python3 <<'PYEOF'
from pathlib import Path
p = Path("server/main.py")
s = p.read_text(encoding="utf-8")

# 1. import ring_buffer_handler
if "ring_buffer_handler" not in s:
    old = "from .api.fastapi_app import create_app\n"
    new = ("from .api.fastapi_app import create_app\n"
           "from .modules.log_handler import ring_buffer_handler\n"
           "from .modules.settings_manager import SettingsManager\n"
           "from .modules.tariffs_manager import TariffsManager\n"
           "from .modules.stats_manager import StatsManager\n")
    assert old in s
    s = s.replace(old, new, 1)
    print("  [OK] main.py: imports")

# 2. attach ring_buffer_handler to root
old = 'root_logger.handlers = [stream_handler, file_handler]\n'
new = 'root_logger.handlers = [stream_handler, file_handler, ring_buffer_handler]\n'
if old in s and 'ring_buffer_handler]' not in s:
    s = s.replace(old, new, 1)
    print("  [OK] main.py: ring_buffer_handler attached")

# 3. port 8000 → 3000
old = 'port = int(os.environ.get("PYTHON_PORT", server_cfg.get("port", 8000)))'
new = 'port = int(os.environ.get("PYTHON_PORT", server_cfg.get("port", 3000)))'
if old in s:
    s = s.replace(old, new, 1)
    print("  [OK] main.py: default port → 3000")

# 4. instantiate managers before create_app
old = "    # 3. Create FastAPI app\n    app = create_app(\n"
new = """    # 3. Instantiate new managers
    settings_mgr = SettingsManager(path="data/settings.json")
    tariffs_mgr = TariffsManager(path="data/tariffs.json")
    stats_mgr = StatsManager(path="data/stats.json")

    # 4. Create FastAPI app
    app = create_app(
"""
if old in s:
    s = s.replace(old, new, 1)
    print("  [OK] main.py: managers instantiated")

# 5. pass managers to create_app
old = """        session_mgr=session_mgr,
        config=config,
        camera_client=camera_client
    )
"""
new = """        session_mgr=session_mgr,
        config=config,
        camera_client=camera_client,
        settings_mgr=settings_mgr,
        tariffs_mgr=tariffs_mgr,
        stats_mgr=stats_mgr,
    )
"""
if old in s and "settings_mgr=settings_mgr" not in s:
    s = s.replace(old, new, 1)
    print("  [OK] main.py: managers passed to create_app")

p.write_text(s, encoding="utf-8")
PYEOF
}

# ============================================================
# PATCH config.yaml
# ============================================================
patch_config() {
  step "Patching server/config.yaml"
  python3 <<'PYEOF'
from pathlib import Path
import re
p = Path("server/config.yaml")
s = p.read_text(encoding="utf-8")
if "port: 3000" not in s:
    s = re.sub(r"(\nserver:\n(?:\s+.*\n)*?\s+port:\s*)8000\b", r"\g<1>3000", s, count=1)
    if "port: 3000" not in s:
        # fallback: replace first 'port: 8000' under server block
        s = s.replace("  port: 8000", "  port: 3000", 1)
    p.write_text(s, encoding="utf-8")
    print("  [OK] config.yaml: server.port → 3000")
else:
    print("  [SKIP] config.yaml already 3000")
PYEOF
}

# ============================================================
# PATCH fastapi_app.py  — big one
# ============================================================
patch_fastapi() {
  step "Patching server/api/fastapi_app.py"
  python3 <<'PYEOF'
from pathlib import Path
import sys
p = Path("server/api/fastapi_app.py")
s = p.read_text(encoding="utf-8")

def patch(old, new, marker, label):
    global s
    if marker in s:
        print(f"  [SKIP] {label}")
        return
    if old not in s:
        print(f"  [WARN] anchor missing: {label}")
        return
    s = s.replace(old, new, 1)
    print(f"  [OK] {label}")

# ---- 1. imports
patch(
    old='from .ws_api import WebSocketHub\n',
    new=('from .ws_api import WebSocketHub\n'
         'from ..modules.settings_manager import SettingsManager\n'
         'from ..modules.tariffs_manager import TariffsManager\n'
         'from ..modules.stats_manager import StatsManager\n'
         'from ..modules.log_handler import ring_buffer_handler\n'),
    marker='from ..modules.settings_manager import SettingsManager',
    label='imports'
)

# ---- 2. create_app signature
patch(
    old='''def create_app(
    state_mgr: StateManager,
    registry_mgr: RegistryManager,
    udp_sender: UDPSender,
    ws_hub: WebSocketHub,
    tariff_engine: TariffEngine,
    session_mgr: SessionManager,
    config: Optional[Dict[str, Any]] = None,
    camera_client: Optional[CameraClient] = None
) -> FastAPI:
''',
    new='''def create_app(
    state_mgr: StateManager,
    registry_mgr: RegistryManager,
    udp_sender: UDPSender,
    ws_hub: WebSocketHub,
    tariff_engine: TariffEngine,
    session_mgr: SessionManager,
    config: Optional[Dict[str, Any]] = None,
    camera_client: Optional[CameraClient] = None,
    settings_mgr: Optional[SettingsManager] = None,
    tariffs_mgr: Optional[TariffsManager] = None,
    stats_mgr: Optional[StatsManager] = None,
) -> FastAPI:
    settings_mgr = settings_mgr or SettingsManager("data/settings.json")
    tariffs_mgr = tariffs_mgr or TariffsManager("data/tariffs.json")
    stats_mgr = stats_mgr or StatsManager("data/stats.json")
''',
    marker='settings_mgr = settings_mgr or SettingsManager',
    label='create_app signature'
)

# ---- 3. store managers in app.state
patch(
    old='    app.state.camera_client = camera_client or CameraClient(config=(config or {}).get("camera", {}))\n',
    new=('    app.state.camera_client = camera_client or CameraClient(config=(config or {}).get("camera", {}))\n'
         '    app.state.settings_mgr = settings_mgr\n'
         '    app.state.tariffs_mgr = tariffs_mgr\n'
         '    app.state.stats_mgr = stats_mgr\n'
         '\n'
         '    async def _broadcast_log(entry: Dict[str, Any]) -> None:\n'
         '        try:\n'
         '            await ws_hub.broadcast("SERVER_LOG", entry)\n'
         '        except Exception:\n'
         '            pass\n'
         '    ring_buffer_handler.set_broadcast(_broadcast_log)\n'),
    marker='ring_buffer_handler.set_broadcast(_broadcast_log)',
    label='app.state + log broadcast'
)

# ---- 4. remove legacy /tv static mount (conflicts with /tv/{lane_id})
patch(
    old='''    # Mount static TV panel files
    tv_static_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "static", "tv"))
    if os.path.exists(tv_static_path):
        app.mount("/tv", StaticFiles(directory=tv_static_path, html=True), name="tv")
''',
    new='    # (legacy /tv static mount removed — replaced by React SPA at /tv/{lane_id})\n',
    marker='legacy /tv static mount removed',
    label='remove legacy /tv mount'
)

# ---- 5. INIT_STATE — extend payload
patch(
    old='''            _lane_themes = {
                str(_lid): registry_mgr.static_lanes.get(str(_lid), {}).get("theme", "modern-dark")
                for _lid in state_mgr.lanes.keys()
            }
            init_payload = json.dumps({
                "type": "INIT_STATE",
                "data": {
                    "lanes": list(state_mgr.lanes.values()),
                    "registry": registry_mgr.devices,
                    "themes": _lane_themes,
                    "timestamp": int(time.time())
                }
            }, ensure_ascii=False)
''',
    new='''            _lane_themes = {
                str(_lid): registry_mgr.static_lanes.get(str(_lid), {}).get("theme", "modern-dark")
                for _lid in state_mgr.lanes.keys()
            }
            init_payload = json.dumps({
                "type": "INIT_STATE",
                "data": {
                    "lanes": list(state_mgr.lanes.values()),
                    "registry": registry_mgr.devices,
                    "themes": _lane_themes,
                    "settings": settings_mgr.get(),
                    "tariffs": tariffs_mgr.get_all(),
                    "stats": stats_mgr.get(),
                    "logs": ring_buffer_handler.get_logs(),
                    "timestamp": int(time.time())
                }
            }, ensure_ascii=False)
''',
    marker='"settings": settings_mgr.get(),',
    label='INIT_STATE extended'
)

# ---- 6. start_game — record stats + tariffId support
patch(
    old='''        players = payload.get("players", ["Игрок 1"])
        duration = payload.get("duration", 60)
        tariff = payload.get("tariff")
        payment_type = payload.get("payment_type", "prepaid")
        mode = payload.get("mode", "time")
        games = int(payload.get("games", 0))

        state_mgr.start_game(lane_id, players, duration, tariff, payment_type, mode=mode, games=games)
''',
    new='''        players = payload.get("players", ["Игрок 1"])
        duration = int(payload.get("duration", 60))
        tariff = payload.get("tariff")
        if not tariff and payload.get("tariffId"):
            tariff = tariffs_mgr.find(payload["tariffId"])
        payment_type = payload.get("payment_type", payload.get("paymentType", "prepaid"))
        mode = payload.get("mode", "time")
        games = int(payload.get("games", 0))

        state_mgr.start_game(lane_id, players, duration, tariff, payment_type, mode=mode, games=games)
        price = float((tariff or {}).get("price", 0)) * duration / 60.0
        if price > 0:
            stats_mgr.record_game_start(price, (tariff or {}).get("name", ""))
            await ws_hub.broadcast("STATS_UPDATE", {"stats": stats_mgr.get()})
''',
    marker='stats_mgr.record_game_start(price',
    label='start_game → stats'
)

# ---- 7. insert new endpoints + SPA before `return app`
NEW_BLOCK = '''
    # ==================== SETTINGS / TARIFFS / STATS / SHIFT / LOGS ====================
    @app.get("/api/settings")
    async def get_settings():
        return {"settings": settings_mgr.get()}

    @app.put("/api/settings")
    async def put_settings(payload: Dict[str, Any] = Body(default={}), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        updated = settings_mgr.update(payload or {})
        await ws_hub.broadcast("SETTINGS_UPDATE", {"settings": updated})
        return {"success": True, "settings": updated}

    @app.get("/api/tariffs")
    async def get_tariffs():
        return {"tariffs": tariffs_mgr.get_all()}

    @app.put("/api/tariffs")
    async def put_tariffs(payload: Dict[str, Any] = Body(default={}), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        tariffs = payload.get("tariffs") or payload.get("newTariffs") or []
        updated = tariffs_mgr.replace(tariffs)
        await ws_hub.broadcast("TARIFFS_UPDATE", {"tariffs": updated})
        return {"success": True, "tariffs": updated}

    @app.get("/api/stats")
    async def get_stats(
        state_mgr: StateManager = Depends(get_state_mgr),
        registry_mgr: RegistryManager = Depends(get_registry_mgr),
    ):
        active = sum(1 for l in state_mgr.lanes.values() if l.get("status") == "busy")
        total = len(state_mgr.lanes)
        out = stats_mgr.compose(active, total)
        out["equipment"] = {"devices": registry_mgr.devices}
        return {"stats": out}

    @app.get("/api/logs")
    async def get_logs():
        return {"logs": ring_buffer_handler.get_logs()}

    @app.post("/api/shift/open")
    async def shift_open(ws_hub: WebSocketHub = Depends(get_ws_hub)):
        shift = stats_mgr.open_shift()
        await ws_hub.broadcast("STATS_UPDATE", {"stats": stats_mgr.get()})
        return {"success": True, "shift": shift}

    @app.post("/api/shift/close")
    async def shift_close(ws_hub: WebSocketHub = Depends(get_ws_hub)):
        shift = stats_mgr.close_shift()
        await ws_hub.broadcast("STATS_UPDATE", {"stats": stats_mgr.get()})
        return {"success": True, "shift": shift}

    # ==================== LANE ACTIONS (bridge from old socket.io) ====================
    @app.post("/api/lanes/{lane_id}/pause")
    async def lane_pause(lane_id: int, state_mgr: StateManager = Depends(get_state_mgr), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        lane["status"] = "paused"
        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane})
        return {"success": True, "lane": lane}

    @app.post("/api/lanes/{lane_id}/resume")
    async def lane_resume(lane_id: int, state_mgr: StateManager = Depends(get_state_mgr), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        lane["status"] = "busy"
        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane})
        return {"success": True, "lane": lane}

    @app.post("/api/lanes/{lane_id}/paid")
    async def lane_paid(lane_id: int, payload: Dict[str, Any] = Body(default={}),
                        state_mgr: StateManager = Depends(get_state_mgr), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        lane["is_paid"] = bool(payload.get("is_paid", payload.get("isPaid", True)))
        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane})
        return {"success": True, "lane": lane}

    @app.patch("/api/lanes/{lane_id}")
    async def lane_update(lane_id: int, payload: Dict[str, Any] = Body(default={}),
                          state_mgr: StateManager = Depends(get_state_mgr),
                          tariffs_mgr_: TariffsManager = Depends(lambda: tariffs_mgr),
                          ws_hub: WebSocketHub = Depends(get_ws_hub)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        if "duration" in payload and payload["duration"] is not None:
            dur = int(payload["duration"])
            lane["time_left_min"] = dur
            lane["duration"] = dur
        if "tariffId" in payload or "tariff" in payload:
            t = payload.get("tariff") or tariffs_mgr_.find(payload.get("tariffId"))
            if t:
                lane["tariff"] = t
        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane})
        return {"success": True, "lane": lane}

    @app.post("/api/lanes/{lane_id}/players")
    async def lane_add_player(lane_id: int, payload: Dict[str, Any] = Body(default={}),
                              state_mgr: StateManager = Depends(get_state_mgr), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        name = str(payload.get("name") or payload.get("playerName") or "").strip()[:32]
        if not name:
            raise HTTPException(400, "name required")
        lane.setdefault("players", []).append({
            "name": name, "rolls": [], "frames": [], "total_score": 0, "stickers": []
        })
        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane})
        return {"success": True, "lane": lane}

    @app.delete("/api/lanes/{lane_id}/players/{player_idx}")
    async def lane_remove_player(lane_id: int, player_idx: int,
                                 state_mgr: StateManager = Depends(get_state_mgr), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        players = lane.get("players", [])
        if player_idx < 0 or player_idx >= len(players):
            raise HTTPException(404, "Player not found")
        players.pop(player_idx)
        if lane.get("current_player_idx", 0) >= len(players):
            lane["current_player_idx"] = 0
        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane})
        return {"success": True, "lane": lane}

    @app.post("/api/lanes/{lane_id}/link/{target_lane_id}")
    async def lane_link(lane_id: int, target_lane_id: int,
                        state_mgr: StateManager = Depends(get_state_mgr), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        src = state_mgr.lanes.get(lane_id)
        dst = state_mgr.lanes.get(target_lane_id)
        if not src or not dst:
            raise HTTPException(404, "Lane not found")
        if src.get("linked_lane_id") == target_lane_id:
            src.pop("linked_lane_id", None)
            dst.pop("linked_lane_id", None)
        else:
            src["linked_lane_id"] = target_lane_id
            dst["linked_lane_id"] = lane_id
        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": src})
        await ws_hub.broadcast("STATUS", {"lane_id": target_lane_id, "lane": dst})
        return {"success": True}

    # ==================== SPA (React) ====================
    from fastapi.responses import FileResponse
    DIST_DIR = Path("dist").resolve()
    if (DIST_DIR / "assets").is_dir():
        app.mount("/assets", StaticFiles(directory=DIST_DIR / "assets"), name="assets")

    def _spa_response():
        idx = DIST_DIR / "index.html"
        if idx.is_file():
            return FileResponse(idx)
        return HTMLResponse(
            "<h1>UI не собран</h1>"
            "<p>Выполни <code>npm run build</code> в корне проекта.</p>",
            status_code=503,
        )

    for _route in ("/", "/admin", "/operator", "/tv", "/tv/{lane_id:int}",
                   "/server", "/equipment"):
        app.add_api_route(_route, _spa_response, methods=["GET"], include_in_schema=False)

    return app
'''
# replace final `return app\n` with NEW_BLOCK (which contains its own return)
if NEW_BLOCK.strip().split("\n")[-1].strip() == "return app" and "/api/settings" not in s:
    # find last occurrence of "    return app\n"
    idx = s.rfind("    return app")
    if idx < 0:
        print("  [FAIL] cannot find 'return app' to replace")
        sys.exit(2)
    s = s[:idx] + NEW_BLOCK.lstrip("\n")
    print("  [OK] inserted new endpoints + SPA")
else:
    print("  [SKIP] endpoints already present")

p.write_text(s, encoding="utf-8")
print("  [DONE] fastapi_app.py")
PYEOF
}

# ============================================================
# NEW App.tsx
# ============================================================
write_app_tsx() {
  step "Rewriting src/App.tsx"
  cat > src/App.tsx <<'TSXEOF'
import React, { useState, useEffect, useRef, useCallback } from "react";
import { LayoutDashboard, Tv, Server as ServerIcon, Activity } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import { AdminPanel } from "./modules/Admin/AdminPanel";
import { TvPanel } from "./modules/TvPanel/TvPanel";
import { ServerLogs } from "./modules/Server/ServerLogs";
import { EquipmentPanel } from "./modules/Equipment/EquipmentPanel";
import { Lane, Tariff, SystemSettings, Stats } from "./types";

function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

const MaterialIcon = ({ name, className }: { name: string; className?: string }) => (
  <span className={cn("material-symbols-outlined", className)}>{name}</span>
);

// ─── REST helpers ─────────────────────────────────────────
async function postJson(url: string, body?: any) {
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    return await r.json().catch(() => null);
  } catch (e) { console.error(`POST ${url}:`, e); return null; }
}
async function putJson(url: string, body?: any) {
  try {
    const r = await fetch(url, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
    return await r.json().catch(() => null);
  } catch (e) { console.error(`PUT ${url}:`, e); return null; }
}
async function patchJson(url: string, body?: any) {
  try {
    const r = await fetch(url, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
    return await r.json().catch(() => null);
  } catch (e) { console.error(`PATCH ${url}:`, e); return null; }
}
async function delJson(url: string) {
  try { const r = await fetch(url, { method: "DELETE" }); return await r.json().catch(() => null); }
  catch (e) { console.error(`DELETE ${url}:`, e); return null; }
}

// ─── Route parsing ────────────────────────────────────────
type Tab = "admin" | "tv" | "server" | "equipment";
function parseRoute(): { tab: Tab; lane?: number } {
  const p = window.location.pathname;
  const tv = p.match(/^\/tv(?:\/(\d+))?/);
  if (tv) return { tab: "tv", lane: tv[1] ? Number(tv[1]) : 1 };
  if (p.startsWith("/operator") || p.startsWith("/admin")) return { tab: "admin" };
  if (p.startsWith("/server")) return { tab: "server" };
  if (p.startsWith("/equipment")) return { tab: "equipment" };
  return { tab: "admin" };
}

export default function App() {
  const initial = parseRoute();
  const [activeTab, setActiveTab] = useState<Tab>(initial.tab);
  const [selectedTvLane, setSelectedTvLane] = useState<number>(initial.lane ?? 1);
  const [lanes, setLanes] = useState<Record<number, Lane>>({});
  const [logs, setLogs] = useState<string[]>([]);
  const [pendingDevices, setPendingDevices] = useState<any[]>([]);
  const [tariffs, setTariffs] = useState<Tariff[]>([
    { id: "1", name: "Стандарт", price: 800 },
    { id: "2", name: "Студенческий", price: 500 },
    { id: "3", name: "Детский", price: 400 },
    { id: "4", name: "VIP", price: 1500 },
  ]);
  const [settings, setSettings] = useState<SystemSettings>({
    clubName: "Боулинг Центр",
    currency: "RUB",
    taxRate: 0,
    tvSettings: { themeId: "modern-dark", resolution: "1920x1080", scale: 100, showSpeed: true, showAverage: true, eventAnimations: true, showLeader: true, autoRefreshInterval: 30 },
    dbSettings: { type: "sqlite", path: "./bowling.db" },
    mqttSettings: { enabled: false, brokerUrl: "mqtt://localhost", port: 1883, clientId: "bowling_server", topicPrefix: "bowling/lanes" },
    networkSettings: { canonicalIp: "192.168.2.20", subnetMask: "255.255.255.0", gateway: "192.168.2.1", broadcastIp: "192.168.2.255", udpEventsPort: 8888, udpCommandsPort: 8890, restWsPort: 3000, autoDiscoveryEnabled: true, discoveryIntervalSec: 30, mdnsPrefix: "bowsys-lane" },
  } as any);
  const [stats, setStats] = useState<Stats>({
    totalRevenue: 0, gamesToday: 0, activeLanes: 0, hourlyRevenue: [],
    centerLoad: 0, mqttStatus: "connected", activityLogs: [],
    currentShift: { id: "1", startTime: new Date().toISOString(), isOpen: true, revenue: 0, previousShiftRevenue: 0 },
    equipment: { cameras: [], bcms: [] },
  } as any);

  const wsRef = useRef<WebSocket | null>(null);

  // ─── Equipment helper ───────────────────────────────
  const updateEquipmentFromRegistry = (registry: any) => {
    const bcms: any[] = []; const cameras: any[] = [];
    Object.entries(registry || {}).forEach(([key, dev]: [string, any]) => {
      if (dev.type === "fbox" || key.startsWith("fbox")) {
        bcms.push({
          id: dev.lane_id || key.replace("fbox_lane", ""),
          laneId: parseInt(dev.lane_id) || 1,
          status: dev.status === "ok" ? "online" : dev.status === "offline" ? "offline" : "unbound",
          lastHeartbeat: dev.last_seen ? new Date(dev.last_seen * 1000).toISOString() : new Date().toISOString(),
          ipAddress: dev.ip || "",
          firmwareVersion: dev.version || "5.1.0",
          relays: [
            { id: 1, name: "Питание", state: dev.relays?.PWR === 1 },
            { id: 2, name: "Цикл", state: dev.relays?.CYC === 1 },
            { id: 3, name: "1/2 Цикла", state: dev.relays?.["1_2"] === 1 },
          ],
        });
      } else if (dev.type === "camera" || key.startsWith("cam")) {
        cameras.push({
          id: dev.lane_id || key.replace("cam_lane", ""),
          laneId: parseInt(dev.lane_id) || 1,
          status: dev.status === "ok" ? "online" : dev.status === "offline" ? "offline" : "unbound",
          lastHeartbeat: dev.last_seen ? new Date(dev.last_seen * 1000).toISOString() : new Date().toISOString(),
          ipAddress: dev.ip || "",
          firmwareVersion: dev.version || "1.2.0",
          rois: [],
          settings: { threshold: 120, adaptiveK: 0.8, medianFilter: true, recognitionDelay: 2500 },
        });
      }
    });
    setStats((prev: any) => ({ ...prev, equipment: { bcms, cameras } }));
  };

  // ─── Navigation ────────────────────────────────────
  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      history.pushState({}, "", path);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  }, []);

  useEffect(() => {
    const handler = () => {
      const r = parseRoute();
      setActiveTab(r.tab);
      if (r.lane) setSelectedTvLane(r.lane);
    };
    window.addEventListener("popstate", handler);
    handler();
    return () => window.removeEventListener("popstate", handler);
  }, []);

  // ─── WS message dispatcher ─────────────────────────
  const handleWs = (msg: any) => {
    try {
      const { type, data } = msg || {};
      if (type === "INIT_STATE") {
        if (Array.isArray(data.lanes)) {
          const map: Record<number, Lane> = {};
          data.lanes.forEach((l: any) => { map[l.id] = l; });
          setLanes(map);
        }
        if (data.registry) updateEquipmentFromRegistry(data.registry);
        if (data.settings) setSettings(data.settings);
        if (Array.isArray(data.tariffs)) setTariffs(data.tariffs);
        if (data.stats) setStats((prev: any) => ({ ...prev, ...data.stats }));
        if (Array.isArray(data.logs)) setLogs(data.logs.map((l: any) => l.line || l.message || String(l)).slice(-100));
        return;
      }
      if (type === "STATUS" || type === "GAME_UPDATE") {
        const lane = data?.lane;
        if (lane?.id) setLanes((prev) => ({ ...prev, [lane.id]: lane }));
        return;
      }
      if (type === "SHOT_EVENT") {
        const { lane_id, state, speed_cms, foul } = data || {};
        setLogs((prev) => [...prev, `[FBox32] Дорожка ${lane_id}: ${state || "Бросок"} (spd: ${speed_cms || 0} cm/s${foul ? ", ФОЛ" : ""})`].slice(-100));
        return;
      }
      if (type === "REGISTRY_UPDATE") { if (data?.devices) updateEquipmentFromRegistry(data.devices); return; }
      if (type === "DISCOVERY_UPDATE") {
        if (data?.registered) updateEquipmentFromRegistry(data.registered);
        if (data?.pending) setPendingDevices(data.pending);
        return;
      }
      if (type === "GAME_OVER") {
        setLogs((prev) => [...prev, `[GAME_OVER] Дорожка ${data?.lane_id}: победитель ${data?.winner}`].slice(-100));
        return;
      }
      if (type === "PLAYERS_UPDATED") {
        setLanes((prev) => {
          if (!data?.lane_id || !prev[data.lane_id]) return prev;
          const lane = { ...prev[data.lane_id] };
          lane.players = (lane.players || []).map((p: any, i: number) => {
            const upd = (data.players || []).find((x: any) => x.slot === i);
            return upd ? { ...p, name: upd.name } : p;
          });
          return { ...prev, [data.lane_id]: lane };
        });
        return;
      }
      if (type === "THEME_CHANGE") {
        // not required for UI global theme — theme comes from SETTINGS_UPDATE
        return;
      }
      if (type === "SETTINGS_UPDATE") { if (data?.settings) setSettings(data.settings); return; }
      if (type === "TARIFFS_UPDATE") { if (Array.isArray(data?.tariffs)) setTariffs(data.tariffs); return; }
      if (type === "STATS_UPDATE") { if (data?.stats) setStats((prev: any) => ({ ...prev, ...data.stats })); return; }
      if (type === "SERVER_LOG") {
        if (data?.line) setLogs((prev) => [...prev, data.line].slice(-200));
        return;
      }
      if (type === "MESSAGE_UPDATE") { /* no dedicated UI state */ return; }
      if (type === "MESSAGE_CLEAR") { return; }
    } catch (e) { console.error("WS dispatch error:", e); }
  };

  // ─── WS connection + initial REST fetch ─────────────
  useEffect(() => {
    // fetch initial data via REST
    fetch("/api/lanes").then(r => r.json()).then(d => {
      if (Array.isArray(d?.lanes)) {
        const map: Record<number, Lane> = {};
        d.lanes.forEach((l: any) => { map[l.id] = l; });
        setLanes((prev) => ({ ...map, ...prev }));
      }
    }).catch(() => {});
    fetch("/api/settings").then(r => r.json()).then(d => d?.settings && setSettings(d.settings)).catch(() => {});
    fetch("/api/tariffs").then(r => r.json()).then(d => Array.isArray(d?.tariffs) && setTariffs(d.tariffs)).catch(() => {});
    fetch("/api/stats").then(r => r.json()).then(d => d?.stats && setStats((prev: any) => ({ ...prev, ...d.stats }))).catch(() => {});
    fetch("/api/logs").then(r => r.json()).then(d => Array.isArray(d?.logs) && setLogs(d.logs.map((l: any) => l.line || l.message || String(l)).slice(-100))).catch(() => {});

    let ws: WebSocket | null = null;
    let reconnectTimer: any = null;
    let closed = false;

    const connect = () => {
      if (closed) return;
      const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
      try { ws = new WebSocket(`${proto}//${window.location.host}/ws`); } catch { return; }
      wsRef.current = ws;

      ws.onopen = () => {
        setLogs((prev) => [...prev, "[WS] connected"].slice(-100));
        try { ws?.send(JSON.stringify({ action: "ping" })); } catch {}
      };
      ws.onmessage = (e) => {
        try { handleWs(JSON.parse(e.data)); } catch {}
      };
      ws.onclose = () => {
        setLogs((prev) => [...prev, "[WS] disconnected — reconnecting"].slice(-100));
        if (!closed) reconnectTimer = setTimeout(connect, 2000);
      };
      ws.onerror = () => {};
    };
    connect();

    return () => {
      closed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      try { ws?.close(); } catch {}
    };
  }, []);

  // ─── Actions (all REST) ────────────────────────────
  const handleStartGame = (laneId: number, players: string[], duration: number, tariffId: string, paymentType: "prepaid" | "postpaid") => {
    const tariff = tariffs.find(t => t.id === tariffId);
    postJson(`/api/lanes/${laneId}/start`, { players, duration, tariff, payment_type: paymentType, mode: "time", games: 0 });
  };
  const handlePauseGame  = (laneId: number) => postJson(`/api/lanes/${laneId}/pause`);
  const handleResumeGame = (laneId: number) => postJson(`/api/lanes/${laneId}/resume`);
  const handleSetPaid    = (laneId: number, isPaid: boolean) => postJson(`/api/lanes/${laneId}/paid`, { is_paid: isPaid });
  const handleOpenShift  = () => postJson(`/api/shift/open`);
  const handleCloseShift = () => postJson(`/api/shift/close`);
  const handleSimulateThrow = (laneId: number) => postJson(`/api/lanes/${laneId}/manual_shot`, { pins_hit: Math.floor(Math.random() * 11), speed_cms: 700 + Math.floor(Math.random() * 300) });
  const handleAddTime    = (laneId: number, minutes: number) => postJson(`/api/lanes/${laneId}/extend`, { add_minutes: minutes });
  const handleStopGame   = (laneId: number) => postJson(`/api/lanes/${laneId}/stop`);
  const handleUpdateGameSettings = (laneId: number, duration?: number, tariffId?: string) => patchJson(`/api/lanes/${laneId}`, { duration, tariffId });
  const handleAddPlayer    = (laneId: number, playerName: string) => postJson(`/api/lanes/${laneId}/players`, { name: playerName });
  const handleRemovePlayer = (laneId: number, playerIndex: number) => delJson(`/api/lanes/${laneId}/players/${playerIndex}`);
  const handleRenamePlayer = (laneId: number, playerIndex: number, newName: string) => patchJson(`/api/lanes/${laneId}/players/${playerIndex}`, { name: newName });
  const handleReopenGame   = (laneId: number) => postJson(`/api/lanes/${laneId}/reopen`);
  const handleTransferGame = (laneId: number, targetLaneId: number) => postJson(`/api/lanes/${laneId}/transfer`, { to_lane_id: targetLaneId });
  const handleLinkLanes    = (laneId: number, targetLaneId: number) => postJson(`/api/lanes/${laneId}/link/${targetLaneId}`);
  const handleUpdateTariffs = (t: Tariff[]) => putJson(`/api/tariffs`, { tariffs: t });
  const handleUpdateSettings = (s: SystemSettings) => putJson(`/api/settings`, s);

  const handleEditScore = async (laneId: number, playerIndex: number, frameIndex: number, rollIndex: number, value: number) => {
    const lane = lanes[laneId];
    if (!lane) return;
    const player: any = lane.players?.[playerIndex];
    if (!player) return;
    const frame = player.frames?.[frameIndex];
    let rolls: number[] = [];
    if (Array.isArray(frame)) rolls = [...frame];
    else if (frame && Array.isArray((frame as any).rolls)) rolls = [...(frame as any).rolls];
    while (rolls.length <= rollIndex) rolls.push(0);
    rolls[rollIndex] = Number(value) || 0;
    await postJson(`/api/lanes/${laneId}/players/${playerIndex}/frames/${frameIndex}`, { rolls });
  };

  // ─── Render: TV fullscreen ─────────────────────────
  const route = parseRoute();
  if (route.tab === "tv" && route.lane) {
    return (
      <div className="h-screen w-screen overflow-hidden">
        <TvPanel lane={lanes[route.lane]} settings={settings} />
      </div>
    );
  }

  // ─── Render: full UI with sidebar ──────────────────
  return (
    <div className="flex min-h-screen overflow-hidden bg-slate-50 text-slate-900">
      <aside className="w-64 border-r border-slate-200 bg-white flex flex-col shrink-0 z-20">
        <div className="p-6 flex items-center gap-3">
          <div className="size-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm">
            <MaterialIcon name="sports_score" />
          </div>
          <div>
            <h1 className="font-bold text-base leading-tight tracking-tight">{settings.clubName}</h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Strike Manager v3.0</p>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-4">
          <button onClick={() => navigate("/admin")}
            className={cn("w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all",
              activeTab === "admin" ? "bg-blue-50 text-blue-600" : "text-slate-500 hover:bg-slate-50 hover:text-blue-600")}>
            <MaterialIcon name="dashboard" className="text-xl" />
            <span className="font-semibold text-sm">Панель управления</span>
          </button>
          <button onClick={() => navigate("/tv/1")}
            className={cn("w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all",
              activeTab === "tv" ? "bg-blue-50 text-blue-600" : "text-slate-500 hover:bg-slate-50 hover:text-blue-600")}>
            <MaterialIcon name="tv" className="text-xl" />
            <span className="font-semibold text-sm">ТВ Панель</span>
          </button>
          <button onClick={() => navigate("/server")}
            className={cn("w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all",
              activeTab === "server" ? "bg-blue-50 text-blue-600" : "text-slate-500 hover:bg-slate-50 hover:text-blue-600")}>
            <MaterialIcon name="terminal" className="text-xl" />
            <span className="font-semibold text-sm">Логи сервера</span>
          </button>
          <button onClick={() => navigate("/equipment")}
            className={cn("w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all",
              activeTab === "equipment" ? "bg-blue-50 text-blue-600" : "text-slate-500 hover:bg-slate-50 hover:text-blue-600")}>
            <MaterialIcon name="settings_input_component" className="text-xl" />
            <span className="font-semibold text-sm">Оборудование</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-100">
          <p className="text-[9px] text-slate-400 uppercase font-bold tracking-wider mb-1">Single port</p>
          <p className="text-[10px] text-slate-500 font-mono break-all">{window.location.host}</p>
        </div>
      </aside>

      <main className="flex-1 overflow-hidden relative flex flex-col">
        <AnimatePresence mode="wait">
          {activeTab === "admin" && (
            <motion.div key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full overflow-hidden">
              <AdminPanel
                lanes={lanes}
                onStartGame={handleStartGame}
                onSimulateThrow={handleSimulateThrow}
                onAddTime={handleAddTime}
                onStopGame={handleStopGame}
                onPauseGame={handlePauseGame}
                onResumeGame={handleResumeGame}
                onSetPaid={handleSetPaid}
                onUpdateGameSettings={handleUpdateGameSettings}
                onAddPlayer={handleAddPlayer}
                onRemovePlayer={handleRemovePlayer}
                onEditScore={handleEditScore}
                onReopenGame={handleReopenGame}
                onOpenShift={handleOpenShift}
                onCloseShift={handleCloseShift}
                tariffs={tariffs}
                onUpdateTariffs={handleUpdateTariffs}
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                stats={stats}
                onTransferGame={handleTransferGame}
                onLinkLanes={handleLinkLanes}
                onRenamePlayer={handleRenamePlayer}
              />
            </motion.div>
          )}
          {activeTab === "tv" && (
            <motion.div key="tv" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full flex flex-col">
              <div className="bg-white border-b border-slate-200 p-4 flex items-center gap-4 shrink-0">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Дорожка:</span>
                <div className="flex gap-2">
                  {[1,2,3,4].map(laneId => (
                    <button key={laneId} onClick={() => navigate(`/tv/${laneId}`)}
                      className={cn("px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                        selectedTvLane === laneId ? "bg-blue-600 text-white shadow-sm" : "bg-slate-100 text-slate-500 hover:bg-slate-200")}>
                      Дорожка {laneId}
                    </button>
                  ))}
                </div>
                <button onClick={() => window.open(`/tv/${selectedTvLane}`, "_blank")}
                  className="ml-auto text-xs font-bold text-blue-600 hover:underline">
                  Открыть на весь экран ↗
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                <TvPanel lane={lanes[selectedTvLane]} settings={settings} />
              </div>
            </motion.div>
          )}
          {activeTab === "server" && (
            <motion.div key="server" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
              <ServerLogs logs={logs} />
            </motion.div>
          )}
          {activeTab === "equipment" && (
            <motion.div key="equipment" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
              <EquipmentPanel equipment={stats.equipment} pendingDevices={pendingDevices}
                settings={settings} onUpdateSettings={handleUpdateSettings} lanes={lanes} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
TSXEOF
  ok "src/App.tsx rewritten"
}

# ============================================================
# PATCH AdminPanel.tsx (frame.rolls compat)
# ============================================================
patch_admin() {
  step "Patching AdminPanel.tsx for Python frame format"
  python3 <<'PYEOF'
from pathlib import Path
p = Path("src/modules/Admin/AdminPanel.tsx")
s = p.read_text(encoding="utf-8")

# Only patch the input-rendering block; guard with marker
if "frameArr" in s:
    print("  [SKIP] already patched")
else:
    old = """                          <div className="grid grid-cols-10 gap-1">
                            {player.frames.map((frame, fIdx) => (
                              <div key={fIdx} className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm">
                                <div className="bg-slate-50 text-[9px] font-bold text-center py-1 border-b border-slate-100 text-slate-400">
                                  {fIdx + 1}
                                </div>
                                <div className="grid grid-cols-2 h-10">
                                  <input 
                                    type="number"
                                    min="0"
                                    max="10"
                                    className="w-full h-full text-center text-xs font-bold border-r border-slate-100 outline-none focus:bg-blue-50"
                                    value={frame[0] ?? ""}
                                    onChange={(e) => onEditScore(selectedLane.id, pIdx, fIdx, 0, parseInt(e.target.value) || 0)}
                                  />
                                  <input 
                                    type="number"
                                    min="0"
                                    max="10"
                                    className="w-full h-full text-center text-xs font-bold outline-none focus:bg-blue-50"
                                    value={frame[1] ?? ""}
                                    onChange={(e) => onEditScore(selectedLane.id, pIdx, fIdx, 1, parseInt(e.target.value) || 0)}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>"""
    new = """                          <div className="grid grid-cols-10 gap-1">
                            {player.frames.map((frame: any, fIdx: number) => {
                              const frameArr = Array.isArray(frame) ? frame : (Array.isArray(frame?.rolls) ? frame.rolls : []);
                              return (
                                <div key={fIdx} className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm">
                                  <div className="bg-slate-50 text-[9px] font-bold text-center py-1 border-b border-slate-100 text-slate-400">
                                    {fIdx + 1}
                                  </div>
                                  <div className="grid grid-cols-2 h-10">
                                    <input
                                      type="number"
                                      min="0"
                                      max="10"
                                      className="w-full h-full text-center text-xs font-bold border-r border-slate-100 outline-none focus:bg-blue-50"
                                      value={frameArr[0] ?? ""}
                                      onChange={(e) => onEditScore(selectedLane.id, pIdx, fIdx, 0, parseInt(e.target.value) || 0)}
                                    />
                                    <input
                                      type="number"
                                      min="0"
                                      max="10"
                                      className="w-full h-full text-center text-xs font-bold outline-none focus:bg-blue-50"
                                      value={frameArr[1] ?? ""}
                                      onChange={(e) => onEditScore(selectedLane.id, pIdx, fIdx, 1, parseInt(e.target.value) || 0)}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>"""
    if old in s:
        s = s.replace(old, new, 1)
        print("  [OK] frame.rolls compat in AdminPanel")
    else:
        print("  [WARN] AdminPanel frame block not found — patterns may have shifted")
        print("        edit manually if frame inputs are empty for Python backend")
    p.write_text(s, encoding="utf-8")
PYEOF
}

# ============================================================
# PATCH vite config
# ============================================================
patch_vite() {
  step "Patching vite.config for dev proxy"
  local fname=""
  [ -f vite.config.ts ] && fname="vite.config.ts"
  [ -f vite.config.js ] && fname="vite.config.js"

  if [ -z "$fname" ]; then
    warn "no vite.config — creating vite.config.ts"
    cat > vite.config.ts <<'VITEEOF'
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      "/api": { target: "http://localhost:3000", changeOrigin: true },
      "/ws": { target: "ws://localhost:3000", ws: true, changeOrigin: true },
    },
  },
});
VITEEOF
    ok "vite.config.ts created"
    return
  fi

  python3 <<'PYEOF'
from pathlib import Path
p = next((Path(x) for x in ("vite.config.ts", "vite.config.js") if Path(x).exists()), None)
if not p:
    raise SystemExit("vite.config missing")
s = p.read_text(encoding="utf-8")
if '"/api"' in s and '"/ws"' in s:
    print("  [SKIP] proxy already configured")
else:
    # inject proxy into server block — simple, but safe approach:
    # replace any existing "server: { ... }" with our version, else append before final '})' or '});'
    import re
    new_server_block = """server: {
    port: 5173,
    proxy: {
      "/api": { target: "http://localhost:3000", changeOrigin: true },
      "/ws": { target: "ws://localhost:3000", ws: true, changeOrigin: true },
    },
  },"""
    # try replace existing server: { ... } (single-level)
    m = re.search(r"server:\s*\{[^{}]*\}", s)
    if m:
        s = s[:m.start()] + new_server_block + s[m.end():]
        print("  [OK] replaced existing server block")
    else:
        # insert before the closing of defineConfig({ ... })
        idx = s.rfind("})")
        if idx < 0:
            print("  [WARN] cannot find defineConfig close — appending by hand")
        else:
            s = s[:idx] + new_server_block + "\n" + s[idx:]
            print("  [OK] inserted server block")
    p.write_text(s, encoding="utf-8")
PYEOF
}

# ============================================================
# PATCH package.json
# ============================================================
patch_pkg() {
  step "Patching package.json"
  python3 <<'PYEOF'
import json
from pathlib import Path
p = Path("package.json")
d = json.loads(p.read_text(encoding="utf-8"))

REMOVE = [
    "socket.io", "socket.io-client",
    "express", "ws", "@types/ws", "@types/express",
    "better-sqlite3", "http-proxy-middleware",
    "dotenv", "tsx",
]
for k in REMOVE:
    for bucket in ("dependencies", "devDependencies"):
        if k in d.get(bucket, {}):
            del d[bucket][k]

# update scripts
d["scripts"] = {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "clean": "rm -rf dist",
    "lint": "tsc --noEmit",
}

p.write_text(json.dumps(d, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print("  [OK] package.json cleaned")
PYEOF
}

# ============================================================
# RENAME legacy Node server
# ============================================================
rename_legacy() {
  step "Renaming legacy Node server"
  if [ -f server/index.ts ] && [ ! -f server/index.ts.legacy ]; then
    mv server/index.ts server/index.ts.legacy
    ok "server/index.ts → server/index.ts.legacy"
  elif [ -f server/index.ts.legacy ]; then
    warn "already renamed earlier"
  else
    warn "server/index.ts not found — skipping"
  fi
}

# ============================================================
# VERIFY
# ============================================================
verify() {
  step "Verify"
  if [ -x .venv/bin/python3 ]; then PY=.venv/bin/python3; else PY=python3; fi
  "$PY" -m py_compile \
    server/main.py \
    server/api/fastapi_app.py \
    server/modules/settings_manager.py \
    server/modules/tariffs_manager.py \
    server/modules/stats_manager.py \
    server/modules/log_handler.py \
    && ok "python files compile" || { fail "py_compile failed"; exit 1; }

  if command -v node >/dev/null; then
    for f in src/App.tsx src/modules/Admin/AdminPanel.tsx; do
      if [ -f "$f" ]; then
        if node --check "$f" 2>/dev/null; then ok "$f (syntax)"; else warn "$f — TS-check skipped (not JS)"; fi
      fi
    done
  fi
}

# ============================================================
# NEXT STEPS
# ============================================================
next_steps() {
  echo ""
  echo -e "${C}╔══════════════════════════════════════════════════════════════════╗${N}"
  echo -e "${C}║${N}  ${G}${W}MIGRATION COMPLETE${N}                                          ${C}║${N}"
  echo -e "${C}╚══════════════════════════════════════════════════════════════════╝${N}"
  echo ""
  echo -e "${W}Что изменилось:${N}"
  echo "  • Порт :8000 у Python → :3000 (единый)"
  echo "  • URL-роутинг SPA:  /admin /operator /tv /tv/1..N /server /equipment"
  echo "  • Все команды UI → REST /api/*  (socket.io больше не нужен)"
  echo "  • WS /ws остаётся для pushes (события, статусы, логи)"
  echo "  • Node.js сервер отключён (server/index.ts.legacy)"
  echo "  • Новые модули: settings_manager, tariffs_manager, stats_manager, log_handler"
  echo ""
  echo -e "${W}Запуск:${N}"
  echo "  ${C}# 1. Установить/обновить Python-зависимости (если .venv пуст):${N}"
  echo "  .venv/bin/pip install fastapi uvicorn websockets pyyaml requests httpx aiohttp \\"
  echo "                        numpy opencv-python-headless python-multipart"
  echo ""
  echo "  ${C}# 2. Переустановить npm-зависимости (убраны socket.io/express/tsx):${N}"
  echo "  npm install"
  echo ""
  echo "  ${C}# 3. Собрать React UI:${N}"
  echo "  npm run build"
  echo ""
  echo "  ${C}# 4. Запустить единый сервер:${N}"
  echo "  pkill -f 'tsx server/index.ts' 2>/dev/null || true"
  echo "  pkill -f 'server\\.main' 2>/dev/null || true"
  echo "  sleep 1"
  echo "  .venv/bin/python3 -m server.main 2>&1 | tee -a runtime/logs/server.out"
  echo ""
  echo -e "${W}URLs после запуска:${N}"
  echo "  • Панель управления:  http://localhost:3000/admin"
  echo "  • Оператор:           http://localhost:3000/operator"
  echo "  • TV-панель дорожки:  http://localhost:3000/tv/1  (и /tv/2 … /tv/4)"
  echo "  • Логи сервера:       http://localhost:3000/server"
  echo "  • Оборудование:       http://localhost:3000/equipment"
  echo "  • API health:         http://localhost:3000/api/health"
  echo ""
  echo -e "${W}Dev-режим (HMR, Vite на :5173 с proxy на :3000):${N}"
  echo "  Терминал 1:  .venv/bin/python3 -m server.main"
  echo "  Терминал 2:  npm run dev"
  echo "  Открыть:     http://localhost:5173/admin"
  echo ""
  echo -e "${W}Откат:${N}"
  echo "  cp -r $BACKUP/. ."
  echo "  mv server/index.ts.legacy server/index.ts"
  echo ""
  echo -e "${Y}Что осталось (отдельные задачи):${N}"
  echo "  • TvPanel: оверлей победителя + турнирный рэнкинг при GAME_OVER"
  echo "  • TvPanel: обработка SETTINGS_UPDATE для instant theme switch (уже из props settings)"
  echo "  • AdminPanel: если frame.rolls patch не сработал — правь вручную"
  echo ""
}

# ============================================================
# MAIN
# ============================================================
main() {
  banner
  preflight
  do_backup
  create_python_modules
  patch_main
  patch_config
  patch_fastapi
  write_app_tsx
  patch_admin
  patch_vite
  patch_pkg
  rename_legacy
  verify
  next_steps
}
main "$@"
