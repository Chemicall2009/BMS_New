"""BoWSys Firmware Manager — OTA flash, upload, rollback, GitHub."""
from __future__ import annotations
import asyncio
import hashlib
import json
import logging
import re
import subprocess
import sys
import urllib.request
from datetime import datetime
from pathlib import Path
from typing import Optional, Callable, Awaitable

logger = logging.getLogger("BoWSys.Firmware")

FW_DIR = Path("data/firmware")
STATE_FILE = Path("data/firmware_state.json")
ESPOTA_TIMEOUT = 180


def _ensure_dirs():
    FW_DIR.mkdir(parents=True, exist_ok=True)


def _sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(8192), b""):
            h.update(chunk)
    return h.hexdigest()


def _human_size(n: int) -> str:
    for u in ["B", "KB", "MB", "GB"]:
        if n < 1024:
            return f"{n:.1f} {u}"
        n /= 1024
    return f"{n:.1f} TB"


def _extract_version(name: str) -> Optional[str]:
    m = re.search(r'[vV]?(\d+\.\d+\.\d+)', name)
    return m.group(1) if m else None


def _find_espota() -> Optional[Path]:  # FW_MANAGER_FIX_V1
    """Find espota.py in arduino packages, platformio, or local."""
    candidates = [
        Path(__file__).parent / "espota.py",
        Path("fbox32/tools/espota.py"),
        Path("tools/espota.py"),
    ]
    for c in candidates:
        if c.exists():
            return c
    home = Path.home()
    for base in [
        home / ".arduino15/packages/esp32/hardware/esp32",
        home / ".platformio/packages/framework-arduinoespressif32",
        Path("/usr/share/arduino"),
        Path("/opt"),
    ]:
        if base.exists():
            found = sorted(base.rglob("espota.py"), reverse=True)
            if found:
                return found.pop(0)
    return None


