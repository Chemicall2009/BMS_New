#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

CC="server/modules/camera_client.py"
FAST="server/api/fastapi_app.py"
CM="src/modules/Equipment/CameraCalibrationModal.tsx"

for f in "$CC" "$FAST" "$CM"; do [[ -f "$f" ]] || fail "$f not found"; done

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/ref-detect-$TS"
mkdir -p "$BACKUP/server/modules" "$BACKUP/server/api" "$BACKUP/src/modules/Equipment"
cp "$CC" "$BACKUP/server/modules/"
cp "$FAST" "$BACKUP/server/api/"
cp "$CM" "$BACKUP/src/modules/Equipment/"
log "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════════════════════
# 1. BACKEND: camera_client.py — методы для работы с эталонами
# ═══════════════════════════════════════════════════════════════════════════
log "Patching camera_client.py (adding reference detection)..."

CC="$CC" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["CC"])
src = p.read_text()
log = lambda m: print(f"  {m}")

# 1.1 Проверяем, что есть нужные импорты
if 'import os' not in src:
    src = 'import os\n' + src

# 1.2 Добавляем методы в конец класса CameraClient
# Ищем последний метод класса (get_snapshot_image или похожий)
marker = '    async def get_snapshot_image(self, lane_id: Any)'
if marker not in src:
    log("[FAIL] get_snapshot_image not found as anchor"); sys.exit(2)

# Добавляем методы ПЕРЕД get_snapshot_image
anchor = src.find(marker)
line_start = src.rfind('\n', 0, anchor) + 1

new_methods = '''    # ═══════════ REFERENCE-BASED DETECTION ═══════════
    # Эталоны: пустой дек и 10 кеглей. Используются для вычитания фона.

    def _reference_path(self, lane_id: Any, ref_type: str) -> str:
        """ref_type: 'empty' или 'full'."""
        key = self._canonical_lane_key(lane_id)
        return f"data/lane{key}_ref_{ref_type}.jpg"

    async def save_reference(self, lane_id: Any, ref_type: str) -> dict:
        """Сохраняет эталонный снимок для дальнейшего сравнения."""
        if ref_type not in ("empty", "full"):
            return {"ok": False, "error": "ref_type must be 'empty' or 'full'"}
        frame, is_live, err = await self.capture_frame_with_meta(lane_id)
        if frame is None:
            return {"ok": False, "error": err or "no frame captured", "is_live": is_live}
        path = self._reference_path(lane_id, ref_type)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        import cv2 as _cv2
        _cv2.imwrite(path, frame)
        return {
            "ok": True,
            "path": path,
            "ref_type": ref_type,
            "ts": time.time(),
            "is_live": is_live,
            "resolution": f"{frame.shape[1]}x{frame.shape[0]}",
        }

    def get_reference_status(self, lane_id: Any) -> dict:
        """Проверяет, есть ли эталоны и когда они сняты."""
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
        """Детекция через вычитание фона.

        Логика:
          Для каждого ROI кегли сравниваем текущий кадр с эталонами.
          - diff_from_empty > empty_threshold → что-то есть (кегля стоит/лежит)
          - diff_from_full  < full_threshold  → это именно кегля в стандартной позе
          - Оба условия → кегля стоит
        Возвращает dict: {pins: [...], statuses: {1: "standing", 2: "fallen", ...}, confidence: float}
        """
        import cv2 as _cv2
        import numpy as _np

        ref_empty = self._load_reference_image(calibration.get("_lane_id"), "empty")
        ref_full = self._load_reference_image(calibration.get("_lane_id"), "full")
        if ref_empty is None or ref_full is None:
            return {"available": False, "reason": "references not saved"}

        # Resize references if they don't match current frame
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

        # Пороги (можно вынести в настройки)
        EMPTY_THRESH = float(calibration.get("ref_empty_threshold", 22.0))
        FULL_THRESH = float(calibration.get("ref_full_threshold", 18.0))
        FULL_LOOSE = float(calibration.get("ref_full_loose", 38.0))

        statuses = {}
        confidence_parts = []

        for pin_id_str, xy in pin_positions.items():
            try:
                pin_id = int(pin_id_str)
            except ValueError:
                continue
            try:
                x, y = int(xy[0]), int(xy[1])
            except (IndexError, TypeError, ValueError):
                continue

            # ROI bounds
            y0, y1 = max(0, y - ry), min(h, y + ry)
            x0, x1 = max(0, x - pin_r), min(w, x + pin_r)
            if y0 >= y1 or x0 >= x1:
                statuses[pin_id] = "uncertain"
                continue

            roi_cur = gray_cur[y0:y1, x0:x1]
            roi_empty = gray_empty[y0:y1, x0:x1]
            roi_full = gray_full[y0:y1, x0:x1]

            # Круглая/эллиптическая маска (для точности)
            if pin_shape == "ellipse":
                cy, cx = (y1 - y0) // 2, (x1 - x0) // 2
                yy, xx = _np.ogrid[:y1-y0, :x1-x0]
                mask = ((xx - cx)**2 / max(1, pin_r*pin_r)) + ((yy - cy)**2 / max(1, ry*ry)) <= 1
            else:
                cy, cx = (y1 - y0) // 2, (x1 - x0) // 2
                yy, xx = _np.ogrid[:y1-y0, :x1-x0]
                mask = (xx - cx)**2 + (yy - cy)**2 <= pin_r * pin_r

            if not mask.any():
                statuses[pin_id] = "uncertain"
                continue

            # Считаем среднюю разницу только внутри маски
            diff_from_empty = float(_np.abs(roi_cur - roi_empty)[mask].mean())
            diff_from_full = float(_np.abs(roi_cur - roi_full)[mask].mean())

            # Логика классификации
            present = diff_from_empty > EMPTY_THRESH
            standing_exact = diff_from_full < FULL_THRESH
            standing_loose = diff_from_full < FULL_LOOSE

            if present and standing_exact:
                statuses[pin_id] = "standing"
                confidence_parts.append(1.0 - diff_from_full / FULL_LOOSE)
            elif present and standing_loose:
                statuses[pin_id] = "standing"
                confidence_parts.append(0.5)
            elif not present:
                statuses[pin_id] = "fallen"
                confidence_parts.append(1.0 - diff_from_empty / max(EMPTY_THRESH, 1))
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
            "diffs": {},  # можно расширить
        }
    # ═══════════ /REFERENCE-BASED DETECTION ═══════════

'''
src = src[:line_start] + new_methods + src[line_start:]
log("[OK] Методы save_reference, _detect_pins_via_reference добавлены")

