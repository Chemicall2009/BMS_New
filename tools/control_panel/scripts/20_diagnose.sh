#!/bin/bash
cd /home/rog/BoWSys
source .venv/bin/activate 2>/dev/null

echo "=============================================="
echo "  BoWSys DIAGNOSE v3 (15 checks)"
echo "=============================================="

echo ""
echo "=== 1. ПРОЦЕССЫ ==="
for pat in "python3 -m server.main" "tsx server/index.ts"; do
    pgrep -f "$pat" >/dev/null && echo "  ✅ $pat" || echo "  ❌ $pat NOT RUNNING"
done

echo ""
echo "=== 2. ПОРТЫ ==="
for p in 8000 8001 3000 3001; do
    ss -tlnp 2>/dev/null | grep -q ":$p " && echo "  ✅ TCP :$p" || echo "  ⚪ TCP :$p"
done
sudo ss -ulnp 2>/dev/null | grep -q ":8888 " && echo "  ✅ UDP :8888" || echo "  ❌ UDP :8888"

echo ""
echo "=== 3. PYTHON_PORT ==="
echo "  index.ts: $(grep -oE 'PYTHON_PORT = [0-9]+' server/index.ts 2>/dev/null | head -1 || echo '?')"
echo "  config.yaml: $(python3 -c "import yaml; print(yaml.safe_load(open('server/config.yaml'))['server']['port'])" 2>/dev/null || echo '?')"
echo "  main.py load_config: $(grep -oE 'config_path: str = "[^"]+"' server/main.py 2>/dev/null | head -1 || echo '?')"

echo ""
echo "=== 4. API ==="
for ep in "api/health" "api/lanes" "api/display/lane/1" "api/camera/config" "api/messages"; do
    code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 "http://localhost:8000/$ep" 2>/dev/null)
    [ "$code" = "200" ] && echo "  ✅ /$ep" || echo "  ❌ /$ep → $code"
done

echo ""
echo "=== 5. КАМЕРА ==="
curl -s http://localhost:8000/api/camera/1/snapshot 2>/dev/null | python3 -c "
import json,sys
try:
    d=json.load(sys.stdin)
    print(f'  is_live={d.get(\"is_live\")}, source={d.get(\"source\")}')
except: print('  ❌ invalid')
"

echo ""
echo "=== 6. DEPS В КОРНЕ (A2-артефакт) ==="
ROOT_DEPS=0
for d in fastapi pydantic pydantic_core starlette uvicorn anyio click h11 idna yaml _yaml cv2 numpy pytest _pytest; do
    [ -d "$d" ] && ROOT_DEPS=$((ROOT_DEPS+1)) && echo "  ⚠️ $d/ в корне"
done
for d in *.dist-info *.egg-info; do
    [ -d "$d" ] && ROOT_DEPS=$((ROOT_DEPS+1))
done
[ -d server/lib ] && ROOT_DEPS=$((ROOT_DEPS+1)) && echo "  ⚠️ server/lib/"
[ "$ROOT_DEPS" = "0" ] && echo "  ✅ корень чистый" || echo "  ❌ $ROOT_DEPS артефактов → нажми «Fix Deps Root»"

echo ""
echo "=== 7. CONFIG SANITY ==="
python3 -c "
import yaml
c = yaml.safe_load(open('server/config.yaml'))
print(f'  server.port={c[\"server\"][\"port\"]}')
print(f'  camera.mode={c[\"camera\"].get(\"mode\")}')
print(f'  camera.username={c[\"camera\"].get(\"username\", \"MISSING\")}')
print(f'  camera.mock_showcase={c[\"camera\"].get(\"mock_showcase\", False)}')
l1 = c['camera'].get('lanes', {}).get('1', {})
print(f'  camera.lanes[1].url={l1.get(\"url\", \"MISSING\")}')
" 2>/dev/null

echo ""
echo "=== 8. CONFIG.JSON (должен быть удалён) ==="
[ -f server/config.json ] && echo "  ❌ config.json существует → нажми «Fix Config»" || echo "  ✅ config.json нет"

echo ""
echo "=== 9. REGISTRY (mock 192.168.1.x?) ==="
python3 -c "
import json
d = json.load(open('registry/registry.json'))
devices = d.get('devices', {})
if not devices:
    print('  ⚠️ registry пуст (HB ещё не пришёл?)')
else:
    mocks = [k for k,v in devices.items() if str(v.get('ip','')).startswith('192.168.1.')]
    real = [k for k,v in devices.items() if str(v.get('ip','')).startswith('192.168.2.')]
    print(f'  Всего: {len(devices)}, real 192.168.2.x: {len(real)}, mock 192.168.1.x: {len(mocks)}')
    for k in real[:3]:
        v = devices[k]
        print(f'    ✅ {k}: {v.get(\"ip\")} ver={v.get(\"version\")} status={v.get(\"status\")}')
    if mocks:
        print(f'    ❌ mock: {mocks} → очисти registry/registry.json')
" 2>/dev/null

echo ""
echo "=== 10. REGISTRY SAVE FIX ==="
grep -q "self.save_registry()" server/modules/registry_manager.py 2>/dev/null \
    && grep -q "self.save_registry()" <(grep -A20 "def process_heartbeat" server/modules/registry_manager.py) 2>/dev/null \
    && echo "  ✅ save_registry в process_heartbeat" \
    || echo "  ❌ нет save_registry в process_heartbeat → нажми «Fix Registry Save»"

echo ""
echo "=== 11. HB LAST 5 MIN ==="
HB=$(find runtime/logs logs -name "*.log" -mmin -5 2>/dev/null | xargs -r grep -h "HB from" 2>/dev/null | wc -l)
[ "$HB" -gt 0 ] && echo "  ✅ $HB HB in last 5 min" || echo "  ⚠️ NO HB (board offline или asleep)"

echo ""
echo "=== 12. WS CLIENTS ==="
grep -iE "WS client" runtime/logs/dev.log 2>/dev/null | tail -3

echo ""
echo "=== 13. PYTEST ==="
pytest tests/ -q 2>&1 | tail -3

echo ""
echo "=== 14. GIT STATUS ==="
git status --short 2>/dev/null | head -10

echo ""
echo "=== 15. ВЕРДИКТ ==="
ISSUES=0
[ "$ROOT_DEPS" != "0" ] && ISSUES=$((ISSUES+1))
[ -f server/config.json ] && ISSUES=$((ISSUES+1))
pgrep -f "python3 -m server.main" >/dev/null || ISSUES=$((ISSUES+1))

if [ "$ISSUES" = "0" ]; then
    echo "  🟢 ALL CHECKS PASSED"
else
    echo "  🔴 $ISSUES CRITICAL ISSUES → нажми «Full Repair»"
fi
echo ""
echo "=============================================="
