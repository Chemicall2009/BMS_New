"""BoWSys Camera Client for Pin Detection (AXIS P3304).
Interface and computer vision pipeline for standing bowling pin detection.
Offline-only: Classic CV (ROI brightness thresholding & geometric pin masking) and Mock mode.
"""
import asyncio
import json
import logging
import os
import time
import base64
import urllib.request
import urllib.parse
import urllib.error
from typing import Any, Dict, List, Optional, Tuple

import cv2
import numpy as np

logger = logging.getLogger("BoWSys.Camera")


class CameraClient:
    """Client for AXIS IP camera (VAPIX HTTP snapshot) with CV pin recognition."""

    def __init__(self, config: Optional[Dict[str, Any]] = None, mode: Optional[str] = None):
        cfg = config or {}
        # Support passing camera config directly or full root config
        if "camera" in cfg and isinstance(cfg["camera"], dict):
            cfg = cfg["camera"]

        self.config = cfg
        self.enabled: bool = bool(cfg.get("enabled", True))
        _mode = str(mode or cfg.get("mode", "classic") or "classic").lower()
        # только офлайн-классический CV или mock; нейросети/онлайн отключены
        self.mode: str = _mode if _mode in ("classic", "mock") else "classic"
        if _mode not in ("classic", "mock"):
            logger.warning("[Camera] mode '%s' disabled — using classic CV (offline only)", _mode)
        # strict_detection=True — не записывать бросок при неуверенном распознавании
        self.strict_detection: bool = bool(cfg.get("strict_detection", False))
        self.axis_url: str = cfg.get("axis_url", "http://192.168.2.151/axis-cgi/jpg/image.cgi")
        self.timeout_ms: int = int(cfg.get("timeout_ms", 800))
        self.timeout_s: float = max(0.1, self.timeout_ms / 1000.0)
        self.data_dir: str = cfg.get("data_dir", "data")
        self.lanes_cfg: Dict[str, Any] = cfg.get("lanes", {})

        # Optional credentials and security
        self.username: Optional[str] = cfg.get("username")
        self.password: Optional[str] = cfg.get("password")
        self.auth_type: str = (cfg.get("auth_type") or "auto").lower()
        self.verify_ssl: bool = bool(cfg.get("verify_ssl", False))

        # In-memory calibration caches: lane_key -> dict
        self._calibrations: Dict[str, Dict[str, Any]] = {}
        self._homographies: Dict[str, np.ndarray] = {}
        self._ref_empty_cache: Dict[str, Optional[np.ndarray]] = {}
        self._ref_full_cache: Dict[str, Optional[np.ndarray]] = {}

        # Mock mode standing pins override for tests / simulations
        self._mock_standing_pins: Dict[str, Optional[List[int]]] = {}

        # Негативный кеш недоступности камеры (ускоряет калибровку/UI при отсутствии камер)
        self.camera_error_cache_sec: float = float(cfg.get("camera_error_cache_sec", 8.0))
        self._cam_fail_until: Dict[str, float] = {}
        self._cam_fail_err: Dict[str, str] = {}

        # === v5.12: camera lag fix (integrated) ===
        # Сериализация запросов + короткий кэш снимков, чтобы одновременные
        # запросы админки и ТВ не душили камеру.
        self._cam_lock = asyncio.Lock()
        self._snapshot_cache: Dict[str, Tuple[float, np.ndarray]] = {}
        self._cache_ttl: float = 0.5  # 500 мс

    def set_mock_pins(self, lane_id: Any, pins: Optional[List[int]]) -> None:
        """Helper for unit tests and simulations to force specific pin detection results."""
        key = self._canonical_lane_key(lane_id)
        self._mock_standing_pins[key] = pins

    def _http_timeout(self) -> float:
        """Таймаут HTTP-снимка. Раньше был жёсткий минимум 2.5 с — калибровка
        на сети без камер ждала по 2.5 с на каждое действие."""
        return max(0.5, min(5.0, self.timeout_s))

    def _lane_cache_key(self, lane_id: Any) -> Optional[str]:
        if lane_id is None:
            return None
        return "lane:" + self._canonical_lane_key(lane_id)

    def _camera_recently_failed(self, key: Optional[str]) -> bool:
        if not key:
            return False
        until = self._cam_fail_until.get(key, 0.0)
        return until > 0 and time.time() < until

    def _mark_camera_failed(self, key: Optional[str], err: Optional[str]) -> None:
        if not key:
            return
        self._cam_fail_until[key] = time.time() + self.camera_error_cache_sec
        self._cam_fail_err[key] = err or "Камера недоступна"

    def _mark_camera_ok(self, key: Optional[str]) -> None:
        if not key:
            return
        self._cam_fail_until.pop(key, None)
        self._cam_fail_err.pop(key, None)

    def _canonical_lane_key(self, lane_id: Any) -> str:
        """Normalizes lane_id (1, '1', 'lane1', 'LANE1') to canonical string key '1' and 'lane1'."""
        s = str(lane_id).strip().lower()
        if s.startswith("lane"):
            s = s[4:]
        return s if s else "1"

    @staticmethod
    def normalize_url(url: str) -> str:
        """Normalizes camera URLs, adding http:// and default AXIS snapshot path if bare IP."""
        if not url:
            return ""
        s = url.strip()
        if not s.startswith("http://") and not s.startswith("https://") and not s.startswith("rtsp://"):
            s = f"http://{s}"
        try:
            parsed = urllib.parse.urlparse(s)
            if not parsed.path or parsed.path == "/":
                s = urllib.parse.urljoin(s, "/axis-cgi/jpg/image.cgi")
        except Exception:
            pass
        return s

    def get_lane_url(self, lane_id: Any) -> str:
        """Resolves camera snapshot URL for the specified lane."""
        cfg = self.get_lane_config(lane_id)
        return cfg["url"]

    async def close(self) -> None:
        """Closes the underlying session if any."""
        pass

    def get_lane_config(self, lane_id: Any) -> Dict[str, Any]:
        """Resolves full camera configuration for a lane (url, username, password, auth_type, verify_ssl)."""
        key = self._canonical_lane_key(lane_id)
        lane_entry = {}
        if key in self.lanes_cfg and isinstance(self.lanes_cfg[key], dict):
            lane_entry = self.lanes_cfg[key]
        elif f"lane{key}" in self.lanes_cfg and isinstance(self.lanes_cfg[f"lane{key}"], dict):
            lane_entry = self.lanes_cfg[f"lane{key}"]

        url = lane_entry.get("url") or self.axis_url
        url = self.normalize_url(url)

        url_username = None
        url_password = None
        try:
            parsed = urllib.parse.urlparse(url)
            if parsed.username:
                url_username = parsed.username
            if parsed.password:
                url_password = parsed.password
        except Exception:
            pass

        username = lane_entry.get("username") or url_username or self.username
        password = lane_entry.get("password") or url_password or self.password
        auth_type = (lane_entry.get("auth_type") or self.config.get("auth_type") or "auto").lower()
        verify_ssl = bool(lane_entry.get("verify_ssl", self.config.get("verify_ssl", False)))

        return {
            "lane_id": key,
            "url": url,
            "username": username,
            "password": password,
            "auth_type": auth_type,
            "verify_ssl": verify_ssl
        }

    def _get_calibration_path(self, lane_id: Any) -> str:
        """Determines expected path to lane calibration file."""
        key = self._canonical_lane_key(lane_id)
        lane_entry = self.lanes_cfg.get(key) or self.lanes_cfg.get(f"lane{key}")
        if isinstance(lane_entry, dict) and lane_entry.get("calibration"):
            return lane_entry["calibration"]

        candidates = [
            os.path.join(self.data_dir, f"lane{key}_calibration.json"),
            os.path.join("data", f"lane{key}_calibration.json"),
            os.path.join("server", "data", f"lane{key}_calibration.json"),
            os.path.join(self.data_dir, f"{key}_calibration.json"),
        ]
        for c in candidates:
            if os.path.exists(c):
                return c
        return candidates[0]

    def _load_calibration(self, lane_id: Any) -> Optional[Dict[str, Any]]:
        """Loads and validates calibration JSON and associated homography matrix."""
        key = self._canonical_lane_key(lane_id)
        if key in self._calibrations:
            return self._calibrations[key]

        calib_path = self._get_calibration_path(lane_id)
        if not os.path.exists(calib_path):
            logger.debug("[Camera] Calibration file not found for lane %s: %s", lane_id, calib_path)
            return None

        try:
            with open(calib_path, "r", encoding="utf-8") as f:
                data = json.load(f)

            pin_positions = data.get("pin_positions", {})
            if len(pin_positions) != 10:
                logger.error(
                    "[Camera] Invalid calibration in %s: expected 10 pin positions, found %d",
                    calib_path,
                    len(pin_positions),
                )
                return None

            homography_rel = data.get("homography")
            if homography_rel:
                homography_candidates = [
                    os.path.join(os.path.dirname(calib_path), homography_rel),
                    os.path.join(self.data_dir, homography_rel),
                    homography_rel,
                ]
                for h_path in homography_candidates:
                    if os.path.exists(h_path):
                        try:
                            H = np.load(h_path)
                            if isinstance(H, np.ndarray) and H.shape == (3, 3):
                                self._homographies[key] = H.astype(np.float32)
                                logger.info("[Camera] Loaded homography matrix from %s", h_path)
                                break
                        except Exception as e:
                            logger.warning("[Camera] Could not load homography from %s: %s", h_path, e)

            self._calibrations[key] = data
            logger.info("[Camera] Successfully loaded calibration for lane %s from %s", lane_id, calib_path)
            return data
        except Exception as e:
            logger.error("[Camera] Error reading calibration file %s: %s", calib_path, e, exc_info=True)
            return None

    def _fetch_frame_urllib(self, cfg: Dict[str, Any], timeout: float = 3.0) -> Tuple[Optional[np.ndarray], int, Optional[str], Optional[str]]:
        """Fetches frame using urllib supporting Digest, Basic, and auto auth.
        Returns: (frame, status_code, error_message, auth_used)
        """
        url = cfg.get("url")
        username = cfg.get("username")
        password = cfg.get("password")
        auth_type = (cfg.get("auth_type") or "auto").lower()

        parsed = urllib.parse.urlparse(url)
        clean_url = url
        if parsed.username and parsed.password:
            netloc_clean = parsed.netloc.split("@")[-1]
            clean_url = urllib.parse.urlunparse((parsed.scheme, netloc_clean, parsed.path, parsed.params, parsed.query, parsed.fragment))

        try:
            password_mgr = urllib.request.HTTPPasswordMgrWithDefaultRealm()
            if username and password:
                password_mgr.add_password(None, clean_url, username, password)

            handlers = []
            auth_used = None

            if auth_type == "digest":
                handlers.append(urllib.request.HTTPDigestAuthHandler(password_mgr))
                auth_used = "digest"
            elif auth_type == "basic":
                handlers.append(urllib.request.HTTPBasicAuthHandler(password_mgr))
                auth_used = "basic"
            else:
                # "auto"
                if username and password:
                    handlers.append(urllib.request.HTTPDigestAuthHandler(password_mgr))
                    handlers.append(urllib.request.HTTPBasicAuthHandler(password_mgr))
                    auth_used = "digest"  # default preference for AXIS
                else:
                    handlers.append(urllib.request.HTTPBasicAuthHandler(password_mgr))
                    auth_used = "none"

            opener = urllib.request.build_opener(*handlers)
            req = urllib.request.Request(clean_url, headers={"User-Agent": "BoWSys-CameraClient/1.0"})

            with opener.open(req, timeout=timeout) as resp:
                data = resp.read()
                if not data:
                    return None, 200, "Empty payload from camera", None
                np_arr = np.frombuffer(data, dtype=np.uint8)
                frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
                if frame is None:
                    return None, 200, "Failed to decode JPEG frame", auth_used
                size_kb = round(len(data) / 1024.0, 1)
                logger.info("Snapshot OK for lane %s (JPEG, %s KB, %s)", cfg.get("lane_id", "1"), size_kb, auth_used or "none")
                return frame, 200, None, auth_used

        except urllib.error.HTTPError as e:
            code = e.code
            reason = e.reason
            if code == 401:
                logger.warning("Auth failed for %s (HTTP 401), auth_type=%s, user=%s", clean_url, auth_type, username or "none")
                return None, 401, "Неверный логин или пароль", None
            elif code == 403:
                logger.warning("Access forbidden for %s (HTTP 403), user=%s", clean_url, username or "none")
                return None, 403, "Доступ запрещен (проверьте права пользователя камеры)", None
            else:
                return None, code, f"HTTP {code}: {reason}", None
        except urllib.error.URLError as e:
            err_str = str(e.reason)
            logger.warning("Network error for %s: %s", clean_url, err_str)
            return None, 503, f"Камера недоступна ({err_str})", None
        except Exception as e:
            err_str = str(e)
            logger.warning("Error fetching frame for %s: %s", clean_url, err_str)
            return None, 500, err_str, None

    def _fetch_frame_rtsp(self, url: str) -> Tuple[Optional[np.ndarray], int, Optional[str], Optional[str]]:
        try:
            cap = cv2.VideoCapture(url)
            if not cap.isOpened():
                return None, 500, f"Failed to open RTSP stream at {url}", None
            ret, frame = cap.read()
            cap.release()
            if not ret or frame is None:
                return None, 500, "Failed to decode RTSP video frame", None
            return frame, 200, None, "rtsp"
        except Exception as e:
            return None, 500, f"RTSP error: {e}", None

    async def _fetch_frame_with_error(self, url: str, lane_id: Optional[Any] = None, use_cache: bool = True) -> Tuple[Optional[np.ndarray], Optional[str]]:
        cfg = self.get_lane_config(lane_id) if lane_id is not None else {"url": url, "username": self.username, "password": self.password, "auth_type": self.auth_type, "verify_ssl": self.verify_ssl}
        norm_url = self.normalize_url(cfg["url"])
        cfg["url"] = norm_url

        cache_key = self._lane_cache_key(lane_id)
        if use_cache and self._camera_recently_failed(cache_key):
            return None, self._cam_fail_err.get(cache_key)

        if norm_url.startswith("rtsp://"):
            frame, _, err, _ = await asyncio.to_thread(self._fetch_frame_rtsp, norm_url)
            if frame is None:
                self._mark_camera_failed(cache_key, err)
            else:
                self._mark_camera_ok(cache_key)
            return frame, err

        frame, status, err, _ = await asyncio.to_thread(self._fetch_frame_urllib, cfg, self._http_timeout())
        if frame is not None:
            self._mark_camera_ok(cache_key)
            return frame, None
        self._mark_camera_failed(cache_key, err)
        return None, err

    async def _fetch_frame(self, url: str) -> Optional[np.ndarray]:
        """Fetches a JPEG frame from AXIS VAPIX snapshot endpoint."""
        frame, _ = await self._fetch_frame_with_error(url)
        return frame

    async def test_lane_connection(self, lane_id: Any, temp_cfg: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Tests camera recognition and authentication for a specific lane."""
        key = self._canonical_lane_key(lane_id)
        if self.mode == "mock" and not (temp_cfg and temp_cfg.get("url")):
            standing = self._mock_standing_pins.get(key) or self._mock_standing_pins.get("*") or [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
            return {
                "success": True,
                "ok": True,
                "status": 200,
                "error": None,
                "auth_used": "mock",
                "standing_pins": standing,
                "fallen_pins": [p for p in range(1, 11) if p not in standing],
                "pin_count": len(standing),
                "elapsed_ms": 12.0,
                "lane_id": str(lane_id)
            }

        base_cfg = self.get_lane_config(lane_id)
        if temp_cfg and isinstance(temp_cfg, dict):
            if temp_cfg.get("url"):
                base_cfg["url"] = self.normalize_url(temp_cfg["url"])
            if temp_cfg.get("username") is not None:
                base_cfg["username"] = temp_cfg["username"]
            if temp_cfg.get("password") and temp_cfg["password"] != "********":
                base_cfg["password"] = temp_cfg["password"]
            if temp_cfg.get("auth_type"):
                base_cfg["auth_type"] = temp_cfg["auth_type"]
            if temp_cfg.get("verify_ssl") is not None:
                base_cfg["verify_ssl"] = bool(temp_cfg["verify_ssl"])

        url = base_cfg["url"]
        if not url:
            return {
                "success": False,
                "ok": False,
                "status": 400,
                "error": "URL камеры не задан",
                "auth_used": None,
                "standing_pins": [],
                "fallen_pins": [],
                "elapsed_ms": 0
            }

        t0 = time.perf_counter()
        frame, status, err_msg, auth_used = await asyncio.to_thread(
            self._fetch_frame_urllib, base_cfg, self._http_timeout()
        )
        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 1)

        if frame is None:
            return {
                "success": False,
                "ok": False,
                "status": status,
                "error": err_msg or f"Камера недоступна (HTTP {status})",
                "auth_used": auth_used,
                "standing_pins": [],
                "fallen_pins": [],
                "elapsed_ms": elapsed_ms
            }

        calib = self._load_calibration(lane_id)
        if calib is None:
            default_positions = {
                "1": [640, 720], "2": [560, 680], "3": [720, 680],
                "4": [480, 640], "5": [640, 640], "6": [800, 640],
                "7": [400, 600], "8": [560, 600], "9": [720, 600], "10": [880, 600]
            }
            calib = self.save_calibration(lane_id, default_positions, pin_radius_px=25)

        res = await asyncio.to_thread(self.detect_pins_detailed, frame, calib)
        res["success"] = True
        res["ok"] = True
        res["status"] = 200
        res["error"] = None
        res["auth_used"] = auth_used or "none"
        res["lane_id"] = str(lane_id)
        res["elapsed_ms"] = elapsed_ms
        return res

    def _brightness_params(self, calibration: Dict[str, Any]) -> Dict[str, float]:
        """День/UV профили: пороги яркости и классификации кегль."""
        prof = str(calibration.get("brightness_profile", "day"))
        profiles = calibration.get("brightness_profiles") or {}
        pp = profiles.get(prof) if isinstance(profiles.get(prof), dict) else {}
        return {
            "v_min": float(pp.get("v_min", calibration.get("v_min", 140))),
            "s_max": float(pp.get("s_max", calibration.get("s_max", 100))),
            "gray_min": float(pp.get("gray_min", calibration.get("gray_min", 160))),
            "standing": float(pp.get("standing_threshold", calibration.get("standing_threshold", 0.6))),
            "fallen": float(pp.get("fallen_threshold", calibration.get("fallen_threshold", 0.2))),
        }

    def _load_ref_pair(self, key: str, target_shape: Tuple[int, int]) -> Tuple[Optional[np.ndarray], Optional[np.ndarray]]:
        h, w = target_shape
        out = []
        for rtype, cache in (("empty", self._ref_empty_cache), ("full", self._ref_full_cache)):
            if key in cache:
                img = cache[key]
            else:
                p = self._reference_path(key, rtype)
                img = cv2.imread(p, cv2.IMREAD_GRAYSCALE) if os.path.exists(p) else None
                cache[key] = img
            if img is not None and (img.shape[0] != h or img.shape[1] != w):
                img = cv2.resize(img, (w, h), interpolation=cv2.INTER_AREA)
            out.append(img)
        return out[0], out[1]

    def _load_ref_empty(self, key: str, target_shape: Tuple[int, int]) -> Optional[np.ndarray]:
        if key in self._ref_empty_cache:
            ref = self._ref_empty_cache[key]
        else:
            p = self._reference_path(key, "empty")
            ref = cv2.imread(p) if os.path.exists(p) else None
            self._ref_empty_cache[key] = ref
        if ref is None:
            return None
        h, w = target_shape
        if ref.shape[0] != h or ref.shape[1] != w:
            ref = cv2.resize(ref, (w, h), interpolation=cv2.INTER_AREA)
        return ref

    def _evaluate_classic_cv_rois(self, frame: np.ndarray, calibration: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Единый классический CV-анализ белых меток кеглей в ROI на тёмном фоне.
        Используется ОДИНАКОВО и в боевой игре (_detect_pins), и в тесте админки (detect_pins_detailed).
        """
        if frame is None or frame.size == 0:
            logger.error("[Camera] Cannot detect pins on empty frame")
            return None

        key = str(calibration.get("lane_id", "1")).lower().replace("lane", "")
        H = self._homographies.get(key)
        target_res = calibration.get("resolution", [1280, 800])
        res_w, res_h = int(target_res[0]), int(target_res[1])

        if H is not None and H.shape == (3, 3):
            try:
                processed_frame = cv2.warpPerspective(frame, H, (res_w, res_h))
            except Exception as e:
                logger.error("[Camera] Perspective warp failed: %s", e)
                return None
        else:
            processed_frame = frame

        h, w = processed_frame.shape[:2]
        hsv = cv2.cvtColor(processed_frame, cv2.COLOR_BGR2HSV)
        gray = cv2.cvtColor(processed_frame, cv2.COLOR_BGR2GRAY)

        v_channel = hsv[:, :, 2]
        s_channel = hsv[:, :, 1]

        _bp = self._brightness_params(calibration)
        stand_th, fall_th = _bp["standing"], _bp["fallen"]

        # Классическая маска белой кегли на тёмном фоне + опциональное вычитание эталона пустого дека
        base_cond = ((v_channel > _bp["v_min"]) & (s_channel < _bp["s_max"])) | (gray > _bp["gray_min"])
        ref_empty = self._load_ref_empty(key, (h, w))
        if ref_empty is not None:
            ref_gray = cv2.cvtColor(ref_empty, cv2.COLOR_BGR2GRAY)
            diff_gray = cv2.absdiff(gray, ref_gray)
            # Если есть эталон пустого дека: либо яркая белая кегля с отличием от пола, либо явный контраст в UV/тени
            diff_cond = (diff_gray > 32) & ((gray > max(55.0, _bp["gray_min"] * 0.55)) | (v_channel > max(65.0, _bp["v_min"] * 0.55)))
            combined_cond = (base_cond & (diff_gray > 18)) | diff_cond
        else:
            combined_cond = base_cond
        raw_mask = combined_cond.astype(np.uint8) * 255
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
        white_mask = cv2.morphologyEx(raw_mask, cv2.MORPH_CLOSE, kernel) > 0

        pin_positions = calibration.get("pin_positions", {})
        if len(pin_positions) != 10:
            logger.error("[Camera] Detector error: pin_positions count is %d, expected 10", len(pin_positions))
            return None

        pin_radius = max(5, int(calibration.get("pin_radius_px", 25)))
        pin_shape = str(calibration.get("pin_shape", "circle")).lower()
        _ry = calibration.get("pin_radius_ry_px")
        try:
            pin_radius_ry = int(_ry) if (_ry is not None and pin_shape == "ellipse") else pin_radius
        except Exception:
            pin_radius_ry = pin_radius
        pin_radius_ry = max(5, pin_radius_ry)

        # Допуск на микровибрацию камеры/пиндека при ударе шара (±3 px по X, ±2 px по Y)
        jitter_x = int(calibration.get("roi_jitter_x_px", 3))
        jitter_y = int(calibration.get("roi_jitter_y_px", 2))

        ref_empty_g, ref_full_g = self._load_ref_pair(key, (h, w))
        use_dual_ref = (ref_empty_g is not None) and (ref_full_g is not None)
        if use_dual_ref:
            blur_cur = cv2.GaussianBlur(gray, (3, 3), 0)
            blur_emp = cv2.GaussianBlur(ref_empty_g, (3, 3), 0)
            blur_ful = cv2.GaussianBlur(ref_full_g, (3, 3), 0)

        standing_pins: List[int] = []
        fallen_pins: List[int] = []
        ratios: Dict[int, float] = {}
        statuses: Dict[int, str] = {}
        best_centers: Dict[int, Tuple[int, int]] = {}
        uncertain = False

        for pin_str_id, coords in pin_positions.items():
            try:
                pin_id = int(pin_str_id)
            except ValueError:
                continue

            cx0, cy0 = int(coords[0]), int(coords[1])
            if cx0 < 0 or cy0 < 0 or cx0 >= w or cy0 >= h:
                logger.error("[Camera] Pin %d coordinate [%d, %d] outside frame %dx%d", pin_id, cx0, cy0, w, h)
                return None

            best_ratio = -1.0
            best_cx, best_cy = cx0, cy0

            # Проверяем центральное положение и микросдвиги (0, ±jitter)
            dx_list = [0] if jitter_x <= 0 else [0, -jitter_x, jitter_x]
            dy_list = [0] if jitter_y <= 0 else [0, -jitter_y, jitter_y]
            for dy_off in dy_list:
                for dx_off in dx_list:
                    cx = max(0, min(w - 1, cx0 + dx_off))
                    cy = max(0, min(h - 1, cy0 + dy_off))
                    x1 = max(0, cx - pin_radius)
                    x2 = min(w, cx + pin_radius + 1)
                    y1 = max(0, cy - pin_radius_ry)
                    y2 = min(h, cy + pin_radius_ry + 1)

                    roi_mask = white_mask[y1:y2, x1:x2]
                    y_indices, x_indices = np.ogrid[: (y2 - y1), : (x2 - x1)]
                    dx = x_indices - (cx - x1)
                    dy = y_indices - (cy - y1)
                    if pin_shape == "ellipse":
                        dist = (dx / float(pin_radius)) ** 2 + (dy / float(pin_radius_ry)) ** 2
                        pin_submask = dist <= 1.0
                    else:
                        pin_submask = (dx ** 2 + dy ** 2) <= (pin_radius ** 2)

                    total_px = int(np.sum(pin_submask))
                    if total_px <= 0:
                        continue
                    if use_dual_ref:
                        p_cur = blur_cur[y1:y2, x1:x2][pin_submask].astype(np.float32)
                        p_emp = blur_emp[y1:y2, x1:x2][pin_submask].astype(np.float32)
                        p_ful = blur_ful[y1:y2, x1:x2][pin_submask].astype(np.float32)
                        if p_cur.ndim == 1 and p_emp.ndim == 2: p_emp = np.mean(p_emp, axis=1)
                        elif p_cur.ndim == 2 and p_emp.ndim == 1: p_cur = np.mean(p_cur, axis=1)
                        d_emp = 0.0 if p_cur.shape != p_emp.shape else float(np.mean(np.abs(p_cur.astype(np.float32) - p_emp.astype(np.float32))))
                        d_ful = float(np.mean(np.abs(p_cur - p_ful)))
                        denom = d_emp + d_ful
                        ratio = (d_emp / denom) if denom > 6.0 else 0.0
                        if ratio > best_ratio:
                            best_ratio = ratio
                            best_cx, best_cy = cx, cy
                        continue
                    white_px = int(np.sum(roi_mask & pin_submask))
                    r_val = white_px / float(total_px)
                    if r_val > best_ratio:
                        best_ratio = r_val
                        best_cx, best_cy = cx, cy

            ratio = max(0.0, best_ratio)
            ratio_round = round(ratio, 3)
            ratios[pin_id] = ratio_round
            best_centers[pin_id] = (best_cx, best_cy)

            # Единый адаптивный порог для дальних угловых кегль (7, 10, 4, 6) и в тесте, и в бою
            eff_stand_th = stand_th
            eff_fall_th = fall_th
            if pin_id in (7, 10, 4, 6):
                eff_stand_th = max(0.42, stand_th - 0.12)
                eff_fall_th = max(0.14, fall_th - 0.03)

            if ratio > eff_stand_th:
                standing_pins.append(pin_id)
                statuses[pin_id] = "standing"
            elif ratio < eff_fall_th:
                fallen_pins.append(pin_id)
                statuses[pin_id] = "fallen"
            else:
                uncertain = True
                statuses[pin_id] = "uncertain"

        standing_pins.sort()
        fallen_pins.sort()
        return {
            "processed_frame": processed_frame,
            "standing_pins": standing_pins,
            "fallen_pins": fallen_pins,
            "uncertain": uncertain,
            "ratios": ratios,
            "statuses": statuses,
            "best_centers": best_centers,
            "standing_threshold": stand_th,
            "fallen_threshold": fall_th,
            "pin_radius": pin_radius,
            "pin_radius_ry": pin_radius_ry,
            "pin_shape": pin_shape,
        }

    def _detect_pins(self, frame: np.ndarray, calibration: Dict[str, Any]) -> Optional[List[int]]:
        """Боевая детекция стоящих кеглей — строго на базе единого классического CV (_evaluate_classic_cv_rois)."""
        ev = self._evaluate_classic_cv_rois(frame, calibration)
        if ev is None:
            return None
        if ev["uncertain"]:
            logger.warning(
                "[Camera] Detector uncertain for pin positions (ratios=%s, statuses=%s)",
                ev["ratios"],
                ev["statuses"],
            )
            return None
        if len(ev["standing_pins"]) > 10:
            logger.error("[Camera] Detector returned > 10 pins (%d): %s", len(ev["standing_pins"]), ev["standing_pins"])
            return None
        logger.debug("[Camera] Pin visibility ratios: %s -> standing: %s", ev["ratios"], ev["standing_pins"])
        return ev["standing_pins"]

    async def get_standing_pins(self, lane_id: Any) -> Optional[List[int]]:
        """Main method to obtain list of currently standing pins for a lane.

        Returns:
            List[int] on success (e.g., [1, 2, ..., 10], [1, 3, 5, 7, 10], or [] for strike)
            None on failure (camera unreachable, timeout, uncertain confidence, missing calibration)
        """
        t0 = time.perf_counter()

        if not self.enabled:
            logger.info("[Camera] Camera detection disabled in config, returning None")
            return None

        key = self._canonical_lane_key(lane_id)

        # Mock mode handling
        if self.mode == "mock":
            if key in self._mock_standing_pins:
                res = self._mock_standing_pins[key]
            elif "*" in self._mock_standing_pins:
                res = self._mock_standing_pins["*"]
            else:
                # Default mock simulation
                res = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
            elapsed_ms = (time.perf_counter() - t0) * 1000.0
            logger.info("[Camera] Mock mode for lane %s returned %s (%.1f ms)", lane_id, res, elapsed_ms)
            return res

        # per-lane: можно отключить калибровку кегль (камера на несколько дорожек)
        lane_cfg = self.get_lane_config(lane_id)
        if bool(lane_cfg.get("ignore_pin_calibration")):
            logger.info("[Camera] Lane %s: pin calibration disabled by setting (ignore_pin_calibration)", lane_id)
            return None

        # Check calibration presence
        calib = self._load_calibration(lane_id)
        if calib is None:
            logger.error("[Camera] Cannot detect pins for lane %s: calibration missing or invalid", lane_id)
            return None

        url = self.get_lane_url(lane_id)
        if not url:
            logger.error("[Camera] No snapshot URL configured for lane %s", lane_id)
            return None

        # Fetch frame with lane-specific credentials (digest/basic/auto)
        frame, _ferr = await self._fetch_frame_with_error(url, lane_id=lane_id, use_cache=False)
        if frame is None:
            logger.warning("[Camera] Frame fetch failed for lane %s", lane_id)
            return None

        # Run CV detection (ошибки детектора не должны ронять обработку броска)
        try:
            standing_pins = await asyncio.to_thread(self._detect_pins, frame, calib)
        except Exception as e:
            logger.exception("[Camera] Lane %s: detector exception: %s", lane_id, e)
            standing_pins = None
        elapsed_ms = (time.perf_counter() - t0) * 1000.0

        if standing_pins is None and not self.strict_detection:
            try:
                await asyncio.sleep(0.12)
                frame2, _ = await self._fetch_frame_with_error(url, lane_id=lane_id, use_cache=False)
                if frame2 is not None:
                    det2 = await asyncio.to_thread(self._detect_pins, frame2, calib)
                    if isinstance(det2, list):
                        logger.info("[Camera] Lane %s: 2nd-frame confirm standing=%s", lane_id, det2)
                        return det2
                    frame = frame2
                detailed = await asyncio.to_thread(self.detect_pins_detailed, frame, calib)
                best = list(detailed.get("standing_pins") or [])
                _ratios = detailed.get("ratios") or {}
                _statuses = detailed.get("statuses") or {}
                _st_base = float(detailed.get("standing_threshold", 0.6))
                for _pid, _st_str in _statuses.items():
                    if _st_str == "uncertain" and float(_ratios.get(_pid, 0.0)) >= max(0.38, _st_base - 0.14):
                        if int(_pid) not in best:
                            best.append(int(_pid))
                best.sort()
                if isinstance(best, list):
                    logger.warning(
                        "[Camera] Lane %s: uncertain result -> best-effort standing=%s (ratios=%s)",
                        lane_id, best, detailed.get("ratios"))
                    return best
            except Exception as e:
                logger.warning("[Camera] Lane %s: best-effort detection failed: %s", lane_id, e)

        if standing_pins is not None:
            logger.info(
                "[Camera] Lane %s detection finished in %.1f ms: standing pins=%s",
                lane_id,
                elapsed_ms,
                standing_pins,
            )
        else:
            logger.warning(
                "[Camera] Lane %s detection failed or returned uncertain (%.1f ms)",
                lane_id,
                elapsed_ms,
            )

        return standing_pins

    async def take_snapshot(self, lane_id: Any, speed_cms: int = 0) -> Optional[List[int]]:
        """Backward-compatible alias for get_standing_pins."""
        return await self.get_standing_pins(lane_id)

    def bind_lane_url(self, lane_id: Any, url: str) -> None:
        """Binds a camera snapshot URL to a specific lane."""
        key = self._canonical_lane_key(lane_id)
        if "lanes" not in self.config:
            self.config["lanes"] = {}
        if key not in self.config["lanes"] or not isinstance(self.config["lanes"][key], dict):
            self.config["lanes"][key] = {}
        self.config["lanes"][key]["url"] = url
        self.lanes_cfg[key] = self.config["lanes"][key]
        logger.info("[Camera] Bound lane %s to camera URL: %s", lane_id, url)

    def get_calibration_data(self, lane_id: Any) -> Optional[Dict[str, Any]]:
        """Loads and returns calibration data dictionary for lane."""
        return self._load_calibration(lane_id)

    def save_calibration(
        self,
        lane_id: Any,
        pin_positions: Dict[str, List[int]],
        pin_radius_px: int = 25,
        pin_shape: str = "circle",
        pin_radius_ry_px: Optional[int] = None,
        homography: Optional[str] = None,
        standing_threshold: float = 0.6,
        fallen_threshold: float = 0.2,
        skip_geometry_check: bool = False,
        brightness_profile: str = "day",
        brightness_profiles: Optional[Dict[str, Any]] = None,
        resolution: Optional[List[int]] = None
    ) -> Dict[str, Any]:
        """Saves pin calibration to data directory and updates memory cache."""
        key = self._canonical_lane_key(lane_id)
        calib_path = self._get_calibration_path(lane_id)
        os.makedirs(os.path.dirname(os.path.abspath(calib_path)), exist_ok=True)

        existing = self._calibrations.get(key) or {}
        homography_val = homography if homography is not None else existing.get("homography", f"lane{key}_homography.npy")

        _shape = pin_shape if pin_shape in ("circle", "ellipse") else "circle"
        _radius_ry = None
        if _shape == "ellipse" and pin_radius_ry_px is not None:
            try: _radius_ry = int(pin_radius_ry_px)
            except Exception: _radius_ry = None
        data = {
            "lane_id": f"lane{key}",
            "calibrated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "resolution": [int(resolution[0]), int(resolution[1])] if resolution else [1280, 800],
            "pin_radius_px": int(pin_radius_px),
            "pin_shape": _shape,
            "pin_radius_ry_px": _radius_ry,
            "standing_threshold": float(standing_threshold),
            "fallen_threshold": float(fallen_threshold),
            "skip_geometry_check": bool(skip_geometry_check),
            "brightness_profile": brightness_profile or "day",
            "brightness_profiles": brightness_profiles or {},
            "pin_positions": {str(k): [int(v[0]), int(v[1])] for k, v in pin_positions.items()},
            "homography": homography_val
        }

        with open(calib_path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)

        if homography is None:
            self._homographies.pop(key, None)
        self._calibrations[key] = data
        logger.info("[Camera] Successfully saved calibration for lane %s to %s", lane_id, calib_path)
        return data

    # ─── Rake (sweep guard) calibration ─────────────────────────────
    def _rake_path(self, lane_id: Any) -> str:
        key = self._canonical_lane_key(lane_id)
        return os.path.join(self.data_dir, f"lane{key}_rake.json")

    def get_rake_calibration(self, lane_id: Any) -> Optional[Dict[str, Any]]:
        path = self._rake_path(lane_id)
        try:
            with open(path, "r", encoding="utf-8") as f:
                data = json.load(f)
            if isinstance(data, dict) and data.get("points"):
                return data
        except Exception:
            pass
        return None

    @staticmethod
    def _patch_stats(frame: np.ndarray, x: int, y: int, r: int):
        h, w = frame.shape[:2]
        x1, x2 = max(0, x - r), min(w, x + r + 1)
        y1, y2 = max(0, y - r), min(h, y + r + 1)
        patch = frame[y1:y2, x1:x2].reshape(-1, 3).astype("float32")
        return patch.mean(axis=0), patch.std(axis=0)

    async def save_rake_calibration(self, lane_id: Any, points: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Запоминает вид меток грабель в верхнем (нулевом) положении."""
        frame = await self.get_snapshot_image(lane_id)
        if frame is None:
            raise RuntimeError("camera frame unavailable")
        refs = []
        for p in points or []:
            try:
                x, y = int(p["x"]), int(p["y"])
            except Exception:
                continue
            r = int(p.get("r", 16))
            mean, std = self._patch_stats(frame, x, y, r)
            refs.append({"x": x, "y": y, "r": r,
                         "mean": mean.tolist(), "std": std.tolist()})
        if not refs:
            raise ValueError("points required")
        data = {"lane_id": str(lane_id), "points": refs,
                "calibrated_at": time.strftime("%Y-%m-%dT%H:%M:%S")}
        path = self._rake_path(lane_id)
        os.makedirs(self.data_dir, exist_ok=True)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        logger.info("[Camera] Rake calibration saved for lane %s (%d markers)", lane_id, len(refs))
        return data

    async def get_rake_state(self, lane_id: Any, threshold: float = 40.0) -> Dict[str, Any]:
        """Сравнивает текущий кадр с метками грабель. in_place=False → грабли в работе."""
        calib = self.get_rake_calibration(lane_id)
        if not calib:
            return {"configured": False, "in_place": True, "score": 0.0}
        frame = await self.get_snapshot_image(lane_id)
        if frame is None:
            return {"configured": True, "in_place": True, "score": 0.0, "error": "no_frame"}
        diffs = []
        for p in calib.get("points", []):
            mean, std = self._patch_stats(frame, int(p["x"]), int(p["y"]), int(p.get("r", 16)))
            ref_mean = np.array(p["mean"], dtype="float32")
            ref_std = np.array(p["std"], dtype="float32")
            d = float(np.linalg.norm(mean - ref_mean) + 0.5 * np.linalg.norm(std - ref_std))
            diffs.append(d)
        score = float(sum(diffs) / len(diffs)) if diffs else 0.0
        return {"configured": True, "in_place": score < threshold,
                "score": round(score, 1), "points": len(diffs)}

    async def capture_frame_with_meta(self, lane_id: Any) -> Tuple[Optional[np.ndarray], bool, Optional[str]]:
        """Attempts live camera fetch. If fails, returns fallback reference frame and error details."""
        url = self.get_lane_url(lane_id)
        frame, err = await self._fetch_frame_with_error(url, lane_id=lane_id)
        if frame is not None:
            return frame, True, None

        # Fallback to reference frame on disk
        key = self._canonical_lane_key(lane_id)
        ref_candidates = [
            os.path.join(self.data_dir, f"lane{key}_reference.jpg"),
            os.path.join("data", f"lane{key}_reference.jpg"),
            os.path.join("server", "data", f"lane{key}_reference.jpg"),
            os.path.join("data", "lane1_reference.jpg")
        ]
        for c in ref_candidates:
            if os.path.exists(c):
                ref_img = cv2.imread(c)
                if ref_img is not None:
                    return ref_img, False, f"Камера {url} недоступна ({err or 'таймаут'}). Отображен эталонный снимок."

        # Synthetic fallback
        calib = self._load_calibration(lane_id) or {}
        pin_positions = calib.get("pin_positions")
        try:
            from calibrate import generate_synthetic_reference
            syn = generate_synthetic_reference(pin_positions=pin_positions)
            return syn, False, f"Камера {url} недоступна ({err or 'таймаут'}). Отображен синтетический вид."
        except Exception:
            fallback = np.zeros((800, 1280, 3), dtype=np.uint8)
            return fallback, False, f"Камера {url} недоступна ({err or 'таймаут'})."

    async def get_snapshot_image(self, lane_id: Any) -> Optional[np.ndarray]:
        """Captures a snapshot image from live camera or loads reference/synthetic image.

        v5.12: кэш 500 мс + сериализация запросов к камере, чтобы одновременные
        запросы админки и ТВ не душили камеру.
        """
        key = self._canonical_lane_key(lane_id)
        now = time.time()

        # 1. Fast path: короткий кэш (попадание из кэша не берёт lock)
        cached = self._snapshot_cache.get(key)
        if cached and (now - cached[0]) < self._cache_ttl:
            return cached[1]

        # 2. Сериализация: камера обрабатывает только один запрос за раз
        async with self._cam_lock:
            cached = self._snapshot_cache.get(key)
            if cached and (time.time() - cached[0]) < self._cache_ttl:
                return cached[1]

            frame, _, _ = await self.capture_frame_with_meta(lane_id)
            if frame is not None:
                self._snapshot_cache[key] = (time.time(), frame)
            return frame

    def detect_pins_detailed(self, frame: np.ndarray, calibration: Dict[str, Any]) -> Dict[str, Any]:
        """Runs pin detection using the EXACT same classic CV ROI engine as live gameplay."""
        t0 = time.perf_counter()
        ev = self._evaluate_classic_cv_rois(frame, calibration)
        if ev is None:
            return {
                "standing_pins": [],
                "fallen_pins": [],
                "uncertain": True,
                "ratios": {},
                "statuses": {},
                "standing_threshold": float(calibration.get("standing_threshold", 0.6)),
                "fallen_threshold": float(calibration.get("fallen_threshold", 0.2)),
                "elapsed_ms": round((time.perf_counter() - t0) * 1000.0, 1),
                "annotated_image": "",
                "pin_count": 0,
            }

        vis = ev["processed_frame"].copy()
        pin_radius = ev["pin_radius"]
        pin_radius_ry_det = ev["pin_radius_ry"]
        pin_shape_det = ev["pin_shape"]
        ratios = ev["ratios"]
        statuses = ev["statuses"]
        best_centers = ev["best_centers"]

        for pin_id, (cx, cy) in best_centers.items():
            st = statuses.get(pin_id, "uncertain")
            ratio_round = ratios.get(pin_id, 0.0)
            if st == "standing":
                color = (0, 220, 50)
            elif st == "fallen":
                color = (70, 70, 220)
            else:
                color = (0, 180, 240)

            if pin_shape_det == "ellipse":
                cv2.ellipse(vis, (cx, cy), (pin_radius, pin_radius_ry_det), 0, 0, 360, color, 2, cv2.LINE_AA)
            else:
                cv2.circle(vis, (cx, cy), pin_radius, color, 2, cv2.LINE_AA)
            
            cv2.circle(vis, (cx, cy), 2, (0, 0, 255), -1, cv2.LINE_AA)
            label = f"{pin_id} ({int(ratio_round*100)}%)"
            _lbl_y = cy - (pin_radius_ry_det if pin_shape_det == "ellipse" else pin_radius) - 4
            cv2.putText(vis, label, (cx - pin_radius, _lbl_y), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 2, cv2.LINE_AA)
            cv2.putText(vis, label, (cx - pin_radius, _lbl_y), cv2.FONT_HERSHEY_SIMPLEX, 0.45, color, 1, cv2.LINE_AA)

        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 1)
        ret, buf = cv2.imencode(".jpg", vis, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
        img_b64 = f"data:image/jpeg;base64,{base64.b64encode(buf.tobytes()).decode('ascii')}" if ret else ""
        
        return {
            "standing_pins": ev["standing_pins"],
            "fallen_pins": ev["fallen_pins"],
            "uncertain": ev["uncertain"],
            "ratios": ratios,
            "statuses": statuses,
            "standing_threshold": ev["standing_threshold"],
            "fallen_threshold": ev["fallen_threshold"],
            "elapsed_ms": elapsed_ms,
            "annotated_image": img_b64,
            "pin_count": len(ev["standing_pins"]),
        }

    def _reference_path(self, lane_id: Any, ref_type: str) -> str:
        key = self._canonical_lane_key(lane_id)
        safe_type = "empty" if ref_type == "empty" else "full"
        return os.path.join(self.data_dir, f"lane{key}_ref_{safe_type}.jpg")

    async def save_reference(self, lane_id: Any, ref_type: str) -> Dict[str, Any]:
        if ref_type not in ("empty", "full"):
            return {"ok": False, "error": "ref_type must be 'empty' or 'full'"}
        url = self.get_lane_url(lane_id)
        frame, err = await self._fetch_frame_with_error(url, lane_id=lane_id, use_cache=False)
        if frame is None:
            return {"ok": False, "error": err or "Не удалось получить живой кадр с камеры"}
        path = self._reference_path(lane_id, ref_type)
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
        ok, buf = cv2.imencode(".jpg", frame, [int(cv2.IMWRITE_JPEG_QUALITY), 90])
        if not ok:
            return {"ok": False, "error": "Ошибка кодирования JPEG"}
        data = buf.tobytes()
        with open(path, "wb") as f:
            f.write(data)
        _ck = self._canonical_lane_key(lane_id); self._ref_empty_cache.pop(_ck, None); self._ref_full_cache.pop(_ck, None)
        logger.info("[Camera] Saved %s reference for lane %s -> %s (%d bytes)", ref_type, lane_id, path, len(data))
        return {"ok": True, "lane_id": str(lane_id), "ref_type": ref_type, "path": path, "size": len(data)}

    def get_reference_status(self, lane_id: Any) -> Dict[str, Any]:
        """Возвращает статус эталонов empty (0 кеглей) и full (10 кеглей)."""
        p_empty = self._reference_path(lane_id, "empty")
        p_full = self._reference_path(lane_id, "full")
        ex_empty = os.path.exists(p_empty)
        ex_full = os.path.exists(p_full)
        return {
            "lane_id": str(lane_id),
            "exists": ex_empty or ex_full,
            "empty": {"exists": ex_empty, "path": p_empty if ex_empty else None},
            "full": {"exists": ex_full, "path": p_full if ex_full else None},
        }

