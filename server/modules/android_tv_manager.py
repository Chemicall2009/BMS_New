"""
Android TV Manager — управление приставками (Generic Amlogic, 4 шт) в киоск-режиме.
Методы:
  - discovery через `adb mdns services` + fallback через arp
  - ADB команды: reboot, open_url, wake, sleep, screen_off, screen_on, keyevent
  - screencap → PNG
  - heartbeat от приложения/страницы
"""
import asyncio
import json
import logging
import os
import subprocess
import time
import uuid
from pathlib import Path
from typing import Any, Dict, List, Optional

log = logging.getLogger(__name__)

import shutil  # ANDROID_TV_FIX_V1

def _resolve_adb() -> str:
    found = shutil.which("adb")
    if found:
        return found
    for cand in [
        "/usr/bin/adb",
        "/usr/local/bin/adb",
        str(Path.home() / "platform-tools/adb"),
        str(Path.home() / "Android/Sdk/platform-tools/adb"),
        "/opt/android-sdk/platform-tools/adb",
    ]:
        if Path(cand).exists():
            return cand
    return "adb"

ADB = _resolve_adb()
TV_REGISTRY = Path("data/android_tvs.json")
HEARTBEAT_TIMEOUT_SEC = 120  # 2 минуты

class AndroidTVManager:
    def __init__(self, registry_path: Path = TV_REGISTRY):
        self.registry_path = registry_path
        self._tvs: Dict[str, Dict[str, Any]] = {}
        self._load()

    def _load(self) -> None:
        if self.registry_path.exists():
            try:
                self._tvs = json.loads(self.registry_path.read_text(encoding="utf-8"))
                log.info("[AndroidTV] loaded %d devices from %s", len(self._tvs), self.registry_path)
            except Exception as e:
                log.warning("[AndroidTV] load failed: %s", e)

    def _save(self) -> None:
        try:
            self.registry_path.parent.mkdir(parents=True, exist_ok=True)
            self.registry_path.write_text(json.dumps(self._tvs, indent=2, ensure_ascii=False), encoding="utf-8")
        except Exception as e:
            log.error("[AndroidTV] save failed: %s", e)

    def list(self) -> List[Dict[str, Any]]:
        now = time.time()
        out = []
        for tid, tv in self._tvs.items():
            t = dict(tv)
            last = float(t.get("last_seen", 0) or 0)
            t["online"] = (now - last) < HEARTBEAT_TIMEOUT_SEC if last else False
            t["last_seen_ago"] = round(now - last, 1) if last else None
            out.append(t)
        return sorted(out, key=lambda x: (x.get("lane") or 999, x.get("id") or ""))

    def get(self, tv_id: str) -> Optional[Dict[str, Any]]:
        return self._tvs.get(tv_id)

    def upsert(self, tv_id: str, patch: Dict[str, Any]) -> Dict[str, Any]:
        if tv_id not in self._tvs:
            self._tvs[tv_id] = {
                "id": tv_id, "name": tv_id, "ip": "", "lane": None,
                "first_seen": time.time(),
            }
        self._tvs[tv_id].update(patch)
        self._tvs[tv_id]["updated_at"] = time.time()
        self._save()
        return self._tvs[tv_id]

    def remove(self, tv_id: str) -> bool:
        if tv_id in self._tvs:
            del self._tvs[tv_id]
            self._save()
            return True
        return False

    def heartbeat(self, tv_id: str, url: str = "", ua: str = "", ip: str = "") -> Dict[str, Any]:
        if tv_id not in self._tvs:
            self._tvs[tv_id] = {"id": tv_id, "name": tv_id, "ip": ip, "lane": None, "first_seen": time.time()}
        self._tvs[tv_id].update({"last_seen": time.time()})
        if url: self._tvs[tv_id]["last_url"] = url
        if ua:  self._tvs[tv_id]["last_ua"] = ua[:200]
        if ip:  self._tvs[tv_id]["ip"] = ip
        # авто-привязка: если URL = /tv/N — привязать
        if url:
            import re
            m = re.search(r'/tv/(\d+)', url)
            if m and not self._tvs[tv_id].get("lane"):
                self._tvs[tv_id]["lane"] = int(m.group(1))
        self._save()
        return self._tvs[tv_id]

    # ─── ADB ────────────────────────────────────────────────
    async def _run(self, *args, timeout: int = 15, binary_out: bool = False) -> Dict[str, Any]:
        try:
            proc = await asyncio.create_subprocess_exec(
                *args,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
            )
            out, err = await asyncio.wait_for(proc.communicate(), timeout=timeout)
            return {"ok": proc.returncode == 0, "out": out, "err": err, "rc": proc.returncode}
        except asyncio.TimeoutError:
            return {"ok": False, "out": b"", "err": b"timeout", "rc": -1}
        except FileNotFoundError:
            return {"ok": False, "out": b"", "err": b"adb not found", "rc": -2}
        except Exception as e:
            return {"ok": False, "out": b"", "err": str(e).encode(), "rc": -3}

    async def adb_connect(self, ip: str) -> Dict[str, Any]:
        if not ip: return {"ok": False, "err": "no ip"}
        r = await self._run(ADB, "connect", f"{ip}:5555", timeout=8)
        out = r["out"].decode(errors="replace")
        ok = ("connected to" in out or "already connected" in out) and "failed" not in out.lower()
        return {"ok": ok, "out": out, "err": r["err"].decode(errors="replace")}

    async def adb_devices(self) -> List[Dict[str, str]]:
        r = await self._run(ADB, "devices", "-l", timeout=8)
        lines = r["out"].decode(errors="replace").strip().split("\n")[1:]
        out = []
        for l in lines:
            if not l.strip(): continue
            parts = l.split()
            out.append({"addr": parts[0], "state": parts[1] if len(parts) > 1 else "?"})
        return out

    async def adb_shell(self, ip: str, *args: str, timeout: int = 15) -> str:
        if not ip: return ""
        await self.adb_connect(ip)
        r = await self._run(ADB, "-s", f"{ip}:5555", "shell", *args, timeout=timeout)
        return r["out"].decode(errors="replace").strip()

    async def getprop(self, ip: str, prop: str) -> str:
        return await self.adb_shell(ip, "getprop", prop, timeout=8)

    async def info(self, ip: str) -> Dict[str, Any]:
        """Информация об устройстве через ADB."""
        await self.adb_connect(ip)
        model = await self.getprop(ip, "ro.product.model")
        android = await self.getprop(ip, "ro.build.version.release")
        sdk = await self.getprop(ip, "ro.build.version.sdk")
        # uptime из /proc/uptime
        try:
            up_raw = await self.adb_shell(ip, "cat", "/proc/uptime", timeout=8)
            uptime_sec = float(up_raw.split()[0]) if up_raw else 0
        except Exception:
            uptime_sec = 0
        # MAC (может отличаться по моделям)
        mac = (await self.getprop(ip, "ro.boot.wifimacaddr")
               or await self.getprop(ip, "ro.wifi.mac")
               or await self.getprop(ip, "ro.orange.wifimac"))
        # Заряд/питание
        battery = ""
        try:
            d = await self.adb_shell(ip, "dumpsys", "battery", timeout=10)
            for line in d.split("\n"):
                if line.strip().startswith("level:") or line.strip().startswith("status:"):
                    battery += line.strip() + "; "
        except Exception:
            pass
        return {
            "ip": ip,
            "model": model,
            "android": android,
            "sdk": sdk,
            "uptime_sec": int(uptime_sec),
            "mac": mac,
            "battery": battery,
        }

    async def reboot(self, ip: str) -> Dict[str, Any]:
        await self.adb_connect(ip)
        await self.adb_shell(ip, "reboot", timeout=5)
        return {"ok": True, "msg": f"reboot sent to {ip}"}

    async def open_url(self, ip: str, url: str) -> Dict[str, Any]:
        c = await self.adb_connect(ip)
        if not c.get("ok"):
            return {"ok": False, "out": c.get("out") or c.get("err") or "adb connect failed"}
        out = await self.adb_shell(ip, "am", "start", "-a", "android.intent.action.VIEW", "-d", url, timeout=10)
        return {"ok": bool(out) and "Error" not in out, "out": out}

    async def keyevent(self, ip: str, key: str) -> Dict[str, Any]:
        # key ∈ HOME | BACK | POWER | WAKEUP | SLEEP | MENU | DPAD_UP | ...
        await self.adb_connect(ip)
        await self.adb_shell(ip, "input", "keyevent", key, timeout=8)
        return {"ok": True}

    async def wake(self, ip: str) -> Dict[str, Any]:
        return await self.keyevent(ip, "WAKEUP")

    async def sleep(self, ip: str) -> Dict[str, Any]:
        return await self.keyevent(ip, "SLEEP")

    async def screen_off(self, ip: str) -> Dict[str, Any]:
        await self.adb_connect(ip)
        await self.adb_shell(ip, "input", "keyevent", "26", timeout=8)  # KEYCODE_POWER
        return {"ok": True}

    async def screen_on(self, ip: str) -> Dict[str, Any]:
        return await self.wake(ip)

    async def screencap(self, ip: str) -> bytes:
        c = await self.adb_connect(ip)
        if not c.get("ok"):
            return b""
        r = await self._run(ADB, "-s", f"{ip}:5555", "exec-out", "screencap", "-p", timeout=20)
        raw = r["out"] if r["ok"] else b""
        png_sig = b"\x89PNG\r\n\x1a\n"
        idx = raw.find(png_sig)
        return raw[idx:] if idx >= 0 else b""

    async def discover(self, subnet: str = "192.168.2.0/24") -> List[Dict[str, Any]]:
        """Discovery: adb mdns services + arp-scan по подсети."""
        found: List[Dict[str, Any]] = []
        # 1. adb mdns services (adb 30+)
        try:
            r = await self._run(ADB, "mdns", "services", timeout=10)
            for line in r["out"].decode(errors="replace").split("\n"):
                if "_adb" in line or "_androidtvremote" in line:
                    # формат: "adb-XXXXXX-YYYYY  _adb._tcp  <ip>:5555"
                    parts = line.split()
                    if parts:
                        addr = parts[-1]
                        found.append({"ip": addr.split(":")[0], "source": "mdns", "raw": line.strip()})
        except Exception:
            pass
        # 2. arp scan
        try:
            r = await self._run("arp", "-an", timeout=5)
            for line in r["out"].decode(errors="replace").split("\n"):
                if subnet.startswith("192.168") and "192.168.2." in line:
                    import re
                    m = re.search(r'\((\d+\.\d+\.\d+\.\d+)\)\s+at\s+([0-9a-f:]+)', line)
                    if m:
                        ip = m.group(1)
                        if not any(x["ip"] == ip for x in found):
                            found.append({"ip": ip, "source": "arp"})
        except Exception:
            pass
        # 3. Пробуем adb connect + getprop параллельно для всех кандидатов
        async def _probe(item: Dict[str, Any]):
            ip = item.get("ip", "")
            if not ip or ip.endswith(".255") or ip.endswith(".1"):
                item["adb_ok"] = False
                return
            c = await self.adb_connect(ip)
            item["adb_ok"] = c["ok"]
            if c["ok"]:
                try:
                    item["model"] = await self.getprop(ip, "ro.product.model")
                    item["android"] = await self.getprop(ip, "ro.build.version.release")
                except Exception:
                    pass

        await asyncio.gather(*[_probe(it) for it in found])
        # Dedupe
        seen = set()
        unique = []
        for x in found:
            if x["ip"] in seen: continue
            seen.add(x["ip"])
            unique.append(x)
        return unique


# Singleton
android_tv_mgr = AndroidTVManager()
