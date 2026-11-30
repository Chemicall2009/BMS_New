"""tv_message_bus.py — ephemeral TV messages (polled by TV panel, no WS needed)."""
import logging, time, uuid
from typing import Any, Dict, List, Optional

logger = logging.getLogger("BoWSys.TVBus")

# v8: WS-instant — broadcast callback для мгновенной доставки на TV
_ws_broadcast_callback = None

def set_ws_broadcast(cb):
    """Set WS broadcast callback (from fastapi_app startup)."""
    global _ws_broadcast_callback
    _ws_broadcast_callback = cb



class TVMessageBus:
    def __init__(self):
        self._history: List[Dict[str, Any]] = []
        self._max = 100

    def send(self, lane_id, kind, content, duration_ms=3000, style="default",
             audio_hint="", sender="admin") -> Dict[str, Any]:
        if kind not in ("emoji", "sticker", "text", "animation", \"equipment_busy\", "order_rating"):
            raise ValueError(f"kind must be emoji/sticker/text/animation, got {kind!r}")
        if not content:
            raise ValueError("content is empty")
        msg = {
            "id": str(uuid.uuid4())[:8],
            "lane_id": lane_id,
            "kind": kind, "content": content,
            "duration_ms": max(500, min(30000, duration_ms)),
            "style": style, "audio_hint": audio_hint,
            "ts": time.time(), "sender": sender,
        }
        self._history.append(msg)

        # v8: broadcast через WS (мгновенная доставка) — async-safe
        try:
            if _ws_broadcast_callback:
                import asyncio as _aio
                _res = _ws_broadcast_callback("TV_MESSAGE", msg)
                if _aio.iscoroutine(_res):
                    try:
                        _loop = _aio.get_event_loop()
                        if _loop.is_running():
                            _loop.create_task(_res)
                        else:
                            try: _res.close()
                            except Exception: pass
                    except Exception:
                        try: _res.close()
                        except Exception: pass
        except Exception:
            pass

        if len(self._history) > self._max:
            self._history = self._history[-self._max:]
        logger.info("[TVBus] %s lane=%s content=%r dur=%dms", kind, lane_id or "ALL", content[:40], msg["duration_ms"])
        return msg

    def poll(self, lane_id, since_ts=0.0, limit=10) -> List[Dict[str, Any]]:
        now = time.time()
        self._history = [m for m in self._history if (now - m["ts"])*1000 < m["duration_ms"] + 10000]
        out = []
        for m in self._history:
            if m["ts"] <= since_ts: continue
            if m["lane_id"] is not None and int(m["lane_id"]) != int(lane_id): continue
            out.append(m)
        return out[:limit]

    def history(self, limit=20):
        return self._history[-limit:]

tv_bus = TVMessageBus()
