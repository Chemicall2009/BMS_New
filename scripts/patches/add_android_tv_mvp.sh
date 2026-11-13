#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/android-tv-$TS"
mkdir -p "$BACKUP/server/api" "$BACKUP/src/modules/Equipment" "$BACKUP/src/modules/TvPanel"
echo "Backup → $BACKUP"

# ── 0. Проверка adb ──
echo ""
echo "── adb ──"
if command -v adb &>/dev/null; then
    adb version
else
    echo "  ⚠️ adb нет. Устанавливаю android-tools..."
    if command -v pacman &>/dev/null; then
        sudo pacman -S --noconfirm android-tools || {
            echo "  ❌ не удалось установить"
            echo "  Установи вручную: sudo pacman -S android-tools"
            exit 1
        }
    else
        echo "  Установи вручную: apt install android-tools-adb / dnf install android-tools"
        exit 1
    fi
fi

# ── 1. server/modules/android_tv_manager.py ──
cat > server/modules/android_tv_manager.py <<'PYEOF'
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

ADB = "adb"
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
        await self.adb_connect(ip)
        out = await self.adb_shell(ip, "am", "start", "-a", "android.intent.action.VIEW", "-d", url, timeout=10)
        return {"ok": "Starting" in out or "Error" not in out, "out": out}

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
        await self.adb_connect(ip)
        r = await self._run(ADB, "-s", f"{ip}:5555", "exec-out", "screencap", "-p", timeout=20)
        return r["out"] if r["ok"] else b""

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
        # 3. Пробуем adb connect + getprop для найденных
        for item in found:
            ip = item["ip"]
            if not ip or ip.endswith(".255"):
                continue
            c = await self.adb_connect(ip)
            item["adb_ok"] = c["ok"]
            if c["ok"]:
                try:
                    model = await self.getprop(ip, "ro.product.model")
                    android = await self.getprop(ip, "ro.build.version.release")
                    item["model"] = model
                    item["android"] = android
                except Exception:
                    pass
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
PYEOF
echo "  [1] android_tv_manager.py created"

python3 -m py_compile server/modules/android_tv_manager.py && echo "  ✅ syntax OK" || exit 1

# ── 2. Endpoints в fastapi_app.py ──
FA="server/api/fastapi_app.py"
cp "$FA" "$BACKUP/server/api/"
FA="$FA" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["FA"]); src = p.read_text()

if '/api/android-tv/list' in src:
    print("  [2] endpoints already present"); sys.exit(0)

# Импорт менеджера
if 'from modules.android_tv_manager import android_tv_mgr' not in src:
    # Вставить после других imports из modules
    m = re.search(r'^(from\s+modules\.[^\n]+\n)', src, re.MULTILINE)
    if m:
        src = src[:m.end()] + 'from modules.android_tv_manager import android_tv_mgr\n' + src[m.end():]
    else:
        print("  [FAIL] нет anchor для import"); sys.exit(2)
    print("  [2a] import added")

# Найти точку вставки — после @app.get("/api/system/monitor-v2") блока
m2 = re.search(r'^(\s*)@app\.get\("/api/system/monitor-v2"\)', src, re.MULTILINE)
if not m2:
    print("  [FAIL] monitor-v2 anchor not found"); sys.exit(3)
indent = m2.group(1)
I = indent

