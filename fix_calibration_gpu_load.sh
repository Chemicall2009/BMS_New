#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

CC="src/modules/Equipment/CameraCalibrationModal.tsx"
LT="src/modules/Equipment/LaneTimingCardV3.tsx"
EP="src/modules/Equipment/EquipmentPanel.tsx"

for f in "$CC" "$LT" "$EP"; do [[ -f "$f" ]] || fail "$f not found"; done

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/fix-calib-gpu-$TS"
mkdir -p "$BACKUP/src/modules/Equipment"
cp "$CC" "$BACKUP/src/modules/Equipment/"
cp "$LT" "$BACKUP/src/modules/Equipment/"
cp "$EP" "$BACKUP/src/modules/Equipment/"
log "Backup → $BACKUP"

# ── 1. Убираем backdrop-blur из модалки калибровки ─────────────────────────
log "Patching CameraCalibrationModal.tsx (removing backdrop-blur)..."
CC="$CC" python3 <<'PY'
import os, pathlib
p = pathlib.Path(os.environ["CC"])
src = p.read_text()
# Заменяем backdrop-blur-md на непрозрачный фон
# Строка 336: "fixed inset-0 z-[120] ... bg-slate-950/80 backdrop-blur-md overflow-hidden"
old = 'bg-slate-950/80 backdrop-blur-md'
new = 'bg-slate-950/95'
if old in src:
    src = src.replace(old, new, 1)
    print("  [OK] Main overlay backdrop-blur removed")
else:
    print("  [WARN] Main overlay pattern not found, trying generic")
    src = src.replace('backdrop-blur-md', '')

# Также убираем blur из мелких элементов (строки 496, 580, 600, 607)
# Если оставить на мелких элементах - это не критично, но уберём на всякий случай
# src = src.replace('backdrop-blur-md ', '') # Не делаем, чтобы не сломать дизайн мелких плашек

# Добавляем decoding="async" к <img> для неблокирующего декодирования
if '<img' in src and 'decoding=' not in src:
    # Ищем <img в контексте
    import re
    src = re.sub(r'(<img\b)(?![^>]*\bdecoding=)', r'\1 decoding="async"', src)
    print("  [OK] Added decoding='async' to <img>")
elif 'decoding=' in src:
    print("  [skip] decoding already set")

p.write_text(src)
PY

# ── 2. Замедляем таймер в LaneTimingCardV3 с 100мс до 1000мс ────────────────
log "Patching LaneTimingCardV3.tsx (100ms → 1000ms)..."
LT="$LT" python3 <<'PY'
import os, pathlib
p = pathlib.Path(os.environ["LT"])
src = p.read_text()
old = 'setInterval(() => setNowTick(Date.now()), 100)'
new = 'setInterval(() => setNowTick(Date.now()), 1000)'
if old in src:
    src = src.replace(old, new, 1)
    print("  [OK] Changed 100ms clock to 1000ms")
else:
    print("  [WARN] 100ms setInterval not found exactly")
p.write_text(src)
PY

# ── 3. Замедляем поллинг в EquipmentPanel с 700мс до 1500мс ─────────────────
log "Patching EquipmentPanel.tsx (700ms → 1500ms)..."
EP="$EP" python3 <<'PY'
import os, pathlib
p = pathlib.Path(os.environ["EP"])
src = p.read_text()
old = 'const t = setInterval(poll, 700);'
new = 'const t = setInterval(poll, 1500);'
if old in src:
    src = src.replace(old, new, 1)
    print("  [OK] Changed 700ms poll to 1500ms")
else:
    print("  [WARN] 700ms setInterval not found exactly")
p.write_text(src)
PY

# ── 4. Build ────────────────────────────────────────────────────────────────
log "Building..."
if npx vite build 2>&1 | tail -5; then
    log "[OK] build success"
else
    log "[FAIL] build failed — restoring"
    cp "$BACKUP/src/modules/Equipment/CameraCalibrationModal.tsx" "$CC"
    cp "$BACKUP/src/modules/Equipment/LaneTimingCardV3.tsx" "$LT"
    cp "$BACKUP/src/modules/Equipment/EquipmentPanel.tsx" "$EP"
    fail "Build failed"
fi

# ── 5. SW Bump ──────────────────────────────────────────────────────────────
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
