"""
Android TV Manager — управление приставками в киоск-режиме (HTTP Heartbeat + ADB).
"""
import asyncio
import json
import logging
import re
import shutil
import time
from pathlib import Path
from typing import Any, Dict, List, Optional

log = logging.getLogger(__name__)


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
HEARTBEAT_TIMEOUT_SEC = 90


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
                "id": tv_id, "name": tv_id, "ip": "", "lane": None, "first_seen": time.time(),
            }
        self._tvs[tv_id].update(patch)
        self._tvs[tv_id]["updated_at"] = time.time()
        self._save()
        return self._tvs[tv_id]


    def bind_lane(self, tv_id: str, lane: Optional[int], name: str = "", ip: str = "") -> Dict[str, Any]:
        """Привязка к дорожке с очисткой дублей по IP."""
        clean_ip = (ip or "").strip()
        clean_lane = int(lane) if (lane is not None and str(lane).isdigit() and int(lane) > 0) else None
        if clean_ip:
            for oid in list(self._tvs.keys()):
                if oid != tv_id and (self._tvs[oid].get("ip") or "").strip() == clean_ip:
                    old = self._tvs.pop(oid)
                    if tv_id not in self._tvs:
                        self._tvs[tv_id] = old
                        self._tvs[tv_id]["id"] = tv_id
        if clean_lane is not None:
            for oid, otv in self._tvs.items():
                if oid != tv_id and otv.get("lane") == clean_lane:
                    otv["lane"] = None
        if tv_id not in self._tvs:
            self._tvs[tv_id] = {"id": tv_id, "name": name or tv_id, "ip": clean_ip, "lane": clean_lane, "first_seen": time.time()}
        else:
            if name: self._tvs[tv_id]["name"] = name
            if clean_ip: self._tvs[tv_id]["ip"] = clean_ip
            self._tvs[tv_id]["lane"] = clean_lane
        self._tvs[tv_id]["updated_at"] = time.time()
        self._save()
        return self._tvs[tv_id]

    def unbind_lane(self, tv_id: str) -> Optional[Dict[str, Any]]:
        """Отвязать от дорожки, оставив в реестре."""
        if tv_id not in self._tvs: return None
        self._tvs[tv_id]["lane"] = None
        self._tvs[tv_id]["updated_at"] = time.time()
        self._save()
        return self._tvs[tv_id]

    def remove(self, tv_id: str) -> bool:
        if tv_id in self._tvs:
            del self._tvs[tv_id]
            self._save()
            return True
        return False

    def queue_command(self, tv_id: str, cmd_obj: Dict[str, Any]) -> None:
        if tv_id not in self._tvs:
            self._tvs[tv_id] = {
                "id": tv_id, "name": tv_id, "ip": "", "lane": None, "first_seen": time.time(),
            }
        self._tvs[tv_id]["pending_cmd"] = {**cmd_obj, "ts": time.time()}
        self._save()

    def heartbeat(
        self,
        tv_id: str,
        url: str = "",
        ua: str = "",
        ip: str = "",
        lane: Optional[int] = None,
        model: str = "",
        android: str = "",
        role: str = "",
        fps: Optional[int] = None,
        gpu_level: Optional[int] = None,
        ram_mb: Optional[int] = None,
    ) -> Dict[str, Any]:
        if tv_id not in self._tvs:
            self._tvs[tv_id] = {
                "id": tv_id, "name": tv_id.upper(), "ip": ip, "lane": lane,
                "first_seen": time.time(),
            }
        rec = self._tvs[tv_id]
        rec["last_seen"] = time.time()
        if url:
            rec["last_url"] = url
        if ua:
            rec["last_ua"] = ua[:200]
        if ip:
            rec["ip"] = ip
        if model:
            rec["model"] = model
        if android:
            rec["android"] = android
        if role:
            rec["role"] = role.upper()
        if fps is not None:
            rec["fps"] = int(fps)
        if gpu_level is not None:
            rec["gpu_level"] = int(gpu_level)
        if ram_mb is not None:
            rec["ram_mb"] = int(ram_mb)
        if lane is not None:
            rec["lane"] = int(lane)
        elif url and not rec.get("lane"):
            m = re.search(r"/tv/(\d+)", url)
            if m:
                rec["lane"] = int(m.group(1))

        pending = rec.pop("pending_cmd", None)
        if not pending and rec.get("lane") and url:
            m = re.search(r"/tv/(\d+)", url)
            if m and int(m.group(1)) != int(rec["lane"]):
                new_url = re.sub(r"/tv/\d+", f"/tv/{int(rec['lane'])}", url)
                pending = {"cmd": "open_url", "url": new_url, "lane": int(rec["lane"])}

        self._save()
        res = dict(rec)
        res["ok"] = True
        if pending:
            res["command"] = pending
        return res

    # ─── ADB helpers ────────────────────────────────────────

    async def install_apk(self, ip: str, apk_path: Path) -> Dict[str, Any]:
        """Установка APK на приставку через ADB + автозапуск киоска."""
        if not ip:
            return {"ok": False, "error": "Не указан IP приставки"}
        if not apk_path.exists():
            return {"ok": False, "error": f"Файл APK не найден: {apk_path}"}
        c = await self.adb_connect(ip)
        if not c.get("ok"):
            return {"ok": False, "error": f"ADB недоступен на {ip}:5555 ({c.get('err') or c.get('out') or 'offline'})"}
        r = await self._run(ADB, "-s", f"{ip}:5555", "install", "-r", "-d", "-g", str(apk_path), timeout=90)
        out = (r["out"].decode(errors="replace") + " " + r["err"].decode(errors="replace")).strip()
        if not r["ok"] or "Success" not in out:
            return {"ok": False, "error": out or f"adb install exit {r['rc']}"}
        pkg = "com.aistudio.kioskplayerpro.vxqrmk"
        await self.adb_shell(ip, "appops", "set", pkg, "SYSTEM_ALERT_WINDOW", "allow", timeout=8)
        await self.adb_shell(ip, "dumpsys", "deviceidle", "whitelist", f"+{pkg}", timeout=8)
        await self.adb_shell(ip, "monkey", "-p", pkg, "-c", "android.intent.category.LAUNCHER", "1", timeout=10)
        return {"ok": True, "msg": "BoWSys Kiosk установлен, права автостарта выданы и запущен", "out": out}

    async def launch_kiosk(self, ip: str) -> Dict[str, Any]:
        c = await self.adb_connect(ip)
        if not c.get("ok"):
            return {"ok": False, "error": f"ADB недоступен на {ip}:5555"}
        pkg = "com.aistudio.kioskplayerpro.vxqrmk"
        await self.adb_shell(ip, "appops", "set", pkg, "SYSTEM_ALERT_WINDOW", "allow", timeout=8)
        await self.adb_shell(ip, "dumpsys", "deviceidle", "whitelist", f"+{pkg}", timeout=8)
        out = await self.adb_shell(ip, "monkey", "-p", pkg, "-c", "android.intent.category.LAUNCHER", "1", timeout=10)
        return {"ok": True, "msg": "Киоск запущен", "out": out}

    async def reboot(self, ip: str) -> Dict[str, Any]:
        """Перезагрузка приставки через ADB."""
        c = await self.adb_connect(ip)
        if not c.get("ok"):
            return {"ok": False, "error": f"ADB недоступен на {ip}:5555"}
        r = await self._run(ADB, "-s", f"{ip}:5555", "reboot", timeout=10)
        return {"ok": r["ok"], "msg": "reboot sent" if r["ok"] else "reboot failed"}

    async def _run(self, *args, timeout: int = 15) -> Dict[str, Any]:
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
            return {"ok": False, "out": b"", "err": b"adb not found on server", "rc": -2}
        except Exception as e:
            return {"ok": False, "out": b"", "err": str(e).encode(), "rc": -3}

    async def adb_connect(self, ip: str) -> Dict[str, Any]:
        if not ip:
            return {"ok": False, "err": "no ip"}
        r = await self._run(ADB, "connect", f"{ip}:5555", timeout=8)
        out = r["out"].decode(errors="replace")
        err = r["err"].decode(errors="replace")
        ok = ("connected to" in out or "already connected" in out) and "failed" not in out.lower()
        return {"ok": ok, "out": out, "err": err}

    async def adb_shell(self, ip: str, *args: str, timeout: int = 15) -> str:
        if not ip:
            return ""
        await self.adb_connect(ip)
        r = await self._run(ADB, "-s", f"{ip}:5555", "shell", *args, timeout=timeout)
        return r["out"].decode(errors="replace").strip()

    async def getprop(self, ip: str, prop: str) -> str:
        return await self.adb_shell(ip, "getprop", prop, timeout=8)

    async def info(self, ip: str) -> Dict[str, Any]:
        c = await self.adb_connect(ip)
        if not c.get("ok"):
            return {"ip": ip, "error": c.get("err") or c.get("out") or "ADB unavailable"}
        model = await self.getprop(ip, "ro.product.model")
        android = await self.getprop(ip, "ro.build.version.release")
        sdk = await self.getprop(ip, "ro.build.version.sdk")
        try:
            up_raw = await self.adb_shell(ip, "cat", "/proc/uptime", timeout=8)
            uptime_sec = float(up_raw.split()[0]) if up_raw else 0
        except Exception:
            uptime_sec = 0
        mac = (
            await self.getprop(ip, "ro.boot.wifimacaddr")
            or await self.getprop(ip, "ro.wifi.mac")
            or await self.getprop(ip, "ro.orange.wifimac")
        )
        return {
            "ip": ip, "model": model, "android": android, "sdk": sdk,
            "uptime_sec": int(uptime_sec), "mac": mac,
        }

    async def reboot(self, ip: str) -> Dict[str, Any]:
        c = await self.adb_connect(ip)
        if not c.get("ok"):
            return {"ok": False, "error": c.get("err") or "ADB unavailable"}
        await self.adb_shell(ip, "reboot", timeout=5)
        return {"ok": True, "msg": f"reboot sent to {ip}"}

    async def open_url(self, ip: str, url: str, title: str = "") -> Dict[str, Any]:
        import re as _re
        m_lane = _re.search(r"/tv/(\d+)", url)
        lane_num = int(m_lane.group(1)) if m_lane else None
        slide_title = title.strip() or (f"Дорожка {lane_num}" if lane_num else "BoWSys Табло")
        slide_id = f"bowsys-lane-{lane_num}" if lane_num else "bowsys-main"
        # 1. replacePlaylist через HTTP API киоска
        http_ok = False
        try:
            import urllib.request
            payload = {"action": "replacePlaylist", "slides": [{"id": slide_id, "title": slide_title, "type": "URL", "url": url, "durationSec": 86400, "useProxy": False, "cacheOffline": False, "enabled": True}]}
            req = urllib.request.Request(f"http://{ip}:3000/api/command", data=json.dumps(payload, ensure_ascii=False).encode("utf-8"), headers={"Content-Type": "application/json"}, method="POST")
            with urllib.request.urlopen(req, timeout=3) as resp:
                if resp.status == 200: http_ok = True
            req2 = urllib.request.Request(f"http://{ip}:3000/api/command", data=json.dumps({"action": "enterKiosk"}).encode("utf-8"), headers={"Content-Type": "application/json"}, method="POST")
            urllib.request.urlopen(req2, timeout=2).close()
        except Exception: pass
        # 2. Адресный Intent с title и useProxy=false
        c = await self.adb_connect(ip)
        if not c.get("ok"):
            return {"ok": http_ok, "out": "http_ok" if http_ok else (c.get("out") or c.get("err") or "adb fail")}
        pkg = "com.aistudio.kioskplayerpro.vxqrmk"
        out = await self.adb_shell(ip, "am", "start", "-n", f"{pkg}/com.example.MainActivity", "-a", "android.intent.action.VIEW", "-d", url, "--es", "url", url, "--es", "title", slide_title, "--ez", "useProxy", "false", timeout=10)
        return {"ok": http_ok or (bool(out) and "Error" not in out), "out": out}

    async def keyevent(self, ip: str, key: str) -> Dict[str, Any]:
        c = await self.adb_connect(ip)
        if not c.get("ok"):
            return {"ok": False, "error": c.get("err") or "ADB unavailable"}
        await self.adb_shell(ip, "input", "keyevent", key, timeout=8)
        return {"ok": True}

    async def wake(self, ip: str) -> Dict[str, Any]:
        return await self.keyevent(ip, "WAKEUP")

    async def sleep(self, ip: str) -> Dict[str, Any]:
        return await self.keyevent(ip, "SLEEP")

    async def screen_off(self, ip: str) -> Dict[str, Any]:
        return await self.keyevent(ip, "26")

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
        found: List[Dict[str, Any]] = []

        for tv in self.list():
            if tv.get("ip"):
                found.append({
                    "ip": tv["ip"],
                    "model": tv.get("model", ""),
                    "android": tv.get("android", ""),
                    "source": "heartbeat",
                    "adb_ok": False,
                })

        try:
            r = await self._run(ADB, "mdns", "services", timeout=8)
            for line in r["out"].decode(errors="replace").split("\n"):
                if "_adb" in line or "_androidtvremote" in line:
                    parts = line.split()
                    if parts:
                        addr = parts[-1]
                        ip = addr.split(":")[0]
                        if not any(x["ip"] == ip for x in found):
                            found.append({"ip": ip, "source": "mdns"})
        except Exception:
            pass

        try:
            r = await self._run("arp", "-an", timeout=5)
            for line in r["out"].decode(errors="replace").split("\n"):
                if "192.168." in line:
                    m = re.search(r"(\d+\.\d+\.\d+\.\d+)\s+at\s+([0-9a-f:]+)", line)
                    if m:
                        ip = m.group(1)
                        if not any(x["ip"] == ip for x in found):
                            found.append({"ip": ip, "source": "arp"})
        except Exception:
            pass

        async def _probe(item: Dict[str, Any]) -> None:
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
        return found



    async def benchmark(self, ip: str, tv_id: str = "") -> Dict[str, Any]:
        """Аппаратный и графический тест Android TV приставки по ADB."""
        c = await self.adb_connect(ip)
        if not c.get("ok"):
            return {"ok": False, "error": f"ADB недоступен на {ip}:5555"}

        pkg = "com.aistudio.kioskplayerpro.vxqrmk"
        await self.adb_shell(ip, "monkey", "-p", pkg, "-c", "android.intent.category.LAUNCHER", "1", timeout=8)
        await asyncio.sleep(1.0)

        model = await self.getprop(ip, "ro.product.model")
        android = await self.getprop(ip, "ro.build.version.release")
        abi = await self.getprop(ip, "ro.product.cpu.abi")
        soc = (await self.getprop(ip, "ro.soc.model") or await self.getprop(ip, "ro.board.platform") or await self.getprop(ip, "ro.hardware"))
        gles = await self.adb_shell(ip, "dumpsys SurfaceFlinger | grep -i 'GLES:' | head -n 1", timeout=8)
        gpu_name = gles.replace("GLES:", "").strip() if gles else (await self.getprop(ip, "ro.hardware.egl") or "Integrated ATV GPU")

        cpu_out = await self.adb_shell(ip, "nproc", timeout=6)
        cpu_cores = int(cpu_out.strip()) if cpu_out.strip().isdigit() else 4

        mem_out = await self.adb_shell(ip, "cat /proc/meminfo | head -n 3", timeout=6)
        total_ram_mb, avail_ram_mb = 2048, 800
        for line in mem_out.splitlines():
            parts = line.split()
            if len(parts) >= 2 and parts[1].isdigit():
                val = int(parts[1]) // 1024
                if line.startswith("MemTotal:"): total_ram_mb = val
                elif line.startswith("MemAvailable:"): avail_ram_mb = val

        await self.adb_shell(ip, "dumpsys", "gfxinfo", pkg, "reset", timeout=6)
        t0 = time.time()
        await asyncio.sleep(2.5)
        dt = max(1.0, time.time() - t0)
        gfx = await self.adb_shell(ip, "dumpsys", "gfxinfo", pkg, timeout=8)

        total_frames = janky_frames = 0
        p90_ms = 16
        for line in gfx.splitlines():
            s = line.strip()
            if s.startswith("Total frames rendered:"):
                v = s.split(":", 1)[1].strip()
                if v.isdigit(): total_frames = int(v)
            elif s.startswith("Janky frames:"):
                v = s.split(":", 1)[1].strip().split()[0]
                if v.isdigit(): janky_frames = int(v)
            elif s.startswith("90th percentile:"):
                v = s.split(":", 1)[1].strip().replace("ms", "")
                try: p90_ms = int(float(v))
                except: pass

        measured_fps = min(60, max(24, int(round(total_frames / dt)))) if total_frames >= 20 else (60 if p90_ms <= 16 else (45 if p90_ms <= 24 else 30))
        jank_pct = int(round((janky_frames * 100) / total_frames)) if total_frames > 0 else 0

        gpu_low = gpu_name.lower()
        if total_ram_mb <= 1200 or measured_fps < 30:
            rec_q, rec_res, reason = 1, "1280x720", f"Малый RAM ({total_ram_mb} МБ) или низкий FPS ({measured_fps})"
        elif total_ram_mb <= 2150 or measured_fps < 46 or "mali-g31" in gpu_low or "mali-450" in gpu_low:
            rec_q, rec_res, reason = 2, "1280x720", f"Базовый GPU ({gpu_name}), {total_ram_mb} МБ RAM"
        elif measured_fps < 55 or total_ram_mb <= 3200:
            rec_q, rec_res, reason = 3, "1920x1080", f"Сбалансировано ({measured_fps} FPS, {total_ram_mb} МБ)"
        elif total_ram_mb >= 3500 and cpu_cores >= 6 and measured_fps >= 58 and jank_pct <= 5:
            rec_q, rec_res, reason = 5, "1920x1080", f"Топ SoC ({soc}, {cpu_cores} ядер, {measured_fps} FPS) — ULTRA+"
        else:
            rec_q, rec_res, reason = 4, "1920x1080", f"Хорошая производительность ({measured_fps} FPS, {total_ram_mb} МБ)"

        report = {
            "ok": True, "tested_at": int(time.time()), "ip": ip,
            "model": model or "Android TV", "android": android or "?",
            "soc": soc or "unknown", "cpu_cores": cpu_cores, "abi": abi or "unknown",
            "total_ram_mb": total_ram_mb, "avail_ram_mb": avail_ram_mb,
            "gpu": gpu_name, "measured_fps": measured_fps,
            "jank_percent": jank_pct, "p90_frame_ms": p90_ms,
            "recommended_quality": rec_q, "recommended_resolution": rec_res,
            "recommendation_reason": reason,
        }

        if tv_id and tv_id in self._tvs:
            self._tvs[tv_id].update({"fps": measured_fps, "gpu_level": rec_q, "ram_mb": total_ram_mb, "bench_report": report})
            if model: self._tvs[tv_id]["model"] = model
            if android: self._tvs[tv_id]["android"] = android
            self._save()

        return report



    async def pull_benchmark(self, ip: str, tv_id: str = "") -> Dict[str, Any]:
        """Считывает результаты внутреннего теста с приставки kioskBowsys."""
        c = await self.adb_connect(ip)
        if not c.get("ok"):
            return {"ok": False, "error": f"ADB недоступен на {ip}:5555"}
        pkg = "com.aistudio.kioskplayerpro.vxqrmk"
        raw_ds = await self.adb_shell(ip, f"run-as {pkg} cat files/datastore/kiosk_player_pro_prefs.preferences_pb 2>/dev/null | strings || true", timeout=10)
        raw_log = await self.adb_shell(ip, "logcat -d -t 400 | grep -iE 'benchmark|recommended|fps|kiosk' | tail -n 60 || true", timeout=8)
        model = await self.getprop(ip, "ro.product.model")
        android_ver = await self.getprop(ip, "ro.build.version.release")
        abi = await self.getprop(ip, "ro.product.cpu.abi")
        soc = (await self.getprop(ip, "ro.soc.model") or await self.getprop(ip, "ro.board.platform") or await self.getprop(ip, "ro.hardware"))
        gles = await self.adb_shell(ip, "dumpsys SurfaceFlinger | grep -i 'GLES:' | head -n 1", timeout=6)
        gpu_name = gles.replace("GLES:", "").strip() if gles else "Integrated ATV GPU"
        mem_out = await self.adb_shell(ip, "cat /proc/meminfo | head -n 3", timeout=6)
        total_ram_mb, avail_ram_mb = 2048, 800
        for line in mem_out.splitlines():
            parts = line.split()
            if len(parts) >= 2 and parts[1].isdigit():
                val = int(parts[1]) // 1024
                if line.startswith("MemTotal:"): total_ram_mb = val
                elif line.startswith("MemAvailable:"): avail_ram_mb = val
        parsed = {}
        for line in raw_ds.splitlines():
            s = line.strip()
            if s.startswith("{") and ("selectedBenchmarkLevel" in s or "deviceRole" in s):
                try: parsed = json.loads(s); break
                except: pass
        rec_level = parsed.get("selectedBenchmarkLevel")
        role = str(parsed.get("deviceRole") or "SLAVE").upper()
        fps_limit = str(parsed.get("fpsLimit") or "FPS_60")
        measured_fps = 60 if "60" in fps_limit else 30
        m_fps = re.search(r'(?:liveFps|currentFps|benchFps|FPS)["=: ]+(\d{2,3})', raw_ds + "\n" + raw_log)
        if m_fps: measured_fps = min(60, max(15, int(m_fps.group(1))))
        m_ceil = re.search(r'recommendedCeilingLevel["=: ]+(\d)', raw_ds + "\n" + raw_log)
        if m_ceil: rec_level = int(m_ceil.group(1))
        if rec_level is None:
            if total_ram_mb <= 1200 or measured_fps < 30: rec_level = 1
            elif total_ram_mb <= 2150 or measured_fps < 46: rec_level = 2
            elif measured_fps < 55 or total_ram_mb <= 3200: rec_level = 3
            else: rec_level = 4
        rec_q = max(1, min(5, int(rec_level)))
        rec_res = "1280x720" if rec_q <= 2 else "1920x1080"
        source_note = "Из хранилища kioskBowsys" if parsed else "Системные метрики + лог приложения"
        report = {
            "ok": True, "source": "device_pull", "tested_at": int(time.time()), "ip": ip,
            "model": model or "Android TV", "android": android_ver or "?",
            "soc": soc or "unknown", "cpu_cores": 4, "abi": abi or "unknown",
            "total_ram_mb": total_ram_mb, "avail_ram_mb": avail_ram_mb,
            "gpu": gpu_name, "measured_fps": measured_fps,
            "jank_percent": 0, "p90_frame_ms": int(round(1000 / max(15, measured_fps))),
            "recommended_quality": rec_q, "recommended_resolution": rec_res,
            "recommendation_reason": f"{source_note}. Роль: {role}, лимит: {fps_limit}, GPU {rec_q} ({rec_res}).",
        }
        if tv_id and tv_id in self._tvs:
            self._tvs[tv_id].update({"role": role, "fps": measured_fps, "gpu_level": rec_q, "ram_mb": total_ram_mb, "bench_report": report})
            if model: self._tvs[tv_id]["model"] = model
            self._save()
        return report

    async def stop_kiosk(self, ip: str) -> Dict[str, Any]:
        """Остановить киоск (am force-stop)."""
        c = await self.adb_connect(ip)
        if not c.get("ok"): return {"ok": False, "error": f"ADB недоступен на {ip}:5555"}
        await self.adb_shell(ip, "am", "force-stop", "com.aistudio.kioskplayerpro.vxqrmk", timeout=8)
        return {"ok": True, "msg": "Киоск остановлен"}


android_tv_mgr = AndroidTVManager()
