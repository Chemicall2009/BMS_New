#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

CC="server/modules/camera_client.py"
FAST="server/api/fastapi_app.py"
CM="src/modules/Equipment/CameraCalibrationModal.tsx"

for f in "$CC" "$FAST" "$CM"; do [[ -f "$f" ]] || fail "$f not found"; done

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/ref-detect-safe-$TS"
mkdir -p "$BACKUP/server/modules" "$BACKUP/server/api" "$BACKUP/src/modules/Equipment"
cp "$CC" "$BACKUP/server/modules/"
cp "$FAST" "$BACKUP/server/api/"
cp "$CM" "$BACKUP/src/modules/Equipment/"
log "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════════════════════
# ШАГ 0: ДИАГНОСТИКА — где `return app`, где `nonlocal messages_list`
# ═══════════════════════════════════════════════════════════════════════════
echo ""
echo "═══════════ ДИАГНОСТИКА fastapi_app.py ═══════════"
grep -n 'nonlocal messages_list\|^    return app\|^def create_app' "$FAST" | head -10
echo ""

# ═══════════════════════════════════════════════════════════════════════════
# ШАГ 1: camera_client.py — те же изменения что и раньше (они работали)
# ═══════════════════════════════════════════════════════════════════════════
log "Patching camera_client.py..."
CC="$CC" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["CC"])
src = p.read_text()
log = lambda m: print(f"  {m}")

if 'save_reference' in src:
    log("[skip] reference methods already present")
    sys.exit(0)

if 'import os' not in src:
    src = 'import os\n' + src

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
        os.makedirs(os.path.dirname(path), exist_ok=True)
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

# Модифицируем _detect_pins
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
PY

if ! python3 -m py_compile "$CC" 2>/tmp/py_err; then
    cat /tmp/py_err; cp "$BACKUP/server/modules/camera_client.py" "$CC"; fail "camera_client broken"
fi
log "[OK] camera_client.py compiles"

# ═══════════════════════════════════════════════════════════════════════════
# ШАГ 2: fastapi_app.py — вставка ПЕРЕД return app (безопасно)
# ═══════════════════════════════════════════════════════════════════════════
log "Patching fastapi_app.py (safe insertion before 'return app')..."

FAST="$FAST" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["FAST"])
src = p.read_text()
log = lambda m: print(f"  {m}")

if '/api/camera/{lane_id}/save_reference' in src:
    log("[skip] endpoints already present")
    sys.exit(0)

# Ищем create_app
m_ca = re.search(r'^def\s+create_app\s*\([^)]*\)[^:]*:', src, re.MULTILINE)
if not m_ca:
    log("[FAIL] create_app not found"); sys.exit(2)

# Ищем все `return app` в файле
returns = list(re.finditer(r'^([ \t]+)return\s+app\s*$', src, re.MULTILINE))
if not returns:
    log("[FAIL] 'return app' not found"); sys.exit(3)

# Берём последний return app (обычно в конце create_app)
ret = returns[-1]
ret_indent = ret.group(1)
log(f"[OK] last 'return app' at line {src[:ret.start()].count(chr(10)) + 1}, indent={len(ret_indent)}")

# Вставляем ПЕРЕД return app
line_start = src.rfind('\n', 0, ret.start()) + 1

# Строим блок с отступом как у return app
i4 = ret_indent  # тот же отступ что у return app

block = (
    f'{i4}# === REFERENCE ENDPOINTS ===\n'
    f'{i4}@app.post("/api/camera/{{lane_id}}/save_reference")\n'
    f'{i4}async def _cam_save_reference(lane_id: int, payload: dict = Body(...)):\n'
    f'{i4}    ref_type = (payload or {{}}).get("ref_type", "")\n'
    f'{i4}    if ref_type not in ("empty", "full"):\n'
    f'{i4}        raise HTTPException(400, "ref_type must be \'empty\' or \'full\'")\n'
    f'{i4}    res = await camera_client.save_reference(lane_id, ref_type)\n'
    f'{i4}    if not res.get("ok"):\n'
    f'{i4}        raise HTTPException(500, res.get("error", "save failed"))\n'
    f'{i4}    return res\n'
    f'\n'
    f'{i4}@app.get("/api/camera/{{lane_id}}/reference_status")\n'
    f'{i4}async def _cam_reference_status(lane_id: int):\n'
    f'{i4}    return camera_client.get_reference_status(lane_id)\n'
    f'\n'
    f'{i4}@app.delete("/api/camera/{{lane_id}}/reference")\n'
    f'{i4}async def _cam_delete_reference(lane_id: int, ref_type: str = ""):\n'
    f'{i4}    import os as _os\n'
    f'{i4}    if ref_type not in ("empty", "full"):\n'
    f'{i4}        raise HTTPException(400, "ref_type required")\n'
    f'{i4}    path = camera_client._reference_path(lane_id, ref_type)\n'
    f'{i4}    if _os.path.exists(path):\n'
    f'{i4}        _os.remove(path)\n'
    f'{i4}    return {{"ok": True}}\n'
    f'{i4}# === /REFERENCE ENDPOINTS ===\n'
    f'\n'
)
src = src[:line_start] + block + src[line_start:]

