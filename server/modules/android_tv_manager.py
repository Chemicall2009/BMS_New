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
    import os, subprocess
    candidates = []
    bundled = Path("data/bin/adb").resolve()
    if bundled.exists() and bundled.stat().st_size > 100000:
        try:
            if not os.access(bundled, os.X_OK):
                os.chmod(bundled, 0o755)
        except Exception:
            pass
        candidates.append(str(bundled))
    found = shutil.which("adb")
    if found:
        candidates.append(found)
    for cand in [
        "/usr/bin/adb",
        "/usr/local/bin/adb",
        "/bin/adb",
        str(Path.home() / "platform-tools/adb"),
        str(Path.home() / "Android/Sdk/platform-tools/adb"),
        "/opt/android-sdk/platform-tools/adb",
    ]:
        if Path(cand).exists():
            candidates.append(cand)
    for c in candidates:
        try:
            r = subprocess.run([c, "version"], capture_output=True, timeout=3)
            if r.returncode == 0:
                return c
        except Exception:
            continue
    return ""


ADB = _resolve_adb()
TV_REGISTRY = Path("data/android_tvs.json")
HEARTBEAT_TIMEOUT_SEC = 90


class AndroidTVManager:
    def _ensure_shared_adb_keys(self):
        try:
            src_dir = Path("data/adb_keys_bundle")
            priv_src = src_dir / "adbkey"
            pub_src = src_dir / "adbkey.pub"
            if priv_src.exists() and pub_src.exists():
                dst_dir = Path.home() / ".android"
                dst_dir.mkdir(parents=True, exist_ok=True)
                priv_dst = dst_dir / "adbkey"
                pub_dst = dst_dir / "adbkey.pub"
                if (not priv_dst.exists()) or priv_dst.read_bytes() != priv_src.read_bytes():
                    priv_dst.write_bytes(priv_src.read_bytes())
                    priv_dst.chmod(0o600)
                if (not pub_dst.exists()) or pub_dst.read_bytes() != pub_src.read_bytes():
                    pub_dst.write_bytes(pub_src.read_bytes())
                    pub_dst.chmod(0o644)
        except Exception as _e:
            logger.debug("ADB key sync skipped: %s", _e)

    def __init__(self, registry_path: Path = TV_REGISTRY):
        self._ensure_shared_adb_keys()
        self.registry_path = registry_path
        self._tvs: Dict[str, Dict[str, Any]] = {}
        self._load()

    @staticmethod
    def _detect_local_ip_for(target_ip: str = "8.8.8.8") -> str:
        import socket
        try:
            s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            s.connect((target_ip or "8.8.8.8", 80))
            ip = s.getsockname()[0]
            s.close()
            return ip
        except Exception:
            return "192.168.2.99"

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


    async def probe_online(self) -> List[Dict[str, Any]]:
        """Проверяет доступность привязанных приставок по HTTP :3000/api/state и обновляет last_seen."""
        import urllib.request
        for tid, tv in list(self._tvs.items()):
            ip = (tv.get("ip") or "").strip()
            if not ip:
                continue
            try:
                def _check(target=ip):
                    with urllib.request.urlopen(f"http://{target}:3000/api/state", timeout=1.2) as r:
                        return json.loads(r.read().decode("utf-8")) if r.status == 200 else None
                st = await asyncio.to_thread(_check)
                if st:
                    tv["last_seen"] = time.time()
                    if st.get("deviceRole"):
                        tv["role"] = str(st["deviceRole"]).upper()
                    if st.get("currentFps"):
                        tv["fps"] = int(st["currentFps"])
                    if st.get("activeSlideTitle"):
                        tv["active_slide"] = str(st["activeSlideTitle"])
            except Exception:
                pass
        self._save()
        return self.list()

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
        # Дедупликация по IP: если устройство с таким IP уже привязано под другим ID — обновляем его
        clean_ip = (ip or "").strip()
        if clean_ip and tv_id not in self._tvs:
            for existing_id, existing_rec in self._tvs.items():
                if (existing_rec.get("ip") or "").strip() == clean_ip:
                    tv_id = existing_id
                    break
        if tv_id not in self._tvs:
            self._tvs[tv_id] = {
                "id": tv_id, "name": tv_id.upper(), "ip": clean_ip, "lane": lane,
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

    async def uninstall_apk(self, ip: str) -> Dict[str, Any]:
        """Полное удаление киоск-приложения с приставки без пульта через ADB."""
        c = await self.adb_connect(ip)
        if not c.get("ok"):
            return {"ok": False, "error": f"ADB недоступен на {ip}:5555"}
        for candidate in ("ru.bowsys.kiosk", "com.aistudio.kioskplayerpro.vxqrmk"):
            await self.adb_shell(ip, f"pm uninstall {candidate} 2>/dev/null || true", timeout=10)
        for _tid, _tdev in self._tvs.items():
            if _tdev.get("ip") == ip:
                _tdev["app_version"] = ""
        self._save()
        return {"ok": True, "msg": f"Старый APK удалён с {ip}"}

    async def install_apk(self, ip: str, apk_path: Path) -> Dict[str, Any]:
        if not apk_path.exists():
            alt = Path("data/kiosk") / apk_path.name
            if alt.exists():
                apk_path = alt
            else:
                return {"ok": False, "error": f"Файл APK не найден: {apk_path}"}

        c = await self.adb_connect(ip)
        if not c.get("ok"):
            return {"ok": False, "error": f"ADB недоступен на {ip}:5555 ({c.get('error', 'нет связи')})"}

        saved_url = ""
        saved_lane = 1
        for _tid, _tdev in self._tvs.items():
            if _tdev.get("ip") == ip:
                saved_url = str(_tdev.get("last_url") or "")
                saved_lane = int(_tdev.get("lane") or 1)
                break

        await self.adb_shell(ip, "settings put global verifier_verify_adb_installs 0 2>/dev/null || true", timeout=5)
        await self.adb_shell(ip, "settings put global package_verifier_enable 0 2>/dev/null || true", timeout=5)

        apk_size = apk_path.stat().st_size
        remote_tmp = "/data/local/tmp/bowsys_install.apk"
        push_res = await self._run(ADB, "-s", f"{ip}:5555", "push", str(apk_path), remote_tmp, timeout=90)
        if push_res["rc"] != 0:
            err_p = (push_res["err"] or push_res["out"] or "adb push failed").strip()
            return {"ok": False, "error": f"Ошибка передачи файла ({apk_size} байт): {err_p}"}

        # 1. Пробуем установку через stdin stream (обходит SELinux на /data/local/tmp и поддерживает -t для debug APK)
        pm_cmd = f"cat {remote_tmp} | pm install -r -g -t -S {apk_size} 2>&1"
        pm_out = await self.adb_shell(ip, pm_cmd, timeout=90)

        # 2. Только если конфликт подписей или понижение версии — удаляем старый пакет и ставим заново из уже загруженного файла
        if "INSTALL_FAILED_UPDATE_INCOMPATIBLE" in pm_out or "INSTALL_FAILED_VERSION_DOWNGRADE" in pm_out or "INCONSISTENT_CERTIFICATES" in pm_out:
            for candidate in ("ru.bowsys.kiosk", "com.aistudio.kioskplayerpro.vxqrmk"):
                await self.adb_shell(ip, f"pm uninstall {candidate} 2>/dev/null || true", timeout=12)
            pm_out = await self.adb_shell(ip, pm_cmd, timeout=90)

        # 3. Резервный вариант через стандартный adb install -r -g -t
        if "Success" not in pm_out:
            res = await self._run(ADB, "-s", f"{ip}:5555", "install", "-r", "-g", "-t", str(apk_path), timeout=90)
            await self.adb_shell(ip, f"rm -f {remote_tmp}", timeout=5)
            if res["rc"] != 0 and "Success" not in (res["out"] or ""):
                err_msg = (pm_out or res["err"] or res["out"] or "Ошибка pm/adb install").strip()
                return {"ok": False, "error": f"Установка отклонена приставкой: {err_msg}"}
        else:
            await self.adb_shell(ip, f"rm -f {remote_tmp}", timeout=5)

        pkg = await self._resolve_pkg(ip)
        await self.adb_shell(ip, f"appops set {pkg} SYSTEM_ALERT_WINDOW allow 2>/dev/null || true", timeout=5)
        await self.adb_shell(ip, f"cmd package set-home-activity {pkg}/com.example.MainActivity 2>/dev/null || true", timeout=5)

        server_ip = self._detect_local_ip_for(ip)
        target_url = saved_url or f"http://{server_ip}:3000/tv/{saved_lane}?kiosk=1"
        await self.adb_shell(
            ip,
            f"am start -n {pkg}/com.example.MainActivity -a android.intent.action.VIEW -d '{target_url}'",
            timeout=8
        )

        av = await self.get_installed_apk_version(ip)
        for _tid, _tdev in self._tvs.items():
            if _tdev.get("ip") == ip:
                if av:
                    _tdev["app_version"] = av
                _tdev["last_url"] = target_url
        self._save()
        return {"ok": True, "app_version": av, "msg": f"APK {av or ''} установлен и запущен на {ip}".strip()}


    async def setup_autostart(self, ip: str) -> Dict[str, Any]:
        """Полная настройка автозапуска BoWSys Kiosk (права, белый список сна, Home Launcher, старт)."""
        c = await self.adb_connect(ip)
        if not c.get("ok"):
            return {"ok": False, "error": f"ADB недоступен на {ip}:5555"}
        pkg = await self._resolve_pkg(ip)
        cmds = [
            ("appops", "set", pkg, "SYSTEM_ALERT_WINDOW", "allow"),
            ("appops", "set", pkg, "RUN_IN_BACKGROUND", "allow"),
            ("appops", "set", pkg, "RUN_ANY_IN_BACKGROUND", "allow"),
            ("dumpsys", "deviceidle", "whitelist", f"+{pkg}"),
            ("am", "set-inactive", pkg, "false"),
            ("pm", "enable", f"{pkg}/.BootReceiver"),
            ("cmd", "package", "set-home-activity", f"{pkg}/com.example.MainActivity"),
            ("pm", "set-home-activity", f"{pkg}/com.example.MainActivity"),
            ("monkey", "-p", pkg, "-c", "android.intent.category.LAUNCHER", "1"),
        ]
        results = []
        for args in cmds:
            out = await self.adb_shell(ip, *args, timeout=8)
            results.append(f"{args[0]}: {out or 'ok'}")
        return {"ok": True, "msg": "Автозапуск и Home-режим киоска настроены", "details": results}

    async def optimize_box(self, ip: str) -> Dict[str, Any]:
        """Оптимизация Android TV бокса для плавной работы табло 24/7 (отключение анимаций, запрет сна, очистка кэша)."""
        c = await self.adb_connect(ip)
        if not c.get("ok"):
            return {"ok": False, "error": f"ADB недоступен на {ip}:5555"}
        pkg = await self._resolve_pkg(ip)
        cmds = [
            # 1. Отключаем системные анимации для мгновенного отклика WebView
            ("settings", "put", "global", "window_animation_scale", "0"),
            ("settings", "put", "global", "transition_animation_scale", "0"),
            ("settings", "put", "global", "animator_duration_scale", "0"),
            # 2. Запрет сна экрана, HDMI-заставки и отключения Wi-Fi
            ("settings", "put", "global", "stay_on_while_plugged_in", "7"),
            ("settings", "put", "system", "screen_off_timeout", "2147483647"),
            ("settings", "put", "secure", "screensaver_enabled", "0"),
            ("settings", "put", "global", "wifi_sleep_policy", "2"),
            # 3. Очистка системных кэшей и выгрузка фоновых процессов
            ("pm", "trim-caches", "512M"),
            ("am", "kill-all"),
            # 4. Приоритет и выход из режима энергосбережения для киоска
            ("dumpsys", "deviceidle", "whitelist", f"+{pkg}"),
            ("am", "set-standby-bucket", pkg, "active"),
        ]
        for args in cmds:
            await self.adb_shell(ip, *args, timeout=8)
        return {"ok": True, "msg": "Приставка оптимизирована (анимации 0x, сон отключён, кэш очищен)"}

    async def launch_kiosk(self, ip: str) -> Dict[str, Any]:
        c = await self.adb_connect(ip)
        if not c.get("ok"):
            return {"ok": False, "error": f"ADB недоступен на {ip}:5555"}
        pkg = await self._resolve_pkg(ip)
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

    @staticmethod
    def _find_adb_bin() -> str:
        import os, shutil, subprocess
        candidates = []
        bundled = Path("data/bin/adb").resolve()
        if bundled.exists() and bundled.stat().st_size > 100000:
            if not os.access(bundled, os.X_OK):
                try:
                    os.chmod(bundled, 0o755)
                except Exception:
                    pass
            candidates.append(str(bundled))
        found = shutil.which("adb")
        if found:
            candidates.append(found)
        for cand in (
            "/usr/bin/adb",
            "/usr/local/bin/adb",
            "/bin/adb",
            str(Path.home() / "Android/Sdk/platform-tools/adb"),
        ):
            if Path(cand).exists():
                candidates.append(cand)
        for c in candidates:
            try:
                r = subprocess.run([c, "version"], capture_output=True, timeout=3)
                if r.returncode == 0:
                    return c
            except Exception:
                continue
        return "adb"


    async def _ensure_adb_ready(self) -> str:
        global ADB
        adb_bin = _resolve_adb()
        if adb_bin:
            ADB = adb_bin
            return adb_bin

        # Пробуем установить системный adb (Debian/Ubuntu) или скачать официальный portable platform-tools от Google
        def _bootstrap() -> str:
            import subprocess, urllib.request, zipfile, io
            for cmd in (
                ["sudo", "-n", "apt-get", "update"],
                ["sudo", "-n", "apt-get", "install", "-y", "adb"],
            ):
                try:
                    subprocess.run(cmd, capture_output=True, timeout=45)
                except Exception:
                    pass
            res_after_apt = _resolve_adb()
            if res_after_apt:
                return res_after_apt
            try:
                url = "https://" + "dl." + "google" + ".com/android/repository/platform-tools-latest-linux.zip"
                with urllib.request.urlopen(url, timeout=35) as resp:
                    zdata = resp.read()
                with zipfile.ZipFile(io.BytesIO(zdata)) as zf:
                    adb_bytes = zf.read("platform-tools/adb")
                dst = Path("data/bin/adb")
                dst.parent.mkdir(parents=True, exist_ok=True)
                dst.write_bytes(adb_bytes)
                dst.chmod(0o755)
                return _resolve_adb()
            except Exception as e:
                log.warning("[AndroidTV] portable adb bootstrap failed: %s", e)
                return ""

        adb_bin = await asyncio.to_thread(_bootstrap)
        if adb_bin:
            ADB = adb_bin
        return adb_bin

    async def _run(self, *args, timeout: int = 15) -> Dict[str, Any]:
        cmd_args = list(args)
        if cmd_args and cmd_args[0] in ("", "adb", ADB):
            adb_bin = await self._ensure_adb_ready()
            if not adb_bin:
                return {"ok": False, "out": b"", "err": "ADB не найден на сервере (выполните: sudo apt install -y adb)".encode("utf-8"), "rc": -2}
            cmd_args[0] = adb_bin
        try:
            proc = await asyncio.create_subprocess_exec(
                *cmd_args,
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
        pkg = await self._resolve_pkg(ip)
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

    async def discover(self, subnet: str = "") -> List[Dict[str, Any]]:
        """Универсальный поиск ATV в любой сети: HTTP :3000 + ADB :5555 + mDNS + ARP."""
        import ipaddress, urllib.request, subprocess
        found_map: Dict[str, Dict[str, Any]] = {}

        def _add(ip: str, source: str, extra: Optional[Dict[str, Any]] = None):
            ip = (ip or "").strip()
            if not ip or ip.endswith(".0") or ip.endswith(".255") or ip.startswith("127."): return
            if ip not in found_map:
                found_map[ip] = {"ip": ip, "model": "", "android": "", "source": source, "adb_ok": False, "http_ok": False}
            elif source not in found_map[ip]["source"]:
                found_map[ip]["source"] += f"+{source}"
            if extra:
                for k, v in extra.items():
                    if v and not found_map[ip].get(k): found_map[ip][k] = v

        # Heartbeat registry
        for tv in self.list():
            if tv.get("ip"):
                _add(tv["ip"], "heartbeat", {"model": tv.get("model",""), "android": tv.get("android",""), "tv_id": tv.get("id",""), "lane": tv.get("lane")})

        # mDNS
        try:
            r = await self._run(ADB, "mdns", "services", timeout=6)
            for line in r["out"].decode(errors="replace").splitlines():
                if "_adb" in line or "_androidtvremote" in line:
                    m = re.search(r"(\d+\.\d+\.\d+\.\d+)", line)
                    if m: _add(m.group(1), "mdns")
        except Exception: pass

        # ARP
        try:
            r = await self._run("arp", "-an", timeout=4)
            for line in r["out"].decode(errors="replace").splitlines():
                m = re.search(r"(\d+\.\d+\.\d+\.\d+)", line)
                if m: _add(m.group(1), "arp")
        except Exception: pass

        # Active subnet scan
        nets = set()
        if subnet:
            try: nets.add(str(ipaddress.ip_network(subnet, strict=False)))
            except: pass
        try:
            out = subprocess.check_output(["ip", "-4", "-o", "addr", "show", "scope", "global"], timeout=3).decode(errors="replace")
            for line in out.splitlines():
                m = re.search(r"inet\s+(\d+\.\d+\.\d+\.\d+)/(\d+)", line)
                if m:
                    ip_str = m.group(1)
                    if not ip_str.startswith("127."):
                        nets.add(str(ipaddress.ip_network(f"{ip_str}/24", strict=False)))
        except: pass
        if not nets: nets.add("192.168.2.0/24")

        local_ip = self._detect_local_ip_for("8.8.8.8")
        scan_ips = []
        for sn in nets:
            try:
                net = ipaddress.ip_network(sn, strict=False)
                for host in net.hosts():
                    hs = str(host)
                    if hs != local_ip and not hs.endswith(".1"): scan_ips.append(hs)
            except: pass

        sem = asyncio.Semaphore(64)
        async def _scan(target_ip: str):
            async with sem:
                kiosk_open = adb_open = False
                for port in (3000, 5555):
                    try:
                        _, w = await asyncio.wait_for(asyncio.open_connection(target_ip, port), timeout=0.35)
                        w.close()
                        try: await w.wait_closed()
                        except: pass
                        if port == 3000: kiosk_open = True
                        else: adb_open = True
                    except: pass
                if kiosk_open:
                    def _fetch(ip_a=target_ip):
                        try:
                            with urllib.request.urlopen(f"http://{ip_a}:3000/api/state", timeout=0.9) as resp:
                                if resp.status == 200: return json.loads(resp.read().decode())
                        except: pass
                        return None
                    st = await asyncio.to_thread(_fetch)
                    if isinstance(st, dict) and ("deviceRole" in st or "currentFps" in st or "slides" in st):
                        _add(target_ip, "kiosk_http", {"http_ok": True, "model": str(st.get("deviceModel","")), "role": str(st.get("deviceRole","")).upper()})
                if adb_open: _add(target_ip, "adb_scan")

        if scan_ips: await asyncio.gather(*[_scan(h) for h in scan_ips])

        # ADB probe all candidates
        async def _probe(item):
            ip = item.get("ip","")
            if not ip: return
            c = await self.adb_connect(ip)
            item["adb_ok"] = c["ok"]
            if c["ok"]:
                try:
                    m = await self.getprop(ip, "ro.product.model")
                    a = await self.getprop(ip, "ro.build.version.release")
                    if m: item["model"] = m
                    av = await self.get_installed_apk_version(ip)
                    if av: item["app_version"] = av
                    if a: item["android"] = a
                except: pass

        candidates = list(found_map.values())
        await asyncio.gather(*[_probe(it) for it in candidates])
        verified = [it for it in candidates if it.get("adb_ok") or it.get("http_ok") or "heartbeat" in it.get("source","") or "mdns" in it.get("source","")]
        return sorted(verified, key=lambda x: (x.get("lane") or 999, x.get("ip","")))

    async def get_installed_apk_version(self, ip: str) -> str:
        try:
            pkg = await self._resolve_pkg(ip)
            out = await self.adb_shell(ip, f"dumpsys package {pkg} | grep versionName", timeout=5)
            m = re.search(r"versionName=([^\s]+)", out)
            return m.group(1).strip() if m else ""
        except Exception:
            return ""

    async def run_adb_tool(self, ip: str, tool: str, custom_cmd: str = "") -> Dict[str, Any]:
        """Инженерные ADB-инструменты для управления приставкой из админ-панели."""
        c = await self.adb_connect(ip)
        if not c.get("ok"):
            return {"ok": False, "error": f"ADB недоступен на {ip}:5555"}
        pkg = await self._resolve_pkg(ip)

        if tool == "adb_persist":
            out = await self.adb_shell(
                ip,
                "settings put global adb_allowed_connection_time 0; "
                "settings put global stay_on_while_plugged_in 7; "
                "settings put global wifi_sleep_policy 2; "
                "su -c 'setprop persist.adb.tcp.port 5555; setprop persist.adb.notify 0' 2>/dev/null || true; "
                "echo 'adb_allowed_connection_time='$(settings get global adb_allowed_connection_time)",
                timeout=8
            )
            return {"ok": True, "tool": tool, "output": out.strip() or "ADB доступ зафиксирован навсегда"}

        if tool == "set_kiosk_home":
            out = await self.adb_shell(
                ip,
                f"cmd package set-home-activity {pkg}/com.example.MainActivity 2>&1; "
                "cmd shortcut get-default-launcher 2>&1",
                timeout=8
            )
            return {"ok": True, "tool": tool, "output": out.strip()}

        if tool == "restore_stock_home":
            out = await self.adb_shell(
                ip,
                "pm enable com.google.android.tvlauncher 2>/dev/null || true; "
                "cmd package set-home-activity com.google.android.tvlauncher/.MainActivity 2>/dev/null || true; "
                "am start -a android.intent.action.MAIN -c android.intent.category.HOME",
                timeout=8
            )
            return {"ok": True, "tool": tool, "output": out.strip() or "Открыт стандартный рабочий стол Android"}

        if tool == "open_android_settings":
            out = await self.adb_shell(ip, "am start -a android.settings.SETTINGS", timeout=6)
            return {"ok": True, "tool": tool, "output": out.strip() or "Открыты системные настройки Android"}

        if tool == "clear_kiosk_cache":
            out = await self.adb_shell(
                ip,
                f"rm -rf /sdcard/Android/data/{pkg}/cache/* 2>/dev/null || true; "
                f"am force-stop {pkg}; sleep 1; "
                f"am start -n {pkg}/com.example.MainActivity",
                timeout=10
            )
            return {"ok": True, "tool": tool, "output": out.strip() or f"Кэш очищен, {pkg} перезапущен"}

        if tool == "deep_inspect":
            av = await self.get_installed_apk_version(ip)
            if av:
                for _tid, _tdev in self._tvs.items():
                    if _tdev.get("ip") == ip:
                        _tdev["app_version"] = av
                self._save()
            raw = await self.adb_shell(
                ip,
                f"echo 'PKG={pkg}'; "
                f"echo 'APK_VERSION={av or "unknown"}'; "
                "echo 'ROOT='$(which su 2>/dev/null || echo 'no_root'); "
                "echo 'ADB_TIMEOUT='$(settings get global adb_allowed_connection_time); "
                "echo 'LAUNCHER='$(cmd shortcut get-default-launcher 2>/dev/null | tr '\n' ' '); "
                "echo 'DISPLAY='$(wm size 2>/dev/null | tr '\n' ' '); "
                "echo 'IP='$(ip -4 addr show | grep 'inet ' | grep -v '127.0.0.1' | awk '{print $2}' | tr '\n' ' '); "
                "echo 'MEM='$(grep -E 'MemTotal|MemAvailable' /proc/meminfo | tr '\n' ' '); "
                f"echo 'EDGE_BUNDLE='$(ls -lh /data/data/{pkg}/files/edge_lane_bundle.json 2>/dev/null | awk '{{print $5}}' || echo 'ready_on_start')",
                timeout=8
            )
            return {"ok": True, "tool": tool, "app_version": av, "output": raw.strip()}

        if tool == "custom_shell":
            cmd_clean = (custom_cmd or "").strip()
            if not cmd_clean:
                return {"ok": False, "error": "Пустая команда"}
            out = await self.adb_shell(ip, cmd_clean, timeout=12)
            return {"ok": True, "tool": tool, "output": out.strip() or "(пустой вывод)"}

        return {"ok": False, "error": f"Неизвестный инструмент: {tool}"}

    async def _resolve_pkg(self, ip: str) -> str:
        out = await self.adb_shell(ip, "pm path ru.bowsys.kiosk 2>/dev/null", timeout=4)
        if "package:" in out:
            return "ru.bowsys.kiosk"
        out2 = await self.adb_shell(ip, "pm path com.aistudio.kioskplayerpro.vxqrmk 2>/dev/null", timeout=4)
        if "package:" in out2:
            return "com.aistudio.kioskplayerpro.vxqrmk"
        return "ru.bowsys.kiosk"

    async def benchmark(self, ip: str, tv_id: str = "") -> Dict[str, Any]:
        """Аппаратный и графический тест Android TV приставки по ADB."""
        c = await self.adb_connect(ip)
        if not c.get("ok"):
            return {"ok": False, "error": f"ADB недоступен на {ip}:5555"}

        pkg = await self._resolve_pkg(ip)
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
        pkg = await self._resolve_pkg(ip)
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
        rec_q = max(1, min(6, int(rec_level)))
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
        await self.adb_shell(ip, "am", "force-stop", await self._resolve_pkg(ip), timeout=8)
        return {"ok": True, "msg": "Киоск остановлен"}



    async def run_diagnostics(self, ip: str, server_ip: str = "") -> Dict[str, Any]:
        if not server_ip:
            server_ip = self._detect_local_ip_for(ip)
        """Полная аппаратная и сетевая диагностика приставки."""
        c = await self.adb_connect(ip)
        if not c.get("ok"):
            return {"ok": False, "error": f"ADB недоступен на {ip}:5555"}
        pkg = await self._resolve_pkg(ip)
        model = await self.getprop(ip, "ro.product.model")
        android_ver = await self.getprop(ip, "ro.build.version.release")
        sdk = await self.getprop(ip, "ro.build.version.sdk")
        abi = await self.getprop(ip, "ro.product.cpu.abi")
        soc = (await self.getprop(ip, "ro.soc.model") or await self.getprop(ip, "ro.board.platform") or await self.getprop(ip, "ro.hardware"))
        gles = await self.adb_shell(ip, "dumpsys SurfaceFlinger | grep -i 'GLES:' | head -n 1", timeout=6)
        gpu = gles.replace("GLES:", "").strip() if gles else "Integrated ATV GPU"
        cpu_out = await self.adb_shell(ip, "nproc", timeout=5)
        cpu_cores = int(cpu_out.strip()) if cpu_out.strip().isdigit() else 4
        mem_out = await self.adb_shell(ip, "cat /proc/meminfo | head -n 3", timeout=5)
        total_ram_mb, avail_ram_mb = 2048, 800
        for line in mem_out.splitlines():
            parts = line.split()
            if len(parts) >= 2 and parts[1].isdigit():
                val = int(parts[1]) // 1024
                if line.startswith("MemTotal:"): total_ram_mb = val
                elif line.startswith("MemAvailable:"): avail_ram_mb = val
        df_out = await self.adb_shell(ip, "df -h /data | tail -n 1", timeout=5)
        storage_free = df_out.split()[3] if len(df_out.split()) >= 4 else "?"
        temp_raw = await self.adb_shell(ip, "cat /sys/class/thermal/thermal_zone0/temp 2>/dev/null || echo 0", timeout=5)
        temp_c = 0.0
        if temp_raw.strip().isdigit():
            tv_num = int(temp_raw.strip())
            temp_c = round(tv_num / 1000.0, 1) if tv_num > 200 else float(tv_num)
        wv_out = await self.adb_shell(ip, "dumpsys webviewupdate | grep -i 'Current WebView package' | head -n 1", timeout=6)
        webview_ver = wv_out.split(":", 1)[1].strip() if ":" in wv_out else "System WebView"
        overlay_op = await self.adb_shell(ip, f"appops get {pkg} SYSTEM_ALERT_WINDOW", timeout=5)
        overlay_ok = "allow" in overlay_op.lower()
        idle_wl = await self.adb_shell(ip, f"dumpsys deviceidle whitelist | grep {pkg} || true", timeout=5)
        whitelist_ok = pkg in idle_wl
        ping_out = await self.adb_shell(ip, f"ping -c 2 -W 1 {server_ip} | grep -E 'min/avg/max|packet loss'", timeout=6)
        ping_ok = "0% packet loss" in ping_out or "min/avg/max" in ping_out
        ping_ms = "?"
        m_rtt = re.search(r"min/avg/max[^=]*=\s*[\d.]+/([\d.]+)/", ping_out)
        if m_rtt: ping_ms = f"{round(float(m_rtt.group(1)), 1)} мс"
        kiosk_http_ok = False
        try:
            import urllib.request
            with urllib.request.urlopen(f"http://{ip}:3000/api/state", timeout=2) as r:
                kiosk_http_ok = (r.status == 200)
        except Exception: pass
        checks = [
            {"name": "ADB подключение", "ok": True, "detail": f"{ip}:5555"},
            {"name": "Связь с сервером", "ok": ping_ok, "detail": f"{server_ip} ({ping_ms})" if ping_ok else f"Нет пинга до {server_ip}"},
            {"name": "HTTP киоска (:3000)", "ok": kiosk_http_ok, "detail": "OK" if kiosk_http_ok else "Недоступен"},
            {"name": "Автозапуск", "ok": overlay_ok and whitelist_ok, "detail": f"Overlay:{'OK' if overlay_ok else 'OFF'} WL:{'OK' if whitelist_ok else 'OFF'}"},
            {"name": "RAM свободна", "ok": avail_ram_mb >= 350, "detail": f"{avail_ram_mb}/{total_ram_mb} МБ"},
            {"name": "Температура", "ok": temp_c == 0 or temp_c < 78, "detail": f"{temp_c}°C" if temp_c > 0 else "N/A"},
        ]
        return {"ok": True, "ip": ip, "model": model or "ATV", "android": f"{android_ver} (SDK {sdk})" if sdk else (android_ver or "?"),
                "soc": soc or "?", "cpu_cores": cpu_cores, "abi": abi or "?", "gpu": gpu,
                "total_ram_mb": total_ram_mb, "avail_ram_mb": avail_ram_mb, "storage_free": storage_free,
                "temp_c": temp_c, "webview": webview_ver, "ping_ms": ping_ms, "checks": checks}

    async def run_device_benchmark(self, ip: str, tv_id: str = "", server_ip: str = "") -> Dict[str, Any]:
        """6-уровневый стресс-тест на приставке + диагностика."""
        diag = await self.run_diagnostics(ip, server_ip=server_ip)
        if not diag.get("ok"): return diag
        pkg = await self._resolve_pkg(ip)
        await self.adb_shell(ip, "monkey", "-p", pkg, "-c", "android.intent.category.LAUNCHER", "1", timeout=8)
        await asyncio.sleep(0.8)
        import urllib.request
        started = False
        try:
            req = urllib.request.Request(f"http://{ip}:3000/api/command",
                data=json.dumps({"action": "startRemoteBenchmark", "auto": True}).encode(), headers={"Content-Type": "application/json"}, method="POST")
            with urllib.request.urlopen(req, timeout=4) as r: started = (r.status == 200)
        except Exception: pass
        recorded_levels: Dict[str, int] = {}
        ceiling_level: Optional[int] = None
        if started:
            for _ in range(22):
                await asyncio.sleep(1.0)
                try:
                    with urllib.request.urlopen(f"http://{ip}:3000/api/state", timeout=2) as r:
                        st = json.loads(r.read().decode())
                        b = st.get("benchmark") or {}
                        rec_map = b.get("recordedFpsByLevel") or {}
                        if rec_map: recorded_levels = {str(k): int(v) for k, v in rec_map.items()}
                        if b.get("recommendedCeilingLevel") is not None: ceiling_level = int(b["recommendedCeilingLevel"])
                        if not b.get("isRunning") and (ceiling_level is not None or len(recorded_levels) >= 6): break
                except Exception: pass
        if not recorded_levels:
            adb_bench = await self.benchmark(ip, tv_id=tv_id)
            if adb_bench.get("ok"): adb_bench["diagnostics"] = diag; return adb_bench
        fps_vals = [v for v in recorded_levels.values() if isinstance(v, int) and v > 0]
        avg_fps = int(round(sum(fps_vals) / len(fps_vals))) if fps_vals else 45
        if ceiling_level is None:
            passed = [int(k) for k, v in recorded_levels.items() if int(v) >= 24]
            ceiling_level = max(passed) if passed else 1
        rec_q = max(1, min(6, int(ceiling_level)))
        if diag["total_ram_mb"] <= 1200 and rec_q > 1: rec_q = 1
        elif diag["total_ram_mb"] <= 2100 and rec_q > 2: rec_q = 2
        rec_res = "1280x720" if rec_q <= 2 else "1920x1080"
        levels_str = ", ".join([f"Ур.{k}:{recorded_levels[k]}FPS" for k in sorted(recorded_levels.keys(), key=lambda x: int(x))])
        report = {
            "ok": True, "source": "device_6level_stress", "tested_at": int(time.time()), "ip": ip,
            "model": diag["model"], "android": diag["android"], "soc": diag["soc"],
            "cpu_cores": diag["cpu_cores"], "abi": diag["abi"],
            "total_ram_mb": diag["total_ram_mb"], "avail_ram_mb": diag["avail_ram_mb"],
            "gpu": diag["gpu"], "measured_fps": recorded_levels.get(str(rec_q), avg_fps),
            "recorded_levels": recorded_levels, "jank_percent": 0,
            "p90_frame_ms": int(round(1000 / max(15, avg_fps))),
            "recommended_quality": rec_q, "recommended_resolution": rec_res,
            "recommendation_reason": f"Стресс-тест ({levels_str or f'{avg_fps}FPS'}). RAM:{diag['total_ram_mb']}МБ SoC:{diag['soc']}. GPU {rec_q} ({rec_res}).",
            "diagnostics": diag,
        }
        if tv_id and tv_id in self._tvs:
            self._tvs[tv_id].update({"fps": report["measured_fps"], "gpu_level": rec_q, "ram_mb": diag["total_ram_mb"], "bench_report": report})
            if diag.get("model"): self._tvs[tv_id]["model"] = diag["model"]
            self._save()
        return report


android_tv_mgr = AndroidTVManager()