# 1.3 Модифицируем _detect_pins: сначала пробуем через эталоны
# Ищем начало функции
det_pat = re.compile(r'(\n[ \t]+def\s+_detect_pins\s*\([^)]*\)[^:]*:\n)')
m = det_pat.search(src)
if not m:
    log("[WARN] _detect_pins не найден для модификации. Пропускаем.")
else:
    # После docstring/строки с комментарием, добавляем проверку эталонов
    func_start = m.end()
    # Ищем первую непустую строку (это может быть docstring)
    lines_after = src[func_start:func_start + 2000].split('\n')
    insert_offset = func_start
    for ln in lines_after[:8]:
        insert_offset += len(ln) + 1
        if ln.strip().startswith('"""'):
            # skip till closing """
            pass
        if ln.strip() and not ln.strip().startswith('"""') and not ln.strip().startswith('#') and not ln.strip().startswith("'''"):
            break

    # Определяем отступ метода
    indent_match = re.match(r'([ \t]+)def', m.group(1))
    indent = indent_match.group(1) if indent_match else '        '
    inner_indent = indent + '    '

    # Вставляем проверку в самом начале функции
    ref_check = (
        f'{inner_indent}# === REFERENCE DETECTION ===\n'
        f'{inner_indent}try:\n'
        f'{inner_indent}    _cal_with_lane = dict(calibration or {{}})\n'
        f'{inner_indent}    _cal_with_lane["_lane_id"] = calibration.get("_lane_id") if calibration else None\n'
        f'{inner_indent}    _ref_res = self._detect_pins_via_reference(frame, _cal_with_lane) if _cal_with_lane.get("_lane_id") else {{"available": False}}\n'
        f'{inner_indent}    if _ref_res.get("available"):\n'
        f'{inner_indent}        return _ref_res.get("pins")\n'
        f'{inner_indent}except Exception as _ref_err:\n'
        f'{inner_indent}    import logging as _lg\n'
        f'{inner_indent}    _lg.getLogger("BoWSys.Camera").debug("Ref detect failed: %s", _ref_err)\n'
        f'{inner_indent}# === /REFERENCE DETECTION ===\n\n'
    )

    src = src[:insert_offset] + ref_check + src[insert_offset:]
    log("[OK] _detect_pins: добавлена проверка эталонов (fallback на пороги)")

