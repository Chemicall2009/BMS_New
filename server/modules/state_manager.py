"""BoWSys Lane State Manager.
Maintains state for each bowling lane: active games, players, scores, shot status, and sensors.
"""
import time
from pathlib import Path
import json
import logging
from typing import Dict, Any, List, Optional
from .game_rules import BowlingScorer, tournament_tracker

logger = logging.getLogger("BoWSys.StateManager")


class ShotStatus:
    IDLE = "IDLE"
    BD1_WAIT = "BD1_WAIT"
    BD2_WAIT = "BD2_WAIT"
    SHOT_READY = "SHOT_READY"
    GUARD_DOWN = "GUARD_DOWN"
    AWAIT_MANUAL = "AWAIT_MANUAL"


class StateManager:
    def __init__(self, lane_count: int = 4, snapshot_path: str = "data/lanes_snapshot.json"):
        self.lanes: Dict[int, Dict[str, Any]] = {}
        self.snapshot_path = Path(snapshot_path)
        for i in range(1, lane_count + 1):
            self.init_lane(i)

    # ---------- персистентность активных игр (защита от потери питания) ----------
    # ─── Throttled async persist (v5.12.x): не блокирует event loop ───
    _persist_pending = False
    _persist_task = None

    def _persist(self, *args, **kwargs):
        """Schedule async persist — с throttle 500ms. Синхронный, но не блокирует."""
        self._persist_pending = True
        if self._persist_task is not None and not self._persist_task.done():
            return  # уже запланирован
        try:
            import asyncio as _aio
            loop = _aio.get_running_loop()
            self._persist_task = loop.create_task(self._persist_worker())
        except RuntimeError:
            # Нет event loop — пишем синхронно (например, при shutdown)
            self._persist_sync()

    async def _persist_worker(self):
        """Пишет snapshot через 500ms после последнего изменения (throttle)."""
        import asyncio as _aio
        await _aio.sleep(0.5)  # FIX: было 1.5s, должно быть 500ms согласно комментарию
        if not self._persist_pending:
            return
        self._persist_pending = False
        try:
            await _aio.to_thread(self._persist_sync)
        except Exception as _e:
            import logging as _log
            _log.getLogger(__name__).warning("persist failed: %s", _e)

    def _persist_sync(self):
        """Синхронная запись БЕЗ рекурсии lastGame (все вложенные уровни)."""
        try:
            from .persistence import atomic_write_json

            def _strip_last_game(lane, _depth=0):
                """Убрать рекурсию lastGame.lastGame... (все вложенные уровни)."""
                if not isinstance(lane, dict):
                    return lane
                if _depth > 5:
                    return {}
                lane = dict(lane)
                for key in ("lastGame", "last_game"):
                    lg = lane.get(key)
                    if isinstance(lg, dict):
                        lg = dict(lg)
                        for inner_key in ("lastGame", "last_game"):
                            lg.pop(inner_key, None)
                        lane[key] = lg
                return lane

            data = {"version": 1, "saved_at": time.time(), "lanes": {}}
            for lid, lane in self.lanes.items():
                data["lanes"][str(lid)] = _strip_last_game(lane)
            atomic_write_json(self.snapshot_path, data, fsync=False)
        except Exception as e:
            logger.warning("state snapshot save failed: %s", e)

    def save_snapshot(self):
        """Публичный API — форсирует СИНХРОННУЮ запись snapshot (без throttle).
        Используется periodic_maintenance и при shutdown."""
        try:
            self._persist_sync()
            return True
        except Exception as e:
            import logging as _log
            _log.getLogger(__name__).warning("save_snapshot failed: %s", e)
            return False

    def load_snapshot(self) -> int:
        """Восстанавливает активные игры после перезагрузки/сбоя питания."""
        try:
            from .persistence import safe_read_json
            data = safe_read_json(self.snapshot_path, default=None)
            if not isinstance(data, dict) or not isinstance(data.get("lanes"), dict):
                return 0
            restore_keys = (
                "status", "mode", "tone", "players", "current_player_idx", "current_frame",
                "ball_in_frame", "standing_pins", "time_left_min", "duration_min",
                "game_count_left", "game_count_played", "owed_minutes", "tariff",
                "payment_type", "is_paid", "game_over", "game_results", "tournament_ranking",
                "club_records", "intermission_started_at", "last_shot", "sensor_fault",
                "pinsetter_2nd_at", "last_game", "game_completed_at", "started_at", "ended_at", "order_id",
                "order_history", "battle_id", "vs_lanes", "vs_scoring", "team_name", "elimination_rule"
            )
            restored = 0
            for key, saved in data["lanes"].items():
                try:
                    lid = int(key)
                except Exception:
                    continue
                if lid not in self.lanes or not isinstance(saved, dict):
                    continue
                lane = self.lanes[lid]
                for k in restore_keys:
                    if k in saved:
                        lane[k] = saved[k]
                # транзиентные состояния не восстанавливаем
                lane["shot_state"] = ShotStatus.IDLE
                lane["foul_pending"] = None
                lane["foul"] = False
                lane["event_banner"] = None
                lane["last_event_time"] = time.time()
                if lane.get("status") == "busy":
                    restored += 1
                    logger.info("Restored active game on lane %d (%d players, frame %s, ball %s)",
                                lid, len(lane.get("players") or []), lane.get("current_frame"),
                                lane.get("ball_in_frame"))
            
            # FIX: вызываем миграцию после загрузки
            self._migrate_players_name()
            
            return restored
        except Exception as e:
            logger.warning("state snapshot load failed: %s", e)
            return 0

    def init_lane(self, lane_id: int):
        self.lanes[lane_id] = {
            "id": lane_id,
            "status": "free",  # "free" | "busy" | "paused" | "settlement" | "finished" | "time_expired"
            "mode": "time",    # "time" | "game"
            "shot_state": ShotStatus.IDLE,
            "t12_ms": 0,
            "spd_cms": 0,
            "to_pins_ms": 0,
            "standing_pins": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
            "foul": False,
            "players": [],
            "current_player_idx": 0,
            "current_frame": 1,
            "ball_in_frame": 1,
            "time_left_min": 0,
            "duration_min": 60,
            "game_count_left": 0,
            "game_count_played": 0,
            "owed_minutes": 0,
            "allow_current_frame": False,
            "tariff": {"id": "1", "name": "Стандарт", "price": 800},
            "payment_type": "prepaid",
            "is_paid": True,
            "last_event_time": time.time(),
            "last_activity_at": time.time(),
            "last_game": None
        }

    def start_game(self, lane_id: int, player_names: List[str], duration_min: int = 60,
                   tariff: Optional[Dict[str, Any]] = None, payment_type: str = "prepaid",
                   mode: str = "time", games: int = 0, tone: str = "standard",
                   battle_id: Optional[str] = None, vs_lanes: Optional[List[int]] = None,
                   vs_scoring: str = "sum", team_name: Optional[str] = None,
                   elimination_rule: str = "knockout"):
        if lane_id not in self.lanes:
            self.init_lane(lane_id)
        lane = self.lanes[lane_id]
        lane["status"] = "busy"
        lane["mode"] = mode
        # новый заказ = новый турнир/рейтинг
        _prev_order = lane.get("order_id")
        lane["order_id"] = f"lane{lane_id}-{int(time.time() * 1000)}"
        lane["order_history"] = []  # reset per-order history
        lane["tournament_ranking"] = None
        try:
            if _prev_order:
                tournament_tracker.reset_session(_prev_order)
        except Exception:
            pass
        lane["started_at"] = time.time()
        lane["last_activity_at"] = time.time()
        lane.pop("ended_at", None)
        lane["tone"] = tone if tone in ("standard", "kids", "adult") else "standard"
        lane["duration_min"] = duration_min
        lane["time_left_min"] = duration_min if mode == "time" else 0
        lane["game_count_left"] = games if mode == "game" else 0
        lane["game_count_played"] = 0
        lane["owed_minutes"] = 0
        lane["allow_current_frame"] = False
        lane["payment_type"] = payment_type
        lane["is_paid"] = (payment_type == "prepaid")
        if tariff:
            lane["tariff"] = tariff
        lane["current_player_idx"] = 0
        lane["current_frame"] = 1
        lane["ball_in_frame"] = 1
        lane["standing_pins"] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
        lane.pop("last_shot", None)
        lane["pinsetter_2nd"] = False
        lane.pop("pinsetter_2nd_at", None)
        lane.pop("preflight", None)
        lane["shot_state"] = ShotStatus.IDLE
        lane["_shot_processing"] = False
        lane["_shot_now_processing"] = False
        # v13: start of a new game clears previous game-over overlay data
        lane["game_over"] = False
        lane["game_results"] = None
        lane["tournament_ranking"] = None
        lane["club_records"] = None
        lane["intermission_started_at"] = None
        lane.pop("game_completed_results", None)
        lane["battle_id"] = str(battle_id) if battle_id else None
        lane["vs_lanes"] = [int(x) for x in vs_lanes] if isinstance(vs_lanes, list) else []
        lane["vs_scoring"] = "avg" if str(vs_scoring) == "avg" else "sum"
        lane["team_name"] = str(team_name).strip() if team_name else f"Дорожка {lane_id}"
        lane["elimination_rule"] = "lives" if str(elimination_rule) == "lives" else "knockout"

        players_list = []
        for name in (player_names or ["Игрок 1"]):
            players_list.append({
                "name": str(name) if name is not None else "Игрок",
                "rolls": [],
                "frames": [],
                "total_score": 0,
                "eliminated": False,
                "eliminated_frame": None,
                "place": None,
                "lives": 3 if lane.get("mode") == "elimination" else None
            })
        lane["players"] = players_list
        logger.info("Started game on lane %d with %d players", lane_id, len(players_list))
        self._persist()

    def stop_game(self, lane_id: int):
        if lane_id in self.lanes:
            lane = self.lanes[lane_id]
            lane["ended_at"] = time.time()
            lane["last_game"] = dict(lane)
            lane["status"] = "free"
            lane["_shot_processing"] = False
            lane["_shot_now_processing"] = False
            lane["last_activity_at"] = time.time()
            lane["time_left_min"] = 0
            lane["shot_state"] = ShotStatus.IDLE
            logger.info("Stopped game on lane %d", lane_id)
            self._persist()

    def _next_active_player_idx(self, players: List[Dict[str, Any]], cur_idx: int) -> tuple:
        n = len(players)
        if n <= 0: return 0, False
        for step in range(1, n + 1):
            cand = (cur_idx + step) % n
            wrapped = (cur_idx + step) >= n
            if not players[cand].get("eliminated"): return cand, wrapped
        return 0, True

    def _process_elimination_round(self, lane: Dict[str, Any], finished_frame: int) -> bool:
        if lane.get("mode") != "elimination": return False
        players = lane.get("players") or []
        active = [(i, p) for i, p in enumerate(players) if not p.get("eliminated")]
        if len(active) <= 1:
            if len(active) == 1: active[0][1]["place"] = 1
            return True
        rule = lane.get("elimination_rule", "knockout")

        def _key(item):
            idx, pl = item
            fr = pl.get("frames") or []
            fo = fr[finished_frame - 1] if len(fr) >= finished_frame else (fr[-1] if fr else {})
            rl = fo.get("rolls") or []
            return (int(fo.get("frame_score") or sum(rl)), int(pl.get("total_score") or 0),
                    sum(1 for f in fr if f.get("is_strike")), -idx)

        _, loser = sorted(active, key=_key)[0]
        out = False
        if rule == "lives":
            lv = int(loser.get("lives") if loser.get("lives") is not None else 3) - 1
            loser["lives"] = max(0, lv)
            if loser["lives"] <= 0: out = True
        else:
            out = True

        if out:
            loser["eliminated"] = True
            loser["eliminated_frame"] = finished_frame
            loser["place"] = len(active)
            lane["event_banner"] = {"type": "PLAYER_ELIMINATED", "triggered_at": time.time(),
                "payload": {"player_name": loser.get("name", "Игрок"), "place": loser["place"],
                            "frame": finished_frame, "tone": lane.get("tone", "standard")}}
            logger.info("[ELIM] %s out frame %d place #%d", loser.get("name"), finished_frame, loser["place"])
        else:
            lane["event_banner"] = {"type": "PLAYER_LIFE_LOST", "triggered_at": time.time(),
                "payload": {"player_name": loser.get("name", "Игрок"), "lives_left": loser["lives"],
                            "frame": finished_frame, "tone": lane.get("tone", "standard")}}
            logger.info("[ELIM] %s life lost frame %d (%d left)", loser.get("name"), finished_frame, loser["lives"])

        rem = [p for p in players if not p.get("eliminated")]
        if len(rem) <= 1:
            if len(rem) == 1: rem[0]["place"] = 1
            return True
        return False

    def _build_elimination_results(self, players: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        res = []
        for idx, pl in enumerate(players):
            plc = pl.get("place")
            if plc is None: plc = 1 if not pl.get("eliminated") else len(players)
            res.append({"slot": idx, "name": pl.get("name", f"Игрок {idx+1}"),
                        "score": int(pl.get("total_score") or 0), "place": int(plc),
                        "eliminated": bool(pl.get("eliminated")),
                        "eliminated_frame": pl.get("eliminated_frame"), "lives": pl.get("lives")})
        res.sort(key=lambda r: (r["place"], -r["score"]))
        return res

    def record_roll(self, lane_id: int, pins_knocked: int, is_foul: bool = False):
        """Record roll for current player, advance ball/frame, calculate scores."""
        lane = self.lanes.get(lane_id)
        if not lane or lane["status"] not in ["busy", "time_expired"] or not lane["players"]:
            return
        max_frames = 10
        if lane["mode"].startswith("mad_"):
            try:
                max_frames = int(lane["mode"].split("_")[1])
            except:
                max_frames = 10

        # _STANDING_AFTER_FIX_V1: снимок ДО сброса standing_pins
        _standing_after_roll = list(lane.get("standing_pins") or [])
        lane["last_activity_at"] = time.time()
        cur_p_idx = int(lane.get("current_player_idx") or 0)
        if cur_p_idx < 0 or cur_p_idx >= len(lane["players"]):
            cur_p_idx = 0
            lane["current_player_idx"] = 0
        player = lane["players"][cur_p_idx]
        lane["last_thrower_name"] = player.get("name", f"Игрок {cur_p_idx + 1}")
        lane["last_thrower_idx"] = cur_p_idx
        roll_value = 0 if is_foul else min(10, max(0, pins_knocked))
        player["rolls"].append(roll_value)
        if is_foul:
            player.setdefault("foul_rolls", []).append(len(player["rolls"]) - 1)

        # Use BowlingScorer with max_frames
        BowlingScorer.recalculate_player(player, max_frames=max_frames)

        # Determine next turn
        # FIXED: страйк должен засчитываться и на 10-м фрейме.
        # Раньше было `and lane["current_frame"] < max_frames` — это ломало
        # 10-й фрейм: страйк никогда не фиксировался, ball_in_frame рос до 3-4,
        # а BowlingScorer не мог завершить партию.
        is_strike = (roll_value == 10 and lane["ball_in_frame"] == 1)
        if lane["current_frame"] < max_frames:
            if is_strike or lane["ball_in_frame"] == 2:
                # _STANDING_AFTER_FIX_V1: сохранить результат ДО сброса
                if lane.get("last_shot"):
                    lane["last_shot"]["standing_after"] = _standing_after_roll
                    lane["last_shot"]["pins_after"] = _standing_after_roll
                # Next player's turn
                lane["ball_in_frame"] = 1
                lane["standing_pins"] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
                next_p, wrapped = self._next_active_player_idx(lane["players"], lane["current_player_idx"])
                if wrapped and lane.get("mode") == "elimination":
                    if self._process_elimination_round(lane, lane["current_frame"]):
                        lane["game_completed_at"] = time.time()
                        lane["game_completed_results"] = self._build_elimination_results(lane["players"])
                        lane["game_count_played"] = lane.get("game_count_played", 0) + 1
                        lane["status"] = "finished"
                        self._persist()
                        return
                    next_p, _ = self._next_active_player_idx(lane["players"], -1)
                lane["current_player_idx"] = next_p
                if wrapped:
                    lane["current_frame"] += 1
            else:
                lane["ball_in_frame"] = 2
        else:
            # Last frame logic
            frames = player["frames"]
            if frames and len(frames) >= max_frames and frames[-1]["completed"]:
                next_p, _wr = self._next_active_player_idx(lane["players"], lane["current_player_idx"])
                lane["current_player_idx"] = next_p
                lane["ball_in_frame"] = 1
                lane["standing_pins"] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
                # If all players finished last frame, game is complete
                _act = [p for p in lane["players"] if not p.get("eliminated")]
                all_done = all(len(p["frames"]) >= max_frames and p["frames"][-1]["completed"] for p in _act)
                if all_done:
                    # v13: capture final results BEFORE rolls are reset
                    lane["game_completed_at"] = time.time()
                    try:
                        if lane.get("mode") == "elimination":
                            self._process_elimination_round(lane, max_frames)
                            lane["game_completed_results"] = self._build_elimination_results(lane["players"])
                            lane["status"] = "finished"
                        else:
                            lane["game_completed_results"] = BowlingScorer.get_game_results(
                                lane["players"], max_frames=max_frames)
                    except Exception as _e:
                        lane["game_completed_results"] = []
                        logger.error("game results calc failed: %s", _e)
                    # Increment games played
                    lane["game_count_played"] += 1
                    if lane["mode"] == "game" and lane["game_count_left"] > 0:
                        lane["game_count_left"] -= 1
                    # Check if session should end
                    if (lane["mode"] == "game" and lane["game_count_left"] <= 0) or lane["mode"].startswith("mad_"):
                        lane["status"] = "finished"
                    elif lane["status"] == "time_expired":
                        lane["status"] = "finished"
                    else:
                        # BoWSys: game_over=True и game_results ставит CALLER
                        # (fastapi_app._manual_shot_impl / shot_controller._handle_shot_now)
                        # ПОСЛЕ публикации GAME_OVER — иначе "Итоги партии" на TV пусты.
                        logger.info(
                            "Lane %d: Game complete (mode=%s, time_left=%s) — "
                            "rolls preserved until next throw",
                            lane_id, lane.get("mode"), lane.get("time_left_min"))
            else:
                # 10-й фрейм продолжается (переход на 2-й или 3-й бонусный бросок этого же игрока)
                prev_ball = int(lane.get("ball_in_frame") or 1)
                lane["ball_in_frame"] = min(3, prev_ball + 1)
                last_f_rolls = (frames[-1].get("rolls") or []) if frames else []
                
                # Сбрасываем пирамиду на 10 свежих кегль только если:
                # 1) выбит страйк (roll_value == 10)
                # 2) или на 2-м броске закрыт спэр (сумма 1-го и 2-го броска == 10)
                # 3) или все 10 кегль сбиты (len(standing_pins) == 0)
                is_10th_spare = (prev_ball == 2 and len(last_f_rolls) >= 2 and (last_f_rolls[0] + last_f_rolls[1]) == 10)
                
                if roll_value == 10 or is_10th_spare or len(lane.get("standing_pins") or []) == 0:
                    lane["standing_pins"] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
                    lane["pinsetter_2nd"] = False
                else:
                    # Если это был 3-й (финальный) бросок 10-го фрейма — пирамида будет сброшена на 10 свежих кегль (2ND=False)
                    lane["pinsetter_2nd"] = (prev_ball < 3)

        # === ORDER_HISTORY_APPEND (v3, robust) ===
        # Добавляет завершённую партию в order_history текущего заказа.
        # Проверка по сигнатуре защищает от дублирования при повторных вызовах.
        try:
            _or_gcr = lane.get("game_completed_results")
            if isinstance(_or_gcr, list) and len(_or_gcr) > 0:
                _or_hist = lane.setdefault("order_history", [])
                _or_sig = tuple((r.get("name"), r.get("score")) for r in _or_gcr if isinstance(r, dict))
                _or_last = _or_hist[-1] if _or_hist else None
                _or_last_sig = tuple((r.get("name"), r.get("score")) for r in ((_or_last.get("results", []) if isinstance(_or_last, dict) else [])) if isinstance(r, dict))
                if _or_sig and _or_sig != _or_last_sig:
                    _or_hist.append({"game_idx": len(_or_hist) + 1, "results": list(_or_gcr), "ts": time.time()})
        except Exception:
            pass
        # === /ORDER_HISTORY_APPEND (v3) ===

        self._persist()

    def _migrate_players_name(self):
        """name=dict -> name=str. Вызывается из load_snapshot()."""
        fixed = 0
        for lane_id, lane in (self.lanes or {}).items():
            if not isinstance(lane, dict):
                continue
            for p in lane.get("players", []) or []:
                if not isinstance(p, dict):
                    continue
                n = p.get("name")
                if isinstance(n, dict):
                    p["name"] = str(n.get("name") or "Игрок")
                    fixed += 1
                elif n is not None and not isinstance(n, str):
                    p["name"] = str(n)
                    fixed += 1
        if fixed > 0:
            logger.info("[migrate] fixed %d players name", fixed)
        return fixed