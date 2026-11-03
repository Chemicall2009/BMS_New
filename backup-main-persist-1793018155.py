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
from .modules.lane_utils import lane_to_camel
from .modules.settings_manager import SettingsManager
from .modules.tariffs_manager import TariffsManager
from .modules.stats_manager import StatsManager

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

async def periodic_maintenance(registry_mgr: RegistryManager, state_mgr: StateManager, 
                               ws_hub: WebSocketHub, tariff_engine: TariffEngine, 
                               hb_timeout: int = 90):
    """Periodically checks device timeouts and updates game remaining duration."""
    minute_counter = 0
    while True:
        try:
            await asyncio.sleep(10)
            # 1. Check registry heartbeat timeouts
            registry_mgr.check_timeouts(timeout_sec=hb_timeout)
            await ws_hub.broadcast("REGISTRY_UPDATE", {"devices": registry_mgr.devices})

            # v6.0.8: per-lane wall clock (fixes global counter drift)
            import time as _t
            now = _t.time()
            for lane_id in list(state_mgr.lanes.keys()):
                lane = state_mgr.lanes[lane_id]
                if lane["status"] not in ("busy", "time_expired"):
                    continue
                # Decrement time_left_min based on WALL CLOCK, not server-global counter.
                # Only when status=busy (paused lanes freeze the timer).
                if (lane["status"] == "busy"
                        and lane.get("mode") == "time"
                        and int(lane.get("time_left_min", 0)) > 0):
                    last = float(lane.get("_last_time_tick", 0) or 0)
                    if last == 0:
                        # First tick after game start: initialize
                        lane["_last_time_tick"] = now
                    else:
                        elapsed = now - last
                        if elapsed >= 60:
                            intervals = int(elapsed // 60)
                            lane["time_left_min"] = max(0, int(lane["time_left_min"]) - intervals)
                            lane["_last_time_tick"] = last + intervals * 60
                            logger.info(
                                "Lane %d: time_left_min → %d (elapsed %.0fs, %d intervals)",
                                lane_id, lane["time_left_min"], elapsed, intervals
                            )
                await tariff_engine.check_lane_limits(lane_id)
                await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane_to_camel(lane)})
        except asyncio.CancelledError:
            break
        except Exception as e:
            logger.error("Error in periodic maintenance: %s", e)

async def run_server():
    logger.info("=== Starting BoWSys Unified Server v5.1 ===")
    config = load_config()

    server_cfg = config.get("server", {})
    udp_cfg = config.get("udp", {})
    reg_cfg = config.get("registry", {})
    game_cfg = config.get("game", {})

    host = server_cfg.get("host", "0.0.0.0")
    logger.info("Host used: %s", host)
    port = int(os.environ.get("PYTHON_PORT", server_cfg.get("port", 3000)))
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
    udp_sender = UDPSender(port=commands_port)

    # v6.0.12: push saved idle timeout to all known FBoxes
    try:
        _idle_s = int((config.get("gameSettings") or {}).get("pwrIdleTimeoutSec", 30))
    except Exception:
        _idle_s = 30
    camera_cfg = config.get("camera", {})
    camera_client = CameraClient(config=camera_cfg)
    ws_hub = WebSocketHub()

    # Managers (must be created BEFORE engines/controllers that use them)
    settings_mgr = SettingsManager(path="data/settings.json")
    tariffs_mgr = TariffsManager(path="data/tariffs.json")
    stats_mgr = StatsManager(path="data/stats.json")

    # v6.0.12: push idle_timeout to all registered FBoxes on boot
    try:
        _idle_s = int((settings_mgr.get().get("gameSettings") or {}).get("pwrIdleTimeoutSec", 30))
        for _dev in (registry_mgr.devices or {}).values():
            _ip = _dev.get("ip") or _dev.get("ip_address")
            if _ip:
                udp_sender.set_idle_timeout(_ip, _idle_s)
        logger.info("Pushed SET_IDLE_TIMEOUT:%ds to registered FBoxes", _idle_s)
    except Exception as _e:
        logger.warning("initial idle_timeout push failed: %s", _e)

    # New Engines
    tariff_engine = TariffEngine(state_mgr, udp_sender, registry_mgr,
                                 broadcast_callback=ws_hub.broadcast,
                                 settings_mgr=settings_mgr)
    session_mgr = SessionManager(state_mgr, udp_sender, registry_mgr, broadcast_callback=ws_hub.broadcast)

    shot_controller = ShotController(
        state_mgr=state_mgr,
        udp_sender=udp_sender,
        registry_mgr=registry_mgr,
        camera_client=camera_client,
        broadcast_callback=ws_hub.broadcast,
        config=config,
        settings_mgr=settings_mgr,
    )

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

    # 2. Start Background Maintenance Task
    maintenance_task = asyncio.create_task(
        periodic_maintenance(registry_mgr, state_mgr, ws_hub, tariff_engine, hb_timeout=hb_timeout)
    )

    # Managers created above

    # 4. Create FastAPI app
    app = create_app(
        state_mgr=state_mgr,
        registry_mgr=registry_mgr,
        udp_sender=udp_sender,
        ws_hub=ws_hub,
        tariff_engine=tariff_engine,
        session_mgr=session_mgr,
        config=config,
        camera_client=camera_client,
        settings_mgr=settings_mgr,
        tariffs_mgr=tariffs_mgr,
        stats_mgr=stats_mgr,
    )

    # 4. Start Uvicorn Server in current asyncio loop
    uvicorn_config = uvicorn.Config(
        app=app,
        host=host,
        port=port,
        log_level="warning",
        access_log=False
    )
    server = uvicorn.Server(uvicorn_config)

    logger.info("FastAPI Unified Server running on http://%s:%d (REST /api/* & WS /ws)", host, port)

    try:
        await server.serve()
    except (asyncio.CancelledError, KeyboardInterrupt):
        logger.info("Shutdown requested...")
    finally:
        maintenance_task.cancel()
        udp_transport.close()
        udp_sender.close()
        logger.info("BoWSys Server stopped cleanly.")

def main():
    asyncio.run(run_server())

if __name__ == "__main__":
    main()
