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
from ..modules.registry_manager import RegistryManager, _normalize_lane_id, _normalize_mac
from ..modules.udp_sender import UDPSender
from ..modules.camera_client import CameraClient
from ..modules.tariff_engine import TariffEngine
from ..modules.session_manager import SessionManager
from ..modules.game_rules import BowlingScorer, tournament_tracker
from .ws_api import WebSocketHub
from ..modules.settings_manager import SettingsManager
from ..modules.tariffs_manager import TariffsManager
from ..modules.stats_manager import StatsManager
from ..modules.log_handler import ring_buffer_handler
from ..modules.lane_utils import lane_to_camel, lane_payload

logger = logging.getLogger("BoWSys.FastAPI")

# v6.0.18: per-lane locks — сериализация manual_shot/start/stop по дорожке
import asyncio as _asyncio
_lane_locks: dict = {}


def _lane_lock(lane_id: int) -> _asyncio.Lock:
    if lane_id not in _lane_locks:
        _lane_locks[lane_id] = _asyncio.Lock()
    return _lane_locks[lane_id]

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

def format_display_state(lane: Dict[str, Any], lane_id: int, registry_mgr: Optional[RegistryManager] = None, config: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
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
    # Override with REAL camera result if available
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
            shot_result = "strike"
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
    config: Optional[Dict[str, Any]] = None,
    camera_client: Optional[CameraClient] = None,
    settings_mgr: Optional[SettingsManager] = None,
    tariffs_mgr: Optional[TariffsManager] = None,
    stats_mgr: Optional[StatsManager] = None,
) -> FastAPI:
    settings_mgr = settings_mgr or SettingsManager("data/settings.json")
    tariffs_mgr = tariffs_mgr or TariffsManager("data/tariffs.json")
    stats_mgr = stats_mgr or StatsManager("data/stats.json")
    app = FastAPI(
        title="BoWSys Central Server",
        description="Unified REST and WebSocket API for AMF Pinsetter Automation and Display",
        version="5.1.0"
    )

    # Store instances in app state
    app.state.state_mgr = state_mgr
    app.state.registry_mgr = registry_mgr
    app.state.udp_sender = udp_sender
    app.state.ws_hub = ws_hub
    app.state.tariff_engine = tariff_engine
    app.state.session_mgr = session_mgr
    app.state.camera_client = camera_client or CameraClient(config=(config or {}).get("camera", {}))

    def _lane_camel(lane):
        if not isinstance(lane, dict):
            return lane
        m = {
            "time_left_min": "timeLeft", "duration_min": "duration",
            "current_frame": "currentFrame", "current_player_idx": "currentPlayerIndex",
            "ball_in_frame": "ballInFrame", "standing_pins": "standingPins",
            "spd_valid": "spdValid", "is_paid": "isPaid",
            "payment_type": "paymentType", "shot_state": "shotState",
            "game_over": "gameOver", "game_count_left": "gameCountLeft",
            "game_count_played": "gameCountPlayed", "owed_minutes": "owedMinutes",
            "last_game": "lastGame", "intermission_started_at": "intermissionStartedAt",
            "linked_lane_id": "linkedLaneId",
        }
        out = {m.get(k, k): v for k, v in lane.items()}
        pins = lane.get("pins")
        if isinstance(pins, dict) and isinstance(pins.get("standing"), list):
            out["standingPins"] = pins["standing"]
            out["lastKnocked"] = pins.get("last_knocked") or []
        return out

    def _lane_payload(lane_id, lane):
        return {"lane_id": lane_id, "lane": _lane_camel(lane)}
    app.state.settings_mgr = settings_mgr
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

    @app.get("/api/health")
    async def health_check(
        state_mgr: StateManager = Depends(get_state_mgr),
        ws_hub: WebSocketHub = Depends(get_ws_hub)
    ):
        return {
            "status": "ok",
            "version": "5.1.0",
            "timestamp": int(time.time()),
            "lanes_count": len(state_mgr.lanes),
            "ws_subscribers": len(ws_hub.subscribers)
        }

    @app.get("/api/lanes")
    async def get_lanes(state_mgr: StateManager = Depends(get_state_mgr)):
        return {"lanes": [
            {**lane_to_camel(l), "id": int(k)}
            for k, l in state_mgr.lanes.items()
        ]}

    @app.get("/api/lanes/{lane_id}")
    async def get_lane(lane_id: int, state_mgr: StateManager = Depends(get_state_mgr)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(status_code=404, detail=f"Lane {lane_id} not found")
        return {"lane": {**lane_to_camel(lane), "id": lane_id}}

    @app.post("/api/lanes/{lane_id}/start")
    async def start_game(
        lane_id: int, 
        payload: Dict[str, Any] = Body(default={}),
        state_mgr: StateManager = Depends(get_state_mgr),
        registry_mgr: RegistryManager = Depends(get_registry_mgr),
        udp_sender: UDPSender = Depends(get_udp_sender),
        ws_hub: WebSocketHub = Depends(get_ws_hub)
    ):
        players = payload.get("players", ["Игрок 1"])
        duration = payload.get("duration", 60)
        tariff = payload.get("tariff")
        payment_type = payload.get("payment_type", "prepaid")
        mode = payload.get("mode", "time")
        games = int(payload.get("games", 0))

        state_mgr.start_game(lane_id, players, duration, tariff, payment_type, mode=mode, games=games)
        try:
            price = float((tariff or {}).get("price", 0)) * int(duration) / 60.0
            if price > 0:
                stats_mgr.record_game_start(price, (tariff or {}).get("name", ""))
                await ws_hub.broadcast("STATS_UPDATE", {"stats": stats_mgr.get()})
        except Exception:
            pass
        fbox_ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if fbox_ip:
            udp_sender.power_on(fbox_ip)

        lane = state_mgr.lanes[lane_id]
        lane["game_over"] = False
        lane["intermission_started_at"] = 0
        lane.pop("game_results", None)
        lane.pop("tournament_ranking", None)
        # v6.0.9: reset per-lane timer so first decrement is 60s from NOW
        import time as _t
        lane["_last_time_tick"] = _t.time()
        lane["_start_time"] = _t.time()
        lane.pop("_owed_alerted", None)
        lane.pop("expired_at", None)
        logger.info("Lane %d: START duration=%d min, time_left=%d min, tick=%.0f",
                    lane_id, int(duration), int(lane.get("time_left_min", 0)), lane["_last_time_tick"])
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        logger.info("REST: Started game on lane %d", lane_id)
        return {"success": True, "lane": lane}

    @app.post("/api/lanes/{lane_id}/stop")
    async def stop_game(
        lane_id: int,
        state_mgr: StateManager = Depends(get_state_mgr),
        registry_mgr: RegistryManager = Depends(get_registry_mgr),
        udp_sender: UDPSender = Depends(get_udp_sender),
        ws_hub: WebSocketHub = Depends(get_ws_hub)
    ):
        if lane_id not in state_mgr.lanes:
            raise HTTPException(status_code=404, detail=f"Lane {lane_id} not found")

        state_mgr.stop_game(lane_id)
        fbox_ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if fbox_ip:
            udp_sender.power_off(fbox_ip)

        lane = state_mgr.lanes[lane_id]
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        logger.info("REST: Stopped game on lane %d", lane_id)
        return {"success": True, "lane_id": lane_id}

    @app.post("/api/lanes/{lane_id}/manual_shot")
    async def manual_shot(
        lane_id: int, 
        payload: Dict[str, Any] = Body(default={}),
        state_mgr: StateManager = Depends(get_state_mgr),
        registry_mgr: RegistryManager = Depends(get_registry_mgr),
        udp_sender: UDPSender = Depends(get_udp_sender),
        ws_hub: WebSocketHub = Depends(get_ws_hub)
    ):
        # v6.0.18: сериализация по lane_id — исключает race между shots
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
            raise HTTPException(status_code=400, detail="Game is over — start new game")

        pins_hit = int(payload.get("pins_hit", payload.get("pins_knocked", 10)))
        is_foul = bool(payload.get("is_foul", False))
        speed_cms = int(payload.get("speed_cms", 0) or 0)
        if speed_cms > 0:
            lane["spd_cms"] = speed_cms
            lane["spd_valid"] = True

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
        }

        fbox_ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if fbox_ip:
            if pins_hit == 10:
                udp_sender.cycle(fbox_ip, 500)
            else:
                udp_sender.half_cycle(fbox_ip, 1000)

        # === GAME OVER DETECTION (manual) ===
        try:
            _max_frames = 10
            if str(lane.get("mode", "")).startswith("mad_"):
                try: _max_frames = int(lane["mode"].split("_")[1])
                except Exception: _max_frames = 10
            _all_done = bool(lane.get("players")) and all(
                BowlingScorer.is_game_complete(pl.get("rolls", []), max_frames=_max_frames)
                for pl in lane["players"]
            )
            if _all_done and not lane.get("game_over"):
                _results = BowlingScorer.get_game_results(lane["players"], max_frames=_max_frames)
                _sid = f"lane{lane_id}"
                tournament_tracker.record_game(_sid, _results)
                _ranking = tournament_tracker.get_ranking(_sid)
                lane["game_over"] = True
                lane["intermission_started_at"] = time.time()
                lane["game_results"] = _results
                lane["tournament_ranking"] = _ranking
                await ws_hub.broadcast("GAME_OVER", {
                    "lane_id": lane_id,
                    "game_results": _results,
                    "winner": _results[0]["name"] if _results else None,
                    "tournament_ranking": _ranking,
                    "next_game_in_sec": 30,
                })
                logger.info("REST: GAME_OVER on lane %d (winner=%s)",
                            lane_id, _results[0]["name"] if _results else "?")
        except Exception as _e:
            logger.error("Manual GAME_OVER detection error: %s", _e)
        # === END GAME OVER DETECTION (manual) ===

        await ws_hub.broadcast("GAME_UPDATE", _lane_payload(lane_id, lane))
        logger.info("REST: Manual roll recorded on lane %d: %d pins, spd=%d", lane_id, pins_hit, speed_cms)
        return {"success": True, "lane": lane}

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

        # v6.0.5: Reactivate if lane was stopped/expired
        was_inactive = lane.get("status") in ("free", "time_expired")
        await tariff_engine.extend_session(lane_id, add_minutes=add_min, add_games=add_games)
        if was_inactive and lane.get("status") not in ("busy",):
            lane["status"] = "busy"
        lane["time_left_min"] = int(lane.get("time_left_min", 0)) + add_min

        # Revenue tracking
        tariff = lane.get("tariff") or {}
        price = float(tariff.get("price", 0)) * add_min / 60.0
        if price > 0:
            stats_mgr.record_extension_revenue(price, f"+{add_min}мин")
            await ws_hub.broadcast("STATS_UPDATE", {"stats": stats_mgr.get()})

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
        return {"success": True, "lane": lane}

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
        # This is a bit tricky since rolls are a flat list, but editing a frame usually means replacing 1-3 rolls.
        # For simplicity, let's assume the user provides the new rolls for THAT frame specifically.
        # Recalculating everything based on a modified rolls list is better.
        
        # To do this correctly, we need to know which rolls belong to which frame.
        # But we can also just recalculate the entire player rolls if we had them structured.
        # Let's try to find where this frame starts in the rolls list.
        
        # A better way for BoWSys: 
        # The frontend sends the entire new 'rolls' list for the player.
        player["rolls"] = new_rolls
        
        max_frames = 10
        if lane.get("mode", "").startswith("mad_"):
            try:
                max_frames = int(lane["mode"].split("_")[1])
            except:
                max_frames = 10
        
        BowlingScorer.recalculate_player(player, max_frames=max_frames)
        
        await ws_hub.broadcast("GAME_UPDATE", _lane_payload(lane_id, lane))
        return {"success": True, "player": player}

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

    @app.get("/api/tournament/{lane_id}/ranking")
    async def get_tournament_ranking(lane_id: int):
        return {
            "lane_id": lane_id,
            "ranking": tournament_tracker.get_ranking(f"lane{lane_id}"),
        }

    @app.post("/api/tournament/{lane_id}/reset")
    async def reset_tournament(lane_id: int):
        tournament_tracker.reset_session(f"lane{lane_id}")
        return {"success": True, "lane_id": lane_id}

    @app.get("/api/registry")
    async def get_registry(registry_mgr: RegistryManager = Depends(get_registry_mgr)):
        return {
            "updated": registry_mgr.last_updated,
            "devices": registry_mgr.devices
        }

    @app.post("/api/discovery/scan")
    async def discovery_scan(
        registry_mgr: RegistryManager = Depends(get_registry_mgr),
        udp_sender: UDPSender = Depends(get_udp_sender),
        scan_wait: float = Depends(get_scan_wait)
    ):
        logger.info("Triggered active UDP broadcast discovery scan on 192.168.2.255:8890")
        # Send broadcast PING from listener transport (port 8888)
        udp_sender.send_command("192.168.2.255", "PING", port=8890)
        
        # Wait for PONGs to arrive and be processed by the listener
        if scan_wait > 0:
            await asyncio.sleep(scan_wait)
        
        return {
            "ok": True,
            "status": "scanning",
            "subnet": "192.168.2.0/24",
            "scanned_at": int(time.time()),
            "pending": list(registry_mgr.pending_devices.values()),
            "registered": [d for d in registry_mgr.devices.values() if d.get("status") == "ok"]
        }

    @app.get("/api/registry/pending")
    async def get_pending(registry_mgr: RegistryManager = Depends(get_registry_mgr)):
        return {"devices": list(registry_mgr.pending_devices.values())}

    @app.post("/api/registry/bind")
    async def bind_device(
        payload: Dict[str, Any] = Body(default={}),
        registry_mgr: RegistryManager = Depends(get_registry_mgr),
        udp_sender: UDPSender = Depends(get_udp_sender),
        ws_hub: WebSocketHub = Depends(get_ws_hub)
    ):
        ip = payload.get("ipAddress")
        lane_id = payload.get("laneId")
        mac = payload.get("macAddress", "")
        if ip is None or lane_id is None:
            raise HTTPException(status_code=400, detail="ipAddress and laneId are required")

        # Use consistent naming for registry keys and canonical lane_id
        lane_canonical = _normalize_lane_id(lane_id)
        device_key = f"fbox_{lane_canonical}"
        
        # Store MAC if provided
        mac_normalized = _normalize_mac(mac)
        
        registry_mgr.update_device(device_key, ip_address=ip, mac=mac_normalized)
        if ip:
            # v5.3.0 requires SET_LANE:lane{N}
            udp_sender.send_command(ip, f"SET_LANE:{lane_canonical}")
            # v6.0.12: push runtime idle timeout
            try:
                idle_s = int((settings_mgr.get().get("gameSettings") or {}).get("pwrIdleTimeoutSec", 30))
                udp_sender.set_idle_timeout(ip, idle_s)
            except Exception as e:
                logger.warning("bind: set_idle_timeout failed: %s", e)

        await ws_hub.broadcast("REGISTRY_UPDATE", {"devices": registry_mgr.devices})
        logger.info("Bound device %s (%s) to lane %s (canonical=%s)", mac_normalized, ip, lane_id, lane_canonical)
        return {"success": True, "laneId": lane_id, "ipAddress": ip}

    # ==================== CAMERA & CALIBRATION API ====================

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

    @app.post("/api/camera/bind")
    async def bind_camera_to_lane(
        payload: Dict[str, Any] = Body(default={}),
        camera_client: Optional[CameraClient] = Depends(get_camera_client)
    ):
        if not camera_client:
            raise HTTPException(status_code=500, detail="Camera subsystem not initialized")

        lane_id = payload.get("laneId")
        url = payload.get("url")
        if lane_id is None or not url:
            raise HTTPException(status_code=400, detail="laneId and url are required")

        camera_client.bind_lane_url(lane_id, url)
        canonical = camera_client._canonical_lane_key(lane_id)

        if "lanes" not in camera_client.config:
            camera_client.config["lanes"] = {}
        if canonical not in camera_client.config["lanes"]:
            camera_client.config["lanes"][canonical] = {}

        lane_dict = camera_client.config["lanes"][canonical]
        lane_dict["url"] = url
        if payload.get("username") is not None:
            lane_dict["username"] = payload["username"]
        new_pass = payload.get("password")
        if new_pass and new_pass != "********":
            lane_dict["password"] = new_pass
        if payload.get("auth_type"):
            lane_dict["auth_type"] = payload["auth_type"]
        if payload.get("verify_ssl") is not None:
            lane_dict["verify_ssl"] = bool(payload["verify_ssl"])

        # Persist to config.yaml
        config_path = "server/config.yaml"
        try:
            cfg = {}
            if os.path.exists(config_path):
                with open(config_path, "r", encoding="utf-8") as f:
                    cfg = yaml.safe_load(f) or {}
            if "camera" not in cfg:
                cfg["camera"] = {}
            if "lanes" not in cfg["camera"]:
                cfg["camera"]["lanes"] = {}
            if canonical not in cfg["camera"]["lanes"]:
                cfg["camera"]["lanes"][canonical] = {}
            
            cfg["camera"]["lanes"][canonical]["url"] = url
            if payload.get("username") is not None:
                cfg["camera"]["lanes"][canonical]["username"] = payload["username"]
            if new_pass and new_pass != "********":
                cfg["camera"]["lanes"][canonical]["password"] = new_pass
            if payload.get("auth_type"):
                cfg["camera"]["lanes"][canonical]["auth_type"] = payload["auth_type"]
            if payload.get("verify_ssl") is not None:
                cfg["camera"]["lanes"][canonical]["verify_ssl"] = bool(payload["verify_ssl"])

            with open(config_path, "w", encoding="utf-8") as f:
                yaml.dump(cfg, f, default_flow_style=False, allow_unicode=True)
            logger.info("Persisted camera binding for lane %s to %s", lane_id, config_path)
        except Exception as e:
            logger.warning("Could not persist camera binding: %s", e)

        return {"success": True, "laneId": lane_id, "url": url}

    @app.get("/api/camera/{lane_id}/calibration")
    async def get_lane_calibration(
        lane_id: int,
        camera_client: Optional[CameraClient] = Depends(get_camera_client)
    ):
        if not camera_client:
            raise HTTPException(status_code=500, detail="Camera subsystem not initialized")

        calib = camera_client.get_calibration_data(lane_id)
        if not calib:
            # Fallback default positions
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

        # Include snapshot / reference frame as base64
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
            "url": camera_client.get_lane_url(lane_id)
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
        homography = payload.get("homography")

        saved = camera_client.save_calibration(lane_id, pin_positions, pin_radius_px=pin_radius, homography=homography)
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
            from calibrate import auto_detect_pins
            detected = auto_detect_pins(frame, expected_count=10)
            if not detected:
                # Fallback to standard equilateral positions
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
        return {
            "success": True,
            "lane_id": lane_id,
            "image": img_b64,
            "width": int(frame.shape[1]),
            "height": int(frame.shape[0]),
            "is_live": is_live,
            "warning": err if not is_live else None,
            "url": camera_client.get_lane_url(lane_id)
        }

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

    # ==================== TV DISPLAY & SIGNAGE API ====================

    @app.get("/api/tv/whoami")
    async def tv_whoami(
        request: Request,
        registry_mgr: RegistryManager = Depends(get_registry_mgr)
    ):
        client_ip = request.client.host if request.client else "127.0.0.1"
        detected_lane = None

        # Search static_lanes and devices for matching display_ip or xmp_ip or ip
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

        await ws_hub.broadcast_to_lane(lane_id, "THEME_CHANGE", {"lane_id": lane_id, "theme": theme})
        return {"success": True, "lane_id": lane_id, "theme": theme}

    # ==================== NETWORK SETTINGS ====================

    @app.get("/api/network/settings")
    async def get_network_settings():
        return {
            "canonicalIp": "192.168.2.20",
            "subnetMask": "255.255.255.0",
            "gateway": "192.168.2.1",
            "broadcastIp": "192.168.2.255",
            "udpEventsPort": 8888,
            "udpCommandsPort": 8890,
            "restWsPort": 8000,
            "autoDiscoveryEnabled": True,
            "discoveryIntervalSec": 30,
            "mdnsPrefix": "bowsys-lane"
        }

    @app.websocket("/ws")
    async def websocket_endpoint(websocket: WebSocket):
        await websocket.accept()
        ws_hub.register(websocket)
        try:
            _lane_themes = {
                str(_lid): registry_mgr.static_lanes.get(str(_lid), {}).get("theme", "modern-dark")
                for _lid in state_mgr.lanes.keys()
            }
            _lanes_camel = [
                {**lane_to_camel(l), "id": int(l["id"]) if "id" in l else int(k)}
                for k, l in ((int(kk), vv) for kk, vv in state_mgr.lanes.items())
            ]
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

    # (legacy /tv static mount removed — replaced by React SPA at /tv/{lane_id})

    # Optional FrontDesk static HTML route
    frontdesk_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontdesk", "index.html"))
    if os.path.exists(frontdesk_path):
        @app.get("/frontdesk", response_class=HTMLResponse)
        async def serve_frontdesk():
            with open(frontdesk_path, "r", encoding="utf-8") as f:
                return f.read()

    # ==================== SETTINGS / TARIFFS / STATS / SHIFT / LOGS ====================
    @app.get("/api/settings")
    async def get_settings():
        return {"settings": settings_mgr.get()}

    @app.put("/api/settings")
    async def put_settings(
        payload: Dict[str, Any] = Body(default={}),
        ws_hub: WebSocketHub = Depends(get_ws_hub),
        udp_sender: UDPSender = Depends(get_udp_sender),
        registry_mgr: RegistryManager = Depends(get_registry_mgr),
    ):
        updated = settings_mgr.update(payload or {})
        # v6.0.12: if pwrIdleTimeoutSec changed → push SET_IDLE_TIMEOUT to all FBoxes
        try:
            new_idle = int((updated.get("gameSettings") or {}).get("pwrIdleTimeoutSec", 30))
            for dev_key, dev in (registry_mgr.devices or {}).items():
                ip = dev.get("ip") or dev.get("ip_address")
                if ip:
                    udp_sender.set_idle_timeout(ip, new_idle)
        except Exception as e:
            logger.warning("put_settings: set_idle_timeout failed: %s", e)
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

    @app.post("/api/lanes/{lane_id}/pause")
    async def lane_pause(lane_id: int, state_mgr: StateManager = Depends(get_state_mgr), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane: raise HTTPException(404, "Lane not found")
        lane["status"] = "paused"
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        return {"success": True, "lane": lane}

    @app.post("/api/lanes/{lane_id}/resume")
    async def lane_resume(lane_id: int, state_mgr: StateManager = Depends(get_state_mgr), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane: raise HTTPException(404, "Lane not found")
        lane["status"] = "busy"
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        return {"success": True, "lane": lane}

    @app.post("/api/lanes/{lane_id}/paid")
    async def lane_paid(lane_id: int, payload: Dict[str, Any] = Body(default={}),
                        state_mgr: StateManager = Depends(get_state_mgr), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane: raise HTTPException(404, "Lane not found")
        lane["is_paid"] = bool(payload.get("is_paid", payload.get("isPaid", True)))
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        return {"success": True, "lane": lane}

    @app.patch("/api/lanes/{lane_id}")
    async def lane_update(lane_id: int, payload: Dict[str, Any] = Body(default={}),
                          state_mgr: StateManager = Depends(get_state_mgr),
                          ws_hub: WebSocketHub = Depends(get_ws_hub)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane: raise HTTPException(404, "Lane not found")
        if "duration" in payload and payload["duration"] is not None:
            dur = int(payload["duration"])
            lane["time_left_min"] = dur; lane["duration"] = dur
        if "tariffId" in payload:
            t = tariffs_mgr.find(payload.get("tariffId"))
            if t: lane["tariff"] = t
        if "tariff" in payload and isinstance(payload["tariff"], dict):
            lane["tariff"] = payload["tariff"]
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        return {"success": True, "lane": lane}

    @app.post("/api/lanes/{lane_id}/players")
    async def lane_add_player(lane_id: int, payload: Dict[str, Any] = Body(default={}),
                              state_mgr: StateManager = Depends(get_state_mgr), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane: raise HTTPException(404, "Lane not found")
        name = str(payload.get("name") or payload.get("playerName") or "").strip()[:32]
        if not name: raise HTTPException(400, "name required")
        lane.setdefault("players", []).append({"name": name, "rolls": [], "frames": [], "total_score": 0, "stickers": []})
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        return {"success": True, "lane": lane}

    @app.delete("/api/lanes/{lane_id}/players/{player_idx}")
    async def lane_remove_player(lane_id: int, player_idx: int,
                                 state_mgr: StateManager = Depends(get_state_mgr), ws_hub: WebSocketHub = Depends(get_ws_hub)):
        lane = state_mgr.lanes.get(lane_id)
        if not lane: raise HTTPException(404, "Lane not found")
        players = lane.get("players", [])
        if player_idx < 0 or player_idx >= len(players):
            raise HTTPException(404, "Player not found")
        players.pop(player_idx)
        if lane.get("current_player_idx", 0) >= len(players):
            lane["current_player_idx"] = 0
        await ws_hub.broadcast("STATUS", _lane_payload(lane_id, lane))
        return {"success": True, "lane": lane}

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

    # ==================== SPA (React) ====================
    from fastapi.responses import FileResponse
    DIST_DIR = Path("dist").resolve()
    if (DIST_DIR / "assets").is_dir():
        app.mount("/assets", StaticFiles(directory=DIST_DIR / "assets"), name="assets")

    def _spa_response():
        idx = DIST_DIR / "index.html"
        if idx.is_file():
            return FileResponse(idx)
        return HTMLResponse("<h1>UI не собран</h1><p>Выполни <code>npm run build</code>.</p>", status_code=503)

    for _route in ("/", "/admin", "/operator", "/tv", "/tv/{lane_id:int}", "/server", "/equipment"):
        app.add_api_route(_route, _spa_response, methods=["GET"], include_in_schema=False)

    return app
