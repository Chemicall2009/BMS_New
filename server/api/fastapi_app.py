from fastapi import File
"""BoWSys FastAPI Application.
Unifies REST API (/api/*) and WebSocket (/ws) under a single port and asyncio event loop.
"""
import asyncio
import logging
import json
import yaml
import time
import base64
import os
from pathlib import Path
from typing import Dict, Any, Optional, List
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Request, Body, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles

from ..modules.state_manager import StateManager
from ..modules.wifi_manager import wifi_mgr
from ..modules.ads_manager import ads_mgr
from ..modules.registry_manager import RegistryManager, _normalize_lane_id, _normalize_mac
from ..modules.udp_sender import UDPSender
from ..modules.camera_client import CameraClient
from ..modules.tariff_engine import TariffEngine
from ..modules.session_manager import SessionManager
from ..modules.game_rules import BowlingScorer, tournament_tracker
from .ws_api import WebSocketHub
from ..modules.settings_manager import SettingsManager, pulse_ms
from ..modules.tariffs_manager import TariffsManager
from ..modules.stats_manager import StatsManager
from ..modules.log_handler import ring_buffer_handler
from ..modules.lane_utils import lane_to_camel, lane_payload, compute_tv_mode
from ..modules.android_tv_manager import android_tv_mgr
from ..modules.auth_manager import auth_mgr, sanitize_settings_for_client

# BoWSys версии
SERVER_VERSION = "5.5"
FBOX_MIN_VERSION = "7.3.0"

logger = logging.getLogger("BoWSys.FastAPI")

# v6.0.18: per-lane locks — сериализация manual_shot/start/stop по дорожке
import asyncio as _asyncio

# === ORDER_RATING_V2_INCLUDE_LIVE ===
def _or_aggregate_order_rating(_lane):
    """Sum of all completed партии in current order PLUS current in-progress game (if active and has throws)."""
    _history = _lane.get("order_history") or []
    _order_id = _lane.get("order_id") or ""
    _agg = {}
    def _add(_nm, _sc, _win):
        _n = _nm or "Игрок"
        if _n not in _agg:
            _agg[_n] = {"name": _n, "games": 0, "wins": 0, "total": 0}
        _agg[_n]["games"] += 1
        _agg[_n]["total"] += int(_sc or 0)
        _agg[_n]["wins"] += int(_win)

    for _g in _history:
        _res = _g.get("results") if isinstance(_g, dict) else _g
        if not isinstance(_res, list):
            continue
        _sr = sorted(_res, key=lambda x: -(int(x.get("score") or 0)))
        for _i, _pl in enumerate(_sr):
            _add(_pl.get("name") or "Игрок", _pl.get("score") or 0, 1 if _i == 0 else 0)

    _games_cnt = len(_history)

    # Учитываем текущую незавершённую партию, если игра активна и сделан хотя бы 1 бросок
    if _lane.get("status") in ("busy", "paused", "time_expired") and not _lane.get("game_over"):
        _cur_players = _lane.get("players") or []
        _live_res = []
        _any_rolls = False
        for _idx, _p in enumerate(_cur_players):
            if isinstance(_p, dict):
                _nm = str(_p.get("name") or f"Игрок {_idx + 1}")
                _rolls = [r for r in (_p.get("rolls") or []) if isinstance(r, (int, float))]
                if _rolls:
                    _any_rolls = True
                _sc = _p.get("total_score")
                if _sc is None:
                    _sc = BowlingScorer.calculate_total_score(_rolls)
                _live_res.append({"name": _nm, "score": int(_sc or 0)})
            elif _p is not None:
                _live_res.append({"name": str(_p), "score": 0})
        if _live_res and _any_rolls:
            _sr_live = sorted(_live_res, key=lambda x: -x["score"])
            _top_sc = next(iter(_sr_live), {}).get("score", 0)
            for _i, _pl in enumerate(_sr_live):
                _is_win = 1 if (_i == 0 and _top_sc > 0) else 0
                _add(_pl["name"], _pl["score"], _is_win)
            _games_cnt += 1

    _rows = sorted(_agg.values(), key=lambda x: -x["total"])
    for _i, _r in enumerate(_rows):
        _r["avg"] = round(_r["total"] / _r["games"]) if _r["games"] else 0
        _r["place"] = _i + 1
    return {"gamesCount": _games_cnt, "orderId": _order_id, "rows": _rows}
# === /ORDER_RATING_V2_INCLUDE_LIVE ===





_lane_locks: dict = {}


def _lane_lock(lane_id: int) -> _asyncio.Lock:
    if lane_id not in _lane_locks:
        _lane_locks[lane_id] = _asyncio.Lock()
    return _lane_locks[lane_id]


# ──────────────────────────────────────────────────────────────────────────────
# Manual-shot decision table (mirrors ShotController._decide_action)
# ──────────────────────────────────────────────────────────────────────────────
def _manual_decide_action(ball: int, standing_pins: list, is_foul: bool) -> str:
    """'strike_pulse' | 'half_cycle' | 'standard'.

    В ручном режиме неизвестно, КАКИЕ кегли сбиты — только сколько.
    Поэтому правило 7/10 не применяется (оно требует маску сбитых кеглей).
    Всё остальное соответствует зафиксированной таблице.
    """
    standing = len(standing_pins)

    if is_foul:
        return "half_cycle" if standing == 10 else "standard"

    if ball == 1:
        if standing == 0:
            return "strike_pulse"
        if standing == 10:
            return "half_cycle"
        return "standard"

    if ball == 2:
        if standing == 10:
            return "half_cycle"
        return "standard"

    if ball == 3:
        if standing == 0:
            return "strike_pulse"
        if standing == 10:
            return "half_cycle"
        return "standard"

    return "standard"


# Dependency injection helpers
def get_state_mgr(request: Request) -> StateManager:
    return request.app.state.state_mgr

def get_registry_mgr(request: Request) -> RegistryManager:
    return request.app.state.registry_mgr

def get_udp_sender(request: Request) -> UDPSender:
    return request.app.state.udp_sender

def get_ws_hub(request: Request) -> WebSocketHub:
    return request.app.state.ws_hub

def get_tariff_engine(request: Request) -> TariffEngine:
    return request.app.state.tariff_engine

def get_session_mgr(request: Request) -> SessionManager:
    return request.app.state.session_mgr

def get_camera_client(request: Request) -> Optional[CameraClient]:
    return getattr(request.app.state, "camera_client", None)

def get_scan_wait(request: Request) -> float:
    return request.app.state.discovery_scan_wait


