#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

EQ="src/modules/Equipment"
CC="$EQ/CameraCalibrationModal.tsx"
MOB="$EQ/MobileCalibrationModal.tsx"
[[ -f "$CC" ]] || fail "$CC not found"

# 1. Восстанавливаем из бэкапа
LAST_BK=$(ls -dt _patch_backups/mobile-calib-*/src/modules/Equipment/CameraCalibrationModal.tsx 2>/dev/null | head -1)
[ -z "$LAST_BK" ] && fail "Не найден бэкап mobile-calib"
log "Restoring from: $LAST_BK"
cp "$LAST_BK" "$CC"
log "[OK] CameraCalibrationModal.tsx restored"

# 2. Печатаем сигнатуру компонента, чтобы убедиться
echo ""
echo "═══════════ Сигнатура компонента ═══════════"
grep -n -E 'export\s+(default\s+)?(function|const)\s+CameraCalibrationModal' "$CC" | head -3
grep -n -A 2 'export.*CameraCalibrationModal' "$CC" | head -8

# 3. Патчим правильно
log "Patching with real signature..."
CC="$CC" MOB="$MOB" python3 <<'PY'
import os, re, pathlib, sys
p = pathlib.Path(os.environ["CC"])
mob = pathlib.Path(os.environ["MOB"])
src = p.read_text()

if not mob.exists():
    print("  [FAIL] MobileCalibrationModal.tsx отсутствует! Создайте заново.")
    sys.exit(2)

# Убираем старый импорт, если есть
src = re.sub(r'import\s+\{\s*MobileCalibrationModal\s*\}\s+from\s+["\'][^"\']+["\'];\s*\n', '', src)

# Ищем сигнатуру: export function CameraCalibrationModal({...}: ...) {
sig_match = re.search(
    r'(export\s+(?:default\s+)?(?:function|const)\s+CameraCalibrationModal)\s*(=\s*)?(?:React\.FC<[^>]*>\s*=\s*)?\((\{[^}]+\})',
    src
)
if not sig_match:
    print("  [FAIL] Не удалось распарсить сигнатуру CameraCalibrationModal")
    print("  Попробуйте вручную: смотрите строку с 'export function CameraCalibrationModal'")
    sys.exit(3)

destructure = sig_match.group(3)  # например: { laneId, onClose, onSaved }
print(f"  [OK] Найдена сигнатура с параметрами: {destructure}")

# Извлекаем имена переменных из { laneId, onClose, onSaved }
inner = destructure.strip().strip('{}')
names = [n.strip().split(':')[0].strip().split('=')[0].strip() for n in inner.split(',') if n.strip()]
print(f"  [OK] Имена переменных: {names}")

# Определяем имена для передачи (ищем стандартные)
lane_id_var = next((n for n in names if 'lane' in n.lower() or 'id' in n.lower() and 'lane' in n.lower()), None)
close_var = next((n for n in names if 'close' in n.lower() or 'cancel' in n.lower()), None)
saved_var = next((n for n in names if 'saved' in n.lower() or 'save' in n.lower() or 'refresh' in n.lower()), None)

# Собираем JSX с реальными именами
props_jsx = []
if lane_id_var: props_jsx.append(f"laneId={{{lane_id_var}}}")
if close_var:   props_jsx.append(f"onClose={{{close_var}}}")
if saved_var:   props_jsx.append(f"onSaved={{{saved_var}}}")

if not lane_id_var or not close_var:
    print(f"  [FAIL] Не нашли laneId ({lane_id_var}) или onClose ({close_var})")
    sys.exit(4)

mobile_jsx = "<MobileCalibrationModal " + " ".join(props_jsx) + " />"
print(f"  [OK] Mobile JSX: {mobile_jsx}")

# Добавляем импорт в начало файла
import_line = 'import { MobileCalibrationModal } from "./MobileCalibrationModal";\n'
src = import_line + src

# Находим открывающую { тела функции и вставляем return
body_open = src.find('{', sig_match.end())
if body_open < 0:
    print("  [FAIL] Не нашли тело функции")
    sys.exit(5)

inject = f'''
  // === MOBILE ROUTING ===
  if (typeof window !== "undefined" && window.innerWidth < 768) {{
    return {mobile_jsx};
  }}
  // === /MOBILE ROUTING ===
'''
src = src[:body_open+1] + inject + src[body_open+1:]
p.write_text(src)
print("  [OK] Mobile routing injected with real prop names")
PY
PATCH_RC=$?
if [ $PATCH_RC -ne 0 ]; then
    fail "Patching failed (see above)"
fi

# 4. Build с полным выводом ошибки
log "Building..."
BUILD_OUT=$(npx vite build 2>&1)
BUILD_RC=$?
echo "$BUILD_OUT" | tail -15
if [ $BUILD_RC -ne 0 ]; then
    log "[FAIL] build failed — restoring"
    cp "$LAST_BK" "$CC"
    log "Restored. Full error below:"
    echo "$BUILD_OUT" | grep -A 6 'ERROR:' | head -30
    fail "Build failed"
fi
log "[OK] build success"

# 5. SW Bump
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

log "DONE. На телефоне: Unregister SW → Ctrl+Shift+R"
