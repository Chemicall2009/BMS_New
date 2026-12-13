"""Ads manager for TV panel. See docs/ads/AD_SPEC.md."""
import json, os, time, uuid, logging
from pathlib import Path
from typing import Any, Dict, List, Optional

logger = logging.getLogger(__name__)
ADS_DIR = Path("data/ads")
ADS_INDEX = ADS_DIR / "ads.json"
MAX_FILE_MB = 150

def detect_format(data: bytes) -> Optional[Dict[str, str]]:
    if len(data) < 12:
        return None
    if data[:4] == b"GIF8":
        return {"ext": "gif", "mime": "image/gif", "kind": "image"}
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return {"ext": "png", "mime": "image/png", "kind": "image"}
    if data[:3] == b"\xff\xd8\xff":
        return {"ext": "jpg", "mime": "image/jpeg", "kind": "image"}
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return {"ext": "webp", "mime": "image/webp", "kind": "image"}
    if data[:4] == b"RIFF" and data[8:12] == b"AVI ":
        return {"ext": "avi", "mime": "video/x-msvideo", "kind": "video"}
    if data[:4] == b"\x1a\x45\xdf\xa3":
        return {"ext": "webm", "mime": "video/webm", "kind": "video"}
    if data[4:8] == b"ftyp":
        return {"ext": "mp4", "mime": "video/mp4", "kind": "video"}
    return None

