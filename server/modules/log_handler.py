"""Ring-buffer logging handler for WS broadcast."""
import asyncio, logging
from collections import deque
from datetime import datetime, timezone
from typing import Any, Awaitable, Callable, Deque, Dict, List, Optional

class RingBufferLogHandler(logging.Handler):
    def __init__(self, maxlen=200):
        super().__init__()
        self.buffer: Deque[Dict[str, Any]] = deque(maxlen=maxlen)
        self._cb = None
    def set_broadcast(self, cb):
        self._cb = cb
    def emit(self, record):
        try:
            line = self.format(record)
            entry = {"ts": datetime.now(timezone.utc).isoformat(),
                     "level": record.levelname, "name": record.name,
                     "message": record.getMessage(), "line": line}
            self.buffer.append(entry)
            cb = self._cb
            if cb:
                try:
                    loop = asyncio.get_running_loop()
                    loop.create_task(cb(entry))
                except RuntimeError:
                    pass
        except Exception:
            pass
    def get_logs(self):
        return list(self.buffer)

ring_buffer_handler = RingBufferLogHandler(maxlen=200)
ring_buffer_handler.setFormatter(
    logging.Formatter("%(asctime)s [%(levelname)s] [%(name)s] %(message)s")
)