def format_display_state(lane: Dict[str, Any], lane_id: int,
                         registry_mgr: Optional[RegistryManager] = None,
                         config: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    if not lane:
        return {}
    curr_idx = lane.get("current_player_idx", lane.get("currentPlayerIndex", 0))
    raw_players = lane.get("players", [])
    num_players = len(raw_players)

    players_data = []
    for idx, p in enumerate(raw_players):
        if isinstance(p, dict):
            p_name = p.get("name", f"Игрок {idx+1}")
            p_frames = p.get("frames", [])
            p_stickers = p.get("stickers", [])
        else:
            p_name = str(p)
            p_frames = []
            p_stickers = []

        rolls_flat = []
        if isinstance(p, dict) and "rolls" in p and isinstance(p["rolls"], list) and p["rolls"]:
            rolls_flat = [r for r in p["rolls"] if isinstance(r, (int, float))]
        else:
            for f in p_frames:
                if isinstance(f, list):
                    rolls_flat.extend([v for v in f if isinstance(v, (int, float))])
                elif isinstance(f, dict):
                    rolls_flat.extend([v for v in f.get("rolls", []) if isinstance(v, (int, float))])

        frames_calc = BowlingScorer.calculate_frame_scores(rolls_flat)
        total_score = BowlingScorer.calculate_total_score(rolls_flat)

        formatted_frames = []
        strike_count = 0
        has_strike = False
        has_spare = False
        for fc in frames_calc:
            if fc["is_strike"]:
                has_strike = True
                strike_count += 1
            if fc["is_spare"]:
                has_spare = True
            formatted_frames.append({
                "frame": fc["frame"],
                "rolls": fc["rolls"],
                "global_start": fc.get("global_start", 0),
                "score": fc["cumulative_score"] if fc["completed"] else None,
                "frame_score": fc["frame_score"] if fc["completed"] else None,
                "is_strike": fc["is_strike"],
                "is_spare": fc["is_spare"],
                "completed": fc["completed"],
            })

        stickers = list(p_stickers)
        if strike_count >= 3 and "turkey" not in stickers:
            stickers.append("turkey")
        elif has_strike and "strike" not in stickers:
            stickers.append("strike")
        if has_spare and "spare" not in stickers:
            stickers.append("spare")

        is_active = (idx == curr_idx)
        is_next = (num_players > 1 and idx == (curr_idx + 1) % num_players)

        players_data.append({
            "slot": idx,
            "name": p_name,
            "total_score": total_score,
            "is_active": is_active,
            "is_next": is_next,
            "frames": formatted_frames,
            "stickers": stickers,
            "foul_rolls": list(p.get("foul_rolls", [])) if isinstance(p, dict) else [],
        })

    if "standing_pins" not in lane or lane.get("standing_pins") is None:
        standing_pins = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    else:
        standing_pins = lane.get("standing_pins") or []
    pins_data = lane.get("pins")
    if isinstance(pins_data, dict) and isinstance(pins_data.get("standing"), list):
        standing_pins = pins_data["standing"]

    spd_cms = lane.get("spd_cms", 0) or 0
    is_valid_spd = spd_cms > 0 and lane.get("spd_valid", True)
    speed_kmh = round(spd_cms * 0.036, 1) if is_valid_spd else 0.0

    last_shot_info = lane.get("last_shot") or {}
    shot_result = last_shot_info.get("result")
    if not shot_result:
        pins_kd = 10 - len(standing_pins)
        if lane.get("foul"):
            shot_result = "foul"
        elif pins_kd == 10:
            shot_result = "spare" if int(lane.get("ball_in_frame", 1)) == 2 else "strike"
        elif pins_kd == 0:
            shot_result = "gutter"
        else:
            shot_result = "open"

    now = time.time()
    eb = lane.get("event_banner")
    active_banner = eb if (eb and (now - eb.get("triggered_at", 0)) < 5) else None

    messages_list = getattr(format_display_state, "_messages", [])
    active_messages = [
        m for m in messages_list
        if m.get("expires_at", 0) > now
        and (m.get("lanes") == "all" or str(lane_id) in [str(x) for x in (m.get("lanes") if isinstance(m.get("lanes"), list) else [m.get("lanes")])])
    ]

    lane_theme = "modern-dark"
    if registry_mgr and str(lane_id) in registry_mgr.static_lanes:
        lane_theme = registry_mgr.static_lanes[str(lane_id)].get("theme", "modern-dark")

    # ---- Foul countdown (ТВ-панель) ----
    foul_pending = lane.get("foul_pending") or {}
    foul_countdown = None
    if foul_pending:
        deadline = float(foul_pending.get("deadline") or 0)
        remaining_ms = max(0, int((deadline - now) * 1000)) if deadline else 0
        foul_countdown = {
            "active": True,
            "token": foul_pending.get("token"),
            "remaining_ms": remaining_ms,
            "remaining_sec": round(remaining_ms / 1000.0, 1),
            "window_sec": foul_pending.get("window_sec"),
        }

    return {
        "lane_id": lane_id,
        "status": lane.get("status", "free"),
        "club_name": (config or {}).get("clubName", "Боулинг Центр"),
        "tariff": lane.get("tariff") or {"name": "Стандарт"},
        "game": {
            "active": lane.get("status") in ["busy", "time_expired"],
            "status": lane.get("status", "free"),
            "mode": lane.get("mode", "time"),
            "current_player_index": curr_idx,
            "frame": lane.get("current_frame", 1),
            "ball": lane.get("ball_in_frame", 1),
            "ball_in_frame": lane.get("ball_in_frame", 1),
            "time_left_min": lane.get("time_left_min", 0),
            "game_count_left": lane.get("game_count_left", 0),
            "game_count_played": lane.get("game_count_played", 0),
            "owed_minutes": lane.get("owed_minutes", 0)
        },
        "players": players_data,
        "pins": {
            "standing": standing_pins,
            "last_knocked": [p for p in range(1, 11) if p not in standing_pins]
        },
        "last_shot": {
            "speed_cms": spd_cms,
            "speed_kmh": speed_kmh,
            "is_valid": is_valid_spd,
            "pins_knocked": 10 - len(standing_pins),
            "result": shot_result
        },
        "event_banner": active_banner,
        "foul_countdown": foul_countdown,
        "messages": active_messages,
        "theme": lane_theme,
        "game_over": bool(lane.get("game_over")),
        "game_results": lane.get("game_results"),
        "tournament_ranking": lane.get("tournament_ranking"),
        "intermission": {
            "active": bool(lane.get("game_over")),
            "started_at": lane.get("intermission_started_at", 0),
            "remaining_sec": (max(0, 30 - int(now - lane.get("intermission_started_at", 0)))
                              if lane.get("game_over") else 0),
        },
        "updated_at": now
    }


def create_app(
    state_mgr: StateManager,
    registry_mgr: RegistryManager,
    udp_sender: UDPSender,
    ws_hub: WebSocketHub,
    tariff_engine: TariffEngine,
    session_mgr: SessionManager,
    shot_controller: Optional[Any] = None,
    config: Optional[Dict[str, Any]] = None,
    camera_client: Optional[CameraClient] = None,
    settings_mgr: Optional[SettingsManager] = None,
    tariffs_mgr: Optional[TariffsManager] = None,
    stats_mgr: Optional[StatsManager] = None,
) -> FastAPI:

    # v5.5.0-fix: shot_controller access helper
    def _require_shot_controller():
        _sc = getattr(app.state, 'shot_controller', None)
        if _sc is None:
            raise HTTPException(500, 'shot_controller not initialized')
        return _sc
    settings_mgr = settings_mgr or SettingsManager("data/settings.json")
    tariffs_mgr = tariffs_mgr or TariffsManager("data/tariffs.json")
    stats_mgr = stats_mgr or StatsManager("data/stats.json")
    app = FastAPI(
        title="BoWSys Central Server",
        description="Unified REST and WebSocket API for AMF Pinsetter Automation and Display",
        version=SERVER_VERSION
    )

    # Store instances in app state
    app.state.state_mgr = state_mgr
    app.state.registry_mgr = registry_mgr
    app.state.udp_sender = udp_sender
    app.state.ws_hub = ws_hub
    try:
        from server.modules.tv_message_bus import set_ws_broadcast as _set_tvbus_ws
        async def _tvbus_broadcast_wrapper(evt, data):
            try:
                await ws_hub.broadcast(evt, data)
            except Exception:
                pass
        _set_tvbus_ws(lambda evt, data: __import__("asyncio").create_task(_tvbus_broadcast_wrapper(evt, data)))
        logger.info("[BOOT] tv_message_bus WS-instant wired")
    except Exception as _e:
        logger.warning("[BOOT] tv_message_bus WS-instant failed: %s", _e)

    app.state.tariff_engine = tariff_engine
    app.state.session_mgr = session_mgr
    app.state.camera_client = camera_client or CameraClient(config=(config or {}).get("camera", {}))
    app.state.shot_controller = shot_controller

    def _lane_camel(lane):
        if not isinstance(lane, dict):
            return lane
        out = lane_to_camel(lane)
        pins = lane.get("pins")
        if isinstance(pins, dict) and isinstance(pins.get("standing"), list):
            out["standingPins"] = pins["standing"]
            out["lastKnocked"] = pins.get("last_knocked") or []
        # BoWSys: inject theme from registry if not in lane
        if "theme" not in out:
            _lid = out.get("id")
            if _lid is None:
                # identity search
                for _k, _v in state_mgr.lanes.items():
                    if _v is lane:
                        _lid = _k
                        break
            if _lid is not None:
                try:
                    _th = (registry_mgr.static_lanes or {}).get(str(_lid), {}).get("theme")
                    if _th is not None:
                        out["theme"] = _th
                except Exception:
                    pass
        return out

    def _lane_payload(lane_id, lane):
        return {"lane_id": lane_id, "lane": _lane_camel(lane)}

    app.state.settings_mgr = settings_mgr
    app.state.auth_mgr = auth_mgr
    try:
        _legacy_staff = (settings_mgr.get() or {}).get("staffData")
        if _legacy_staff:
            auth_mgr.migrate_from_settings(_legacy_staff)
    except Exception as _ae:
        logger.warning("[Auth] Migration check failed: %s", _ae)
    app.state.tariffs_mgr = tariffs_mgr
    app.state.stats_mgr = stats_mgr

    async def _broadcast_log(entry: Dict[str, Any]) -> None:
        try:
            await ws_hub.broadcast("SERVER_LOG", entry)
        except Exception:
            pass
    ring_buffer_handler.set_broadcast(_broadcast_log)
    app.state.config = config or {}

    discovery_cfg = (config or {}).get("discovery", {})
    app.state.discovery_scan_wait = float(discovery_cfg.get("scan_wait_s", 3.0))

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # === CENTRAL RBAC & AUDIT MIDDLEWARE ===
    def _resolve_required_permission(method: str, path: str) -> Optional[str]:
        m = method.upper()
        if m in ("GET", "HEAD", "OPTIONS"):
            if path.startswith("/api/staff/audit") or path.startswith("/api/backups"):
                return "manageSystem"
            return None
        # Публичные и сервисные POST-маршруты (вход по PIN и телеметрия приставок)
        if path in ("/api/auth/login", "/api/auth/logout", "/api/android-tv/heartbeat") or (path.startswith("/api/lanes/") and path.endswith("/edge-sync")):
            return None
        if path.startswith("/api/tariffs"):
            return "managePrices"
        if (
            path.startswith("/api/settings/ads")
            or path.startswith("/api/ads")
            or path.startswith("/api/messages")
            or path == "/api/system/tv/message"
            or path.startswith("/api/themes/custom")
        ):
            return "manageTvAds"
        if (
            path.startswith("/api/settings")
            or path.startswith("/api/backups")
            or path.startswith("/api/firmware")
            or path.startswith("/api/system")
            or path.startswith("/api/registry")
            or path.startswith("/api/discovery")
            or path.startswith("/api/android-tv")
            or path.startswith("/api/staff")
        ):
            if path.startswith("/api/staff/shift/"):
                return "manageShifts"
            return "manageSystem"
        return None

    @app.middleware("http")
    async def rbac_and_audit_middleware(request: Request, call_next):
        path = request.url.path
        method = request.method.upper()
        req_perm = _resolve_required_permission(method, path)
        user = None
        if path.startswith("/api/"):
            auth_hdr = (request.headers.get("authorization") or "").strip()
            tok = auth_hdr[7:].strip() if auth_hdr.lower().startswith("bearer ") else (request.headers.get("x-auth-token") or "").strip()
            user = auth_mgr.validate_token(tok or None)
            if req_perm and auth_mgr.is_auth_enabled():
                if not user:
                    return JSONResponse(status_code=401, content={"detail": "Требуется авторизация по PIN-коду"})
                if not (user.get("permissions") or {}).get(req_perm):
                    cip = request.client.host if request.client else ""
                    auth_mgr.log_audit(
                        user.get("name", "Сотрудник"),
                        user.get("roleId", ""),
                        "ACCESS_DENIED",
                        f"{method} {path} (need {req_perm})",
                        ip=cip,
                    )
                    return JSONResponse(status_code=403, content={"detail": f"Недостаточно прав для операции ({req_perm})"})

        response = await call_next(request)

        # Пишем аудит-лог при успешном изменении критических настроек/тарифов/системы
        if req_perm and method not in ("GET", "HEAD", "OPTIONS") and 200 <= response.status_code < 300:
            if not path.startswith("/api/staff/"):
                cip = request.client.host if request.client else ""
                actor_name = (user or {}).get("name") or ("Локальный оператор" if not auth_mgr.is_auth_enabled() else "Система")
                actor_role = (user or {}).get("roleId") or "local"
                auth_mgr.log_audit(actor_name, actor_role, f"{method} {path}", f"perm={req_perm}", ip=cip)

        return response

    messages_file_path = Path("data/messages.json")
    messages_list = []
    if messages_file_path.exists():
        try:
            with open(messages_file_path, "r", encoding="utf-8") as f:
                messages_list = json.load(f) or []
        except Exception:
            pass
    app.state.messages = messages_list
    format_display_state._messages = messages_list

    def save_messages():
        try:
            messages_file_path.parent.mkdir(parents=True, exist_ok=True)
            with open(messages_file_path, "w", encoding="utf-8") as f:
                json.dump(messages_list, f, indent=2, ensure_ascii=False)
        except Exception:
            pass

    # v4: mount /api/system router
    try:
        from server.api.system_api import make_router as _make_sys_router
        app.include_router(_make_sys_router())
        logger.info("[BOOT] /api/system router mounted")
    except Exception as _e:
        logger.warning("[BOOT] /api/system router failed: %s", _e)

    @app.get("/api/messages")
    async def list_messages():
        now = time.time()
        active = [m for m in messages_list if m.get("expires_at", 0) > now]
        return {"messages": active}

    @app.post("/api/messages")
    async def create_message(payload: Dict[str, Any] = Body(...), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        text = str(payload.get("text", ""))[:200]
        if not text:
            raise HTTPException(status_code=400, detail="Text required")
        lanes = payload.get("lanes", "all")
        severity = payload.get("severity", "info")
        ttl_minutes = int(payload.get("ttl_minutes", payload.get("ttl", 60)))
        now = time.time()
        expires_at = now + ttl_minutes * 60 if ttl_minutes > 0 else now + 86400 * 365
        msg = {
            "id": int(time.time() * 1000),
            "text": text,
            "lanes": lanes,
            "severity": severity,
            "created_at": now,
            "expires_at": expires_at
        }
        messages_list.append(msg)
        app.state.messages = messages_list
        format_display_state._messages = messages_list
        save_messages()

        targets = [1, 2, 3, 4] if lanes == "all" else [int(x) for x in lanes if str(x).isdigit()]
        for lid in targets:
            await ws_hub.broadcast_to_lane(lid, "MESSAGE_UPDATE", msg)
        await ws_hub.broadcast("MESSAGE_UPDATE", msg)
        return {"ok": True, "success": True, "id": msg["id"], "message": msg}

    @app.delete("/api/messages/{msg_id}")
    async def delete_message(msg_id: int, ws_hub: WebSocketHub = Depends(get_ws_hub)):
        nonlocal messages_list
        messages_list[:] = [m for m in messages_list if m.get("id") != msg_id]
        app.state.messages = messages_list
        format_display_state._messages = messages_list
        save_messages()
        for lid in [1, 2, 3, 4]:
            await ws_hub.broadcast_to_lane(lid, "MESSAGE_CLEAR", {"id": msg_id})
        await ws_hub.broadcast("MESSAGE_CLEAR", {"id": msg_id})
        return {"ok": True, "success": True, "id": msg_id}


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
        if not ip:
            raise HTTPException(404, "FBox IP not configured for lane")
        # BoWSys 5.5.0: all relays via UDP (FBox doesn't handle WS RELAY_CTRL)
        sent = None
        ok = False
        if relay_name == "PWR":
            if state:
                ok = udp_sender.power_on(ip); sent = "POWER_ON"
            else:
                ok = udp_sender.power_off(ip); sent = "POWER_OFF"
        elif relay_name == "CYC":
            if state:
                ok = udp_sender.cycle(ip, duration_ms); sent = f"CYCLE:{duration_ms}"
            else:
                ok = udp_sender.reset(ip); sent = "RESET"
        elif relay_name == "1_2":
            if state:
                # BoWSys 5.5.0: MOD_1_2 = только реле 14 (без CYC), как в боевом режиме
                ok = udp_sender.mod_1_2(ip, duration_ms); sent = f"MOD_1_2:{duration_ms}"
            else:
                ok = udp_sender.reset(ip); sent = "RESET"
        elif relay_name == "LAMP":
            if state:
                ok = udp_sender.strike_pulse(ip, duration_ms); sent = f"STRIKE_PULSE:{duration_ms}"
            else:
                ok = udp_sender.reset(ip); sent = "RESET"
        logger.info("[DEBUG-ACTION] lane %d relay=%s state=%s dur=%d → %s ok=%s",
                    lane_id, relay_name, state, duration_ms, sent, ok)
        return {"ok": ok, "relay": relay_name, "state": state, "duration_ms": duration_ms, "sent": sent}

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
        force_relay = bool(payload.get("force_relay", True))
        # Запомним номер броска ДО record_roll (иначе после await будет уже следующий)
        _ball_before = int(lane.get("ball_in_frame", 1))
        try:
            await _require_shot_controller().handle_event(evt, lane_id)
            # BoWSys 5.5.0: full direct sequence (CYCLE + 2600ms + modifier)
            if force_relay and evt_name == "SHOT_NOW":
                _ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
                if _ip:
                    udp_sender.cycle(_ip, 700)
                    logger.info("[SIM] direct: CYCLE:700 → %s (ball=%d)", _ip, _ball_before)
                    _action = _direct_modifier_for(_ball_before, sim_standing, is_foul=bool(lane.get("foul")))
                    if _action:
                        async def _delayed_mod(ip=_ip, a=_action):
                            await asyncio.sleep(2.6)
                            if a == "STRIKE_PULSE":
                                udp_sender.strike_pulse(ip, 700)
                                logger.info("[SIM] direct: STRIKE_PULSE:700 (after 2600ms)")
                            elif a == "MOD_1_2":
                                udp_sender.mod_1_2(ip, 700)
                                logger.info("[SIM] direct: MOD_1_2:700 (after 2600ms)")
                        asyncio.create_task(_delayed_mod())
        finally:
            lane.pop("_dry_run", None)
        logger.info("[DEBUG-ACTION] lane %d inject=%s dry=%s force_relay=%s standing=%s",
                    lane_id, evt_name, dry_run, force_relay, sim_standing)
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
        "split_baby_2_7": [
            {"event": "BD1_TRIP"},
            {"event": "BD2_TRIP", "params": {"dt": 375, "spd": 800, "to": 325}},
            {"event": "SHOT_NOW", "params": {"spd": 800, "to": 325}, "sim_standing": [2, 7]},
        ],
        "false_split_4_7": [
            {"event": "BD1_TRIP"},
            {"event": "BD2_TRIP", "params": {"dt": 375, "spd": 800, "to": 325}},
            {"event": "SHOT_NOW", "params": {"spd": 800, "to": 325}, "sim_standing": [4, 7]},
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

    async def _run_scenario(lane_id: int, steps: list, delay_ms: int, dry_run: bool, force_relay: bool = True):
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
                _ball_before = int(lane.get("ball_in_frame", 1))
                try:
                    await _require_shot_controller().handle_event(evt, lane_id)
                    # BoWSys 5.5.0: full direct sequence (CYCLE + 2600ms + modifier)
                    if force_relay and evt_name == "SHOT_NOW":
                        _ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
                        if _ip:
                            udp_sender.cycle(_ip, 700)
                            logger.info("[SIM] step %d/%d direct: CYCLE:700 → %s (ball=%d)", i, len(steps), _ip, _ball_before)
                            _stnd = step.get("sim_standing")
                            _action = _direct_modifier_for(_ball_before, _stnd, is_foul=bool(lane.get("foul")))
                            if _action:
                                async def _delayed_mod(ip=_ip, a=_action, s=i):
                                    await asyncio.sleep(2.6)
                                    if a == "STRIKE_PULSE":
                                        udp_sender.strike_pulse(ip, 700)
                                        logger.info("[SIM] step %d/%d direct: STRIKE_PULSE:700", s, len(steps))
                                    elif a == "MOD_1_2":
                                        udp_sender.mod_1_2(ip, 700)
                                        logger.info("[SIM] step %d/%d direct: MOD_1_2:700", s, len(steps))
                                asyncio.create_task(_delayed_mod())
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
        force_relay = bool(payload.get("force_relay", True))
        steps = SCENARIOS[name]
        asyncio.create_task(_run_scenario(lane_id, steps, delay_ms, dry_run, force_relay))
        logger.info("[DEBUG-ACTION] lane %d scenario=%s steps=%d dry=%s force_relay=%s",
                    lane_id, name, len(steps), dry_run, force_relay)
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


    @app.post("/api/debug/lanes/{lane_id}/reset_game")
    async def debug_reset_game(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        """v5.9.3: ПОЛНЫЙ сброс игры — фрейм 1, бросок 1, пустые rolls, 10 кегль."""
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        # Сброс shot-флагов
        for k in ("_dry_run", "_sim_override", "_shot_processing", "_shot_now_processing",
                  "_shot_now_started_at", "_guard_early_sent", "_guard_sent_at",
                  "_suspected_reverse", "sensor_fault", "foul_pending", "foul",
                  "event_banner", "_cycle_sent_at", "_last_snapshot_at"):
            lane.pop(k, None)
        # Сброс игрового состояния
        lane["shot_state"] = "IDLE"
        lane["current_frame"] = 1
        lane["ball_in_frame"] = 1
        lane["current_player_idx"] = 0
        lane["standing_pins"] = list(range(1, 11))
        lane["foul"] = False
        lane["game_over"] = False
        lane["game_results"] = None
        lane["pinsetter_2nd"] = False
        for p in lane.get("players", []):
            p["rolls"] = []
            p["frames"] = []
            p["total_score"] = 0
            p.pop("foul_rolls", None)
        await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": _lane_camel({**lane, "id": lane_id})})
        logger.info("[DEBUG] lane %d RESET GAME (full)", lane_id)
        return {"ok": True, "lane_id": lane_id, "full_reset": True}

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
    def _direct_modifier_for(ball, sim_standing, is_foul=False):
        """Какое реле (модификатор) дёргать после CYCLE — для direct-диагностики.

        Возвращает "STRIKE_PULSE" | "MOD_1_2" | None (standard).

        ball — номер броска в фрейме ДО record_roll (1/2/3).
        Логика синхронизирована с shot_controller._decide_action:
          ball=1, standing=0 → STRIKE_PULSE
          ball=2, standing=0 → None (спэр — пинспоттер сам выставит кегли)
          ball=3, standing=0 → STRIKE_PULSE (3-й страйк в 10-й рамке)
          ball=N, standing=10 (гуттер) → MOD_1_2
          ball=1, standing=9 (сбита только 7 или 10) → MOD_1_2
          foul=True, standing=10 → MOD_1_2
          foul=True, standing<10 → None
          остальное → None
        """
        if sim_standing is None:
            return None
        try:
            n = len(sim_standing)
        except Exception:
            return None

        # Фол — приоритетное правило
        if is_foul:
            return "MOD_1_2" if n == 10 else None  # только гуттер → модификатор

        # Гуттер → 1/2 (шасси выставит новые кегли для 2-го броска)
        if n == 10:
            return "MOD_1_2"

        # Все сбиты
        if n == 0:
            if ball == 2:
                return None  # спэр — стандартный цикл, без страйк-пульса
            return "STRIKE_PULSE"  # ball=1 (страйк) или ball=3 (3-й страйк)

        # Сбита ровно одна 7 или 10 (стандартный "tap")
        if n == 9:
            try:
                knocked = set(range(1, 11)) - set(int(x) for x in sim_standing)
            except Exception:
                return None
            if knocked == {7} or knocked == {10}:
                return "MOD_1_2"

        return None  # open/split — стандартный цикл

    # ═══════ end FBox Monitor API ═══════


    # ═══════ BoWSys 5.5.1: Camera latency test ═══════
    @app.post("/api/camera/{lane_id}/latency-test")
    async def camera_latency_test(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        count = max(3, min(100, int(payload.get("count", 20) or 20)))
        do_save = bool(payload.get("save", True))
        results: list = []
        errors: list = []
        for i in range(count):
            t0 = time.time()
            try:
                pins = await asyncio.wait_for(camera_client.get_standing_pins(lane_id), timeout=8.0)
                dt_ms = (time.time() - t0) * 1000.0
                if pins is None:
                    errors.append({"i": i, "reason": "None", "ms": round(dt_ms, 1)})
                else:
                    results.append(dt_ms)
            except asyncio.TimeoutError:
                errors.append({"i": i, "reason": "timeout>8s"})
            except Exception as e:
                errors.append({"i": i, "reason": str(e)[:100]})
        if not results:
            return {"ok": False, "count_requested": count, "errors": errors[:10]}
        results.sort()
        n = len(results)
        def _p(p): return results[min(n-1, int(n*p))]
        p50, p95, p99 = _p(0.50), _p(0.95), _p(0.99)
        out = {"ok": True, "count_ok": n, "count_requested": count,
               "count_errors": len(errors),
               "min_ms": round(results[0],1), "p50_ms": round(p50,1),
               "p95_ms": round(p95,1), "p99_ms": round(p99,1),
               "max_ms": round(results[-1],1), "errors": errors[:10]}
        if do_save:
            try:
                gs = dict(settings_mgr.get().get("gameSettings", {}))
                gs["cameraLatencyMs"] = int(round(p95))
                gs["cameraSnapshotTimeoutMs"] = max(int(gs.get("cameraSnapshotTimeoutMs", 1500)), int(p95 * 1.5))
                settings_mgr.update({"gameSettings": gs})
                out["saved_cameraLatencyMs"] = gs["cameraLatencyMs"]
                out["saved_cameraSnapshotTimeoutMs"] = gs["cameraSnapshotTimeoutMs"]
                logger.info("[LATENCY] lane %d: p50=%.0f p95=%.0f p99=%.0f max=%.0f → saved latency=%d timeout=%d",
                            lane_id, p50, p95, p99, results[-1], gs["cameraLatencyMs"], gs["cameraSnapshotTimeoutMs"])
            except Exception as e:
                out["save_error"] = str(e)
        return out


    # ═══════ BoWSys 5.5.2: Camera MJPEG live stream ═══════
    _camera_stream_last_frame = {}
    _camera_stream_locks = {}

    async def _mjpeg_generator(lane_id: int, fps: int, quality: int):
        """MJPEG generator: single-flight fetch + last-frame fallback."""
        try:
            import cv2 as _cv
        except ImportError:
            logger.error("[STREAM] cv2 not installed")
            return
        interval = 1.0 / max(1, min(30, fps))
        q = max(30, min(95, quality))
        lock = _camera_stream_locks.setdefault(lane_id, asyncio.Lock())
        while True:
            try:
                # Пропускаем fetch, если кто-то другой уже тянет кадр с этой камеры
                if lock.locked():
                    payload = _camera_stream_last_frame.get(lane_id)
                    if payload:
                        yield (b"--frame\r\nContent-Type: image/jpeg\r\n\r\n" + payload + b"\r\n")
                    await asyncio.sleep(interval)
                    continue
                async with lock:
                    try:
                        frame = await asyncio.wait_for(
                            camera_client.get_snapshot_image(lane_id),
                            timeout=2.0,
                        )
                        if frame is not None:
                            ok, buf = _cv.imencode(".jpg", frame, [_cv.IMWRITE_JPEG_QUALITY, q])
                            if ok:
                                _camera_stream_last_frame[lane_id] = buf.tobytes()
                    except asyncio.TimeoutError:
                        logger.debug("[STREAM] lane %d fetch timeout", lane_id)
                    except Exception as e:
                        logger.debug("[STREAM] lane %d fetch err: %s", lane_id, e)
                payload = _camera_stream_last_frame.get(lane_id)
                if payload:
                    yield (b"--frame\r\nContent-Type: image/jpeg\r\n\r\n" + payload + b"\r\n")
                await asyncio.sleep(interval)
            except asyncio.CancelledError:
                logger.info("[STREAM] lane %d client disconnected", lane_id)
                break
            except Exception as e:
                logger.warning("[STREAM] lane %d err: %s", lane_id, e)
                await asyncio.sleep(interval)

    @app.get("/api/camera/{lane_id}/stream")
    async def camera_stream(lane_id: int, fps: int = 10, q: int = 75):
        """MJPEG live stream (для настройки оптики/зума камеры)."""
        from fastapi.responses import StreamingResponse
        return StreamingResponse(
            _mjpeg_generator(lane_id, fps, q),
            media_type="multipart/x-mixed-replace; boundary=frame",
            headers={"Cache-Control": "no-store, no-cache, must-revalidate"},
        )

    # ═══════ BoWSys 5.6.0: Sensor polarity ═══════
    def _apply_fbox_noise_settings() -> int:  # SET_NOISE_SYNC_V1
        gs_now = (settings_mgr.get().get("gameSettings") or {})
        bd_us = int(gs_now.get("noiseMinBdUs", 500))
        fol_us = int(gs_now.get("noiseMinFolUs", 2000))
        snd_us = int(gs_now.get("noiseMin2ndUs", 500))
        blank_ms = int(gs_now.get("inputBlankRelayMs", 350))
        min_dt = int(gs_now.get("minDtMs", 20))
        wake = 1 if bool(gs_now.get("pwrAutoWake", True)) else 0
        cmd = f"SET_NOISE:bd={bd_us}:fol={fol_us}:2nd={snd_us}:blank={blank_ms}:mindt={min_dt}:wake={wake}"
        cnt = 0
        for _dk, dev in (registry_mgr.devices or {}).items():
            if not isinstance(dev, dict):
                continue
            ip = dev.get("ip") or dev.get("ip_address")
            if not ip:
                continue
            try:
                _sent = False
                for _meth in ("send_command", "send_raw", "send"):
                    _f = getattr(udp_sender, _meth, None)
                    if callable(_f):
                        _f(ip, cmd); _sent = True; break
                if not _sent:
                    import socket as _sock
                    _s = _sock.socket(_sock.AF_INET, _sock.SOCK_DGRAM)
                    _s.sendto(cmd.encode("ascii"), (ip, 8890))
                    _s.close()
                cnt += 1
            except Exception as _ne:
                logger.warning("[NOISE] send to %s failed: %s", ip, _ne)
        return cnt

    @app.post("/api/debug/reapply_noise")
    async def reapply_noise_endpoint():
        """Принудительно применить EMI-параметры на все FBox (SET_NOISE)."""
        n = _apply_fbox_noise_settings()
        return {"ok": True, "devices_updated": n}

    @app.post("/api/debug/reapply_polarity")
    async def reapply_polarity_endpoint():
        """Принудительно применить sensorPolarity на все FBox."""
        if not hasattr(registry_mgr, "apply_sensor_polarity"):
            raise HTTPException(500, "apply_sensor_polarity not implemented")
        n = registry_mgr.apply_sensor_polarity(udp_sender, settings_mgr)
        return {"ok": True, "devices_updated": n}


    # ═══════ v5.7.4: /timing-v2 — расширенные данные для гибридного режима ═══════
    @app.get("/api/lanes/{lane_id}/timing-v2")
    async def get_lane_timing_v2(lane_id: int):
        lane = state_mgr.lanes.get(lane_id) or {}
        gs = settings_mgr.get().get("gameSettings", {}) or {}

        hybrid = bool(gs.get("hybridSnapshotEnabled", False))
        known_lat = int(gs.get("cameraLatencyMs", 0) or 0)
        snap_timeout = int(gs.get("cameraSnapshotTimeoutMs", 1500) or 1500)

        actual_lat = lane.get("_snapshot_latency_ms")
        last_snap_at = lane.get("_last_snapshot_at")
        cycle_sent_at = lane.get("_cycle_sent_at")

        snap_status = "no_data"
        if actual_lat is not None and known_lat > 0:
            if actual_lat > known_lat * 1.5:
                snap_status = "slow"
            elif actual_lat > known_lat * 1.2:
                snap_status = "warm"
            else:
                snap_status = "ok"
        elif actual_lat is not None:
            snap_status = "ok"

        return {
            "laneId": lane_id,
            "hybridEnabled": hybrid,
            "cameraLatencyMs": known_lat,
            "cameraSnapshotTimeoutMs": snap_timeout,
            "actualLatencyMs": actual_lat,
            "snapStatus": snap_status,
            "lastSnapshotAt": last_snap_at,
            "cycleSentAt": cycle_sent_at,
            "guardDownDelayMs": int(gs.get("guardDownDelayMs", 1300) or 1300),
            "strikeModifierWindowMs": int(gs.get("strikeModifierWindowMs", 2600) or 2600),
            "spd_cms": int(lane.get("spd_cms", 0) or 0),
            "to_pins_ms": int(lane.get("to_pins_ms", 0) or 0),
        }


    # ═══════ v5.8.0: Camera Presets ═══════
    @app.get("/api/camera/presets")
    async def get_camera_presets():
        presets_path = Path("data/camera_presets.json")
        if not presets_path.is_file():
            return {"vendors": {}}
        return json.loads(presets_path.read_text(encoding="utf-8"))

    @app.post("/api/camera/onvif-discover")
    async def onvif_discover(payload: Dict[str, Any] = Body(default={})):
        """WS-Discovery: ищет ONVIF-камеры в сети (multicast 239.255.255.250:3702)."""
        try:
            import socket, struct, time
            from xml.etree import ElementTree as ET
        except Exception as e:
            raise HTTPException(500, f"import error: {e}")
        timeout = float(payload.get("timeout", 3.0) or 3.0)
        results = []
        msg = (
            '<?xml version="1.0" encoding="UTF-8"?>'
            '<e:Envelope xmlns:e="http://www.w3.org/2003/05/soap-envelope" '
            'xmlns:w="http://schemas.xmlsoap.org/ws/2004/08/addressing" '
            'xmlns:d="http://schemas.xmlsoap.org/ws/2005/04/discovery" '
            'xmlns:dn="http://www.onvif.org/ver10/network/wsdl">'
            '<e:Header><w:MessageID>uuid:84ede3de-7dec-11d0-c360-f01234567890</w:MessageID>'
            '<w:To>urn:schemas-xmlsoap-org:ws:2005:04:discovery</w:To>'
            '<w:Action>http://schemas.xmlsoap.org/ws/2005/04/discovery/Probe</w:Action></e:Header>'
            '<e:Body><d:Probe><d:Types>dn:NetworkVideoTransmitter</d:Types></d:Probe></e:Body>'
            '</e:Envelope>'
        ).encode()
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM, socket.IPPROTO_UDP)
        s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        s.setsockopt(socket.IPPROTO_IP, socket.IP_MULTICAST_TTL, 2)
        s.settimeout(timeout)
        try:
            s.sendto(msg, ("239.255.255.250", 3702))
            deadline = time.time() + timeout
            while time.time() < deadline:
                try:
                    data, addr = s.recvfrom(65535)
                except socket.timeout:
                    break
                try:
                    root = ET.fromstring(data)
                    ns = {"d": "http://schemas.xmlsoap.org/ws/2005/04/discovery",
                          "a": "http://schemas.xmlsoap.org/ws/2004/08/addressing"}
                    xaddr = None
                    for el in root.iter():
                        if el.tag.endswith("XAddrs"):
                            xaddr = (el.text or "").split()[0] if el.text else None
                            break
                    if addr[0] not in [r["ip"] for r in results]:
                        results.append({"ip": addr[0], "xaddr": xaddr})
                except Exception:
                    pass
        finally:
            s.close()
        return {"found": results, "count": len(results)}


    # ═══════ v5.9.0: Firmware OTA ═══════
    from fastapi import UploadFile, File as FastFile
    from ..modules.firmware_manager import FirmwareManager as _FwMgr

    _fw_mgr = _FwMgr(
        settings_mgr=settings_mgr,
        registry_mgr=registry_mgr,
        state_mgr=state_mgr,
        broadcast_fn=ws_hub.broadcast if ws_hub else None,
    )
    app.state.fw_mgr = _fw_mgr

    @app.get("/api/firmware/status")
    async def fw_status():
        fs = settings_mgr.get().get("firmwareSettings", {}) or {}
        return {
            "files": _fw_mgr.list_files(),
            "lanes": _fw_mgr.lane_status(),
            "progress": _fw_mgr.get_progress(),
            "espota_available": bool(__import__("server.modules.firmware_manager", fromlist=["_find_espota"])._find_espota()),
            "settings": fs,
        }

    @app.post("/api/firmware/upload")
    async def fw_upload(file: UploadFile = FastFile(...)):
        if not file.filename:
            raise HTTPException(400, "no filename")
        try:
            content = await file.read()
            result = _fw_mgr.save_upload(file.filename, content)
            logger.info("[FW] uploaded %s (%d bytes)", result["name"], result["size"])
            return {"success": True, **result}
        except ValueError as e:
            raise HTTPException(400, str(e))

    @app.delete("/api/firmware/{filename}")
    async def fw_delete(filename: str):
        if _fw_mgr.delete_file(filename):
            return {"success": True}
        raise HTTPException(404, "file not found")

    @app.post("/api/firmware/flash")
    async def fw_flash(payload: Dict[str, Any] = Body(default={})):
        lane_ids = payload.get("lane_ids") or []
        file = payload.get("file")
        password = payload.get("password", "")
        force = bool(payload.get("force", False))
        if not lane_ids or not file:
            raise HTTPException(400, "lane_ids and file required")
        try:
            lane_ids = [int(x) for x in lane_ids]
        except Exception:
            raise HTTPException(400, "lane_ids must be int[]")
        result = await _fw_mgr.start_flash(lane_ids, file, password, force=force)
        logger.info("[FW] flash request: file=%s lanes=%s result=%s", file, lane_ids, result)
        return result

    @app.post("/api/firmware/rollback")
    async def fw_rollback(payload: Dict[str, Any] = Body(default={})):
        lid = int(payload.get("lane_id") or 0)
        if not lid:
            raise HTTPException(400, "lane_id required")
        password = payload.get("password", "")
        force = bool(payload.get("force", False))
        return await _fw_mgr.start_rollback(lid, password, force=force)

    @app.post("/api/firmware/github-check")
    async def fw_gh_check():
        return await _fw_mgr.github_check()

    @app.post("/api/firmware/github-download")
    async def fw_gh_download(payload: Dict[str, Any] = Body(default={})):
        url = payload.get("download_url")
        name = payload.get("filename")
        if not url or not name:
            raise HTTPException(400, "download_url and filename required")
        return await _fw_mgr.github_download(url, name)

    @app.put("/api/firmware/settings")
    async def fw_settings(payload: Dict[str, Any] = Body(default={})):
        cur = dict(settings_mgr.get().get("firmwareSettings", {}) or {})
        cur.update(payload or {})
        settings_mgr.update({"firmwareSettings": cur})
        return {"success": True, "firmwareSettings": cur}


    # ═══════ v5.9.1: System clock sync (from browser) ═══════
    import subprocess as _subprocess

    def _run_clock_cmd(cmd: list, use_sudo: bool = False, timeout: int = 5):
        full = (["sudo", "-n"] + cmd) if use_sudo else cmd
        try:
            r = _subprocess.run(full, capture_output=True, text=True, timeout=timeout)
            return r.returncode, r.stdout.strip(), r.stderr.strip()
        except _subprocess.TimeoutExpired:
            return -1, "", "timeout"
        except FileNotFoundError:
            return -2, "", "not found"
        except Exception as _e:
            return -3, "", str(_e)

    def _clock_read_tz() -> str:
        rc, out, _ = _run_clock_cmd(["timedatectl", "show", "--property=Timezone", "--value"])
        if rc == 0:
            return out or "?"
        try:
            return open("/etc/timezone").read().strip()
        except Exception:
            return "?"

    def _clock_read_ntp() -> bool:
        rc, out, _ = _run_clock_cmd(["timedatectl", "show", "--property=NTPSynchronized", "--value"])
        return rc == 0 and out.lower() == "yes"

    def _clock_can_sudo() -> bool:
        rc, _, _ = _run_clock_cmd(
            ["timedatectl", "show", "--property=Timezone", "--value"], use_sudo=True)
        return rc == 0

    def _clock_snapshot() -> dict:
        import datetime as _dt
        now = _dt.datetime.now()
        utc = _dt.datetime.now(_dt.timezone.utc)
        return {
            "epoch": now.timestamp(),
            "iso": now.isoformat(timespec="seconds"),
            "utc_iso": utc.isoformat(timespec="seconds").replace("+00:00", "Z"),
            "tz": _clock_read_tz(),
            "ntp_synced": _clock_read_ntp(),
            "can_set_time": _clock_can_sudo(),
        }

    @app.get("/api/system/clock")
    async def system_clock_get():
        return _clock_snapshot()

    @app.post("/api/system/clock")
    async def system_clock_set(payload: Dict[str, Any] = Body(default={})):
        epoch = payload.get("epoch")
        tz = payload.get("tz")
        do_time = bool(payload.get("set_time", True))
        do_tz = bool(payload.get("set_tz", False))
        disable_ntp = bool(payload.get("disable_ntp", True))
        results = []

        if do_tz and tz:
            if not isinstance(tz, str) or not re.match(r'^[A-Za-z0-9_+\-/]+$', tz):
                return {"ok": False, "error": "invalid tz"}
            try:
                import zoneinfo as _zi
                if tz not in _zi.available_timezones():
                    return {"ok": False, "error": f"unknown tz: {tz}"}
            except Exception:
                pass
            rc, out, err = _run_clock_cmd(["timedatectl", "set-timezone", tz], use_sudo=True)
            results.append({"op": "set_tz", "ok": rc == 0, "detail": out or err or tz})

        if do_time and epoch is not None:
            try:
                ts = float(epoch)
            except (TypeError, ValueError):
                return {"ok": False, "error": "invalid epoch"}
            if ts < 1_500_000_000 or ts > 4_000_000_000:
                return {"ok": False, "error": "epoch out of range"}
            if disable_ntp:
                _run_clock_cmd(["timedatectl", "set-ntp", "false"], use_sudo=True)
            import datetime as _dt
            target = _dt.datetime.fromtimestamp(ts).strftime("%Y-%m-%d %H:%M:%S")
            rc, out, err = _run_clock_cmd(["timedatectl", "set-time", target], use_sudo=True)
            results.append({"op": "set_time", "ok": rc == 0, "detail": out or err or target})
            try:
                logger.info("[CLOCK] set_time target=%s rc=%d", target, rc)
            except Exception:
                pass

        resp = _clock_snapshot()
        resp["ok"] = all(r["ok"] for r in results) if results else False
        resp["results"] = results
        return resp


    # ═══════ v5.9.2: System Monitor v2 ═══════
    import sys as _sys
    import platform as _platform

    @app.post("/api/system/profile")

    async def api_system_profile(payload: Dict[str, Any] = Body(default={})):

        """Замер нагрузки: snapshot (без overhead) или cprofile (5 сек)."""

        import asyncio as _asyncio, cProfile as _cp, io as _io, pstats as _ps, time as _time

        mode = (payload or {}).get("mode", "snapshot")

        try:

            import psutil as _psutil

        except ImportError:

            return {"error": "psutil not installed", "mode": mode}

    

        if mode == "cprofile":

            duration = max(1, min(int((payload or {}).get("duration_sec", 5)), 30))

            pr = _cp.Profile()

            pr.enable()

            try:

                await _asyncio.sleep(duration)

            finally:

                pr.disable()

            s = _io.StringIO()

            ps_obj = _ps.Stats(pr, stream=s).sort_stats("cumulative")

            ps_obj.print_stats(20)

            stats_list = []

            for func, (cc, nc, tt, ct, _d) in ps_obj.stats.items():

                stats_list.append({

                    "func": f"{func[0]}:{func[1]}({func[2]})",

                    "calls": nc,

                    "cumulative_sec": round(ct, 4),

                    "tottime_sec": round(tt, 4),

                })

            stats_list.sort(key=lambda x: x["cumulative_sec"], reverse=True)

            return {

                "mode": "cprofile",

                "duration_sec": duration,

                "ts": _time.time(),

                "top_functions": stats_list[:10],

            }

    

        proc = _psutil.Process()

        cpu = _psutil.cpu_percent(interval=0.1)

        mem = _psutil.virtual_memory()

        disk = _psutil.disk_usage("/")

        t0 = _time.perf_counter()

        await _asyncio.sleep(0.05)

        lag_ms = max(0, (_time.perf_counter() - t0 - 0.05) * 1000)

        return {

            "mode": "snapshot",

            "ts": _time.time(),

            "system": {

                "cpu_percent": cpu,

                "memory_percent": mem.percent,

                "memory_used_mb": round(mem.used / 1024 / 1024, 1),

                "memory_total_mb": round(mem.total / 1024 / 1024, 1),

                "disk_percent": disk.percent,

                "disk_used_gb": round(disk.used / 1024**3, 2),

                "disk_total_gb": round(disk.total / 1024**3, 2),

            },

            "process": {

                "pid": proc.pid,

                "threads": proc.num_threads(),

                "cpu_percent": proc.cpu_percent(interval=0.1),

                "memory_mb": round(proc.memory_info().rss / 1024 / 1024, 1),

                "uptime_sec": round(_time.time() - proc.create_time(), 1),

            },

            "app": {

                "event_loop_lag_ms": round(lag_ms, 2),

            },

        }

    

    # ═══ Android TV Manager ═══

    

    @app.get("/api/android-tv/list")

    

    async def api_android_tv_list():

    

        return {"devices": android_tv_mgr.list()}

    

    

    

    @app.post("/api/android-tv/discover")

    

    async def api_android_tv_discover(payload: Dict[str, Any] = Body(default={})):

    

        subnet = (payload or {}).get("subnet", "192.168.2.0/24")

    

        found = await android_tv_mgr.discover(subnet)

    

        return {"found": found}

    

    

    

    @app.post("/api/android-tv/heartbeat")

    

    async def api_android_tv_heartbeat(payload: Dict[str, Any] = Body(default={}), request: Request = None):

    

        tv_id = str((payload or {}).get("tv_id") or "").strip()

    

        if not tv_id:

    

            return {"error": "tv_id required"}

    

        ip = ""

    

        try:

    

            ip = request.client.host if request and request.client else ""

    

        except Exception:

    

            pass

    

        _lane_raw = (payload or {}).get("lane_id") if (payload or {}).get("lane_id") is not None else (payload or {}).get("lane")
        _lane_val = int(_lane_raw) if _lane_raw is not None and str(_lane_raw).isdigit() else None
        return android_tv_mgr.heartbeat(
            tv_id,
            url=str((payload or {}).get("url") or ""),
            ua=str((payload or {}).get("ua") or ""),
            ip=ip,
            lane=_lane_val,
            model=str((payload or {}).get("model") or ""),
            android=str((payload or {}).get("android") or ""),
            role=str((payload or {}).get("role") or ""),
            fps=(int(payload["fps"]) if str((payload or {}).get("fps", "")).isdigit() else None),
            gpu_level=(int(payload["gpu_level"]) if str((payload or {}).get("gpu_level", "")).isdigit() else None),
            ram_mb=(int(payload["ram_mb"]) if str((payload or {}).get("ram_mb", "")).isdigit() else None),
        )

    

    

    

    @app.post("/api/android-tv/{tv_id}/bind")
    async def api_android_tv_bind(tv_id: str, payload: Dict[str, Any] = Body(default={}), request: Request = None):
        lane_val = (payload or {}).get("lane")
        ip_val = str((payload or {}).get("ip") or "").strip()
        rec = android_tv_mgr.bind_lane(
            tv_id,
            lane=lane_val,
            name=str((payload or {}).get("name") or tv_id),
            ip=ip_val,
        )
        lane_num = rec.get("lane")
        target_ip = (rec.get("ip") or ip_val).strip()
        tv_url = ""
        if lane_num:
            srv_host = ""
            _rport = int((settings_mgr.get().get("networkSettings") or {}).get("restWsPort") or 3000)
            import socket as _sk
            try:
                _s = _sk.socket(_sk.AF_INET, _sk.SOCK_DGRAM)
                _s.connect((target_ip or "192.168.2.1", 80))
                _local_ip = _s.getsockname()[0]
                _s.close()
                if _local_ip and not _local_ip.startswith("127.") and _local_ip != target_ip:
                    _rport = int((settings_mgr.get().get("networkSettings") or {}).get("restWsPort") or 3000)
                    srv_host = f"{_local_ip}:{_rport}"
            except Exception:
                pass
            if not srv_host and request is not None:
                hdr_host = (request.headers.get("host") or "").strip()
                hdr_ip = hdr_host.split(":")[0]
                if hdr_host and not hdr_ip.startswith("127.") and hdr_ip not in ("localhost", "0.0.0.0", target_ip):
                    srv_host = hdr_host
            if not srv_host:
                canon = str((settings_mgr.get().get("networkSettings") or {}).get("canonicalIp") or "192.168.2.99").strip()
                srv_host = f"{canon}:{_rport}"

            tv_url = f"http://{srv_host}/tv/{int(lane_num)}"
            bench = rec.get("bench_report") or {}
            if bench.get("recommended_quality"):
                q = int(bench["recommended_quality"])
                res = str(bench.get("recommended_resolution") or "1920x1080")
                tv_url = f"{tv_url}?kiosk=1&quality={q}&res={res}"

            android_tv_mgr.upsert(tv_id, {"last_url": tv_url})
            android_tv_mgr.queue_command(tv_id, {"cmd": "open_url", "url": tv_url, "lane": int(lane_num)})
            if target_ip:
                try:
                    await android_tv_mgr.open_url(target_ip, tv_url)
                except Exception as _oe:
                    logger.warning("[AndroidTV] auto open_url failed for %s: %s", target_ip, _oe)

        return {**rec, "tv_url": tv_url}

    @app.post("/api/android-tv/{tv_id}/unbind")
    async def api_android_tv_unbind(tv_id: str):
        res = android_tv_mgr.unbind_lane(tv_id)
        if res is None:
            raise HTTPException(status_code=404, detail="Приставка не найдена")
        return {"ok": True, "device": res}

    @app.delete("/api/android-tv/{tv_id}")

    

    async def api_android_tv_delete(tv_id: str):

    

        return {"ok": android_tv_mgr.remove(tv_id)}

    

    

    

    @app.post("/api/android-tv/{tv_id}/command")

    

    async def api_android_tv_command(tv_id: str, payload: Dict[str, Any] = Body(default={})):

    

        tv = android_tv_mgr.get(tv_id)

    

        if not tv:

    

            return {"error": "unknown tv", "tv_id": tv_id}

    

        ip = (payload or {}).get("ip") or tv.get("ip") or ""

    

        if not ip:

    

            return {"error": "no ip for this tv"}

    

        cmd = str((payload or {}).get("cmd") or "").lower()

    

        try:

    

            if cmd == "reboot":     return await android_tv_mgr.reboot(ip)

    

            if cmd == "reload":
                android_tv_mgr.queue_command(tv_id, {"cmd": "reload"})
                return {"ok": True, "queued": True, "msg": "reload queued for next heartbeat"}
            if cmd == "open_url":
                _target_url = str((payload or {}).get("url") or "http://192.168.2.134:3000/tv/1")
                android_tv_mgr.queue_command(tv_id, {"cmd": "open_url", "url": _target_url})
                _adb_res = await android_tv_mgr.open_url(ip, _target_url)
                return {"ok": True, "queued": True, "adb": _adb_res}

    

            if cmd == "wake":       return await android_tv_mgr.wake(ip)

    

            if cmd == "sleep":      return await android_tv_mgr.sleep(ip)

    

            if cmd == "screen_off": return await android_tv_mgr.screen_off(ip)

    

            if cmd == "screen_on":  return await android_tv_mgr.screen_on(ip)

    

            if cmd == "launch_kiosk": return await android_tv_mgr.launch_kiosk(ip)
            if cmd == "setup_autostart": return await android_tv_mgr.setup_autostart(ip)
            if cmd == "optimize_box": return await android_tv_mgr.optimize_box(ip)
            if cmd == "stop_kiosk": return await android_tv_mgr.stop_kiosk(ip)
            if cmd == "home":       return await android_tv_mgr.keyevent(ip, "HOME")
            if cmd == "dpad_up":    return await android_tv_mgr.keyevent(ip, "DPAD_UP")
            if cmd == "dpad_down":  return await android_tv_mgr.keyevent(ip, "DPAD_DOWN")
            if cmd == "dpad_left":  return await android_tv_mgr.keyevent(ip, "DPAD_LEFT")
            if cmd == "dpad_right": return await android_tv_mgr.keyevent(ip, "DPAD_RIGHT")
            if cmd == "dpad_ok":    return await android_tv_mgr.keyevent(ip, "DPAD_CENTER")
            if cmd == "menu":       return await android_tv_mgr.keyevent(ip, "MENU")
            if cmd == "vol_up":     return await android_tv_mgr.keyevent(ip, "VOLUME_UP")
            if cmd == "vol_down":   return await android_tv_mgr.keyevent(ip, "VOLUME_DOWN")
            if cmd == "mute":       return await android_tv_mgr.keyevent(ip, "VOLUME_MUTE")

    

            if cmd == "back":       return await android_tv_mgr.keyevent(ip, "BACK")

    

            if cmd == "info":       return {"info": await android_tv_mgr.info(ip)}

    

            return {"error": f"unknown cmd: {cmd}"}

    

        except Exception as _e:

    

            return {"error": str(_e)}

    

    

    

    @app.get("/api/android-tv/{tv_id}/screenshot")

    

    async def api_android_tv_screenshot(tv_id: str):

    

        from fastapi.responses import Response

    

        tv = android_tv_mgr.get(tv_id)

    

        if not tv:

    

            return Response(content=b"unknown tv", status_code=404)

    

        ip = tv.get("ip")

    

        if not ip:

    

            return Response(content=b"no ip", status_code=400)

    

        img = await android_tv_mgr.screencap(ip)

    

        return Response(content=img, media_type="image/png")

    

    

    

    @app.get("/api/system/monitor-v2")
    async def system_monitor_v2():
        try:
            import psutil as _ps
        except ImportError:
            _ps = None
        import time as _t
        import os as _os

        r = {
            "ts": _t.time(),
            "hostname": _platform.node(),
            "platform": _platform.platform(),
            "python": _sys.version.split()[0],
            "uptime_sec": 0, "boot_time": 0,
            "cpu": {"percent": None, "count": None, "freq_mhz": None,
                    "load_avg": None, "per_core": []},
            "mem": {"total": 0, "used": 0, "available": 0, "percent": 0,
                    "swap_total": 0, "swap_used": 0},
            "disk": {"total": 0, "used": 0, "free": 0, "percent": 0},
            "net": {"rx_bytes": 0, "tx_bytes": 0},
            "processes": [],
        }
        if _ps is None:
            r["error"] = "psutil not installed (pip install psutil)"
            return r
        try:
            r["uptime_sec"] = int(_t.time() - _ps.boot_time())
            r["boot_time"] = _ps.boot_time()
            r["cpu"]["percent"] = _ps.cpu_percent(interval=None)
            r["cpu"]["count"] = _ps.cpu_count(logical=True)
            r["cpu"]["per_core"] = _ps.cpu_percent(interval=None, percpu=True)
            try:
                f = _ps.cpu_freq()
                if f: r["cpu"]["freq_mhz"] = round(f.current, 0)
            except Exception: pass
            try:
                if hasattr(_os, "getloadavg"):
                    r["cpu"]["load_avg"] = [round(x, 2) for x in _os.getloadavg()]
            except Exception: pass
            m = _ps.virtual_memory()
            r["mem"] = {"total": m.total, "used": m.used, "available": m.available,
                        "percent": m.percent}
            try:
                s = _ps.swap_memory()
                r["mem"]["swap_total"] = s.total
                r["mem"]["swap_used"] = s.used
            except Exception: pass
            d = _ps.disk_usage("/")
            r["disk"] = {"total": d.total, "used": d.used, "free": d.free,
                         "percent": d.percent}
            n = _ps.net_io_counters()
            r["net"] = {"rx_bytes": n.bytes_recv, "tx_bytes": n.bytes_sent}
            try:
                procs = []
                for p in _ps.process_iter(['pid', 'name', 'cpu_percent', 'memory_info']):
                    try:
                        i = p.info
                        cpu = i.get('cpu_percent') or 0
                        mi = i.get('memory_info')
                        mem_mb = (mi.rss / 1024 / 1024) if mi else 0
                        procs.append({"pid": i['pid'],
                                      "name": (i.get('name') or '?')[:24],
                                      "cpu": round(cpu, 1),
                                      "mem_mb": round(mem_mb, 1)})
                    except Exception: pass
                procs.sort(key=lambda x: x['cpu'], reverse=True)
                r["processes"] = procs[:6]
            except Exception: pass
        except Exception as e:
            r["error"] = str(e)
        return r


    @app.get("/api/system/update-status")
    async def system_update_status():
        """Проверка Git, обновлений, статуса службы и сети."""
        import subprocess, asyncio
        from pathlib import Path as _UP
        repo_dir = "/home/bowling/BoWSys" if _UP("/home/bowling/BoWSys").exists() else "."

        def _run(cmd, timeout=12):
            try:
                p = subprocess.run(cmd, shell=True, cwd=repo_dir, capture_output=True, text=True, timeout=timeout)
                return p.returncode, (p.stdout or "").strip(), (p.stderr or "").strip()
            except Exception as e:
                return 1, "", str(e)

        def _probe():
            _, svc, _ = _run("systemctl is-active bowsys.service", 5)
            _, ips, _ = _run("ip -4 -o addr show | awk '{print $2\": \"$4}'", 5)
            _, gw, _ = _run("ping -c1 -W1 192.168.43.1 >/dev/null 2>&1 && echo OK || echo FAIL", 4)
            _, inet, _ = _run("ping -c1 -W2 8.8.8.8 >/dev/null 2>&1 && echo OK || echo FAIL", 4)
            has_git = _UP(repo_dir, ".git").exists()
            if not has_git:
                return {"ok":True,"service":svc or "unknown","git_initialized":False,
                        "local_commit":"no-git","local_msg":"Git не инициализирован",
                        "remote_commit":"","remote_msg":"","behind":0,"has_updates":True,
                        "interfaces":ips.splitlines(),"lan_gw":gw,"internet":inet}
            rc_f,_,err_f = _run("git fetch origin main", 15)
            _,lh,_ = _run("git rev-parse --short HEAD", 5)
            _,lm,_ = _run("git log -1 --pretty=format:'%s (%ci)'", 5)
            _,rh,_ = _run("git rev-parse --short origin/main", 5)
            _,rm,_ = _run("git log -1 origin/main --pretty=format:'%s (%ci)'", 5)
            _,bs,_ = _run("git rev-list --count HEAD..origin/main", 5)
            behind = int(bs) if bs.isdigit() else 0
            return {"ok":True,"service":svc or "unknown","git_initialized":True,
                    "fetch_ok":rc_f==0,"fetch_error":err_f if rc_f!=0 else "",
                    "local_commit":lh,"local_msg":lm,"remote_commit":rh,"remote_msg":rm,
                    "behind":behind,"has_updates":behind>0,
                    "interfaces":ips.splitlines(),"lan_gw":gw,"internet":inet}
        return await asyncio.to_thread(_probe)

    @app.post("/api/system/git-push")
    async def system_git_push(payload: Dict[str, Any] = Body(default={})):
        """Сборка (если менялся src/), git add -A, git commit и git push origin main."""
        import subprocess, asyncio, datetime as _dt
        from pathlib import Path as _UP
        repo_dir = "/home/bowling/BoWSys" if _UP("/home/bowling/BoWSys").exists() else "."
        raw_msg = str((payload or {}).get("message") or "").strip()
        if not raw_msg:
            raw_msg = f"chore(admin): sync changes ({_dt.datetime.now().strftime('%Y-%m-%d %H:%M')})"
        safe_msg = raw_msg.replace('"', "'").replace("`", "'").replace("$", "")

        def _do_push():
            logs = []
            def step(title, cmd, timeout=120):
                logs.append(f"=== {title} ===")
                pr = subprocess.run(cmd, shell=True, cwd=repo_dir, capture_output=True, text=True, timeout=timeout)
                if pr.stdout:
                    logs.append(pr.stdout.strip())
                if pr.stderr:
                    logs.append(pr.stderr.strip())
                logs.append(f"[exit={pr.returncode}]")
                return pr.returncode == 0

            if not _UP(repo_dir, ".git").exists():
                return {"ok": False, "log": "Ошибка: .git не инициализирован в " + repo_dir}

            st = subprocess.run("git status --porcelain", shell=True, cwd=repo_dir, capture_output=True, text=True)
            changed = (st.stdout or "").strip()
            if changed:
                logs.append("=== Изменённые файлы ===")
                logs.append(changed)
                if "src/" in changed and _UP(repo_dir, "package.json").exists():
                    if not step("npm run build", "npm run build && rm -f dist/assets/*.map", timeout=180):
                        return {"ok": False, "log": "\n".join(logs)}
                step("git add -A", "git add -A", timeout=30)
                step("git commit", f'git commit -m "{safe_msg}"', timeout=30)
            else:
                logs.append("=== Нет новых локальных изменений для коммита ===")

            ok_push = step("git push origin main", "git push origin main", timeout=45)
            return {"ok": ok_push, "log": "\n".join(logs)}

        return await asyncio.to_thread(_do_push)

    @app.post("/api/system/update-run")
    async def system_update_run():
        """git reset --hard origin/main + npm build + restart."""
        import subprocess, asyncio
        from pathlib import Path as _UP
        repo_dir = "/home/bowling/BoWSys" if _UP("/home/bowling/BoWSys").exists() else "."
        def _do():
            logs = []
            def step(title, cmd, timeout=120):
                logs.append(f"=== {title} ===")
                p = subprocess.run(cmd, shell=True, cwd=repo_dir, capture_output=True, text=True, timeout=timeout)
                if p.stdout: logs.append(p.stdout.strip())
                if p.stderr: logs.append(p.stderr.strip())
                logs.append(f"[exit={p.returncode}]")
                return p.returncode == 0
            if not _UP(repo_dir, ".git").exists():
                step("Init Git", "git init && git remote add origin https://github.com/Chemicall2009/BMS_New.git")
            if not step("Fetch & Reset", "mkdir -p /tmp/bowsys_state_keep && cp -a data /tmp/bowsys_state_keep/ 2>/dev/null || true; cp -a registry /tmp/bowsys_state_keep/ 2>/dev/null || true; [ -f server/config.yaml ] && cp -a server/config.yaml /tmp/bowsys_state_keep/config.yaml || true; git fetch origin main && git checkout -B main && git reset --hard origin/main && (cp -rn /tmp/bowsys_state_keep/data/* data/ 2>/dev/null || cp -ru /tmp/bowsys_state_keep/data/* data/ 2>/dev/null || true); (cp -ru /tmp/bowsys_state_keep/registry/* registry/ 2>/dev/null || true); [ -f /tmp/bowsys_state_keep/config.yaml ] && cp -f /tmp/bowsys_state_keep/config.yaml server/config.yaml || true", 45):
                return False, "\n".join(logs)
            if not step("Build", "npm run build", 120):
                return False, "\n".join(logs)
            logs.append("=== Перезапуск через 1.5 сек ===")
            return True, "\n".join(logs)
        ok, log = await asyncio.to_thread(_do)
        if ok:
            async def _restart():
                await asyncio.sleep(1.5)
                subprocess.Popen("sudo systemctl restart bowsys.service", shell=True)
            asyncio.create_task(_restart())
        return {"ok": ok, "restarting": ok, "log": log}


    @app.post("/api/system/logs/push-git")
    async def system_logs_push_git(payload: Dict[str, Any] = Body(default={})):
        """Сохраняет срез логов с комментарием в docs/logs_archive/ и отправляет в Git."""
        import subprocess, asyncio, datetime as _dt
        from pathlib import Path as _LP

        repo_dir = _LP("/home/rog/BoWSys") if _LP("/home/rog/BoWSys").exists() else _LP(".")
        comment = str((payload or {}).get("comment") or "").strip() or "Без комментария"
        lines_data = (payload or {}).get("lines")

        if not isinstance(lines_data, list) or not lines_data:
            log_file = repo_dir / "runtime/logs/server.log"
            if log_file.exists():
                lines_data = [l.rstrip() for l in log_file.read_text(encoding="utf-8", errors="replace").splitlines()[-300:]]
            else:
                lines_data = [l.get("line") or l.get("message") or str(l) for l in ring_buffer_handler.get_logs()[-300:]]

        now = _dt.datetime.now()
        stamp = now.strftime("%Y%m%d_%H%M%S")
        archive_dir = repo_dir / "docs/logs_archive"
        archive_dir.mkdir(parents=True, exist_ok=True)
        out_file = archive_dir / f"log_{stamp}.log"

        header = [
            "=== BoWSys Diagnostic Log Snapshot ===",
            f"Timestamp: {now.strftime('%Y-%m-%d %H:%M:%S')}",
            f"Comment: {comment}",
            f"Lines count: {len(lines_data)}",
            "======================================",
            "",
        ]
        out_file.write_text("\n".join(header + [str(x) for x in lines_data]) + "\n", encoding="utf-8")

        safe_msg = f"logs({stamp}): {comment}".replace('"', "'").replace("`", "'").replace("$", "")[:140]
        rel_path = f"docs/logs_archive/log_{stamp}.log"

        def _git_push_log():
            logs = []
            def run_step(title, cmd, timeout=45):
                pr = subprocess.run(cmd, shell=True, cwd=str(repo_dir), capture_output=True, text=True, timeout=timeout)
                logs.append(f"[{title}] exit={pr.returncode}")
                if pr.stdout.strip():
                    logs.append(pr.stdout.strip())
                if pr.stderr.strip():
                    logs.append(pr.stderr.strip())
                return pr.returncode == 0

            if not (repo_dir / ".git").exists():
                return {"ok": False, "error": "Git-репозиторий не инициализирован", "log": ""}

            if not run_step("git add", f'git add -f "{rel_path}"'):
                return {"ok": False, "error": "Ошибка git add", "log": "\n".join(logs)}
            if not run_step("git commit", f'git commit -m "{safe_msg}"'):
                return {"ok": False, "error": "Ошибка git commit", "log": "\n".join(logs)}
            if not run_step("git push", "git push origin main"):
                return {"ok": False, "error": "Ошибка git push origin main", "log": "\n".join(logs)}
            return {"ok": True, "file": rel_path, "commit_msg": safe_msg, "log": "\n".join(logs)}

        return await asyncio.to_thread(_git_push_log)

    @app.get("/api/system/logs")
    async def system_logs(lines: int = 30):
        from pathlib import Path as _P
        p = _P("runtime/logs/server.log")
        if not p.exists():
            return {"lines": [], "path": str(p)}
        try:
            with open(p, "r", encoding="utf-8", errors="replace") as f:
                content = f.readlines()
            return {"lines": [l.rstrip() for l in content[-max(1, min(500, lines)):]],
                    "path": str(p)}
        except Exception as e:
            return {"lines": [], "error": str(e)}

    @app.post("/api/system/power")
    async def system_power(payload: Dict[str, Any] = Body(default={})):
        action = str(payload.get("action", "")).lower()
        if action not in ("reboot", "shutdown", "restart-bowsys"):
            raise HTTPException(400, "action must be reboot|shutdown|restart-bowsys")
        import subprocess as _sp
        cmd = {
            "reboot": ["sudo", "-n", "systemctl", "reboot"],
            "shutdown": ["sudo", "-n", "systemctl", "poweroff"],
            "restart-bowsys": ["sudo", "-n", "systemctl", "restart", "bowsys.service"],
        }[action]
        try:
            _sp.Popen(cmd, stdout=_sp.DEVNULL, stderr=_sp.DEVNULL,
                      start_new_session=True)
            logger.warning("[SYS] power action=%s scheduled", action)
            return {"ok": True, "action": action,
                    "note": "system will act in ~2 sec"}
        except Exception as e:
            raise HTTPException(500, str(e))


    # ═══════ v5.10.0: Polarity calibration ═══════
    @app.post("/api/debug/lanes/{lane_id}/polarity-calibrate")
    async def polarity_calibrate(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        """Читает RAW GPIO с FBox и предлагает полярность.

        Логика:
        - raw=HIGH (1) → idle=HIGH → active=LOW → рекомендую polarity=LOW
        - raw=LOW (0)  → idle=LOW  → active=HIGH → рекомендую polarity=HIGH
        """
        import asyncio as _asyncio
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if not ip:
            raise HTTPException(404, "FBox IP not found")

        # Отправить GET_PINS
        udp_sender.get_pins(ip)
        await _asyncio.sleep(1.5)

        # Найти последний PINS в логе (или через WS)
        # Проще — читаем последний PINS из runtime/logs/server.log
        from pathlib import Path as _P
        log_path = _P("runtime/logs/server.log")
        if not log_path.exists():
            raise HTTPException(500, "no log file")

        raw = {}
        try:
            with open(log_path, "r", encoding="utf-8", errors="replace") as f:
                lines = f.readlines()[-200:]  # последние 200 строк
            for line in reversed(lines):
                if "PINS:" in line:
                    # Парсим PINS:bd1=1:bd2=0:...:raw_bd1=1:...
                    for pair in line.split("PINS:")[1].split(":"):
                        if "=" in pair:
                            k, v = pair.strip().split("=", 1)
                            raw[k.strip()] = v.strip()
                    break
        except Exception as e:
            raise HTTPException(500, f"parse error: {e}")

        if not raw:
            raise HTTPException(503, "no PINS response from FBox — check HB")
        if "raw_bd1" not in raw:
            raise HTTPException(501,
                "raw_bd1 not in PINS — нужна прошивка 6.5.1+. "
                f"Текущий PINS: {raw}")

        # Вычислить рекомендации
        rec = {}
        for key, raw_key in (("bd1", "raw_bd1"), ("bd2", "raw_bd2"),
                              ("fol", "raw_fol"), ("2nd", "raw_2nd")):
            if raw_key in raw:
                idle_level = "HIGH" if raw[raw_key] == "1" else "LOW"
                active_level = "low" if idle_level == "HIGH" else "high"
                rec[key] = {
                    "raw": int(raw[raw_key]),
                    "idle_level": idle_level,
                    "recommended_polarity": active_level,
                    "current_polarity": (settings_mgr.get()
                        .get("gameSettings", {}).get("sensorPolarity", {}).get(key, "?")),
                }

        # Предупреждения
        warnings = []
        for key, r in rec.items():
            if r["recommended_polarity"] != r["current_polarity"]:
                warnings.append(
                    f"{key.upper()}: recommended={r['recommended_polarity']} "
                    f"(idle={r['idle_level']}), current={r['current_polarity']}"
                )

        # Проверка что все в покое
        if all(r["raw"] == 1 for r in rec.values() if r["idle_level"] == "HIGH"):
            pass  # ok для high-idle датчиков
        elif all(r["raw"] == 0 for r in rec.values() if r["idle_level"] == "LOW"):
            pass  # ok для low-idle датчиков

        return {
            "ok": True,
            "lane_id": lane_id,
            "ip": ip,
            "raw_pins": raw,
            "recommendations": rec,
            "warnings": warnings,
            "note": "Убедитесь что на дорожке нет шара и рук перед калибровкой",
        }

    @app.post("/api/debug/lanes/{lane_id}/polarity-apply")
    async def polarity_apply(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        """Применяет полярности (сохраняет в settings + SET_POLARITY на FBox)."""
        pol = payload.get("polarity")
        if not isinstance(pol, dict):
            raise HTTPException(400, "polarity dict required")
        for k in ("bd1", "bd2", "fol", "2nd"):
            if k in pol and pol[k] not in ("high", "low"):
                raise HTTPException(400, f"invalid {k}: {pol[k]}")
        cur = dict(settings_mgr.get().get("gameSettings", {}).get("sensorPolarity", {}) or {})
        cur.update({k: v for k, v in pol.items() if v in ("high", "low")})
        settings_mgr.update({"gameSettings": {"sensorPolarity": cur}})
        n = registry_mgr.apply_sensor_polarity(udp_sender, settings_mgr)
        logger.info("[POLARITY-CAL] applied: %s → %d device(s)", cur, n)
        return {"ok": True, "sensorPolarity": cur, "devices_updated": n}


    # ═══════ v5.11.2: Rake indicator test mode ═══════
    @app.post("/api/debug/lanes/{lane_id}/rake-indicator-toggle")
    async def rake_indicator_toggle(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        """Включает _force_rake_indicator на N секунд для теста TV."""
        import asyncio as _asyncio
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        duration_sec = int(payload.get("duration_sec", 30) or 30)
        duration_sec = max(5, min(300, duration_sec))
        enable = bool(payload.get("enable", True))

        if not enable:
            lane.pop("_force_rake_indicator", None)
            lane.pop("_force_rake_until", None)
            await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": _lane_camel({**lane, "id": lane_id})})
            return {"ok": True, "lane_id": lane_id, "forced": False}

        lane["_force_rake_indicator"] = True
        lane["_force_rake_until"] = time.time() + duration_sec
        await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": _lane_camel({**lane, "id": lane_id})})
        logger.info("[RAKE-TEST] lane %d: forced for %ds", lane_id, duration_sec)

        # Автосброс
        async def _auto_off(lid: int, until: float):
            await _asyncio.sleep(duration_sec + 0.5)
            _l = state_mgr.lanes.get(lid)
            if _l and _l.get("_force_rake_until") == until:
                _l.pop("_force_rake_indicator", None)
                _l.pop("_force_rake_until", None)
                try:
                    await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lid, "lane": _lane_camel({**_l, "id": lid})})
                except Exception:
                    pass

        _asyncio.create_task(_auto_off(lane_id, lane["_force_rake_until"]))
        return {"ok": True, "lane_id": lane_id, "forced": True,
                "duration_sec": duration_sec, "until": lane["_force_rake_until"]}
    @app.get("/api/version")
    async def get_version():
        import sys, platform
        return {
            "server": SERVER_VERSION,
            "fbox_min": FBOX_MIN_VERSION,
            "admin": SERVER_VERSION,
            "python": sys.version.split()[0],
            "platform": platform.platform(),
        }

    @app.get("/api/health")
    async def health_check(
        state_mgr: StateManager = Depends(get_state_mgr),
        ws_hub: WebSocketHub = Depends(get_ws_hub)
    ):
        return {
            "status": "ok",
            "version": SERVER_VERSION,
            "timestamp": int(time.time()),
            "lanes_count": len(state_mgr.lanes),
            "ws_subscribers": len(ws_hub.subscribers)
        }

    @app.get("/api/lanes")
    async def get_lanes(state_mgr: StateManager = Depends(get_state_mgr)):
        # BoWSys: use _lane_camel so theme from registry is injected
        _out = []
        for k, l in state_mgr.lanes.items():
            _l = {**l, "id": int(k)}
            _lc = _lane_camel(_l)
            _lc["id"] = int(k)
            _out.append(_lc)
        return {"lanes": _out}

    @app.get("/api/lanes/{lane_id}")
    async def get_lane(lane_id: int, state_mgr: StateManager = Depends(get_state_mgr)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(status_code=404, detail=f"Lane {lane_id} not found")
        return {"lane": {**lane_to_camel(lane), "id": lane_id}}

    # ──────────────────────────────────────────────────────────────────
    # Preflight — проверка кегль при старте новой игры
    # ──────────────────────────────────────────────────────────────────
    async def _run_preflight(lane_id: int) -> Dict[str, Any]:
        """PREFLIGHT_V6_EXACT_RULES:
        Правила подготовки дорожки перед стартом новой игры/турнира:
          1. 2ND == False и 10 кеглей -> SKIP (дорожка готова).
          2. 2ND == True  и 10 кеглей -> HALF_CYCLE (переводим шасси в 1-й бросок, не сметая 10 кеглей).
          3. 2ND == False и <10 кеглей -> CYCLE + пауза 2600мс + STRIKE_PULSE (LAMP), чтобы выставить 10 кеглей
             сразу в 1-й бросок без перехода шасси в 2ND (на табло страйк НЕ учитывается).
          4. 2ND == True  и <10 кеглей -> обычный полный CYCLE (завершает 2-й бросок -> 10 кеглей, 1-й бросок).
        На время работы оборудования на ТВ-табло выводится заметное оповещение: НЕ БРОСАТЬ ШАР!
        """
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            return {"ok": False, "error": "lane not found"}

        gs = (settings_mgr.get() or {}).get("gameSettings") or {}
        if not bool(gs.get("preflightEnabled", True)):
            logger.info("[Preflight v6] lane=%d: disabled (preflightEnabled=False)", lane_id)
            return {"ok": True, "skipped": True, "reason": "preflight_disabled"}

        if not bool(gs.get("rakeControlEnabled", True)):
            logger.info("[Preflight v6] lane=%d: disabled (rakeControlEnabled=False)", lane_id)
            return {"ok": True, "skipped": True, "reason": "rake_control_off"}

        ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if not ip:
            logger.warning("[Preflight v6] lane=%d: FBox IP not found", lane_id)
            return {"ok": False, "error": "fbox_not_found"}

        pulse_cycle = int(gs.get("pulseCycleMs") or pulse_ms(settings_mgr, "cycle") or 700)
        pulse_half = int(gs.get("pulseHalfCycleMs") or pulse_ms(settings_mgr, "half") or 700)
        pulse_strike = int(gs.get("pulseStrikeMs") or pulse_ms(settings_mgr, "strike") or 700)
        mod_wait_ms = int(gs.get("strikeModifierWindowMs", 2600) or 2600)
        full_cycle_s = float(gs.get("preflightCycleWaitSec", 5.0) or 5.0)

        async def _notify_tv_busy(busy: bool, text: str = "⚠️ ПОДГОТОВКА ДОРОЖКИ — НЕ БРОСАТЬ ШАР!", dur_ms: int = 9000):
            try:
                if busy:
                    lane["equipment_busy"] = True
                    lane["equipment_busy_text"] = text
                    lane["_force_rake_indicator"] = True
                    lane["rake_busy"] = True
                    lane["event_banner"] = {
                        "type": "EQUIPMENT_BUSY",
                        "title": "ПОДГОТОВКА ДОРОЖКИ",
                        "message": text,
                        "triggered_at": time.time(),
                        "payload": {"do_not_throw": True, "text": text, "dur_ms": dur_ms},
                    }
                    try:
                        from server.modules.tv_message_bus import tv_bus as _tvb
                        _tvb.send(lane_id, "equipment_busy", text, duration_ms=dur_ms, style="warning")
                    except Exception:
                        pass
                    await ws_hub.broadcast_to_lane(lane_id, "TV_MESSAGE", {
                        "lane_id": lane_id,
                        "kind": "equipment_busy",
                        "content": text,
                        "style": "warning",
                        "ts": time.time(),
                        "duration_ms": dur_ms,
                    })
                else:
                    lane.pop("equipment_busy", None)
                    lane.pop("equipment_busy_text", None)
                    lane.pop("_force_rake_indicator", None)
                    lane["rake_busy"] = False
                    if (lane.get("event_banner") or {}).get("type") == "EQUIPMENT_BUSY":
                        lane.pop("event_banner", None)
                    await ws_hub.broadcast_to_lane(lane_id, "TV_MESSAGE_CLEAR", {
                        "lane_id": lane_id,
                        "kind": "equipment_busy",
                    })
                await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": _lane_camel({**lane, "id": lane_id})})
            except Exception as _tve:
                logger.debug("[Preflight v6] TV notify error: %s", _tve)

        async def _refresh_2nd() -> tuple:
            t_req = time.time()
            udp_sender.get_pins(ip)
            for _ in range(15):
                await asyncio.sleep(0.1)
                if float(lane.get("_pins_last_ack_at") or 0) >= t_req:
                    return True, bool(lane.get("pinsetter_2nd", False))
            dev_key = registry_mgr.resolve_device_key(lane_id)
            dev = (registry_mgr.devices.get(dev_key) if dev_key else None) or {}
            inp = dev.get("inputs") or {}
            fallback_2nd = bool(lane.get("pinsetter_2nd", False) or inp.get("2ND") or inp.get("2nd"))
            return False, fallback_2nd

        async def _check_10_pins() -> tuple:
            if camera_client is None or getattr(camera_client, "mode", "classic") == "mock":
                return False, None, False
            try:
                st = await asyncio.wait_for(camera_client.get_standing_pins(lane_id), timeout=5.0)
                if isinstance(st, list):
                    norm = sorted(set(int(x) for x in st))
                    return True, norm, (norm == list(range(1, 11)))
            except Exception as ce:
                logger.warning("[Preflight v6] lane=%d camera check error: %s", lane_id, ce)
            return False, None, False

        lane["preflight"] = {"running": True, "started_at": time.time()}
        await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": _lane_camel({**lane, "id": lane_id})})

        try:
            # Выдержка 250–350мс после POWER_ON (т.к. при выключенном пинспоттере 2ND всегда LOW)
            dev_key = registry_mgr.resolve_device_key(lane_id)
            dev_info = (registry_mgr.devices.get(dev_key) if dev_key else None) or {}
            relays_info = dev_info.get("relays") or {}
            pwr_is_on = bool(relays_info.get("PWR") or relays_info.get("pwr"))
            if not pwr_is_on:
                logger.info("[Preflight v6] lane=%d: PWR was OFF — sending POWER_ON and waiting 350ms", lane_id)
                udp_sender.power_on(ip)
                await asyncio.sleep(0.35)
            else:
                started_ago = time.time() - float(lane.get("_start_time") or 0)
                if 0 <= started_ago < 0.25:
                    await asyncio.sleep(0.25 - started_ago)

            pins_ok, is_2nd_before = await _refresh_2nd()
            cam_ok, standing_before, is_10_before = await _check_10_pins()

            logger.info(
                "[Preflight v6] lane=%d initial: pins_ok=%s is_2nd=%s cam_ok=%s standing=%s",
                lane_id, pins_ok, is_2nd_before, cam_ok,
                len(standing_before) if standing_before is not None else None
            )

            # Случай 0: 2ND == False и стоят 10 кеглей -> ничего делать не нужно
            if (not is_2nd_before) and cam_ok and is_10_before:
                res = {
                    "running": False,
                    "ok": True,
                    "all_standing": True,
                    "was_2nd": False,
                    "is_2nd_after": False,
                    "standing": standing_before,
                    "action": "skip_ready_10_pins_and_1st_ball",
                    "at": time.time(),
                }
                lane["preflight"] = res
                lane["pinsetter_2nd"] = False
                await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": _lane_camel({**lane, "id": lane_id})})
                return res

            # Оборудование будет двигаться — включаем предупреждение на ТВ!
            wait_total_ms = int((full_cycle_s + (mod_wait_ms / 1000.0 if not is_2nd_before else 0)) * 1000) + 1500
            await _notify_tv_busy(
                True,
                "⚠️ ОБОРУДОВАНИЕ РАБОТАЕТ — ПОДГОТОВКА ДОРОЖКИ, НЕ БРОСАТЬ ШАР!",
                dur_ms=wait_total_ms,
            )

            try:
                action = "none"
                if is_2nd_before and cam_ok and is_10_before:
                    # Правило 1: стоят 10 кеглей и сигнал 2ND -> CYCLE + окно модификатора (1500-2800мс) + MOD_1_2
                    action = "cycle_plus_mod12_2nd_with_10_pins"
                    win_ms = max(1500, min(2800, int(mod_wait_ms or 2400)))
                    logger.info(
                        "[Preflight v6] lane=%d: 10 pins + 2ND=True -> CYCLE(%d) + %dms + MOD_1_2(%d)",
                        lane_id, pulse_cycle, win_ms, pulse_half
                    )
                    udp_sender.cycle(ip, pulse_cycle)
                    await asyncio.sleep(win_ms / 1000.0)
                    udp_sender.mod_1_2(ip, pulse_half)
                    await asyncio.sleep(max(1.5, full_cycle_s - (win_ms / 1000.0)))

                elif (not is_2nd_before) and ((not cam_ok) or (not is_10_before)):
                    # Правило 2: стоят НЕ 10 кеглей (или камера недоступна) и сигнал НЕ 2ND
                    # -> CYCLE + пауза mod_wait_ms + STRIKE_PULSE (LAMP), чтобы выставить 10 кеглей в 1-й бросок
                    action = "cycle_plus_lamp_1st_not_10_pins"
                    logger.info(
                        "[Preflight v6] lane=%d: <10 pins + 2ND=False -> CYCLE(%d) + %dms + STRIKE_PULSE/LAMP(%d)",
                        lane_id, pulse_cycle, mod_wait_ms, pulse_strike
                    )
                    udp_sender.cycle(ip, pulse_cycle)
                    await asyncio.sleep(mod_wait_ms / 1000.0)
                    udp_sender.strike_pulse(ip, pulse_strike)
                    await asyncio.sleep(max(1.0, full_cycle_s - (mod_wait_ms / 1000.0)))
                else:
                    # Правило 3: стоят НЕ 10 кеглей (или камера офлайн) и сигнал 2ND -> обычный полный CYCLE
                    action = "full_cycle_2nd_not_10_pins"
                    logger.info("[Preflight v6] lane=%d: <10 pins + 2ND=True -> full CYCLE(%d)", lane_id, pulse_cycle)
                    udp_sender.cycle(ip, pulse_cycle)
                    await asyncio.sleep(full_cycle_s)

                # Контрольная проверка после цикла
                _, is_2nd_after = await _refresh_2nd()
                cam_ok_after, standing_after, is_10_after = await _check_10_pins()

                # Если после первой попытки 2ND всё ещё True (кроме 10 кеглей + MOD_1_2) — добиваем полным CYCLE
                if is_2nd_after and action != "cycle_plus_mod12_2nd_with_10_pins":
                    logger.warning("[Preflight v6] lane=%d: 2ND still True after %s — fallback full CYCLE", lane_id, action)
                    udp_sender.cycle(ip, pulse_cycle)
                    await asyncio.sleep(full_cycle_s)
                    _, is_2nd_after = await _refresh_2nd()
                    cam_ok_after, standing_after, is_10_after = await _check_10_pins()
                    action += "+fallback_cycle"

                lane["pinsetter_2nd"] = bool(is_2nd_after)
                lane["standing_pins"] = list(range(1, 11))
                res = {
                    "running": False,
                    "ok": not is_2nd_after,
                    "all_standing": is_10_after if cam_ok_after else None,
                    "was_2nd": is_2nd_before,
                    "is_2nd_after": is_2nd_after,
                    "standing": standing_after,
                    "action": action,
                    "at": time.time(),
                }
                lane["preflight"] = res
                logger.info(
                    "[Preflight v6] lane=%d DONE: action=%s is_2nd_after=%s standing=%s",
                    lane_id, action, is_2nd_after, standing_after
                )
                return res
            finally:
                await _notify_tv_busy(False)

        except Exception as e:
            lane["preflight"] = {"running": False, "ok": False, "error": str(e), "at": time.time()}
            logger.warning("[Preflight v6] lane=%d exception: %s", lane_id, e)
            return {"ok": False, "error": str(e)}
    @app.get("/api/lanes/{lane_id}/timing")
    async def get_lane_timing(lane_id: int):
        """BoWSys: тайминги для визуализации в Equipment/Overview."""
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        gs = settings_mgr.get().get("gameSettings") or {}
        return {
            "lane_id": lane_id,
            "shot_state": lane.get("shot_state", "IDLE"),
            "spd_cms": lane.get("spd_cms", 0) or 0,
            "to_pins_ms": lane.get("to_pins_ms", 0) or 0,
            "cycle_sent_at": lane.get("_cycle_sent_at"),
            "last_snapshot_at": lane.get("_last_snapshot_at"),
            "timers": {
                "postImpactMs": int(gs.get("postImpactMs", 2600)),
                "guardDownDelayMs": int(gs.get("guardDownDelayMs", 1300)),
                "strikeModifierWindowMs": int(gs.get("strikeModifierWindowMs", 2600)),
            },
        }

    @app.post("/api/lanes/{lane_id}/sound")
    async def lane_set_sound(lane_id: int, payload: Dict[str, Any] = Body(default={}),
                             state_mgr: StateManager = Depends(get_state_mgr), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        if "enabled" in payload:
            lane["sound_enabled"] = bool(payload["enabled"])
        if "volume" in payload:
            try:
                lane["sound_volume"] = max(0, min(100, int(payload["volume"])))
            except Exception:
                pass
        try: state_mgr._persist()
        except Exception: pass
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        return {
            "success": True,
            "soundEnabled": lane.get("sound_enabled", True),
            "soundVolume": lane.get("sound_volume", 60),
        }

    @app.post("/api/lanes/{lane_id}/test_sound")
    async def lane_test_sound(lane_id: int, payload: Dict[str, Any] = Body(default={}),
                              state_mgr: StateManager = Depends(get_state_mgr),
                              ws_hub: WebSocketHub = Depends(get_ws_hub)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        theme = str(payload.get("theme") or lane.get("theme") or (settings_mgr.get().get("tvSettings") or {}).get("themeId") or "modern-dark")
        volume = int(payload.get("volume", 75) or 75)
        quality = int(payload.get("quality", 3) or 3)
        ev_payload = {
            "lane_id": lane_id, "theme": theme,
            "volume": max(0, min(100, volume)),
            "quality": max(1, min(4, quality)),
            "ts": time.time(),
        }
        try:
            from server.modules.tv_message_bus import tv_bus as _tvb_snd
            _tvb_snd.send(lane_id, "test_sound", json.dumps(ev_payload), duration_ms=4500, style="celebration")
        except Exception:
            pass
        await ws_hub.broadcast_to_lane(lane_id, "TEST_SOUND", ev_payload)
        await ws_hub.broadcast("TEST_SOUND", ev_payload)
        logger.info("[SOUND] TEST_SOUND sent to TV lane %d (theme=%s vol=%d q=%d)", lane_id, theme, volume, quality)
        return {"ok": True, "lane_id": lane_id, "theme": theme}

    @app.post("/api/lanes/{lane_id}/special-mode")
    async def set_lane_special_mode(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        """Режимы lane_vs_lane и elimination на лету."""
        lane = state_mgr.lanes.get(lane_id)
        if not lane: raise HTTPException(404, "Lane not found")
        nm = str(payload.get("mode") or "time").strip()

        if nm == "lane_vs_lane":
            tid = int(payload.get("target_lane_id") or payload.get("targetLaneId") or 0)
            if not tid or tid == lane_id or tid not in state_mgr.lanes:
                raise HTTPException(400, "Укажите корректную дорожку-соперника")
            vsc = "avg" if str(payload.get("vs_scoring") or payload.get("vsScoring") or "sum") == "avg" else "sum"
            bid = f"battle-{min(lane_id,tid)}-{max(lane_id,tid)}-{int(time.time())}"
            pair = [lane_id, tid]
            # Освобождаем прежних соперников, если одна из дорожек уже была в другой дуэли
            for lid in pair:
                prev_vs = state_mgr.lanes[lid].get("vs_lanes") or []
                for old_id in prev_vs:
                    if old_id not in pair and old_id in state_mgr.lanes:
                        oln = state_mgr.lanes[old_id]
                        if oln.get("mode") == "lane_vs_lane":
                            oln["mode"] = "time"; oln.pop("battle_id", None); oln.pop("vs_lanes", None)
                            await ws_hub.broadcast("STATUS", {"lane_id": old_id, "lane": lane_to_camel(oln)})
            for lid in pair:
                ln = state_mgr.lanes[lid]
                ln["mode"] = "lane_vs_lane"; ln["battle_id"] = bid
                ln["vs_lanes"] = pair; ln["vs_scoring"] = vsc
                ln["team_name"] = str(payload.get(f"team_{lid}") or f"Дорожка {lid}")
                await ws_hub.broadcast("STATUS", {"lane_id": lid, "lane": lane_to_camel(ln)})
            try: state_mgr._persist()
            except Exception: pass
            return {"ok": True, "mode": "lane_vs_lane", "battleId": bid, "vsLanes": pair, "vsScoring": vsc}

        if nm == "elimination":
            rule = "lives" if str(payload.get("elimination_rule") or payload.get("eliminationRule") or "knockout") == "lives" else "knockout"
            lane["mode"] = "elimination"; lane["elimination_rule"] = rule
            lane.pop("battle_id", None); lane.pop("vs_lanes", None)
            for pl in (lane.get("players") or []):
                if isinstance(pl, dict):
                    pl["eliminated"] = False; pl["eliminated_frame"] = None
                    pl["place"] = None; pl["lives"] = 3 if rule == "lives" else None
            try: state_mgr._persist()
            except Exception: pass
            await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane_to_camel(lane)})
            return {"ok": True, "mode": "elimination", "eliminationRule": rule}

        old_vs = lane.get("vs_lanes") or []
        lane["mode"] = "time"
        lane.pop("battle_id", None); lane.pop("vs_lanes", None)
        for pl in (lane.get("players") or []):
            if isinstance(pl, dict):
                pl["eliminated"] = False; pl["eliminated_frame"] = None
                pl["place"] = None; pl["lives"] = None
        for oid in old_vs:
            if oid != lane_id and oid in state_mgr.lanes:
                oln = state_mgr.lanes[oid]
                if oln.get("mode") == "lane_vs_lane":
                    oln["mode"] = "time"; oln.pop("battle_id", None); oln.pop("vs_lanes", None)
                    await ws_hub.broadcast("STATUS", {"lane_id": oid, "lane": lane_to_camel(oln)})
        try: state_mgr._persist()
        except Exception: pass
        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane_to_camel(lane)})
        return {"ok": True, "mode": "time"}


    @app.post("/api/lanes/{lane_id}/tone")
    async def set_lane_tone(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        """BoWSys: сменить tone (standard/kids/adult) на лету."""
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        tone = str(payload.get("tone", "")).lower().strip()
        if tone not in ("standard", "kids", "adult"):
            raise HTTPException(400, f"tone must be standard|kids|adult, got {tone!r}")
        old = lane.get("tone", "standard")
        if tone == "adult":
            expected = str((settings_mgr.get().get("gameSettings") or {}).get("adultPassword") or "boss1")
            if str(payload.get("password", "")) != expected:
                logger.warning("Lane %d: adult mode rejected — wrong password", lane_id)
                raise HTTPException(403, "Неверный пароль для режима 18+")
            lane["adult_unlocked_at"] = time.time()
        else:
            lane.pop("adult_unlocked_at", None)
        lane["tone"] = tone
        logger.info("Lane %d: tone changed %s -> %s", lane_id, old, tone)
        try:
            await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": _lane_camel({**lane, "id": lane_id})})
        except Exception:
            pass
        return {"success": True, "lane_id": lane_id, "tone": tone, "previous": old}

    @app.post("/api/lanes/{lane_id}/preflight")
    async def preflight_lane(lane_id: int):
        return await _run_preflight(lane_id)

    @app.post("/api/lanes/{lane_id}/start")
    async def start_game(
        lane_id: int,
        payload: Dict[str, Any] = Body(default={}),
        state_mgr: StateManager = Depends(get_state_mgr),
        registry_mgr: RegistryManager = Depends(get_registry_mgr),
        udp_sender: UDPSender = Depends(get_udp_sender),
        ws_hub: WebSocketHub = Depends(get_ws_hub)
    ):
        # ★ Нормализация players: payload может содержать Dict или str
        raw_players = payload.get("players", ["Игрок 1"])
        if not isinstance(raw_players, list):
            raw_players = [raw_players]
        players = []
        for p in raw_players:
            if isinstance(p, dict):
                players.append(str(p.get("name") or "Игрок"))
            elif p is None:
                players.append("Игрок")
            else:
                players.append(str(p))
        duration = payload.get("duration", 60)
        tariff = payload.get("tariff")
        payment_type = payload.get("payment_type", "prepaid")
        mode = payload.get("mode", "time")
        games = int(payload.get("games", 0))
        tone = str(payload.get("tone", "standard") or "standard").lower().strip()
        if tone == "adult":
            lane_before = state_mgr.lanes.get(lane_id) or {}
            unlocked = (time.time() - float(lane_before.get("adult_unlocked_at") or 0)) < 300
            expected = str((settings_mgr.get().get("gameSettings") or {}).get("adultPassword") or "boss1")
            if not unlocked and str(payload.get("adult_password", "")) != expected:
                raise HTTPException(403, "Режим 18+ требует пароль")
            state_mgr.lanes.setdefault(lane_id, {})["adult_unlocked_at"] = time.time()

        battle_id = payload.get("battle_id") or payload.get("battleId")
        vs_lanes = payload.get("vs_lanes") or payload.get("vsLanes") or []
        vs_scoring = str(payload.get("vs_scoring") or payload.get("vsScoring") or "sum")
        team_name = payload.get("team_name") or payload.get("teamName")
        elimination_rule = str(payload.get("elimination_rule") or payload.get("eliminationRule") or "knockout")
        if mode == "lane_vs_lane" and isinstance(vs_lanes, list) and len(vs_lanes) >= 2 and not battle_id:
            battle_id = f"battle-{'-'.join(str(x) for x in sorted(set(int(y) for y in vs_lanes)))}-{int(time.time())}"
        state_mgr.start_game(
            lane_id, players, duration, tariff, payment_type,
            mode=mode, games=games, tone=tone,
            battle_id=battle_id, vs_lanes=vs_lanes, vs_scoring=vs_scoring,
            team_name=team_name, elimination_rule=elimination_rule,
        )
        try:
            price = float((tariff or {}).get("price", 0)) * int(duration) / 60.0
            if price > 0:
                stats_mgr.record_game_start(price, (tariff or {}).get("name", ""))
                await ws_hub.broadcast("STATS_UPDATE", {"stats": stats_mgr.get()})
        except Exception:
            pass
        fbox_ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        # POWER_ON_LOG_V1
        if fbox_ip:
            # Всегда отправляем POWER_ON при старте новой игры и сбрасываем кэш PWR,
            # чтобы не попасть в окно после недавнего POWER_OFF
            try:
                _dev = registry_mgr.get_device(f"fbox_lane{lane_id}")
                if isinstance(_dev, dict) and isinstance(_dev.get("relays"), dict):
                    _dev["relays"]["PWR"] = 0
            except Exception:
                pass
            logger.info("[start_game] lane=%d: sending unconditional POWER_ON to %s", lane_id, fbox_ip)
            udp_sender.power_on(fbox_ip)
            await asyncio.sleep(0.35)
        # Помечаем дорожку как занятую и запускаем _run_preflight ДО показа приветственного экрана,
        # чтобы баннер "ПОДГОТОВКА ДОРОЖКИ — НЕ БРОСАТЬ ШАР!" не перекрывался экраном "Добро пожаловать!"
        try:
            await ws_hub.broadcast("STATUS", _lane_payload(lane_id, state_mgr.lanes[lane_id]))
        except Exception:
            pass
        try:
            if bool((settings_mgr.get().get("gameSettings") or {}).get("preflightEnabled", True)):
                await _run_preflight(lane_id)
        except Exception as e:
            logger.warning("Lane %d: preflight skipped: %s", lane_id, e)

        lane = state_mgr.lanes[lane_id]
        lane.pop("adult_unlocked_at", None)
        lane["game_over"] = False
        lane["intermission_started_at"] = 0
        lane.pop("game_results", None)
        lane.pop("tournament_ranking", None)
        import time as _t
        lane["_last_time_tick"] = _t.time()
        lane["_start_time"] = _t.time()
        lane.pop("_owed_alerted", None)
        lane.pop("expired_at", None)
        logger.info("Lane %d: START duration=%d min, time_left=%d min, tick=%.0f",
                    lane_id, int(duration), int(lane.get("time_left_min", 0)), lane["_last_time_tick"])
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        # WELCOME_SCREEN_V1: broadcast welcome overlay data
        try:
            _wp = [str((p or {}).get("name") or f"Игрок {i+1}")
                   for i, p in enumerate(lane.get("players") or [])]
            _wpayload = {
                "lane_id": lane_id,
                "players": _wp,
                "tariff": {"name": (tariff or {}).get("name") or "Стандарт",
                           "price": (tariff or {}).get("price", 0)},
                "duration": int(duration) if isinstance(duration, (int, float)) else 0,
                "mode": str(mode or "time"),
                "order_id": str(lane.get("order_id") or ""),
            }
            # WELCOME_POLLING_FALLBACK_V1
            lane["welcome_event"] = {"data": _wpayload, "ts": time.time()}
            await ws_hub.broadcast("NEW_GAME_START", _wpayload)
            logger.info("REST: NEW_GAME_START broadcast for lane %d (%d players)",
                        lane_id, len(_wp))
        except Exception as _we:
            logger.warning("NEW_GAME_START broadcast failed: %s", _we)

        logger.info("REST: Started game on lane %d", lane_id)
        return {"success": True, "lane": _lane_camel(lane)}

    @app.post("/api/lanes/{lane_id}/stop")
    async def stop_game(
        lane_id: int,
        state_mgr: StateManager = Depends(get_state_mgr),
        registry_mgr: RegistryManager = Depends(get_registry_mgr),
        udp_sender: UDPSender = Depends(get_udp_sender),
        ws_hub: WebSocketHub = Depends(get_ws_hub)
    ):
        # SHOT_RESET_ON_STOP_V1: очистка shot state
        try:
            _lane_stop = state_mgr.lanes.get(lane_id) or state_mgr.lanes.get(str(lane_id))
            if _lane_stop:
                _lane_stop["shot_state"] = "IDLE"
                _lane_stop["_shot_processing"] = False
                _lane_stop["_shot_now_processing"] = False
                _lane_stop.pop("_suspected_reverse", None)
                _lane_stop.pop("_guard_early_sent", None)
                _lane_stop.pop("_guard_sent_at", None)
                _lane_stop.pop("_shot_now_started_at", None)
                _lane_stop["rake_busy"] = False
                _lane_stop.pop("_force_rake_indicator", None)
                _lane_stop.pop("equipment_busy", None)
        except Exception:
            pass

        # WELCOME_EVENT_CLEAR_V1: очистить welcome_event, чтобы polling не показал его после stop
        try:
            _lane_stop = state_mgr.lanes.get(lane_id) or state_mgr.lanes.get(str(lane_id))
            if _lane_stop and isinstance(_lane_stop, dict):
                _lane_stop.pop("welcome_event", None)
        except Exception:
            pass

        if lane_id not in state_mgr.lanes:
            raise HTTPException(status_code=404, detail=f"Lane {lane_id} not found")

        state_mgr.stop_game(lane_id)
        _stopped = state_mgr.lanes.get(lane_id)
        if _stopped is not None:
            _stopped["tone"] = "standard"
        fbox_ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if fbox_ip:
            udp_sender.power_off(fbox_ip)
            try:
                _idle = int((settings_mgr.get().get("gameSettings") or {}).get("pwrIdleTimeoutSec", 70))
                udp_sender.set_idle_timeout(fbox_ip, _idle)
            except Exception:
                pass

        lane = state_mgr.lanes[lane_id]
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        logger.info("REST: Stopped game on lane %d", lane_id)
        return {"success": True, "lane_id": lane_id}

    @app.post("/api/lanes/{lane_id}/reopen")
    async def reopen_lane(
        lane_id: int,
        state_mgr: StateManager = Depends(get_state_mgr),
        registry_mgr: RegistryManager = Depends(get_registry_mgr),
        udp_sender: UDPSender = Depends(get_udp_sender),
        ws_hub: WebSocketHub = Depends(get_ws_hub),
    ):
        if lane_id not in state_mgr.lanes:
            raise HTTPException(status_code=404, detail=f"Lane {lane_id} not found")
        lane = state_mgr.lanes[lane_id]
        lg = lane.get("last_game")
        if not lg or not isinstance(lg, dict):
            raise HTTPException(status_code=400, detail="No previous game to reopen")
        if not isinstance(lg.get("players"), list) or not lg["players"]:
            raise HTTPException(status_code=400, detail="Previous game has no players")
        import copy as _copy, time as _t
        fields = [
            "mode", "players", "current_player_idx", "current_frame",
            "ball_in_frame", "time_left_min", "duration_min",
            "game_count_left", "game_count_played", "owed_minutes",
            "tariff", "payment_type", "is_paid", "standing_pins",
            "shot_state", "pins", "last_shot", "event_banner",
            "game_results", "tournament_ranking",
        ]
        for f in fields:
            if f in lg:
                lane[f] = _copy.deepcopy(lg[f])
            else:
                lane.pop(f, None)
        lane["status"] = "busy"
        lane["game_over"] = False
        lane["intermission_started_at"] = 0
        lane["_last_time_tick"] = _t.time()
        lane["_start_time"] = _t.time()
        lane.pop("expired_at", None)
        fbox_ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if fbox_ip:
            udp_sender.power_on(fbox_ip)
            # PWR_2ND_SEQUENCE_V1: ждём включения и актуального 2ND
            try:
                await asyncio.sleep(0.4)
                udp_sender.get_pins(fbox_ip)
                await asyncio.sleep(0.8)
                _pwr_dev = registry_mgr.get_device(f"fbox_lane{lane_id}") or {}
                _pwr_inputs = _pwr_dev.get("inputs") or {}
                if "2ND" in _pwr_inputs or "2nd" in _pwr_inputs:
                    _new_2nd = bool(_pwr_inputs.get("2ND") or _pwr_inputs.get("2nd"))
                    _old_2nd = bool(state_mgr.lanes.get(lane_id, {}).get("pinsetter_2nd", False))
                    if _new_2nd != _old_2nd:
                        logger.info("[PWR_2ND] lane=%s: 2nd %s → %s", lane_id, _old_2nd, _new_2nd)
                    state_mgr.lanes.setdefault(lane_id, {})["pinsetter_2nd"] = _new_2nd
                    logger.info("[PWR_2ND] lane=%s: 2ND=%s (fresh)", lane_id, _new_2nd)
                else:
                    logger.warning("[PWR_2ND] lane=%s: no 2ND in registry", lane_id)
            except Exception as _pwr_e:
                logger.warning("[PWR_2ND] lane=%s: refresh failed: %s", lane_id, _pwr_e)
        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane_to_camel(lane)})
        logger.info("Lane %d: REOPENED (players=%d)", lane_id, len(lane.get("players", [])))
        return {"success": True, "lane_id": lane_id, "lane": lane}

    @app.post("/api/lanes/{lane_id}/test_banner")
    async def test_banner(
        lane_id: int,
        payload: Dict[str, Any] = Body(default={}),
        state_mgr: StateManager = Depends(get_state_mgr),
        ws_hub: WebSocketHub = Depends(get_ws_hub),
    ):
        import time as _t
        lane = state_mgr.lanes.get(lane_id)
        if not lane: raise HTTPException(404, "Lane not found")
        btype = str(payload.get("type", "TURKEY")).upper()
        lane["event_banner"] = {"type": btype, "triggered_at": _t.time(),
                                "payload": {"pins_knocked": 10, "standing": []}}
        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane_to_camel(lane)})
        return {"success": True, "banner": btype}

    @app.post("/api/lanes/{lane_id}/finish_game")
    async def finish_game_debug(
        lane_id: int,
        state_mgr: StateManager = Depends(get_state_mgr),
        ws_hub: WebSocketHub = Depends(get_ws_hub),
    ):
        """v12: debug — принудительно завершить партию."""
        from server.modules.game_rules import BowlingScorer as _BS
        import time as _t
        try:
            from server.modules.game_rules import tournament_tracker as _TT
        except ImportError:
            _TT = None
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(status_code=404, detail=f"Lane {lane_id} not found")
        _results = _BS.get_game_results(lane.get("players") or [], max_frames=10)
        _sid = lane.get("order_id") or f"lane{lane_id}"
        if _TT is not None:
            _TT.record_game(_sid, _results)
            _ranking = _TT.get_ranking(_sid)
        else:
            logger.warning("finish_game: tournament_tracker missing, ranking=[]")
            _ranking = []
        lane["game_over"] = True
        lane["intermission_started_at"] = _t.time()
        lane["game_results"] = _results
        lane["tournament_ranking"] = _ranking
        lane["status"] = "finished"
        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane_to_camel(lane)})
        await ws_hub.broadcast("GAME_OVER", {
            "lane_id": lane_id,
            "game_results": _results,
            "winner": _results[0]["name"] if _results else None,
            "tournament_ranking": _ranking,
        })
        logger.info("Lane %d: FINISH_GAME (debug) winner=%s", lane_id, _results[0]["name"] if _results else "?")
        return {"success": True, "game_results": _results, "tournament_ranking": _ranking}

    # ──────────────────────────────────────────────────────────────────
    # Manual shot — используется как fallback при сбое камеры.
    # Решение по реле приведено к той же таблице, что и в ShotController.
    # ──────────────────────────────────────────────────────────────────
    @app.post("/api/lanes/{lane_id}/manual_shot")
    async def manual_shot(
        lane_id: int,
        payload: Dict[str, Any] = Body(default={}),
        state_mgr: StateManager = Depends(get_state_mgr),
        registry_mgr: RegistryManager = Depends(get_registry_mgr),
        udp_sender: UDPSender = Depends(get_udp_sender),
        ws_hub: WebSocketHub = Depends(get_ws_hub)
    ):
        async with _lane_lock(lane_id):
            return await _manual_shot_impl(lane_id, payload, state_mgr, registry_mgr, udp_sender, ws_hub)

    async def _manual_shot_impl(
        lane_id: int,
        payload: Dict[str, Any],
        state_mgr: StateManager,
        registry_mgr: RegistryManager,
        udp_sender: UDPSender,
        ws_hub: WebSocketHub,
    ):
        lane = state_mgr.lanes.get(lane_id)
        if not lane or lane["status"] != "busy":
            raise HTTPException(status_code=400, detail="Lane is not currently busy")
        if lane.get("game_over"):
            if lane["status"] != "busy":
                raise HTTPException(status_code=400, detail="Game is over — start new game")
            lane["game_over"] = False
            lane["game_results"] = None
            lane["tournament_ranking"] = None
            lane["club_records"] = None
            lane["intermission_started_at"] = None
            lane["current_frame"] = 1
            lane["ball_in_frame"] = 1
            lane["current_player_idx"] = 0
            lane["standing_pins"] = list(range(1, 11))
            for _p in lane.get("players", []):
                _p["rolls"] = []
                _p["frames"] = []
                _p["total_score"] = 0
                _p["stickers"] = []
                _p.pop("foul_rolls", None)
            await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane_to_camel(lane)})
            logger.info("REST: lane %d — new game starts with this throw", lane_id)

        pins_hit = int(payload.get("pins_hit", payload.get("pins_knocked", 10)))
        # FIX-SIM-CLAMP-V2: clamp pins_hit до расчёта standing_after
        try:
            _avail = len(lane.get("standing_pins") or list(range(1, 11)))
            pins_hit = max(0, min(int(pins_hit), _avail))
        except Exception as _e:
            logger.warning(f"sim clamp failed: {_e}")

        is_foul = bool(payload.get("is_foul", False))
        speed_cms = int(payload.get("speed_cms", 0) or 0)
        if speed_cms > 0:
            lane["spd_cms"] = speed_cms
            lane["spd_valid"] = True

        ball_before = lane.get("ball_in_frame", 1)
        player_idx_before = lane.get("current_player_idx", 0)
        prev_standing = list(lane.get("standing_pins", list(range(1, 11))))
        if pins_hit >= len(prev_standing):
            standing_after = []
        else:
            standing_after = list(prev_standing)[pins_hit:]
        lane["standing_pins"] = standing_after

        state_mgr.record_roll(lane_id, pins_hit, is_foul=is_foul)
        lane["last_shot"] = {
            "speed_cms": speed_cms,
            "speed_kmh": round(speed_cms * 0.036, 1) if speed_cms > 0 else 0.0,
            "is_valid": speed_cms > 0,
            "pins_knocked": pins_hit,
            "result": ("foul" if is_foul else ("strike" if len(standing_after) == 0 else "open")),
            # STANDING_AFTER_INLINE_V3
            "standing_after": list(standing_after),
            "pins_after": list(standing_after),
            "at": __import__("time").time()
        }

        # === Баннер события ===
        try:
            frames_now = []
            if lane.get("players"):
                pi = min(player_idx_before, len(lane["players"]) - 1)
                frames_now = lane["players"][pi].get("frames", []) or []
            result_type = None
            if is_foul:
                result_type = "FOUL"
            elif len(standing_after) == 0 and (ball_before == 1 or pins_hit >= 10):
                from ..modules.shot_controller import ShotController as _SC
                _pl_obj = lane["players"][min(player_idx_before, len(lane["players"]) - 1)] if lane.get("players") else {}
                strikes = _SC._count_player_strike_streak(_pl_obj)
                result_type = ("PERFECT_GAME" if strikes >= 12 else "FIVE_PLUS" if strikes >= 5
                               else "QUAD" if strikes == 4 else "TURKEY" if strikes == 3
                               else "DOUBLE" if strikes == 2 else "STRIKE")
            elif ball_before == 2 and len(standing_after) == 0 and pins_hit > 0:
                result_type = "SPARE"
            elif pins_hit == 0:
                result_type = "GUTTER" if ball_before == 1 else "MISS"
            elif ball_before == 2:
                result_type = "MISS"
            if result_type:
                lane["event_banner"] = {
                    "type": result_type,
                    "triggered_at": __import__("time").time(),
                    "payload": {"pins_knocked": pins_hit, "standing": standing_after,
                                "tone": lane.get("tone", "standard")},
                }
                lane["shot_state"] = "IDLE"
        except Exception as _be:
            logger.warning("manual banner classification failed: %s", _be)

        # === Решение по реле (таблица из ShotController._decide_action) ===
        fbox_ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        rake_on = bool((settings_mgr.get().get("gameSettings") or {}).get("rakeControlEnabled", True))
        if fbox_ip and rake_on:
            action = _manual_decide_action(ball_before, standing_after, is_foul)
            logger.info(
                "REST: manual shot lane %d — ball=%d pins_hit=%d standing=%s foul=%s action=%s",
                lane_id, ball_before, pins_hit, standing_after, is_foul, action)
            if action == "strike_pulse":
                try:
                    udp_sender.strike_pulse(fbox_ip, pulse_ms(settings_mgr, "strike"))
                except TypeError:
                    # старая версия udp_sender без ms — прошивка применит дефолт
                    udp_sender.strike_pulse(fbox_ip)
            elif action == "half_cycle":
                udp_sender.half_cycle(fbox_ip, pulse_ms(settings_mgr, "half"))
            # else: "standard" — пинспеттер сам завершит цикл, команд не шлём

        # === Завершение партии ===
        _completed = lane.pop("game_completed_results", None)
        if _completed and not lane.get("game_over"):
            try:
                from ..modules.club_records import ClubRecords
                _sid = lane.get("order_id") or f"lane{lane_id}"
                try:
                    tournament_tracker.record_game(_sid, _completed)
                    _ranking = tournament_tracker.get_ranking(_sid)
                except Exception:
                    _ranking = []
                try:
                    _records = ClubRecords().update(lane_id, _completed)
                except Exception:
                    _records = {}
                lane["game_over"] = True
                lane["intermission_started_at"] = time.time()
                lane["game_results"] = _completed
                lane["tournament_ranking"] = _ranking
                lane["club_records"] = _records
                await ws_hub.broadcast("GAME_OVER", {
                    "lane_id": lane_id,
                    "game_results": _completed,
                    "winner": _completed[0]["name"] if _completed else None,
                    "tournament_ranking": _ranking,
                    "club_records": _records,
                    "invite_player": (lane.get("players") or [{}])[0].get("name"),
                })
                await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane_to_camel(lane)})
                logger.info("REST: GAME_OVER lane %d winner=%s", lane_id,
                            _completed[0]["name"] if _completed else "?")
            except Exception as _e:
                logger.error("Manual GAME_OVER finalize error: %s", _e)

        await ws_hub.broadcast("GAME_UPDATE", _lane_payload(lane_id, lane))
        logger.info("REST: Manual roll recorded on lane %d: %d pins, spd=%d", lane_id, pins_hit, speed_cms)
        return {"success": True, "lane": _lane_camel(lane)}

    @app.post("/api/lanes/{lane_id}/extend")
    async def extend_lane(
        lane_id: int,
        payload: Dict[str, Any] = Body(default={}),
        tariff_engine: TariffEngine = Depends(get_tariff_engine),
        state_mgr: StateManager = Depends(get_state_mgr),
        ws_hub: WebSocketHub = Depends(get_ws_hub),
    ):
        add_min = int(payload.get("add_minutes", 0))
        add_games = int(payload.get("add_games", 0))
        if add_min <= 0 and add_games <= 0:
            raise HTTPException(400, "add_minutes or add_games required")

        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")

        was_inactive = lane.get("status") in ("free", "time_expired", "finished")
        await tariff_engine.extend_session(lane_id, add_minutes=add_min, add_games=add_games)
        if was_inactive and lane.get("status") not in ("busy",):
            lane["status"] = "busy"
            await tariff_engine.start_lane_power(lane_id)
        lane["last_activity_at"] = time.time()
        lane["_last_time_tick"] = time.time()
        lane.pop("time_expired_message", None)
        lane.pop("expired_at", None)
        if lane.get("status") in ("time_expired", "finished"):
            lane["status"] = "busy"
            lane["allow_current_frame"] = False

        tariff = lane.get("tariff") or {}
        price = float(tariff.get("price", 0)) * add_min / 60.0
        if price > 0:
            stats_mgr.record_extension_revenue(price, f"+{add_min}мин")
            await ws_hub.broadcast("STATS_UPDATE", {"stats": stats_mgr.get()})

        await ws_hub.broadcast("TIMER_EXTENDED", {
            "lane_id": lane_id, "added_minutes": add_min,
            "time_left": lane.get("time_left_min"), "lane": _lane_camel(lane),
        })
        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": _lane_camel(lane)})
        logger.info("REST: Extended lane %d by %d min (revenue +%.2f)", lane_id, add_min, price)
        return {
            "success": True,
            "lane_id": lane_id,
            "added_minutes": add_min,
            "revenue": price,
            "lane": _lane_camel(lane),
        }

    @app.get("/api/lanes/{lane_id}/balance")
    async def get_lane_balance(
        lane_id: int,
        state_mgr: StateManager = Depends(get_state_mgr)
    ):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(status_code=404, detail="Lane not found")
        return {
            "time_left_min": lane.get("time_left_min", 0),
            "game_count_left": lane.get("game_count_left", 0),
            "owed_minutes": lane.get("owed_minutes", 0),
            "mode": lane.get("mode", "time")
        }

    @app.post("/api/lanes/{lane_id}/tariff")
    async def change_lane_tariff(
        lane_id: int,
        payload: Dict[str, Any] = Body(default={}),
        tariff_engine: TariffEngine = Depends(get_tariff_engine),
        ws_hub: WebSocketHub = Depends(get_ws_hub)
    ):
        new_tariff = payload.get("tariff")
        if not new_tariff:
            raise HTTPException(status_code=400, detail="tariff is required")
        tariff_engine.rebalance_tariff(lane_id, new_tariff)
        lane = tariff_engine.state_mgr.lanes.get(lane_id)
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        return {"success": True, "lane": _lane_camel(lane)}

    @app.post("/api/lanes/{lane_id}/transfer")
    async def transfer_lane_api(
        lane_id: int,
        payload: Dict[str, Any] = Body(default={}),
        session_mgr: SessionManager = Depends(get_session_mgr)
    ):
        to_id = payload.get("to_lane_id")
        if to_id is None:
            raise HTTPException(status_code=400, detail="to_lane_id is required")
        success = await session_mgr.transfer_lane(lane_id, int(to_id))
        if not success:
            raise HTTPException(status_code=409, detail="Transfer failed (source not busy or dest not free)")
        return {"success": True}

    @app.post("/api/lanes/{lane_id}/split")
    async def split_roster_api(
        lane_id: int,
        payload: Dict[str, Any] = Body(default={}),
        session_mgr: SessionManager = Depends(get_session_mgr)
    ):
        to_id = payload.get("to_lane_id")
        indices = payload.get("player_indices")
        if to_id is None or indices is None:
            raise HTTPException(status_code=400, detail="to_lane_id and player_indices are required")
        success = await session_mgr.split_roster(lane_id, int(to_id), indices)
        if not success:
            raise HTTPException(status_code=409, detail="Split failed")
        return {"success": True}

    @app.put("/api/lanes/{lane_id}/players/{player_idx}/rolls")
    async def replace_player_rolls(
        lane_id: int, player_idx: int, payload: Dict[str, Any] = Body(default={}),
        state_mgr: StateManager = Depends(get_state_mgr),
        ws_hub: WebSocketHub = Depends(get_ws_hub),
    ):
        """BoWSys: заменить ПОЛНЫЙ массив rolls игрока (для модалки редактирования)."""
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        players = lane.get("players", [])
        if player_idx < 0 or player_idx >= len(players):
            raise HTTPException(404, "Player not found")
        new_rolls = payload.get("rolls")
        if not isinstance(new_rolls, list):
            raise HTTPException(400, "rolls must be an array")
        clean = []
        for r in new_rolls:
            try:
                v = int(r)
            except Exception:
                v = 0
            clean.append(max(0, min(10, v)))
        player = players[player_idx]
        player["rolls"] = clean
        max_frames = 10
        if str(lane.get("mode", "")).startswith("mad_"):
            try:
                max_frames = int(str(lane["mode"]).split("_")[1])
            except Exception:
                max_frames = 10
        BowlingScorer.recalculate_player(player, max_frames=max_frames)
        logger.info("Lane %d: player %d rolls replaced with %d rolls", lane_id, player_idx, len(clean))
        await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": _lane_camel({**lane, "id": lane_id})})
        return {"success": True, "lane_id": lane_id, "player_idx": player_idx,
                "player": player, "total": player.get("total_score")}

    @app.post("/api/lanes/{lane_id}/players/{player_idx}/frames/{frame_idx}")
    async def edit_player_frame(
        lane_id: int,
        player_idx: int,
        frame_idx: int,
        payload: Dict[str, Any] = Body(default={}),
        state_mgr: StateManager = Depends(get_state_mgr),
        ws_hub: WebSocketHub = Depends(get_ws_hub)
    ):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(status_code=404, detail="Lane not found")
        if player_idx >= len(lane["players"]):
            raise HTTPException(status_code=404, detail="Player not found")
        new_rolls = payload.get("rolls")
        if new_rolls is None:
            raise HTTPException(status_code=400, detail="rolls are required")

        player = lane["players"][player_idx]
        
        # BoWSys: splice frame rolls into player.rolls (NOT replace whole array!)
        max_frames = 10
        if lane.get("mode", "").startswith("mad_"):
            try:
                max_frames = int(lane["mode"].split("_")[1])
            except Exception:
                max_frames = 10
        
        frames = BowlingScorer.calculate_frame_scores(player.get("rolls", []), max_frames=max_frames)
        if frame_idx < 0 or frame_idx >= max_frames:
            raise HTTPException(400, f"frame_idx {frame_idx} out of range 0..{max_frames-1}")
        
        # Find global_start and length of this frame in the flat array
        gs = 0
        old_len = 0
        if frame_idx < len(frames):
            gs = frames[frame_idx].get("global_start", 0)
            old_len = len(frames[frame_idx].get("rolls", []))
        else:
            # Frame not yet reached - append at end
            gs = len(player.get("rolls", []))
            old_len = 0
        
        # Sanitize new frame rolls
        clean = []
        for r in new_rolls:
            try:
                v = int(r)
            except Exception:
                v = 0
            clean.append(max(0, min(10, v)))
        
        # Splice: [before this frame] + [new frame rolls] + [after this frame]
        flat = list(player.get("rolls", []))
        before = flat[:gs]
        after = flat[gs + old_len:]
        player["rolls"] = before + clean + after
        
        BowlingScorer.recalculate_player(player, max_frames=max_frames)
        await ws_hub.broadcast("GAME_UPDATE", _lane_payload(lane_id, lane))
        return {"success": True, "player": player, "frame_idx": frame_idx, "spliced_at": gs}

    @app.patch("/api/lanes/{lane_id}/players/{player_idx}")
    async def rename_player(
        lane_id: int,
        player_idx: int,
        payload: Dict[str, Any] = Body(...),
        state_mgr: StateManager = Depends(get_state_mgr),
        ws_hub: WebSocketHub = Depends(get_ws_hub),
    ):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        players = lane.get("players", [])
        if player_idx < 0 or player_idx >= len(players):
            raise HTTPException(404, "Player not found")
        new_name = str(payload.get("name", "")).strip()[:32]
        if not new_name:
            raise HTTPException(400, "name is required")
        if isinstance(players[player_idx], dict):
            players[player_idx]["name"] = new_name
        else:
            players[player_idx] = new_name
        await ws_hub.broadcast_to_lane(lane_id, "PLAYERS_UPDATED", {
            "lane_id": lane_id,
            "players": [
                {"slot": i, "name": p.get("name") if isinstance(p, dict) else str(p)}
                for i, p in enumerate(players)
            ],
        })
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        logger.info("REST: Renamed player %d on lane %d -> %s", player_idx, lane_id, new_name)
        return {"success": True, "lane_id": lane_id, "player_idx": player_idx, "name": new_name}

    def _tournament_sid(state_mgr: StateManager, lane_id: int) -> str:
        lane = state_mgr.lanes.get(lane_id) or {}
        return lane.get("order_id") or f"lane{lane_id}"

    @app.get("/api/tournament/{lane_id}/ranking")
    async def get_tournament_ranking(lane_id: int, state_mgr: StateManager = Depends(get_state_mgr)):
        return {
            "lane_id": lane_id,
            "order_id": _tournament_sid(state_mgr, lane_id),
            "ranking": tournament_tracker.get_ranking(_tournament_sid(state_mgr, lane_id)),
        }

    @app.post("/api/tournament/{lane_id}/reset")
    async def reset_tournament(lane_id: int, state_mgr: StateManager = Depends(get_state_mgr)):
        sid = _tournament_sid(state_mgr, lane_id)
        tournament_tracker.reset_session(sid)
        lane = state_mgr.lanes.get(lane_id)
        if lane is not None:
            lane["tournament_ranking"] = None
        return {"success": True, "lane_id": lane_id, "order_id": sid}

    @app.post("/api/tournament/{lane_id}/update")
    async def update_tournament(
        lane_id: int,
        payload: Dict[str, Any] = Body(default={}),
        state_mgr: StateManager = Depends(get_state_mgr),
        ws_hub: WebSocketHub = Depends(get_ws_hub),
    ):
        rows = payload.get("ranking")
        if not isinstance(rows, list):
            raise HTTPException(status_code=400, detail="ranking must be a list")
        sid = _tournament_sid(state_mgr, lane_id)
        tournament_tracker.replace_ranking(sid, rows)
        ranking = tournament_tracker.get_ranking(sid)
        lane = state_mgr.lanes.get(lane_id)
        if lane is not None:
            lane["tournament_ranking"] = ranking
            await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": lane_to_camel(lane)})
            await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane_to_camel(lane)})
        return {"success": True, "lane_id": lane_id, "ranking": ranking}

    @app.get("/api/registry")
    async def get_registry(registry_mgr: RegistryManager = Depends(get_registry_mgr)):
        return {
            "updated": registry_mgr.last_updated,
            "devices": registry_mgr.devices
        }

    @app.post("/api/discovery/scan")
    async def discovery_scan(
        payload: Dict[str, Any] = Body(default={}),
        registry_mgr: RegistryManager = Depends(get_registry_mgr),
        udp_sender: UDPSender = Depends(get_udp_sender),
        scan_wait: float = Depends(get_scan_wait)
    ):
        """DISCOVERY_SCAN_SUBNET_V2:
        Сканирует локальную подсеть /24 + broadcast и ловит прямые UDP-ответы PONG
        на том же сокете (т.к. ESP32 отвечает PONG на remote_port отправителя).
        """
        import ipaddress, socket

        net = (settings_mgr.get().get("networkSettings") or {})
        bcast = net.get("broadcastIp") or "255.255.255.255"
        cmd_port = int(net.get("udpCommandsPort") or 8890)
        targets = {bcast, "255.255.255.255"}

        for dev in (registry_mgr.devices or {}).values():
            if isinstance(dev, dict) and dev.get("ip"):
                targets.add(dev["ip"])
        for lane in (registry_mgr.static_lanes or {}).values():
            if isinstance(lane, dict) and lane.get("fbox_ip"):
                targets.add(lane["fbox_ip"])

        # Определяем реальный локальный IP сервера (например, 192.168.2.134)
        local_ip = ""
        try:
            _s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            _s.connect(("192.168.2.1", 80))
            local_ip = _s.getsockname()[0]
            _s.close()
        except Exception:
            local_ip = net.get("canonicalIp") or "192.168.2.20"

        cidr = str((payload or {}).get("cidr") or "").strip()
        if not cidr:
            mask = net.get("subnetMask", "255.255.255.0")
            try:
                cidr = str(ipaddress.ip_network(f"{local_ip}/{mask}", strict=False))
            except Exception:
                cidr = "192.168.2.0/24"

        scanned_network = None
        try:
            network = ipaddress.ip_network(cidr, strict=False)
            hosts = list(network.hosts())[:254]
            targets.update(str(h) for h in hosts if str(h) != local_ip)
            scanned_network = str(network)
        except Exception as e:
            logger.warning("Discovery CIDR parse failed (%s): %s", cidr, e)

        # Открываем отдельный UDP-сокет с SO_BROADCAST, чтобы поймать прямые PONG от ESP32
        pong_ips = set()
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)
        sock.setblocking(False)
        try:
            sock.bind(("0.0.0.0", 0))
            for ip in sorted(targets):
                try:
                    sock.sendto(b"PING", (ip, cmd_port))
                except Exception:
                    pass
                # Также шлём через штатный udp_sender
                try:
                    udp_sender.send_command(ip, "PING", port=cmd_port)
                except Exception:
                    pass

            wait_sec = max(2.5, float(scan_wait or 3.0))
            deadline = time.time() + wait_sec
            while time.time() < deadline:
                try:
                    data, addr = sock.recvfrom(1024)
                    txt = data.decode("utf-8", errors="ignore").strip()
                    if "PONG" in txt or "FBOX" in txt:
                        rip = addr[0] if isinstance(addr, tuple) else str(addr)
                        pong_ips.add(rip)
                        meta = {}
                        for part in txt.split(":"):
                            if "=" in part:
                                mk, mv = part.split("=", 1)
                                meta[mk.strip().lower()] = mv.strip()
                        logger.info("[Discovery] Direct PONG received from %s (%s)", rip, txt)
                        registry_mgr.handle_pong(rip, meta=meta)
                        # Если устройство уже есть в devices — обновим last_seen/status
                        for d in (registry_mgr.devices or {}).values():
                            if isinstance(d, dict) and d.get("ip") == rip:
                                d["last_seen"] = int(time.time())
                                d["status"] = "ok"
                        # Отправим SET_SERVER, если включено auto_send_set_server
                        disc_cfg = (app.state.config or {}).get("discovery", {})
                        if disc_cfg.get("auto_send_set_server", True) and local_ip:
                            udp_sender.send_command(rip, f"SET_SERVER:{local_ip}", port=cmd_port)
                except BlockingIOError:
                    await asyncio.sleep(0.05)
                except Exception:
                    await asyncio.sleep(0.05)
        finally:
            sock.close()

        logger.info("Discovery scan done: %d targets (%s), pong_ips=%s",
                    len(targets), scanned_network or bcast, sorted(pong_ips))

        await ws_hub.broadcast("DISCOVERY_UPDATE", {
            "pending": list(registry_mgr.pending_devices.items()),
            "registered": [d for d in registry_mgr.devices.values() if isinstance(d, dict) and d.get("status") == "ok"],
        })

        return {
            "ok": True,
            "status": "done",
            "subnet": scanned_network or f"broadcast {bcast}",
            "local_ip": local_ip,
            "pong_ips": sorted(pong_ips),
            "targets": sorted(targets)[:256],
            "scanned_at": int(time.time()),
            "pending": list(registry_mgr.pending_devices.items()),
            "registered": [d for d in registry_mgr.devices.values() if isinstance(d, dict) and d.get("status") == "ok"],
        }

    @app.get("/api/registry/pending")
    async def get_pending(registry_mgr: RegistryManager = Depends(get_registry_mgr)):
        clean = []
        for k, v in list(registry_mgr.pending_devices.items()):
            if isinstance(k, tuple):
                registry_mgr.pending_devices.pop(k, None)
                continue
            clean.append([str(k), v])
        return {"devices": clean}

    @app.post("/api/registry/bind")
    async def bind_device(
        payload: Dict[str, Any] = Body(default={}),
        registry_mgr: RegistryManager = Depends(get_registry_mgr),
        udp_sender: UDPSender = Depends(get_udp_sender),
        ws_hub: WebSocketHub = Depends(get_ws_hub)
    ):
        ip = str(payload.get("ipAddress") or "").strip()
        lane_raw = payload.get("laneId")
        mac = str(payload.get("macAddress") or "").strip()
        if not ip or lane_raw is None:
            raise HTTPException(status_code=400, detail="ipAddress and laneId are required")

        lane_num = registry_mgr.lane_number(lane_raw)
        if not lane_num:
            raise HTTPException(status_code=400, detail="laneId must be a positive lane number")
        lane_canonical = f"lane{lane_num}"
        device_key = f"fbox_{lane_canonical}"
        mac_normalized = _normalize_mac(mac)

        # 1) Найти это же устройство по IP/MAC среди старых ключей (fbox_lane1 и т.п.)
        same_keys = []
        for key, dev in list((registry_mgr.devices or {}).items()):
            if not isinstance(dev, dict):
                continue
            same_ip = bool(ip) and dev.get("ip") == ip
            same_mac = bool(mac_normalized) and _normalize_mac(dev.get("mac") or "") == mac_normalized
            if same_ip or same_mac:
                same_keys.append(key)

        # 2) Проверить, что целевая дорожка не занята ДРУГИМ устройством
        for key, dev in list((registry_mgr.devices or {}).items()):
            if key == device_key or key in same_keys or not isinstance(dev, dict):
                continue
            if registry_mgr.lane_number(dev.get("lane_id")) == lane_num:
                raise HTTPException(
                    status_code=409,
                    detail=f"Дорожка {lane_num} уже занята устройством {key} ({dev.get('ip', '?')}). Сначала отвяжите его."
                )

        # 3) Проверка доступности IP (если не force)
        force = bool(payload.get("force"))
        if not force and not same_keys:
            verified = any(d.get("ip") == ip for d in (registry_mgr.devices or {}).values() if isinstance(d, dict))
            if not verified:
                udp_sender.send_command(ip, "PING", port=8890)
                for _ in range(15):
                    await asyncio.sleep(0.1)
                    if ip in registry_mgr.pending_devices or any(
                            d.get("ip") == ip for d in (registry_mgr.devices or {}).values() if isinstance(d, dict)):
                        verified = True
                        break
            if not verified:
                raise HTTPException(status_code=409,
                    detail=f"Устройство {ip} не ответило на PING. Проверьте сеть/питание или привяжите принудительно (force).")

        # 4) Старые записи этого же устройства удалить, чтобы не было двух привязок
        for key in same_keys:
            if key != device_key:
                old = registry_mgr.devices.get(key) or {}
                logger.info("[bind] moving %s -> %s (ip=%s)", key, device_key, ip)
                registry_mgr.devices.pop(key, None)
                registry_mgr.clear_static_fbox_by_ip(old.get("ip"))

        # 5) Записать целевую привязку
        _reg_kwargs = {"ip_address": ip, "lane_id": lane_canonical}
        if mac_normalized:
            _reg_kwargs["mac"] = mac_normalized
        registry_mgr.update_device(device_key, **_reg_kwargs)
        reg_dev = registry_mgr.devices.get(device_key, {})
        reg_dev["lane_id"] = lane_canonical
        reg_dev["ip"] = ip
        if mac_normalized:
            reg_dev["mac"] = mac_normalized
        reg_dev["status"] = "ok" if reg_dev.get("last_seen") else "unbound"
        registry_mgr.set_static_lane_fbox(lane_num, ip)
        try:
            registry_mgr.desired_lanes[ip] = lane_canonical
        except Exception:
            pass
        registry_mgr.save_registry()

        # 6) AUTO_SET_SERVER_ON_BIND_V1: определить актуальный IP сервера в подсети FBox и прописать SET_SERVER
        import socket as _bind_sock
        _srv_ip = ""
        try:
            _s = _bind_sock.socket(_bind_sock.AF_INET, _bind_sock.SOCK_DGRAM)
            _s.connect((ip, 8890))
            _srv_ip = _s.getsockname()[0]
            _s.close()
        except Exception:
            _srv_ip = str((settings_mgr.get().get("networkSettings") or {}).get("canonicalIp") or "").strip()

        if _srv_ip and not _srv_ip.startswith("127."):
            _net_cur = dict((settings_mgr.get().get("networkSettings") or {}))
            if _net_cur.get("canonicalIp") in (None, "", "192.168.2.20") and _srv_ip != "192.168.2.20":
                _net_cur["canonicalIp"] = _srv_ip
                settings_mgr.update({"networkSettings": _net_cur})
                logger.info("[bind] updated canonicalIp -> %s", _srv_ip)
            udp_sender.send_command(ip, f"SET_SERVER:{_srv_ip}", port=8890)
            await asyncio.sleep(0.12)
            udp_sender.send_command(ip, f"SET_SERVER:{_srv_ip}", port=8890)
            await asyncio.sleep(0.15)
            logger.info("[bind] sent SET_SERVER:%s -> %s", _srv_ip, ip)

        # 7) Передать lane_id в прошивку. Дублируем, чтобы UDP-команда не потерялась.
        udp_sender.send_command(ip, f"SET_LANE:{lane_canonical}", port=8890)
        await asyncio.sleep(0.12)
        udp_sender.send_command(ip, f"SET_LANE:{lane_canonical}", port=8890)
        try:
            idle_s = int((settings_mgr.get().get("gameSettings") or {}).get("pwrIdleTimeoutSec", 70))
            udp_sender.set_idle_timeout(ip, idle_s)
        except Exception as e:
            logger.warning("bind: set_idle_timeout failed: %s", e)

        await ws_hub.broadcast("REGISTRY_UPDATE", {"devices": registry_mgr.devices, "registry": registry_mgr.devices})
        logger.info("Bound FBox %s (%s) to lane %s (key=%s)", mac_normalized or "?", ip, lane_num, device_key)
        return {"success": True, "laneId": lane_num, "ipAddress": ip,
                "deviceKey": device_key, "movedFrom": [k for k in same_keys if k != device_key]}

    # ==================== CAMERA & CALIBRATION API ====================


    @app.post("/api/registry/{device_id}/unbind")
    async def unbind_device(
        device_id: str,
        registry_mgr: RegistryManager = Depends(get_registry_mgr),
        udp_sender: UDPSender = Depends(get_udp_sender),
        ws_hub: WebSocketHub = Depends(get_ws_hub),
    ):
        """Отвязать FBox; принимает fbox_lane4 / lane4 / 4 / IP / MAC."""
        key = registry_mgr.resolve_device_key(device_id)
        if not key:
            raise HTTPException(404, detail=f"Device {device_id} not found")
        dev = registry_mgr.devices.get(key) or {}
        dev_ip = dev.get("ip")
        old_lane = dev.get("lane_id")
        if dev_ip:
            try:
                udp_sender.send_command(dev_ip, "SET_LANE:none", port=8890)
                await asyncio.sleep(0.15)
                udp_sender.send_command(dev_ip, "SET_LANE:none", port=8890)
            except Exception as e:
                logger.warning("[unbind] %s: SET_LANE failed: %s", key, e)
        registry_mgr.remove_device_by_key(key)
        registry_mgr.clear_static_fbox_by_ip(dev_ip)
        try:
            registry_mgr.desired_lanes.pop(dev_ip, None)
        except Exception:
            pass
        await ws_hub.broadcast("REGISTRY_UPDATE", {"devices": registry_mgr.devices, "registry": registry_mgr.devices})
        logger.info("[unbind] %s removed (lane=%s ip=%s)", key, old_lane, dev_ip)
        return {"ok": True, "device_id": key, "was_lane": old_lane, "ip": dev_ip}

    @app.delete("/api/registry/{device_id}")
    async def delete_device(
        device_id: str,
        registry_mgr: RegistryManager = Depends(get_registry_mgr),
        udp_sender: UDPSender = Depends(get_udp_sender),
        ws_hub: WebSocketHub = Depends(get_ws_hub),
    ):
        """Удалить FBox: unbind + blacklist IP/MAC на 5 минут."""
        key = registry_mgr.resolve_device_key(device_id)
        dev = registry_mgr.devices.get(key) if key else None
        if not dev:
            raise HTTPException(404, detail=f"Device {device_id} not found")
        ip = dev.get("ip")
        mac = dev.get("mac")
        try:
            if ip:
                udp_sender.send_command(ip, "SET_LANE:none", port=8890)
            registry_mgr.remove_device_by_key(key)
            registry_mgr.clear_static_fbox_by_ip(ip)
            try:
                registry_mgr.desired_lanes.pop(ip, None)
            except Exception:
                pass
            registry_mgr.blacklist_device(ip, mac, 300)
        except Exception as e:
            logger.warning("[delete] %s: %s", key, e)
        await ws_hub.broadcast("REGISTRY_UPDATE", {"devices": registry_mgr.devices, "registry": registry_mgr.devices})
        logger.info("[delete] %s (ip=%s mac=%s) removed + blacklist 300s", key, ip, mac)
        return {"ok": True, "device_id": key, "blacklisted_sec": 300}

    @app.get("/api/camera/config")
    async def get_camera_config(
        camera_client: Optional[CameraClient] = Depends(get_camera_client),
        state_mgr: StateManager = Depends(get_state_mgr)
    ):
        if not camera_client:
            raise HTTPException(status_code=500, detail="Camera subsystem not initialized")

        lanes_info = {}
        for lane_id in state_mgr.lanes.keys():
            calib = camera_client.get_calibration_data(lane_id)
            l_cfg = camera_client.get_lane_config(lane_id)
            raw_pass = l_cfg.get("password")
            lanes_info[str(lane_id)] = {
                "lane_id": lane_id,
                "url": l_cfg["url"],
                "username": l_cfg["username"],
                "password": "********" if raw_pass else None,
                "auth_type": l_cfg["auth_type"],
                "verify_ssl": l_cfg["verify_ssl"],
                "ignore_pin_calibration": bool(l_cfg.get("ignore_pin_calibration")),
                "is_calibrated": calib is not None and len(calib.get("pin_positions", {})) == 10,
                "calibrated_at": calib.get("calibrated_at") if calib else None,
                "pin_radius_px": calib.get("pin_radius_px", 25) if calib else 25,
                "homography": calib.get("homography") if calib else None
            }

        return {
            "enabled": camera_client.enabled,
            "mode": camera_client.mode,
            "timeout_ms": camera_client.timeout_ms,
            "axis_url": camera_client.axis_url,
            "data_dir": camera_client.data_dir,
            "lanes": lanes_info
        }

    @app.post("/api/camera/config")
    async def update_camera_config(
        payload: Dict[str, Any] = Body(default={}),
        camera_client: Optional[CameraClient] = Depends(get_camera_client)
    ):
        if not camera_client:
            raise HTTPException(status_code=500, detail="Camera subsystem not initialized")

        if "enabled" in payload:
            camera_client.enabled = bool(payload["enabled"])
        if "mode" in payload:
            camera_client.mode = str(payload["mode"])
        if "timeout_ms" in payload:
            camera_client.timeout_ms = int(payload["timeout_ms"])
            camera_client.timeout_s = max(0.1, camera_client.timeout_ms / 1000.0)
        if "axis_url" in payload:
            camera_client.axis_url = str(payload["axis_url"])

        config_path = "server/config.yaml"
        try:
            cfg = {}
            if os.path.exists(config_path):
                with open(config_path, "r", encoding="utf-8") as f:
                    cfg = yaml.safe_load(f) or {}
            if "camera" not in cfg:
                cfg["camera"] = {}
            cfg["camera"]["enabled"] = camera_client.enabled
            cfg["camera"]["mode"] = camera_client.mode
            cfg["camera"]["timeout_ms"] = camera_client.timeout_ms
            cfg["camera"]["axis_url"] = camera_client.axis_url

            lanes_payload = payload.get("lanes", {})
            if isinstance(lanes_payload, dict):
                if "lanes" not in cfg["camera"]:
                    cfg["camera"]["lanes"] = {}
                for k, ldata in lanes_payload.items():
                    canonical = camera_client._canonical_lane_key(k)
                    if canonical not in cfg["camera"]["lanes"]:
                        cfg["camera"]["lanes"][canonical] = {}
                    if isinstance(ldata, dict):
                        if ldata.get("url") is not None:
                            cfg["camera"]["lanes"][canonical]["url"] = ldata["url"]
                        if ldata.get("username") is not None:
                            cfg["camera"]["lanes"][canonical]["username"] = ldata["username"]
                        new_pass = ldata.get("password")
                        existing_pass = cfg["camera"]["lanes"][canonical].get("password")
                        if new_pass and new_pass != "********":
                            cfg["camera"]["lanes"][canonical]["password"] = new_pass
                        elif not existing_pass and new_pass:
                            cfg["camera"]["lanes"][canonical]["password"] = new_pass
                        if ldata.get("auth_type"):
                            cfg["camera"]["lanes"][canonical]["auth_type"] = ldata["auth_type"]
                        if ldata.get("verify_ssl") is not None:
                            cfg["camera"]["lanes"][canonical]["verify_ssl"] = bool(ldata["verify_ssl"])

            camera_client.lanes_cfg = cfg["camera"].get("lanes", {})

            with open(config_path, "w", encoding="utf-8") as f:
                yaml.dump(cfg, f, default_flow_style=False, allow_unicode=True)
            logger.info("Saved camera configuration to %s", config_path)
        except Exception as e:
            logger.warning("Could not persist camera config to file: %s", e)

        return {
            "success": True,
            "enabled": camera_client.enabled,
            "mode": camera_client.mode,
            "timeout_ms": camera_client.timeout_ms,
            "axis_url": camera_client.axis_url
        }

    @app.post("/api/camera/discover")
    async def discover_cameras(payload: Dict[str, Any] = Body(default={})):
        import ipaddress as _ip
        net = (settings_mgr.get().get("networkSettings") or {})
        cidr = str(payload.get("cidr") or "").strip()
        if not cidr:
            ip = net.get("canonicalIp", "192.168.2.20")
            mask = net.get("subnetMask", "255.255.255.0")
            try:
                cidr = str(_ip.ip_network(f"{ip}/{mask}", strict=False))
            except Exception:
                cidr = "192.168.2.0/24"
        try:
            network = _ip.ip_network(cidr, strict=False)
        except Exception:
            raise HTTPException(status_code=400, detail=f"Некорректный CIDR: {cidr}")
        hosts = list(network.hosts())[:254]
        timeout = max(0.1, min(1.5, float(payload.get("timeout_ms", 350)) / 1000.0))
        sem = asyncio.Semaphore(96)
        HTTP_PORTS = (80, 8080, 8000, 81)
        CAM_PORTS = (554, 8554)

        async def port_open(ip, port):
            try:
                r, w = await asyncio.wait_for(asyncio.open_connection(str(ip), port), timeout)
                w.close()
                return True
            except Exception:
                return False

        async def http_get(ip, port, path="/"):
            try:
                r, w = await asyncio.wait_for(asyncio.open_connection(str(ip), port), timeout)
                req = f"GET {path} HTTP/1.0\r\nHost: {ip}\r\nUser-Agent: BoWSys\r\n\r\n"
                w.write(req.encode()); await w.drain()
                data = await asyncio.wait_for(r.read(2048), 1.0)
                w.close()
                head = data.decode("latin-1", errors="ignore")
                first = head.split("\r\n", 1)[0]
                parts = first.split(" ")
                status = int(parts[1]) if len(parts) > 1 and parts[1].isdigit() else None
                return status, head
            except Exception:
                return None, ""

        async def probe(host_ip):
            async with sem:
                opens = await asyncio.gather(*(port_open(host_ip, p) for p in HTTP_PORTS + CAM_PORTS))
                http_open = [p for p, ok in zip(HTTP_PORTS, opens[:len(HTTP_PORTS)]) if ok]
                rtsp_open = [p for p, ok in zip(CAM_PORTS, opens[len(HTTP_PORTS):]) if ok]
                if not http_open and not rtsp_open:
                    return None
                kind, vendor, status, head = "unknown", "", None, ""
                snap_url = ""
                if http_open:
                    port = http_open[0]
                    status, head = await http_get(host_ip, port)
                    low = head.lower()
                    if "axis" in low or "axis-cgi" in low:
                        kind, vendor = "axis", "Axis"
                        snap_url = f"http://{host_ip}:{port}/axis-cgi/jpg/image.cgi"
                    elif "hikvision" in low or "server: webs" in low:
                        kind, vendor = "hikvision", "Hikvision"
                        snap_url = f"http://{host_ip}:{port}/ISAPI/Streaming/channels/101/picture"
                    elif "dahua" in low:
                        kind, vendor = "dahua", "Dahua"
                        snap_url = f"http://{host_ip}:{port}/cgi-bin/snapshot.cgi"
                    elif "tp-link" in low or "tapo" in low:
                        kind, vendor = "tapo", "TP-Link"
                    elif "onvif" in low or 'realm="onvif"' in low:
                        kind, vendor = "onvif", "ONVIF"
                    elif status in (401, 403) or status in (301, 302):
                        kind, vendor = "http", "HTTP camera"
                    if status in (401, 403) and not snap_url:
                        snap_url = f"http://{host_ip}:{port}/"
                    if status not in (401, 403):
                        st2, h2 = await http_get(host_ip, port, "/onvif/device_service")
                        if st2 in (200, 401):
                            kind, vendor = "onvif", vendor or "ONVIF"
                if rtsp_open and kind == "unknown":
                    kind, vendor = "rtsp", "RTSP"
                if kind == "unknown":
                    return None
                return {"ip": str(host_ip), "kind": kind, "vendor": vendor,
                        "status": status, "http_ports": http_open, "rtsp_ports": rtsp_open,
                        "snapshot_url": snap_url, "axis": kind == "axis"}

        results = await asyncio.gather(*(probe(h) for h in hosts))
        found = [r for r in results if r]
        return {"cidr": str(network), "scanned": len(hosts), "found": found}

    @app.post("/api/camera/probe")
    async def probe_camera_url(payload: Dict[str, Any] = Body(default={}),
                               camera_client: Optional[CameraClient] = Depends(get_camera_client)):
        if not camera_client:
            raise HTTPException(status_code=500, detail="Camera subsystem not initialized")
        url = str(payload.get("url") or "").strip()
        if not url:
            raise HTTPException(status_code=400, detail="url is required")
        try:
            frame, err = await asyncio.wait_for(camera_client._fetch_frame_with_error(url), timeout=8)
        except Exception as e:
            return {"ok": False, "error": str(e)}
        if frame is None:
            return {"ok": False, "error": err or "нет кадра"}
        try:
            h, w = frame.shape[:2]
        except Exception:
            h = w = 0
        return {"ok": True, "width": w, "height": h}

    @app.post("/api/camera/bind")
    async def bind_camera_to_lane(
        payload: Dict[str, Any] = Body(default={}),
        camera_client: Optional[CameraClient] = Depends(get_camera_client)
    ):
        if not camera_client:
            raise HTTPException(status_code=500, detail="Camera subsystem not initialized")

        lane_id = payload.get("laneId")
        lane_ids = payload.get("laneIds")
        url = payload.get("url")
        if not url:
            raise HTTPException(status_code=400, detail="url is required")
        if lane_ids is None:
            if lane_id is None:
                raise HTTPException(status_code=400, detail="laneId or laneIds is required")
            lane_ids = [lane_id]
        if not isinstance(lane_ids, list) or not lane_ids:
            raise HTTPException(status_code=400, detail="laneIds must be a non-empty list")
        clean_lanes = []
        for lid in lane_ids:
            try:
                clean_lanes.append(int(lid))
            except Exception:
                continue
        if not clean_lanes:
            raise HTTPException(status_code=400, detail="Некорректные laneIds")

        new_pass = payload.get("password")
        config_path = "server/config.yaml"
        cfg = {}
        try:
            if os.path.exists(config_path):
                with open(config_path, "r", encoding="utf-8") as f:
                    cfg = yaml.safe_load(f) or {}
        except Exception:
            cfg = {}

        for lid in clean_lanes:
            canonical = camera_client._canonical_lane_key(lid)
            camera_client.bind_lane_url(lid, url)
            if "lanes" not in camera_client.config:
                camera_client.config["lanes"] = {}
            lane_dict = camera_client.config["lanes"].setdefault(canonical, {})
            lane_dict["url"] = url
            if payload.get("username") is not None:
                lane_dict["username"] = payload["username"]
            if new_pass and new_pass != "********":
                lane_dict["password"] = new_pass
            if payload.get("auth_type"):
                lane_dict["auth_type"] = payload["auth_type"]
            if payload.get("verify_ssl") is not None:
                lane_dict["verify_ssl"] = bool(payload["verify_ssl"])
            if payload.get("ignore_pin_calibration") is not None:
                lane_dict["ignore_pin_calibration"] = bool(payload["ignore_pin_calibration"])

            cfg.setdefault("camera", {}).setdefault("lanes", {}).setdefault(canonical, {})
            tgt = cfg["camera"]["lanes"][canonical]
            tgt["url"] = url
            if payload.get("username") is not None:
                tgt["username"] = payload["username"]
            if new_pass and new_pass != "********":
                tgt["password"] = new_pass
            if payload.get("auth_type"):
                tgt["auth_type"] = payload["auth_type"]
            if payload.get("verify_ssl") is not None:
                tgt["verify_ssl"] = bool(payload["verify_ssl"])
            if payload.get("ignore_pin_calibration") is not None:
                tgt["ignore_pin_calibration"] = bool(payload["ignore_pin_calibration"])

        try:
            with open(config_path, "w", encoding="utf-8") as f:
                yaml.dump(cfg, f, default_flow_style=False, allow_unicode=True)
            logger.info("Persisted camera binding for lanes %s to %s: %s", clean_lanes, url, config_path)
        except Exception as e:
            logger.warning("Could not persist camera binding: %s", e)

        return {"success": True, "laneIds": clean_lanes, "laneId": clean_lanes[0], "url": url}

    @app.get("/api/camera/{lane_id}/calibration")
    async def get_lane_calibration(
        lane_id: int,
        camera_client: Optional[CameraClient] = Depends(get_camera_client)
    ):
        if not camera_client:
            raise HTTPException(status_code=500, detail="Camera subsystem not initialized")

        calib = camera_client.get_calibration_data(lane_id)
        if not calib:
            calib = {
                "lane_id": f"lane{lane_id}",
                "resolution": [1280, 800],
                "pin_radius_px": 25,
                "pin_positions": {
                    "1": [640, 720], "2": [560, 680], "3": [720, 680],
                    "4": [480, 640], "5": [640, 640], "6": [800, 640],
                    "7": [400, 600], "8": [560, 600], "9": [720, 600], "10": [880, 600]
                },
                "homography": f"lane{lane_id}_homography.npy"
            }

        frame, is_live, err = await camera_client.capture_frame_with_meta(lane_id)
        img_b64 = ""
        if frame is not None:
            import cv2
            ret, buf = cv2.imencode(".jpg", frame, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
            if ret:
                img_b64 = f"data:image/jpeg;base64,{base64.b64encode(buf.tobytes()).decode('ascii')}"

        return {
            "lane_id": lane_id,
            "calibration": calib,
            "snapshot": img_b64,
            "is_live": is_live,
            "warning": err if not is_live else None,
            "url": camera_client.get_lane_url(lane_id),
            "width": int(frame.shape[1]) if frame is not None else None,
            "height": int(frame.shape[0]) if frame is not None else None
        }

    @app.post("/api/camera/{lane_id}/calibration")
    async def save_lane_calibration(
        lane_id: int,
        payload: Dict[str, Any] = Body(...),
        camera_client: Optional[CameraClient] = Depends(get_camera_client)
    ):
        if not camera_client:
            raise HTTPException(status_code=500, detail="Camera subsystem not initialized")

        pin_positions = payload.get("pin_positions")
        if not pin_positions or len(pin_positions) != 10:
            raise HTTPException(status_code=400, detail="pin_positions must contain exactly 10 pins (1..10)")

        pin_radius = int(payload.get("pin_radius_px", 25))
        pin_shape = str(payload.get("pin_shape", "circle") or "circle").lower()
        if pin_shape not in ("circle", "ellipse"):
            pin_shape = "circle"
        _ry = payload.get("pin_radius_ry_px")
        try:
            pin_radius_ry_px = int(_ry) if (_ry is not None and pin_shape == "ellipse") else None
        except Exception:
            pin_radius_ry_px = None
        homography = payload.get("homography")
        stand_th = float(payload.get("standing_threshold", 0.6))
        fall_th = float(payload.get("fallen_threshold", 0.2))
        skip_geo = bool(payload.get("skip_geometry_check", False))
        brightness_profile = str(payload.get("brightness_profile", "day") or "day")
        brightness_profiles = payload.get("brightness_profiles") if isinstance(payload.get("brightness_profiles"), dict) else {}
        resolution = payload.get("resolution") if isinstance(payload.get("resolution"), (list, tuple)) and len(payload.get("resolution")) == 2 else None
        stand_th = max(0.3, min(0.95, stand_th))
        fall_th = max(0.02, min(stand_th - 0.05, fall_th))

        saved = camera_client.save_calibration(lane_id, pin_positions, pin_radius_px=pin_radius,
                                               pin_shape=pin_shape, pin_radius_ry_px=pin_radius_ry_px,
                                               homography=homography, standing_threshold=stand_th,
                                               fallen_threshold=fall_th, skip_geometry_check=skip_geo,
                                               brightness_profile=brightness_profile, brightness_profiles=brightness_profiles,
                                               resolution=resolution)
        return {"success": True, "lane_id": lane_id, "calibration": saved}

    @app.post("/api/camera/{lane_id}/calibrate/auto")
    async def auto_calibrate_pins(
        lane_id: int,
        camera_client: Optional[CameraClient] = Depends(get_camera_client)
    ):
        if not camera_client:
            raise HTTPException(status_code=500, detail="Camera subsystem not initialized")

        frame = await camera_client.get_snapshot_image(lane_id)
        if frame is None:
            raise HTTPException(status_code=500, detail="Could not acquire frame for auto-calibration")

        try:
            try:
                from calibrate import auto_detect_pins
            except ImportError:
                from tools.calibrate import auto_detect_pins
            detected = auto_detect_pins(frame, expected_count=10)
            if not detected:
                from calibrate import DEFAULT_POSITIONS_1280x800
                detected = DEFAULT_POSITIONS_1280x800
                logger.info("Auto-detection fell back to standard equilateral bowling triangle")
            return {
                "success": True,
                "lane_id": lane_id,
                "pin_positions": detected,
                "count": len(detected)
            }
        except Exception as e:
            logger.error("Auto-calibration error: %s", e)
            raise HTTPException(status_code=500, detail=str(e))

    @app.get("/api/camera/{lane_id}/rake_calibration")
    async def get_rake_calibration(
        lane_id: int,
        camera_client: Optional[CameraClient] = Depends(get_camera_client)
    ):
        if not camera_client:
            raise HTTPException(status_code=500, detail="Camera subsystem not initialized")
        return {"calibration": camera_client.get_rake_calibration(lane_id)}

    @app.post("/api/camera/{lane_id}/rake_calibration")
    async def save_rake_calibration(
        lane_id: int,
        payload: Dict[str, Any] = Body(default={}),
        camera_client: Optional[CameraClient] = Depends(get_camera_client)
    ):
        if not camera_client:
            raise HTTPException(status_code=500, detail="Camera subsystem not initialized")
        points = payload.get("points") or []
        try:
            data = await camera_client.save_rake_calibration(lane_id, points)
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))
        return {"success": True, "calibration": data}

    @app.get("/api/camera/{lane_id}/rake_state")
    async def get_rake_state(
        lane_id: int,
        camera_client: Optional[CameraClient] = Depends(get_camera_client)
    ):
        if not camera_client:
            raise HTTPException(status_code=500, detail="Camera subsystem not initialized")
        return await camera_client.get_rake_state(lane_id)

    @app.get("/api/camera/{lane_id}/snapshot")
    async def get_camera_snapshot(
        lane_id: int,
        camera_client: Optional[CameraClient] = Depends(get_camera_client)
    ):
        if not camera_client:
            raise HTTPException(status_code=500, detail="Camera subsystem not initialized")

        frame, is_live, err = await camera_client.capture_frame_with_meta(lane_id)
        if frame is None:
            raise HTTPException(status_code=500, detail=err or "Failed to capture snapshot from camera")

        import cv2
        ret, buf = cv2.imencode(".jpg", frame, [int(cv2.IMWRITE_JPEG_QUALITY), 85])
        if not ret:
            raise HTTPException(status_code=500, detail="JPEG encoding failed")

        img_b64 = f"data:image/jpeg;base64,{base64.b64encode(buf.tobytes()).decode('ascii')}"
        return JSONResponse({
            "success": True,
            "lane_id": lane_id,
            "image": img_b64,
            "width": int(frame.shape[1]),
            "height": int(frame.shape[0]),
            "is_live": is_live,
            "warning": err if not is_live else None,
            "url": camera_client.get_lane_url(lane_id)
        }, headers={"Cache-Control": "no-store, max-age=0"})

    @app.post("/api/camera/{lane_id}/test")
    async def test_camera_recognition(
        lane_id: int,
        payload: Dict[str, Any] = Body(default={}),
        camera_client: Optional[CameraClient] = Depends(get_camera_client)
    ):
        if not camera_client:
            raise HTTPException(status_code=500, detail="Camera subsystem not initialized")
        res = await camera_client.test_lane_connection(lane_id, payload)
        return res

    @app.post("/api/camera/{lane_id}/validate")
    async def validate_camera_calibration(
        lane_id: int,
        payload: Dict[str, Any] = Body(default={}),
        camera_client: Optional[CameraClient] = Depends(get_camera_client)
    ):
        if not camera_client:
            raise HTTPException(status_code=500, detail="Camera subsystem not initialized")
        warnings: List[str] = []
        cfg = camera_client.get_lane_config(lane_id)
        calib = camera_client.get_calibration_data(lane_id)
        frame, is_live, err = await camera_client.capture_frame_with_meta(lane_id)
        resolution = None
        if frame is not None:
            try:
                resolution = [int(frame.shape[1]), int(frame.shape[0])]
            except Exception:
                pass
        if not is_live:
            warnings.append(err or "камера не отдаёт живой кадр")
        if not calib or not isinstance(calib.get("pin_positions"), dict) or len(calib.get("pin_positions", {})) != 10:
            warnings.append("калибровка кегль отсутствует или неполная (нужно 10 меток)")
        detection = {}
        geometry = {"valid": None, "rows": [], "min_distance": None, "pin_radius": None}
        if frame is not None and calib:
            temp = dict(calib)
            try:
                if payload.get("standing_threshold") is not None:
                    temp["standing_threshold"] = float(payload["standing_threshold"])
                if payload.get("fallen_threshold") is not None:
                    temp["fallen_threshold"] = float(payload["fallen_threshold"])
                if payload.get("brightness_profile") in ("day", "uv"):
                    temp["brightness_profile"] = payload["brightness_profile"]
                if isinstance(payload.get("brightness_profiles"), dict):
                    temp["brightness_profiles"] = payload["brightness_profiles"]
                if isinstance(payload.get("pin_positions"), dict) and len(payload["pin_positions"]) == 10:
                    temp["pin_positions"] = payload["pin_positions"]
            except Exception:
                pass
            try:
                detection = camera_client.detect_pins_detailed(frame, temp)
            except Exception as e:
                warnings.append(f"ошибка детекции: {e}")
                detection = {}
            positions = calib.get("pin_positions") or {}
            if len(positions) == 10:
                pts = []
                for k, v in positions.items():
                    try:
                        pts.append((int(k), float(v[0]), float(v[1])))
                    except Exception:
                        pass
                pos_radius = float(calib.get("pin_radius_px", 25) or 25)
                geometry["pin_radius"] = pos_radius
                if len(pts) == 10:
                    import math
                    mind = None
                    for i in range(len(pts)):
                        for j in range(i + 1, len(pts)):
                            d = math.hypot(pts[i][1] - pts[j][1], pts[i][2] - pts[j][2])
                            mind = d if mind is None else min(mind, d)
                    geometry["min_distance"] = round(mind or 0, 1)
                    if mind is not None and mind < pos_radius * 1.1:
                        warnings.append("метки кегль слишком близко друг к другу — перекалибруйте")
                    ys = sorted(p[2] for p in pts)
                    rows = []
                    for y in ys:
                        if not rows or abs(y - rows[-1][-1]) > max(12.0, pos_radius * 1.15):
                            rows.append([y])
                        else:
                            rows[-1].append(y)
                    counts = sorted(len(r) for r in rows)
                    geometry["rows"] = counts
                    geometry["skipped"] = bool(calib.get("skip_geometry_check"))
                    if not geometry["skipped"] and sorted(counts) not in ([1, 2, 3, 4], [1, 2, 3, 4, 0]):
                        warnings.append(f"геометрия меток не похожа на 10 кегль (строки: {counts})")
                    geometry["valid"] = geometry["skipped"] or not any("геометрия" in w for w in warnings)
            if detection:
                unc = int(detection.get("uncertain_count") or (1 if detection.get("uncertain") else 0))
                ratios = detection.get("ratios") or {}
                near = 0
                st = float(temp.get("standing_threshold", 0.6))
                ft = float(temp.get("fallen_threshold", 0.2))
                for v in ratios.values():
                    try:
                        if ft - 0.08 <= float(v) <= st + 0.08:
                            near += 1
                    except Exception:
                        pass
                if unc > 0:
                    warnings.append(f"есть неуверенные кегли ({unc}); проверьте калибровку/освещение")
                if near >= 3:
                    warnings.append(f"{near} меток близко к порогам — настройте чувствительность")
        return {
            "lane_id": lane_id, "ok": len(warnings) == 0,
            "live": bool(is_live), "camera_warning": err, "resolution": resolution,
            "camera_config": {k: cfg.get(k) for k in ("url", "username", "auth_type", "ignore_pin_calibration")},
            "calibration_exists": bool(calib),
            "detection": detection,
            "geometry": geometry,
            "warnings": warnings,
        }

    # ==================== TV DISPLAY & SIGNAGE API ====================

    @app.get("/api/tv/whoami")
    async def tv_whoami(
        request: Request,
        registry_mgr: RegistryManager = Depends(get_registry_mgr)
    ):
        client_ip = request.client.host if request.client else "127.0.0.1"
        detected_lane = None
        for lane_str, lane_data in registry_mgr.static_lanes.items():
            disp_ip = lane_data.get("display_ip") or lane_data.get("xmp_ip")
            if disp_ip == client_ip:
                if lane_str.isdigit():
                    detected_lane = int(lane_str)
                else:
                    detected_lane = lane_str
                break
        if not detected_lane:
            for key, dev in registry_mgr.devices.items():
                if dev.get("ip") == client_ip or dev.get("display_ip") == client_ip:
                    lane_raw = str(dev.get("lane_id", "")).replace("lane", "")
                    if lane_raw.isdigit():
                        detected_lane = int(lane_raw)
                        break
        return {"lane_id": detected_lane, "ip": client_ip}

    @app.get("/api/display/lane/{lane_id}")
    async def get_display_lane(
        lane_id: int,
        state_mgr: StateManager = Depends(get_state_mgr),
        registry_mgr: RegistryManager = Depends(get_registry_mgr)
    ):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(status_code=404, detail=f"Lane {lane_id} not found")
        display_state = format_display_state(lane, lane_id, registry_mgr, app.state.config)
        return display_state

    @app.get("/api/display/lane/{lane_id}/theme")
    async def get_display_lane_theme(
        lane_id: int,
        registry_mgr: RegistryManager = Depends(get_registry_mgr)
    ):
        lane_str = str(lane_id)
        theme = "modern-dark"
        if lane_str in registry_mgr.static_lanes:
            theme = registry_mgr.static_lanes[lane_str].get("theme", "modern-dark")
        return {"lane_id": lane_id, "theme": theme}

    @app.post("/api/display/lane/{lane_id}/theme")
    async def set_display_lane_theme(
        lane_id: int,
        payload: Dict[str, Any] = Body(default={}),
        registry_mgr: RegistryManager = Depends(get_registry_mgr),
        ws_hub: WebSocketHub = Depends(get_ws_hub)
    ):
        theme = payload.get("theme", "modern-dark")
        lane_str = str(lane_id)
        if lane_str not in registry_mgr.static_lanes:
            registry_mgr.static_lanes[lane_str] = {}
        registry_mgr.static_lanes[lane_str]["theme"] = theme
        if os.path.exists(registry_mgr.lanes_path):
            try:
                with open(registry_mgr.lanes_path, "w", encoding="utf-8") as f:
                    json.dump({"lanes": registry_mgr.static_lanes}, f, indent=2, ensure_ascii=False)
            except Exception as e:
                logger.error("Failed to update lanes.json theme: %s", e)
        # BoWSys: sync theme to lane state (so WS/TV pick it up immediately)
        if lane_id in state_mgr.lanes:
            state_mgr.lanes[lane_id]["theme"] = theme

        await ws_hub.broadcast_to_lane(lane_id, "THEME_CHANGE", {"lane_id": lane_id, "theme": theme})
        # BoWSys: broadcast full lane with new theme so all clients update
        _lane = state_mgr.lanes.get(lane_id)
        if _lane is not None:
            try:
                await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": _lane_camel(_lane)})
            except Exception as _e:
                logger.warning("theme: GAME_UPDATE broadcast failed: %s", _e)
        return {"success": True, "lane_id": lane_id, "theme": theme}

    # ==================== NETWORK SETTINGS ====================

    @app.get("/api/network/settings")
    async def get_network_settings():
        defaults = {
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
        }
        defaults.update(settings_mgr.get().get("networkSettings") or {})
        return defaults

    @app.put("/api/network/settings")
    async def put_network_settings(payload: Dict[str, Any] = Body(default={})):
        settings_mgr.update({"networkSettings": payload})
        merged = settings_mgr.get().get("networkSettings") or {}
        return {"success": True, "networkSettings": merged}

    @app.websocket("/ws")
    async def websocket_endpoint(websocket: WebSocket):
        await websocket.accept()
        ws_hub.register(websocket)
        try:
            _lane_themes = {
                str(_lid): registry_mgr.static_lanes.get(str(_lid), {}).get("theme", "modern-dark")
                for _lid in state_mgr.lanes.keys()
            }
            # INIT_STATE: use _lane_camel for theme injection
            _lanes_camel = []
            for kk, vv in state_mgr.lanes.items():
                _lid = int(kk)
                _l = {**vv, "id": _lid}
                _lc = _lane_camel(_l)
                _lc["id"] = _lid
                _lanes_camel.append(_lc)
            init_payload = json.dumps({
                "type": "INIT_STATE",
                "data": {
                    "lanes": _lanes_camel,
                    "registry": registry_mgr.devices,
                    "themes": _lane_themes,
                    "settings": settings_mgr.get(),
                    "tariffs": tariffs_mgr.get_all(),
                    "stats": stats_mgr.get(),
                    "logs": ring_buffer_handler.get_logs(),
                    "timestamp": int(time.time())
                }
            }, ensure_ascii=False)
            await websocket.send_text(init_payload)

            while True:
                data = await websocket.receive_text()
                try:
                    msg = json.loads(data)
                    msg_type = msg.get("type") or msg.get("action")
                    if msg_type == "subscribe":
                        l_id = msg.get("lane_id")
                        role = msg.get("role", "display")
                        ws_hub.subscribe(websocket, lane_id=l_id, role=role)
                    elif msg_type == "ping":
                        await websocket.send_text(json.dumps({"type": "PONG", "timestamp": int(time.time())}))
                except Exception as e:
                    logger.debug("WS message parse error: %s", e)
        except WebSocketDisconnect:
            logger.info("WS client disconnected")
        except Exception as e:
            logger.debug("WS connection error: %s", e)
        finally:
            ws_hub.unregister(websocket)

    # Optional FrontDesk static HTML route
    frontdesk_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontdesk", "index.html"))
    if os.path.exists(frontdesk_path):
        @app.get("/frontdesk", response_class=HTMLResponse)
        async def serve_frontdesk():
            with open(frontdesk_path, "r", encoding="utf-8") as f:
                return f.read()

    # ==================== SETTINGS / TARIFFS / STATS / SHIFT / LOGS ====================
    @app.get("/api/club/records")
    async def club_records_endpoint():
        from ..modules.club_records import ClubRecords
        return {"records": ClubRecords().get()}

    @app.put("/api/club/records")
    async def club_records_save(payload: Dict[str, Any] = Body(default={})):
        from ..modules.club_records import ClubRecords
        best = payload.get("best")
        if not isinstance(best, list):
            raise HTTPException(status_code=400, detail="best list required")
        return {"success": True, "records": ClubRecords().replace(best)}


    # ══════ Ads ══════
    @app.get("/api/ads")
    async def api_ads_list():
        return {"ads": ads_mgr.list(), "settings": (settings_mgr.get() or {}).get("adsSettings", {})}


    @app.post("/api/ads/paste")
    async def api_ads_paste(payload: Dict[str, Any] = Body(default={})):
        """Создать/обновить HTML-рекламу из полного HTML-скрипта."""
        html = str(payload.get("html") or "").strip()
        if not html:
            raise HTTPException(400, "html required")
        if len(html) > 500_000:
            raise HTTPException(413, "html макс 500 KB")
        name = str(payload.get("name") or "Реклама")[:100]
        try:
            duration = float(payload.get("duration_sec", 10) or 10)
        except Exception:
            duration = 10.0
        duration = max(3.0, min(120.0, duration))
        target = str(payload.get("target", "both")).lower()
        if target not in ("idle", "sleep", "both"): target = "both"
        edit_id = payload.get("id")
        try:
            if edit_id:
                ad = ads_mgr.update(str(edit_id), {
                    "name": name, "duration_sec": duration,
                    "target": target, "html": html,
                })
                if not ad: raise HTTPException(404, "ad not found")
            else:
                ad = ads_mgr.add_html(name, html, duration_sec=duration, target=target)
        except ValueError as ve:
            raise HTTPException(400, str(ve))
        try: await ws_hub.broadcast("ADS_UPDATE", {"ads": ads_mgr.list()})
        except Exception: pass
        return {"ok": True, "ad": ad}

    # ═══════════════════════════════════════════════════════════════════
    # ADS_EXTRAS_V1
    # ═══════════════════════════════════════════════════════════════════
    @app.post("/api/ads/validate")
    async def ads_validate_html(payload: Dict[str, Any] = Body(default={})):
        """Валидация HTML на TV-совместимость."""
        html = str(payload.get("html") or "")
        if not html:
            raise HTTPException(400, "html required")
        try:
            import sys as _sys, pathlib as _pp
            _root = _pp.Path(__file__).resolve().parent.parent.parent
            _tv = _root / "tools" / "reklama_gen"
            if str(_tv) not in _sys.path:
                _sys.path.insert(0, str(_tv))
            from tools.tv_safe import validate_ad_for_tv
            issues = validate_ad_for_tv(html)
            return {"ok": True, "issues": issues,
                    "errors": sum(1 for i in issues if i.get("level") == "err"),
                    "warnings": sum(1 for i in issues if i.get("level") == "warn")}
        except Exception as e:
            logger.exception("ads_validate failed")
            raise HTTPException(500, f"validation error: {e}")


    @app.post("/api/ads/tv-safe-html")
    async def ads_tv_safe_html(payload: Dict[str, Any] = Body(default={})):
        """Трансформация HTML в TV-safe версию."""
        html = str(payload.get("html") or "")
        if not html:
            raise HTTPException(400, "html required")
        try:
            import sys as _sys, pathlib as _pp
            _root = _pp.Path(__file__).resolve().parent.parent.parent
            _tv = _root / "tools" / "reklama_gen"
            if str(_tv) not in _sys.path:
                _sys.path.insert(0, str(_tv))
            from tools.tv_safe import transform_for_tv, validate_ad_for_tv
            before = validate_ad_for_tv(html)
            new_html = transform_for_tv(html)
            after = validate_ad_for_tv(new_html)
            return {"ok": True, "html": new_html,
                    "before": {"errors": sum(1 for i in before if i.get("level")=="err"),
                               "warnings": sum(1 for i in before if i.get("level")=="warn")},
                    "after": {"errors": sum(1 for i in after if i.get("level")=="err"),
                              "warnings": sum(1 for i in after if i.get("level")=="warn")}}
        except Exception as e:
            logger.exception("ads_tv_safe_html failed")
            raise HTTPException(500, f"transform error: {e}")


    @app.post("/api/ads/{ad_id}/play-now")
    async def ads_play_now(ad_id: str, payload: Optional[Dict[str, Any]] = Body(default=None)):
        """Принудительно показать ad на TV (поддержка конкретной дорожки и режима 'Все ТВ')."""
        body = payload if isinstance(payload, dict) else {}
        lane_raw = body.get("lane_id")
        lane_target = int(lane_raw) if (lane_raw is not None and str(lane_raw).strip() not in ("", "0", "all", "None")) else None

        ad_obj: Dict[str, Any] = {}
        try:
            if hasattr(ads_mgr, "get"):
                ad_obj = ads_mgr.get(ad_id) or {}
            elif hasattr(ads_mgr, "get_ad"):
                ad_obj = ads_mgr.get_ad(ad_id) or {}
        except Exception:
            ad_obj = {}

        duration_sec = max(3, min(300, int(body.get("duration_sec") or ad_obj.get("duration_sec") or 10)))
        ad_type = str(ad_obj.get("ad_type") or body.get("ad_type") or "html")
        ad_payload = {
            "ad_id": ad_id,
            "ad_type": ad_type,
            "kind": ad_obj.get("kind", ad_type),
            "url": f"/api/ads/{ad_id}/file" if (ad_obj.get("filename") or ad_type in ("video", "image")) else None,
            "raw_url": f"/api/ads/{ad_id}/raw" if ad_type == "html" else None,
            "name": str(body.get("name") or ad_obj.get("name") or ad_id),
            "duration_sec": duration_sec,
        }
        content = json.dumps(ad_payload, ensure_ascii=False)
        try:
            from server.modules.tv_message_bus import tv_bus as _tvb2
        except ImportError:
            from modules.tv_message_bus import tv_bus as _tvb2

        try:
            targets = [lane_target] if lane_target is not None else sorted(list(state_mgr.lanes.keys()) or list(range(1, 5)))
            for lid in targets:
                _tvb2.send(int(lid), "ad_test", content, duration_ms=duration_sec * 1000, style="celebration")
            try:
                await ws_hub.broadcast("FORCE_AD", {"lane_id": lane_target, "ad": ad_payload})
            except Exception:
                pass
            logger.info("ADS_EXTRAS_V1: play-now ad=%s targets=%s", ad_id, targets)
            return {"ok": True, "ad_id": ad_id, "lane_id": lane_target, "targets": targets, "duration_sec": duration_sec}
        except Exception as e:
            logger.exception("ads_play_now failed")
            raise HTTPException(500, f"play-now error: {e}")




    @app.get("/api/ads/{ad_id}/raw")
    async def api_ads_raw(ad_id: str):
        from fastapi.responses import FileResponse as _FR
        ad = ads_mgr.get(ad_id)
        if not ad or ad.get("ad_type") != "html":
            raise HTTPException(404, "html ad not found")
        path = ads_mgr.get_file_path(ad_id)
        if not path: raise HTTPException(404, "file missing")
        return _FR(str(path), media_type="text/html",
                   headers={"Cache-Control": "no-store, no-cache, must-revalidate"})

    @app.post("/api/ads/upload")
    async def api_ads_upload(request: Request):
        try:
            form = await request.form()
        except Exception as e:
            raise HTTPException(400, f"multipart required: {e}")
        up = form.get("file")
        if up is None:
            raise HTTPException(400, "field 'file' required")
        data = await up.read()
        name = str(form.get("name") or "Реклама")[:100]
        try:
            duration = float(form.get("duration_sec", 10) or 10)
        except Exception:
            duration = 10.0
        duration = max(3.0, min(300.0, duration))
        target = str(form.get("target", "both")).lower()
        if target not in ("idle", "sleep", "both"): target = "both"
        try:
            ad = ads_mgr.add_video(name, data, duration_sec=duration, target=target)
        except ValueError as ve:
            raise HTTPException(400, str(ve))
        try: await ws_hub.broadcast("ADS_UPDATE", {"ads": ads_mgr.list()})
        except Exception: pass
        return {"ok": True, "ad": ad}

    @app.post("/api/ads/create")
    async def api_ads_create(payload: Dict[str, Any] = Body(default={})):
        tpl = str(payload.get("template") or "").strip()
        params = payload.get("params") or {}
        name = str(payload.get("name") or f"CSS: {tpl}")[:100]
        try:
            duration = float(payload.get("duration_sec", 8) or 8)
        except Exception: duration = 8.0
        duration = max(3.0, min(60.0, duration))
        target = str(payload.get("target", "both")).lower()
        if target not in ("idle", "sleep", "both"): target = "both"
        try:
            ad = ads_mgr.add_css(name, tpl, params, duration_sec=duration, target=target)
        except ValueError as ve:
            raise HTTPException(400, str(ve))
        try: await ws_hub.broadcast("ADS_UPDATE", {"ads": ads_mgr.list()})
        except Exception: pass
        return {"ok": True, "ad": ad}

    @app.delete("/api/ads/{ad_id}")
    async def api_ads_delete(ad_id: str):
        if not ads_mgr.delete(ad_id): raise HTTPException(404, "ad not found")
        try: await ws_hub.broadcast("ADS_UPDATE", {"ads": ads_mgr.list()})
        except Exception: pass
        return {"ok": True}

    @app.put("/api/ads/{ad_id}")
    async def api_ads_update(ad_id: str, payload: Dict[str, Any] = Body(default={})):
        ad = ads_mgr.update(ad_id, payload or {})
        if not ad: raise HTTPException(404, "ad not found")
        try: await ws_hub.broadcast("ADS_UPDATE", {"ads": ads_mgr.list()})
        except Exception: pass
        return {"ok": True, "ad": ad}

    @app.post("/api/ads/reorder")
    async def api_ads_reorder(payload: Dict[str, Any] = Body(default={})):
        order = payload.get("order") or []
        if not isinstance(order, list): raise HTTPException(400, "order must be list")
        ads_mgr.reorder([str(x) for x in order])
        try: await ws_hub.broadcast("ADS_UPDATE", {"ads": ads_mgr.list()})
        except Exception: pass
        return {"ok": True, "ads": ads_mgr.list()}

    @app.get("/api/ads/{ad_id}/file")
    async def api_ads_file(ad_id: str):
        from fastapi.responses import FileResponse as _FR
        ad = ads_mgr.get(ad_id)
        if not ad: raise HTTPException(404, "ad not found")
        path = ads_mgr.get_file_path(ad_id)
        if not path: raise HTTPException(404, "file missing")
        return _FR(str(path), media_type=ad.get("mime", "application/octet-stream"),
                   headers={"Cache-Control": "public, max-age=3600"})

    @app.put("/api/settings/ads")
    async def api_ads_settings_update(payload: Dict[str, Any] = Body(default={})):
        current = (settings_mgr.get() or {}).get("adsSettings", {}) or {}
        merged = {**current, **(payload or {})}
        settings_mgr.update({"adsSettings": merged})
        try: await ws_hub.broadcast("SETTINGS_UPDATE", {"settings": sanitize_settings_for_client(settings_mgr.get(), False)})
        except Exception: pass
        return {"ok": True, "adsSettings": merged}

    @app.get("/api/settings")
    async def get_settings(request: Request = None):
        user = _current_user(request)
        can_sec = bool((user or {}).get("permissions", {}).get("manageSystem")) if auth_mgr.is_auth_enabled() else False
        return {"settings": sanitize_settings_for_client(settings_mgr.get(), can_view_secrets=can_sec)}


    # ══════ Club Logo (upload/serve/delete) ══════
    @app.get("/api/club/logo")
    async def get_club_logo():
        """Serve uploaded club logo (cached 1 day; URL includes ?v=updated_at for cache-busting)."""
        import os as _os
        from fastapi.responses import FileResponse as _FR
        cfg = settings_mgr.get() or {}
        cl = (cfg.get("clubLogo") or {}) if isinstance(cfg, dict) else {}
        fn = cl.get("filename") if isinstance(cl, dict) else None
        if not fn:
            raise HTTPException(404, "no logo")
        path = _os.path.join("data", str(fn))
        if not _os.path.exists(path):
            raise HTTPException(404, "logo file missing")
        return _FR(path, media_type=cl.get("mime", "application/octet-stream"),
                   headers={"Cache-Control": "public, max-age=86400"})

    @app.post("/api/settings/club-logo")
    async def upload_club_logo(request: Request):
        """Upload club logo (multipart 'file'). Validates format/size, sanitizes SVG, saves to data/club_logo.*"""
        import os as _os, re as _re, time as _t, glob as _glob
        try:
            form = await request.form()
        except Exception as e:
            raise HTTPException(400, f"multipart required: {e}")
        up = form.get("file")
        if up is None:
            raise HTTPException(400, "field 'file' is required")
        data = await up.read()
        if not data:
            raise HTTPException(400, "empty file")
        if len(data) > 2 * 1024 * 1024:
            raise HTTPException(413, "Файл больше 2 МБ")
        # Detect format by magic bytes
        head = data[:16]
        ext = None
        mime = "application/octet-stream"
        if head.startswith(b"\x89PNG\r\n"):
            ext, mime = "png", "image/png"
        elif head.startswith(b"\xff\xd8\xff"):
            ext, mime = "jpg", "image/jpeg"
        elif head.startswith(b"RIFF") and len(data) > 12 and data[8:12] == b"WEBP":
            ext, mime = "webp", "image/webp"
        elif b"<svg" in data[:512] or b"<?xml" in data[:100]:
            ext, mime = "svg", "image/svg+xml"
        else:
            raise HTTPException(400, "Формат не поддерживается: PNG, JPEG, WebP, SVG")
        # SVG sanitize — strip <script> and on* handlers (defense-in-depth)
        if ext == "svg":
            try:
                text = data.decode("utf-8", errors="replace")
                text = _re.sub(r"<script[^>]*>[\s\S]*?</script>", "", text, flags=_re.IGNORECASE)
                text = _re.sub(r'\son\w+\s*=\s*"[^"]*"', "", text, flags=_re.IGNORECASE)
                text = _re.sub(r"\son\w+\s*=\s*'[^']*'", "", text, flags=_re.IGNORECASE)
                data = text.encode("utf-8")
            except Exception:
                pass
        # Save (delete old files with any ext)
        _os.makedirs("data", exist_ok=True)
        for old in _glob.glob("data/club_logo.*"):
            try: _os.remove(old)
            except Exception: pass
        filename = f"club_logo.{ext}"
        with open(_os.path.join("data", filename), "wb") as f:
            f.write(data)
        ts = _t.time()
        meta = {
            "filename": filename,
            "url": f"/api/club/logo?v={int(ts)}",
            "mime": mime,
            "size": len(data),
            "updated_at": ts,
        }
        settings_mgr.update({"clubLogo": meta})
        try:
            await ws_hub.broadcast("SETTINGS_UPDATE", {"settings": sanitize_settings_for_client(settings_mgr.get(), False)})
        except Exception:
            pass
        return {"ok": True, "clubLogo": meta}

    @app.delete("/api/settings/club-logo")
    async def delete_club_logo():
        """Remove club logo file + clear settings."""
        import os as _os, glob as _glob
        for old in _glob.glob("data/club_logo.*"):
            try: _os.remove(old)
            except Exception: pass
        settings_mgr.update({"clubLogo": None})
        try:
            await ws_hub.broadcast("SETTINGS_UPDATE", {"settings": sanitize_settings_for_client(settings_mgr.get(), False)})
        except Exception:
            pass
        return {"ok": True}

    @app.put("/api/settings")
    async def put_settings(
        payload: Dict[str, Any] = Body(default={}),
        ws_hub: WebSocketHub = Depends(get_ws_hub),
        udp_sender: UDPSender = Depends(get_udp_sender),
        registry_mgr: RegistryManager = Depends(get_registry_mgr),
    ):
        old = settings_mgr.get()
        clean_payload = dict(payload or {})
        clean_payload.pop("staffData", None)
        if isinstance(clean_payload.get("gameSettings"), dict):
            gs_in = dict(clean_payload["gameSettings"])
            gs_in.pop("hasAdultPassword", None)
            if gs_in.get("adultPassword") in ("********", None) or (gs_in.get("adultPassword") == "" and not gs_in.pop("clearAdultPassword", False)):
                gs_in.pop("adultPassword", None)
            clean_payload["gameSettings"] = gs_in
        if isinstance(clean_payload.get("firmwareSettings"), dict):
            fw_in = dict(clean_payload["firmwareSettings"])
            fw_in.pop("hasOtaPassword", None)
            if fw_in.get("otaPassword") in ("********", None) or (fw_in.get("otaPassword") == "" and not fw_in.pop("clearOtaPassword", False)):
                fw_in.pop("otaPassword", None)
            clean_payload["firmwareSettings"] = fw_in
        updated = settings_mgr.update(clean_payload)
        old_gs = old.get("gameSettings") or {}
        new_gs = updated.get("gameSettings") or {}
        # SET_IDLE_TIMEOUT — только при реальном изменении
        try:
            old_idle = int(old_gs.get("pwrIdleTimeoutSec", 70))
            new_idle = int(new_gs.get("pwrIdleTimeoutSec", 70))
            if old_idle != new_idle:
                for dev_key, dev in (registry_mgr.devices or {}).items():
                    ip = dev.get("ip") or dev.get("ip_address")
                    if ip:
                        udp_sender.set_idle_timeout(ip, new_idle)
        except Exception as e:
            logger.warning("put_settings: set_idle_timeout failed: %s", e)
        # SET_TIMERS — только при изменении любого из защитных таймеров
        try:
            keys = ("sensorFaultWaitMs", "safetyToPinsMs", "postImpactMs", "foulLockMs", "safeGuardMs")
            defaults = {"sensorFaultWaitMs": 4000, "safetyToPinsMs": 3500, "postImpactMs": 2600,
                        "foulLockMs": 800, "safeGuardMs": 2500}
            old_vals = tuple(int(old_gs.get(k, defaults[k])) for k in keys)
            new_vals = tuple(int(new_gs.get(k, defaults[k])) for k in keys)
            if old_vals != new_vals:
                timers_cmd = ("SET_TIMERS:bd2=%d:safety=%d:post=%d:foul=%d:guard=%d" % new_vals)
                for dev_key, dev in (registry_mgr.devices or {}).items():
                    ip = dev.get("ip") or dev.get("ip_address")
                    ver = str(dev.get("version") or dev.get("ver") or "")
                    try:
                        vt = tuple(int(x) for x in ver.split(".")[:3]) if ver else (0,)
                        supported = vt >= (6, 2, 0)
                    except Exception:
                        supported = False
                    if ip and supported:
                        udp_sender.send_command(ip, timers_cmd)
        except Exception as e:
            logger.warning("put_settings: set_timers failed: %s", e)
        # SET_POLARITY — только при изменении sensorPolarity
        try:
            old_pol = (old_gs.get("sensorPolarity") or {})
            new_pol = (new_gs.get("sensorPolarity") or {})
            if old_pol != new_pol and hasattr(registry_mgr, "apply_sensor_polarity"):
                _n = registry_mgr.apply_sensor_polarity(udp_sender, settings_mgr)
                logger.info("[POLARITY] re-applied to %d device(s) after settings change", _n)
        except Exception as e:
            logger.warning("put_settings: apply_sensor_polarity failed: %s", e)
            # SET_NOISE — при изменении параметров EMI-фильтра (SET_NOISE_SYNC_V1)
            try:
                n_keys = ("noiseMinBdUs", "noiseMinFolUs", "noiseMin2ndUs", "inputBlankRelayMs", "minDtMs", "pwrAutoWake")
                if any(old_gs.get(k) != new_gs.get(k) for k in n_keys):
                    _nn = _apply_fbox_noise_settings()
                    logger.info("[NOISE] applied SET_NOISE to %d device(s)", _nn)
            except Exception as e:
                logger.warning("put_settings: apply_fbox_noise failed: %s", e)
        await ws_hub.broadcast("SETTINGS_UPDATE", {"settings": sanitize_settings_for_client(updated, False)})
        return {"success": True, "settings": updated}

    # ==================== BACKUPS ====================
    @app.get("/api/backups")
    async def list_backups():
        from ..modules.backup_manager import BackupManager
        return {"backups": BackupManager().list_backups()}

    @app.post("/api/backups/create")
    async def create_backup():
        from ..modules.backup_manager import BackupManager
        path = BackupManager().create("manual")
        return {"success": bool(path), "path": path}


    @app.post("/api/system/reset-data")
    async def api_system_reset_data(payload: Dict[str, Any] = Body(default={}), request: Request = None):
        """Безопасная очистка БД/статистики/дорожек с предварительным авто-бэкапом."""
        user = _require_perm(request, "manageSystem")
        confirm = str((payload or {}).get("confirm") or "").strip().upper()
        if confirm not in ("ОЧИСТИТЬ", "RESET"):
            raise HTTPException(status_code=400, detail="Для подтверждения введите слово ОЧИСТИТЬ")

        scope = str((payload or {}).get("scope") or "stats_and_shifts").strip()
        if scope not in ("stats_and_shifts", "games_and_lanes", "full_club_reset"):
            raise HTTPException(status_code=400, detail="Неизвестный режим очистки")

        from ..modules.backup_manager import BackupManager
        from ..modules.persistence import atomic_write_json, lane_snapshot
        backup_path = BackupManager().create(f"before-reset-{scope}")
        cip = request.client.host if (request and request.client) else ""
        actor_name = user.get("name", "Администратор")
        cleared_items = []

        if scope in ("stats_and_shifts", "full_club_reset"):
            stats_mgr.reset_all()
            auth_mgr.clear_shift_history(actor=actor_name, ip=cip)
            cleared_items.extend(["Статистика и касса (stats.json)", "История смен"])

            for rec_file, empty_val in [
                ("data/club_records.json", {"records": []}),
                ("data/tournament.json", {"active": False, "sessions": {}}),
            ]:
                p_rec = Path(rec_file)
                if p_rec.exists():
                    atomic_write_json(p_rec, empty_val, fsync=True)
                    cleared_items.append(rec_file)

        if scope in ("games_and_lanes", "full_club_reset"):
            for lid, lane in list(state_mgr.lanes.items()):
                if isinstance(lane, dict):
                    lane["status"] = "free"
                    lane["mode"] = "games"
                    lane["players"] = []
                    lane["current_player"] = 0
                    lane["current_frame"] = 1
                    lane["time_left_min"] = 0
                    lane["paid"] = False
                    lane["game_over"] = False
                    lane["game_results"] = None
                    lane.pop("session_id", None)
                    try:
                        await ws_hub.broadcast("GAME_UPDATE", _lane_payload(lid, lane))
                    except Exception:
                        pass
            lane_snapshot.save(state_mgr.lanes)
            cleared_items.append("Активные сессии и снапшот дорожек")

        if scope == "full_club_reset":
            messages_list.clear()
            save_messages()
            format_display_state._messages = messages_list
            cleared_items.append("Объявления и бегущая строка (messages.json)")

        auth_mgr.log_audit(
            actor_name,
            user.get("roleId", "owner"),
            "DATABASE_RESET",
            f"scope={scope}, backup={backup_path}",
            ip=cip,
        )
        logger.warning("[SYSTEM] Database reset executed by %s (scope=%s, backup=%s)", actor_name, scope, backup_path)
        return {
            "ok": True,
            "scope": scope,
            "backup": backup_path,
            "cleared": cleared_items,
            "message": f"Очистка выполнена. Резервная копия сохранена: {backup_path or 'создана'}",
        }

    @app.post("/api/backups/restore")
    async def restore_backup(payload: Dict[str, Any] = Body(default={})):
        from ..modules.backup_manager import BackupManager
        name = str(payload.get("name") or "").strip()
        if not name or "/" in name or ".." in name:
            raise HTTPException(status_code=400, detail="Некорректное имя бэкапа")
        try:
            copied = BackupManager().restore_backup(name)
        except FileNotFoundError:
            raise HTTPException(status_code=404, detail="Бэкап не найден")
        return {"success": True, "restored_files": copied,
                "note": "Для применения настроек перезапустите сервер"}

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

    @app.post("/api/lanes/{lane_id}/pause")
    async def lane_pause(lane_id: int, state_mgr: StateManager = Depends(get_state_mgr), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane: raise HTTPException(404, "Lane not found")
        lane["status"] = "paused"
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        return {"success": True, "lane": _lane_camel(lane)}

    @app.post("/api/lanes/{lane_id}/resume")
    async def lane_resume(lane_id: int, state_mgr: StateManager = Depends(get_state_mgr), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane: raise HTTPException(404, "Lane not found")
        lane["status"] = "busy"
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        return {"success": True, "lane": _lane_camel(lane)}

    @app.post("/api/lanes/{lane_id}/paid")
    async def lane_paid(lane_id: int, payload: Dict[str, Any] = Body(default={}),
                        state_mgr: StateManager = Depends(get_state_mgr), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane: raise HTTPException(404, "Lane not found")
        lane["is_paid"] = bool(payload.get("is_paid", payload.get("isPaid", True)))
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        return {"success": True, "lane": _lane_camel(lane)}

    @app.patch("/api/lanes/{lane_id}")
    async def lane_update(lane_id: int, payload: Dict[str, Any] = Body(default={}),
                          state_mgr: StateManager = Depends(get_state_mgr),
                          tariff_engine: TariffEngine = Depends(get_tariff_engine),
                          ws_hub: WebSocketHub = Depends(get_ws_hub)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane: raise HTTPException(404, "Lane not found")
        new_dur = None
        if "duration" in payload and payload["duration"] is not None:
            new_dur = max(0, int(payload["duration"]))
            lane["duration"] = new_dur
        elif "time_left_min" in payload and payload["time_left_min"] is not None:
            new_dur = max(0, int(payload["time_left_min"]))
        elif "timeLeft" in payload and payload["timeLeft"] is not None:
            new_dur = max(0, int(payload["timeLeft"]))

        if new_dur is not None:
            lane["time_left_min"] = new_dur
            if new_dur > 0:
                lane.pop("time_expired_message", None)
                lane.pop("expired_at", None)
                lane["_last_time_tick"] = time.time()
                lane["last_activity_at"] = time.time()
                if lane.get("status") in ("time_expired", "finished"):
                    lane["status"] = "busy"
                    lane["allow_current_frame"] = False
                    await tariff_engine.start_lane_power(lane_id)
                    logger.info("REST: Lane %d re-activated (busy + POWER_ON) via manual time edit (%d min)", lane_id, new_dur)

        if "tariffId" in payload:
            t = tariffs_mgr.find(payload.get("tariffId"))
            if t: lane["tariff"] = t
        if "tariff" in payload and isinstance(payload["tariff"], dict):
            lane["tariff"] = payload["tariff"]
        state_mgr._persist()
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        return {"success": True, "lane": _lane_camel(lane)}

    # === ROSTER_API_V2 ===
    @app.post("/api/lanes/{lane_id}/players")
    async def lane_add_player_v2(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        lane = state_mgr.lanes.get(lane_id)
        if not lane: raise HTTPException(404, "Lane not found")
        name = str(payload.get("name") or payload.get("playerName") or "").strip()[:32]
        if not name: raise HTTPException(400, "name required")
        cur_frame = max(1, int(lane.get("current_frame", 1) or 1))
        max_frames = 10
        mode = str(lane.get("mode", ""))
        if mode.startswith("mad_"):
            try: max_frames = int(mode.split("_")[1])
            except Exception: max_frames = 10
        np = {"name": name, "rolls": [], "frames": [], "total_score": 0, "stickers": []}
        if lane.get("status") in ("busy", "paused", "time_expired") and cur_frame > 1:
            skipped = min(cur_frame - 1, max_frames - 1)
            np["rolls"] = [0, 0] * skipped
            try: BowlingScorer.recalculate_player(np, max_frames=max_frames)
            except Exception: pass
        lane.setdefault("players", []).append(np)
        try: state_mgr._persist()
        except Exception: pass
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        return {"success": True, "lane": _lane_camel(lane)}

    @app.post("/api/lanes/{lane_id}/players/reorder")
    async def lane_reorder_players(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        """Изменить порядок игроков с сохранением текущего хода."""
        lane = state_mgr.lanes.get(lane_id)
        if not lane: raise HTTPException(404, "Lane not found")
        players = lane.get("players") or []
        from_idx = int(payload.get("from_idx", -1))
        to_idx = int(payload.get("to_idx", -1))
        if not (0 <= from_idx < len(players) and 0 <= to_idx < len(players)):
            raise HTTPException(400, "Invalid player indices")
        if from_idx == to_idx:
            return {"success": True, "lane": _lane_camel(lane)}
        cur_idx = int(lane.get("current_player_idx", 0) or 0)
        cur_obj = players[cur_idx] if 0 <= cur_idx < len(players) else None
        moved = players.pop(from_idx)
        players.insert(to_idx, moved)
        if cur_obj is not None:
            for i, pl in enumerate(players):
                if pl is cur_obj:
                    lane["current_player_idx"] = i; break
        try: state_mgr._persist()
        except Exception: pass
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        return {"success": True, "lane": _lane_camel(lane)}

    # === /ROSTER_API_V2 ===

    @app.delete("/api/lanes/{lane_id}/players/{player_idx}")
    async def lane_remove_player(lane_id: int, player_idx: int,
                                 state_mgr: StateManager = Depends(get_state_mgr), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane: raise HTTPException(404, "Lane not found")
        players = lane.get("players", [])
        if player_idx < 0 or player_idx >= len(players):
            raise HTTPException(404, "Player not found")
        cur_idx = int(lane.get("current_player_idx", 0) or 0)
        players.pop(player_idx)
        if not players:
            lane["current_player_idx"] = 0
            lane["ball_in_frame"] = 1
        elif player_idx < cur_idx:
            lane["current_player_idx"] = max(0, cur_idx - 1)
        elif player_idx == cur_idx:
            lane["ball_in_frame"] = 1
            lane["standing_pins"] = list(range(1, 11))
            if cur_idx >= len(players):
                lane["current_player_idx"] = 0
                lane["current_frame"] = min(10, int(lane.get("current_frame", 1) or 1) + 1)
        try: state_mgr._persist()
        except Exception: pass
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        return {"success": True, "lane": _lane_camel(lane)}

    @app.post("/api/lanes/{lane_id}/link/{target_lane_id}")
    async def lane_link(lane_id: int, target_lane_id: int,
                        state_mgr: StateManager = Depends(get_state_mgr), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        src = state_mgr.lanes.get(lane_id); dst = state_mgr.lanes.get(target_lane_id)
        if not src or not dst: raise HTTPException(404, "Lane not found")
        if src.get("linked_lane_id") == target_lane_id:
            src.pop("linked_lane_id", None); dst.pop("linked_lane_id", None)
        else:
            src["linked_lane_id"] = target_lane_id; dst["linked_lane_id"] = lane_id
        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": src})
        await ws_hub.broadcast("STATUS", {"lane_id": target_lane_id, "lane": dst})
        return {"success": True}

    # ==================== TEST CAMERA FRAMES ====================
    try:
        if Path("data/test").is_dir():
            app.mount("/test-cam", StaticFiles(directory="data/test"), name="test-cam")
            logger.info("[BOOT] /test-cam mounted from data/test")
    except Exception as _e:
        logger.warning("[BOOT] test-cam mount failed: %s", _e)

    # ==================== SPA (React) ====================
    from fastapi.responses import FileResponse
    DIST_DIR = Path("dist").resolve()
    if (DIST_DIR / "assets").is_dir():
        app.mount("/assets", StaticFiles(directory=DIST_DIR / "assets"), name="assets")
    if (DIST_DIR / "fonts").is_dir():
        app.mount("/fonts", StaticFiles(directory=DIST_DIR / "fonts"), name="fonts")

    def _spa_response():
        idx = DIST_DIR / "index.html"
        if idx.is_file():
            return FileResponse(idx)
        return HTMLResponse("<h1>UI не собран</h1><p>Выполни <code>npm run build</code>.</p>", status_code=503)

    # BoWSys PWA static files (manifest, sw, icons)
    @app.get("/manifest.json", include_in_schema=False)
    async def _pwa_manifest():
        p = Path("dist/manifest.json")
        if p.is_file():
            return FileResponse(p, media_type="application/manifest+json")
        p2 = Path("public/manifest.json")
        if p2.is_file():
            return FileResponse(p2, media_type="application/manifest+json")
        raise HTTPException(404)

    @app.get("/sw.js", include_in_schema=False)
    async def _pwa_sw():
        p = Path("dist/sw.js")
        if p.is_file():
            return FileResponse(p, media_type="application/javascript",
                                headers={"Service-Worker-Allowed": "/", "Cache-Control": "no-cache"})
        p2 = Path("public/sw.js")
        if p2.is_file():
            return FileResponse(p2, media_type="application/javascript",
                                headers={"Service-Worker-Allowed": "/", "Cache-Control": "no-cache"})
        raise HTTPException(404)

    @app.get("/icon-192.svg", include_in_schema=False)
    async def _pwa_icon192():
        for base in ("dist", "public"):
            p = Path(base) / "icon-192.svg"
            if p.is_file():
                return FileResponse(p, media_type="image/svg+xml")
        raise HTTPException(404)

    @app.get("/icon-512.svg", include_in_schema=False)
    async def _pwa_icon512():
        for base in ("dist", "public"):
            p = Path(base) / "icon-512.svg"
            if p.is_file():
                return FileResponse(p, media_type="image/svg+xml")
        raise HTTPException(404)

    @app.get("/favicon.ico", include_in_schema=False)
    async def _favicon():
        from fastapi.responses import Response
        _ico = bytes([
            0,0,1,0,1,0,1,1,0,0,1,0,24,0,48,0,0,0,22,0,0,0,40,0,0,0,
            1,0,0,0,2,0,0,0,1,0,24,0,0,0,0,0,4,0,0,0,0,0,0,0,0,0,0,0,
            0,0,0,0,0,0,255,255,255,0,0,0
        ])
        return Response(content=_ico, media_type="image/x-icon")

    for _route in ("/", "/admin", "/admin/{section}", "/operator", "/tv", "/tv/{lane_id:int}", "/server", "/equipment"):
        app.add_api_route(_route, _spa_response, methods=["GET"], include_in_schema=False)

    # === ORDER_RATING_V1 ===
    @app.post("/api/lanes/{lane_id}/show_rating")
    async def _or_show_rating(lane_id: int):
        _lane = state_mgr.lanes.get(lane_id) or state_mgr.lanes.get(str(lane_id))
        if not _lane:
            return {"ok": False, "error": "lane not found"}
        _payload = _or_aggregate_order_rating(_lane)
        print(f"[RATING] show_rating: lane={lane_id} order={_payload.get('orderId')} gamesCount={_payload.get('gamesCount')} rows={len(_payload.get('rows', []))}", flush=True)
        _payload["laneId"] = lane_id
        import json as _or_json, time as _or_time
        try:
            from server.modules.tv_message_bus import tv_bus as _tvb
        except Exception:
            try:
                from modules.tv_message_bus import tv_bus as _tvb
            except Exception:
                _tvb = None
        if _tvb is not None:
            try:
                _tvb.send(lane_id, "order_rating", _or_json.dumps(_payload), duration_ms=15000, style="celebration")
            except Exception:
                pass
        # === WS broadcast (final) ===
        try:
            await ws_hub.broadcast_to_lane(lane_id, "TV_MESSAGE", {
                "lane_id": lane_id,
                "kind": "order_rating",
                "content": _or_json.dumps(_payload),
                "style": "celebration",
                "ts": _or_time.time(),
                "duration_ms": 15000,
            })
            print(f"[RATING] WS broadcast sent to lane {lane_id} rows={len(_payload.get('rows', []))}", flush=True)
        except Exception as _ws_err:
            print(f"[RATING] WS broadcast FAILED: {_ws_err}", flush=True)
        # === /WS broadcast (final) ===
        return {"ok": True, **_payload}

    @app.get("/api/lanes/{lane_id}/order_rating")
    async def _or_get_order_rating(lane_id: int):
        _lane = state_mgr.lanes.get(lane_id) or state_mgr.lanes.get(str(lane_id))
        if not _lane:
            return {"ok": False, "error": "lane not found"}
        return {"ok": True, **_or_aggregate_order_rating(_lane)}
    # === /ORDER_RATING_V1 ===

    # === REFERENCE ENDPOINTS ===
    @app.post("/api/camera/{lane_id}/save_reference")
    async def _cam_save_reference(lane_id: int, payload: dict = Body(...)):
        ref_type = (payload or {}).get("ref_type", "")
        if ref_type not in ("empty", "full"):
            raise HTTPException(400, "ref_type must be 'empty' or 'full'")
        res = await camera_client.save_reference(lane_id, ref_type)
        if not res.get("ok"):
            raise HTTPException(500, res.get("error", "save failed"))
        return res

    @app.get("/api/camera/{lane_id}/reference_status")
    async def _cam_reference_status(lane_id: int):
        return camera_client.get_reference_status(lane_id)

    @app.delete("/api/camera/{lane_id}/reference")
    async def _cam_delete_reference(lane_id: int, ref_type: str = ""):
        import os as _os
        if ref_type not in ("empty", "full"):
            raise HTTPException(400, "ref_type required")
        path = camera_client._reference_path(lane_id, ref_type)
        if _os.path.exists(path):
            _os.remove(path)
        return {"ok": True}
    # === /REFERENCE ENDPOINTS ===


    # === SENSOR_WIZARD_API_V1 ===
    def _send_udp_cmd(ip: str, cmd: str):
        for _meth in ("send_command", "send_raw", "send"):
            _f = getattr(udp_sender, _meth, None)
            if callable(_f):
                try:
                    _f(ip, cmd); return
                except TypeError:
                    _f(ip, cmd, port=8890); return
        import socket as _sk
        _s = _sk.socket(_sk.AF_INET, _sk.SOCK_DGRAM)
        _s.sendto(cmd.encode("ascii"), (ip, 8890)); _s.close()

    @app.post("/api/debug/lanes/{lane_id}/sensor-calib-mode")
    async def sensor_calib_mode(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if not ip:
            raise HTTPException(404, "FBox для этой дорожки не найден")
        enable = 1 if bool(payload.get("enable", True)) else 0
        _send_udp_cmd(ip, f"CALIB_MODE:{enable}")
        return {"ok": True, "lane_id": lane_id, "calib_mode": bool(enable)}

    @app.get("/api/debug/lanes/{lane_id}/sensor-live")
    async def sensor_live_sample(lane_id: int):
        """Прямой опрос FBox (GET_PINS по UDP 8890) для мастера BD1/BD2."""
        import socket
        ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if not ip:
            raise HTTPException(404, "FBox для этой дорожки не привязан")
        lane = state_mgr.lanes.get(lane_id) or {}
        raw = {}
        resp_txt = ""
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.settimeout(0.6)
        try:
            s.sendto(b"GET_PINS", (ip, 8890))
            data, _ = s.recvfrom(1024)
            resp_txt = data.decode("utf-8", errors="ignore").strip()
            if "PINS:" in resp_txt:
                for pair in resp_txt.split("PINS:")[1].split(":"):
                    if "=" in pair:
                        k, v = pair.split("=", 1)
                        raw[k.strip()] = v.strip()
        except Exception as e:
            return {"ok": False, "error": f"Нет ответа от FBox ({ip}): {e}", "ip": ip}
        finally:
            s.close()
        def _i(k):
            try: return int(raw.get(k, 0) or 0)
            except Exception: return 0
        return {
            "ok": True, "lane_id": lane_id, "ip": ip, "raw": resp_txt,
            "bd1": _i("bd1"), "bd2": _i("bd2"),
            "raw_bd1": _i("raw_bd1"), "raw_bd2": _i("raw_bd2"),
            "w_bd1_us": _i("w_bd1"), "w_bd2_us": _i("w_bd2"),
            "t12_ms": _i("w_t12") or _i("t12"),
            "spd_cms": int(lane.get("spd_cms", 0) or 0),
            "ver": raw.get("ver", "?"),
        }

    @app.post("/api/debug/lanes/{lane_id}/sensor-calib-apply")
    async def sensor_calib_apply(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        """Сохраняет и применяет пороги BD1/BD2 + полярность на FBox."""
        gs_patch = {}
        if "noiseMinBdUs" in payload:
            gs_patch["noiseMinBdUs"] = max(100, min(20000, int(payload["noiseMinBdUs"])))
        if "minDtMs" in payload:
            gs_patch["minDtMs"] = max(20, min(500, int(payload["minDtMs"])))
        if "sensorFaultWaitMs" in payload:
            gs_patch["sensorFaultWaitMs"] = max(1500, min(15000, int(payload["sensorFaultWaitMs"])))
        if isinstance(payload.get("sensorPolarity"), dict):
            cur_pol = dict((settings_mgr.get().get("gameSettings") or {}).get("sensorPolarity") or {})
            for k in ("bd1", "bd2"):
                if payload["sensorPolarity"].get(k) in ("high", "low"):
                    cur_pol[k] = payload["sensorPolarity"][k]
            gs_patch["sensorPolarity"] = cur_pol
        if gs_patch:
            settings_mgr.update({"gameSettings": gs_patch})
        n_pol = registry_mgr.apply_sensor_polarity(udp_sender, settings_mgr) if hasattr(registry_mgr, "apply_sensor_polarity") else 0
        n_noise = _apply_fbox_noise_settings()
        gs_now = (settings_mgr.get().get("gameSettings") or {})
        timers_cmd = "SET_TIMERS:bd2=%d:safety=%d:post=%d:foul=%d:guard=%d" % (
            int(gs_now.get("sensorFaultWaitMs", 6500)),
            int(gs_now.get("safetyToPinsMs", 900)),
            int(gs_now.get("postImpactMs", 2600)),
            int(gs_now.get("foulLockMs", 800)),
            int(gs_now.get("safeGuardMs", 2500)),
        )
        ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if ip:
            _send_udp_cmd(ip, "CALIB_MODE:0")
            _send_udp_cmd(ip, timers_cmd)
        logger.info("[SENSOR-WIZARD] lane=%d applied: %s (pol=%d, noise=%d)", lane_id, gs_patch, n_pol, n_noise)
        return {"ok": True, "applied": gs_patch, "devices_updated": max(n_pol, n_noise)}
    # === /SENSOR_WIZARD_API_V1 ===


    @app.post("/api/firmware/compile")
    async def api_firmware_compile():
        """Сборка прошивки FBox7 из исходников на сервере."""
        fm = getattr(app.state, "fw_mgr", None)
        if fm is None:
            raise HTTPException(500, "firmware_mgr not available")
        res = await fm.compile_from_source()
        if not res.get("ok"):
            raise HTTPException(status_code=400, detail=res.get("error") or "Compile failed")
        return res


    # === ANDROID TV APK INSTALLER V1 ===
    @app.get("/downloads/{filename}")
    async def api_download_file(filename: str):
        if "/" in filename or ".." in filename or "\\" in filename:
            raise HTTPException(status_code=400, detail="Invalid filename")
        target = Path("dist/downloads") / filename
        if not target.exists() or not target.is_file():
            raise HTTPException(status_code=404, detail="File not found")
        from fastapi.responses import FileResponse
        return FileResponse(path=str(target), filename=filename, media_type="application/vnd.android.package-archive")

    @app.post("/api/android-tv/{tv_id}/adb-tool")
    async def api_android_tv_adb_tool(tv_id: str, payload: Dict[str, Any] = Body(default={})):
        """Выполнение инженерного ADB-инструмента или shell-команды на приставке из админки."""
        tv = android_tv_mgr._tvs.get(tv_id) or {}
        ip = str((payload or {}).get("ip") or tv.get("ip") or "").strip()
        if not ip:
            raise HTTPException(400, "Не указан IP приставки")
        tool = str((payload or {}).get("tool") or "").strip()
        custom_cmd = str((payload or {}).get("custom_cmd") or "")
        res = await android_tv_mgr.run_adb_tool(ip, tool, custom_cmd=custom_cmd)
        return res

    @app.get("/api/lanes/{lane_id}/edge-bundle")
    async def api_lane_edge_bundle(lane_id: int):
        """Выдача приставке Android TV v6 полного контекста дорожки для автономного распознавания кегль и работы с FBox."""
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            return {"ok": False, "error": "lane not found"}
        
        fbox_ip = ""
        try:
            devs = getattr(registry_mgr, "devices", None) or getattr(registry_mgr, "_devices", None) or {}
            dev = devs.get(f"fbox_lane{lane_id}") or {}
            fbox_ip = str(dev.get("ip") or "")
        except Exception:
            pass
        if not fbox_ip:
            try:
                fbox_ip = str((udp_server.lane_ips or {}).get(lane_id) or "")
            except Exception:
                pass

        cam_url, cam_user, cam_pass = "", "", ""
        try:
            lanes_cfg = getattr(camera_client, "lanes_cfg", None) or (getattr(camera_client, "config", None) or {}).get("lanes") or {}
            c_info = lanes_cfg.get(str(lane_id)) or lanes_cfg.get(f"lane{lane_id}") or lanes_cfg.get(lane_id) or {}
            
            # Пробуем разные ключи для URL
            cam_url = str(c_info.get("url") or c_info.get("axis_url") or "")
            if not cam_url and c_info.get("ip"):
                cam_url = f"http://{c_info['ip']}/axis-cgi/jpg/image.cgi"
            # Фолбэк на глобальные настройки камеры
            if not cam_url:
                cam_url = str(getattr(camera_client, "axis_url", "") or "")
                
            cam_user = str(c_info.get("username") or c_info.get("user") or getattr(camera_client, "username", "") or "")
            cam_pass = str(c_info.get("password") or c_info.get("pass") or getattr(camera_client, "password", "") or "")
        except Exception:
            pass

        cal = {}
        try:
            cal_p = Path(f"data/lane{lane_id}_calibration.json")
            if cal_p.exists():
                import json as _json
                cal = _json.loads(cal_p.read_text(encoding="utf-8"))
            elif hasattr(camera_client, "get_calibration_data"):
                cal = dict(camera_client.get_calibration_data(lane_id) or {})

            # Переводим warped pin_positions через обратную гомографию H^-1 в координаты сырого кадра
            h_file = cal.get("homography")
            if h_file and isinstance(cal.get("pin_positions"), dict):
                try:
                    import numpy as np
                    h_path = Path("data") / str(h_file)
                    if not h_path.exists():
                        h_path = Path(str(h_file))
                    if h_path.exists():
                        H = np.load(str(h_path))
                        H_inv = np.linalg.inv(H)
                        raw_positions = {}
                        for k, pt in cal["pin_positions"].items():
                            if isinstance(pt, (list, tuple)) and len(pt) >= 2:
                                vec = np.array([float(pt[0]), float(pt[1]), 1.0], dtype=np.float64)
                                mapped = H_inv @ vec
                                if abs(mapped[2]) > 1e-9:
                                    raw_positions[str(k)] = [round(float(mapped[0] / mapped[2]), 1), round(float(mapped[1] / mapped[2]), 1)]
                        if len(raw_positions) >= 10:
                            cal = dict(cal)
                            cal["raw_pin_positions"] = raw_positions
                except Exception as _he:
                    logger.debug("edge-bundle homography inverse skipped: %s", _he)

            # Если есть эталон пустой дорожки data/lane{N}_ref_empty.jpg — вычисляем среднюю яркость 10 зон
            ref_empty_p = Path(f"data/lane{lane_id}_ref_empty.jpg")
            pos_map = cal.get("raw_pin_positions") or cal.get("pin_positions")
            if ref_empty_p.exists() and isinstance(pos_map, dict):
                try:
                    import cv2
                    img_e = cv2.imread(str(ref_empty_p), cv2.IMREAD_GRAYSCALE)
                    if img_e is not None:
                        eh, ew = img_e.shape[:2]
                        rx = max(5, int(cal.get("pin_radius_px", 8)))
                        ry = max(6, int(cal.get("pin_radius_ry_px", rx * 2)))
                        empty_luma = {}
                        for k, pt in pos_map.items():
                            if isinstance(pt, (list, tuple)) and len(pt) >= 2:
                                cx, cy = int(pt[0]), int(pt[1])
                                x0, x1 = max(0, cx - rx), min(ew, cx + rx + 1)
                                y0, y1 = max(0, cy - ry), min(eh, cy + ry + 1)
                                if x1 > x0 and y1 > y0:
                                    empty_luma[str(k)] = round(float(img_e[y0:y1, x0:x1].mean()), 1)
                        if empty_luma:
                            cal = dict(cal)
                            cal["ref_empty_luma"] = empty_luma
                            cal["ref_resolution"] = [ew, eh]
                except Exception as _ce:
                    logger.debug("edge-bundle ref_empty calculation skipped: %s", _ce)
        except Exception:
            pass

        return {
            "ok": True,
            "lane_id": lane_id,
            "fbox_ip": fbox_ip,
            "camera_url": cam_url,
            "camera_user": cam_user,
            "camera_pass": cam_pass,
            "calibration": cal,
            "lane": lane,
        }


    @app.post("/api/lanes/{lane_id}/edge-sync")
    async def api_lane_edge_sync(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        """Синхронизация бросков, сыгранных в автономном режиме Edge Failover v6.5."""
        lane = state_mgr.lanes.get(lane_id)
        edge_lane = (payload or {}).get("lane")
        if not lane or not isinstance(edge_lane, dict):
            return {"ok": False, "error": "invalid payload"}
        if isinstance(edge_lane.get("players"), list) and len(edge_lane["players"]) == len(lane.get("players") or []):
            lane["players"] = edge_lane["players"]
        lane["current_player_idx"] = int(edge_lane.get("current_player_idx", lane.get("current_player_idx", 0)))
        lane["current_frame"] = int(edge_lane.get("current_frame", lane.get("current_frame", 1)))
        lane["ball_in_frame"] = int(edge_lane.get("ball_in_frame", lane.get("ball_in_frame", 1)))
        if isinstance(edge_lane.get("standing_pins"), list):
            lane["standing_pins"] = edge_lane["standing_pins"]
        if edge_lane.get("status") in ("time_expired", "finished"):
            lane["status"] = edge_lane["status"]
        state_mgr._persist()
        await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": lane})
        logger.info("[EDGE-SYNC] Lane %d synced autonomous rolls from Android TV v6.5", lane_id)
        return {"ok": True, "lane_id": lane_id}

    @app.get("/api/android-tv/apk-info")
    async def api_android_tv_apk_info():
        apk = Path("dist/downloads/bowsys-kiosk.apk")
        backup_apk = Path("data/kiosk/bowsys-kiosk.apk")
        if not apk.exists() and backup_apk.exists():
            apk.parent.mkdir(parents=True, exist_ok=True)
            apk.write_bytes(backup_apk.read_bytes())
        v6_apk = Path("dist/downloads/bowsys-kiosk-v6.5.1.apk")
        v6_bak = Path("data/kiosk/bowsys-kiosk-v6.5.1.apk")
        if not v6_apk.exists() and v6_bak.exists():
            v6_apk.parent.mkdir(parents=True, exist_ok=True)
            v6_apk.write_bytes(v6_bak.read_bytes())
        if not apk.exists() and not v6_apk.exists():
            return {"exists": False}
        st = apk.stat() if apk.exists() else v6_apk.stat()
        meta_p = Path("data/kiosk/apk_meta.json")
        meta = json.loads(meta_p.read_text(encoding="utf-8")) if meta_p.exists() else {}
        versions = []
        if apk.exists():
            versions.append({
                "id": "v5",
                "version": str(meta.get("version") or "5.5.1"),
                "label": f"v{meta.get('version') or '5.5.1'} (Стабильная)",
                "size_mb": round(apk.stat().st_size / (1024 * 1024), 2),
                "url": "/downloads/bowsys-kiosk.apk",
            })
        if v6_apk.exists():
            versions.append({
                "id": "v6",
                "version": "6.5.1-edge",
                "label": "v6.5.1 (Edge Failover • Автономный режим)",
                "size_mb": round(v6_apk.stat().st_size / (1024 * 1024), 2),
                "url": "/downloads/bowsys-kiosk-v6.5.1.apk",
            })
        return {
            "exists": True,
            "filename": apk.name if apk.exists() else v6_apk.name,
            "version": str(meta.get("version") or "5.5.1"),
            "notes": str(meta.get("notes") or ""),
            "size_mb": round(st.st_size / (1024 * 1024), 2),
            "mtime": st.st_mtime,
            "url": "/downloads/bowsys-kiosk.apk",
            "versions": versions,
        }

    @app.post("/api/android-tv/upload-apk")
    async def api_android_tv_upload_apk(file: UploadFile = File(...)):
        if not (file.filename or "").lower().endswith(".apk"):
            raise HTTPException(status_code=400, detail="Допускаются только файлы .apk")
        data = await file.read()
        if len(data) > 120 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="Файл слишком большой (>120 МБ)")
        dst = Path("dist/downloads/bowsys-kiosk.apk")
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_bytes(data)
        kiosk_dir = Path("data/kiosk")
        kiosk_dir.mkdir(parents=True, exist_ok=True)
        (kiosk_dir / "bowsys-kiosk.apk").write_bytes(data)
        meta_p = kiosk_dir / "apk_meta.json"
        old_m = json.loads(meta_p.read_text(encoding="utf-8")) if meta_p.exists() else {}
        meta_p.write_text(json.dumps({
            "filename": file.filename or "bowsys-kiosk.apk",
            "version": str(old_m.get("version") or "5.5.1"),
            "size_mb": round(len(data) / (1024 * 1024), 2),
            "uploaded_at": time.time(),
        }, indent=2, ensure_ascii=False), encoding="utf-8")
        return {"ok": True, "size_mb": round(len(data) / (1024 * 1024), 2), "url": "/downloads/bowsys-kiosk.apk"}


    @app.post("/api/android-tv/{tv_id}/pull-benchmark")
    async def api_android_tv_pull_benchmark(tv_id: str, payload: Dict[str, Any] = Body(default={})):
        tv = android_tv_mgr.get(tv_id) or {}
        ip = str((payload or {}).get("ip") or tv.get("ip") or "").strip()
        if not ip:
            raise HTTPException(status_code=400, detail="Не указан IP-адрес приставки")
        res = await android_tv_mgr.pull_benchmark(ip, tv_id=tv_id)
        if not res.get("ok"):
            raise HTTPException(status_code=400, detail=res.get("error") or "Не удалось получить отчёт с приставки")
        return res


    @app.post("/api/android-tv/{tv_id}/run-device-benchmark")
    async def api_atv_run_device_bench(tv_id: str, payload: Dict[str, Any] = Body(default={})):
        tv = android_tv_mgr.get(tv_id) or {}
        ip = str((payload or {}).get("ip") or tv.get("ip") or "").strip()
        if not ip: raise HTTPException(status_code=400, detail="Не указан IP")
        res = await android_tv_mgr.run_device_benchmark(ip, tv_id=tv_id)
        if not res.get("ok"): raise HTTPException(status_code=400, detail=res.get("error") or "Ошибка теста")
        return res

    @app.post("/api/android-tv/{tv_id}/diagnostics")
    async def api_atv_diagnostics(tv_id: str, payload: Dict[str, Any] = Body(default={})):
        tv = android_tv_mgr.get(tv_id) or {}
        ip = str((payload or {}).get("ip") or tv.get("ip") or "").strip()
        if not ip: raise HTTPException(status_code=400, detail="Не указан IP")
        res = await android_tv_mgr.run_diagnostics(ip)
        if not res.get("ok"): raise HTTPException(status_code=400, detail=res.get("error") or "Ошибка диагностики")
        return res

    @app.post("/api/android-tv/{tv_id}/benchmark")
    async def api_android_tv_benchmark(tv_id: str, payload: Dict[str, Any] = Body(default={})):
        tv = android_tv_mgr.get(tv_id) or {}
        ip = str((payload or {}).get("ip") or tv.get("ip") or "").strip()
        if not ip:
            raise HTTPException(status_code=400, detail="Не указан IP-адрес приставки")
        res = await android_tv_mgr.benchmark(ip, tv_id=tv_id)
        if not res.get("ok"):
            raise HTTPException(status_code=400, detail=res.get("error") or "Ошибка тестирования")
        return res

    @app.post("/api/android-tv/{tv_id}/install-apk")
    async def api_android_tv_install_apk(tv_id: str, payload: Dict[str, Any] = Body(default={})):
        tv = android_tv_mgr.get(tv_id) or {}
        ip = str((payload or {}).get("ip") or tv.get("ip") or "").strip()
        if not ip:
            raise HTTPException(status_code=400, detail="Не указан IP-адрес приставки")
        ver_id = str((payload or {}).get("version_id") or "v5")
        if ver_id == "v6":
            apk = Path("dist/downloads/bowsys-kiosk-v6.5.1.apk")
            if not apk.exists():
                apk = Path("data/kiosk/bowsys-kiosk-v6.5.1.apk")
        else:
            apk = Path("dist/downloads/bowsys-kiosk.apk")
            if not apk.exists():
                apk = Path("data/kiosk/bowsys-kiosk.apk")
        res = await android_tv_mgr.install_apk(ip, apk)
        if not res.get("ok"):
            raise HTTPException(status_code=400, detail=res.get("error") or "Ошибка установки APK")
        return res

    @app.post("/api/android-tv/install-apk-all")
    async def api_android_tv_install_apk_all(payload: Dict[str, Any] = Body(default={})):
        ver_id = str((payload or {}).get("version_id") or "v5")
        apk = Path("data/kiosk/bowsys-kiosk-v6.5.1.apk" if ver_id == "v6" else "data/kiosk/bowsys-kiosk.apk")
        if not apk.exists():
            apk = Path("dist/downloads/bowsys-kiosk-v6.5.1.apk" if ver_id == "v6" else "dist/downloads/bowsys-kiosk.apk")
        if not apk.exists():
            raise HTTPException(status_code=404, detail="Файл dist/downloads/bowsys-kiosk.apk не найден")
        results = []
        for tv in android_tv_mgr.list():
            ip = str(tv.get("ip") or "").strip()
            if not ip: continue
            r = await android_tv_mgr.install_apk(ip, apk)
            results.append({"id": tv.get("id"), "name": tv.get("name"), "ip": ip, **r})
        ok_cnt = sum(1 for x in results if x.get("ok"))
        return {"ok": True, "total": len(results), "installed": ok_cnt, "results": results}
    # === /ANDROID TV APK INSTALLER V1 ===


    # === WIFI_ROUTES_V1 ===
    @app.get("/api/system/wifi/status")
    async def api_system_wifi_status():
        return await wifi_mgr.status()

    @app.post("/api/system/wifi/scan")
    async def api_system_wifi_scan():
        return await wifi_mgr.scan()

    @app.post("/api/system/wifi/connect")
    async def api_system_wifi_connect(payload: Dict[str, Any] = Body(default={})):
        ssid = str((payload or {}).get("ssid") or "").strip()
        password = str((payload or {}).get("password") or "")
        res = await wifi_mgr.connect(ssid, password)
        if not res.get("ok"):
            raise HTTPException(status_code=400, detail=res.get("error") or "Wi-Fi connect failed")
        return res

    @app.post("/api/system/wifi/disconnect")
    async def api_system_wifi_disconnect():
        res = await wifi_mgr.disconnect()
        if not res.get("ok"):
            raise HTTPException(status_code=400, detail=res.get("error") or "Wi-Fi disconnect failed")
        return res
    # === /WIFI_ROUTES_V1 ===


    @app.post("/api/lanes/{lane_id}/clear_beam")
    async def clear_lane_beam(lane_id: int):
        """Принудительный сброс блокировки датчика (Single-Beam Fallback reset)."""
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(status_code=404, detail="Lane not found")
        lane.pop("beam_blocked", None)
        lane["sensor_fault"] = None
        lane["_shot_processing"] = False
        lane["_shot_now_processing"] = False
        lane["shot_state"] = "IDLE"
        try:
            sc = globals().get("shot_ctrl")
            if sc and hasattr(sc, "_cancel_single_beam_timer"):
                sc._cancel_single_beam_timer(lane_id)
        except Exception:
            pass
        await ws_hub.broadcast("BEAM_CLEAR", {"lane_id": lane_id})
        await ws_hub.broadcast("GAME_UPDATE", _lane_payload(lane_id, lane))
        logger.info("REST: Cleared beam_blocked on lane %d", lane_id)
        return {"ok": True, "lane_id": lane_id}


    # === CUSTOM THEMES AUTO-REGISTRATION ENDPOINTS ===
    @app.get("/api/themes/custom")
    async def list_custom_themes():
        p = Path("data/custom_themes.json")
        if not p.exists():
            return {"ok": True, "themes": []}
        try:
            data = json.loads(p.read_text(encoding="utf-8"))
            return {"ok": True, "themes": data if isinstance(data, list) else []}
        except Exception as e:
            return {"ok": False, "themes": [], "error": str(e)}

    @app.post("/api/themes/custom")
    async def save_custom_theme(payload: Dict[str, Any] = Body(...)):
        theme_obj = payload.get("theme")
        raw_ts = str(payload.get("raw_ts") or "").strip()
        if not isinstance(theme_obj, dict) or not theme_obj.get("id"):
            raise HTTPException(status_code=400, detail="Invalid theme object (id required)")
        tid = re.sub(r"[^a-z0-9_-]", "", str(theme_obj["id"]).lower())
        if not tid:
            raise HTTPException(status_code=400, detail="Invalid theme id")
        theme_obj["id"] = tid

        p = Path("data/custom_themes.json")
        p.parent.mkdir(parents=True, exist_ok=True)
        existing = []
        if p.exists():
            try:
                existing = json.loads(p.read_text(encoding="utf-8"))
                if not isinstance(existing, list):
                    existing = []
            except Exception:
                existing = []
        existing = [t for t in existing if isinstance(t, dict) and t.get("id") != tid]
        existing.append(theme_obj)
        p.write_text(json.dumps(existing, ensure_ascii=False, indent=2), encoding="utf-8")

        themes_dir = Path("src/themes")
        if raw_ts and themes_dir.is_dir():
            (themes_dir / f"{tid}.ts").write_text(raw_ts + "\n", encoding="utf-8")

        return {"ok": True, "id": tid, "count": len(existing)}



    # === 100% OFFLINE QR CODE GENERATOR ===
    @app.get("/api/qr")
    async def generate_offline_qr(data: str = "", size: str = "280x280"):
        import io
        from fastapi.responses import Response
        try:
            px = int(str(size).split("x")[0])
        except Exception:
            px = 280
        try:
            import qrcode
            import qrcode.image.svg
            qr = qrcode.QRCode(border=2, box_size=max(4, px // 35))
            qr.add_data(data or "http://bowsys.local")
            qr.make(fit=True)
            img = qr.make_image(image_factory=qrcode.image.svg.SvgPathImage)
            buf = io.BytesIO()
            img.save(buf)
            return Response(content=buf.getvalue(), media_type="image/svg+xml")
        except Exception:
            safe_txt = (data or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            svg = (
                f'<svg xmlns="http://www.w3.org/2000/svg" width="{px}" height="{px}" viewBox="0 0 240 240">'
                f'<rect width="240" height="240" rx="16" fill="#ffffff"/>'
                f'<rect x="14" y="14" width="212" height="212" rx="10" fill="none" stroke="#0f172a" stroke-width="6"/>'
                f'<text x="120" y="108" font-size="13" font-weight="bold" text-anchor="middle" fill="#0f172a" font-family="sans-serif">ОТКРОЙТЕ АДРЕС:</text>'
                f'<text x="120" y="134" font-size="11" text-anchor="middle" fill="#0284c7" font-family="monospace">{safe_txt[:34]}</text>'
                f'</svg>'
            )
            return Response(content=svg, media_type="image/svg+xml")



    # === RBAC AUTHENTICATION, STAFF & AUDIT ENDPOINTS ===
    def _extract_bearer(request: Optional[Request]) -> Optional[str]:
        if request is None:
            return None
        auth_hdr = (request.headers.get("authorization") or "").strip()
        if auth_hdr.lower().startswith("bearer "):
            return auth_hdr[7:].strip()
        return (request.headers.get("x-auth-token") or "").strip() or None

    def _current_user(request: Optional[Request]) -> Optional[Dict[str, Any]]:
        tok = _extract_bearer(request)
        return auth_mgr.validate_token(tok)

    def _require_perm(request: Optional[Request], perm: str) -> Dict[str, Any]:
        user = _current_user(request)
        if not auth_mgr.is_auth_enabled():
            return user or {"id": "local-bypass", "name": "Локальный оператор", "roleId": "owner", "permissions": {perm: True}}
        if not user:
            raise HTTPException(status_code=401, detail="Требуется авторизация по PIN-коду")
        if not (user.get("permissions") or {}).get(perm):
            raise HTTPException(status_code=403, detail=f"Недостаточно прав ({perm})")
        return user

    @app.get("/api/auth/status")
    async def api_auth_status(request: Request):
        user = _current_user(request)
        st = auth_mgr.get_public_state()
        return {
            "ok": True,
            "authEnabled": st["authEnabled"],
            "authenticated": bool(user),
            "user": user,
            "members": [
                {"id": m["id"], "name": m["name"], "roleName": m["roleName"], "roleColor": m["roleColor"], "active": m["active"]}
                for m in st["members"] if m.get("active")
            ],
        }

    @app.post("/api/auth/login")
    async def api_auth_login(payload: Dict[str, Any] = Body(...), request: Request = None):
        pin = str((payload or {}).get("pin") or "").strip()
        staff_id = (payload or {}).get("staffId")
        cip = request.client.host if (request and request.client) else ""
        ok, res = auth_mgr.login_with_pin(pin=pin, staff_id=staff_id, client_ip=cip)
        if not ok:
            raise HTTPException(status_code=401, detail=res.get("error") or "Ошибка авторизации")
        return {"ok": True, **res}

    @app.post("/api/auth/logout")
    async def api_auth_logout(request: Request):
        tok = _extract_bearer(request)
        cip = request.client.host if (request and request.client) else ""
        auth_mgr.logout(tok, client_ip=cip)
        return {"ok": True}

    @app.get("/api/staff")
    async def api_staff_state(request: Request):
        _current_user(request)
        return {"ok": True, **auth_mgr.get_public_state()}

    @app.post("/api/staff/auth-mode")
    async def api_staff_auth_mode(payload: Dict[str, Any] = Body(...), request: Request = None):
        user = _require_perm(request, "manageSystem")
        enabled = bool((payload or {}).get("authEnabled", False))
        cip = request.client.host if (request and request.client) else ""
        res = auth_mgr.set_auth_enabled(enabled, actor=user.get("name", "Администратор"), ip=cip)
        return {"ok": True, "authEnabled": res}

    @app.post("/api/staff/members")
    async def api_staff_upsert_member(payload: Dict[str, Any] = Body(...), request: Request = None):
        user = _require_perm(request, "manageSystem")
        cip = request.client.host if (request and request.client) else ""
        try:
            member = auth_mgr.upsert_member(payload or {}, actor=user.get("name", "Администратор"), ip=cip)
            return {"ok": True, "member": member, **auth_mgr.get_public_state()}
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))

    @app.delete("/api/staff/members/{member_id}")
    async def api_staff_delete_member(member_id: str, request: Request = None):
        user = _require_perm(request, "manageSystem")
        cip = request.client.host if (request and request.client) else ""
        try:
            ok = auth_mgr.delete_member(member_id, actor=user.get("name", "Администратор"), ip=cip)
            if not ok:
                raise HTTPException(status_code=404, detail="Сотрудник не найден")
            return {"ok": True, **auth_mgr.get_public_state()}
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))

    @app.put("/api/staff/roles")
    async def api_staff_update_roles(payload: Dict[str, Any] = Body(...), request: Request = None):
        user = _require_perm(request, "manageSystem")
        cip = request.client.host if (request and request.client) else ""
        try:
            roles = auth_mgr.update_roles((payload or {}).get("roles") or [], actor=user.get("name", "Администратор"), ip=cip)
            return {"ok": True, "roles": roles, **auth_mgr.get_public_state()}
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))

    @app.post("/api/staff/shift/open")
    async def api_staff_open_shift(payload: Dict[str, Any] = Body(...), request: Request = None):
        user = _require_perm(request, "manageShifts")
        cip = request.client.host if (request and request.client) else ""
        try:
            shift = auth_mgr.open_shift(
                staff_id=str((payload or {}).get("staffId") or user.get("id") or ""),
                note=str((payload or {}).get("note") or ""),
                actor=user.get("name", ""),
                ip=cip,
            )
            return {"ok": True, "activeShift": shift, **auth_mgr.get_public_state()}
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))

    @app.post("/api/staff/shift/close")
    async def api_staff_close_shift(payload: Dict[str, Any] = Body(default={}), request: Request = None):
        user = _require_perm(request, "manageShifts")
        cip = request.client.host if (request and request.client) else ""
        try:
            closed = auth_mgr.close_shift(
                revenue=float((payload or {}).get("revenue") or 0),
                note=str((payload or {}).get("note") or ""),
                actor=user.get("name", ""),
                ip=cip,
            )
            return {"ok": True, "closedShift": closed, **auth_mgr.get_public_state()}
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))

    @app.get("/api/staff/audit")
    async def api_staff_audit(limit: int = 100, request: Request = None):
        _require_perm(request, "manageSystem")
        return {"ok": True, "entries": auth_mgr.get_audit_log(limit)}


    return app

    # === ORDER_RATING_V1 ===
    