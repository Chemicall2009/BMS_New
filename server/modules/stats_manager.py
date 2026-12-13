"""Persistent stats: revenue, games, shift, activity log."""
import json, logging, time
from datetime import datetime, timezone
from pathlib import Path
from .persistence import atomic_write_json, safe_read_json
from typing import Any, Dict

logger = logging.getLogger("BoWSys.Stats")

def _now(): return datetime.now(timezone.utc).isoformat()
def _default():
    return {
        "totalRevenue": 0, "gamesToday": 0, "hourlyRevenue": [],
        "currentShift": {"id": str(int(time.time())), "startTime": _now(), "endTime": None,
                         "isOpen": True, "revenue": 0, "previousShiftRevenue": 0, "gamesCount": 0},
        "activityLogs": [], "mqttStatus": "disconnected",
    }

class StatsManager:
    def __init__(self, path="data/stats.json"):
        self.path = Path(path); self._data = {}; self._load()
    def _load(self):
        if self.path.is_file():
            try:
                with open(self.path, "r", encoding="utf-8") as f:
                    self._data = json.load(f)
                return
            except Exception as e:
                logger.warning("load failed: %s", e)
        self._data = _default(); self._save()
    def _save(self):
        try:
            atomic_write_json(self.path, self._data, fsync=True)
        except Exception as e:
            logger.error("save failed: %s", e)
    def get(self): return dict(self._data)
    def record_game_start(self, price, tariff_name=""):
        price = float(price or 0)
        self._data["gamesToday"] = int(self._data.get("gamesToday", 0)) + 1
        self._data["totalRevenue"] = float(self._data.get("totalRevenue", 0)) + price
        shift = self._data.get("currentShift") or {}
        if shift.get("isOpen"):
            shift["revenue"] = float(shift.get("revenue", 0)) + price
            shift["gamesCount"] = int(shift.get("gamesCount", 0)) + 1
        hour_key = datetime.now().strftime("%H:00")
        buckets = self._data.setdefault("hourlyRevenue", [])
        for b in buckets:
            if b.get("hour") == hour_key:
                b["revenue"] = float(b.get("revenue", 0)) + price; break
        else:
            buckets.append({"hour": hour_key, "revenue": price})
        self.add_log(f"Игра запущена ({tariff_name or 'тариф'}, {price:.0f})", "game_start")
        self._save()
    def add_log(self, message, log_type="info"):
        entry = {"id": f"{int(time.time()*1000)}-{len(self._data.get('activityLogs', []))}",
                 "type": log_type, "message": message, "timestamp": _now()}
        logs = self._data.setdefault("activityLogs", [])
        logs.insert(0, entry); del logs[100:]
        self._save()
    def open_shift(self):
        prev = (self._data.get("currentShift") or {}).get("revenue", 0)
        self._data["currentShift"] = {"id": str(int(time.time())), "startTime": _now(),
                                       "endTime": None, "isOpen": True, "revenue": 0,
                                       "previousShiftRevenue": prev, "gamesCount": 0}
        self.add_log("Смена открыта", "shift_open"); self._save()
        return dict(self._data["currentShift"])
    def close_shift(self):
        shift = self._data.get("currentShift") or {}
        shift["isOpen"] = False; shift["endTime"] = _now()
        self._data["currentShift"] = shift
        self.add_log("Смена закрыта", "shift_close"); self._save()
        return dict(shift)
    def record_extension_revenue(self, price, note=""):
        """Revenue from extending a session (doesn't increment gamesToday)."""
        price = float(price or 0)
        if price <= 0:
            return
        self._data["totalRevenue"] = float(self._data.get("totalRevenue", 0)) + price
        shift = self._data.get("currentShift") or {}
        if shift.get("isOpen"):
            shift["revenue"] = float(shift.get("revenue", 0)) + price
        hour_key = datetime.now().strftime("%H:00")
        buckets = self._data.setdefault("hourlyRevenue", [])
        for b in buckets:
            if b.get("hour") == hour_key:
                b["revenue"] = float(b.get("revenue", 0)) + price
                break
        else:
            buckets.append({"hour": hour_key, "revenue": price})
        self.add_log(f"Продление игры ({note}, {price:.0f}₽)", "payment")
        self._save()

    def compose(self, active_lanes, total_lanes):
        out = dict(self._data)
        out["activeLanes"] = active_lanes
        out["centerLoad"] = int(round(100 * active_lanes / max(1, total_lanes)))
        return out

    def reset_all(self):
        """Полный сброс финансовой статистики, счётчиков игр и логов активности."""
        self._data = _default()
        self.add_log("База статистики и кассы очищена администратором", "system")
        self._save()
        return dict(self._data)
