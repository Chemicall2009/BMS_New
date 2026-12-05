"""BoWSys Central Server Entry Point.
Unified single-process backend running FastAPI (REST + WebSocket on port 8000)
and asyncio UDP listener (:8888) and command sender (:8890).
"""
import asyncio
import logging
import os
import sys
import json
import uvicorn
from pathlib import Path

from .modules.registry_manager import RegistryManager
from .modules.state_manager import StateManager
from .modules.udp_sender import UDPSender
from .modules.camera_client import CameraClient
from .modules.shot_controller import ShotController
from .modules.udp_listener import start_udp_listener
from .api.ws_api import WebSocketHub
from .api.fastapi_app import create_app
from .modules.log_handler import ring_buffer_handler
from .modules.backup_manager import BackupManager
from .modules.lane_utils import lane_to_camel, compute_tv_mode

# Setup unified logging to console and file
log_dir = Path("runtime/logs")
log_dir.mkdir(parents=True, exist_ok=True)
log_file = log_dir / "server.log"

formatter = logging.Formatter("%(asctime)s [%(levelname)s] [%(name)s] %(message)s")

stream_handler = logging.StreamHandler(sys.stdout)
stream_handler.setFormatter(formatter)

file_handler = logging.FileHandler(log_file, encoding="utf-8")
file_handler.setFormatter(formatter)

root_logger = logging.getLogger()
root_logger.setLevel(logging.INFO)
root_logger.handlers = [stream_handler, file_handler, ring_buffer_handler]

logger = logging.getLogger("BoWSys.Main")

import yaml
from datetime import datetime

def load_config(config_path: str = "server/config.yaml") -> dict:
    if os.path.exists(config_path):
        try:
            with open(config_path, "r", encoding="utf-8") as f:
                return yaml.safe_load(f) or {}
        except Exception as e:
            logger.warning("Could not read %s, using defaults: %s", config_path, e)
    return {}

from .modules.tariff_engine import TariffEngine
from .modules.session_manager import SessionManager
from .modules.settings_manager import SettingsManager

async def periodic_maintenance(registry_mgr: RegistryManager, state_mgr: StateManager, 
                               ws_hub: WebSocketHub, tariff_engine: TariffEngine, 
                               hb_timeout: int = 90):
    """Periodically checks device timeouts and updates game remaining duration."""
    minute_counter = 0
    _tv_modes = {}
    while True:
        try:
            await asyncio.sleep(10)
            # 1. Check registry heartbeat timeouts
            registry_mgr.check_timeouts(timeout_sec=hb_timeout)
            await ws_hub.broadcast("REGISTRY_UPDATE", {"devices": registry_mgr.devices})

            # v13: expire old event banners (10s) — TV не должен «реанимировать» их
            _now_ts = asyncio.get_event_loop().time()
            import time as _time_mod
            _wall = _time_mod.time()
            for _lid, _lane in list(state_mgr.lanes.items()):
                _eb = _lane.get("event_banner")
                if isinstance(_eb, dict):
                    _ts = float(_eb.get("triggered_at") or 0)
                    if _ts and _wall - _ts > 10:
                        _lane["event_banner"] = None

            # визуальные переходы ТВ (warning/expired/sleep/wake)
            for _lid, _lane in list(state_mgr.lanes.items()):
                _mode = compute_tv_mode(_lane)
                _prev = _tv_modes.get(_lid)
                if _mode != _prev:
                    _tv_modes[_lid] = _mode
                    _evt = {"warning": "TIMER_WARNING", "expired": "TIMER_EXPIRED",
                            "sleep": "LANE_SLEEP", "idle": "LANE_WAKE", "play": "LANE_WAKE"}.get(_mode)
                    if _evt and _prev is not None:
                        try:
                            await ws_hub.broadcast(_evt, {"lane_id": _lid, "tv_mode": _mode,
                                                          "lane": lane_to_camel(_lane)})
                        except Exception:
                            pass

            # 2. Каждые 10с проверяем time_expired/finished, каждые 60с списываем минуту
            minute_counter += 10
            tick_minute = (minute_counter >= 60)
            if tick_minute:
                minute_counter = 0

            any_changed = False
            for lane_id in list(state_mgr.lanes.keys()):
                lane = state_mgr.lanes[lane_id]
                st = lane.get("status")
                if st == "busy":
                    if tick_minute:
                        if lane.get("mode") == "time" and lane.get("time_left_min", 0) > 0:
                            lane["time_left_min"] -= 1
                        await tariff_engine.check_lane_limits(lane_id)
                        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane_to_camel(lane)})
                        any_changed = True
                elif st in ("time_expired", "finished"):
                    prev_st = st
                    await tariff_engine.check_lane_limits(lane_id)
                    if lane.get("status") != prev_st or tick_minute:
                        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane_to_camel(lane)})
                        any_changed = True
            if tick_minute or any_changed:
                state_mgr.save_snapshot()
        except asyncio.CancelledError:
            break
        except Exception as e:
            logger.error("Error in periodic maintenance: %s", e)

