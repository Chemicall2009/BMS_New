#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

CC="server/modules/camera_client.py"
FAST="server/api/fastapi_app.py"
CM="src/modules/Equipment/CameraCalibrationModal.tsx"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/ref-final-$TS"
mkdir -p "$BACKUP/server/modules" "$BACKUP/server/api" "$BACKUP/src/modules/Equipment"
cp "$CC" "$BACKUP/server/modules/"
cp "$FAST" "$BACKUP/server/api/"
cp "$CM" "$BACKUP/src/modules/Equipment/"
log "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════════════════════
# ДИАГНОСТИКА: ищем кнопку сохранения в калибровке
# ═══════════════════════════════════════════════════════════════════════════
echo ""
echo "═══════════ Кнопки в CameraCalibrationModal ═══════════"
grep -n '<button' "$CM" | head -20
echo ""
echo "Тексты кнопок:"
grep -oP '(?<=>)[^<]{3,30}(?=</button>)' "$CM" | head -10
echo ""

# ═══════════════════════════════════════════════════════════════════════════
# ШАГ 1: camera_client.py — правильный импорт re
# ═══════════════════════════════════════════════════════════════════════════
log "Patching camera_client.py (with proper 're' import)..."
CC="$CC" python3 <<'PY'
import os, pathlib, sys, re   # <-- ВАЖНО: re импортирован явно
p = pathlib.Path(os.environ["CC"])
src = p.read_text()
log = lambda m: print(f"  {m}")

if 'async def save_reference' in src:
    log("[skip] reference methods already present")
    sys.exit(0)

if '\nimport os\n' not in src and not src.startswith('import os'):
    src = 'import os\n' + src
    log("[OK] Added 'import os'")

marker = '    async def get_snapshot_image(self, lane_id: Any)'
if marker not in src:
    log("[FAIL] get_snapshot_image not found"); sys.exit(2)

anchor = src.find(marker)
line_start = src.rfind('\n', 0, anchor) + 1

new_methods = '''    # ═══════════ REFERENCE-BASED DETECTION ═══════════

    def _reference_path(self, lane_id: Any, ref_type: str) -> str:
        key = self._canonical_lane_key(lane_id)
        return f"data/lane{key}_ref_{ref_type}.jpg"

    async def save_reference(self, lane_id: Any, ref_type: str) -> dict:
        if ref_type not in ("empty", "full"):
            return {"ok": False, "error": "ref_type must be 'empty' or 'full'"}
        frame, is_live, err = await self.capture_frame_with_meta(lane_id)
        if frame is None:
            return {"ok": False, "error": err or "no frame captured", "is_live": is_live}
        path = self._reference_path(lane_id, ref_type)
        os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
        import cv2 as _cv2
        _cv2.imwrite(path, frame)
        st = os.stat(path)
        return {"ok": True, "path": path, "ref_type": ref_type,
                "ts": time.time(), "is_live": is_live,
                "resolution": f"{frame.shape[1]}x{frame.shape[0]}",
                "size": st.st_size}

    def get_reference_status(self, lane_id: Any) -> dict:
        out = {}
        for rt in ("empty", "full"):
            path = self._reference_path(lane_id, rt)
            if os.path.exists(path):
                st = os.stat(path)
                out[rt] = {"exists": True, "ts": st.st_mtime, "size": st.st_size}
            else:
                out[rt] = {"exists": False}
        return out

    def _load_reference_image(self, lane_id: Any, ref_type: str):
        import cv2 as _cv2
        path = self._reference_path(lane_id, ref_type)
        if not os.path.exists(path):
            return None
        return _cv2.imread(path)

    def _detect_pins_via_reference(self, frame, calibration: dict) -> dict:
        import cv2 as _cv2
        import numpy as _np

        lane_key = calibration.get("_lane_id")
        if not lane_key:
            return {"available": False, "reason": "no lane id"}
        ref_empty = self._load_reference_image(lane_key, "empty")
        ref_full = self._load_reference_image(lane_key, "full")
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
            yy, xx = _np.ogrid[:y1-y0, :x1-x0]
            if pin_shape == "ellipse":
                mask = ((xx - cx)**2 / max(1, pin_r*pin_r)) + ((yy - cy)**2 / max(1, ry*ry)) <= 1
            else:
                mask = (xx - cx)**2 + (yy - cy)**2 <= pin_r * pin_r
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
        return {"available": True, "pins": standing, "statuses": statuses,
                "confidence": round(confidence, 3)}

    # ═══════════ /REFERENCE-BASED DETECTION ═══════════

'''
src = src[:line_start] + new_methods + src[line_start:]

# Модифицируем _detect_pins (вставляем проверку эталонов)
det_pat = re.compile(r'(\n[ \t]+def\s+_detect_pins\s*\([^)]*\)[^:]*:\n)')
m = det_pat.search(src)
if m:
    func_start = m.end()
    indent_match = re.match(r'([ \t]+)def', m.group(1))
    indent = indent_match.group(1) if indent_match else '        '
    inner = indent + '    '

    ref_check = (
        f'{inner}# === REFERENCE DETECTION ===\n'
        f'{inner}try:\n'
        f'{inner}    _cal_ref = dict(calibration or {{}})\n'
        f'{inner}    if _cal_ref.get("_lane_id"):\n'
        f'{inner}        _rr = self._detect_pins_via_reference(frame, _cal_ref)\n'
        f'{inner}        if _rr.get("available"):\n'
        f'{inner}            return _rr.get("pins")\n'
        f'{inner}except Exception:\n'
        f'{inner}    pass\n'
        f'{inner}# === /REFERENCE DETECTION ===\n\n'
    )
    src = src[:func_start] + ref_check + src[func_start:]
    log("[OK] reference check added to _detect_pins")

