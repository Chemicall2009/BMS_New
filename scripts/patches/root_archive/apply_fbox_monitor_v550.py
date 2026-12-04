#!/usr/bin/env python3
"""BoWSys v5.5.0 + FW 6.4.0 — FBox Monitor (debug page) + fix 2ND polarity."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _r(rel): return (ROOT / rel).read_text(encoding="utf-8")
def _w(rel, t):
    p = ROOT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(t, encoding="utf-8")
def _ok(m, dry): print(f"  {'~' if dry else 'v'} {m}"); return 1, 0, 0
def _skip(m): print(f"  = {m}"); return 0, 1, 0
def _fail(m): print(f"  x {m}"); return 0, 0, 1


# ═══════════════════════════════════════════════════════════════════════
# 1. config.h — FW_VERSION 6.4.0 + polarity comments
# ═══════════════════════════════════════════════════════════════════════
def patch_config_h(dry):
    rel = "fbox32/Fbox7/config.h"
    text = _r(rel)
    if 'FW_VERSION          "6.4.0"' in text:
        return _skip("config.h already 6.4.0")
    # Bump FW version
    text = re.sub(r'#define FW_VERSION\s+"[^"]+"', '#define FW_VERSION          "6.4.0"', text, count=1)
    # Add polarity block after PIN_2ND define
    if "// ─── ПОЛЯРНОСТЬ ВХОДОВ ───" not in text:
        block = '''
// ─── ПОЛЯРНОСТЬ ВХОДОВ ───
// NPN-оптомодуль: LED ON = фототранзистор ON = выход шунтирован на GND = LOW
//   BD1/BD2 (NPN, idle LED горит)  → idle=LOW,  при проходе шара → HIGH, RISING
//   FOL/2ND (NPN, idle LED не горит) → idle=HIGH, при + сигнале  → LOW,  FALLING
#define PIN_BD_ACTIVE_LEVEL    HIGH   // BD1, BD2: сигнал = HIGH
#define PIN_FOL_ACTIVE_LEVEL   LOW    // FOL, 2ND: сигнал = LOW  (FW 6.4.0)
'''
        text = text.replace(
            "#define PIN_2ND             32\n",
            "#define PIN_2ND             32\n" + block,
            1,
        )
    if not dry: _backup(rel); _w(rel, text)
    return _ok("config.h: FW 6.4.0 + polarity defines", dry)


# ═══════════════════════════════════════════════════════════════════════
# 2. Fbox7.ino — FALLING для FOL/2ND, active_low интерпретация
# ═══════════════════════════════════════════════════════════════════════
def patch_fbox_ino(dry):
    rel = "fbox32/Fbox7/Fbox7.ino"
    text = _r(rel)
    applied = 0

    # 2.1 attachInterrupt RISING → FALLING для FOL/2ND
    old_irq = (
        "attachInterrupt(digitalPinToInterrupt(PIN_BD1), isrBD1, RISING);\n"
        "  attachInterrupt(digitalPinToInterrupt(PIN_BD2), isrBD2, RISING);\n"
        "  attachInterrupt(digitalPinToInterrupt(PIN_FOL), isrFOL, RISING);\n"
        "  attachInterrupt(digitalPinToInterrupt(PIN_2ND), isr2ND, RISING);"
    )
    new_irq = (
        "// BoWSys 6.4.0: BD1/BD2 active HIGH (RISING), FOL/2ND active LOW (FALLING)\n"
        "  attachInterrupt(digitalPinToInterrupt(PIN_BD1), isrBD1, RISING);\n"
        "  attachInterrupt(digitalPinToInterrupt(PIN_BD2), isrBD2, RISING);\n"
        "  attachInterrupt(digitalPinToInterrupt(PIN_FOL), isrFOL, FALLING);\n"
        "  attachInterrupt(digitalPinToInterrupt(PIN_2ND), isr2ND, FALLING);"
    )
    if new_irq not in text and old_irq in text:
        text = text.replace(old_irq, new_irq, 1)
        print(f"  {'~' if dry else 'v'} ISR: FOL/2ND → FALLING")
        applied += 1

    # 2.2 HB: fol/2nd интерпретация active LOW
    old_hb = (
        '"HB:%s:up=%lu:r=0%u%u%u:mac=%04X%08X:did=%s:ver=%s:bd1=%d:bd2=%d:fol=%d:2nd=%d:lamp=%d:rssi=%d:drops=%lu",\n'
        '               laneIdBuf, (unsigned long)(now / 1000),\n'
        '               relays[0].on?1u:0u, relays[1].on?1u:0u, relays[2].on?1u:0u,\n'
        '               (unsigned)((mac >> 32) & 0xFFFF), (unsigned)(mac & 0xFFFFFFFF),\n'
        '               deviceIdBuf, FW_VERSION,\n'
        '               digitalRead(PIN_BD1) == HIGH ? 1 : 0,\n'
        '               digitalRead(PIN_BD2) == HIGH ? 1 : 0,\n'
        '               digitalRead(PIN_FOL) == HIGH ? 1 : 0,\n'
        '               digitalRead(PIN_2ND) == HIGH ? 1 : 0,\n'
        '               digitalRead(PIN_LAMP) == RELAY_ON_LEVEL ? 1 : 0,'
    )
    new_hb = (
        '"HB:%s:up=%lu:r=0%u%u%u:mac=%04X%08X:did=%s:ver=%s:bd1=%d:bd2=%d:fol=%d:2nd=%d:lamp=%d:rssi=%d:drops=%lu",\n'
        '               laneIdBuf, (unsigned long)(now / 1000),\n'
        '               relays[0].on?1u:0u, relays[1].on?1u:0u, relays[2].on?1u:0u,\n'
        '               (unsigned)((mac >> 32) & 0xFFFF), (unsigned)(mac & 0xFFFFFFFF),\n'
        '               deviceIdBuf, FW_VERSION,\n'
        '               digitalRead(PIN_BD1) == PIN_BD_ACTIVE_LEVEL ? 1 : 0,\n'
        '               digitalRead(PIN_BD2) == PIN_BD_ACTIVE_LEVEL ? 1 : 0,\n'
        '               digitalRead(PIN_FOL) == PIN_FOL_ACTIVE_LEVEL ? 1 : 0,\n'
        '               digitalRead(PIN_2ND) == PIN_FOL_ACTIVE_LEVEL ? 1 : 0,\n'
        '               digitalRead(PIN_LAMP) == RELAY_ON_LEVEL ? 1 : 0,'
    )
    if new_hb not in text and old_hb in text:
        text = text.replace(old_hb, new_hb, 1)
        print(f"  {'~' if dry else 'v'} HB: BD active HIGH, FOL/2ND active LOW")
        applied += 1
    else:
        # fallback: заменить точечно в двух HB-блоках (с did= и без)
        for pattern, repl in [
            ('digitalRead(PIN_FOL) == HIGH ? 1 : 0', 'digitalRead(PIN_FOL) == PIN_FOL_ACTIVE_LEVEL ? 1 : 0'),
            ('digitalRead(PIN_2ND) == HIGH ? 1 : 0', 'digitalRead(PIN_2ND) == PIN_FOL_ACTIVE_LEVEL ? 1 : 0'),
        ]:
            if pattern in text:
                text = text.replace(pattern, repl)
                applied += 1

    # 2.3 GET_PINS: fol/2nd интерпретация
    old_gp = (
        'digitalRead(PIN_FOL) == HIGH ? 1 : 0,\n'
        '      digitalRead(PIN_2ND) == HIGH ? 1 : 0,'
    )
    new_gp = (
        'digitalRead(PIN_FOL) == PIN_FOL_ACTIVE_LEVEL ? 1 : 0,\n'
        '      digitalRead(PIN_2ND) == PIN_FOL_ACTIVE_LEVEL ? 1 : 0,'
    )
    if old_gp in text:
        text = text.replace(old_gp, new_gp, 1)
        print(f"  {'~' if dry else 'v'} GET_PINS: FOL/2ND active LOW")
        applied += 1

    # 2.4 FOL stuck: folRaw = active LOW
    old_stuck = '    bool folRaw = (digitalRead(PIN_FOL) == HIGH);'
    new_stuck = '    bool folRaw = (digitalRead(PIN_FOL) == PIN_FOL_ACTIVE_LEVEL);  // FW 6.4.0: active LOW'
    if old_stuck in text:
        text = text.replace(old_stuck, new_stuck, 1)
        print(f"  {'~' if dry else 'v'} FOL stuck: active LOW")
        applied += 1

    # 2.5 input state: bd1/bd2/foll/2nd на изменения — интерпретированный
    old_inp = '''    bool bd1_now   = (digitalRead(PIN_BD1) == HIGH);
    bool bd2_now   = (digitalRead(PIN_BD2) == HIGH);
    bool fol_now   = (digitalRead(PIN_FOL) == HIGH);
    bool twond_now = (digitalRead(PIN_2ND) == HIGH);'''
    new_inp = '''    // FW 6.4.0: bd1/bd2 active HIGH, fol/2nd active LOW (NPN опто)
    bool bd1_now   = (digitalRead(PIN_BD1) == PIN_BD_ACTIVE_LEVEL);
    bool bd2_now   = (digitalRead(PIN_BD2) == PIN_BD_ACTIVE_LEVEL);
    bool fol_now   = (digitalRead(PIN_FOL) == PIN_FOL_ACTIVE_LEVEL);
    bool twond_now = (digitalRead(PIN_2ND) == PIN_FOL_ACTIVE_LEVEL);'''
    if old_inp in text:
        text = text.replace(old_inp, new_inp, 1)
        print(f"  {'~' if dry else 'v'} loop(): input state active levels")
        applied += 1

    # 2.6 HB 2nd — второй блок (без did)
    # Просто заменим все оставшиеся `digitalRead(PIN_2ND) == HIGH` на активный уровень
    if 'digitalRead(PIN_2ND) == HIGH' in text:
        text = text.replace('digitalRead(PIN_2ND) == HIGH', 'digitalRead(PIN_2ND) == PIN_FOL_ACTIVE_LEVEL')
        applied += 1

    if applied and not dry:
        _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════════
# 3. server/modules/fbox_ws_client.py — NEW
# ═══════════════════════════════════════════════════════════════════════
FBOX_WS_CLIENT = '''"""FBox WebSocket client — live telemetry from FBox32 (port :81).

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
'''

def create_fbox_ws_client(dry):
    rel = "server/modules/fbox_ws_client.py"
    if (ROOT / rel).is_file():
        return _skip(f"{rel} exists")
    if not dry: _w(rel, FBOX_WS_CLIENT)
    return _ok("+server/modules/fbox_ws_client.py", dry)


# ═══════════════════════════════════════════════════════════════════════
# 4. main.py — инициализация FBoxWSManager
# ═══════════════════════════════════════════════════════════════════════
def patch_main_py(dry):
    rel = "server/main.py"
    if not (ROOT / rel).is_file():
        return _fail("main.py not found")
    text = _r(rel)
    if "FBoxWSManager" in text:
        return _skip("main.py already integrates FBoxWSManager")
    # Ищем инициализацию shot_ctrl
    anchor = re.search(r'(\n\s*shot_ctrl\s*=\s*ShotController\([^)]+\))', text)
    if not anchor:
        return _fail("ShotController init anchor not found")
    inject = (
        anchor.group(1) +
        "\n\n    # BoWSys 5.5.0: FBox WebSocket manager (live telemetry)\n"
        "    from .modules.fbox_ws_client import set_manager, FBoxWSManager\n"
        "    _fbox_ws_mgr = FBoxWSManager(on_event=None)\n"
        "    set_manager(_fbox_ws_mgr)\n"
    )
    text = text[:anchor.end()] + inject + text[anchor.end():]
    if not dry: _backup(rel); _w(rel, text)
    return _ok("main.py: +FBoxWSManager init", dry)


# ═══════════════════════════════════════════════════════════════════════
# 5. udp_listener.py — broadcast REGISTRY_UPDATE при HB с изменившимися inputs
# ═══════════════════════════════════════════════════════════════════════
def patch_udp_listener(dry):
    rel = "server/modules/udp_listener.py"
    text = _r(rel)
    if "INPUT_STATE_CHANGED" in text:
        return _skip("udp_listener already patches")
    # Найти process_heartbeat
    old = (
        '        try:\n'
        '            registry_mgr.process_heartbeat(\n'
        '                lane_str, source_ip, up, r, ver,\n'
        '                mac=mac, inputs=inputs, rssi=rssi, did=did, drops=drops)\n'
        '        except TypeError:'
    )
    new = (
        '        try:\n'
        '            registry_mgr.process_heartbeat(\n'
        '                lane_str, source_ip, up, r, ver,\n'
        '                mac=mac, inputs=inputs, rssi=rssi, did=did, drops=drops)\n'
        '            # BoWSys 5.5.0: broadcast input state changes so debug page updates live\n'
        '            try:\n'
        '                _prev = getattr(registry_mgr, "_prev_inputs", {})\n'
        '                _ln = str(lane_str)\n'
        '                if _prev.get(_ln) != inputs:\n'
        '                    _prev[_ln] = dict(inputs)\n'
        '                    registry_mgr._prev_inputs = _prev\n'
        '                    if hasattr(registry_mgr, "_ws_broadcast"):\n'
        '                        await registry_mgr._ws_broadcast("INPUT_STATE_CHANGED", {"lane": _ln, "inputs": inputs, "source": "HB"})\n'
        '            except Exception:\n'
        '                pass\n'
        '        except TypeError:'
    )
    if old not in text:
        return _fail("process_heartbeat call not found in expected form")
    text = text.replace(old, new, 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok("udp_listener: broadcast INPUT_STATE_CHANGED on HB", dry)


# ═══════════════════════════════════════════════════════════════════════
# 6. ws_api.py — добавить роль
# ═══════════════════════════════════════════════════════════════════════
def patch_ws_api(dry):
    rel = "server/api/ws_api.py"
    if not (ROOT / rel).is_file():
        return _fail("ws_api.py not found")
    text = _r(rel)
    if "fbox-debug" in text:
        return _skip("ws_api already supports fbox-debug")
    # Просто добавим проверку роли — обычно роль хранится в subscribe
    if 'role =' in text or 'role:' in text:
        # Уже есть поле role — ничего не нужно, отметим, что роль просто пропускается
        return _skip("ws_api.role already generic")
    return _skip("ws_api: no role field — will extend separately if needed")


# ═══════════════════════════════════════════════════════════════════════
# 7. shot_controller.py — dry_run + _sim_override + [SIM] logs
# ═══════════════════════════════════════════════════════════════════════
def patch_shot_controller(dry):
    rel = "server/modules/shot_controller.py"
    text = _r(rel)
    applied = 0

    # 7.1 handle_event — пометка [SIM]
    old_ev = '''    async def handle_event(self, event: FBoxEvent, lane_id: int):
        if event.name in (EVT_PONG, EVT_SERVER_SET):'''
    new_ev = '''    async def handle_event(self, event: FBoxEvent, lane_id: int):
        _is_sim = bool(event.params.get("_sim"))
        if _is_sim:
            logger.info("[SIM] lane %d: %s params=%s", lane_id, event.name, event.params)
        if event.name in (EVT_PONG, EVT_SERVER_SET):'''
    if old_ev in text:
        text = text.replace(old_ev, new_ev, 1)
        print(f"  {'~' if dry else 'v'} handle_event: +[SIM] log")
        applied += 1

    # 7.2 _handle_shot_now — dry_run + sim_override
    old_snap = '''        camera_cfg = self.config.get("camera", {})
        lane["_last_snapshot_at"] = time.time()
        if camera_cfg.get("mock_showcase", False):
            key = (lane.get("current_frame", 1), ball_in_frame_before)
            standing_pins = _SHOWCASE_MATCH.get(key, [])
        else:
            standing_pins = await self.camera_client.get_standing_pins(lane_id)'''
    new_snap = '''        camera_cfg = self.config.get("camera", {})
        lane["_last_snapshot_at"] = time.time()
        _sim_override = lane.pop("_sim_override", None)
        if _sim_override is not None:
            standing_pins = _sim_override.get("standing")
            logger.info("[SIM] using override standing=%s", standing_pins)
        elif camera_cfg.get("mock_showcase", False):
            key = (lane.get("current_frame", 1), ball_in_frame_before)
            standing_pins = _SHOWCASE_MATCH.get(key, [])
        else:
            standing_pins = await self.camera_client.get_standing_pins(lane_id)'''
    if old_snap in text:
        text = text.replace(old_snap, new_snap, 1)
        print(f"  {'~' if dry else 'v'} _handle_shot_now: +sim_override")
        applied += 1

    # 7.3 _handle_shot_now — dry_run skip record_roll
    old_rec = '        is_foul = lane.get("foul", False)\n        self.state_mgr.record_roll(lane_id, knocked_down, is_foul=is_foul)'
    new_rec = '        is_foul = lane.get("foul", False)\n        _dry = bool(lane.pop("_dry_run", False))\n        if _dry:\n            logger.info("[SIM] dry_run — skipping record_roll (would-be knocked=%d)", knocked_down)\n        else:\n            self.state_mgr.record_roll(lane_id, knocked_down, is_foul=is_foul)'
    if old_rec in text:
        text = text.replace(old_rec, new_rec, 1)
        print(f"  {'~' if dry else 'v'} _handle_shot_now: +dry_run")
        applied += 1

    if applied and not dry:
        try:
            import ast; ast.parse(text)
        except SyntaxError as e:
            return _fail(f"syntax: {e}")
        _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════════
# 8. fastapi_app.py — debug endpoints
# ═══════════════════════════════════════════════════════════════════════
DEBUG_EP = '''
    # ═══════ BoWSys 5.5.0: FBox Monitor / Debug API ═══════
    from ..modules import fbox_ws_client as _fbox_ws_mod

    def _get_fbox_ws(lane_id: int):
        ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if not ip:
            return None
        mgr = _fbox_ws_mod.get_manager()
        return mgr.get_or_create(lane_id, ip)

    @app.get("/api/debug/lanes/{lane_id}/status")
    async def debug_lane_status(lane_id: int):
        ws = _get_fbox_ws(lane_id)
        if ws is None:
            raise HTTPException(404, "FBox not found for lane")
        return {"lane_id": lane_id, "fbox": ws.snapshot()}

    @app.post("/api/debug/lanes/{lane_id}/relay")
    async def debug_relay(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        ws = _get_fbox_ws(lane_id)
        if ws is None:
            raise HTTPException(404, "FBox not found")
        relay_name = str(payload.get("relay", "")).upper()
        if relay_name not in ("PWR", "CYC", "1_2", "LAMP"):
            raise HTTPException(400, "relay must be PWR|CYC|1_2|LAMP")
        state = bool(payload.get("state", True))
        duration_ms = int(payload.get("duration_ms", 700) or 700)
        # LAMP — через UDP STRIKE_PULSE (нет прямого RELAY_CTRL для LAMP в FW)
        ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if relay_name == "LAMP":
            if state:
                udp_sender.strike_pulse(ip, duration_ms)
                return {"ok": True, "sent": f"STRIKE_PULSE:{duration_ms}"}
            else:
                udp_sender.reset(ip)  # снять LAMP (сбросит все реле — предупреждение в UI)
                return {"ok": True, "sent": "RESET"}
        # PWR/CYC/1_2 — через WS RELAY_CTRL
        idx = {"PWR": 1, "CYC": 2, "1_2": 3}[relay_name]
        ok = await ws.send({"RELAY_CTRL": True, "relay": idx, "state": 1 if state else 0,
                            "duration_ms": duration_ms if state else 0})
        logger.info("[DEBUG-ACTION] lane %d relay=%s state=%s dur=%d → ws ok=%s",
                    lane_id, relay_name, state, duration_ms, ok)
        return {"ok": ok, "relay": relay_name, "state": state, "duration_ms": duration_ms}

    @app.post("/api/debug/lanes/{lane_id}/inject")
    async def debug_inject(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        from ..modules.protocol import FBoxEvent
        evt_name = str(payload.get("event", "")).upper()
        if not evt_name:
            raise HTTPException(400, "event required")
        params = dict(payload.get("params") or {})
        params["_sim"] = 1
        dry_run = bool(payload.get("dry_run", False))
        sim_standing = payload.get("sim_standing")
        if sim_standing is not None:
            try:
                sim_standing = [int(x) for x in sim_standing]
            except Exception:
                raise HTTPException(400, "sim_standing must be array of ints")
            lane["_sim_override"] = {"standing": sim_standing}
        if dry_run:
            lane["_dry_run"] = True
        evt = FBoxEvent(name=evt_name, params=params,
                        lane_id=f"lane{lane_id}", source_ip="sim",
                        raw=f"[SIM] {evt_name}")
        try:
            await shot_ctrl.handle_event(evt, lane_id)
        finally:
            lane.pop("_dry_run", None)
        logger.info("[DEBUG-ACTION] lane %d inject=%s dry=%s standing=%s",
                    lane_id, evt_name, dry_run, sim_standing)
        return {"ok": True, "event": evt_name, "dry_run": dry_run}

    SCENARIOS = {
        "strike": [
            {"event": "BD1_TRIP"},
            {"event": "BD2_TRIP", "params": {"dt": 375, "spd": 800, "to": 325}},
            {"event": "SHOT_NOW", "params": {"spd": 800, "to": 325}, "sim_standing": []},
        ],
        "spare": [
            {"event": "BD1_TRIP"},
            {"event": "BD2_TRIP", "params": {"dt": 375, "spd": 800, "to": 325}},
            {"event": "SHOT_NOW", "params": {"spd": 800, "to": 325}, "sim_standing": [1, 3, 5, 7]},
            {"event": "BD1_TRIP"},
            {"event": "BD2_TRIP", "params": {"dt": 375, "spd": 800, "to": 325}},
            {"event": "SHOT_NOW", "params": {"spd": 800, "to": 325}, "sim_standing": []},
        ],
        "gutter": [
            {"event": "BD1_TRIP"},
            {"event": "BD2_TRIP", "params": {"dt": 375, "spd": 800, "to": 325}},
            {"event": "SHOT_NOW", "params": {"spd": 800, "to": 325}, "sim_standing": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]},
        ],
        "open": [
            {"event": "BD1_TRIP"},
            {"event": "BD2_TRIP", "params": {"dt": 375, "spd": 800, "to": 325}},
            {"event": "SHOT_NOW", "params": {"spd": 800, "to": 325}, "sim_standing": [1, 2, 3, 4, 5, 6, 7]},
        ],
        "split": [
            {"event": "BD1_TRIP"},
            {"event": "BD2_TRIP", "params": {"dt": 375, "spd": 800, "to": 325}},
            {"event": "SHOT_NOW", "params": {"spd": 800, "to": 325}, "sim_standing": [7, 10]},
        ],
        "tap7": [
            {"event": "BD1_TRIP"},
            {"event": "BD2_TRIP", "params": {"dt": 375, "spd": 800, "to": 325}},
            {"event": "SHOT_NOW", "params": {"spd": 800, "to": 325}, "sim_standing": [1, 2, 3, 4, 5, 6, 8, 9, 10]},
        ],
        "tap10": [
            {"event": "BD1_TRIP"},
            {"event": "BD2_TRIP", "params": {"dt": 375, "spd": 800, "to": 325}},
            {"event": "SHOT_NOW", "params": {"spd": 800, "to": 325}, "sim_standing": [1, 2, 3, 4, 5, 6, 7, 8, 9]},
        ],
        "foul_in_window": [
            {"event": "FOL_DETECTED"},
            {"event": "BD1_TRIP"},
            {"event": "BD2_TRIP", "params": {"dt": 375, "spd": 800, "to": 325}},
            {"event": "SHOT_NOW", "params": {"spd": 800, "to": 325}, "sim_standing": []},
        ],
        "foul_strike": [
            {"event": "FOL_DETECTED"},
            {"event": "BD1_TRIP"},
            {"event": "BD2_TRIP", "params": {"dt": 375, "spd": 800, "to": 325}},
            {"event": "SHOT_NOW", "params": {"spd": 800, "to": 325}, "sim_standing": []},
        ],
        "camera_dead": [
            {"event": "BD1_TRIP"},
            {"event": "BD2_TRIP", "params": {"dt": 375, "spd": 800, "to": 325}},
            {"event": "SHOT_NOW", "params": {"spd": 800, "to": 325}, "sim_standing": None},
        ],
        "perfect_game": (
            [{"event": "BD1_TRIP"},
             {"event": "BD2_TRIP", "params": {"dt": 375, "spd": 800, "to": 325}},
             {"event": "SHOT_NOW", "params": {"spd": 800, "to": 325}, "sim_standing": []}] * 12
        ),
    }

    async def _run_scenario(lane_id: int, steps: list, delay_ms: int, dry_run: bool):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            return
        from ..modules.protocol import FBoxEvent
        if dry_run:
            lane["_dry_run"] = True
        try:
            for i, step in enumerate(steps, 1):
                evt_name = step["event"]
                params = dict(step.get("params") or {})
                params["_sim"] = 1
                sim_standing = step.get("sim_standing", "__omit__")
                if sim_standing != "__omit__":
                    lane["_sim_override"] = {"standing": sim_standing}
                evt = FBoxEvent(name=evt_name, params=params,
                                lane_id=f"lane{lane_id}", source_ip="sim", raw=f"[SIM] {evt_name}")
                try:
                    await shot_ctrl.handle_event(evt, lane_id)
                except Exception as e:
                    logger.warning("[SIM] step %d/%d %s failed: %s", i, len(steps), evt_name, e)
                try:
                    await ws_hub.broadcast("SIM_PROGRESS", {"lane_id": lane_id, "step": i,
                                                            "total": len(steps), "event": evt_name})
                except Exception:
                    pass
                if delay_ms > 0:
                    await asyncio.sleep(delay_ms / 1000.0)
        finally:
            lane.pop("_dry_run", None)

    @app.post("/api/debug/lanes/{lane_id}/scenario")
    async def debug_scenario(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        name = str(payload.get("scenario", "")).lower()
        if name not in SCENARIOS:
            raise HTTPException(400, f"scenario must be one of {list(SCENARIOS.keys())}")
        delay_ms = int(payload.get("delay_ms", 0) or 0)
        dry_run = bool(payload.get("dry_run", False))
        steps = SCENARIOS[name]
        asyncio.create_task(_run_scenario(lane_id, steps, delay_ms, dry_run))
        logger.info("[DEBUG-ACTION] lane %d scenario=%s steps=%d dry=%s",
                    lane_id, name, len(steps), dry_run)
        return {"ok": True, "scenario": name, "steps": len(steps), "delay_ms": delay_ms}

    @app.post("/api/debug/lanes/{lane_id}/reset_state")
    async def debug_reset_state(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        for k in ("_dry_run", "_sim_override", "_shot_processing", "_shot_now_processing",
                  "_guard_early_sent", "_guard_sent_at", "_suspected_reverse", "sensor_fault",
                  "foul_pending", "foul", "event_banner"):
            lane.pop(k, None)
        lane["shot_state"] = "IDLE"
        await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": _lane_camel({**lane, "id": lane_id})})
        logger.info("[DEBUG-ACTION] lane %d reset_state", lane_id)
        return {"ok": True}

    @app.post("/api/debug/lanes/{lane_id}/get_pins")
    async def debug_get_pins(lane_id: int):
        ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if not ip:
            raise HTTPException(404, "FBox not found")
        udp_sender.get_pins(ip)
        return {"ok": True, "sent": "GET_PINS"}

    @app.post("/api/debug/lanes/{lane_id}/dump")
    async def debug_dump(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        what = str(payload.get("what", "lane")).lower()
        lane = state_mgr.lanes.get(lane_id)
        if what == "lane":
            if not lane:
                raise HTTPException(404)
            return {"lane": lane}
        if what == "settings":
            return {"settings": settings_mgr.get()}
        if what == "registry":
            return {"devices": registry_mgr.devices, "static_lanes": registry_mgr.static_lanes}
        if what == "fbox":
            ws = _get_fbox_ws(lane_id)
            return {"fbox": ws.snapshot() if ws else None}
        raise HTTPException(400, f"what must be lane|settings|registry|fbox")

    @app.get("/api/debug/lanes/{lane_id}/tasks")
    async def debug_tasks(lane_id: int):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404)
        tasks = {}
        for key in ("_early_guard_sent", "_shot_processing", "_shot_now_processing",
                    "_suspected_reverse"):
            if key in lane:
                tasks[key] = lane[key]
        pending = lane.get("foul_pending")
        if pending:
            tasks["foul_pending"] = {"token": pending.get("token"),
                                     "remaining_sec": round(max(0, pending.get("deadline", 0) - time.time()), 1)}
        return {"lane_id": lane_id, "tasks": tasks, "shot_state": lane.get("shot_state")}
    # ═══════ end FBox Monitor API ═══════

'''

def patch_fastapi_app(dry):
    rel = "server/api/fastapi_app.py"
    text = _r(rel)
    if "/api/debug/lanes/{lane_id}/status" in text:
        return _skip("debug endpoints already present")
    # Anchor: перед @app.get("/api/version") или перед @app.get("/api/health")
    for anchor in ('    @app.get("/api/version")\n', '    @app.get("/api/health")\n'):
        if anchor in text:
            text = text.replace(anchor, DEBUG_EP + anchor, 1)
            try:
                import ast; ast.parse(text)
            except SyntaxError as e:
                return _fail(f"syntax: {e}")
            if not dry: _backup(rel); _w(rel, text)
            return _ok("fastapi_app.py: +debug endpoints (8 шт)", dry)
    return _fail("anchor for debug endpoints not found")


# ═══════════════════════════════════════════════════════════════════════
# 9. types.ts — TypeScript типы
# ═══════════════════════════════════════════════════════════════════════
TYPES_ADD = '''
// BoWSys 5.5.0: FBox Monitor types
export interface FBoxInputState {
  BD1: 0 | 1;
  BD2: 0 | 1;
  FOL: 0 | 1;
  "2ND": 0 | 1;
  LAMP: 0 | 1;
}

export interface FBoxRelayState {
  PWR: 0 | 1;
  CYC: 0 | 1;
  "1_2": 0 | 1;
}

export interface FBoxSnapshot {
  connected: boolean;
  inputs: FBoxInputState;
  relays: FBoxRelayState;
  shot: string;
  spd_cms: number;
  to_pins: number;
  t12: number;
  uptime: number;
  ver: string;
  did: string;
  server: string;
  rssi: number | null;
  drops: number;
  last_udp_out: string;
  last_updated: number;
}

export type DebugScenarioName = "strike" | "spare" | "gutter" | "open" | "split"
  | "tap7" | "tap10" | "foul_in_window" | "foul_strike" | "camera_dead" | "perfect_game";
'''

def patch_types(dry):
    rel = "src/types.ts"
    if not (ROOT / rel).is_file():
        return _fail("types.ts not found")
    text = _r(rel)
    if "FBoxSnapshot" in text:
        return _skip("types.ts already has FBox types")
    if not dry: _backup(rel); _w(rel, text.rstrip() + "\n" + TYPES_ADD)
    return _ok("types.ts: +FBoxSnapshot + DebugScenarioName", dry)


# ═══════════════════════════════════════════════════════════════════════
# 10. FBoxMonitor.tsx — new component
# ═══════════════════════════════════════════════════════════════════════
FBOX_MONITOR_TSX = r'''import React, { useEffect, useRef, useState } from "react";
import { FBoxSnapshot, FBoxInputState, FBoxRelayState, DebugScenarioName } from "../../types";

const MaterialIcon = ({ name, className }: { name: string; className?: string }) => (
  <span className={`material-symbols-outlined ${className || ""}`}>{name}</span>
);

type LogLine = { t: number; source: string; text: string };

const INPUT_LABELS: Array<{ key: keyof FBoxInputState; pin: string; hint: string }> = [
  { key: "BD1", pin: "GPIO16", hint: "шар №1" },
  { key: "BD2", pin: "GPIO17", hint: "шар №2" },
  { key: "FOL", pin: "GPIO27", hint: "заступ (active LOW)" },
  { key: "2ND", pin: "GPIO32", hint: "2-й бросок (active LOW)" },
];

const RELAY_LABELS: Array<{ key: keyof FBoxRelayState; pin: string; label: string; latched: boolean }> = [
  { key: "PWR", pin: "GPIO12", label: "PWR", latched: true },
  { key: "CYC", pin: "GPIO13", label: "CYC", latched: false },
  { key: "1_2", pin: "GPIO14", label: "1/2", latched: false },
];

const SCENARIOS: Array<{ id: DebugScenarioName; label: string; icon: string }> = [
  { id: "strike", label: "Strike", icon: "🎳" },
  { id: "spare", label: "Spare", icon: "✓" },
  { id: "gutter", label: "Gutter", icon: "⚪" },
  { id: "open", label: "Open", icon: "◯" },
  { id: "split", label: "Split", icon: "⚠️" },
  { id: "tap7", label: "Tap 7", icon: "7️⃣" },
  { id: "tap10", label: "Tap 10", icon: "🔟" },
  { id: "foul_in_window", label: "Foul + shot", icon: "🚫" },
  { id: "foul_strike", label: "Foul + strike", icon: "🚫🎳" },
  { id: "camera_dead", label: "Camera dead", icon: "📵" },
  { id: "perfect_game", label: "Perfect Game", icon: "👑" },
];

export function FBoxMonitor() {
  const [laneId, setLaneId] = useState<number>(1);
  const [snap, setSnap] = useState<FBoxSnapshot | null>(null);
  const [connected, setConnected] = useState<boolean>(false);
  const [log, setLog] = useState<LogLine[]>([]);
  const [dryRun, setDryRun] = useState<boolean>(true);
  const [delayMs, setDelayMs] = useState<number>(0);
  const [ignoreCamera, setIgnoreCamera] = useState<boolean>(false);
  const [busy, setBusy] = useState<string>("");
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [simProgress, setSimProgress] = useState<{ step: number; total: number; event: string } | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  const push = (source: string, text: string) => {
    setLog(prev => [...prev.slice(-499), { t: Date.now(), source, text }]);
  };

  // Poll status every 500ms
  useEffect(() => {
    let alive = true;
    const poll = async () => {
      try {
        const r = await fetch(`/api/debug/lanes/${laneId}/status?t=${Date.now()}`);
        if (!r.ok) return;
        const j = await r.json();
        if (!alive) return;
        setSnap(j.fbox || null);
        setConnected(!!j.fbox?.connected);
      } catch {}
    };
    poll();
    const t = setInterval(poll, 500);
    return () => { alive = false; clearInterval(t); };
  }, [laneId]);

  // WS for live events
  useEffect(() => {
    let alive = true;
    let ws: WebSocket | null = null;
    const connect = () => {
      if (!alive) return;
      const proto = location.protocol === "https:" ? "wss:" : "ws:";
      ws = new WebSocket(`${proto}//${location.host}/ws`);
      wsRef.current = ws;
      ws.onopen = () => {
        try {
          ws!.send(JSON.stringify({ type: "subscribe", lane_id: laneId, role: "fbox-debug" }));
        } catch {}
      };
      ws.onmessage = (ev) => {
        try {
          const d = JSON.parse(ev.data);
          if (!d?.type) return;
          if (d.type === "SIM_PROGRESS") {
            setSimProgress({ step: d.data?.step, total: d.data?.total, event: d.data?.event });
            push("SIM", `step ${d.data?.step}/${d.data?.total}: ${d.data?.event}`);
          } else if (d.type === "INPUT_STATE_CHANGED") {
            push("HB", `inputs changed: ${JSON.stringify(d.data?.inputs)}`);
          } else if (d.type === "GAME_UPDATE") {
            // обновим snap через poll на след. тике
          }
        } catch {}
      };
      ws.onclose = () => { if (alive) setTimeout(connect, 2000); };
    };
    connect();
    return () => { alive = false; try { ws?.close(); } catch {} };
  }, [laneId]);

  // Scroll log
  useEffect(() => { logEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [log]);

  const callApi = async (path: string, body?: any, method = "POST") => {
    setBusy(path);
    try {
      const r = await fetch(path, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const j = await r.json().catch(() => ({}));
      push("API", `${method} ${path} → ${r.ok ? "ok" : j?.detail || r.status}`);
      return j;
    } catch (e: any) {
      push("API", `ERR ${path}: ${e?.message || e}`);
      return null;
    } finally { setBusy(""); }
  };

  const pressRelay = async (relay: string, state: boolean, duration_ms: number) => {
    if (!confirm(`${relay} → ${state ? "ON" : "OFF"}${state ? ` (${duration_ms}ms)` : ""}. Продолжить?`)) return;
    await callApi(`/api/debug/lanes/${laneId}/relay`, { relay, state, duration_ms });
  };

  const runScenario = async (scenario: DebugScenarioName) => {
    if (!confirm(`Сценарий "${scenario}"${dryRun ? " [DRY-RUN]" : ""}. Продолжить?`)) return;
    await callApi(`/api/debug/lanes/${laneId}/scenario`, { scenario, delay_ms: delayMs, dry_run: dryRun });
  };

  const sendEvent = async (event: string, params: any = {}, simStanding?: number[]) => {
    const body: any = { event, params, dry_run: dryRun };
    if (simStanding !== undefined) body.sim_standing = simStanding;
    await callApi(`/api/debug/lanes/${laneId}/inject`, body);
  };

  const dot = (v: number) => (
    <span className={`inline-block w-3 h-3 rounded-full ${v ? "bg-emerald-500 shadow-[0_0_8px_#10b981]" : "bg-slate-400"}`} />
  );

  return (
    <div className="h-full flex flex-col bg-slate-100 text-slate-900">
      {/* Header */}
      <header className="h-14 flex items-center justify-between px-6 bg-white border-b border-slate-200 shrink-0">
        <div className="flex items-center gap-3">
          <MaterialIcon name="monitor_heart" className="text-blue-600 text-2xl" />
          <h1 className="text-lg font-black uppercase italic tracking-tight">FBox Monitor</h1>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${connected ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
            {connected ? "ONLINE" : "OFFLINE"}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-slate-500">Дорожка</label>
          <select value={laneId} onChange={e => setLaneId(Number(e.target.value))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold">
            {[1, 2, 3, 4].map(n => <option key={n} value={n}>Дорожка {n}</option>)}
          </select>
          {simProgress && (
            <span className="text-[10px] font-mono text-blue-600">
              SIM {simProgress.step}/{simProgress.total}: {simProgress.event}
            </span>
          )}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* INPUTS */}
        <section className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3">Входы</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[9px] uppercase text-slate-400">
                <th className="text-left py-1">Pin</th>
                <th className="text-left">GPIO</th>
                <th className="text-center">Raw</th>
                <th className="text-center">Signal</th>
              </tr>
            </thead>
            <tbody>
              {INPUT_LABELS.map(it => {
                const on = snap?.inputs?.[it.key] || 0;
                return (
                  <tr key={it.key} className="border-t border-slate-100">
                    <td className="py-2 font-black text-slate-800">{it.key}</td>
                    <td className="text-xs font-mono text-slate-500">{it.pin}</td>
                    <td className="text-center">{dot(on)}</td>
                    <td className="text-center text-[10px] font-bold uppercase">
                      <span className={on ? "text-emerald-600" : "text-slate-400"}>{on ? "ACTIVE" : "off"}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="text-[10px] text-slate-400 mt-2">
            BD1/BD2 — active HIGH. FOL/2ND — active LOW (FW 6.4.0).
          </p>
          <div className="mt-3 pt-3 border-t border-slate-100 text-[10px] text-slate-500 grid grid-cols-2 gap-1">
            <div>shot: <b>{snap?.shot || "—"}</b></div>
            <div>spd: <b>{snap?.spd_cms || 0} см/с</b></div>
            <div>to_pins: <b>{snap?.to_pins || 0} мс</b></div>
            <div>t12: <b>{snap?.t12 || 0} мс</b></div>
            <div>uptime: <b>{snap?.uptime || 0} с</b></div>
            <div>ver: <b>{snap?.ver || "—"}</b></div>
            <div>rssi: <b>{snap?.rssi ?? "—"} dBm</b></div>
            <div>drops: <b>{snap?.drops ?? 0}</b></div>
          </div>
        </section>

        {/* RELAYS */}
        <section className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3">Реле</h2>
          {RELAY_LABELS.map(it => {
            const on = snap?.relays?.[it.key] || 0;
            return (
              <div key={it.key} className="py-2 border-b border-slate-100 last:border-0">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    {dot(on)}
                    <span className="font-black text-sm">{it.label}</span>
                    <span className="text-[10px] font-mono text-slate-400">{it.pin}</span>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {it.latched ? (
                    <>
                      <button onClick={() => pressRelay(it.key, true, 0)}
                              className="flex-1 py-1.5 rounded bg-emerald-600 text-white text-[10px] font-black uppercase">ON</button>
                      <button onClick={() => pressRelay(it.key, false, 0)}
                              className="flex-1 py-1.5 rounded bg-slate-300 text-slate-700 text-[10px] font-black uppercase">OFF</button>
                    </>
                  ) : (
                    [500, 700, 1000].map(ms => (
                      <button key={ms} onClick={() => pressRelay(it.key, true, ms)}
                              className="flex-1 py-1.5 rounded bg-blue-600 text-white text-[10px] font-black">{ms}ms</button>
                    ))
                  )}
                </div>
              </div>
            );
          })}
          <div className="py-2 border-b border-slate-100">
            <div className="flex items-center gap-2 mb-1">
              {dot(snap?.inputs?.LAMP || 0)}
              <span className="font-black text-sm">LAMP / STR</span>
              <span className="text-[10px] font-mono text-slate-400">GPIO15</span>
            </div>
            <div className="flex gap-1.5">
              {[500, 700, 1000].map(ms => (
                <button key={ms} onClick={() => pressRelay("LAMP", true, ms)}
                        className="flex-1 py-1.5 rounded bg-amber-600 text-white text-[10px] font-black">{ms}ms</button>
              ))}
            </div>
          </div>
          <button onClick={() => pressRelay("PWR", false, 0) && pressRelay("CYC", false, 0) && pressRelay("1_2", false, 0)}
                  className="w-full mt-2 py-2 rounded bg-rose-600 text-white text-[10px] font-black uppercase">
            ⚠ RESET ALL
          </button>
        </section>

        {/* SIM */}
        <section className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm xl:row-span-2">
          <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3">Симуляция</h2>

          {/* Параметры */}
          <div className="space-y-2 mb-3 p-2 bg-slate-50 rounded-lg text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={dryRun} onChange={e => setDryRun(e.target.checked)} />
              <span className="font-bold">Dry-run (не записывать в счёт)</span>
            </label>
            <div className="flex items-center gap-2">
              <span className="font-bold">Delay:</span>
              <select value={delayMs} onChange={e => setDelayMs(Number(e.target.value))}
                      className="flex-1 px-2 py-1 rounded border border-slate-200 text-xs">
                <option value={0}>мгновенно</option>
                <option value={1000}>1 с</option>
                <option value={2500}>2.5 с</option>
                <option value={3500}>3.5 с (реалистично)</option>
              </select>
            </div>
          </div>

          {/* L1 — одиночные события */}
          <h3 className="text-[10px] font-bold uppercase text-slate-400 mb-1">Одиночные</h3>
          <div className="grid grid-cols-2 gap-1.5 mb-3">
            <button onClick={() => sendEvent("BD1_TRIP")}
                    className="py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold">BD1_TRIP</button>
            <button onClick={() => sendEvent("BD2_TRIP", { dt: 375, spd: 800, to: 325 })}
                    className="py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold">BD2_TRIP</button>
            <button onClick={() => sendEvent("SHOT_NOW", { spd: 800, to: 325 })}
                    className="py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold">SHOT_NOW</button>
            <button onClick={() => sendEvent("FOL_DETECTED")}
                    className="py-1.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-700 text-[10px] font-bold">FOL_DETECTED</button>
            <button onClick={() => sendEvent("2ND_PULSE")}
                    className="py-1.5 rounded bg-amber-100 hover:bg-amber-200 text-amber-700 text-[10px] font-bold">2ND_PULSE</button>
            <button onClick={() => sendEvent("PWR_TIMEOUT", { timeout_s: 70 })}
                    className="py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold">PWR_TIMEOUT</button>
            <button onClick={() => sendEvent("SENSOR_FAULT", { sensor: "BD1" })}
                    className="py-1.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-700 text-[10px] font-bold">SENSOR_FAULT</button>
            <button onClick={() => sendEvent("SENSOR_OK", { sensor: "BD1" })}
                    className="py-1.5 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-700 text-[10px] font-bold">SENSOR_OK</button>
            <button onClick={() => sendEvent("BD2_TIMEOUT")}
                    className="py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold">BD2_TIMEOUT</button>
            <button onClick={() => sendEvent("SHOT_TIMEOUT")}
                    className="py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold">SHOT_TIMEOUT</button>
          </div>

          {/* L2/L3 — сценарии */}
          <h3 className="text-[10px] font-bold uppercase text-slate-400 mb-1">Сценарии</h3>
          <div className="grid grid-cols-2 gap-1.5 mb-3">
            {SCENARIOS.map(sc => (
              <button key={sc.id} onClick={() => runScenario(sc.id)} disabled={!!busy}
                      className="py-2 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] font-black uppercase disabled:opacity-40">
                <span className="mr-1">{sc.icon}</span>{sc.label}
              </button>
            ))}
          </div>

          {/* L5 — сервис */}
          <h3 className="text-[10px] font-bold uppercase text-slate-400 mb-1">Сервис</h3>
          <div className="grid grid-cols-2 gap-1.5">
            <button onClick={() => callApi(`/api/debug/lanes/${laneId}/get_pins`)}
                    className="py-1.5 rounded bg-slate-100 text-[10px] font-bold">GET_PINS</button>
            <button onClick={() => callApi(`/api/debug/lanes/${laneId}/reset_state`)}
                    className="py-1.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold">Reset state</button>
            <button onClick={() => callApi(`/api/debug/lanes/${laneId}/dump`, { what: "lane" })}
                    className="py-1.5 rounded bg-slate-100 text-[10px] font-bold">Dump lane</button>
            <button onClick={() => callApi(`/api/debug/lanes/${laneId}/dump`, { what: "fbox" })}
                    className="py-1.5 rounded bg-slate-100 text-[10px] font-bold">Dump FBox</button>
            <button onClick={() => callApi(`/api/debug/lanes/${laneId}/dump`, { what: "settings" })}
                    className="py-1.5 rounded bg-slate-100 text-[10px] font-bold">Dump settings</button>
            <button onClick={() => callApi(`/api/debug/lanes/${laneId}/dump`, { what: "registry" })}
                    className="py-1.5 rounded bg-slate-100 text-[10px] font-bold">Dump registry</button>
          </div>
        </section>

        {/* LOG */}
        <section className="xl:col-span-2 bg-slate-950 text-slate-200 rounded-xl border border-slate-800 p-3 overflow-hidden flex flex-col min-h-[300px]">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Лог</h2>
            <button onClick={() => setLog([])} className="text-[10px] font-bold text-slate-400 hover:text-white">Clear</button>
          </div>
          <div className="flex-1 overflow-y-auto font-mono text-[11px] leading-tight">
            {log.map((ln, i) => (
              <div key={i} className="py-0.5">
                <span className="text-slate-500">{new Date(ln.t).toLocaleTimeString("ru-RU")}</span>{" "}
                <span className={
                  ln.source === "SIM" ? "text-amber-400" :
                  ln.source === "API" ? "text-sky-400" :
                  ln.source === "HB" ? "text-emerald-400" : "text-slate-300"
                }>[{ln.source}]</span>{" "}
                <span>{ln.text}</span>
              </div>
            ))}
            <div ref={logEndRef} />
          </div>
        </section>
      </div>
    </div>
  );
}
'''

def create_fbox_monitor_tsx(dry):
    rel = "src/modules/Debug/FBoxMonitor.tsx"
    if (ROOT / rel).is_file():
        return _skip(f"{rel} exists")
    if not dry: _w(rel, FBOX_MONITOR_TSX)
    return _ok("+src/modules/Debug/FBoxMonitor.tsx", dry)


# ═══════════════════════════════════════════════════════════════════════
# 11. App.tsx — роут /admin/fbox-debug
# ═══════════════════════════════════════════════════════════════════════
def patch_app_tsx(dry):
    rel = "src/App.tsx"
    text = _r(rel)
    if "FBoxMonitor" in text:
        return _skip("App.tsx already has FBoxMonitor")
    # 1. import
    imps = list(re.finditer(r'^import[^\n]*\n', text, re.MULTILINE))
    if not imps: return _fail("no imports")
    text = text[:imps[-1].end()] + 'import { FBoxMonitor } from "./modules/Debug/FBoxMonitor";\n' + text[imps[-1].end():]
    # 2. Tab type — добавить "fbox-debug"
    text = re.sub(r'type\s+Tab\s*=\s*"[^"]+"(?:\s*\|\s*"[^"]+")*',
                  'type Tab = "admin" | "tv" | "server" | "equipment" | "fbox-debug"', text, count=1)
    # 3. parseRoute — /admin/fbox-debug
    old_route = '''  if (p.startsWith("/server")) return { tab: "server" };
  if (p.startsWith("/equipment")) return { tab: "equipment" };'''
    new_route = '''  if (p.startsWith("/admin/fbox-debug")) return { tab: "fbox-debug" };
  if (p.startsWith("/server")) return { tab: "server" };
  if (p.startsWith("/equipment")) return { tab: "equipment" };'''
    if old_route in text:
        text = text.replace(old_route, new_route, 1)
    # 4. Sidebar button (в nav)
    # Найдём блок навигации
    nav_anchor = '''<span className="font-semibold text-sm">Оборудование</span>
          </button>'''
    if nav_anchor in text:
        new_nav = nav_anchor + '''
          <button onClick={() => navigate("/admin/fbox-debug")}
            className={cn("w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all",
              activeTab === "fbox-debug" ? "bg-blue-50 text-blue-600" : "text-slate-500 hover:bg-slate-50 hover:text-blue-600")}>
            <MaterialIcon name="monitor_heart" className="text-xl" />
            <span className="font-semibold text-sm">FBox Debug</span>
          </button>'''
        text = text.replace(nav_anchor, new_nav, 1)
    # 5. Main render — добавление блока
    render_anchor = '''          {activeTab === "equipment" && ('''
    if render_anchor in text:
        fbox_render = '''          {activeTab === "fbox-debug" && (
            <motion.div key="fbox-debug" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
              <FBoxMonitor />
            </motion.div>
          )}
          {activeTab === "equipment" && ('''
        text = text.replace(render_anchor, fbox_render, 1)
    if not dry:
        _backup(rel); _w(rel, text)
    return _ok("App.tsx: +FBoxMonitor route + sidebar + render", dry)


# ═══════════════════════════════════════════════════════════════════════
# 12. Versions + SW
# ═══════════════════════════════════════════════════════════════════════
def patch_versions(dry):
    applied = 0
    # version.ts
    rel = "src/version.ts"
    if (ROOT / rel).is_file():
        t = _r(rel)
        if 'APP_VERSION = "5.5.0"' not in t:
            for old in ["5.4.3","5.4.2","5.4.1","5.4.0","5.3.2","5.3.1","5.3.0","5.2.0"]:
                if f'APP_VERSION = "{old}"' in t:
                    t = t.replace(f'APP_VERSION = "{old}"', 'APP_VERSION = "5.5.0"', 1)
                    if not dry: _backup(rel); _w(rel, t)
                    print(f"  {'~' if dry else 'v'} version.ts: {old} → 5.5.0")
                    applied += 1
                    break
    # SERVER_VERSION
    rel2 = "server/api/fastapi_app.py"
    if (ROOT / rel2).is_file():
        t2 = _r(rel2)
        if 'SERVER_VERSION = "5.5.0"' not in t2:
            m = re.search(r'SERVER_VERSION\s*=\s*"([^"]+)"', t2)
            if m:
                t2 = t2.replace(m.group(0), 'SERVER_VERSION = "5.5.0"', 1)
                if not dry: _backup(rel2); _w(rel2, t2)
                print(f"  {'~' if dry else 'v'} SERVER_VERSION: {m.group(1)} → 5.5.0")
                applied += 1
    # SW
    rel3 = "public/sw.js"
    if (ROOT / rel3).is_file():
        t3 = _r(rel3)
        if 'bowsys-v5.5.0' not in t3:
            new3 = re.sub(r'bowsys-v[0-9.]+', 'bowsys-v5.5.0', t3, count=1)
            if new3 != t3:
                if not dry: _backup(rel3); _w(rel3, new3)
                print(f"  {'~' if dry else 'v'} sw.js → bowsys-v5.5.0")
                applied += 1
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════════
PATCHES = [
    ("config.h: FW 6.4.0 + polarity",      patch_config_h),
    ("Fbox7.ino: FALLING + active LOW",    patch_fbox_ino),
    ("fbox_ws_client.py (new)",             create_fbox_ws_client),
    ("main.py: FBoxWSManager",              patch_main_py),
    ("udp_listener.py: broadcast HB",       patch_udp_listener),
    ("ws_api.py: role",                     patch_ws_api),
    ("shot_controller.py: dry_run + sim",   patch_shot_controller),
    ("fastapi_app.py: debug endpoints",     patch_fastapi_app),
    ("types.ts: FBox types",                patch_types),
    ("FBoxMonitor.tsx (new)",               create_fbox_monitor_tsx),
    ("App.tsx: route + sidebar",            patch_app_tsx),
    ("versions + SW → 5.5.0",               patch_versions),
]


def cmd_apply(dry):
    print("BoWSys v5.5.0 + FW 6.4.0 — FBox Monitor + fix 2ND polarity")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)

    # Проверка websockets
    try:
        import websockets  # noqa
        print("  v python 'websockets' installed")
    except ImportError:
        print("  ! python 'websockets' NOT installed — выполни: pip install websockets")

    ta = ts = te = 0
    for title, fn in PATCHES:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        import subprocess
        for f in ["server/api/fastapi_app.py", "server/modules/shot_controller.py",
                  "server/modules/udp_listener.py", "server/modules/fbox_ws_client.py",
                  "server/main.py"]:
            if (ROOT / f).is_file():
                r = subprocess.run([sys.executable, "-c", f"import ast; ast.parse(open('{f}').read())"],
                                  cwd=str(ROOT), capture_output=True, text=True)
                print(f"  {'v' if r.returncode == 0 else 'x'} {f}: syntax")
                if r.returncode != 0: print(f"    {r.stderr[:200]}")
        print(f"\nBackup: {BACKUP_DIR}")
        print(f"Otkat:  python3 {Path(__file__).name} --revert")
        print("\n" + "!" * 72)
        print("ВАЖНО:")
        print("!" * 72)
        print("  1. pip install websockets   (если не установлено)")
        print("  2. npx vite build")
        print("  3. arduino-cli compile --fqbn esp32:esp32:esp32 fbox32/Fbox7")
        print("  4. Залить fbox7-v6.4.0.bin на FBox (OTA)")
        print("  5. systemctl restart bowsys")
        print("  6. Сбросить SW в браузере (DevTools → Application → Unregister + Clear)")
        print("\nПосле прошивки проверить:")
        print("  /admin → FBox Debug")
        print("  → входы 2ND/FOL должны показывать ACTIVE при + сигнале")
        print("  → HB 2nd= должен быть 0 в idle, 1 при + сигнале")
    return 1 if te else 0


def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov"); return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands: print("x Net bekapov"); return 1
    latest = cands[-1]
    for fp in latest.rglob("*"):
        if not fp.is_file(): continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  <- {rel}")
    print("\nНовые файлы НЕ удалены: rm -f server/modules/fbox_ws_client.py src/modules/Debug/FBoxMonitor.tsx")
    return 0


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