def _probe_video_duration(path: Path) -> Optional[float]:
    import shutil, subprocess
    ffprobe = shutil.which("ffprobe")
    if not ffprobe:
        return None
    try:
        out = subprocess.check_output(
            [ffprobe, "-v", "error", "-show_entries", "format=duration",
             "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
            timeout=15, stderr=subprocess.DEVNULL
        ).decode("utf-8", errors="ignore").strip()
        val = float(out)
        if 1.0 <= val <= 600.0:
            return round(val, 1)
    except Exception:
        pass
    return None

def _transcode_avi_to_mp4(src_avi: Path, dst_mp4: Path) -> bool:
    import shutil, subprocess
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        return False
    try:
        subprocess.run(
            [ffmpeg, "-y", "-i", str(src_avi),
             "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p",
             "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", str(dst_mp4)],
            check=True, timeout=180, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
        )
        return dst_mp4.is_file() and dst_mp4.stat().st_size > 1024
    except Exception as e:
        logger.warning("[Ads] ffmpeg AVI->MP4 failed: %s", e)
        return False

class AdsManager:
    def __init__(self):
        ADS_DIR.mkdir(parents=True, exist_ok=True)
        self._data: Dict[str, Any] = {"version": 1, "ads": []}
        self._load()

    def _load(self):
        if ADS_INDEX.is_file():
            try:
                self._data = json.loads(ADS_INDEX.read_text(encoding="utf-8"))
                logger.info("[Ads] loaded %d ads", len(self._data.get("ads", [])))
            except Exception as e:
                logger.warning("[Ads] load failed: %s", e)

    def _save(self):
        try:
            ADS_DIR.mkdir(parents=True, exist_ok=True)
            tmp = ADS_INDEX.with_suffix(".tmp")
            tmp.write_text(json.dumps(self._data, indent=2, ensure_ascii=False), encoding="utf-8")
            os.replace(tmp, ADS_INDEX)
        except Exception as e:
            logger.error("[Ads] save failed: %s", e)

    def list(self) -> List[Dict[str, Any]]:
        ads = sorted(self._data.get("ads", []),
                     key=lambda a: (a.get("priority", 999), a.get("created_at", 0)))
        out = []
        for a in ads:
            d = dict(a)
            d["url"] = f"/api/ads/{d['id']}/file" if d.get("filename") else None
            if d.get("ad_type") == "html":
                d["raw_url"] = f"/api/ads/{d['id']}/raw"
            out.append(d)
        return out

    def get(self, ad_id: str) -> Optional[Dict[str, Any]]:
        for a in self._data.get("ads", []):
            if a.get("id") == ad_id:
                return a
        return None

    def add_video(self, name: str, data: bytes, duration_sec: float = 10,
                  target: str = "both") -> Dict[str, Any]:
        if len(data) > MAX_FILE_MB * 1024 * 1024:
            raise ValueError(f"Файл больше {MAX_FILE_MB} МБ")
        fmt = detect_format(data)
        if not fmt:
            raise ValueError("Формат не поддерживается: MP4, AVI, WebM, GIF, PNG, JPEG, WebP")
        ad_id = f"ad_{int(time.time())}_{uuid.uuid4().hex[:6]}"
        filename = f"{ad_id}.{fmt['ext']}"
        file_path = ADS_DIR / filename
        file_path.write_bytes(data)

        # Браузеры и ТВ-приставки не играют .avi напрямую — перекодируем AVI в H.264 MP4
        if fmt["ext"] == "avi":
            mp4_name = f"{ad_id}.mp4"
            mp4_path = ADS_DIR / mp4_name
            if _transcode_avi_to_mp4(file_path, mp4_path):
                try: file_path.unlink()
                except Exception: pass
                filename = mp4_name
                file_path = mp4_path
                fmt = {"ext": "mp4", "mime": "video/mp4", "kind": "video"}
            else:
                try: file_path.unlink()
                except Exception: pass
                raise ValueError("Для загрузки AVI требуется ffmpeg на сервере (sudo pacman -S ffmpeg) или сконвертируйте файл в MP4")

        if fmt["kind"] == "video":
            probed = _probe_video_duration(file_path)
            if probed:
                duration_sec = probed
        data_size = file_path.stat().st_size
        ad = {
            "id": ad_id, "name": name or "Реклама", "ad_type": "video",
            "filename": filename, "mime": fmt["mime"], "kind": fmt["kind"],
            "size": data_size, "duration_sec": float(duration_sec),
            "priority": len(self._data.get("ads", [])) + 1,
            "enabled": True, "target": target,
            "schedule": {"from": "00:00", "to": "23:59", "days": [1,2,3,4,5,6,7]},
            "css_template": None,
            "created_at": time.time(), "updated_at": time.time(),
        }
        self._data.setdefault("ads", []).append(ad)
        self._save()
        return ad

    def add_css(self, name: str, template: str, params: Dict[str, Any],
                duration_sec: float = 8, target: str = "both") -> Dict[str, Any]:
        if not template:
            raise ValueError("template required")
        ad_id = f"ad_{int(time.time())}_{uuid.uuid4().hex[:6]}"
        ad = {
            "id": ad_id, "name": name or f"CSS: {template}",
            "ad_type": "css_template", "filename": None,
            "mime": "application/json", "kind": "css", "size": 0,
            "duration_sec": float(duration_sec),
            "priority": len(self._data.get("ads", [])) + 1,
            "enabled": True, "target": target,
            "schedule": {"from": "00:00", "to": "23:59", "days": [1,2,3,4,5,6,7]},
            "css_template": {"template": template, "params": params or {}},
            "created_at": time.time(), "updated_at": time.time(),
        }
        self._data.setdefault("ads", []).append(ad)
        self._save()
        return ad

    def add_html(self, name: str, html: str, duration_sec: float = 10,
                 target: str = "both") -> Dict[str, Any]:
        if not html or not html.strip():
            raise ValueError("HTML пустой")
        ad_id = f"ad_{int(time.time())}_{uuid.uuid4().hex[:6]}"
        filename = f"{ad_id}.html"
        (ADS_DIR / filename).write_text(html, encoding="utf-8")
        ad = {
            "id": ad_id, "name": name or "HTML Ad", "ad_type": "html",
            "filename": filename, "mime": "text/html", "kind": "html",
            "size": len(html.encode("utf-8")), "duration_sec": float(duration_sec),
            "priority": len(self._data.get("ads", [])) + 1,
            "enabled": True, "target": target,
            "schedule": {"from": "00:00", "to": "23:59", "days": [1,2,3,4,5,6,7]},
            "css_template": None,
            "created_at": time.time(), "updated_at": time.time(),
        }
        self._data.setdefault("ads", []).append(ad)
        self._save()
        return ad

    def delete(self, ad_id: str) -> bool:
        ads = self._data.get("ads", [])
        for i, a in enumerate(ads):
            if a.get("id") == ad_id:
                fn = a.get("filename")
                if fn:
                    try: (ADS_DIR / fn).unlink()
                    except Exception: pass
                ads.pop(i)
                self._save()
                return True
        return False

    def update(self, ad_id: str, patch: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        for a in self._data.get("ads", []):
            if a.get("id") == ad_id:
                allowed = {"name", "enabled", "priority", "target", "duration_sec"}
                for k, v in (patch or {}).items():
                    if k in allowed: a[k] = v
                _new_html = (patch or {}).get("html")
                if _new_html and a.get("ad_type") == "html":
                    _fn = a.get("filename")
                    if _fn:
                        try:
                            (ADS_DIR / _fn).write_text(str(_new_html), encoding="utf-8")
                            a["size"] = len(str(_new_html).encode("utf-8"))
                        except Exception as e:
                            logger.warning("[Ads] html update failed: %s", e)
                a["updated_at"] = time.time()
                self._save()
                return a
        return None

    def reorder(self, order: List[str]) -> bool:
        ads = self._data.get("ads", [])
        by_id = {a["id"]: a for a in ads}
        new_list = []
        for i, aid in enumerate(order):
            if aid in by_id:
                a = by_id.pop(aid)
                a["priority"] = i + 1
                new_list.append(a)
        _base = len(new_list)
        for i, a in enumerate(by_id.values()):
            a["priority"] = _base + i + 1
            new_list.append(a)
        self._data["ads"] = new_list
        self._save()
        return True

    def get_file_path(self, ad_id: str) -> Optional[Path]:
        a = self.get(ad_id)
        if not a: return None
        fn = a.get("filename")
        if not fn: return None
        p = ADS_DIR / fn
        return p if p.is_file() else None

ads_mgr = AdsManager()