p.write_text(src)
log("[OK] camera_client.py patched")
PY

if ! python3 -m py_compile "$CC" 2>/tmp/py_err; then
    cat /tmp/py_err; cp "$BACKUP/server/modules/camera_client.py" "$CC"; fail "camera_client broken"
fi
log "[OK] camera_client.py compiles"

# Проверяем, что метод реально есть
if grep -q "async def save_reference" "$CC"; then
    log "[OK] save_reference method confirmed in file"
else
    fail "save_reference still missing!"
fi

# ═══════════════════════════════════════════════════════════════════════════
# ШАГ 2: frontend — добавляем кнопки в любое место модалки
# ═══════════════════════════════════════════════════════════════════════════
log "Patching CameraCalibrationModal.tsx (adding reference panel)..."

CM="$CM" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["CM"])
src = p.read_text()
log = lambda m: print(f"  {m}")

if 'saveRef("empty")' in src:
    log("[skip] reference buttons already present")
    sys.exit(0)

# Находим компонент
m = re.search(r'export\s+const\s+CameraCalibrationModal\b', src)
if not m:
    log("[FAIL] component not found"); sys.exit(2)

# Находим первую { после сигнатуры (это либо props, либо тело)
# Правильнее: искать `=> {` или `= React.FC<...>({...}) => {`
# Ищем '=> {' после сигнатуры
arrow = re.search(r'=>\s*\{', src[m.end():m.end()+3000])
if not arrow:
    log("[FAIL] could not find function body"); sys.exit(3)
body_open = m.end() + arrow.end() - 1

# Вставляем состояние
state = '''

  // ═══════════ REFERENCE STATE ═══════════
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
  // ═══════════ /REFERENCE STATE ═══════════
'''
src = src[:body_open+1] + state + src[body_open+1:]

# Ищем ЛЮБУЮ <button> внутри return JSX и вставляем перед ней
# Ищем "onClick" (обязательно в любой кнопке)
any_btn = re.search(r'(<button[^>]*onClick=)', src[body_open:])
if any_btn:
    abs_pos = body_open + any_btn.start()
    btn_line_start = src.rfind('\n', 0, abs_pos) + 1
    indent = src[btn_line_start:abs_pos]
    
    ref_ui = f'''{indent}<div className="flex flex-wrap gap-2 items-center mb-3">
{indent}  <button type="button" onClick={{() => saveRef("empty")}} disabled={{!!savingRef}}
{indent}    className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-700 hover:bg-slate-600 text-white disabled:opacity-50">
{indent}    {{savingRef === "empty" ? "..." : "📷 Пустой дек"}}{{refStatus.empty?.exists ? " ✓" : ""}}
{indent}  </button>
{indent}  <button type="button" onClick={{() => saveRef("full")}} disabled={{!!savingRef}}
{indent}    className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-700 hover:bg-slate-600 text-white disabled:opacity-50">
{indent}    {{savingRef === "full" ? "..." : "📷 10 кеглей"}}{{refStatus.full?.exists ? " ✓" : ""}}
{indent}  </button>
{indent}</div>
{indent}'''
    src = src[:btn_line_start] + ref_ui + src[btn_line_start:]
    log("[OK] Reference panel inserted before first button")
else:
    log("[WARN] no <button> with onClick found — manual insertion required")

p.write_text(src)
PY

# ═══════════════════════════════════════════════════════════════════════════
# ШАГ 3: Build
# ═══════════════════════════════════════════════════════════════════════════
log "Building..."
BUILD_OUT=$(npx vite build 2>&1)
if [ $? -ne 0 ]; then
    log "[FAIL] build failed — restoring"
    cp "$BACKUP/src/modules/Equipment/CameraCalibrationModal.tsx" "$CM"
    echo "$BUILD_OUT" | grep -A 8 'ERROR' | head -25
    fail "Build failed"
fi
echo "$BUILD_OUT" | tail -3
log "[OK] build success"

# ═══════════════════════════════════════════════════════════════════════════
# ШАГ 4: Restart server
# ═══════════════════════════════════════════════════════════════════════════
log "Restarting server..."
sudo systemctl restart bowsys
sleep 4
if systemctl is-active --quiet bowsys; then
    log "[OK] Server active"
else
    log "[FAIL] Server crashed"
    journalctl -u bowsys -n 20 --no-pager | tail -20
    cp "$BACKUP/server/modules/camera_client.py" "$CC"
    cp "$BACKUP/server/api/fastapi_app.py" "$FAST"
    sudo systemctl restart bowsys
    fail "Restored"
fi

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
echo -n "GET /api/camera/1/reference_status: "
RESP=$(curl -s -w " [HTTP %{http_code}]" http://127.0.0.1:3000/api/camera/1/reference_status)
echo "$RESP"
echo ""

# Проверяем что метод есть в коде
if grep -q "async def save_reference" "$CC"; then
    echo "✅ save_reference method confirmed"
else
    echo "❌ save_reference method MISSING"
fi

if grep -q 'saveRef("empty")' "$CM"; then
    echo "✅ Frontend buttons confirmed"
else
    echo "❌ Frontend buttons MISSING"
fi

log "DONE. Сбрось SW на ПК и открой калибровку — увидишь 2 кнопки."
