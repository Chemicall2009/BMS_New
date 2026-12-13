"""Persistent system settings for BoWSys."""
import json, logging
from copy import deepcopy
from pathlib import Path
from .persistence import atomic_write_json, safe_read_json
from typing import Any, Dict

logger = logging.getLogger("BoWSys.Settings")

DEFAULT_SETTINGS: Dict[str, Any] = {
    "clubName": "Боулинг Центр",
    "adsSettings": {
        "enabled": True,
        "showOnIdle": True,
        "showOnSleep": True,
        "idleIntervalSec": 30,
        "sleepIntervalSec": 15,
        "transitionMs": 400,
        "volume": 0,
    }, "clubLogo": None, "laneCount": 4, "currency": "RUB", "taxRate": 20,
    "gameSettings": {
        # ---- foul ----
        "foulsEnabled": True,
        "foulConfirmWindowSec": 5,
        "foulCountdownEnabled": True,
        "foulCountdownTickMs": 100,

        # ---- guard / rake ----
        "guardDownCommand": "CYCLE",
        "guardDownDelayMs": 1800,
        # v5.6.0: полярность датчиков (HIGH/LOW, применяется на FBox через SET_POLARITY)
        "sensorPolarity": {
            "bd1": "high",   # активный = HIGH (NPN idle ON → LOW, при шаре HIGH)
            "bd2": "high",
            "fol": "low",    # NPN idle OFF → HIGH, при + сигнале LOW
            "2nd": "low",
        },
        # v5.5.1: гибридная логика снимка
        "hybridSnapshotEnabled": False,
        "cameraLatencyMs": 0,
        "cameraSnapshotTimeoutMs": 1500,
        "guardLeadMs": 150,
        "rakeReturnTimeoutSec": 15,
        "rakeThreshold": 60,
        "rakeControlEnabled": True,
        "preflightEnabled": True,
        "preflightCycleOnPartial1st": True,

        # ---- pulse durations (ms) ----
        "pulseCycleMs": 700,
        "pulseHalfCycleMs": 700,
        "pulseStrikeMs": 700,
        "adultPassword": "boss1",

        # ---- anti-bounce (BD2 -> BD1) ----
        "bounceWindowMs": 5000,

        # ---- FBox protective timers ----
        "sensorFaultWaitMs": 6500,
        "safetyToPinsMs": 3500,
        "postImpactMs": 2600,
        "foulLockMs": 400,
        "safeGuardMs": 2500,

        # ---- FBox EMI noise filter (FW >= 6.5.7, SET_NOISE_NVS_V1) ----
        "noiseMinBdUs": 500,
        "noiseMinFolUs": 2000,
        "noiseMin2ndUs": 500,
        "inputBlankRelayMs": 350,
        "minDtMs": 20,
        "pwrAutoWake": True,

        # ---- misc ----
        "ballSpeedScale": 1.0,
        "pwrIdleTimeoutSec": 70,
        "pwrSleepWhileBusy": True,
        "autoStopOnTimeout": True,
        "extendGraceMin": 5,
    },
    "firmwareSettings": {
        "otaPassword": "",
        "githubRepo": "",
        "flashWarningMinutes": 5,
    },
    "tvSettings": {
        "welcomeScreenEnabled": True,      # WELCOME_SCREEN_V1
        "welcomeScreenDurationSec": 12,    # WELCOME_SCREEN_V1
        "themeId": "modern-dark", "resolution": "1920x1080", "scale": 100, "scoreFontScale": 100,
        "idleCharactersEnabled": True,
        "idleCharactersDelaySec": 30,
        "idleCharactersIntensity": "normal",
                   "showSpeed": True, "showAverage": True, "eventAnimations": True,
                   "showLeader": True, "autoRefreshInterval": 30,
                   "warnMinutes": 5, "sleepTimeoutMin": 30},
    "dbSettings": {"type": "sqlite", "path": "./bowling.db"},
    "mqttSettings": {"enabled": False, "brokerUrl": "mqtt://localhost", "port": 1883,
                     "clientId": "bowling_server", "topicPrefix": "bowling/lanes"},
    "networkSettings": {"canonicalIp": "192.168.2.20", "subnetMask": "255.255.255.0",
                        "gateway": "192.168.2.1", "broadcastIp": "192.168.2.255",
                        "udpEventsPort": 8888, "udpCommandsPort": 8890, "restWsPort": 3000,
                        "autoDiscoveryEnabled": True, "discoveryIntervalSec": 30,
                        "mdnsPrefix": "bowsys-lane"},
}

# Дефолты и ключи импульсов — единый источник истины для сервера
_PULSE_DEFAULTS = {"cycle": 700, "half": 700, "strike": 700}
_PULSE_KEYS = {
    "cycle":  "pulseCycleMs",
    "half":   "pulseHalfCycleMs",
    "strike": "pulseStrikeMs",
}


def pulse_ms(settings_mgr: "SettingsManager", kind: str) -> int:
    """Длительность импульса в мс для 'cycle' | 'half' | 'strike'.

    Берётся из data/settings.json (gameSettings.pulse*Ms), по умолчанию 700.
    Минимум 50 мс, чтобы прошивка не потеряла импульс.
    """
    default = _PULSE_DEFAULTS.get(kind, 700)
    key = _PULSE_KEYS.get(kind)
    if not key:
        return default
    try:
        gs = settings_mgr.get().get("gameSettings") or {}
        return max(50, int(gs.get(key, default)))
    except Exception:
        return default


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
    def _save(self) -> None:
        # v6.0.16: atomic write
        atomic_write_json(self.path, self._data, fsync=True)
    def get(self): return deepcopy(self._data)
    def update(self, patch):
        _deep_merge(self._data, patch or {}); self._save(); return self.get()