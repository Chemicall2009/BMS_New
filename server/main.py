"""BoWSys Central Server Entry Point (v5.5).
Unified single-process backend running FastAPI (REST + WebSocket)
and asyncio UDP listener (:8888) and command sender (:8890).
"""
import asyncio
import logging
import os
import sys
import time
from logging.handlers import RotatingFileHandler
from pathlib import Path
from typing import Any, Dict, List, Optional

import uvicorn
import yaml

from .api.fastapi_app import create_app
from .api.ws_api import WebSocketHub
from .modules.backup_manager import BackupManager
from .modules.camera_client import CameraClient
from .modules.lane_utils import compute_tv_mode, lane_to_camel
from .modules.log_handler import ring_buffer_handler
from .modules.registry_manager import RegistryManager
from .modules.session_manager import SessionManager
from .modules.settings_manager import SettingsManager
from .modules.shot_controller import ShotController
from .modules.state_manager import StateManager
from .modules.tariff_engine import TariffEngine
from .modules.udp_listener import start_udp_listener
from .modules.udp_sender import UDPSender

BASE_DIR = Path(__file__).resolve().parents[1]
SERVER_VERSION = "5.5.0"

logger = logging.getLogger("BoWSys.Main")


def setup_logging() -> None:
    """Configure console, rotating file (20 MB x 5) and in-memory ring buffer handlers."""
    log_dir = BASE_DIR / "runtime" / "logs"
    log_dir.mkdir(parents=True, exist_ok=True)
    log_file = log_dir / "server.log"

    formatter = logging.Formatter("%(asctime)s [%(levelname)s] [%(name)s] %(message)s")

    stream_handler = logging.StreamHandler(sys.stdout)
    stream_handler.setFormatter(formatter)

    file_handler = RotatingFileHandler(
        log_file, maxBytes=20 * 1024 * 1024, backupCount=5, encoding="utf-8"
    )
    file_handler.setFormatter(formatter)

    root_logger = logging.getLogger()
    root_logger.setLevel(logging.INFO)
    root_logger.handlers = [stream_handler, file_handler, ring_buffer_handler]


def load_config(config_path: Optional[Path] = None) -> Dict[str, Any]:
    """Load YAML configuration with fail-fast validation on syntax errors."""
    path = config_path or Path(os.environ.get("BOWSYS_CONFIG", BASE_DIR / "server" / "config.yaml"))
    if not path.exists():
        ex = path.with_name("config.example.yaml")
        if ex.exists():
            path.write_text(ex.read_text(encoding="utf-8"), encoding="utf-8")
            logger.info("Initialized %s from %s", path, ex)
        else:
            logger.warning("Config %s missing — starting with built-in defaults", path)
            return {}
    try:
        raw = yaml.safe_load(path.read_text(encoding="utf-8"))
    except yaml.YAMLError as e:
        raise RuntimeError(f"Malformed YAML in {path}: {e}") from e
    if raw is None:
        return {}
    if not isinstance(raw, dict):
        raise RuntimeError(f"Invalid config root type in {path}: expected mapping, got {type(raw).__name__}")
    return raw


