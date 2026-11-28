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

        # Mock mode standing pins override for tests / simulations
        self._mock_standing_pins: Dict[str, Optional[List[int]]] = {}

        # Негативный кеш недоступности камеры (ускоряет калибровку/UI при отсутствии камер)
        self.camera_error_cache_sec: float = float(cfg.get("camera_error_cache_sec", 8.0))
        self._cam_fail_until: Dict[str, float] = {}
        self._cam_fail_err: Dict[str, str] = {}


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

    def _detect_pins(self, frame: np.ndarray, calibration: Dict[str, Any]) -> Optional[List[int]]:
        """Recognizes standing pins using classic computer vision:
        1. Homography perspective warp (if calibrated)
        2. HSV/Luminance segmentation of white pin crowns
        3. Circular ROI pin visibility ratio calculation
        4. Strict confidence boundaries (>0.6 standing, <0.2 fallen, [0.2..0.6] uncertain -> None)
        """
        if frame is None or frame.size == 0:
            logger.error("[Camera] Cannot detect pins on empty frame")
            return None

        key = str(calibration.get("lane_id", "1")).lower().replace("lane", "")
        # Apply homography if available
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

        # Color & Luminance Segmentation
        # Pins are bright white/off-white (high V, low/moderate S, high Gray intensity)
        hsv = cv2.cvtColor(processed_frame, cv2.COLOR_BGR2HSV)
        gray = cv2.cvtColor(processed_frame, cv2.COLOR_BGR2GRAY)

        v_channel = hsv[:, :, 2]
        s_channel = hsv[:, :, 1]

        _bp = self._brightness_params(calibration)
        stand_th, fall_th = _bp["standing"], _bp["fallen"]

        # White pin mask: bright value and low saturation, or strong grayscale brightness
        white_mask = ((v_channel > _bp["v_min"]) & (s_channel < _bp["s_max"])) | (gray > _bp["gray_min"])

        pin_positions = calibration.get("pin_positions", {})
        if len(pin_positions) != 10:
            logger.error("[Camera] Detector error: pin_positions count is %d, expected 10", len(pin_positions))
            return None

        pin_radius = int(calibration.get("pin_radius_px", 25))
        pin_radius = max(5, pin_radius)
        pin_shape = str(calibration.get("pin_shape", "circle")).lower()
        _ry = calibration.get("pin_radius_ry_px")
        try:
            pin_radius_ry = int(_ry) if (_ry is not None and pin_shape == "ellipse") else pin_radius
        except Exception:
            pin_radius_ry = pin_radius
        pin_radius_ry = max(5, pin_radius_ry)

        standing_pins: List[int] = []
        uncertain = False
        ratios_debug: Dict[int, float] = {}

        for pin_str_id, coords in pin_positions.items():
            try:
                pin_id = int(pin_str_id)
            except ValueError:
                continue

            cx, cy = int(coords[0]), int(coords[1])

            # Ensure coordinates are within image boundaries
            if cx < 0 or cy < 0 or cx >= w or cy >= h:
                logger.error("[Camera] Pin %d coordinate [%d, %d] outside frame %dx%d", pin_id, cx, cy, w, h)
                return None

            # Bounding box for ROI (ellipse-aware)
            x1 = max(0, cx - pin_radius)
            x2 = min(w, cx + pin_radius + 1)
            y1 = max(0, cy - pin_radius_ry)
            y2 = min(h, cy + pin_radius_ry + 1)

            roi_mask = white_mask[y1:y2, x1:x2]

            # Construct pin submask (circle or ellipse)
            y_indices, x_indices = np.ogrid[: (y2 - y1), : (x2 - x1)]
            dx = x_indices - (cx - x1)
            dy = y_indices - (cy - y1)
            if pin_shape == "ellipse":
                dist = (dx / float(pin_radius)) ** 2 + (dy / float(pin_radius_ry)) ** 2
                pin_submask = dist <= 1.0
            else:
                pin_submask = (dx ** 2 + dy ** 2) <= (pin_radius ** 2)

            total_circle_pixels = int(np.sum(pin_submask))
            if total_circle_pixels == 0:
                continue

            white_circle_pixels = int(np.sum(roi_mask & pin_submask))
            ratio = white_circle_pixels / float(total_circle_pixels)
            ratios_debug[pin_id] = round(ratio, 3)

            # FAR_PIN_ADAPTIVE_THRESHOLD_V1:
            # Дальние кегли (7, 4, 8, 2) из-за перспективы занимают меньшую площадь в ROI и хуже освещены.
            # Мягко снижаем порог стоящей кегли для дальнего левого края (7, 4), чтобы избежать ложных пропусков.
            eff_stand_th = stand_th
            eff_fall_th = fall_th
            if pin_id in (7, 4):
                eff_stand_th = max(0.38, stand_th - 0.16)
                eff_fall_th = max(0.12, fall_th - 0.04)
            elif pin_id in (8, 2, 6):
                eff_stand_th = max(0.45, stand_th - 0.10)

            if ratio > eff_stand_th:
                standing_pins.append(pin_id)
            elif ratio < eff_fall_th:
                # Pin is knocked down / absent
                pass
            else:
                uncertain = True

        if uncertain:
            logger.warning(
                "[Camera] Detector uncertain for pin positions (ratios in [0.2..0.6]): %s",
                ratios_debug,
            )
            return None

        # Sanity check: pin count must never exceed 10
        if len(standing_pins) > 10:
            logger.error("[Camera] Detector returned > 10 pins (%d): %s", len(standing_pins), standing_pins)
            return None

        standing_pins.sort()
        logger.debug("[Camera] Pin visibility ratios: %s -> standing: %s", ratios_debug, standing_pins)
        return standing_pins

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
            # Мягкий режим: берём лучшую догадку детектора, чтобы бросок не терялся
            try:
                detailed = await asyncio.to_thread(self.detect_pins_detailed, frame, calib)
                best = detailed.get("standing_pins")
                if isinstance(best, list):
                    logger.warning(
                        "[Camera] Lane %s: uncertain result → best-effort standing=%s (уверенность низкая)",
                        lane_id, best)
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
        """Captures a snapshot image from live camera or loads reference/synthetic image."""
        frame, _, _ = await self.capture_frame_with_meta(lane_id)
        return frame

    def detect_pins_detailed(self, frame: np.ndarray, calibration: Dict[str, Any]) -> Dict[str, Any]:
        """Runs pin detection and returns comprehensive debug/visualization metrics."""
        t0 = time.perf_counter()
        pin_positions = calibration.get("pin_positions", {})
        pin_radius = int(calibration.get("pin_radius_px", 25))
        pin_shape_det = str(calibration.get("pin_shape", "circle")).lower()
        _ry2 = calibration.get("pin_radius_ry_px")
        try:
            pin_radius_ry_det = int(_ry2) if (_ry2 is not None and pin_shape_det == "ellipse") else pin_radius
        except Exception:
            pin_radius_ry_det = pin_radius
        pin_radius = max(5, pin_radius)
        pin_radius_ry_det = max(5, pin_radius_ry_det)
        _bp = self._brightness_params(calibration)
        stand_th, fall_th = _bp["standing"], _bp["fallen"]

        standing_pins: List[int] = []
        fallen_pins: List[int] = []
        ratios: Dict[int, float] = {}
        statuses: Dict[int, str] = {}
        uncertain = False

        # Apply homography if present
        key = self._canonical_lane_key(calibration.get("lane_id", "1"))
        processed_frame = frame
        if key in self._homographies:
            H = self._homographies[key]
            processed_frame = cv2.warpPerspective(frame, H, (1280, 800))

        h, w = processed_frame.shape[:2]
        hsv = cv2.cvtColor(processed_frame, cv2.COLOR_BGR2HSV)
        gray = cv2.cvtColor(processed_frame, cv2.COLOR_BGR2GRAY)
        v_channel = hsv[:, :, 2]
        s_channel = hsv[:, :, 1]
        white_mask = ((v_channel > _bp["v_min"]) & (s_channel < _bp["s_max"])) | (gray > _bp["gray_min"])

        # Annotated image for UI preview
        vis = processed_frame.copy()

        for pin_str_id, coords in pin_positions.items():
            try:
                pin_id = int(pin_str_id)
            except ValueError:
                continue

            cx, cy = int(coords[0]), int(coords[1])
            x1 = max(0, cx - pin_radius)
            x2 = min(w, cx + pin_radius + 1)
            y1 = max(0, cy - pin_radius_ry_det)
            y2 = min(h, cy + pin_radius_ry_det + 1)

            roi_mask = white_mask[y1:y2, x1:x2]
            y_indices, x_indices = np.ogrid[: (y2 - y1), : (x2 - x1)]
            dx = x_indices - (cx - x1)
            dy = y_indices - (cy - y1)
            if pin_shape_det == "ellipse":
                dist = (dx / float(pin_radius)) ** 2 + (dy / float(pin_radius_ry_det)) ** 2
                pin_submask = dist <= 1.0
            else:
                pin_submask = (dx ** 2 + dy ** 2) <= (pin_radius ** 2)

            total_circle_pixels = int(np.sum(pin_submask))
            ratio = 0.0
            if total_circle_pixels > 0:
                white_circle_pixels = int(np.sum(roi_mask & pin_submask))
                ratio = white_circle_pixels / float(total_circle_pixels)

            ratio_round = round(ratio, 3)
            ratios[pin_id] = ratio_round

            if ratio > stand_th:
                standing_pins.append(pin_id)
                statuses[pin_id] = "standing"
                color = (0, 220, 50)  # Green
            elif ratio < fall_th:
                fallen_pins.append(pin_id)
                statuses[pin_id] = "fallen"
                color = (70, 70, 220)  # Red
            else:
                uncertain = True
                statuses[pin_id] = "uncertain"
                color = (0, 180, 240)  # Amber

            # Draw pin shape and number on preview
            if pin_shape_det == "ellipse":
                cv2.ellipse(vis, (cx, cy), (pin_radius, pin_radius_ry_det), 0, 0, 360, color, 2, cv2.LINE_AA)
            else:
                cv2.circle(vis, (cx, cy), pin_radius, color, 2, cv2.LINE_AA)
            cv2.circle(vis, (cx, cy), 2, (0, 0, 255), -1, cv2.LINE_AA)
            label = f"{pin_id} ({int(ratio_round*100)}%)"
            _lbl_y = cy - (pin_radius_ry_det if pin_shape_det == "ellipse" else pin_radius) - 4
            cv2.putText(vis, label, (cx - pin_radius, _lbl_y), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 2, cv2.LINE_AA)
            cv2.putText(vis, label, (cx - pin_radius, _lbl_y), cv2.FONT_HERSHEY_SIMPLEX, 0.45, color, 1, cv2.LINE_AA)

        standing_pins.sort()
        fallen_pins.sort()
        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 1)

        # Encode preview to base64 jpeg
        ret, buf = cv2.imencode(".jpg", vis, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
        img_b64 = f"data:image/jpeg;base64,{base64.b64encode(buf.tobytes()).decode('ascii')}" if ret else ""

        return {
            "standing_pins": standing_pins,
            "fallen_pins": fallen_pins,
            "uncertain": uncertain,
            "ratios": ratios,
            "statuses": statuses,
            "standing_threshold": stand_th,
            "fallen_threshold": fall_th,
            "elapsed_ms": elapsed_ms,
            "annotated_image": img_b64,
            "pin_count": len(standing_pins)
        }

    async def test_recognition(self, lane_id: Any, frame: Optional[np.ndarray] = None) -> Dict[str, Any]:
        """Performs test recognition on a lane, returning structured metrics and visual overlay."""
        calib = self._load_calibration(lane_id)
        if calib is None:
            # Create default calibration if missing
            default_positions = {
                "1": [640, 720], "2": [560, 680], "3": [720, 680],
                "4": [480, 640], "5": [640, 640], "6": [800, 640],
                "7": [400, 600], "8": [560, 600], "9": [720, 600], "10": [880, 600]
            }
            calib = self.save_calibration(lane_id, default_positions, pin_radius_px=25)

        if frame is None:
            frame = await self.get_snapshot_image(lane_id)

        if frame is None:
            return {
                "success": False,
                "error": "Failed to acquire frame from camera or local fallback",
                "standing_pins": [],
                "fallen_pins": [],
                "elapsed_ms": 0
            }

        res = await asyncio.to_thread(self.detect_pins_detailed, frame, calib)
        res["success"] = True
        res["lane_id"] = str(lane_id)
        return res

# ==== CAMERA_LAG_FIX_SAFE ====
import asyncio
import time

_orig_cam_init = CameraClient.__init__
def _patched_cam_init(self, *args, **kwargs):
    _orig_cam_init(self, *args, **kwargs)
    self._cam_lock = asyncio.Lock()
    self._snapshot_cache = {}
    self._cache_ttl = 0.5  # 500ms кэш для снимков

CameraClient.__init__ = _patched_cam_init

_orig_get_snapshot = CameraClient.get_snapshot_image
async def _patched_get_snapshot(self, lane_id):
    lane_id = str(lane_id)
    now = time.time()
    
    # 1. Проверка кэша (если админка и ТВ просят кадр одновременно)
    if lane_id in self._snapshot_cache:
        cached_ts, cached_frame = self._snapshot_cache[lane_id]
        if now - cached_ts < self._cache_ttl:
            return cached_frame

    # 2. Блокировка: камера обрабатывает только один запрос за раз
    async with self._cam_lock:
        if lane_id in self._snapshot_cache:
            cached_ts, cached_frame = self._snapshot_cache[lane_id]
            if time.time() - cached_ts < self._cache_ttl:
                return cached_frame

        # 3. Проверяем, блокирующая ли оригинальная функция
        if asyncio.iscoroutinefunction(_orig_get_snapshot):
            # Если асинхронная, просто ждём
            frame = await _orig_get_snapshot(self, lane_id)
        else:
            # Если синхронная (блокирующая), выносим в отдельный поток, чтобы не вешать Event Loop
            frame = await asyncio.to_thread(_orig_get_snapshot, self, lane_id)

        if frame is not None:
            self._snapshot_cache[lane_id] = (time.time(), frame)
        return frame

CameraClient.get_snapshot_image = _patched_get_snapshot
# ==== /CAMERA_LAG_FIX_SAFE ====

# ═══════════════════════════════════════════════════════════════════════════

# ═══════════════════════════════════════════════════════════════════════════

# ═══════════════════════════════════════════════════════════════════════════
# ==== REFERENCE_DETECTION_PATCH_V2 (MULTI-SIGNAL) ====
# Метод детекции кеглей по 4 независимым метрикам в каждом ROI:
#   1. NCC (Normalized Cross-Correlation)   — форма
#   2. Histogram similarity (Bhattacharyya) — распределение яркостей
#   3. Edge density ratio                  — «сколько контуров»
#   4. Pixel variance ratio                — «насколько разнородный»
# Каждая метрика сравнивает текущий ROI с двумя эталонами (empty/full).
# Итоговые standing_score / fallen_score сравниваются с margin.
# Если разница мала → "uncertain" (сервер сам решит).
# ═══════════════════════════════════════════════════════════════════════════
import os as _ref_os
import time as _ref_time
import logging as _ref_logging

_ref_log = _ref_logging.getLogger("BoWSys.Camera.Reference")


# ── Утилиты для метрик ─────────────────────────────────────────────────────
def _ref_ncc(a, b):
    """Normalized Cross-Correlation двух grayscale массивов одинакового размера. -1..1"""
    import numpy as _np
    a = a.astype(_np.float32).ravel()
    b = b.astype(_np.float32).ravel()
    a = a - a.mean()
    b = b - b.mean()
    da = float(_np.linalg.norm(a))
    db = float(_np.linalg.norm(b))
    if da < 1e-6 or db < 1e-6:
        return 0.0
    return float(_np.dot(a, b) / (da * db))


def _ref_hist_sim(a, b, bins=32):
    """Histogram similarity 0..1 через Bhattacharyya distance."""
    import cv2 as _cv2
    ha = _cv2.calcHist([a], [0], None, [bins], [0, 256])
    hb = _cv2.calcHist([b], [0], None, [bins], [0, 256])
    _cv2.normalize(ha, ha)
    _cv2.normalize(hb, hb)
    dist = _cv2.compareHist(ha, hb, _cv2.HISTCMP_BHATTACHARYYA)
    return max(0.0, 1.0 - float(dist))


def _ref_edge_density(a):
    """Кол-во пикселей на границах / размер ROI. 0..1"""
    import cv2 as _cv2
    e = _cv2.Canny(a, 40, 120)
    return float(e.sum()) / (255.0 * max(1, a.size))


def _ref_edge_sim(a, b):
    """Сравнение edge density двух ROI → 0..1."""
    da = _ref_edge_density(a)
    db = _ref_edge_density(b)
    if da < 1e-6 and db < 1e-6:
        return 1.0
    return min(da, db) / max(da, db, 1e-6)


def _ref_variance(a):
    """Дисперсия пикселей ROI."""
    import numpy as _np
    return float(_np.var(a.astype(_np.float32)))


def _ref_var_sim(a, b):
    """Сравнение дисперсий двух ROI → 0..1."""
    va = _ref_variance(a)
    vb = _ref_variance(b)
    if va < 1e-3 and vb < 1e-3:
        return 1.0
    return min(va, vb) / max(va, vb, 1e-3)


# ── Сам метод детекции ─────────────────────────────────────────────────────
def _ref_reference_path(self, lane_id, ref_type):
    key = self._canonical_lane_key(lane_id)
    return f"data/lane{key}_ref_{ref_type}.jpg"


async def _ref_save_reference(self, lane_id, ref_type):
    if ref_type not in ("empty", "full"):
        return {"ok": False, "error": "ref_type must be 'empty' or 'full'"}
    frame, is_live, err = await self.capture_frame_with_meta(lane_id)
    if frame is None:
        return {"ok": False, "error": err or "no frame captured", "is_live": is_live}
    path = _ref_reference_path(self, lane_id, ref_type)
    _ref_os.makedirs(_ref_os.path.dirname(path) or ".", exist_ok=True)
    import cv2 as _cv2
    _cv2.imwrite(path, frame)
    st = _ref_os.stat(path)
    return {
        "ok": True, "path": path, "ref_type": ref_type,
        "ts": _ref_time.time(), "is_live": is_live,
        "resolution": f"{frame.shape[1]}x{frame.shape[0]}",
        "size": st.st_size,
    }


def _ref_get_status(self, lane_id):
    out = {}
    for rt in ("empty", "full"):
        path = _ref_reference_path(self, lane_id, rt)
        if _ref_os.path.exists(path):
            st = _ref_os.stat(path)
            out[rt] = {"exists": True, "ts": st.st_mtime, "size": st.st_size}
        else:
            out[rt] = {"exists": False}
    return out


def _ref_load_image(self, lane_id, ref_type):
    path = _ref_reference_path(self, lane_id, ref_type)
    if not _ref_os.path.exists(path):
        return None
    import cv2 as _cv2
    return _cv2.imread(path)


def _ref_detect_via_reference(self, frame, calibration):
    """Multi-signal detection per ROI. Возвращает {available, pins, statuses, scores}."""
    import cv2 as _cv2
    import numpy as _np

    lane_key = calibration.get("_lane_id")
    if not lane_key:
        return {"available": False, "reason": "no lane id"}

    ref_empty = _ref_load_image(self, lane_key, "empty")
    ref_full = _ref_load_image(self, lane_key, "full")
    if ref_empty is None or ref_full is None:
        return {"available": False, "reason": "references not saved"}

    h, w = frame.shape[:2]
    if ref_empty.shape[:2] != (h, w):
        ref_empty = _cv2.resize(ref_empty, (w, h), interpolation=_cv2.INTER_AREA)
    if ref_full.shape[:2] != (h, w):
        ref_full = _cv2.resize(ref_full, (w, h), interpolation=_cv2.INTER_AREA)

    gray_cur = _cv2.cvtColor(frame, _cv2.COLOR_BGR2GRAY)
    gray_empty = _cv2.cvtColor(ref_empty, _cv2.COLOR_BGR2GRAY)
    gray_full = _cv2.cvtColor(ref_full, _cv2.COLOR_BGR2GRAY)

    pin_positions = calibration.get("pin_positions") or {}
    pin_r = int(calibration.get("pin_radius_px", 25))
    pin_shape = calibration.get("pin_shape", "circle")
    ry = int(calibration.get("pin_radius_ry_px") or pin_r)

    # Настройки весов (можно переопределять через calibration JSON)
    W_NCC  = float(calibration.get("ms_w_ncc",  0.40))
    W_HIST = float(calibration.get("ms_w_hist", 0.25))
    W_EDGE = float(calibration.get("ms_w_edge", 0.20))
    W_VAR  = float(calibration.get("ms_w_var",  0.15))
    W_SUM = W_NCC + W_HIST + W_EDGE + W_VAR
    if W_SUM <= 0:
        W_NCC, W_HIST, W_EDGE, W_VAR, W_SUM = 0.40, 0.25, 0.20, 0.15, 1.0

    MIN_SCORE = float(calibration.get("ms_min_score", 0.55))   # ниже этого — uncertain
    MARGIN    = float(calibration.get("ms_margin",    0.10))   # разница между "стоит" и "сбита"

    statuses = {}
    scores_dbg = {}

    for pin_id_str, xy in pin_positions.items():
        try:
            pin_id = int(pin_id_str)
            x, y = int(xy[0]), int(xy[1])
        except (ValueError, IndexError, TypeError):
            continue

        y0, y1 = max(0, y - ry), min(h, y + ry)
        x0, x1 = max(0, x - pin_r), min(w, x + pin_r)
        if y0 >= y1 or x0 >= x1:
            statuses[pin_id] = "uncertain"
            continue

        roi_cur = gray_cur[y0:y1, x0:x1]
        roi_empty = gray_empty[y0:y1, x0:x1]
        roi_full = gray_full[y0:y1, x0:x1]

        # Маска (круг или эллипс) — чтобы не учитывать края ROI (там может быть фон)
        cy, cx = (y1 - y0) // 2, (x1 - x0) // 2
        yy, xx = _np.ogrid[:y1 - y0, :x1 - x0]
        if pin_shape == "ellipse":
            mask = ((xx - cx)**2 / max(1, pin_r*pin_r)) + ((yy - cy)**2 / max(1, ry*ry)) <= 1
        else:
            mask = (xx - cx)**2 + (yy - cy)**2 <= pin_r * pin_r
        if not mask.any():
            statuses[pin_id] = "uncertain"
            continue

        # Применяем маску: заменяем «за пределами» на средний цвет ROI,
        # чтобы NCC/hist/variance не учитывали фон вокруг кегли.
        fill_cur = int(_np.mean(roi_cur[mask]))
        fill_empty = int(_np.mean(roi_empty[mask]))
        fill_full = int(_np.mean(roi_full[mask]))
        roi_cur_m   = roi_cur.copy();   roi_cur_m[~mask]   = fill_cur
        roi_empty_m = roi_empty.copy(); roi_empty_m[~mask] = fill_empty
        roi_full_m  = roi_full.copy();  roi_full_m[~mask]  = fill_full

        # ── 4 метрики: сравнение с full (кегля стоит) ──
        ncc_full  = _ref_ncc(roi_cur_m, roi_full_m)
        hist_full = _ref_hist_sim(roi_cur_m, roi_full_m)
        edge_full = _ref_edge_sim(roi_cur_m, roi_full_m)
        var_full  = _ref_var_sim(roi_cur_m, roi_full_m)
        # ── 4 метрики: сравнение с empty (кегля сбита) ──
        ncc_empty  = _ref_ncc(roi_cur_m, roi_empty_m)
        hist_empty = _ref_hist_sim(roi_cur_m, roi_empty_m)
        edge_empty = _ref_edge_sim(roi_cur_m, roi_empty_m)
        var_empty  = _ref_var_sim(roi_cur_m, roi_empty_m)

        # NCC в диапазоне -1..1, отображаем в 0..1 (отрицательные = 0)
        ncc_full01  = max(0.0, ncc_full)
        ncc_empty01 = max(0.0, ncc_empty)

        standing_score = (
            (W_NCC  * ncc_full01
             + W_HIST * hist_full
             + W_EDGE * edge_full
             + W_VAR  * var_full) / W_SUM
        )
        fallen_score = (
            (W_NCC  * ncc_empty01
             + W_HIST * hist_empty
             + W_EDGE * edge_empty
             + W_VAR  * var_empty) / W_SUM
        )

        scores_dbg[pin_id] = {
            "standing": round(standing_score, 3),
            "fallen":   round(fallen_score, 3),
            "ncc_full":   round(ncc_full01, 3),
            "ncc_empty":  round(ncc_empty01, 3),
            "hist_full":  round(hist_full, 3),
            "hist_empty": round(hist_empty, 3),
            "edge_full":  round(edge_full, 3),
            "edge_empty": round(edge_empty, 3),
            "var_full":   round(var_full, 3),
            "var_empty":  round(var_empty, 3),
        }

        # ── Решение с margin ──
        if (standing_score > fallen_score + MARGIN) and (standing_score >= MIN_SCORE):
            statuses[pin_id] = "standing"
        elif (fallen_score > standing_score + MARGIN) and (fallen_score >= MIN_SCORE):
            statuses[pin_id] = "fallen"
        else:
            statuses[pin_id] = "uncertain"

    standing_pins = sorted([pid for pid, s in statuses.items() if s == "standing"])
    total_conf = sum(scores_dbg[pid]["standing"] for pid in standing_pins)
    avg_conf = round(total_conf / max(1, len(standing_pins)), 3)

    return {
        "available": True,
        "pins": standing_pins,
        "statuses": statuses,
        "confidence": avg_conf,
        "scores": scores_dbg,   # для отладки /api/camera/{lane}/test
    }


# ── Прикрепляем методы к классу ────────────────────────────────────────────
CameraClient._reference_path = _ref_reference_path
CameraClient.save_reference = _ref_save_reference
CameraClient.get_reference_status = _ref_get_status
CameraClient._load_reference_image = _ref_load_image
CameraClient._detect_pins_via_reference = _ref_detect_via_reference


# ── Патчим _detect_pins: reference → fallback на пороги ────────────────────
_orig_detect_pins = CameraClient._detect_pins


def _patched_detect_pins(self, frame, calibration):
    lane_id = getattr(self, "_current_lane_id_for_detection", None)
    if lane_id is not None:
        try:
            cal = dict(calibration or {})
            cal["_lane_id"] = lane_id
            res = _ref_detect_via_reference(self, frame, cal)
            if res.get("available"):
                # Логируем результат для отладки (info, чтобы попало в journalctl)
                _ref_log.info(
                    "[MultiSignal] lane=%s pins=%s uncertain=%d confidence=%s",
                    lane_id, res.get("pins", []),
                    sum(1 for s in res.get("statuses", {}).values() if s == "uncertain"),
                    res.get("confidence"),
                )
                return res.get("pins")
        except Exception as _e:
            _ref_log.warning("[MultiSignal] detect failed: %s", _e)
    return _orig_detect_pins(self, frame, calibration)


# DISABLED (v5.12.x) — игра использует threshold detection (= как в тесте).
# Reference detection оставлен в _ref_detect_via_reference, но НЕ подключён.
# Чтобы вернуть: раскомментировать строку ниже.
#CameraClient._detect_pins = _patched_detect_pins


# ── Патчим get_standing_pins: выставляем lane_id для _detect_pins ──────────
_orig_get_standing_pins = CameraClient.get_standing_pins


async def _patched_get_standing_pins(self, lane_id):
    self._current_lane_id_for_detection = lane_id
    try:
        return await _orig_get_standing_pins(self, lane_id)
    finally:
        self._current_lane_id_for_detection = None


# DISABLED (v5.12.x) — не нужен без reference detection.
#CameraClient.get_standing_pins = _patched_get_standing_pins

_ref_log.info("Reference detection v2 (multi-signal) monkey-patch installed")
# ==== /REFERENCE_DETECTION_PATCH_V2 (MULTI-SIGNAL) ====
