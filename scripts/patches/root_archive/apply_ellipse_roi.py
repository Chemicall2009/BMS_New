#!/usr/bin/env python3
"""BoWSys - эллипс ROI + min=5 в калибровке камеры."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _r(rel): return (ROOT / rel).read_text(encoding="utf-8")
def _w(rel, t): (ROOT / rel).write_text(t, encoding="utf-8")
def _ok(m, dry): print(f"  {'~' if dry else 'v'} {m}"); return 1, 0, 0
def _skip(m): print(f"  = {m}"); return 0, 1, 0
def _fail(m): print(f"  x {m}"); return 0, 0, 1


# ═══════════════════════════════════════════════════════════════════════════
# 1. CameraCalibrationModal.tsx
# ═══════════════════════════════════════════════════════════════════════════
MODAL = "src/modules/Equipment/CameraCalibrationModal.tsx"

def patch_modal_state(dry):
    text = _r(MODAL)
    if "pinShape" in text and "pinRadiusY" in text:
        return _skip("pinShape/pinRadiusY already in state")
    old = "  const [pinRadius, setPinRadius] = useState<number>(25);"
    new = (
        "  const [pinRadius, setPinRadius] = useState<number>(25);\n"
        '  const [pinShape, setPinShape] = useState<"circle" | "ellipse">("circle");\n'
        "  const [pinRadiusY, setPinRadiusY] = useState<number>(25);"
    )
    if old not in text:
        return _fail("pinRadius state anchor not found")
    text = text.replace(old, new, 1)
    if not dry: _backup(MODAL); _w(MODAL, text)
    return _ok("state: +pinShape +pinRadiusY", dry)


def patch_modal_load(dry):
    text = _r(MODAL)
    if "data.calibration?.pin_shape" in text:
        return _skip("load pin_shape already")
    old = """        if (data.calibration?.pin_radius_px) {
          setPinRadius(Number(data.calibration.pin_radius_px));
        }"""
    new = """        if (data.calibration?.pin_radius_px) {
          setPinRadius(Number(data.calibration.pin_radius_px));
        }
        if (data.calibration?.pin_shape === "ellipse") {
          setPinShape("ellipse");
        }
        if (data.calibration?.pin_radius_ry_px) {
          setPinRadiusY(Number(data.calibration.pin_radius_ry_px));
        } else if (data.calibration?.pin_radius_px) {
          setPinRadiusY(Number(data.calibration.pin_radius_px));
        }"""
    if old not in text:
        return _fail("load pin_radius anchor not found")
    text = text.replace(old, new, 1)
    if not dry: _backup(MODAL); _w(MODAL, text)
    return _ok("load: +pin_shape +pin_radius_ry_px", dry)


def patch_modal_slider(dry):
    text = _r(MODAL)
    if 'min="5"' in text and 'Forma ROI' in text or "setPinShape(\"circle\")" in text:
        return _skip("radius slider already v2")
    old = '''                <input
                  type="range"
                  min="10"
                  max="50"
                  step="1"
                  value={pinRadius}
                  onChange={(e) => setPinRadius(parseInt(e.target.value) || 25)}
                  className="w-full accent-blue-500 cursor-pointer"
                />
                <p className="text-[10px] text-slate-400 leading-tight">
                  Стандарт для AXIS P3304: 25 px. Регулирует радиус круглой маски детектора.
                </p>'''
    new = '''                {/* Форма ROI */}
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setPinShape("circle")}
                    className={cn(
                      "flex-1 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border transition-all",
                      pinShape === "circle"
                        ? "bg-blue-600 text-white border-blue-500"
                        : "bg-slate-900 text-slate-400 border-slate-700 hover:border-slate-500"
                    )}
                  >⭕ Круг</button>
                  <button
                    onClick={() => setPinShape("ellipse")}
                    className={cn(
                      "flex-1 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border transition-all",
                      pinShape === "ellipse"
                        ? "bg-blue-600 text-white border-blue-500"
                        : "bg-slate-900 text-slate-400 border-slate-700 hover:border-slate-500"
                    )}
                  >⬭ Овал</button>
                </div>
                {/* Радиус X */}
                <div>
                  <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                    <span>{pinShape === "ellipse" ? "Радиус X (горизонт.)" : "Радиус кегли"}</span>
                    <span className="font-mono text-blue-400">{pinRadius} px</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="100"
                    step="1"
                    value={pinRadius}
                    onChange={(e) => setPinRadius(parseInt(e.target.value) || 25)}
                    className="w-full accent-blue-500 cursor-pointer"
                  />
                </div>
                {/* Радиус Y (только для овала) */}
                {pinShape === "ellipse" && (
                  <div>
                    <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                      <span>Радиус Y (вертикаль)</span>
                      <span className="font-mono text-blue-400">{pinRadiusY} px</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="150"
                      step="1"
                      value={pinRadiusY}
                      onChange={(e) => setPinRadiusY(parseInt(e.target.value) || 25)}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                  </div>
                )}
                <p className="text-[10px] text-slate-400 leading-tight">
                  {pinShape === "circle"
                    ? "Стандарт AXIS P3304: 25 px. Если камера далеко/близко — 8-50 px."
                    : "Овал — когда кегля на кадре вытянута (перспектива, угол камеры). Y обычно больше X."}
                </p>'''
    if old not in text:
        return _fail("radius slider anchor not found")
    text = text.replace(old, new, 1)
    if not dry: _backup(MODAL); _w(MODAL, text)
    return _ok("slider: min=5, +форма круг/овал, +RY", dry)


def patch_modal_marker(dry):
    text = _r(MODAL)
    if "pinRadiusY : pinRadius" in text:
        return _skip("marker radY already conditional")
    old = "                const radY = (pinRadius / natural.h) * 100;"
    new = "                const radY = ((pinShape === \"ellipse\" ? pinRadiusY : pinRadius) / natural.h) * 100;"
    if old not in text:
        return _fail("radY anchor not found")
    text = text.replace(old, new, 1)
    if not dry: _backup(MODAL); _w(MODAL, text)
    return _ok("marker: radY по pinShape", dry)


def patch_modal_info(dry):
    text = _r(MODAL)
    if "{pinShape === \"ellipse\"" in text and "RX×RY" in text:
        return _skip("bottom info already v2")
    old = "                  <span>Радиус метки: {pinRadius} px</span>"
    new = '''                  <span>Радиус метки: {pinShape === "ellipse" ? `${pinRadius}×${pinRadiusY}` : pinRadius} px</span>'''
    if old not in text:
        return _fail("bottom info anchor not found")
    text = text.replace(old, new, 1)
    if not dry: _backup(MODAL); _w(MODAL, text)
    return _ok("bottom info: RX×RY для овала", dry)


def patch_modal_save(dry):
    text = _r(MODAL)
    if "pin_shape: pinShape" in text:
        return _skip("save body already has pin_shape")
    old = """        pin_positions: pinPositions,
        pin_radius_px: pinRadius,
        resolution: [natural.w, natural.h],"""
    new = """        pin_positions: pinPositions,
        pin_radius_px: pinRadius,
        pin_shape: pinShape,
        pin_radius_ry_px: pinShape === "ellipse" ? pinRadiusY : null,
        resolution: [natural.w, natural.h],"""
    if old not in text:
        return _fail("save body anchor not found")
    text = text.replace(old, new, 1)
    if not dry: _backup(MODAL); _w(MODAL, text)
    return _ok("save: +pin_shape +pin_radius_ry_px", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 2. camera_client.py — save_calibration
# ═══════════════════════════════════════════════════════════════════════════
CAM = "server/modules/camera_client.py"

def patch_cam_save_signature(dry):
    text = _r(CAM)
    if "pin_shape" in text and "pin_radius_ry_px" in text:
        return _skip("save_calibration already has shape params")
    old = '''    def save_calibration(
        self,
        lane_id: Any,
        pin_positions: Dict[str, List[int]],
        pin_radius_px: int = 25,
        homography: Optional[str] = None,'''
    new = '''    def save_calibration(
        self,
        lane_id: Any,
        pin_positions: Dict[str, List[int]],
        pin_radius_px: int = 25,
        pin_shape: str = "circle",
        pin_radius_ry_px: Optional[int] = None,
        homography: Optional[str] = None,'''
    if old not in text:
        return _fail("save_calibration signature not found")
    text = text.replace(old, new, 1)

    # data блок
    old2 = '''        data = {
            "lane_id": f"lane{key}",
            "calibrated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "resolution": [int(resolution[0]), int(resolution[1])] if resolution else [1280, 800],
            "pin_radius_px": int(pin_radius_px),'''
    new2 = '''        _shape = pin_shape if pin_shape in ("circle", "ellipse") else "circle"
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
            "pin_radius_ry_px": _radius_ry,'''
    if old2 not in text:
        return _fail("save_calibration data block not found")
    text = text.replace(old2, new2, 1)
    if not dry: _backup(CAM); _w(CAM, text)
    return _ok("save_calibration: +pin_shape +pin_radius_ry_px", dry)


def patch_cam_detect(dry):
    text = _r(CAM)
    if 'calibration.get("pin_shape"' in text:
        return _skip("_detect_pins already has ellipse support")

    # _detect_pins — маска
    old = '''        pin_radius = int(calibration.get("pin_radius_px", 25))
        pin_radius = max(5, pin_radius)

        standing_pins: List[int] = []'''
    new = '''        pin_radius = int(calibration.get("pin_radius_px", 25))
        pin_radius = max(5, pin_radius)
        pin_shape = str(calibration.get("pin_shape", "circle")).lower()
        _ry = calibration.get("pin_radius_ry_px")
        try:
            pin_radius_ry = int(_ry) if (_ry is not None and pin_shape == "ellipse") else pin_radius
        except Exception:
            pin_radius_ry = pin_radius
        pin_radius_ry = max(5, pin_radius_ry)

        standing_pins: List[int] = []'''
    if old not in text:
        return _fail("_detect_pins radius anchor not found")
    text = text.replace(old, new, 1)

    # bbox + mask
    old2 = '''            # Bounding box for ROI
            x1 = max(0, cx - pin_radius)
            x2 = min(w, cx + pin_radius + 1)
            y1 = max(0, cy - pin_radius)
            y2 = min(h, cy + pin_radius + 1)

            roi_mask = white_mask[y1:y2, x1:x2]

            # Construct circular submask centered at (cx - x1, cy - y1)
            y_indices, x_indices = np.ogrid[: (y2 - y1), : (x2 - x1)]
            dist_sq = (x_indices - (cx - x1)) ** 2 + (y_indices - (cy - y1)) ** 2
            circle_submask = dist_sq <= (pin_radius**2)

            total_circle_pixels = int(np.sum(circle_submask))
            if total_circle_pixels == 0:
                continue

            white_circle_pixels = int(np.sum(roi_mask & circle_submask))
            ratio = white_circle_pixels / float(total_circle_pixels)'''
    new2 = '''            # Bounding box for ROI (ellipse-aware)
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
            ratio = white_circle_pixels / float(total_circle_pixels)'''
    if old2 not in text:
        return _fail("_detect_pins mask anchor not found")
    text = text.replace(old2, new2, 1)
    if not dry: _backup(CAM); _w(CAM, text)
    return _ok("_detect_pins: эллипс маска", dry)


def patch_cam_detailed(dry):
    text = _r(CAM)
    if 'pin_shape_det = str' in text:
        return _skip("detect_pins_detailed already has ellipse support")

    # В detect_pins_detailed добавить чтение shape
    old = '''        pin_positions = calibration.get("pin_positions", {})
        pin_radius = int(calibration.get("pin_radius_px", 25))
        _bp = self._brightness_params(calibration)
        stand_th, fall_th = _bp["standing"], _bp["fallen"]'''
    new = '''        pin_positions = calibration.get("pin_positions", {})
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
        stand_th, fall_th = _bp["standing"], _bp["fallen"]'''
    if old not in text:
        return _fail("detect_pins_detailed params anchor not found")
    text = text.replace(old, new, 1)

    # bbox + mask
    old2 = '''            cx, cy = int(coords[0]), int(coords[1])
            x1 = max(0, cx - pin_radius)
            x2 = min(w, cx + pin_radius + 1)
            y1 = max(0, cy - pin_radius)
            y2 = min(h, cy + pin_radius + 1)

            roi_mask = white_mask[y1:y2, x1:x2]
            y_indices, x_indices = np.ogrid[: (y2 - y1), : (x2 - x1)]
            dist_sq = (x_indices - (cx - x1)) ** 2 + (y_indices - (cy - y1)) ** 2
            circle_submask = dist_sq <= (pin_radius ** 2)

            total_circle_pixels = int(np.sum(circle_submask))
            ratio = 0.0
            if total_circle_pixels > 0:
                white_circle_pixels = int(np.sum(roi_mask & circle_submask))
                ratio = white_circle_pixels / float(total_circle_pixels)'''
    new2 = '''            cx, cy = int(coords[0]), int(coords[1])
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
                ratio = white_circle_pixels / float(total_circle_pixels)'''
    if old2 not in text:
        return _fail("detect_pins_detailed mask anchor not found")
    text = text.replace(old2, new2, 1)

    # визуализация
    old3 = '''            # Draw circle and pin number on preview
            cv2.circle(vis, (cx, cy), pin_radius, color, 2, cv2.LINE_AA)'''
    new3 = '''            # Draw pin shape and number on preview
            if pin_shape_det == "ellipse":
                cv2.ellipse(vis, (cx, cy), (pin_radius, pin_radius_ry_det), 0, 0, 360, color, 2, cv2.LINE_AA)
            else:
                cv2.circle(vis, (cx, cy), pin_radius, color, 2, cv2.LINE_AA)'''
    if old3 not in text:
        return _fail("detect_pins_detailed visual anchor not found")
    text = text.replace(old3, new3, 1)

    # label position (для эллипса нужно поднять выше)
    old4 = '''            cv2.putText(vis, label, (cx - pin_radius, cy - pin_radius - 4), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 2, cv2.LINE_AA)
            cv2.putText(vis, label, (cx - pin_radius, cy - pin_radius - 4), cv2.FONT_HERSHEY_SIMPLEX, 0.45, color, 1, cv2.LINE_AA)'''
    new4 = '''            _lbl_y = cy - (pin_radius_ry_det if pin_shape_det == "ellipse" else pin_radius) - 4
            cv2.putText(vis, label, (cx - pin_radius, _lbl_y), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 2, cv2.LINE_AA)
            cv2.putText(vis, label, (cx - pin_radius, _lbl_y), cv2.FONT_HERSHEY_SIMPLEX, 0.45, color, 1, cv2.LINE_AA)'''
    if old4 not in text:
        return _fail("detect_pins_detailed label anchor not found")
    text = text.replace(old4, new4, 1)

    if not dry: _backup(CAM); _w(CAM, text)
    return _ok("detect_pins_detailed: эллипс + визуализация", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 3. fastapi_app.py — endpoint save
# ═══════════════════════════════════════════════════════════════════════════
FA = "server/api/fastapi_app.py"

def patch_fastapi_save(dry):
    text = _r(FA)
    if "pin_shape = str(payload.get" in text:
        return _skip("save endpoint already has pin_shape")
    old = '''        pin_radius = int(payload.get("pin_radius_px", 25))
        homography = payload.get("homography")'''
    new = '''        pin_radius = int(payload.get("pin_radius_px", 25))
        pin_shape = str(payload.get("pin_shape", "circle") or "circle").lower()
        if pin_shape not in ("circle", "ellipse"):
            pin_shape = "circle"
        _ry = payload.get("pin_radius_ry_px")
        try:
            pin_radius_ry_px = int(_ry) if (_ry is not None and pin_shape == "ellipse") else None
        except Exception:
            pin_radius_ry_px = None
        homography = payload.get("homography")'''
    if old not in text:
        return _fail("save endpoint anchor 1 not found")
    text = text.replace(old, new, 1)

    old2 = '''        saved = camera_client.save_calibration(lane_id, pin_positions, pin_radius_px=pin_radius,
                                               homography=homography, standing_threshold=stand_th,
                                               fallen_threshold=fall_th, skip_geometry_check=skip_geo,
                                               brightness_profile=brightness_profile, brightness_profiles=brightness_profiles,
                                               resolution=resolution)'''
    new2 = '''        saved = camera_client.save_calibration(lane_id, pin_positions, pin_radius_px=pin_radius,
                                               pin_shape=pin_shape, pin_radius_ry_px=pin_radius_ry_px,
                                               homography=homography, standing_threshold=stand_th,
                                               fallen_threshold=fall_th, skip_geometry_check=skip_geo,
                                               brightness_profile=brightness_profile, brightness_profiles=brightness_profiles,
                                               resolution=resolution)'''
    if old2 not in text:
        return _fail("save endpoint anchor 2 not found")
    text = text.replace(old2, new2, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(FA); _w(FA, text)
    return _ok("endpoint save_calibration: +pin_shape +pin_radius_ry_px", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 4. Version bump
# ═══════════════════════════════════════════════════════════════════════════
def patch_version(dry):
    rel = "src/version.ts"
    text = _r(rel)
    if 'APP_VERSION = "5.4.0"' in text:
        return _skip("version already 5.4.0")
    for old_v in ["5.3.2", "5.3.1", "5.3.0", "5.2.0"]:
        if f'APP_VERSION = "{old_v}"' in text:
            text = text.replace(f'APP_VERSION = "{old_v}"', 'APP_VERSION = "5.4.0"', 1)
            if not dry: _backup(rel); _w(rel, text)
            return _ok(f"version.ts: {old_v} → 5.4.0", dry)
    return _skip("version.ts: неизвестная версия, пропуск")


def patch_server_version(dry):
    text = _r(FA)
    if 'SERVER_VERSION = "5.4.0"' in text:
        return _skip("SERVER_VERSION 5.4.0 already")
    m = re.search(r'SERVER_VERSION\s*=\s*"([^"]+)"', text)
    if not m:
        return _skip("SERVER_VERSION not found")
    old_v = m.group(1)
    text = text.replace(m.group(0), 'SERVER_VERSION = "5.4.0"', 1)
    if not dry: _backup(FA); _w(FA, text)
    return _ok(f"SERVER_VERSION: {old_v} → 5.4.0", dry)


# ═══════════════════════════════════════════════════════════════════════════
PATCHES = [
    ("modal: state (pinShape/pinRadiusY)",   patch_modal_state),
    ("modal: load calibration",              patch_modal_load),
    ("modal: slider min=5 + форма",          patch_modal_slider),
    ("modal: marker radY",                   patch_modal_marker),
    ("modal: bottom info RX×RY",             patch_modal_info),
    ("modal: save body",                     patch_modal_save),
    ("camera: save_calibration +shape",      patch_cam_save_signature),
    ("camera: _detect_pins эллипс",          patch_cam_detect),
    ("camera: detect_pins_detailed эллипс",  patch_cam_detailed),
    ("fastapi: endpoint save",               patch_fastapi_save),
    ("version: 5.4.0",                       patch_version),
    ("server_version: 5.4.0",                patch_server_version),
]


def cmd_apply(dry):
    print("BoWSys - эллипс ROI + min=5")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in PATCHES:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        import subprocess
        for f in ["server/api/fastapi_app.py", "server/modules/camera_client.py"]:
            r = subprocess.run([sys.executable, "-c", f"import ast; ast.parse(open('{f}').read())"],
                              cwd=str(ROOT), capture_output=True, text=True)
            print(f"  {'v' if r.returncode == 0 else 'x'} {f}: syntax")
        print(f"\nBackup: {BACKUP_DIR}")
        print(f"Otkat:  python3 {Path(__file__).name} --revert")
        print("\nDal'she:")
        print("  1. npx vite build")
        print("  2. systemctl restart bowsys")
        print("\nТест:")
        print("  /admin → Оборудование → Камеры → Дорожка 1 → Калибровка")
        print("  Слайдер радиуса: min=5, max=100")
        print("  Кнопки 'Круг' / 'Овал'")
        print("  При овале — второй слайдер RY (5-150)")
        print("  Визуализация маркеров — эллипс")
        print("  Тест распознавания → должен работать как раньше (для круга)")
    return 1 if te else 0


def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov"); return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands: print("x Net bekapov"); return 1
    latest = cands[-1]
    for fp in latest.rglob("*"):
        if not fp.is_file(): continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  <- {rel}")
    return 0


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