class RealtimeTicker:
    """Drift-free scheduler with wall-clock minute accounting and carry remainder."""

    def __init__(self, interval_sec: float = 10.0) -> None:
        self.interval_sec = interval_sec
        self._deadline = asyncio.get_running_loop().time() + interval_sec
        self._last_wall = time.time()
        self._carry_sec = 0.0

    async def wait_next(self) -> int:
        loop = asyncio.get_running_loop()
        sleep_for = max(0.0, self._deadline - loop.time())
        await asyncio.sleep(sleep_for)
        self._deadline += self.interval_sec
        # Если система заснула и отстала больше чем на 2 интервала — выравниваем дедлайн
        now_mono = loop.time()
        if self._deadline < now_mono:
            self._deadline = now_mono + self.interval_sec

        now_wall = time.time()
        elapsed = max(0.0, now_wall - self._last_wall)
        self._last_wall = now_wall
        acc = elapsed + self._carry_sec
        whole_minutes = int(acc // 60)
        self._carry_sec = acc % 60
        return whole_minutes


async def periodic_maintenance(
    registry_mgr: RegistryManager,
    state_mgr: StateManager,
    ws_hub: WebSocketHub,
    tariff_engine: TariffEngine,
    hb_timeout: int = 90,
) -> None:
    """Periodically checks device timeouts, banner TTLs, TV mode transitions and accurate billing."""
    ticker = RealtimeTicker(interval_sec=10.0)
    # Инициализируем текущие режимы ТВ из восстановленного снапшота
    tv_modes: Dict[int, str] = {
        lid: compute_tv_mode(lane) for lid, lane in list(state_mgr.lanes.items())
    }
    consecutive_errors = 0

    while True:
        try:
            elapsed_minutes = await ticker.wait_next()
            wall_now = time.time()

            # 1. Проверка таймаутов heartbeat FBox
            registry_mgr.check_timeouts(timeout_sec=hb_timeout)
            await ws_hub.broadcast("REGISTRY_UPDATE", {"devices": registry_mgr.devices})

            any_changed = False

            # 2. Сброс протухших event_banner (>10s) с уведомлением ТВ
            for lid, lane in list(state_mgr.lanes.items()):
                eb = lane.get("event_banner")
                if isinstance(eb, dict):
                    ts = float(eb.get("triggered_at") or 0)
                    if ts and (wall_now - ts) > 10.0:
                        lane["event_banner"] = None
                        any_changed = True
                        try:
                            await ws_hub.broadcast("STATUS", {"lane_id": lid, "lane": lane_to_camel(lane)})
                        except Exception:
                            logger.exception("Failed to broadcast banner clear for lane %s", lid)

            # 3. Визуальные переходы ТВ (warning / expired / sleep / wake)
            for lid, lane in list(state_mgr.lanes.items()):
                mode = compute_tv_mode(lane)
                prev = tv_modes.get(lid)
                if mode != prev:
                    tv_modes[lid] = mode
                    evt = {
                        "warning": "TIMER_WARNING",
                        "expired": "TIMER_EXPIRED",
                        "sleep": "LANE_SLEEP",
                        "idle": "LANE_WAKE",
                        "play": "LANE_WAKE",
                    }.get(mode)
                    if evt and prev is not None:
                        try:
                            await ws_hub.broadcast(
                                evt,
                                {"lane_id": lid, "tv_mode": mode, "lane": lane_to_camel(lane)},
                            )
                        except Exception:
                            logger.exception("Failed to broadcast TV mode %s for lane %s", evt, lid)

            # 4. Точный биллинг по реальному времени (wall-clock) и проверка лимитов
            for lane_id in list(state_mgr.lanes.keys()):
                lane = state_mgr.lanes[lane_id]
                st = lane.get("status")
                if st == "busy":
                    if elapsed_minutes > 0:
                        if lane.get("mode") == "time" and lane.get("time_left_min", 0) > 0:
                            lane["time_left_min"] = max(0, int(lane["time_left_min"]) - elapsed_minutes)
                        await tariff_engine.check_lane_limits(lane_id)
                        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane_to_camel(lane)})
                        any_changed = True
                elif st in ("time_expired", "finished"):
                    prev_st = st
                    await tariff_engine.check_lane_limits(lane_id)
                    if lane.get("status") != prev_st or elapsed_minutes > 0:
                        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane_to_camel(lane)})
                        any_changed = True

            if elapsed_minutes > 0 or any_changed:
                await asyncio.to_thread(state_mgr.save_snapshot)

            consecutive_errors = 0
        except asyncio.CancelledError:
            break
        except Exception:
            consecutive_errors += 1
            logger.exception("Error in periodic maintenance (consecutive=%d)", consecutive_errors)
            await asyncio.sleep(min(30.0, float(consecutive_errors)))


async def backup_loop(backup_mgr: BackupManager, interval: int = 1800) -> None:
    """Periodic snapshot of revenue/settings/state (every 30 min)."""
    while True:
        try:
            await asyncio.sleep(interval)
            await asyncio.to_thread(backup_mgr.create, "periodic")
        except asyncio.CancelledError:
            break
        except Exception:
            logger.exception("Backup loop error")


