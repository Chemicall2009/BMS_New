"""Club records — all-time best games, persisted atomically.

Stored in data/club_records.json:
  {"best": [{name, score, lane, date}], "games_played": N, "updated": ts}
"""
import logging
import time
from typing import Any, Dict, List

from .persistence import atomic_write_json, safe_read_json

logger = logging.getLogger("BoWSys.ClubRecords")

TOP_N = 10


class ClubRecords:
    def __init__(self, path: str = "data/club_records.json"):
        self.path = path
        data = safe_read_json(path, default=None)
        if not isinstance(data, dict):
            data = {}
        self.data: Dict[str, Any] = {
            "best": list(data.get("best") or []),
            "games_played": int(data.get("games_played") or 0),
            "updated": float(data.get("updated") or 0),
        }

    def replace(self, best: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Полная замена списка рекордов (редактирование в админке)."""
        clean = []
        for r in best or []:
            try:
                name = str(r.get("name") or "?").strip()[:32] or "?"
                score = int(r.get("score") or 0)
            except Exception:
                continue
            if score <= 0:
                continue
            clean.append({
                "name": name,
                "score": score,
                "lane": int(r.get("lane") or 0),
                "date": str(r.get("date") or time.strftime("%Y-%m-%dT%H:%M:%S")),
            })
        clean.sort(key=lambda x: int(x["score"]), reverse=True)
        del clean[TOP_N:]
        self.data["best"] = clean
        self.data["updated"] = time.time()
        try:
            atomic_write_json(self.path, self.data)
        except Exception as e:
            logger.warning("Failed to save club records: %s", e)
        return self.get()

    def get(self) -> Dict[str, Any]:
        return {
            "best": list(self.data["best"]),
            "games_played": int(self.data["games_played"]),
            "updated": float(self.data["updated"]),
        }

    def update(self, lane_id: Any, results: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Register a finished game and return refreshed records."""
        if not results:
            return self.get()
        now = time.time()
        iso = time.strftime("%Y-%m-%dT%H:%M:%S", time.localtime(now))
        cutoff = min((int(x.get("score", 0)) for x in self.data["best"]), default=0)
        for r in results:
            try:
                name = str(r.get("name") or "?")
                score = int(r.get("score") or 0)
            except Exception:
                continue
            if score <= 0:
                continue
            # в таблицу рекордов попадает только результат, побивающий текущий топ-N
            if len(self.data["best"]) >= TOP_N and score <= cutoff:
                continue
            self.data["best"].append({
                "name": name,
                "score": score,
                "lane": int(lane_id),
                "date": iso,
            })
        self.data["best"].sort(key=lambda x: int(x.get("score", 0)), reverse=True)
        del self.data["best"][TOP_N:]
        self.data["games_played"] += 1
        self.data["updated"] = now
        try:
            atomic_write_json(self.path, self.data)
        except Exception as e:
            logger.warning("Failed to save club records: %s", e)
        return self.get()