p.write_text(src)
PY

log "Checking camera_client syntax..."
if ! python3 -m py_compile "$CC" 2>/tmp/py_err; then
    log "[FAIL] Syntax error:"
    cat /tmp/py_err
    cp "$BACKUP/server/modules/camera_client.py" "$CC"
    fail "Restored from backup"
fi
log "[OK] syntax valid"

# ═══════════════════════════════════════════════════════════════════════════
# 2. BACKEND: fastapi_app.py — endpoints для сохранения эталонов
# ═══════════════════════════════════════════════════════════════════════════
log "Patching fastapi_app.py (reference endpoints)..."

FAST="$FAST" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["FAST"])
src = p.read_text()
log = lambda m: print(f"  {m}")

if '/api/camera/{lane_id}/save_reference' in src:
    log("[skip] Endpoints already present")
    sys.exit(0)

# Ищем create_app
m = re.search(r'^def\s+create_app\s*\([^)]*\)[^:]*:', src, re.MULTILINE)
if not m:
    log("[FAIL] create_app not found"); sys.exit(2)

# Ищем последний @app.get перед return app
# Найдём место сразу перед последним @app.* объявлением
all_apps = list(re.finditer(r'^[ \t]+@app\.(get|post|put|delete)\(', src, re.MULTILINE))
if not all_apps:
    log("[FAIL] no @app decorators found"); sys.exit(3)

# Вставляем ПЕРЕД первым @app после create_app
first_app_after = None
for am in all_apps:
    if am.start() > m.start():
        first_app_after = am
        break

if not first_app_after:
    log("[FAIL] no @app after create_app"); sys.exit(4)

# Определяем отступ
line_start = src.rfind('\n', 0, first_app_after.start()) + 1
indent = src[line_start:first_app_after.start()]

block = f'''{indent}@app.post("/api/camera/{{lane_id}}/save_reference")
{indent}async def _cam_save_reference(lane_id: int, payload: dict = Body(...)):
{indent}    """Сохраняет эталон: {{"ref_type": "empty" | "full"}}."""
{indent}    ref_type = (payload or {{}}).get("ref_type", "")
{indent}    if ref_type not in ("empty", "full"):
{indent}        raise HTTPException(400, "ref_type must be 'empty' or 'full'")
{indent}    res = await camera_client.save_reference(lane_id, ref_type)
{indent}    if not res.get("ok"):
{indent}        raise HTTPException(500, res.get("error", "save failed"))
{indent}    return res

{indent}@app.get("/api/camera/{{lane_id}}/reference_status")
{indent}async def _cam_reference_status(lane_id: int):
{indent}    return camera_client.get_reference_status(lane_id)

{indent}@app.delete("/api/camera/{{lane_id}}/reference")
{indent}async def _cam_delete_reference(lane_id: int, ref_type: str = ""):
{indent}    import os as _os
{indent}    if ref_type not in ("empty", "full"):
{indent}        raise HTTPException(400, "ref_type must be 'empty' or 'full'")
{indent}    path = camera_client._reference_path(lane_id, ref_type)
{indent}    if _os.path.exists(path):
{indent}        _os.remove(path)
{indent}    return {{"ok": True}}

'''
src = src[:line_start] + block + src[line_start:]

# Проверяем, что Body и HTTPException импортированы
if 'from fastapi import' in src:
    imp_match = re.search(r'from fastapi import ([^\n]+)', src)
    if imp_match:
        imports = imp_match.group(1)
        if 'Body' not in imports:
            src = src.replace(imp_match.group(0), f'from fastapi import {imports}, Body', 1)
        if 'HTTPException' not in imports:
            src = src.replace(imp_match.group(0), f'from fastapi import {imports}, HTTPException', 1)
else:
    src = 'from fastapi import Body, HTTPException\n' + src

p.write_text(src)
log("[OK] Endpoints save_reference, reference_status, delete_reference добавлены")
PY

log "Checking fastapi_app syntax..."
if ! python3 -m py_compile "$FAST" 2>/tmp/py_err; then
    log "[FAIL] Syntax error:"
    cat /tmp/py_err
    cp "$BACKUP/server/api/fastapi_app.py" "$FAST"
    cp "$BACKUP/server/modules/camera_client.py" "$CC"
    fail "Restored both files"
fi
log "[OK] syntax valid"

# ═══════════════════════════════════════════════════════════════════════════
# 3. FRONTEND: CameraCalibrationModal.tsx — кнопки эталонов
# ═══════════════════════════════════════════════════════════════════════════
log "Patching CameraCalibrationModal.tsx (reference buttons)..."

