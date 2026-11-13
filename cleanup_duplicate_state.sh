#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

CM="src/modules/Equipment/CameraCalibrationModal.tsx"
[[ -f "$CM" ]] || fail "$CM not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/cleanup-state-$TS"
mkdir -p "$BACKUP/src/modules/Equipment"
cp "$CM" "$BACKUP/src/modules/Equipment/"
log "Backup → $BACKUP"

log "Cleaning up duplicate REFERENCE STATE blocks..."

CM="$CM" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["CM"])
src = p.read_text()
log = lambda m: print(f"  {m}")

# Найдём все вхождения "REFERENCE STATE" (с любыми вариантами рамки)
# Паттерн: блок между `// ...REFERENCE STATE...` и `// .../REFERENCE STATE...`
patterns = [
    # v2: // ═══════════ REFERENCE STATE ═══════════\n...\n  // ═══════════ /REFERENCE STATE ═══════════
    r'[ \t]*// ═+ REFERENCE STATE ═+\n.*?// ═+ /REFERENCE STATE ═+[ \t]*\n',
    # v1: // === REFERENCE STATE ===\n...\n  // === /REFERENCE STATE ===
    r'[ \t]*// === REFERENCE STATE ===\n.*?// === /REFERENCE STATE ===[ \t]*\n',
]

all_blocks = []
for pat in patterns:
    for m in re.finditer(pat, src, re.DOTALL):
        all_blocks.append((m.start(), m.end(), m.group(0)))

# Если блоков больше 1 — оставляем последний, остальные удаляем
if len(all_blocks) > 1:
    log(f"Найдено {len(all_blocks)} блоков REFERENCE STATE, оставляем последний")
    all_blocks.sort(key=lambda x: -x[0])  # от конца к началу — безопасно удалять
    for start, end, text in all_blocks[1:]:
        src = src[:start] + src[end:]
    log(f"[OK] Удалено {len(all_blocks) - 1} дубликат(ов)")
elif len(all_blocks) == 1:
    log("[OK] 1 блок REFERENCE STATE, ничего не трогаем")
else:
    log("[WARN] Не нашли ни одного блока REFERENCE STATE")

# Проверим, что state объявлен хотя бы раз
if 'const [refStatus, setRefStatus]' in src:
    log("[OK] refStatus state present")
else:
    log("[FAIL] refStatus state missing!"); sys.exit(2)

# Также проверим кнопки
buttons_count = src.count('saveRef("empty")')
log(f"saveRef('empty') встречается {buttons_count} раз")
if buttons_count > 1:
    log("Удаляем дубликаты кнопок...")
    # Паттерн панели с кнопками
    panel_pat = re.compile(
        r'[ \t]*<div className="flex[^"]*gap-2[^"]*mb-3">\s*\n'
        r'[ \t]*<button[^>]*saveRef\("empty"\)[\s\S]*?</div>\s*\n',
        re.DOTALL
    )
    panels = list(panel_pat.finditer(src))
    if len(panels) > 1:
        for m in sorted(panels[1:], key=lambda x: -x.start()):
            src = src[:m.start()] + src[m.end():]
        log(f"[OK] Удалено {len(panels) - 1} дубликат(ов) панели кнопок")

p.write_text(src)
PY

# ── Build ───────────────────────────────────────────────────────────────────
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

# ── SW Bump ─────────────────────────────────────────────────────────────────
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

# ── Проверка ────────────────────────────────────────────────────────────────
echo ""
echo "═══════════ ВЕРФИКАЦИЯ ═══════════"
echo -n "refStatus state:       "; grep -c 'const \[refStatus, setRefStatus\]' "$CM" || echo 0
echo -n "saveRef('empty'):      "; grep -c 'saveRef("empty")' "$CM" || echo 0
echo -n "monkey-patch в camera: "; grep -c 'REFERENCE_DETECTION_PATCH_V1' "server/modules/camera_client.py" || echo 0
echo -n "reference_status API:  "
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/api/camera/1/reference_status

log "DONE. На ПК: Unregister SW → Clear site data → Ctrl+Shift+R"
log "Проверь калибровку → должны быть 2 кнопки: '📷 Пустой дек' и '📷 10 кеглей'."
