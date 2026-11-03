"""Persistent system settings for BoWSys."""
import json, logging
from copy import deepcopy
from pathlib import Path
from typing import Any, Dict

logger = logging.getLogger("BoWSys.Settings")

DEFAULT_SETTINGS: Dict[str, Any] = {
    "clubName": "Боулинг Центр", "laneCount": 4, "currency": "RUB", "taxRate": 20,
        "gameSettings": {
        "foulsEnabled": False,
        "autoStopOnTimeout": True,
        "extendGraceMin": 5,
    },
    "tvSettings": {"themeId": "modern-dark", "resolution": "1920x1080", "scale": 100,
                   "showSpeed": True, "showAverage": True, "eventAnimations": True,
                   "showLeader": True, "autoRefreshInterval": 30},
    "dbSettings": {"type": "sqlite", "path": "./bowling.db"},
    "mqttSettings": {"enabled": False, "brokerUrl": "mqtt://localhost", "port": 1883,
                     "clientId": "bowling_server", "topicPrefix": "bowling/lanes"},
    "networkSettings": {"canonicalIp": "192.168.2.20", "subnetMask": "255.255.255.0",
                        "gateway": "192.168.2.1", "broadcastIp": "192.168.2.255",
                        "udpEventsPort": 8888, "udpCommandsPort": 8890, "restWsPort": 3000,
                        "autoDiscoveryEnabled": True, "discoveryIntervalSec": 30,
                        "mdnsPrefix": "bowsys-lane"},
}

def _deep_merge(base, update):
    for k, v in update.items():
        if isinstance(v, dict) and isinstance(base.get(k), dict):
            _deep_merge(base[k], v)
        else:
            base[k] = v
    return base

class SettingsManager:
    def __init__(self, path="data/settings.json"):
        self.path = Path(path); self._data = {}; self._load()
    def _load(self):
        if self.path.is_file():
            try:
                with open(self.path, "r", encoding="utf-8") as f:
                    self._data = _deep_merge(deepcopy(DEFAULT_SETTINGS), json.load(f))
                return
            except Exception as e:
                logger.warning("load failed: %s", e)
        self._data = deepcopy(DEFAULT_SETTINGS); self._save()
    def _save(self):
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            with open(self.path, "w", encoding="utf-8") as f:
                json.dump(self._data, f, indent=2, ensure_ascii=False)
        except Exception as e:
            logger.error("save failed: %s", e)
    def get(self): return deepcopy(self._data)
    def update(self, patch):
        _deep_merge(self._data, patch or {}); self._save(); return self.get()