async def backup_loop(backup_mgr: BackupManager, interval: int = 1800):
    """Periodic snapshot of revenue/settings/state (every 30 min)."""
    while True:
        try:
            await asyncio.sleep(interval)
            backup_mgr.create("periodic")
        except asyncio.CancelledError:
            break
        except Exception as e:
            logger.warning("Backup loop error: %s", e)


async def run_server():
    settings_mgr = SettingsManager("data/settings.json")
    logger.info("=== Starting BoWSys Unified Server v5.33.0 ===")
    config = load_config()

    # v14: восстановление повреждённых/пропавших файлов из бэкапа ДО загрузки менеджеров
    backup_mgr = BackupManager()
    try:
        _restored_files = backup_mgr.ensure_critical_files()
        if _restored_files:
            logger.warning("Recovered from backups: %s", ", ".join(_restored_files))
    except Exception as e:
        logger.warning("Backup recovery check failed: %s", e)

    # v14: адрес сервера для SET_SERVER берём из настроек сети (а не только из config.yaml)
    try:
        import json as _json
        with open("data/settings.json", "r", encoding="utf-8") as _f:
            _settings = _json.load(_f)
        _ip = (_settings.get("networkSettings") or {}).get("canonicalIp")
        if _ip:
            config.setdefault("discovery", {})["server_ip"] = _ip
            logger.info("Discovery SERVER_IP from settings: %s", _ip)
    except Exception as _e:
        logger.warning("Could not read networkSettings for SERVER_IP: %s", _e)

    try:
        backup_mgr.create("boot")
    except Exception as e:
        logger.warning("Boot backup failed: %s", e)

    server_cfg = config.get("server", {})
    udp_cfg = config.get("udp", {})
    reg_cfg = config.get("registry", {})
    game_cfg = config.get("game", {})

    host = server_cfg.get("host", "0.0.0.0")
    logger.info("Host used: %s", host)
    port = int(os.environ.get("PYTHON_PORT", server_cfg.get("port", 8000)))
    events_port = int(udp_cfg.get("events_port", 8888))
    commands_port = int(udp_cfg.get("commands_port", 8890))
    lanes_path = reg_cfg.get("lanes_path", "registry/lanes.json")
    registry_path = reg_cfg.get("registry_path", "registry/registry.json")
    hb_timeout = int(reg_cfg.get("heartbeat_timeout_s", 90))
    lane_ids = game_cfg.get("lanes", [1, 2, 3, 4])

    logger.info("Configuration: HTTP/WS :%d, UDP Events :%d, UDP Commands :%d", port, events_port, commands_port)

    # Initialize subsystems
    registry_mgr = RegistryManager(lanes_path=lanes_path, registry_path=registry_path)
    state_mgr = StateManager(lane_count=len(lane_ids))
    _restored = state_mgr.load_snapshot()
    if _restored:
        logger.info("Restored %d active game(s) from snapshot after restart", _restored)
    udp_sender = UDPSender(port=commands_port)
    camera_cfg = config.get("camera", {})
    camera_client = CameraClient(config=camera_cfg)
    ws_hub = WebSocketHub()
    # BoWSys 5.5.0: wire WS broadcast to registry (INPUT_STATE_CHANGED from HB)
    try:
        if hasattr(registry_mgr, 'set_ws_broadcast'):
            registry_mgr.set_ws_broadcast(ws_hub.broadcast)
            logger.info('[BOOT] registry_mgr wired to ws_hub.broadcast')
    except Exception as _e:
        logger.warning('[BOOT] registry WS wire failed: %s', _e)

    # TV bus → WS broadcast (order_rating, emoji, stickers)
    # TV_BUS_WS_WIRED_V1
    try:
        from server.modules.tv_message_bus import set_ws_broadcast as _set_tvb_ws
        _set_tvb_ws(ws_hub.broadcast)
        logger.info('[BOOT] tv_bus wired to ws_hub.broadcast')
    except Exception as _e:
        logger.warning('[BOOT] tv_bus WS wire failed: %s', _e)

    # New Engines
    tariff_engine = TariffEngine(state_mgr, udp_sender, registry_mgr, broadcast_callback=ws_hub.broadcast)
    session_mgr = SessionManager(state_mgr, udp_sender, registry_mgr, broadcast_callback=ws_hub.broadcast)

    shot_controller = ShotController(
        state_mgr=state_mgr,
        udp_sender=udp_sender,
        registry_mgr=registry_mgr,
        camera_client=camera_client,
        broadcast_callback=ws_hub.broadcast,
        config=config
    )
    # BoWSys 5.5.0: FBox WebSocket manager (live telemetry)
    try:
        from .modules.fbox_ws_client import set_manager as _fbox_set_mgr, FBoxWSManager as _FBoxWSManager
        _fbox_ws_mgr = _FBoxWSManager(on_event=None)
        _fbox_set_mgr(_fbox_ws_mgr)
        logger.info('[BOOT] FBoxWSManager initialized')
    except Exception as _e:
        logger.warning('[BOOT] FBoxWSManager init failed: %s', _e)


    # 1. Start UDP Listener
    udp_transport, _ = await start_udp_listener(
        registry_mgr=registry_mgr,
        shot_controller=shot_controller,
        host=host,
        port=events_port
    )
    logger.info("UDP Listener bound to %s:%d", host, events_port)
    
    # Unify transport for sending (so PONG comes back to this listener)
    udp_sender.set_transport(udp_transport)

    # v5.6.0: применить полярность датчиков на всех FBox при старте
    try:
        _pol_n = registry_mgr.apply_sensor_polarity(udp_sender, settings_mgr)
        if _pol_n:
            logger.info("[BOOT] Sensor polarity applied to %d FBox device(s)", _pol_n)
    except Exception as _e:
        logger.warning("[BOOT] apply_sensor_polarity failed: %s", _e)

    # 2. Start Background Maintenance Task
    maintenance_task = asyncio.create_task(
        periodic_maintenance(registry_mgr, state_mgr, ws_hub, tariff_engine, hb_timeout=hb_timeout)
    )
    backup_task = asyncio.create_task(backup_loop(backup_mgr))

    # 3. Create FastAPI app
    # v5.9.2: синхронизация таймеров с FBox при старте сервера
    async def sync_config_on_boot():
        """v5.9.4: ждёт первый HB от FBox (до 60 сек), потом синкает."""
        _synced_ips = set()
        _max_wait = 60  # секунд
        _start = asyncio.get_event_loop().time()

        def _should_stop():
            return (asyncio.get_event_loop().time() - _start) > _max_wait

        while not _should_stop():
            try:
                _gs = settings_mgr.get().get("gameSettings", {}) or {}
                _timers = "SET_TIMERS:bd2=%d:safety=%d:post=%d:foul=%d:guard=%d" % (
                    int(_gs.get("sensorFaultWaitMs", 4600)),
                    int(_gs.get("safetyToPinsMs", 3500)),
                    int(_gs.get("postImpactMs", 2600)),
                    int(_gs.get("foulLockMs", 800)),
                    int(_gs.get("safeGuardMs", 2500)),
                )
                _idle = int(_gs.get("pwrIdleTimeoutSec", 70))
                _pol = _gs.get("sensorPolarity") or {}

                for _key, _dev in list(registry_mgr.devices.items()):
                    _ip = _dev.get("ip")
                    _status = _dev.get("status")
                    _last_seen = float(_dev.get("last_seen") or 0)
                    _age = (datetime.now().timestamp() - _last_seen) if _last_seen else 999

                    # Синкаем если: ok status + HB свежий (<60s) + ещё не синкали
                    if not _ip or _status != "ok" or _age > 60:
                        continue
                    if _ip in _synced_ips:
                        continue
                    try:
                        udp_sender.set_idle_timeout(_ip, _idle)
                        udp_sender.send_command(_ip, _timers)
                        if _pol:
                            udp_sender.set_polarity(_ip,
                                bd1=_pol.get("bd1"), bd2=_pol.get("bd2"),
                                fol=_pol.get("fol"), nd2=_pol.get("2nd"))
                        _synced_ips.add(_ip)
                        logger.info("[BOOT] synced config → %s (idle=%ds, age=%.0fs)", _ip, _idle, _age)
                    except Exception as _e:
                        logger.warning("[BOOT] sync %s failed: %s", _ip, _e)

                # Если хоть один синк прошёл или все ip уже синкнуты — выходим
                if _synced_ips:
                    logger.info("[BOOT] sync complete: %d device(s)", len(_synced_ips))
                    return

                await asyncio.sleep(2)
            except Exception as e:
                logger.warning("[BOOT] sync loop error: %s", e)
                await asyncio.sleep(2)

        if not _synced_ips:
            logger.warning("[BOOT] sync timeout: no FBox HB within %ds", _max_wait)

    asyncio.create_task(sync_config_on_boot())

    app = create_app(
        state_mgr=state_mgr,
        registry_mgr=registry_mgr,
        udp_sender=udp_sender,
        ws_hub=ws_hub,
        tariff_engine=tariff_engine,
        session_mgr=session_mgr,
        shot_controller=shot_controller,
        config=config,
        camera_client=camera_client
    )



    # 4. Start Uvicorn Server in current asyncio loop
    uvicorn_config = uvicorn.Config(
        app=app,
        host=host,
        port=port,
        log_level="warning",
        log_config=None,   # v5.9.3: не переопределять root handlers (убирает двойные логи)
        access_log=False,
        # не зависать при остановке из-за открытых WS-подключений (ТВ/админка)
        timeout_graceful_shutdown=5
    )
    server = uvicorn.Server(uvicorn_config)

    logger.info("FastAPI Unified Server running on http://%s:%d (REST /api/* & WS /ws)", host, port)

    try:
        await server.serve()
    except (asyncio.CancelledError, KeyboardInterrupt):
        logger.info("Shutdown requested...")
    finally:
        try:
            state_mgr.save_snapshot()
        except Exception:
            pass
        maintenance_task.cancel()
        backup_task.cancel()
        try:
            backup_mgr.create("shutdown")
        except Exception as e:
            logger.warning("Shutdown backup failed: %s", e)
        udp_transport.close()
        udp_sender.close()
        logger.info("BoWSys Server stopped cleanly.")

def main():
    asyncio.run(run_server())

if __name__ == "__main__":
    main()
