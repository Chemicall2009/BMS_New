#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

CC="server/modules/camera_client.py"
FAST="server/api/fastapi_app.py"
CM="src/modules/Equipment/CameraCalibrationModal.tsx"

# ═══════════════════════════════════════════════════════════════════════════
# ШАГ 1: Восстанавливаем camera_client.py (последний РАБОЧИЙ бэкап)
# ═══════════════════════════════════════════════════════════════════════════
LAST_BK=$(ls -dt _patch_backups/ref-detect-safe-*/server/modules/camera_client.py 2>/dev/null | head -1)
if [ -z "$LAST_BK" ]; then
    LAST_BK=$(find _patch_backups -name "camera_client.py" -printf '%T@ %p\n' 2>/dev/null | sort -nr | head -5 | cut -d' ' -f2- | while read f; do
        if python3 -m py_compile "$f" 2>/dev/null; then echo "$f"; break; fi
    done)
fi
[ -z "$LAST_BK" ] && fail "Не нашли рабочий бэкап camera_client.py"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/ref-mp-$TS"
mkdir -p "$BACKUP/server/modules" "$BACKUP/server/api" "$BACKUP/src/modules/Equipment"
cp "$CC" "$BACKUP/server/modules/" 2>/dev/null || true
cp "$FAST" "$BACKUP/server/api/"
cp "$CM" "$BACKUP/src/modules/Equipment/"

log "Восстанавливаем camera_client.py из: $LAST_BK"
cp "$LAST_BK" "$CC"

if ! python3 -m py_compile "$CC" 2>/tmp/e; then
    log "[FAIL] Восстановленный файл тоже сломан:"; cat /tmp/e; fail "broken backup"
fi
log "[OK] camera_client.py восстановлен и компилируется"

# Проверяем, нет ли уже наших методов
if grep -q "REFERENCE_DETECTION_PATCH_V1" "$CC"; then
    log "[skip] monkey-patch уже есть"
else
    log "Appending monkey-patch (только в конец файла, ничего не вставляем в середину)..."
    cat >> "$CC" <<'PYEOF'

# ═══════════════════════════════════════════════════════════════════════════
# ==== REFERENCE_DETECTION_PATCH_V1 ====
# Monkey-patch: добавляет методы save_reference / get_reference_status /
# _detect_pins_via_reference и патчит _detect_pins, чтобы сначала
# пробовать вычитание фона. Ничего не вставляется в середину — только
# этот блок в конце файла, поэтому синтаксис оригинала не ломается.
# ═══════════════════════════════════════════════════════════════════════════
import os as _ref_os
import time as _ref_time
import logging as _ref_logging

_ref_log = _ref_logging.getLogger("BoWSys.Camera.Reference")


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

    gray_cur = _cv2.cvtColor(frame, _cv2.COLOR_BGR2GRAY).astype(_np.float32)
    gray_empty = _cv2.cvtColor(ref_empty, _cv2.COLOR_BGR2GRAY).astype(_np.float32)
    gray_full = _cv2.cvtColor(ref_full, _cv2.COLOR_BGR2GRAY).astype(_np.float32)

    pin_positions = calibration.get("pin_positions") or {}
    pin_r = int(calibration.get("pin_radius_px", 25))
    pin_shape = calibration.get("pin_shape", "circle")
    ry = int(calibration.get("pin_radius_ry_px") or pin_r)

    EMPTY_THRESH = float(calibration.get("ref_empty_threshold", 22.0))
    FULL_THRESH = float(calibration.get("ref_full_threshold", 18.0))
    FULL_LOOSE = float(calibration.get("ref_full_loose", 38.0))

    statuses = {}
    confidence_parts = []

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

        cy, cx = (y1 - y0) // 2, (x1 - x0) // 2
        yy, xx = _np.ogrid[:y1 - y0, :x1 - x0]
        if pin_shape == "ellipse":
            mask = ((xx - cx) ** 2 / max(1, pin_r * pin_r)) + ((yy - cy) ** 2 / max(1, ry * ry)) <= 1
        else:
            mask = (xx - cx) ** 2 + (yy - cy) ** 2 <= pin_r * pin_r
        if not mask.any():
            statuses[pin_id] = "uncertain"
            continue

        diff_empty = float(_np.abs(roi_cur - roi_empty)[mask].mean())
        diff_full = float(_np.abs(roi_cur - roi_full)[mask].mean())

        present = diff_empty > EMPTY_THRESH
        standing_exact = diff_full < FULL_THRESH
        standing_loose = diff_full < FULL_LOOSE

        if present and standing_exact:
            statuses[pin_id] = "standing"
            confidence_parts.append(1.0 - diff_full / FULL_LOOSE)
        elif present and standing_loose:
            statuses[pin_id] = "standing"
            confidence_parts.append(0.5)
        elif not present:
            statuses[pin_id] = "fallen"
            confidence_parts.append(1.0 - diff_empty / max(EMPTY_THRESH, 1))
        else:
            statuses[pin_id] = "uncertain"
            confidence_parts.append(0.0)

    standing = sorted([pid for pid, s in statuses.items() if s == "standing"])
    confidence = sum(confidence_parts) / max(1, len(confidence_parts))
    return {
        "available": True,
        "pins": standing,
        "statuses": statuses,
        "confidence": round(confidence, 3),
    }