CM="$CM" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["CM"])
src = p.read_text()
log = lambda m: print(f"  {m}")

if 'saveReference' in src:
    log("[skip] Reference buttons already present")
    sys.exit(0)

# Ищем компонент (тач-версия или обычная)
# В мобильной версии - отдельный файл, здесь обрабатываем только десктопную
m = re.search(r'export\s+const\s+CameraCalibrationModal\b', src)
if not m:
    log("[FAIL] CameraCalibrationModal not found"); sys.exit(2)

# Находим тело функции
eq = src.find('=', m.end())
paren = src.find('(', eq)
brace = src.find('{', paren)
depth = 0; i = brace
while i < len(src):
    if src[i] == '{': depth += 1
    elif src[i] == '}':
        depth -= 1
        if depth == 0: break
    i += 1
props_end = i
after = src[props_end+1:]
arrow = re.search(r'=>\s*\{', after)
body_open = props_end + 1 + arrow.end() - 1

# Вставляем состояние для статуса эталонов
state_inject = '''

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
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        alert(`Ошибка: ${j.detail || r.status}`);
      } else {
        const j = await r.json();
        alert(`Эталон "${refType}" сохранён\\n${j.resolution}, ${Math.round(j.size?.(j) / 1024 || 0)} КБ`);
      }
      await fetchRefStatus();
    } finally {
      setSavingRef("");
    }
  };
  // ═══════════ /REFERENCE STATE ═══════════
'''
src = src[:body_open+1] + state_inject + src[body_open+1:]

# Ищем место для кнопок: после кнопки "Сохр." или в футере
# Добавим новую панель ПЕРЕД закрывающим тегом модалки
# Ищем последний </div> перед "export default" (если есть) или в конце return

# Более надёжно: ищем `<button` с onSave/save и добавляем ПЕРЕД ним
save_btn_match = re.search(r'<button[^>]*onClick=\{([^}]+save[^}]*)\}[^>]*>', src)
if save_btn_match:
    # Найдём начало этой кнопки
    btn_start = src.rfind('\n', 0, save_btn_match.start()) + 1
    indent = src[btn_start:save_btn_match.start()]
    
    ref_ui = f'''{indent}<div className="flex flex-wrap gap-2 items-center">
{indent}  <button type="button" onClick={{() => saveRef("empty")}} disabled={{!!savingRef}}
{indent}    className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-700 hover:bg-slate-600 text-white disabled:opacity-50">
{indent}    {{savingRef === "empty" ? "..." : "📷 Пустой дек"}}
{indent}    {{refStatus.empty?.exists ? " ✓" : ""}}
{indent}  </button>
{indent}  <button type="button" onClick={{() => saveRef("full")}} disabled={{!!savingRef}}
{indent}    className="px-3 py-2 rounded-lg text-xs font-bold bg-slate-700 hover:bg-slate-600 text-white disabled:opacity-50">
{indent}    {{savingRef === "full" ? "..." : "📷 10 кеглей"}}
{indent}    {{refStatus.full?.exists ? " ✓" : ""}}
{indent}  </button>
{indent}</div>
'''
    src = src[:btn_start] + ref_ui + src[btn_start:]
    log("[OK] Reference buttons added")
else:
    log("[WARN] Save button not found — trying fallback (append to first <div className='flex ...'>)")
    # Fallback: вставляем перед последним </div> модалки
    # Не идеально, но обычно работает
    log("  Manual insertion needed. Skipping.")

p.write_text(src)
PY

# ═══════════════════════════════════════════════════════════════════════════
# 4. Build
# ═══════════════════════════════════════════════════════════════════════════
log "Building frontend..."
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
# 5. Restart server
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
# 6. SW Bump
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
# 7. TEST
# ═══════════════════════════════════════════════════════════════════════════
log "Testing endpoints..."
echo ""
echo "  GET /api/camera/1/reference_status:"
curl -s http://127.0.0.1:3000/api/camera/1/reference_status | head -c 300
echo ""
echo ""

log "DONE. Как использовать:"
log "  1. Открой калибровку камеры дорожки 1 в админке"
log "  2. Нажми '📷 Пустой дек' когда пин-дек пуст (все кегли сметены)"
log "  3. Поставь 10 кеглей, нажми '📷 10 кеглей'"
log "  4. После этого детекция станет точнее (вычитание фона)"
