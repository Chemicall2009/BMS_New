#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

CC="src/modules/Equipment/CameraCalibrationModal.tsx"
CB="src/modules/Equipment/CameraBindingModal.tsx"
EP="src/modules/Equipment/EquipmentPanel.tsx"
BACKEND="server/modules/camera_client.py"

for f in "$CC" "$CB" "$EP" "$BACKEND"; do [[ -f "$f" ]] || fail "$f not found"; done

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/cam-opt-v2-$TS"
mkdir -p "$BACKUP/src/modules/Equipment" "$BACKUP/server/modules"
cp "$CC" "$BACKUP/src/modules/Equipment/"
cp "$CB" "$BACKUP/src/modules/Equipment/"
cp "$EP" "$BACKUP/src/modules/Equipment/"
cp "$BACKEND" "$BACKUP/server/modules/"
log "Backup → $BACKUP"

# ── 1. Убираем backdrop-blur из всех модалок ───────────────────────────────
log "Removing backdrop-blur from all modals..."
python3 <<'PY'
import pathlib, re

# CameraBindingModal
p = pathlib.Path("src/modules/Equipment/CameraBindingModal.tsx")
src = p.read_text()
src = src.replace('bg-slate-950/80 backdrop-blur-md', 'bg-slate-950/95')
p.write_text(src)
print("  [OK] CameraBindingModal: backdrop-blur removed")

# EquipmentPanel (главная модалка)
p = pathlib.Path("src/modules/Equipment/EquipmentPanel.tsx")
src = p.read_text()
src = src.replace('bg-slate-900/60 backdrop-blur-sm', 'bg-slate-900/95')
p.write_text(src)
print("  [OK] EquipmentPanel: backdrop-blur removed")

# CameraCalibrationModal (мелкие плашки поверх картинки)
p = pathlib.Path("src/modules/Equipment/CameraCalibrationModal.tsx")
src = p.read_text()
src = src.replace('backdrop-blur-md', '') # Убираем класс, оставляем цвет
p.write_text(src)
print("  [OK] CameraCalibrationModal: small HUD blur removed")
PY

# ── 2. Фикс рендеринга <img> (object-fit + max-height) ──────────────────────
log "Optimizing <img> tag..."
CC="$CC" python3 <<'PY'
import os, pathlib, re
p = pathlib.Path(os.environ["CC"])
src = p.read_text()

# Ищем тег <img и добавляем жесткие стили, чтобы он не растягивался в 4K
old_img = '<img\n'
if old_img in src:
    # Добавляем класс через Tailwind: object-contain, max-h-[80vh], max-w-full
    src = re.sub(r'<img\b', '<img className="object-contain w-full h-full max-h-[80vh]"', src, count=1)
    print("  [OK] Added object-fit styles to main calibration image")

p.write_text(src)
PY

# ── 3. Бэкенд: уменьшаем разрешение кадра перед отправкой на фронт ──────────
log "Patching backend camera_client.py (downscale frame)..."
BACKEND="$BACKEND" python3 <<'PY'
import os, pathlib, re
p = pathlib.Path(os.environ["BACKEND"])
src = p.read_text()

# Нам нужно найти место, где кадр конвертируется в JPEG/байты
# Или место, где он возвращается. Обычно это cv2.imencode('.jpg', frame)
# Мы добавим ресайз перед кодированием.
if 'cv2.resize' not in src:
    # Ищем cv2.imencode
    if 'cv2.imencode' in src:
        src = src.replace(
            'cv2.imencode(',
            '# Оптимизация для браузера: уменьшаем до max 1280px по ширине\n'
            '        h, w = frame.shape[:2]\n'
            '        if w > 1280:\n'
            '            scale = 1280 / w\n'
            '            frame = cv2.resize(frame, (1280, int(h * scale)), interpolation=cv2.INTER_AREA)\n'
            '        cv2.imencode('
        )
        print("  [OK] Added downscale (1280px) before cv2.imencode")
    else:
        print("  [WARN] cv2.imencode not found. Look for manual bytes conversion.")
else:
    print("  [skip] cv2.resize already present")

p.write_text(src)
PY

# ── 4. Build ────────────────────────────────────────────────────────────────
log "Building frontend..."
if ! npx vite build 2>&1 | tail -5; then
    log "[FAIL] build failed — restoring"
    cp "$BACKUP/src/modules/Equipment/"*.tsx src/modules/Equipment/
    fail "Build failed"
fi
log "[OK] build success"

# ── 5. Restart server ──────────────────────────────────────────────────────
log "Restarting server..."
sudo systemctl restart bowsys
sleep 3

if systemctl is-active --quiet bowsys; then
    log "[OK] Server active"
else
    log "[FAIL] Server failed to start (backend syntax error?)"
    cp "$BACKUP/server/modules/camera_client.py" "$BACKEND"
    sudo systemctl restart bowsys
    fail "Restored backend from backup"
fi

# ── 6. SW Bump ──────────────────────────────────────────────────────────────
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

log "DONE. На ПК: Unregister SW → Clear site data → Ctrl+Shift+R"
