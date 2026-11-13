#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

CC="server/modules/camera_client.py"
[[ -f "$CC" ]] || fail "$CC not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/multi-signal-$TS"
mkdir -p "$BACKUP/server/modules"
cp "$CC" "$BACKUP/server/modules/"
log "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════════════════════
# ШАГ 1: Удаляем старый v1 patch (всё, что после маркера)
# ═══════════════════════════════════════════════════════════════════════════
log "Removing old reference patch (v1)..."
python3 <<'PY'
import pathlib
p = pathlib.Path("server/modules/camera_client.py")
src = p.read_text()
marker = "# ==== REFERENCE_DETECTION_PATCH_V1 ===="
idx = src.find(marker)
if idx > 0:
    src = src[:idx].rstrip() + "\n"
    p.write_text(src)
    print("  [OK] Old v1 patch removed")
else:
    print("  [skip] No v1 patch found")
PY

if ! python3 -m py_compile "$CC" 2>/tmp/e; then
    cat /tmp/e
    cp "$BACKUP/server/modules/camera_client.py" "$CC"
    fail "camera_client broken after strip"
fi
log "[OK] camera_client.py compiles (clean)"

# ═══════════════════════════════════════════════════════════════════════════
# ШАГ 2: Добавляем v2 с multi-signal детекцией
# ═══════════════════════════════════════════════════════════════════════════
log "Appending multi-signal patch (v2)..."
cat >> "$CC" <<'PYEOF'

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


CameraClient._detect_pins = _patched_detect_pins


# ── Патчим get_standing_pins: выставляем lane_id для _detect_pins ──────────
_orig_get_standing_pins = CameraClient.get_standing_pins


async def _patched_get_standing_pins(self, lane_id):
    self._current_lane_id_for_detection = lane_id
    try:
        return await _orig_get_standing_pins(self, lane_id)
    finally:
        self._current_lane_id_for_detection = None


CameraClient.get_standing_pins = _patched_get_standing_pins

_ref_log.info("Reference detection v2 (multi-signal) monkey-patch installed")
# ==== /REFERENCE_DETECTION_PATCH_V2 (MULTI-SIGNAL) ====
PYEOF

log "Checking syntax..."
if ! python3 -m py_compile "$CC" 2>/tmp/e; then
    log "[FAIL] Syntax error:"; cat /tmp/e
    cp "$BACKUP/server/modules/camera_client.py" "$CC"
    fail "camera_client broken"
fi
log "[OK] camera_client.py compiles"

# Проверки
echo ""
echo "═══════════ ПРОВЕРКИ ═══════════"
echo -n "  marker V2:               "; grep -c "REFERENCE_DETECTION_PATCH_V2" "$CC" || echo 0
echo -n "  _ref_ncc:                "; grep -c "def _ref_ncc" "$CC" || echo 0
echo -n "  multi-signal log:        "; grep -c "MultiSignal" "$CC" || echo 0
echo ""

# ═══════════════════════════════════════════════════════════════════════════
# ШАГ 3: Restart + Test
# ═══════════════════════════════════════════════════════════════════════════
log "Restarting server..."
sudo systemctl restart bowsys
sleep 4
if ! systemctl is-active --quiet bowsys; then
    log "[FAIL] Server crashed:"; journalctl -u bowsys -n 20 --no-pager | tail -20
    cp "$BACKUP/server/modules/camera_client.py" "$CC"
    sudo systemctl restart bowsys
    fail "Restored"
fi
log "[OK] Server active"

echo ""
echo "═══════════ ФИНАЛЬНЫЙ ТЕСТ ═══════════"
echo -n "GET /api/camera/1/reference_status → "
curl -s -w " [HTTP %{http_code}]" http://127.0.0.1:3000/api/camera/1/reference_status
echo ""
echo ""

cat <<EOF

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DONE. Multi-signal detection installed.

КАК РАБОТАЕТ:
  Каждая кегля в каждом ROI сравнивается с двумя эталонами
  (empty=сбита, full=стоит) по 4 независимым метрикам:

    1. NCC (форма)        — вес 40%
    2. Histogram (яркость)— вес 25%
    3. Edge density (контуры) — вес 20%
    4. Variance (текстура)— вес 15%

  standing_score и fallen_score сравниваются с margin (0.10).
  Если разница мала → "uncertain" (сервер примет решение как раньше).

  Сильные стороны:
  • NCC игнорирует абсолютную яркость → смена света не ломает детекцию.
  • Histogram ловит "кегля повернулась" (распределение меняется).
  • Edge density отличает "пол" (мало контуров) от "кегля" (много).
  • Variance ловит "разнородность" ROI (кегля = высокая, пол = низкая).

НАСТРОЙКИ (можно менять в data/laneN_calibration.json):
  "ms_w_ncc":  0.40   — вес NCC
  "ms_w_hist": 0.25   — вес histogram
  "ms_w_edge": 0.20   — вес edge density
  "ms_w_var":  0.15   — вес variance
  "ms_min_score": 0.55 — минимум для standing/fallen
  "ms_margin":   0.10  — разница между "стоит" и "сбита"

ПРОВЕРКА РАБОТОСПОСОБНОСТИ:
  1. Убедись, что эталоны сохранены (data/lane1_ref_empty.jpg / _full.jpg).
  2. Сделай бросок.
  3. В логах ищи строки:
       journalctl -u bowsys -n 20 --no-pager | grep MultiSignal
     Пример:
       [MultiSignal] lane=1 pins=[1,2,3,4,5,6,8,9,10] uncertain=0 confidence=0.87
     Это означает: 9 кеглей стоят, нет uncertain, средняя уверенность 87%.
  4. Если много "uncertain" → крути веса / margin.

ТОНКАЯ НАСТРОЙКА:
  • Ложные "сбита" при стоящих кеглях:
      → уменьши ms_margin до 0.05
      → уменьши ms_min_score до 0.50
  • Ложные "стоит" при тенях:
      → увеличь ms_margin до 0.15
      → увеличь ms_min_score до 0.60
  • Свет мигает и ломает NCC:
      → увеличь ms_w_hist и ms_w_edge, уменьши ms_w_ncc
      → например: ms_w_ncc=0.30, ms_w_hist=0.30, ms_w_edge=0.25, ms_w_var=0.15

Если после запуска всё сломалось — /api/camera/1/reference_status вернёт
не 200, а что-то другое. В этом случае:

  cp _patch_backups/multi-signal-*/server/modules/camera_client.py \\
     server/modules/camera_client.py
  sudo systemctl restart bowsys
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EOF