endpoints = (
    f'{I}@app.get("/api/android-tv/list")\n'
    f'{I}async def api_android_tv_list():\n'
    f'{I}    return {{"devices": android_tv_mgr.list()}}\n'
    f'{I}\n'
    f'{I}@app.post("/api/android-tv/discover")\n'
    f'{I}async def api_android_tv_discover(payload: Dict[str, Any] = Body(default={{}})):\n'
    f'{I}    subnet = (payload or {{}}).get("subnet", "192.168.2.0/24")\n'
    f'{I}    found = await android_tv_mgr.discover(subnet)\n'
    f'{I}    return {{"found": found}}\n'
    f'{I}\n'
    f'{I}@app.post("/api/android-tv/heartbeat")\n'
    f'{I}async def api_android_tv_heartbeat(payload: Dict[str, Any] = Body(default={{}}), request: Request = None):\n'
    f'{I}    tv_id = str((payload or {{}}).get("tv_id") or "").strip()\n'
    f'{I}    if not tv_id:\n'
    f'{I}        return {{"error": "tv_id required"}}\n'
    f'{I}    ip = ""\n'
    f'{I}    try:\n'
    f'{I}        ip = request.client.host if request and request.client else ""\n'
    f'{I}    except Exception:\n'
    f'{I}        pass\n'
    f'{I}    return android_tv_mgr.heartbeat(tv_id, url=str((payload or {{}}).get("url") or ""), ua=str((payload or {{}}).get("ua") or ""), ip=ip)\n'
    f'{I}\n'
    f'{I}@app.post("/api/android-tv/{{tv_id}}/bind")\n'
    f'{I}async def api_android_tv_bind(tv_id: str, payload: Dict[str, Any] = Body(default={{}})):\n'
    f'{I}    return android_tv_mgr.upsert(tv_id, {{"lane": (payload or {{}}).get("lane"), "name": (payload or {{}}).get("name") or tv_id, "ip": (payload or {{}}).get("ip") or ""}})\n'
    f'{I}\n'
    f'{I}@app.delete("/api/android-tv/{{tv_id}}")\n'
    f'{I}async def api_android_tv_delete(tv_id: str):\n'
    f'{I}    return {{"ok": android_tv_mgr.remove(tv_id)}}\n'
    f'{I}\n'
    f'{I}@app.post("/api/android-tv/{{tv_id}}/command")\n'
    f'{I}async def api_android_tv_command(tv_id: str, payload: Dict[str, Any] = Body(default={{}})):\n'
    f'{I}    tv = android_tv_mgr.get(tv_id)\n'
    f'{I}    if not tv:\n'
    f'{I}        return {{"error": "unknown tv", "tv_id": tv_id}}\n'
    f'{I}    ip = (payload or {{}}).get("ip") or tv.get("ip") or ""\n'
    f'{I}    if not ip:\n'
    f'{I}        return {{"error": "no ip for this tv"}}\n'
    f'{I}    cmd = str((payload or {{}}).get("cmd") or "").lower()\n'
    f'{I}    try:\n'
    f'{I}        if cmd == "reboot":       return await android_tv_mgr.reboot(ip)\n'
    f'{I}        if cmd == "open_url":     return await android_tv_mgr.open_url(ip, str((payload or {{}}).get("url") or "http://192.168.2.62:3000/tv/1"))\n'
    f'{I}        if cmd == "wake":         return await android_tv_mgr.wake(ip)\n'
    f'{I}        if cmd == "sleep":        return await android_tv_mgr.sleep(ip)\n'
    f'{I}        if cmd == "screen_off":   return await android_tv_mgr.screen_off(ip)\n'
    f'{I}        if cmd == "screen_on":    return await android_tv_mgr.screen_on(ip)\n'
    f'{I}        if cmd == "home":         return await android_tv_mgr.keyevent(ip, "HOME")\n'
    f'{I}        if cmd == "back":         return await android_tv_mgr.keyevent(ip, "BACK")\n'
    f'{I}        if cmd == "info":         return {{"info": await android_tv_mgr.info(ip)}}\n'
    f'{I}        return {{"error": f"unknown cmd: {{cmd}}"}}\n'
    f'{I}    except Exception as _e:\n'
    f'{I}        return {{"error": str(_e)}}\n'
    f'{I}\n'
    f'{I}@app.get("/api/android-tv/{{tv_id}}/screenshot")\n'
    f'{I}async def api_android_tv_screenshot(tv_id: str):\n'
    f'{I}    from fastapi.responses import Response\n'
    f'{I}    tv = android_tv_mgr.get(tv_id)\n'
    f'{I}    if not tv:\n'
    f'{I}        return Response(content=b"unknown tv", status_code=404)\n'
    f'{I}    ip = tv.get("ip")\n'
    f'{I}    if not ip:\n'
    f'{I}        return Response(content=b"no ip", status_code=400)\n'
    f'{I}    img = await android_tv_mgr.screencap(ip)\n'
    f'{I}    return Response(content=img, media_type="image/png")\n'
    f'{I}\n'
)

src = src[:m2.start()] + endpoints + src[m2.start():]
p.write_text(src)
print("  [2] endpoints вставлены перед monitor-v2")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/api/fastapi_app.py" "$FA"; exit 1; }

python3 -m py_compile "$FA" && echo "  ✅ fastapi_app.py syntax OK" || {
    echo "❌ syntax"
    cp "$BACKUP/server/api/fastapi_app.py" "$FA"
    exit 1
}

echo ""
echo "════════ BACKEND ГОТОВ ════════"
echo "Следующий шаг — frontend."
echo ""
echo "Перезапусти: sudo systemctl restart bowsys"
echo "Проверь: curl -s http://127.0.0.1:3000/api/android-tv/list | python3 -m json.tool"
echo ""
echo "Потом напишу frontend-вкладку 'Android TV' в /equipment"
