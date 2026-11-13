"""BoWSys Persistence — atomic writes + lane state snapshots.

Design goals:
- Never leave a half-written JSON file (atomic rename)
- Recover running games after power loss
- Recover revenue / shift / registry / settings
"""
import os
import json
import time
import logging
import tempfile
from pathlib import Path
from typing import Any, Dict, Optional

logger = logging.getLogger("BoWSys.Persistence")


# ============================================================
# Atomic write helpers
# ============================================================
def _json_default(obj):
    """Handle enums, sets, dataclasses in JSON serialization."""
    if hasattr(obj, "value"):
        return obj.value
    if isinstance(obj, (set, tuple)):
        return list(obj)
    return str(obj)


def atomic_write_json(path, data, fsync: bool = False) -> bool:
    """Write JSON atomically: tmp → fsync → rename → fsync dir."""
    try:
        path = Path(path)
        path.parent.mkdir(parents=True, exist_ok=True)
        fd, tmp = tempfile.mkstemp(dir=str(path.parent), prefix=f".{path.name}.", suffix=".tmp")
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, separators=(",", ":"), default=_json_default)
                f.flush()
                if fsync:
                    os.fsync(f.fileno())
            os.replace(tmp, path)
            if fsync:
                try:
                    dir_fd = os.open(str(path.parent), os.O_RDONLY)
                    try:
                        os.fsync(dir_fd)
                    finally:
                        os.close(dir_fd)
                except OSError:
                    pass
            return True
        except Exception:
            try:
                os.unlink(tmp)
            except Exception:
                pass
            raise
    except Exception as e:
        logger.error("atomic_write_json failed for %s: %s", path, e)
        return False


def safe_read_json(path, default=None):
    """Read JSON, return default on error (no exception)."""
    try:
        path = Path(path)
        if not path.is_file():
            return default
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:
        logger.warning("safe_read_json failed for %s: %s", path, e)
        return default


# ============================================================
# Lane snapshot manager
# ============================================================
class LaneSnapshot:
    """Snapshot of state_mgr.lanes to disk (atomic). Enables crash recovery."""

    def __init__(self, path: str = "data/lanes_snapshot.json"):
        self.path = Path(path)
        self._last_ts = 0.0
        self._last_size = 0
        self._save_count = 0

    def save(self, lanes: Dict[int, dict]) -> bool:
        """Save all lanes. Called on every state-changing event."""
        try:
            payload = {
                "ts": time.time(),
                "schema": 1,
                "lanes": {str(k): self._clean(v) for k, v in lanes.items()},
            }
            ok = atomic_write_json(self.path, payload)
            if ok:
                self._last_ts = time.time()
                self._save_count += 1
            return ok
        except Exception as e:
            logger.error("LaneSnapshot.save failed: %s", e)
            return False

    @staticmethod
    def _clean(lane: dict) -> dict:
        """Strip transient keys that shouldn't survive restart."""
        if not isinstance(lane, dict):
            return lane
        out = dict(lane)
        # Transient runtime-only fields (recreated on boot)
        for k in ("_last_time_tick", "_owed_alerted"):
            out.pop(k, None)
        return out

    def load(self) -> Optional[Dict[str, Any]]:
        """Load last snapshot. Returns {'ts': float, 'lanes': dict} or None."""
        if not self.path.is_file():
            return None
        try:
            with open(self.path, "r", encoding="utf-8") as f:
                data = json.load(f)
            if not isinstance(data, dict):
                return None
            if "lanes" not in data:
                return None
            return data
        except Exception as e:
            logger.error("LaneSnapshot.load failed: %s", e)
            return None

    def stats(self) -> Dict[str, Any]:
        size = self.path.stat().st_size if self.path.is_file() else 0
        return {
            "path": str(self.path),
            "exists": self.path.is_file(),
            "size_bytes": size,
            "last_save_ts": self._last_ts,
            "save_count": self._save_count,
        }


# ============================================================
# Recovery helpers
# ============================================================
def recover_lanes(state_mgr, snapshot: LaneSnapshot) -> int:
    """Restore lanes from snapshot, adjust time_left_min by downtime.

    Returns number of lanes recovered.
    """
    data = snapshot.load()
    if not data:
        logger.info("No lane snapshot found — fresh start")
        return 0

    snap_ts = float(data.get("ts", 0) or 0)
    lanes = data.get("lanes", {})
    now = time.time()
    downtime_sec = max(0.0, now - snap_ts)
    downtime_min = int(downtime_sec // 60)

    recovered = 0
    for k, v in lanes.items():
        try:
            lane_id = int(k)
        except (TypeError, ValueError):
            continue

        status = v.get("status", "free")

        # Always restore for history display, but only "active" is meaningful
        if status in ("busy", "time_expired", "paused"):
            # Adjust timer: subtract downtime from time_left_min
            if v.get("mode") == "time" and int(v.get("time_left_min", 0)) > 0:
                v["time_left_min"] = max(0, int(v["time_left_min"]) - downtime_min)
            # Reset per-lane tick so next decrement is 60s from NOW
            v["_last_time_tick"] = now
            # Mark for admin visibility
            v["_recovered_at"] = now
            v["_recovered_from_ts"] = snap_ts
            v["_recovered_downtime_min"] = downtime_min
            recovered += 1

            if v["status"] == "busy" and int(v.get("time_left_min", 0)) <= 0 and v.get("mode") == "time":
                # Time expired during downtime
                v["status"] = "time_expired"
                v["allow_current_frame"] = True
                v["expired_at"] = now

        state_mgr.lanes[lane_id] = v

    logger.info(
        "Recovered %d active lanes from snapshot (downtime %.0fs / %d min)",
        recovered, downtime_sec, downtime_min
    )
    return recovered


# ============================================================
# Globals
# ============================================================
lane_snapshot = LaneSnapshot(path="data/lanes_snapshot.json")
