#!/usr/bin/env python3
"""v5.9.0: Firmware OTA — upload/flash/rollback/github."""
from __future__ import annotations
import re, shutil
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

# ═══════════════════════════════════════════════════════════════════
# 1. firmware_manager.py
# ═══════════════════════════════════════════════════════════════════
FM_PY = r'''"""BoWSys Firmware Manager — OTA flash, upload, rollback, GitHub."""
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


def _find_espota() -> Optional[Path]:
    """Find espota.py in arduino packages or local."""
    local = Path(__file__).parent / "espota.py"
    if local.exists():
        return local
    home = Path.home()
    base = home / ".arduino15/packages/esp32/hardware/esp32"
    if base.exists():
        for ver_dir in sorted(base.iterdir(), reverse=True):
            if ver_dir.is_dir():
                p = ver_dir / "tools" / "espota.py"
                if p.exists():
                    return p
    return None


class FirmwareManager:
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
        STATE_FILE.write_text(json.dumps(state, indent=2, ensure_ascii=False), encoding="utf-8")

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

        cmd = [sys.executable, str(espota), "-i", ip, "-p", "3232", "-f", str(bin_path)]
        if password:
            cmd.append("--auth=" + password)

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
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = json.loads(resp.read().decode("utf-8"))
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
            with urllib.request.urlopen(req, timeout=60) as resp:
                content = resp.read()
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
'''

def create_fw_manager(dry):
    rel = "server/modules/firmware_manager.py"
    p = ROOT / rel
    if p.is_file():
        print(f"  = {rel} уже есть")
        return 0, 1, 0
    if not dry:
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(FM_PY, encoding="utf-8")
    print(f"  v +{rel}")
    return 1, 0, 0


# ═══════════════════════════════════════════════════════════════════
# 2. Settings — add firmwareSettings
# ═══════════════════════════════════════════════════════════════════
def patch_settings(dry):
    rel = "server/modules/settings_manager.py"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "firmwareSettings" in text:
        print("  = firmwareSettings уже есть")
        return 0, 1, 0
    m = re.search(r'(\n    "tvSettings"\s*:\s*\{)', text)
    if not m:
        print("  ! anchor tvSettings not found")
        return 0, 0, 1
    inject = (
        '\n    "firmwareSettings": {\n'
        '        "otaPassword": "",\n'
        '        "githubRepo": "",\n'
        '        "flashWarningMinutes": 5,\n'
        '    },'
    )
    text = text[:m.start(1)] + inject + text[m.start(1):]
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        print(f"  x syntax: {e}"); return 0, 0, 1
    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    print("  v +firmwareSettings defaults")
    return 1, 0, 0


