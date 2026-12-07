"""Shared lane dict transformer: snake_case (state_mgr) → camelCase (frontend)."""
import json
import time

TV_WARN_MIN = 5          # последние N минут → warning
TV_SLEEP_TIMEOUT_SEC = 30 * 60   # простой без активности → sleep
_TV_CFG = {"warn": TV_WARN_MIN, "sleep": TV_SLEEP_TIMEOUT_SEC, "ts": 0.0}

def _tv_cfg():
    """Пороговые значения из data/settings.json (кэш 30 с)."""
    now = time.time()
    if now - _TV_CFG["ts"] < 30:
        return _TV_CFG["warn"], _TV_CFG["sleep"]
    try:
        with open("data/settings.json", "r", encoding="utf-8") as f:
            tv = (json.load(f) or {}).get("tvSettings") or {}
        _TV_CFG["warn"] = max(1, min(60, int(tv.get("warnMinutes", TV_WARN_MIN))))
        _TV_CFG["sleep"] = max(5, min(1440, int(tv.get("sleepTimeoutMin", 30)))) * 60
    except Exception:
        pass
    _TV_CFG["ts"] = now
    return _TV_CFG["warn"], _TV_CFG["sleep"]

def compute_tv_mode(lane) -> str:
    """Визуальный режим ТВ (не ломает бизнес-статус дорожки)."""
    if not isinstance(lane, dict):
        return "idle"
    status = lane.get("status", "free")
    tl = int(lane.get("time_left_min", 0) or 0)
    now = time.time()
    warn_min, sleep_sec = _tv_cfg()
    if status in ("time_expired",):
        return "expired"
    if status in ("busy", "paused"):
        if tl <= 0:
            return "expired"
        if tl <= warn_min:
            return "warning"
        return "play"
    if status in ("free", "finished", "settlement"):
        last = max(float(lane.get("last_activity_at") or 0),
                   float(lane.get("last_event_time") or 0),
                   float(lane.get("ended_at") or 0))
        if last and (now - last) >= sleep_sec:
            return "sleep"
        return "idle"
    return "idle"

def lane_to_camel(lane):
    """v12: force map, override stale camel.

    Проблема v11: idempotent shortcut `if "timeLeft" in lane: return dict(lane)`
    сохранял stale camel keys (currentFrame: None) и не мапил свежие snake.
    Решение: всегда мапим snake→camel, stale camel (у которого есть snake) — удаляем.
    """
    if not isinstance(lane, dict):
        return lane
    m = {
        "time_left_min": "timeLeft",
        "duration_min": "duration",
        "current_frame": "currentFrame",
        "current_player_idx": "currentPlayerIndex",
        "ball_in_frame": "ballInFrame",
        "standing_pins": "standingPins",
        "spd_valid": "spdValid",
        "is_paid": "isPaid",
        "payment_type": "paymentType",
        "shot_state": "shotState",
        "game_over": "gameOver",
        "game_results": "gameResults",
        "club_records": "clubRecords",
        "rake_busy": "rakeBusy",
        "tournament_ranking": "tournamentRanking",
        "game_count_left": "gameCountLeft",
        "game_count_played": "gameCountPlayed",
        "owed_minutes": "owedMinutes",
        "last_shot": "lastShot",
        "event_banner": "eventBanner",
        "last_game": "lastGame",
        "linked_lane_id": "linkedLaneId",
        "battle_id": "battleId",
        "vs_lanes": "vsLanes",
        "vs_scoring": "vsScoring",
        "team_name": "teamName",
        "elimination_rule": "eliminationRule",
        "intermission_started_at": "intermissionStartedAt",
        "foul_pending": "foulPending",
        "pinsetter_2nd_at": "pinsetter2ndAt",
        "pinsetter_2nd": "pinsetter2nd",
        "pinsetter_2nd_updated_at": "pinsetter2ndUpdatedAt",
        "preflight": "preflight",
        "sensor_fault": "sensorFault",
        "beam_blocked": "beamBlocked",
        "speed_kmh": "speedKmh",
        "started_at": "startedAt",
        "ended_at": "endedAt",
    }
    camel_to_snake = {v: k for k, v in m.items()}
    out = {}
    for k, v in lane.items():
        # Если ключ — camel и соответствующий snake тоже есть → stale, skip
        if k in camel_to_snake and camel_to_snake[k] in lane:
            continue
        out[m.get(k, k)] = v
    out["tvMode"] = compute_tv_mode(lane)
    try:
        _spd = out.get("spd_cms")
        if isinstance(_spd, (int, float)) and not isinstance(_spd, bool):
            out["speedKmh"] = round(float(_spd) * 0.036, 1)
    except Exception:
        pass
    return out



def lane_payload(lane_id, lane):
    """Full WS payload: {lane_id, lane: camelCase}."""
    return {"lane_id": lane_id, "lane": lane_to_camel(lane)}
