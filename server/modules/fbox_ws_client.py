"""FBox WebSocket client — live telemetry from FBox32 (port :81).

Used by FBoxMonitor debug page. Connects to each FBox, parses STATUS /
INPUT_STATE / RELAY_STATE / UDP_OUT, caches last state, forwards to hub.
"""
import asyncio, json, logging
from typing import Any, Callable, Awaitable, Dict, Optional

try:
    import websockets
except ImportError:
    websockets = None

logger = logging.getLogger("BoWSys.FBoxWS")


class FBoxWSClient:
    def __init__(self, lane_id: int, ip: str, port: int = 81,
                 on_event: Optional[Callable[[int, Dict[str, Any]], Awaitable[None]]] = None):
        self.lane_id = lane_id
        self.ip = ip
        self.port = port
        self.on_event = on_event
        self.state: Dict[str, Any] = {
            "connected": False,
            "inputs": {"BD1": 0, "BD2": 0, "FOL": 0, "2ND": 0, "LAMP": 0},
            "relays": {"PWR": 0, "CYC": 0, "1_2": 0},
            "shot": "IDLE",
            "spd_cms": 0,
            "to_pins": 0,
            "t12": 0,
            "uptime": 0,
            "ver": "",
            "did": "",
            "server": "",
            "rssi": None,
            "drops": 0,
            "last_udp_out": "",
            "last_updated": 0.0,
        }
        self._task: Optional[asyncio.Task] = None
        self._ws = None
        self._stop = False
        self._reconnect_delay = 3

    def start(self):
        if websockets is None:
            logger.error("[FBoxWS] 'websockets' package missing — install: pip install websockets")
            return
        if self._task and not self._task.done():
            return
        self._stop = False
        self._task = asyncio.create_task(self._run(), name=f"fboxws-lane{self.lane_id}")

    async def stop(self):
        self._stop = True
        if self._ws:
            try: await self._ws.close()
            except Exception: pass
        if self._task:
            self._task.cancel()

    async def _run(self):
        import time
        while not self._stop:
            uri = f"ws://{self.ip}:{self.port}"
            try:
                async with websockets.connect(uri, ping_interval=15, ping_timeout=8,
                                              open_timeout=4, close_timeout=2) as ws:
                    self._ws = ws
                    self.state["connected"] = True
                    self._reconnect_delay = 3
                    logger.info("[FBoxWS] lane %d connected to %s", self.lane_id, uri)
                    if self.on_event:
                        try:
                            await self.on_event(self.lane_id, {"evt": "CONNECTED", "ip": self.ip})
                        except Exception: pass
                    async for raw in ws:
                        self._handle(raw)
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.warning("[FBoxWS] lane %d: %s", self.lane_id, e)
            finally:
                self.state["connected"] = False
                self._ws = None
                if self.on_event:
                    try:
                        await self.on_event(self.lane_id, {"evt": "DISCONNECTED"})
                    except Exception: pass
            if self._stop:
                break
            await asyncio.sleep(self._reconnect_delay)
            self._reconnect_delay = min(self._reconnect_delay * 1.5, 30)

    def _handle(self, raw: str):
        import time
        try:
            d = json.loads(raw)
        except Exception:
            return
        evt = str(d.get("evt", ""))
        self.state["last_updated"] = time.time()
        if evt == "STATUS":
            self.state["shot"] = d.get("shot", "IDLE")
            self.state["spd_cms"] = int(d.get("spd_cms", 0) or 0)
            self.state["to_pins"] = int(d.get("to_pins", 0) or 0)
            self.state["t12"] = int(d.get("t12", 0) or 0)
            self.state["uptime"] = int(d.get("uptime", 0) or 0)
            self.state["ver"] = str(d.get("ver", "") or "")
            self.state["did"] = str(d.get("did", "") or "")
            self.state["server"] = str(d.get("server", "") or "")
            self.state["drops"] = int(d.get("udp_drops", 0) or 0)
            r = d.get("relays") or {}
            for k in ("PWR", "CYC", "1_2"):
                if k in r:
                    self.state["relays"][k] = int(r[k] or 0)
            i = d.get("inputs") or {}
            for k in ("BD1", "BD2", "FOL", "2ND", "2nd", "LAMP"):
                kk = "2ND" if k == "2nd" else k
                if k in i:
                    self.state["inputs"][kk] = int(i[k] or 0)
            if "rssi" in d:
                try: self.state["rssi"] = int(d["rssi"])
                except Exception: pass
        elif evt == "INPUT_STATE":
            name = str(d.get("name", "")).upper()
            val = 1 if d.get("state") else 0
            if name:
                self.state["inputs"][name] = val
        elif evt == "RELAY_STATE":
            name = str(d.get("relay", "")).upper()
            val = 1 if d.get("state") else 0
            if name:
                self.state["relays"][name] = val
        elif evt == "UDP_OUT":
            self.state["last_udp_out"] = str(d.get("packet", ""))
        elif evt == "SHOT_STATE":
            self.state["shot"] = str(d.get("state", "IDLE"))

        if self.on_event:
            try:
                asyncio.create_task(self.on_event(self.lane_id, d))
            except Exception: pass

    def snapshot(self) -> Dict[str, Any]:
        return dict(self.state)

    async def send(self, payload: Dict[str, Any]) -> bool:
        if not self._ws:
            return False
        try:
            await self._ws.send(json.dumps(payload))
            return True
        except Exception as e:
            logger.warning("[FBoxWS] send failed lane %d: %s", self.lane_id, e)
            return False


class FBoxWSManager:
    """Хранит клиенты по lane_id. Создание/удаление на лету."""
    def __init__(self, on_event: Optional[Callable[[int, Dict[str, Any]], Awaitable[None]]] = None):
        self._clients: Dict[int, FBoxWSClient] = {}
        self._on_event = on_event

    def get_or_create(self, lane_id: int, ip: str, port: int = 81) -> FBoxWSClient:
        if lane_id in self._clients:
            c = self._clients[lane_id]
            if c.ip != ip:
                asyncio.create_task(c.stop())
                del self._clients[lane_id]
            else:
                return c
        c = FBoxWSClient(lane_id, ip, port, on_event=self._on_event)
        self._clients[lane_id] = c
        c.start()
        return c

    def get(self, lane_id: int) -> Optional[FBoxWSClient]:
        return self._clients.get(lane_id)

    def snapshot_all(self) -> Dict[int, Dict[str, Any]]:
        return {lid: c.snapshot() for lid, c in self._clients.items()}

    async def stop_all(self):
        for c in list(self._clients.values()):
            await c.stop()
        self._clients.clear()


_manager: Optional[FBoxWSManager] = None

def get_manager(on_event=None) -> FBoxWSManager:
    global _manager
    if _manager is None:
        _manager = FBoxWSManager(on_event=on_event)
    return _manager

def set_manager(m: FBoxWSManager):
    global _manager
    _manager = m
