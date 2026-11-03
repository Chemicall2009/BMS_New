"""Persistent tariffs list."""
import json, logging
from copy import deepcopy
from pathlib import Path
from .persistence import atomic_write_json, safe_read_json
from typing import Any, Dict, List, Optional

logger = logging.getLogger("BoWSys.Tariffs")
DEFAULT_TARIFFS = [
    {"id": "1", "name": "Стандарт", "price": 800},
    {"id": "2", "name": "Студенческий", "price": 500},
    {"id": "3", "name": "Детский", "price": 400},
    {"id": "4", "name": "VIP", "price": 1500},
]

class TariffsManager:
    def __init__(self, path="data/tariffs.json"):
        self.path = Path(path); self._data = []; self._load()
    def _load(self):
        if self.path.is_file():
            try:
                with open(self.path, "r", encoding="utf-8") as f:
                    self._data = json.load(f)
                return
            except Exception as e:
                logger.warning("load failed: %s", e)
        self._data = deepcopy(DEFAULT_TARIFFS); self._save()
    def _save(self) -> None:
        # v6.0.16: atomic write
        atomic_write_json(self.path, self._data, fsync=True)
    def get_all(self): return deepcopy(self._data)
    def find(self, tid):
        if tid is None: return None
        for t in self._data:
            if str(t.get("id")) == str(tid): return deepcopy(t)
        return None
    def replace(self, tariffs):
        self._data = [dict(t) for t in (tariffs or [])]; self._save(); return self.get_all()
