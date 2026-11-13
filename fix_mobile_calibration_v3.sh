#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

EQ="src/modules/Equipment"
CC="$EQ/CameraCalibrationModal.tsx"
MOB="$EQ/MobileCalibrationModal.tsx"

[[ -f "$CC" ]] || fail "CameraCalibrationModal.tsx not found"
[[ -f "$MOB" ]] || fail "MobileCalibrationModal.tsx not found (запусти предыдущий скрипт)"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/mobile-calib-v3-$TS"
mkdir -p "$BACKUP/$EQ"
cp "$CC" "$BACKUP/$EQ/"
log "Backup → $BACKUP"

log "Patching CameraCalibrationModal.tsx (strict anchor)..."
CC="$CC" python3 <<'PY'
import os, re, pathlib, sys
p = pathlib.Path(os.environ["CC"])
src = p.read_text()

# 1. Убираем старые вставки (на случай повторов)
src = re.sub(r'import\s*\{\s*MobileCalibrationModal\s*\}\s*from\s*["\'][^"\']+["\'];\s*\n', '', src)
src = re.sub(r'// === MOBILE ROUTING ===.*?// === /MOBILE ROUTING ===\s*', '', src, flags=re.DOTALL)

# 2. Строго ищем объявление CameraCalibrationModal
m = re.search(r'export\s+const\s+CameraCalibrationModal\b', src)
if not m:
    print("  [FAIL] Не нашли 'export const CameraCalibrationModal'"); sys.exit(2)
print(f"  [OK] CameraCalibrationModal found at {m.start()}")

# 3. Ищем = ( после него
eq_pos = src.find('=', m.end())
if eq_pos < 0: print("  [FAIL] Не нашли '='"); sys.exit(3)

# 4. Ищем ( после =
paren_pos = src.find('(', eq_pos)
if paren_pos < 0: print("  [FAIL] Не нашли '('"); sys.exit(4)

# 5. Первая { внутри ( — это деструктуризация props
brace_pos = src.find('{', paren_pos)
if brace_pos < 0: print("  [FAIL] Не нашли '{'"); sys.exit(5)

# 6. Находим закрывающую } для props
depth = 0; i = brace_pos
while i < len(src):
    if src[i] == '{': depth += 1
    elif src[i] == '}':
        depth -= 1
        if depth == 0: break
    i += 1
props_end = i
props_block = src[brace_pos:props_end+1]

# 7. Извлекаем имена
inner = props_block.strip('{}').strip()
names = []
for part in inner.split(','):
    part = part.strip()
    if not part or part.startswith('...'): continue
    name = part.split(':')[0].split('=')[0].strip()
    if name: names.append(name)
print(f"  [OK] Props: {names}")

# 8. Выбираем нужные
lane_var = next((n for n in names if n.lower() == 'laneid' or (('lane' in n.lower()) and ('id' in n.lower()))), None)
close_var = next((n for n in names if 'close' in n.lower() or 'cancel' in n.lower() or 'dismiss' in n.lower()), None)
saved_var = next((n for n in names if 'save' in n.lower() or 'refresh' in n.lower() or 'success' in n.lower()), None)

if not lane_var or not close_var:
    print(f"  [FAIL] Не нашли laneId ({lane_var}) или onClose ({close_var})")
    print(f"  Все props: {names}")
    sys.exit(6)

jsx_parts = [f"laneId={{{lane_var}}}", f"onClose={{{close_var}}}"]
if saved_var:
    jsx_parts.append(f"onSaved={{{saved_var}}}")
mobile_jsx = "<MobileCalibrationModal " + " ".join(jsx_parts) + " />"
print(f"  [OK] JSX: {mobile_jsx}")

# 9. После props ищем => {  (тело функции)
after = src[props_end+1:]
arrow = re.search(r'=>\s*\{', after)
if not arrow:
    print("  [FAIL] Не нашли => {"); sys.exit(7)
body_open = props_end + 1 + arrow.end() - 1

# 10. Добавляем импорт и return
src = 'import { MobileCalibrationModal } from "./MobileCalibrationModal";\n' + src
body_open += len('import { MobileCalibrationModal } from "./MobileCalibrationModal";\n')

inject = f'''

  // === MOBILE ROUTING ===
  if (typeof window !== "undefined" && window.innerWidth < 768) {{
    return {mobile_jsx};
  }}
  // === /MOBILE ROUTING ===
'''
src = src[:body_open+1] + inject + src[body_open+1:]
p.write_text(src)
print("  [OK] Mobile routing injected")
PY
PATCH_RC=$?
[ $PATCH_RC -ne 0 ] && fail "Patching failed"

# Build
log "Building..."
BUILD_OUT=$(npx vite build 2>&1)
if [ $? -ne 0 ]; then
    log "[FAIL] build failed — restoring"
    cp "$BACKUP/$EQ/CameraCalibrationModal.tsx" "$CC"
    echo "$BUILD_OUT" | grep -A 8 'ERROR' | head -25
    fail "Build failed"
fi
echo "$BUILD_OUT" | tail -3
log "[OK] build success"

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
