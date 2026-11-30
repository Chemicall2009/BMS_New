"""WiFi Manager — управление подключением сервера к Wi-Fi через nmcli."""
import asyncio
import logging
import re
import shutil
from typing import Any, Dict, List

log = logging.getLogger("BoWSys.WiFi")


class WiFiManager:
    def __init__(self, iface: str = "wls1"):
        self.default_iface = iface

    def _nmcli(self) -> str:
        return shutil.which("nmcli") or "/usr/bin/nmcli"

    async def _run(self, *args: str, timeout: int = 20) -> Dict[str, Any]:
        try:
            proc = await asyncio.create_subprocess_exec(
                *args, stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE)
            out, err = await asyncio.wait_for(proc.communicate(), timeout=timeout)
            return {"ok": proc.returncode == 0, "out": out.decode("utf-8", errors="replace").strip(),
                    "err": err.decode("utf-8", errors="replace").strip(), "rc": proc.returncode}
        except asyncio.TimeoutError:
            return {"ok": False, "out": "", "err": "timeout", "rc": -1}
        except FileNotFoundError:
            return {"ok": False, "out": "", "err": "nmcli не установлен", "rc": -2}
        except Exception as e:
            return {"ok": False, "out": "", "err": str(e), "rc": -3}

    async def _detect_iface(self) -> str:
        nm = self._nmcli()
        r = await self._run(nm, "-t", "-f", "DEVICE,TYPE", "device", timeout=8)
        if r["ok"]:
            for line in r["out"].splitlines():
                parts = line.split(":")
                if len(parts) >= 2 and parts[1] == "wifi" and parts[0]:
                    return parts[0]
        return self.default_iface

    async def status(self) -> Dict[str, Any]:
        iface = await self._detect_iface()
        nm = self._nmcli()
        r = await self._run(nm, "-t", "-f", "DEVICE,TYPE,STATE,CONNECTION", "device", timeout=8)
        if not r["ok"]:
            return {"available": False, "iface": iface, "connected": False,
                    "ssid": "", "ip": "", "error": r["err"] or "nmcli недоступен"}

        wifi_state = "unavailable"
        active_conn = ""
        for line in r["out"].splitlines():
            parts = line.split(":")
            if len(parts) >= 4 and parts[0] == iface:
                wifi_state = parts[2]
                active_conn = parts[3] if parts[3] != "--" else ""
                break

        ip_addr = ""
        ip_r = await self._run("ip", "-4", "-o", "addr", "show", "dev", iface, timeout=5)
        if ip_r["ok"] and ip_r["out"]:
            m = re.search(r"inet\s+(\d+\.\d+\.\d+\.\d+/\d+)", ip_r["out"])
            if m:
                ip_addr = m.group(1)

        saved: List[str] = []
        c_r = await self._run(nm, "-t", "-f", "NAME,TYPE", "connection", "show", timeout=6)
        if c_r["ok"]:
            for line in c_r["out"].splitlines():
                parts = line.split(":")
                if len(parts) >= 2 and "wireless" in parts[1]:
                    saved.append(parts[0])

        return {"available": True, "iface": iface, "state": wifi_state,
                "connected": wifi_state == "connected", "ssid": active_conn,
                "ip": ip_addr, "saved": saved}

    async def scan(self) -> Dict[str, Any]:
        iface = await self._detect_iface()
        nm = self._nmcli()
        await self._run("sudo", "-n", nm, "radio", "wifi", "on", timeout=8)
        await self._run("sudo", "-n", nm, "device", "wifi", "rescan", "ifname", iface, timeout=12)

        r = await self._run(nm, "-t", "-f", "IN-USE,SSID,SIGNAL,SECURITY,FREQ",
                            "device", "wifi", "list", "ifname", iface, timeout=12)
        if not r["ok"]:
            return {"ok": False, "networks": [], "error": r["err"] or "Ошибка сканирования Wi-Fi"}

        by_ssid: Dict[str, Dict[str, Any]] = {}
        for line in r["out"].splitlines():
            safe = line.replace("\\:", "\x00")
            parts = [p.replace("\x00", ":") for p in safe.split(":")]
            if len(parts) < 4:
                continue
            in_use = parts[0].strip() == "*"
            ssid = parts[1].strip()
            if not ssid:
                continue
            try:
                signal = int(parts[2])
            except Exception:
                signal = 0
            security = parts[3].strip() or "OPEN"
            freq = parts[4].strip() if len(parts) > 4 else ""

            prev = by_ssid.get(ssid)
            if not prev or in_use or signal > prev["signal"]:
                by_ssid[ssid] = {"ssid": ssid, "signal": signal, "security": security,
                                 "freq": freq, "in_use": in_use}

        nets = sorted(by_ssid.values(), key=lambda x: (not x["in_use"], -x["signal"], x["ssid"]))
        return {"ok": True, "iface": iface, "networks": nets}

    async def connect(self, ssid: str, password: str = "") -> Dict[str, Any]:
        ssid = (ssid or "").strip()
        if not ssid:
            return {"ok": False, "error": "Укажите имя сети (SSID)"}
        iface = await self._detect_iface()
        nm = self._nmcli()
        await self._run("sudo", "-n", nm, "radio", "wifi", "on", timeout=8)
        if password:
            await self._run("sudo", "-n", nm, "connection", "delete", ssid, timeout=8)

        cmd = ["sudo", "-n", nm, "device", "wifi", "connect", ssid, "ifname", iface]
        if password:
            cmd.extend(["password", password])

        r = await self._run(*cmd, timeout=30)
        if not r["ok"]:
            return {"ok": False, "error": r["err"] or r["out"] or "Не удалось подключиться к Wi-Fi"}

        st = await self.status()
        return {"ok": True, "msg": f"Подключено к {ssid}", "status": st}

    async def disconnect(self) -> Dict[str, Any]:
        iface = await self._detect_iface()
        nm = self._nmcli()
        r = await self._run("sudo", "-n", nm, "device", "disconnect", iface, timeout=12)
        if not r["ok"]:
            return {"ok": False, "error": r["err"] or r["out"] or "Ошибка отключения"}
        st = await self.status()
        return {"ok": True, "msg": "Wi-Fi отключён", "status": st}


wifi_mgr = WiFiManager()
