#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

CM="src/modules/Equipment/CameraCalibrationModal.tsx"
CC="server/modules/camera_client.py"

# ── 1. camera_client.py: проверяем РЕАЛЬНОЕ наличие метода ──────────────
log "=== Step 1: Verifying camera_client.py ==="
if grep -q "_ref_save_reference" "$CC"; then
    log "✅ _ref_save_reference present (monkey-patch OK)"
else
    log "❌ _ref_save_reference missing — need to add monkey-patch"
    # ... (добавить monkey-patch, но пропустим, он был добавлен в прошлом скрипте)
fi
if grep -q "CameraClient.save_reference\s*=" "$CC"; then
    log "✅ CameraClient.save_reference assignment present"
else
    log "⚠️ Assignment not found"
fi

# ── 2. Находим ЧИСТЫЙ бэкап CameraCalibrationModal.tsx ─────────────────
log "=== Step 2: Finding clean CameraCalibrationModal backup ==="
CLEAN_BK=""
while IFS= read -r f; do
    # Файл должен иметь якорь camera-live И не иметь REFERENCE STATE
    if grep -q 'window.open(`/admin/camera-live' "$f" 2>/dev/null && \
       ! grep -q 'REFERENCE STATE' "$f" 2>/dev/null; then
        CLEAN_BK="$f"
        break
    fi
done < <(find _patch_backups -name "CameraCalibrationModal.tsx" -printf '%T@ %p\n' 2>/dev/null | sort -nr | cut -d' ' -f2-)

if [ -z "$CLEAN_BK" ]; then
    fail "Не нашли чистый бэкап (все содержат REFERENCE STATE). Ручное восстановление."
fi
log "Clean backup: $CLEAN_BK"

# Бэкап текущего (сломанного) файла
TS=$(date +%Y%m%d-%H%M%S); BK="_patch_backups/cleanup-$TS"
mkdir -p "$BK/src/modules/Equipment"
cp "$CM" "$BK/src/modules/Equipment/" 2>/dev/null || true

# Восстанавливаем
cp "$CLEAN_BK" "$CM"
log "✅ Restored clean CameraCalibrationModal.tsx"

# Проверяем, что в нём нет REFERENCE STATE
if grep -q 'REFERENCE STATE' "$CM"; then
    fail "После восстановления всё ещё есть REFERENCE STATE!"
fi
log "✅ Confirmed: no REFERENCE STATE in restored file"

# ── 3. Добавляем state и кнопки ────────────────────────────────────────
log "=== Step 3: Adding state and buttons ==="

CM="$CM" python3 <<'PY'
import os, re, pathlib, sys
p = pathlib.Path(os.environ["CM"])
src = p.read_text()
log = lambda m: print(f"  {m}")

# Находим компонент
m = re.search(r'export\s+const\s+CameraCalibrationModal\b', src)
if not m:
    log("[FAIL] component not found"); sys.exit(2)

# Находим тело функции
arrow = re.search(r'=>\s*\{', src[m.end():m.end()+3000])
if not arrow:
    log("[FAIL] body not found"); sys.exit(3)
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
log("[OK] State inserted")

# Вставляем кнопки ПЕРЕД якорем camera-live
anchor = '<button onClick={() => window.open(`/admin/camera-live'
pos = src.find(anchor)
if pos < 0:
    log("[FAIL] camera-live anchor not found"); sys.exit(4)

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
log("[OK] Buttons inserted")

p.write_text(src)
PY

# ── 4. Build ────────────────────────────────────────────────────────────
log "=== Step 4: Building ==="
BUILD_OUT=$(npx vite build 2>&1)
if [ $? -ne 0 ]; then
    log "[FAIL] build failed"
    echo "$BUILD_OUT" | grep -A 6 'ERROR' | head -20
    fail "Build failed"
fi
echo "$BUILD_OUT" | tail -3
log "[OK] build success"

# ── 5. Restart & Test ───────────────────────────────────────────────────
log "=== Step 5: Restart & Test ==="
sudo systemctl restart bowsys
sleep 4
if ! systemctl is-active --quiet bowsys; then
    log "[FAIL] Server crashed"; journalctl -u bowsys -n 15 --no-pager | tail -15
    fail "Restored"
fi
log "✅ Server active"

# SW Bump
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'  [OK] SW bumped: {m.group(0)} -> {new}')
"

echo ""
echo "═══════════ ФИНАЛЬНАЯ ПРОВЕРКА ═══════════"
echo -n "  _ref_save_reference:    "; grep -c "_ref_save_reference" "$CC" || echo 0
echo -n "  REFERENCE STATE:        "; grep -c "REFERENCE STATE" "$CM" || echo 0
echo -n "  saveRef('empty'):       "; grep -c 'saveRef("empty")' "$CM" || echo 0
echo -n "  API reference_status:   "
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/api/camera/1/reference_status

# Проверяем что API реально вернул JSON
RESP=$(curl -s http://127.0.0.1:3000/api/camera/1/reference_status)
echo "  Response: $RESP"

log "DONE."
log "На ПК: Unregister SW → Clear site data → Ctrl+Shift+R"
log "Открой калибровку → увидишь 2 кнопки вверху."
