"""BoWSys Official Bowling Rules Scoring Engine.
Standard 10-Frame Bowling rules with Strike, Spare, Foul, and 10th frame bonus support.
"""
from typing import List, Dict, Any, Optional


class BowlingScorer:
    @staticmethod
    def calculate_frame_scores(rolls: List[int], max_frames: int = 10) -> List[Dict[str, Any]]:
        """Calculate score frame-by-frame for a sequence of rolls.
        Returns a list of up to max_frames frame dictionaries with details.
        """
        frames: List[Dict[str, Any]] = []
        roll_idx = 0
        running_total = 0

        for frame_num in range(1, max_frames + 1):
            if roll_idx >= len(rolls):
                break

            frame_data: Dict[str, Any] = {
                "frame": frame_num,
                "rolls": [],
                "global_start": roll_idx,  # NEW: индекс начала фрейма в player.rolls
                "is_strike": False,
                "is_spare": False,
                "frame_score": 0,
                "cumulative_score": 0,
                "completed": False
            }

            # Regular frames (all except the last one)
            if frame_num < max_frames:
                first_roll = rolls[roll_idx]
                if first_roll == 10:
                    # Strike
                    frame_data["is_strike"] = True
                    frame_data["rolls"] = [10]
                    roll_idx += 1
                    # Can we score this strike yet?
                    if roll_idx + 1 < len(rolls):
                        bonus = rolls[roll_idx] + rolls[roll_idx + 1]
                        frame_data["frame_score"] = 10 + bonus
                        running_total += frame_data["frame_score"]
                        frame_data["cumulative_score"] = running_total
                        frame_data["completed"] = True
                    else:
                        frame_data["completed"] = False
                else:
                    frame_data["rolls"].append(first_roll)
                    roll_idx += 1
                    if roll_idx < len(rolls):
                        second_roll = rolls[roll_idx]
                        frame_data["rolls"].append(second_roll)
                        roll_idx += 1
                        if first_roll + second_roll == 10:
                            # Spare
                            frame_data["is_spare"] = True
                            if roll_idx < len(rolls):
                                bonus = rolls[roll_idx]
                                frame_data["frame_score"] = 10 + bonus
                                running_total += frame_data["frame_score"]
                                frame_data["cumulative_score"] = running_total
                                frame_data["completed"] = True
                            else:
                                frame_data["completed"] = False
                        else:
                            # Open frame
                            frame_data["frame_score"] = first_roll + second_roll
                            running_total += frame_data["frame_score"]
                            frame_data["cumulative_score"] = running_total
                            frame_data["completed"] = True
                    else:
                        frame_data["completed"] = False
            # Last frame (10th or max_frames)
            else:
                frame_last_rolls = rolls[roll_idx:roll_idx + 3]
                frame_data["rolls"] = frame_last_rolls
                if len(frame_last_rolls) >= 1:
                    if frame_last_rolls[0] == 10:
                        frame_data["is_strike"] = True
                    elif len(frame_last_rolls) >= 2 and frame_last_rolls[0] + frame_last_rolls[1] == 10:
                        frame_data["is_spare"] = True
                # Completion conditions for last frame:
                # 3 rolls if strike or spare
                # 2 rolls if open frame
                if frame_data["is_strike"] or frame_data["is_spare"]:
                    if len(frame_last_rolls) == 3:
                        frame_data["frame_score"] = sum(frame_last_rolls)
                        running_total += frame_data["frame_score"]
                        frame_data["cumulative_score"] = running_total
                        frame_data["completed"] = True
                else:
                    if len(frame_last_rolls) >= 2:
                        frame_data["frame_score"] = frame_last_rolls[0] + frame_last_rolls[1]
                        running_total += frame_data["frame_score"]
                        frame_data["cumulative_score"] = running_total
                        frame_data["completed"] = True
                roll_idx += len(frame_last_rolls)

            frames.append(frame_data)

        return frames

    @classmethod
    def calculate_total_score(cls, rolls: List[int], max_frames: int = 10) -> int:
        """Returns the current cumulative total score."""
        frames = cls.calculate_frame_scores(rolls, max_frames=max_frames)
        if not frames:
            return 0
        completed_scores = [f["cumulative_score"] for f in frames if f["completed"]]
        if completed_scores:
            return completed_scores[-1]
        # Partial score if no frames completed yet
        return sum(rolls)

    @classmethod
    def is_game_complete(cls, rolls: List[int], max_frames: int = 10) -> bool:
        frames = cls.calculate_frame_scores(rolls, max_frames=max_frames)
        return len(frames) >= max_frames and bool(frames[-1].get("completed", False))

    @classmethod
    def get_game_results(cls, players: List[Dict[str, Any]], max_frames: int = 10) -> List[Dict[str, Any]]:
        results = []
        for idx, pl in enumerate(players):
            rolls = pl.get("rolls", []) if isinstance(pl, dict) else []
            results.append({
                "slot": idx,
                "name": pl.get("name", f"Player {idx + 1}") if isinstance(pl, dict) else str(pl),
                "score": cls.calculate_total_score(rolls, max_frames=max_frames),
            })
        results.sort(key=lambda r: r["score"], reverse=True)
        prev_score = None
        prev_place = 0
        for i, r in enumerate(results, start=1):
            if r["score"] != prev_score:
                prev_place = i
                prev_score = r["score"]
            r["place"] = prev_place
        return results

    @classmethod
    def recalculate_player(cls, player: Dict[str, Any], max_frames: int = 10) -> Dict[str, Any]:
        """Recalculates all frames and total score for a player."""
        player["frames"] = cls.calculate_frame_scores(player["rolls"], max_frames=max_frames)
        player["total_score"] = cls.calculate_total_score(player["rolls"], max_frames=max_frames)
        return player


