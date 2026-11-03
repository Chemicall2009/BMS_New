"""Shared lane dict transformer: snake_case (state_mgr) → camelCase (frontend)."""

def lane_to_camel(lane):
    """Convert state_mgr.lanes[id] to camelCase for TV / FrontDesk.

    Idempotent: if lane already camelCase (has 'timeLeft'), returns as-is.
    """
    if not isinstance(lane, dict):
        return lane

    # Already camelCase — skip
    if "timeLeft" in lane or "currentPlayerIndex" in lane:
        out = dict(lane)
    else:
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
            "tournament_ranking": "tournamentRanking",
            "game_count_left": "gameCountLeft",
            "game_count_played": "gameCountPlayed",
            "owed_minutes": "owedMinutes",
            "last_game": "lastGame",
            "intermission_started_at": "intermissionStartedAt",
            "linked_lane_id": "linkedLaneId",
        }
        out = {m.get(k, k): v for k, v in lane.items()}

    # Override standingPins with REAL camera result
    pins = lane.get("pins")
    if isinstance(pins, dict) and isinstance(pins.get("standing"), list):
        out["standingPins"] = pins["standing"]
        out["lastKnocked"] = pins.get("last_knocked") or []

    return out


def lane_payload(lane_id, lane):
    """Full WS payload: {lane_id, lane: camelCase}."""
    return {"lane_id": lane_id, "lane": lane_to_camel(lane)}