async def fbox_reconcile_loop(
    registry_mgr: RegistryManager,
    settings_mgr: SettingsManager,
    udp_sender: UDPSender,
    interval_sec: float = 15.0,
) -> None:
    """Continuous reconcile loop: syncs SET_TIMERS, idle timeout and polarity whenever an FBox comes online or reboots."""
    synced_fingerprints: Dict[str, str] = {}

    while True:
        try:
            gs = (settings_mgr.get() or {}).get("gameSettings", {}) or {}
            timers_cmd = "SET_TIMERS:bd2=%d:safety=%d:post=%d:foul=%d:guard=%d" % (
                int(gs.get("sensorFaultWaitMs", 4600)),
                int(gs.get("safetyToPinsMs", 3500)),
                int(gs.get("postImpactMs", 2600)),
                int(gs.get("foulLockMs", 800)),
                int(gs.get("safeGuardMs", 2500)),
            )
            idle_sec = int(gs.get("pwrIdleTimeoutSec", 70))
            pol = gs.get("sensorPolarity") or {}
            cfg_sig = f"{timers_cmd}|{idle_sec}|{pol}"
            now_wall = time.time()

            for key, dev in list(registry_mgr.devices.items()):
                ip = dev.get("ip")
                status = dev.get("status")
                last_seen = float(dev.get("last_seen") or 0)
                age = (now_wall - last_seen) if last_seen else 999.0

                if not ip or status != "ok" or age > 60.0:
                    synced_fingerprints.pop(key, None)
                    continue

                uptime = int(dev.get("uptime_s") or dev.get("uptimeSec") or dev.get("up") or 0)
                prev_fp = synced_fingerprints.get(key)

                # Если устройство новое, изменилась конфигурация или FBox перезагрузился (uptime < 45s после предыдущего синка)
                need_sync = (prev_fp != f"{ip}|{cfg_sig}") or (uptime < 45 and prev_fp is not None and not prev_fp.endswith("|boot"))
                if not need_sync:
                    continue

                try:
                    udp_sender.set_idle_timeout(ip, idle_sec)
                    udp_sender.send_command(ip, timers_cmd)
                    if pol and hasattr(udp_sender, "set_polarity"):
                        udp_sender.set_polarity(
                            ip,
                            bd1=pol.get("bd1"),
                            bd2=pol.get("bd2"),
                            fol=pol.get("fol"),
                            nd2=pol.get("2nd"),
                        )
                    suffix = "|boot" if uptime < 45 else ""
                    synced_fingerprints[key] = f"{ip}|{cfg_sig}{suffix}"
                    logger.info("[SYNC] Reconciled config → %s (%s, idle=%ds)", key, ip, idle_sec)
                except Exception:
                    logger.exception("[SYNC] Failed to sync FBox %s (%s)", key, ip)

            await asyncio.sleep(interval_sec)
        except asyncio.CancelledError:
            break
        except Exception:
            logger.exception("[SYNC] Reconcile loop error")
            await asyncio.sleep(interval_sec)