# ═══════════════════════════════════════════════════════════════════
# 3. fastapi_app.py — endpoints + manager init
# ═══════════════════════════════════════════════════════════════════
ENDPOINTS = '''
    # ═══════ v5.9.0: Firmware OTA ═══════
    from fastapi import UploadFile, File as FastFile
    from ..modules.firmware_manager import FirmwareManager as _FwMgr

    _fw_mgr = _FwMgr(
        settings_mgr=settings_mgr,
        registry_mgr=registry_mgr,
        state_mgr=state_mgr,
        broadcast_fn=ws_hub.broadcast if ws_hub else None,
    )
    app.state.fw_mgr = _fw_mgr

    @app.get("/api/firmware/status")
    async def fw_status():
        fs = settings_mgr.get().get("firmwareSettings", {}) or {}
        return {
            "files": _fw_mgr.list_files(),
            "lanes": _fw_mgr.lane_status(),
            "progress": _fw_mgr.get_progress(),
            "espota_available": bool(__import__("server.modules.firmware_manager", fromlist=["_find_espota"])._find_espota()),
            "settings": fs,
        }

    @app.post("/api/firmware/upload")
    async def fw_upload(file: UploadFile = FastFile(...)):
        if not file.filename:
            raise HTTPException(400, "no filename")
        try:
            content = await file.read()
            result = _fw_mgr.save_upload(file.filename, content)
            logger.info("[FW] uploaded %s (%d bytes)", result["name"], result["size"])
            return {"success": True, **result}
        except ValueError as e:
            raise HTTPException(400, str(e))

    @app.delete("/api/firmware/{filename}")
    async def fw_delete(filename: str):
        if _fw_mgr.delete_file(filename):
            return {"success": True}
        raise HTTPException(404, "file not found")

    @app.post("/api/firmware/flash")
    async def fw_flash(payload: Dict[str, Any] = Body(default={})):
        lane_ids = payload.get("lane_ids") or []
        file = payload.get("file")
        password = payload.get("password", "")
        force = bool(payload.get("force", False))
        if not lane_ids or not file:
            raise HTTPException(400, "lane_ids and file required")
        try:
            lane_ids = [int(x) for x in lane_ids]
        except Exception:
            raise HTTPException(400, "lane_ids must be int[]")
        result = await _fw_mgr.start_flash(lane_ids, file, password, force=force)
        logger.info("[FW] flash request: file=%s lanes=%s result=%s", file, lane_ids, result)
        return result

    @app.post("/api/firmware/rollback")
    async def fw_rollback(payload: Dict[str, Any] = Body(default={})):
        lid = int(payload.get("lane_id") or 0)
        if not lid:
            raise HTTPException(400, "lane_id required")
        password = payload.get("password", "")
        force = bool(payload.get("force", False))
        return await _fw_mgr.start_rollback(lid, password, force=force)

    @app.post("/api/firmware/github-check")
    async def fw_gh_check():
        return await _fw_mgr.github_check()

    @app.post("/api/firmware/github-download")
    async def fw_gh_download(payload: Dict[str, Any] = Body(default={})):
        url = payload.get("download_url")
        name = payload.get("filename")
        if not url or not name:
            raise HTTPException(400, "download_url and filename required")
        return await _fw_mgr.github_download(url, name)

    @app.put("/api/firmware/settings")
    async def fw_settings(payload: Dict[str, Any] = Body(default={})):
        cur = dict(settings_mgr.get().get("firmwareSettings", {}) or {})
        cur.update(payload or {})
        settings_mgr.update({"firmwareSettings": cur})
        return {"success": True, "firmwareSettings": cur}

'''