class FirmwareManager:

    async def compile_from_source(self) -> dict:
        """Сборка прошивки Fbox7.ino из исходников через arduino-cli."""
        import shutil
        sketch_dir = Path("fbox32/Fbox7")
        ino_file = sketch_dir / "Fbox7.ino"
        cfg_file = sketch_dir / "config.h"
        if not ino_file.exists():
            return {"ok": False, "error": "Исходники fbox32/Fbox7/Fbox7.ino не найдены на сервере"}

        cli = shutil.which("arduino-cli")
        if not cli:
            for cand in ["/usr/local/bin/arduino-cli", "/usr/bin/arduino-cli", str(Path.home() / ".local/bin/arduino-cli"), str(Path.home() / "bin/arduino-cli")]:
                if Path(cand).exists():
                    cli = cand; break
        if not cli:
            return {"ok": False, "error": "arduino-cli не установлен на сервере. Установите: curl -fsSL https://raw.githubusercontent.com/arduino/arduino-cli/master/install.sh | sh"}

        ver = "custom"
        if cfg_file.exists():
            m = re.search(r'#define\s+FW_VERSION\s+"([^"]+)"', cfg_file.read_text(encoding="utf-8", errors="replace"))
            if m: ver = m.group(1)

        out_dir = sketch_dir / "build_ota"
        out_dir.mkdir(parents=True, exist_ok=True)
        cmd = [cli, "compile", "--fqbn", "esp32:esp32:esp32", "--output-dir", str(out_dir), str(sketch_dir)]
        logger.info("Compiling FBox7 firmware v%s: %s", ver, " ".join(cmd))

        try:
            proc = await asyncio.create_subprocess_exec(*cmd, stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.STDOUT)
            out_bytes, _ = await asyncio.wait_for(proc.communicate(), timeout=300)
            log_text = out_bytes.decode("utf-8", errors="replace")
            if proc.returncode != 0:
                return {"ok": False, "error": f"Ошибка компиляции (код {proc.returncode})", "log": log_text[-3000:]}

            built_bin = out_dir / "Fbox7.ino.bin"
            if not built_bin.exists():
                return {"ok": False, "error": "Сборка завершилась, но Fbox7.ino.bin не найден", "log": log_text[-3000:]}

            fw_dir = Path("data/firmware")
            fw_dir.mkdir(parents=True, exist_ok=True)
            base_name = f"fbox7-v{ver}.bin"
            target = fw_dir / base_name
            if target.exists():
                from datetime import datetime as _dt
                ts = _dt.now().strftime("%Y%m%d-%H%M")
                target = fw_dir / f"fbox7-v{ver}-{ts}.bin"

            import hashlib
            target.write_bytes(built_bin.read_bytes())
            sha = hashlib.sha256(target.read_bytes()).hexdigest()
            size = target.stat().st_size
            return {
                "ok": True, "filename": target.name, "version": ver,
                "size": size, "size_human": f"{size/1024:.1f} KB",
                "sha256": sha, "log": log_text[-2000:],
            }
        except asyncio.TimeoutError:
            return {"ok": False, "error": "Таймаут компиляции (> 300 сек)"}
        except Exception as e:
            logger.exception("compile_from_source failed")
            return {"ok": False, "error": str(e)}

    def __init__(self, settings_mgr, registry_mgr, state_mgr,
                 broadcast_fn: Optional[Callable[[str, dict], Awaitable[None]]] = None):
        self.settings_mgr = settings_mgr
        self.registry_mgr = registry_mgr
        self.state_mgr = state_mgr
        self.broadcast_fn = broadcast_fn
        self._progress: dict = {}
        _ensure_dirs()

    # --- Files ---
    def list_files(self) -> list:
        _ensure_dirs()
        out = []
        for p in sorted(FW_DIR.glob("*.bin"), key=lambda x: x.stat().st_mtime, reverse=True):
            try:
                st = p.stat()
                out.append({
                    "name": p.name,
                    "size": st.st_size,
                    "size_human": _human_size(st.st_size),
                    "mtime": st.st_mtime,
                    "mtime_iso": datetime.fromtimestamp(st.st_mtime).isoformat(),
                    "sha256": _sha256(p),
                    "version": _extract_version(p.name),
                })
            except Exception as e:
                logger.warning("list_files %s: %s", p, e)
        return out

    def save_upload(self, filename: str, content: bytes) -> dict:
        _ensure_dirs()
        if not filename.endswith(".bin"):
            raise ValueError("Only .bin files accepted")
        if len(content) > 16 * 1024 * 1024:
            raise ValueError("File too large (max 16 MB)")
        target = FW_DIR / filename
        if target.exists():
            raise ValueError(f"File '{filename}' exists. Delete first or rename.")
        target.write_bytes(content)
        return {"name": filename, "size": len(content),
                "sha256": _sha256(target), "version": _extract_version(filename)}

    def delete_file(self, filename: str) -> bool:
        p = FW_DIR / filename
        if not p.exists() or "/" in filename or ".." in filename:
            return False
        p.unlink()
        return True

    # --- State ---
    def _load_state(self) -> dict:
        if STATE_FILE.exists():
            try:
                return json.loads(STATE_FILE.read_text(encoding="utf-8"))
            except Exception:
                pass
        return {}

    def _save_state(self, state: dict):
        from .persistence import atomic_write_json
        atomic_write_json(STATE_FILE, state, fsync=True)

    # --- Status ---
    def lane_status(self) -> list:
        out = []
        for lid in [1, 2, 3, 4]:
            dev = self.registry_mgr.devices.get(f"fbox_lane{lid}", {})
            lane = self.state_mgr.lanes.get(lid, {})
            last_seen = float(dev.get("last_seen") or 0)
            age = (datetime.now().timestamp() - last_seen) if last_seen else None
            out.append({
                "lane_id": lid,
                "ip": dev.get("ip"),
                "ver": dev.get("version") or dev.get("ver"),
                "rssi": dev.get("rssi"),
                "last_seen_at": last_seen,
                "hb_age_sec": round(age, 0) if age else None,
                "hb_fresh": (age is not None and age < 60),
                "online": (age is not None and age < 60),
                "game_status": lane.get("status"),
                "game_time_left_min": lane.get("time_left_min"),
                "game_current_frame": lane.get("current_frame"),
                "game_in_progress": (lane.get("status") == "busy" and (lane.get("time_left_min") or 0) > 0),
            })
        return out

    def get_progress(self) -> dict:
        return dict(self._progress)

    async def _set_progress(self, lid: int, **kw):
        self._progress[lid] = {**self._progress.get(lid, {}), **kw,
                               "updated_at": datetime.now().timestamp()}
        if self.broadcast_fn:
            try:
                await self.broadcast_fn("FIRMWARE_PROGRESS", {"lane_id": lid, **self._progress[lid]})
            except Exception:
                pass

    # --- Flash ---
    async def _flash_one(self, lid: int, bin_path: Path, password: str) -> tuple:
        espota = _find_espota()
        if not espota:
            await self._set_progress(lid, state="error", error="espota.py not found")
            return False, "espota.py not found"

        dev = self.registry_mgr.devices.get(f"fbox_lane{lid}", {})
        ip = dev.get("ip")
        if not ip:
            await self._set_progress(lid, state="error", error="no IP")
            return False, "no IP"

        await self._set_progress(lid, state="running", pct=0,
                                 log="Starting OTA...", file=bin_path.name,
                                 started_at=datetime.now().timestamp())

        eff_pass = (password or "").strip()
        if not eff_pass:
            fs = self.settings_mgr.get().get("firmwareSettings", {}) or {}
            eff_pass = (fs.get("otaPassword") or fs.get("password") or "").strip()
        cmd = [sys.executable, str(espota), "-i", ip, "-p", "3232", "-f", str(bin_path)]
        if eff_pass:
            cmd.append("--auth=" + eff_pass)

        try:
            proc = await asyncio.create_subprocess_exec(
                *cmd, stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.STDOUT
            )
            logs = []

            async def reader():
                async for line in proc.stdout:
                    text = line.decode("utf-8", errors="replace").strip()
                    if not text:
                        continue
                    logs.append(text)
                    m = re.search(r'(\d+)%', text)
                    if m:
                        await self._set_progress(lid, pct=int(m.group(1)), log=text)

            try:
                await asyncio.wait_for(reader(), timeout=ESPOTA_TIMEOUT)
                await asyncio.wait_for(proc.wait(), timeout=10)
            except asyncio.TimeoutError:
                try: proc.kill()
                except Exception: pass
                await self._set_progress(lid, state="error",
                                         error=f"timeout {ESPOTA_TIMEOUT}s",
                                         log_tail=logs[-10:])
                return False, "timeout"

            if proc.returncode != 0:
                await self._set_progress(lid, state="error",
                                         error=f"espota exit {proc.returncode}",
                                         log_tail=logs[-10:])
                return False, f"exit {proc.returncode}"

            ver = _extract_version(bin_path.name)
            state = self._load_state()
            prev = state.get(f"lane{lid}", {})
            state[f"lane{lid}"] = {
                "current_ver": ver,
                "current_file": bin_path.name,
                "current_sha256": _sha256(bin_path),
                "prev_ver": prev.get("current_ver"),
                "prev_file": prev.get("current_file"),
                "prev_sha256": prev.get("current_sha256"),
                "flashed_at": datetime.now().timestamp(),
            }
            self._save_state(state)
            await self._set_progress(lid, state="done", pct=100, ver=ver)
            logger.info("Lane %d: flashed %s (v%s)", lid, bin_path.name, ver)
            return True, ver
        except Exception as e:
            logger.exception("flash lane %d", lid)
            await self._set_progress(lid, state="error", error=str(e))
            return False, str(e)

    async def start_flash(self, lane_ids: list, filename: str, password: str, force: bool = False) -> dict:
        bin_path = FW_DIR / filename
        if not bin_path.exists():
            return {"started": False, "error": f"file '{filename}' not found"}

        fs = self.settings_mgr.get().get("firmwareSettings", {}) or {}
        warn_min = int(fs.get("flashWarningMinutes", 5))

        valid = []
        skipped = {}
        for lid in lane_ids:
            dev = self.registry_mgr.devices.get(f"fbox_lane{lid}", {})
            ip = dev.get("ip")
            if not ip:
                skipped[lid] = "no IP"
                continue
            last_seen = float(dev.get("last_seen") or 0)
            age = (datetime.now().timestamp() - last_seen) if last_seen else 999
            if age > 60:
                skipped[lid] = f"offline ({int(age)}s)"
                continue
            lane = self.state_mgr.lanes.get(lid, {})
            if not force and lane.get("status") == "busy" and (lane.get("time_left_min") or 0) > warn_min:
                skipped[lid] = f"game ({lane.get('time_left_min')}min)"
                continue
            valid.append(lid)

        if not valid:
            return {"started": False, "error": "all lanes skipped", "skipped": skipped}

        async def runner():
            for lid in valid:
                await self._flash_one(lid, bin_path, password)
                await asyncio.sleep(2)
            if self.broadcast_fn:
                try: await self.broadcast_fn("FIRMWARE_BATCH_DONE", {"lanes": valid})
                except Exception: pass

        asyncio.create_task(runner())
        return {"started": True, "queued": valid, "skipped": skipped}

    async def start_rollback(self, lid: int, password: str, force: bool = False) -> dict:
        state = self._load_state()
        cur = state.get(f"lane{lid}", {})
        prev_file = cur.get("prev_file")
        if not prev_file:
            return {"started": False, "error": f"lane {lid}: no previous firmware"}
        if not (FW_DIR / prev_file).exists():
            return {"started": False, "error": f"lane {lid}: file '{prev_file}' missing"}

        async def runner():
            ok, _ = await self._flash_one(lid, FW_DIR / prev_file, password)
        asyncio.create_task(runner())
        return {"started": True, "lane_id": lid, "file": prev_file}

    # --- GitHub ---
    async def github_check(self) -> dict:
        fs = self.settings_mgr.get().get("firmwareSettings", {}) or {}
        repo = (fs.get("githubRepo") or "").strip()
        if not repo or "/" not in repo:
            return {"ok": False, "error": "GitHub repo not configured"}
        url = f"https://api.github.com/repos/{repo}/releases"
        try:
            req = urllib.request.Request(url, headers={
                "Accept": "application/vnd.github+json", "User-Agent": "BoWSys"
            })
            def _fetch():
                with urllib.request.urlopen(req, timeout=15) as resp:
                    return json.loads(resp.read().decode("utf-8"))
            data = await asyncio.to_thread(_fetch)
            releases = []
            for rel in data:
                assets = [{
                    "name": a["name"], "size": a.get("size"),
                    "download_url": a.get("browser_download_url"),
                } for a in rel.get("assets", []) if a.get("name", "").endswith(".bin")]
                releases.append({
                    "tag": rel.get("tag_name") or rel.get("name") or "?",
                    "name": rel.get("name"),
                    "published_at": rel.get("published_at"),
                    "prerelease": rel.get("prerelease"),
                    "assets": assets,
                })
            return {"ok": True, "repo": repo, "releases": releases}
        except Exception as e:
            return {"ok": False, "error": str(e)}

    async def github_download(self, url: str, filename: str) -> dict:
        _ensure_dirs()
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "BoWSys"})
            def _dl():
                with urllib.request.urlopen(req, timeout=60) as resp:
                    return resp.read()
            content = await asyncio.to_thread(_dl)
            if len(content) > 16 * 1024 * 1024:
                return {"ok": False, "error": "too large"}
            target = FW_DIR / filename
            n = 1
            while target.exists():
                target = FW_DIR / f"{Path(filename).stem}_{n}.bin"
                n += 1
            target.write_bytes(content)
            return {"ok": True, "saved_as": target.name,
                    "size": len(content), "sha256": _sha256(target)}
        except Exception as e:
            return {"ok": False, "error": str(e)}