async def run_server() -> None:
    setup_logging()
    logger.info("=== Starting BoWSys Unified Server v%s (BASE_DIR=%s) ===", SERVER_VERSION, BASE_DIR)

    # 1. Сначала восстановление повреждённых файлов из бэкапа, затем загрузка менеджеров
    backup_mgr = BackupManager()
    try:
        restored_files = backup_mgr.ensure_critical_files()
        if restored_files:
            logger.warning("Recovered from backups: %s", ", ".join(restored_files))
    except Exception:
        logger.exception("Backup recovery check failed")

    settings_mgr = SettingsManager(str(BASE_DIR / "data" / "settings.json"))
    config = load_config()

    # Единый источник правды для SERVER_IP — SettingsManager
    canonical_ip = ((settings_mgr.get() or {}).get("networkSettings") or {}).get("canonicalIp")
    if canonical_ip:
        config.setdefault("discovery", {})["server_ip"] = canonical_ip
        logger.info("Discovery SERVER_IP from settings: %s", canonical_ip)

    try:
        backup_mgr.create("boot")
    except Exception:
        logger.exception("Boot backup failed")

    server_cfg = config.get("server", {})
    udp_cfg = config.get("udp", {})
    reg_cfg = config.get("registry", {})
    game_cfg = config.get("game", {})

    host = server_cfg.get("host", "0.0.0.0")
    port = int(os.environ.get("PYTHON_PORT", server_cfg.get("port", 3000)))
    events_port = int(udp_cfg.get("events_port", 8888))
    commands_port = int(udp_cfg.get("commands_port", 8890))
    lanes_path = str(BASE_DIR / reg_cfg.get("lanes_path", "registry/lanes.json"))
    registry_path = str(BASE_DIR / reg_cfg.get("registry_path", "registry/registry.json"))
    hb_timeout = int(reg_cfg.get("heartbeat_timeout_s", 90))
    lane_ids = game_cfg.get("lanes", [1, 2, 3, 4])

    logger.info("Configuration: HTTP/WS %s:%d, UDP Events :%d, UDP Commands :%d", host, port, events_port, commands_port)

    # 2. Инициализация подсистем
    registry_mgr = RegistryManager(lanes_path=lanes_path, registry_path=registry_path)
    state_mgr = StateManager(lane_count=len(lane_ids))
    restored_games = state_mgr.load_snapshot()
    if restored_games:
        logger.info("Restored %d active game(s) from snapshot after restart", restored_games)

    udp_sender = UDPSender(port=commands_port)
    camera_cfg = config.get("camera", {})
    camera_client = CameraClient(config=camera_cfg)
    ws_hub = WebSocketHub()

    try:
        if hasattr(registry_mgr, "set_ws_broadcast"):
            registry_mgr.set_ws_broadcast(ws_hub.broadcast)
            logger.info("[BOOT] registry_mgr wired to ws_hub.broadcast")
    except Exception:
        logger.exception("[BOOT] registry WS wire failed")

    try:
        from server.modules.tv_message_bus import set_ws_broadcast as _set_tvb_ws
        _set_tvb_ws(ws_hub.broadcast)
        logger.info("[BOOT] tv_bus wired to ws_hub.broadcast")
    except Exception:
        logger.exception("[BOOT] tv_bus WS wire failed")

    tariff_engine = TariffEngine(state_mgr, udp_sender, registry_mgr, broadcast_callback=ws_hub.broadcast)
    session_mgr = SessionManager(state_mgr, udp_sender, registry_mgr, broadcast_callback=ws_hub.broadcast)
    shot_controller = ShotController(
        state_mgr=state_mgr,
        udp_sender=udp_sender,
        registry_mgr=registry_mgr,
        camera_client=camera_client,
        broadcast_callback=ws_hub.broadcast,
        config=config,
    )

    try:
        from .modules.fbox_ws_client import FBoxWSManager as _FBoxWSManager, set_manager as _fbox_set_mgr
        _fbox_ws_mgr = _FBoxWSManager(on_event=None)
        _fbox_set_mgr(_fbox_ws_mgr)
        logger.info("[BOOT] FBoxWSManager initialized")
    except Exception:
        logger.exception("[BOOT] FBoxWSManager init failed")

    udp_transport = None
    bg_tasks: List[asyncio.Task] = []

    try:
        # 3. Запуск UDP-слушателя и привязка единого транспорта отправки
        udp_transport, _ = await start_udp_listener(
            registry_mgr=registry_mgr,
            shot_controller=shot_controller,
            host=host,
            port=events_port,
        )
        logger.info("UDP Listener bound to %s:%d", host, events_port)
        udp_sender.set_transport(udp_transport)

        try:
            pol_n = registry_mgr.apply_sensor_polarity(udp_sender, settings_mgr)
            if pol_n:
                logger.info("[BOOT] Sensor polarity applied to %d FBox device(s)", pol_n)
        except Exception:
            logger.exception("[BOOT] apply_sensor_polarity failed")

        # 4. Запуск управляемых фоновых задач
        bg_tasks.append(
            asyncio.create_task(
                periodic_maintenance(registry_mgr, state_mgr, ws_hub, tariff_engine, hb_timeout=hb_timeout),
                name="periodic_maintenance",
            )
        )
        bg_tasks.append(
            asyncio.create_task(backup_loop(backup_mgr), name="backup_loop")
        )
        bg_tasks.append(
            asyncio.create_task(
                fbox_reconcile_loop(registry_mgr, settings_mgr, udp_sender),
                name="fbox_reconcile_loop",
            )
        )

        # 5. Создание FastAPI-приложения и запуск Uvicorn
        app = create_app(
            state_mgr=state_mgr,
            registry_mgr=registry_mgr,
            udp_sender=udp_sender,
            ws_hub=ws_hub,
            tariff_engine=tariff_engine,
            session_mgr=session_mgr,
            shot_controller=shot_controller,
            config=config,
            camera_client=camera_client,
        )

        uvicorn_config = uvicorn.Config(
            app=app,
            host=host,
            port=port,
            log_level="warning",
            log_config=None,
            access_log=False,
            timeout_graceful_shutdown=5,
        )
        server = uvicorn.Server(uvicorn_config)
        logger.info("FastAPI Unified Server running on http://%s:%d (REST /api/* & WS /ws)", host, port)
        await server.serve()

    except (asyncio.CancelledError, KeyboardInterrupt):
        logger.info("Shutdown requested...")
    finally:
        for task in bg_tasks:
            task.cancel()
        if bg_tasks:
            await asyncio.gather(*bg_tasks, return_exceptions=True)
        try:
            state_mgr.save_snapshot()
        except Exception:
            logger.exception("Failed to save final lane snapshot on shutdown")
        try:
            backup_mgr.create("shutdown")
        except Exception:
            logger.exception("Shutdown backup failed")
        if udp_transport is not None:
            try:
                udp_transport.close()
            except Exception:
                logger.exception("Failed to close UDP transport")
        try:
            udp_sender.close()
        except Exception:
            logger.exception("Failed to close UDP sender")
        logger.info("BoWSys Server stopped cleanly.")


def main() -> None:
    asyncio.run(run_server())


if __name__ == "__main__":
    main()