# ── Проверяем импорты ──────────────────────────────────────────────────────
# Ищем строку `from fastapi import ...`
imp_match = re.search(r'^from fastapi import ([^\n]+)', src, re.MULTILINE)
if imp_match:
    imports_str = imp_match.group(1)
    imports_list = [x.strip() for x in imports_str.split(',')]
    needs = []
    if 'Body' not in imports_list and 'Body' not in imports_str:
        needs.append('Body')
    if 'HTTPException' not in imports_list and 'HTTPException' not in imports_str:
        needs.append('HTTPException')
    if needs:
        new_import = 'from fastapi import ' + imports_str.rstrip() + ', ' + ', '.join(needs)
        src = src[:imp_match.start()] + new_import + src[imp_match.end():]
        log(f"[OK] Added to import: {needs}")
    else:
        log("[skip] Body, HTTPException already imported")
else:
    src = 'from fastapi import Body, HTTPException\n' + src
    log("[OK] Added new 'from fastapi import Body, HTTPException' at top")

p.write_text(src)
log("[OK] Endpoints injected before 'return app'")
PY

log "Checking fastapi_app syntax..."
if ! python3 -m py_compile "$FAST" 2>/tmp/py_err; then
    log "[FAIL] syntax error:"
    cat /tmp/py_err
    cp "$BACKUP/server/api/fastapi_app.py" "$FAST"
    cp "$BACKUP/server/modules/camera_client.py" "$CC"
    fail "Restored"
fi
log "[OK] fastapi_app.py compiles"

# ═══════════════════════════════════════════════════════════════════════════
# ШАГ 3: Frontend — кнопки эталонов в калибровку
# ═══════════════════════════════════════════════════════════════════════════
log "Patching CameraCalibrationModal.tsx..."
CM="$CM" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["CM"])
src = p.read_text()
log = lambda m: print(f"  {m}")

if 'saveRef("empty")' in src:
    log("[skip] reference buttons already present")
    sys.exit(0)

# Ищем функцию
m = re.search(r'export\s+const\s+CameraCalibrationModal\b', src)
if not m:
    log("[FAIL] component not found"); sys.exit(2)

# Находим конец сигнатуры и начало тела
brace_search = src.find('{', m.end())
# Это первая { после CameraCalibrationModal, что может быть либо начало props {...}, либо тело
# Правильнее: ищем `=> {` или `) {`
arrow = re.search(r'(=>|\{)\s*\{', src[m.end():m.end()+2000])
if not arrow:
    log("[FAIL] could not find function body"); sys.exit(3)
body_open = m.end() + arrow.end() - 1

# Состояние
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

# Ищем кнопку сохранения/закрытия и вставляем панель ПЕРЕД ней
# Кнопки эталонов ищем по тексту "Сохранить" или "save" или "Сохранить калибровку"
save_btn = re.search(r'(<button[^>]*>\s*(?:<[^>]+>\s*)*[Сс]охран)', src)
if save_btn:
    # Находим начало этой кнопки в исходнике
    btn_start_line = src.rfind('\n', 0, save_btn.start()) + 1
    indent = src[btn_start_line:save_btn.start()]
    ref_ui = f'''{indent}<div className="flex flex-wrap gap-2 items-center">
{indent}  <button type="button" onClick={{() => saveRef("empty")}} disabled={{!!savingRef}}
{indent}    className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-700 hover:bg-slate-600 text-white disabled:opacity-50">
{indent}    {{savingRef === "empty" ? "..." : "📷 Пустой дек"}}{{refStatus.empty?.exists ? " ✓" : ""}}
{indent}  </button>
{indent}  <button type="button" onClick={{() => saveRef("full")}} disabled={{!!savingRef}}
{indent}    className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-700 hover:bg-slate-600 text-white disabled:opacity-50">
{indent}    {{savingRef === "full" ? "..." : "📷 10 кеглей"}}{{refStatus.full?.exists ? " ✓" : ""}}
{indent}  </button>
{indent}</div>
'''
    src = src[:btn_start_line] + ref_ui + src[btn_start_line:]
    log("[OK] Reference buttons inserted before Save")
else:
    log("[WARN] Save button not found — reference panel not added (manual)")

p.write_text(src)
PY

# ═══════════════════════════════════════════════════════════════════════════
# ШАГ 4: Build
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
# ШАГ 5: Restart server
# ═══════════════════════════════════════════════════════════════════════════
log "Restarting server..."
sudo systemctl restart bowsys
sleep 3
if systemctl is-active --quiet bowsys; then
    log "[OK] Server active"
else
    log "[FAIL] Server crashed — restoring"
    cp "$BACKUP/server/modules/camera_client.py" "$CC"
    cp "$BACKUP/server/api/fastapi_app.py" "$FAST"
    sudo systemctl restart bowsys
    fail "Restored"
fi

# ═══════════════════════════════════════════════════════════════════════════
# ШАГ 6: SW Bump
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
# ШАГ 7: TEST
# ═══════════════════════════════════════════════════════════════════════════
echo ""
echo "═══════════ ТЕСТ ═══════════"
echo "GET /api/camera/1/reference_status:"
curl -s http://127.0.0.1:3000/api/camera/1/reference_status
echo ""
echo ""

log "DONE. Открой калибровку камеры → увидишь 2 кнопки '📷 Пустой дек' и '📷 10 кеглей'."
log "На TV: сбрось SW"