# Прикрепляем методы к классу (без изменения исходного кода)
CameraClient._reference_path = _ref_reference_path
CameraClient.save_reference = _ref_save_reference
CameraClient.get_reference_status = _ref_get_status
CameraClient._load_reference_image = _ref_load_image
CameraClient._detect_pins_via_reference = _ref_detect_via_reference


# Патчим _detect_pins: пробуем reference, потом fallback на оригинал
_orig_detect_pins = CameraClient._detect_pins


def _patched_detect_pins(self, frame, calibration):
    lane_id = getattr(self, "_current_lane_id_for_detection", None)
    if lane_id is not None:
        try:
            cal = dict(calibration or {})
            cal["_lane_id"] = lane_id
            res = _ref_detect_via_reference(self, frame, cal)
            if res.get("available"):
                return res.get("pins")
        except Exception as _e:
            _ref_log.debug("Ref detect failed: %s", _e)
    return _orig_detect_pins(self, frame, calibration)


CameraClient._detect_pins = _patched_detect_pins


# Патчим get_standing_pins: временно выставляем lane_id для _detect_pins
_orig_get_standing_pins = CameraClient.get_standing_pins


async def _patched_get_standing_pins(self, lane_id):
    self._current_lane_id_for_detection = lane_id
    try:
        return await _orig_get_standing_pins(self, lane_id)
    finally:
        self._current_lane_id_for_detection = None


CameraClient.get_standing_pins = _patched_get_standing_pins

_ref_log.info("Reference detection monkey-patch installed (v1)")
# ==== /REFERENCE_DETECTION_PATCH_V1 ====
PYEOF
fi

log "Checking syntax..."
if ! python3 -m py_compile "$CC" 2>/tmp/e; then
    log "[FAIL] Syntax error:"; cat /tmp/e
    cp "$BACKUP/server/modules/camera_client.py" "$CC"
    fail "camera_client broken"
fi
log "[OK] camera_client.py compiles"

# ═══════════════════════════════════════════════════════════════════════════
# ШАГ 2: Кнопки в CameraCalibrationModal
# ═══════════════════════════════════════════════════════════════════════════
log "Patching CameraCalibrationModal.tsx..."

CM="$CM" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["CM"])
src = p.read_text()
log = lambda m: print(f"  {m}")

if 'saveRef("empty")' in src:
    log("[skip] buttons already present")
    sys.exit(0)

# Находим компонент
m = re.search(r'export\s+const\s+CameraCalibrationModal\b', src)
if not m:
    log("[FAIL] component not found"); sys.exit(2)

# Ищем `=> {` (тело функции)
arrow = re.search(r'=>\s*\{', src[m.end():m.end()+3000])
if not arrow:
    log("[FAIL] function body not found"); sys.exit(3)
body_open = m.end() + arrow.end() - 1

# Вставляем state в начале тела
state = '''

  // === REFERENCE STATE ===
  const [refStatus, setRefStatus] = React.useState<{empty?: any; full?: any}>({});
  const [savingRef, setSavingRef] = React.useState<string>("");
  const fetchRefStatus = React.useCallback(async () => {
    try {
      const r = await fetch(`/api/camera/${laneId}/reference_status`);
      if (r.ok) setRefStatus(await r.json());
    } catch {}
  }, [laneId]);
  React.useEffect(() => { fetchRefStatus(); }, [fetchRefStatus]);
  const saveRef = async (refType: "empty" | "full") => {
    setSavingRef(refType);
    try {
      const r = await fetch(`/api/camera/${laneId}/save_reference`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref_type: refType })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) alert(`Ошибка: ${j.detail || r.status}`);
      else alert(`Эталон "${refType}" сохранён\\n${j.resolution}, ${Math.round((j.size || 0) / 1024)} КБ`);
      await fetchRefStatus();
    } finally { setSavingRef(""); }
  };
  // === /REFERENCE STATE ===
'''
src = src[:body_open+1] + state + src[body_open+1:]