class TournamentTracker:
    """In-memory aggregate of wins/scores across multiple games within a session."""

    def __init__(self, path: str = "data/tournament.json"):
        self.path = path
        self.sessions: Dict[str, Dict[str, Dict[str, Any]]] = {}
        self._load()

    def _load(self):
        try:
            from .persistence import safe_read_json
            data = safe_read_json(self.path, default=None)
            if isinstance(data, dict) and isinstance(data.get("sessions"), dict):
                self.sessions = data["sessions"]
        except Exception:
            pass

    def _save(self):
        """NOTE: переписывает весь JSON при каждом вызове.
        При >100 сессиях может стать узким местом.
        TODO: рассмотреть SQLite или инкрементальную запись."""
        try:
            from .persistence import atomic_write_json
            atomic_write_json(self.path, {"sessions": self.sessions}, fsync=True)
        except Exception:
            pass

    def reset_session(self, session_id: str):
        self.sessions.pop(session_id, None)
        self._save()

    def record_game(self, session_id: str, game_results: List[Dict[str, Any]]) -> None:
        sess = self.sessions.setdefault(session_id, {})
        for r in game_results:
            name = r.get("name") or "?"
            ent = sess.setdefault(name, {"name": name, "games": 0, "wins": 0, "total": 0, "best": 0})
            ent["games"] += 1
            ent["total"] += int(r.get("score", 0))
            ent["best"] = max(ent["best"], int(r.get("score", 0)))
            if r.get("place") == 1:
                ent["wins"] += 1
        self._save()

    def replace_ranking(self, session_id: str, rows: List[Dict[str, Any]]) -> None:
        """Полная замена рейтинга сессии (ручное редактирование из админки)."""
        sess: Dict[str, Dict[str, Any]] = {}
        for r in rows or []:
            name = str(r.get("name") or "?").strip() or "?"
            sess[name] = {
                "name": name,
                "games": max(0, int(r.get("games", 0) or 0)),
                "wins": max(0, int(r.get("wins", 0) or 0)),
                "total": max(0, int(r.get("total", 0) or 0)),
                "best": max(0, int(r.get("best", 0) or 0)),
            }
        self.sessions[session_id] = sess
        self._save()

    def get_ranking(self, session_id: str) -> List[Dict[str, Any]]:
        sess = self.sessions.get(session_id, {})
        ranking = []
        for r in sess.values():
            avg = round(r["total"] / r["games"], 1) if r["games"] else 0
            ranking.append({**r, "avg": avg})
        ranking.sort(key=lambda r: (r["wins"], r["total"]), reverse=True)
        for i, r in enumerate(ranking, start=1):
            r["rank"] = i
        return ranking


tournament_tracker = TournamentTracker()