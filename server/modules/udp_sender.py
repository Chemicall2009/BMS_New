import time
"""BoWSys UDP Command Sender.
Sends commands to FBox32 on port 8890.
"""
import logging
from typing import Optional, Any
from .protocol import (
    UDP_COMMANDS_PORT,
    format_command,
    CMD_POWER_ON,
    CMD_POWER_OFF,
    CMD_CYCLE,
    CMD_HALF_CYCLE,
    CMD_SHOT_ACK,
    CMD_PING,
)

logger = logging.getLogger("BoWSys.UDPSender")
_MAX_CMD_BYTES = 128


class UDPSender:
    def __init__(self, port: int = UDP_COMMANDS_PORT, transport: Optional[Any] = None):
        self.port = port
        self.transport = transport
        self._sock = transport  # Compatibility alias for older tests mocking _sock

    def set_transport(self, transport: Any):
        """Set or update the transport used for sending."""
        self.transport = transport
        self._sock = transport

    def send_raw(self, ip: str, command_str: str, port: Optional[int] = None) -> bool:
        target_port = port or self.port
        if not ip:
            logger.warning("Cannot send UDP command '%s': IP address is empty", command_str)
            return False
        try:
            payload = command_str.encode("ascii")
            if len(payload) > _MAX_CMD_BYTES:
                logger.warning(
                    "UDP command too long (%d > %d bytes), may be truncated by hardware",
                    len(payload), _MAX_CMD_BYTES)
            if self.transport:
                self.transport.sendto(payload, (ip, target_port))
                logger.info("[UDP→] %s → %s:%d", command_str, ip, target_port)
                return True
            logger.error("No transport available to send UDP command")
            return False
        except Exception as e:
            logger.error("Error sending UDP command to %s:%d: %s", ip, target_port, e)
            return False

    def send_command(self, ip: str, command: str, port: Optional[int] = None) -> bool:
        """Generic command sender (used for discovery and manual commands)."""
        return self.send_raw(ip, command, port=port)

    # ---------- Питание ----------
    def power_on(self, ip: str) -> bool:
        return self.send_raw(ip, CMD_POWER_ON)

    def power_off(self, ip: str) -> bool:
        return self.send_raw(ip, CMD_POWER_OFF)

    # ---------- Импульсы ----------
    def cycle(self, ip: str, duration_ms: Optional[int] = None) -> bool:
        """Полный цикл: CYC ON на duration_ms (по умолчанию дефолт прошивки)."""
        cmd = format_command(CMD_CYCLE, duration_ms)
        return self.send_raw(ip, cmd)

    def half_cycle(self, ip: str, duration_ms: Optional[int] = None) -> bool:
        """CYC → gap → 1/2. duration_ms — длительность импульса 1/2.
        В прошивке 6.3.0 CYC и gap фиксированы, duration_ms задаёт
        длительность 1/2 (default — HALF_CYC_HALF_MS из config.h).
        """
        cmd = format_command(CMD_HALF_CYCLE, duration_ms)
        return self.send_raw(ip, cmd)

    def _allow_mod_pulse(self, ip: str, kind: str, min_interval_s: float = 7.0) -> bool:
        if not hasattr(self, '_last_mod_pulse_by_ip'):
            self._last_mod_pulse_by_ip = {}
        now = time.time()
        last = self._last_mod_pulse_by_ip.get(ip, 0.0)
        if (now - last) < min_interval_s:
            logger.warning('[UDP] Suppressed duplicate %s to %s (dt=%.2fs < %.1fs) — AMF guard protection', kind, ip, now - last, min_interval_s)
            return False
        self._last_mod_pulse_by_ip[ip] = now
        return True

    def mod_1_2(self, ip: str, duration_ms: Optional[int] = None) -> bool:
        """Импульс 1/2 (реле 14) БЕЗ CYC — модификатор для уже отправленного CYCLE.
        Соответствует окну 2500-3000 мс после CYCLE. В отличие от HALF_CYCLE,
        не дёргает реле CYC повторно. FW >= 6.3.0.
        """
        try:
            d = int(duration_ms) if duration_ms else 0
        except Exception:
            d = 0
        if not self._allow_mod_pulse(ip, "MOD_1_2"):
            return False
        cmd = f"MOD_1_2:{d}" if d > 0 else "MOD_1_2"
        return self.send_raw(ip, cmd)

    def strike_pulse(self, ip: str, duration_ms: Optional[int] = None) -> bool:
        """Импульс страйка: только PIN_LAMP (G15) на duration_ms.
        В прошивке 6.3.0 STRIKE_PULSE не содержит CYC — гард уже опущен
        отдельной командой CYCLE перед снимком. duration_ms — длительность
        LAMP (default — STRIKE_LAMP_MS из config.h).
        """
        try:
            d = int(duration_ms) if duration_ms else 0
        except Exception:
            d = 0
        if not self._allow_mod_pulse(ip, "STRIKE_PULSE"):
            return False
        cmd = f"STRIKE_PULSE:{d}" if d > 0 else "STRIKE_PULSE"
        return self.send_raw(ip, cmd)

    # ---------- Служебные ----------
    def shot_ack(self, ip: str) -> bool:
        return self.send_raw(ip, CMD_SHOT_ACK)

    def reset(self, ip: str) -> bool:
        """Снять все реле и сбросить последовательность."""
        return self.send_command(ip, "RESET")

    def get_pins(self, ip: str) -> bool:
        """Запросить состояние пинов. Ответ придёт событием PINS:..."""
        return self.send_command(ip, "GET_PINS")

    def ping(self, ip: str) -> bool:
        return self.send_raw(ip, CMD_PING)

    def set_idle_timeout(self, ip: str, seconds: int) -> bool:
        """Устанавливает таймаут сна пинспоттера (SET_IDLE_TIMEOUT:<sec>)."""
        try:
            sec = max(10, min(3600, int(seconds)))
        except Exception:
            sec = 70
        return self.send_command(ip, f"SET_IDLE_TIMEOUT:{sec}")

    def set_timers(self, ip: str,
                   bd2: Optional[int] = None,
                   safety: Optional[int] = None,
                   post: Optional[int] = None,
                   foul: Optional[int] = None,
                   guard: Optional[int] = None) -> bool:
        """SET_TIMERS — только FW >= 6.2.0.
        Каждый параметр опционален; если None — поле не отправляется.
        """
        parts = []
        if bd2 is not None:
            parts.append(f"bd2={int(bd2)}")
        if safety is not None:
            parts.append(f"safety={int(safety)}")
        if post is not None:
            parts.append(f"post={int(post)}")
        if foul is not None:
            parts.append(f"foul={int(foul)}")
        if guard is not None:
            parts.append(f"guard={int(guard)}")
        if not parts:
            return False
        return self.send_command(ip, "SET_TIMERS:" + ":".join(parts))

    def set_polarity(self, ip: str, bd1: str = None, bd2: str = None,
                     fol: str = None, nd2: str = None) -> bool:
        """Устанавливает полярность датчиков на FBox (FW 6.5.0+).
        Формат: SET_POLARITY:bd1=high:fol=low:...
        Каждый параметр опционален. Значения: "high" | "low".
        """
        parts = []
        for key, val in (("bd1", bd1), ("bd2", bd2), ("fol", fol), ("2nd", nd2)):
            if val is not None:
                v = str(val).lower().strip()
                if v not in ("high", "low"):
                    logger.warning("[POLARITY] invalid %s=%s (skip)", key, val)
                    continue
                parts.append(f"{key}={v}")
        if not parts:
            return False
        return self.send_command(ip, "SET_POLARITY:" + ":".join(parts))

    def set_lane(self, ip: str, lane_id: str) -> bool:
        return self.send_command(ip, f"SET_LANE:{lane_id}")

    def set_device_id(self, ip: str, device_id: str) -> bool:
        return self.send_command(ip, f"SET_DEVICE_ID:{device_id}")

    def close(self):
        """No-op: используется общий asyncio transport."""
        pass