# Вставляем кнопки ПЕРЕД известной кнопкой "camera-live" (первая в хедере)
anchor = '<button onClick={() => window.open(`/admin/camera-live'
if anchor in src:
    pos = src.find(anchor)
    line_start = src.rfind('\n', 0, pos) + 1
    indent = src[line_start:pos]
    panel = (
        f'{indent}<div className="flex gap-2 mb-3">\n'
        f'{indent}  <button type="button" onClick={{() => saveRef("empty")}} disabled={{!!savingRef}}\n'
        f'{indent}    className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-700 hover:bg-slate-600 text-white disabled:opacity-50">\n'
        f'{indent}    {{savingRef === "empty" ? "..." : "📷 Пустой дек"}}{{refStatus.empty?.exists ? " ✓" : ""}}\n'
        f'{indent}  </button>\n'
        f'{indent}  <button type="button" onClick={{() => saveRef("full")}} disabled={{!!savingRef}}\n'
        f'{indent}    className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-700 hover:bg-slate-600 text-white disabled:opacity-50">\n'
        f'{indent}    {{savingRef === "full" ? "..." : "📷 10 кеглей"}}{{refStatus.full?.exists ? " ✓" : ""}}\n'
        f'{indent}  </button>\n'
        f'{indent}</div>\n'
    )
    src = src[:line_start] + panel + src[line_start:]
    log("[OK] Reference buttons inserted before camera-live button")
else:
    log("[WARN] anchor not found — trying first button with onClick")
    any_btn = re.search(r'(<button[^>]*onClick=)', src[body_open:])
    if any_btn:
        abs_pos = body_open + any_btn.start()
        line_start = src.rfind('\n', 0, abs_pos) + 1
        indent = src[line_start:abs_pos]
        panel = (
            f'{indent}<div className="flex gap-2 mb-3">\n'
            f'{indent}  <button type="button" onClick={{() => saveRef("empty")}} className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-700 text-white">📷 Пустой дек</button>\n'
            f'{indent}  <button type="button" onClick={{() => saveRef("full")}} className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-700 text-white">📷 10 кеглей</button>\n'
            f'{indent}</div>\n'
        )
        src = src[:line_start] + panel + src[line_start:]
        log("[OK] Reference buttons inserted (fallback)")

p.write_text(src)
PY

# ═══════════════════════════════════════════════════════════════════════════
# ШАГ 3: Build
# ═══════════════════════════════════════════════════════════════════════════
log "Building..."
BUILD_OUT=$(npx vite build 2>&1)
if [ $? -ne 0 ]; then
    log "[FAIL] build failed"
    cp "$BACKUP/src/modules/Equipment/CameraCalibrationModal.tsx" "$CM"
    echo "$BUILD_OUT" | grep -A 6 'ERROR' | head -20
    fail "Build failed"
fi
echo "$BUILD_OUT" | tail -3
log "[OK] build success"

# ═══════════════════════════════════════════════════════════════════════════
# ШАГ 4: Restart
# ═══════════════════════════════════════════════════════════════════════════
log "Restarting server..."
sudo systemctl restart bowsys
sleep 4
if ! systemctl is-active --quiet bowsys; then
    log "[FAIL] Server crashed:"; journalctl -u bowsys -n 15 --no-pager | tail -15
    cp "$BACKUP/server/modules/camera_client.py" "$CC" 2>/dev/null || true
    cp "$BACKUP/server/api/fastapi_app.py" "$FAST"
    sudo systemctl restart bowsys
    fail "Restored"
fi
log "[OK] Server active"

# ═══════════════════════════════════════════════════════════════════════════
# ШАГ 5: SW Bump
# ═══════════════════════════════════════════════════════════════════════════
log "Bumping SW..."
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'  [OK] {m.group(0)} -> {new}')
"

# ═══════════════════════════════════════════════════════════════════════════
# ШАГ 6: TEST
# ═══════════════════════════════════════════════════════════════════════════
echo ""
echo "═══════════ ТЕСТ ═══════════"
echo -n "GET /api/camera/1/reference_status → "
curl -s -w " [HTTP %{http_code}]" http://127.0.0.1:3000/api/camera/1/reference_status
echo ""
echo ""

if grep -q "REFERENCE_DETECTION_PATCH_V1" "$CC"; then
    echo "✅ monkey-patch applied"
else
    echo "❌ monkey-patch missing"
fi
if grep -q 'saveRef("empty")' "$CM"; then
    echo "✅ Frontend buttons present"
else
    echo "❌ Frontend buttons missing"
fi

log "DONE. Сбрось SW на ПК и открой калибровку → 2 кнопки вверху."