def patch_fastapi(dry):
    rel = "server/api/fastapi_app.py"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "/api/firmware/status" in text:
        print("  = firmware endpoints уже есть")
        return 0, 1, 0
    anchor = '    @app.get("/api/version")\n'
    if anchor not in text:
        anchor = '    @app.get("/api/health")\n'
    if anchor not in text:
        print("  ! anchor not found")
        return 0, 0, 1
    text = text.replace(anchor, ENDPOINTS + anchor, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        print(f"  x syntax: {e}"); return 0, 0, 1
    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    print("  v +firmware endpoints + manager")
    return 1, 0, 0


# ═══════════════════════════════════════════════════════════════════
# 4. FirmwarePanel.tsx
# ═══════════════════════════════════════════════════════════════════
PANEL_TSX = r'''import { useState, useEffect, useCallback } from "react";

const MaterialIcon = ({ name, className }: any) => (
  <span className={`material-symbols-outlined ${className || ""}`}>{name}</span>
);

function cn(...c: any[]) { return c.filter(Boolean).join(" "); }

interface FwFile { name: string; size: number; size_human: string; mtime_iso: string; sha256: string; version: string | null; }
interface FwLane { lane_id: number; ip: string | null; ver: string | null; rssi: number | null; hb_age_sec: number | null; hb_fresh: boolean; online: boolean; game_status: string; game_time_left_min: number | null; game_in_progress: boolean; }
interface FlashProgress { state: "running" | "done" | "error"; pct?: number; log?: string; error?: string; ver?: string; file?: string; }
interface FwStatus { files: FwFile[]; lanes: FwLane[]; progress: Record<string, FlashProgress>; espota_available: boolean; settings: { otaPassword?: string; githubRepo?: string; flashWarningMinutes?: number; }; }

export function FirmwarePanel() {
  const [status, setStatus] = useState<FwStatus | null>(null);
  const [github, setGithub] = useState<any>(null);
  const [selectedFile, setSelectedFile] = useState("");
  const [selectedLanes, setSelectedLanes] = useState<number[]>([]);
  const [password, setPassword] = useState("");
  const [force, setForce] = useState(false);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState<"ok" | "err" | "info">("info");
  const [showSettings, setShowSettings] = useState(false);

  const showMsg = (t: string, type: "ok" | "err" | "info" = "info") => {
    setMsg(t); setMsgType(type);
    setTimeout(() => setMsg(""), 5000);
  };

  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/firmware/status");
      if (r.ok) {
        const j = await r.json();
        setStatus(j);
        if (!password && j.settings?.otaPassword) setPassword(j.settings.otaPassword);
      }
    } catch {}
  }, [password]);

  useEffect(() => {
    refresh();
    const isFlashing = status && Object.values(status.progress).some((p: any) => p.state === "running");
    const t = setInterval(refresh, isFlashing ? 1000 : 3000);
    return () => clearInterval(t);
  }, [refresh, status]);

  const handleUpload = async (file: File) => {
    setBusy("upload");
    try {
      const form = new FormData();
      form.append("file", file);
      const r = await fetch("/api/firmware/upload", { method: "POST", body: form });
      const j = await r.json();
      if (r.ok) { showMsg(`Загружено: ${file.name}`, "ok"); refresh(); }
      else showMsg(j.detail || j.error || "Ошибка", "err");
    } catch (e: any) { showMsg(e?.message || "Ошибка", "err"); }
    finally { setBusy(""); }
  };

  const handleFlash = async () => {
    if (!selectedFile) { showMsg("Выбери прошивку", "err"); return; }
    if (selectedLanes.length === 0) { showMsg("Выбери дорожки", "err"); return; }
    setBusy("flash");
    try {
      const r = await fetch("/api/firmware/flash", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ file: selectedFile, lane_ids: selectedLanes, password, force }),
      });
      const j = await r.json();
      if (j.started) {
        const skip = Object.keys(j.skipped || {}).length;
        showMsg(`Запущено: ${j.queued.join(", ")}${skip ? ` · пропущено: ${skip}` : ""}`, "ok");
        setSelectedLanes([]);
        refresh();
      } else {
        showMsg(j.error || "Не удалось", "err");
      }
    } catch (e: any) { showMsg(e?.message || "Ошибка", "err"); }
    finally { setBusy(""); }
  };

  const handleRollback = async (laneId: number) => {
    if (!confirm(`Откатить дорожку ${laneId} на предыдущую прошивку?`)) return;
    setBusy(`rb-${laneId}`);
    try {
      const r = await fetch("/api/firmware/rollback", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lane_id: laneId, password, force }),
      });
      const j = await r.json();
      if (j.started) { showMsg(`Rollback lane ${laneId} запущен`, "ok"); refresh(); }
      else showMsg(j.error || "Ошибка", "err");
    } catch (e: any) { showMsg(e?.message, "err"); }
    finally { setBusy(""); }
  };

  const handleDelete = async (filename: string) => {
    if (!confirm(`Удалить ${filename}?`)) return;
    try {
      const r = await fetch(`/api/firmware/${encodeURIComponent(filename)}`, { method: "DELETE" });
      if (r.ok) { showMsg(`Удалено: ${filename}`, "ok"); refresh(); }
    } catch {}
  };

  const handleGithubCheck = async () => {
    setBusy("gh-check");
    try {
      const r = await fetch("/api/firmware/github-check", { method: "POST" });
      const j = await r.json();
      if (j.ok) { setGithub(j); showMsg(`Найдено ${j.releases.length} релизов`, "ok"); }
      else showMsg(j.error || "Ошибка", "err");
    } catch (e: any) { showMsg(e?.message, "err"); }
    finally { setBusy(""); }
  };

  const handleGithubDownload = async (url: string, name: string) => {
    setBusy("gh-dl");
    try {
      const r = await fetch("/api/firmware/github-download", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ download_url: url, filename: name }),
      });
      const j = await r.json();
      if (j.ok) { showMsg(`Скачано: ${j.saved_as}`, "ok"); refresh(); }
      else showMsg(j.error, "err");
    } catch (e: any) { showMsg(e?.message, "err"); }
    finally { setBusy(""); }
  };

  const updateSettings = async (patch: any) => {
    try {
      await fetch("/api/firmware/settings", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      refresh();
    } catch {}
  };

  if (!status) return <div className="p-8 text-slate-400">Загрузка…</div>;
  const anyFlash = Object.values(status.progress).some((p: any) => p.state === "running");

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="size-12 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white flex items-center justify-center shadow-lg">
            <MaterialIcon name="system_update" className="text-2xl" />
          </div>
          <div>
            <h3 className="text-lg font-black uppercase italic tracking-tight text-slate-900">Прошивки FBox32</h3>
            <p className="text-[11px] text-slate-500">OTA-обновление · ArduinoOTA :3232 · SHA256</p>
          </div>
          <button onClick={() => setShowSettings(s => !s)} className="ml-auto px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold">
            <MaterialIcon name="settings" className="text-base" />
          </button>
        </div>

        {msg && <div className={cn("text-[11px] font-bold px-3 py-2 rounded-lg mb-3",
          msgType === "ok" ? "bg-emerald-50 text-emerald-700" :
          msgType === "err" ? "bg-rose-50 text-rose-700" : "bg-blue-50 text-blue-700"
        )}>{msg}</div>}

        {!status.espota_available && (
          <div className="bg-amber-50 border border-amber-300 text-amber-800 p-3 rounded-xl text-xs">
            ⚠️ espota.py не найден. Установи arduino-cli + ESP32 core или положи espota.py в server/modules/.
          </div>
        )}

        {showSettings && (
          <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <p className="text-[10px] font-black uppercase text-slate-500">Настройки</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <label className="flex flex-col gap-0.5 text-xs">
                <span className="text-[10px] text-slate-500">OTA password</span>
                <input type="password" value={status.settings.otaPassword ?? ""}
                  onChange={e => updateSettings({ otaPassword: e.target.value })}
                  className="px-2 py-1 rounded border border-slate-200 text-xs font-mono" />
              </label>
              <label className="flex flex-col gap-0.5 text-xs">
                <span className="text-[10px] text-slate-500">GitHub repo</span>
                <input type="text" value={status.settings.githubRepo ?? ""}
                  onChange={e => updateSettings({ githubRepo: e.target.value })}
                  placeholder="user/repo" className="px-2 py-1 rounded border border-slate-200 text-xs font-mono" />
              </label>
              <label className="flex flex-col gap-0.5 text-xs">
                <span className="text-[10px] text-slate-500">Warning мин до конца</span>
                <input type="number" min={0} max={60} value={status.settings.flashWarningMinutes ?? 5}
                  onChange={e => updateSettings({ flashWarningMinutes: Number(e.target.value) })}
                  className="px-2 py-1 rounded border border-slate-200 text-xs font-mono" />
              </label>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-black uppercase text-slate-700">📦 Прошивки ({status.files.length})</h4>
          <label className={cn("px-3 py-2 rounded-xl text-xs font-black uppercase cursor-pointer",
            busy === "upload" ? "bg-slate-300 text-white" : "bg-blue-600 text-white hover:bg-blue-700")}>
            <MaterialIcon name="upload" className="text-base mr-1" />
            {busy === "upload" ? "..." : "Загрузить .bin"}
            <input type="file" accept=".bin" className="hidden"
              onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(f); e.target.value = ""; }} />
          </label>
        </div>

        {status.files.length === 0 ? (
          <p className="text-[11px] text-slate-400 text-center py-4">
            Нет прошивок. Соберите: <code className="bg-slate-100 px-1 rounded">arduino-cli compile --fqbn esp32:esp32:esp32 fbox32/Fbox7</code>
            → получите <code className="bg-slate-100 px-1 rounded">Fbox7.ino.bin</code> → загрузите сюда.
          </p>
        ) : (
          <div className="space-y-2">
            {status.files.map(f => (
              <div key={f.name} className={cn(
                "flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer",
                selectedFile === f.name ? "border-blue-400 bg-blue-50" : "border-slate-200 hover:border-slate-300"
              )} onClick={() => setSelectedFile(f.name)}>
                <input type="radio" checked={selectedFile === f.name} onChange={() => setSelectedFile(f.name)} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-mono font-bold truncate">{f.name}</p>
                  <p className="text-[10px] text-slate-500 font-mono">
                    {f.version ? `v${f.version} · ` : ""}{f.size_human} · {new Date(f.mtime_iso).toLocaleString("ru-RU")} · sha: {f.sha256.slice(0, 12)}
                  </p>
                </div>
                <button onClick={(e) => { e.stopPropagation(); handleDelete(f.name); }}
                  className="size-8 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 flex items-center justify-center">
                  <MaterialIcon name="delete" className="text-base" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <h4 className="text-sm font-black uppercase text-slate-700">📡 Дорожки</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-[9px] uppercase text-slate-400 border-b border-slate-100">
                <th className="text-left p-2"></th>
                <th className="text-left">IP</th>
                <th className="text-left">Вер.</th>
                <th className="text-left">HB</th>
                <th className="text-left">Игра</th>
                <th className="text-left">Прогресс</th>
                <th className="text-right"></th>
              </tr>
            </thead>
            <tbody>
              {status.lanes.map(l => {
                const prog = status.progress[l.lane_id];
                const isFlashing = prog?.state === "running";
                return (
                  <tr key={l.lane_id} className={cn("border-b border-slate-100",
                    !l.online && "opacity-50", isFlashing && "bg-blue-50")}>
                    <td className="p-2">
                      <input type="checkbox" checked={selectedLanes.includes(l.lane_id)}
                        onChange={e => setSelectedLanes(s => e.target.checked ? [...s, l.lane_id] : s.filter(x => x !== l.lane_id))} />
                      <span className="ml-2 font-bold">#{l.lane_id}</span>
                    </td>
                    <td className="font-mono text-slate-600">{l.ip || "—"}</td>
                    <td className="font-mono font-bold">{l.ver ? `v${l.ver}` : "—"}</td>
                    <td>
                      {l.online ? <span className="text-emerald-600">✓ {Math.round(l.hb_age_sec ?? 0)}с</span>
                                 : <span className="text-rose-600">offline</span>}
                    </td>
                    <td>
                      {l.game_in_progress
                        ? <span className="text-amber-600">{l.game_status} · {l.game_time_left_min}м</span>
                        : <span className="text-slate-400">{l.game_status}</span>}
                    </td>
                    <td>
                      {isFlashing && <span className="text-blue-600 font-bold">{prog?.pct ?? 0}%</span>}
                      {prog?.state === "done" && <span className="text-emerald-600 font-bold">✓ v{prog.ver}</span>}
                      {prog?.state === "error" && <span className="text-rose-600 text-[10px]">{prog.error}</span>}
                    </td>
                    <td className="text-right">
                      <button onClick={() => handleRollback(l.lane_id)} disabled={!l.online || isFlashing}
                        className="text-[10px] px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 disabled:opacity-40"
                        title="Rollback">↶</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
          <input type="password" value={password} onChange={e => setPassword(e.target.value)}
            placeholder="OTA password" className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-mono" />
          <label className="flex items-center gap-2 text-[11px] font-bold cursor-pointer">
            <input type="checkbox" checked={force} onChange={e => setForce(e.target.checked)} />
            Force (даже во время игры)
          </label>
          <button onClick={handleFlash}
            disabled={busy === "flash" || !selectedFile || selectedLanes.length === 0 || anyFlash}
            className="ml-auto px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black uppercase disabled:opacity-40">
            <MaterialIcon name="bolt" className="text-base mr-1" />
            Прошить выбранные ({selectedLanes.length})
          </button>
        </div>
      </div>

      {status.settings.githubRepo && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-black uppercase text-slate-700">
              🔗 GitHub: <span className="font-mono text-xs text-slate-500">{status.settings.githubRepo}</span>
            </h4>
            <button onClick={handleGithubCheck} disabled={busy === "gh-check"}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold">
              {busy === "gh-check" ? "..." : "Проверить обновления"}
            </button>
          </div>
          {github?.ok && github.releases.slice(0, 5).map((r: any) => (
            <div key={r.tag} className="p-3 rounded-xl border border-slate-200 bg-slate-50">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-xs">{r.tag} · {r.name}</span>
                {r.prerelease && <span className="text-[9px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-black uppercase">pre</span>}
              </div>
              {r.assets.map((a: any) => (
                <div key={a.name} className="flex items-center justify-between py-1 text-xs">
                  <span className="font-mono text-slate-600">{a.name} ({(a.size/1024/1024).toFixed(2)} MB)</span>
                  <button onClick={() => handleGithubDownload(a.download_url, a.name)}
                    className="text-[10px] px-2 py-1 rounded bg-blue-100 text-blue-700 font-bold hover:bg-blue-200">
                    Скачать
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
'''

def create_panel(dry):
    rel = "src/modules/Equipment/FirmwarePanel.tsx"
    p = ROOT / rel
    if p.is_file():
        print(f"  = {rel} уже есть")
        return 0, 1, 0
    if not dry:
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(PANEL_TSX, encoding="utf-8")
    print(f"  v +{rel}")
    return 1, 0, 0


# ═══════════════════════════════════════════════════════════════════
# 5. EquipmentPanel — tab + import + render
# ═══════════════════════════════════════════════════════════════════
def patch_equipment(dry):
    rel = "src/modules/Equipment/EquipmentPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    applied = 0

    # import
    if "FirmwarePanel" not in text.split("export")[0]:
        anchor = 'import { CameraBindingModal } from "./CameraBindingModal";'
        if anchor in text:
            text = text.replace(anchor, anchor + '\nimport { FirmwarePanel } from "./FirmwarePanel";', 1)
            print("  v +import FirmwarePanel")
            applied += 1

    # tab type
    text = re.sub(
        r'useState<"overview"[^>]*>\("overview"\)',
        lambda m: m.group(0).replace('"wizard">', '"wizard" | "firmware">'),
        text, count=1
    )

    # tab button
    if '<MaterialIcon name="auto_fix_high" className="text-sm" /> Мастер' in text and '"> Прошивка' not in text:
        # Insert after wizard tab
        m = re.search(r'(<button\s+onClick=\{\(\) => setActiveSubTab\("wizard"\)\}[\s\S]*?</button>)', text)
        if m:
            new_btn = m.group(0) + '''

          <button
            onClick={() => setActiveSubTab("firmware")}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
              activeSubTab === "firmware" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
            )}
          >
            <MaterialIcon name="system_update" className="text-sm" /> Прошивка
          </button>'''
            text = text[:m.end()] + new_btn + text[m.end():]
            print("  v +tab button Прошивка")
            applied += 1

    # render block
    if 'activeSubTab === "firmware"' not in text:
        anchor = '        {activeSubTab === "timers" && ('
        if anchor in text:
            insert = '''        {activeSubTab === "firmware" && (
          <motion.div key="firmware" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <FirmwarePanel />
          </motion.div>
        )}

'''
            text = text.replace(anchor, insert + anchor, 1)
            print("  v +render block")
            applied += 1

    if applied == 0:
        print("  = уже применено")
        return 0, 1, 0
    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════
# 6. Versions
# ═══════════════════════════════════════════════════════════════════
def bump_versions(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\s*=\s*"[^"]+"', 'APP_VERSION = "5.9.0"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\s*=\s*"[^"]+"', 'SERVER_VERSION = "5.9.0"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.9.0'),
    ]:
        p = ROOT / rel
        if not p.is_file(): continue
        t = p.read_text(encoding="utf-8")
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry:
                _backup(rel); p.write_text(new, encoding="utf-8")
            print(f"  v {rel} → 5.9.0")
            applied += 1
    return (1 if applied else 0), 0, 0


def main(dry):
    print("v5.9.0: Firmware OTA module")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("firmware_manager.py",              create_fw_manager),
        ("settings_manager: defaults",       patch_settings),
        ("fastapi_app: endpoints",           patch_fastapi),
        ("FirmwarePanel.tsx",                create_panel),
        ("EquipmentPanel: tab + render",     patch_equipment),
        ("Versions → 5.9.0",                 bump_versions),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  # Сброс SW + Ctrl+Shift+R")
        print("\nПроверка:")
        print("  ls ~/.arduino15/packages/esp32/hardware/esp32/*/tools/espota.py")
        print("  # если есть — espota доступен")
        print("  /admin → Equipment → Прошивка")
        print("  Загрузить Fbox7.ino.bin → выбрать дорожку → Прошить")


if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
