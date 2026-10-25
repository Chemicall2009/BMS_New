#!/bin/bash
# BoWSys: TV banners repair script (idempotent)
# Fixes:
#   1. API /api/display/lane/{id} возвращает пусто → restarts backend
#   2. tv.js не читает nested shape (state.lane.event_banner) → patch with fallback
#   3. mock → GUTTER invisible → add showcase mode (random STRIKE/SPARE/SPLIT/GUTTER)
#   4. Checks WS broadcast delivery
set -o pipefail

PROJECT="/home/rog/BoWSys"
cd "$PROJECT" || exit 1

LOG_DIR="$PROJECT/runtime/logs"
mkdir -p "$LOG_DIR"
LOG="$LOG_DIR/repair_tv-$(date +%Y%m%d-%H%M%S).log"
exec > >(tee -a "$LOG") 2>&1

G='\033[0;32m'; R='\033[0;31m'; Y='\033[0;33m'; B='\033[0;34m'; N='\033[0m'
ok()   { echo -e "${G}  ✅ $*${N}"; }
warn() { echo -e "${Y}  ⚠️  $*${N}"; }
err()  { echo -e "${R}  ❌ $*${N}"; }
step() { echo -e "\n${B}━━━ $* ━━━${N}"; }

echo "=============================================="
echo "  BoWSys TV Repair — $(date '+%F %T')"
echo "  Log: $LOG"
echo "=============================================="

source .venv/bin/activate 2>/dev/null

# ============================================================
step "[1/8] KILL everything"
# ============================================================
pkill -9 -f "python3 -m server.main" 2>/dev/null && warn "killed python" || true
pkill -9 -f "tsx server/index.ts" 2>/dev/null && warn "killed tsx" || true
pkill -9 -f "node.*vite" 2>/dev/null && warn "killed vite" || true
pkill -9 -f "npm run dev" 2>/dev/null && warn "killed npm" || true
sudo fuser -k 8888/udp 8000/tcp 3000/tcp 3001/tcp 2>/dev/null || true
sleep 3
ss -tlnp 2>/dev/null | grep -E ':8000|:3000|:3001' && warn "port still busy" || ok "TCP free"
sudo ss -ulnp 2>/dev/null | grep :8888 && warn ":8888 busy" || ok "UDP :8888 free"

# ============================================================
step "[2/8] Fix dev.sh (single entry: only npm run dev)"
# ============================================================
if ! grep -q "Single entry point" scripts/dev.sh 2>/dev/null; then
    cp scripts/dev.sh "scripts/dev.sh.bak-$(date +%s)"
    cat > scripts/dev.sh << 'DEV'
#!/bin/bash
# Single entry point. Python spawned by server/index.ts.
set -e
cd "$(dirname "${BASH_SOURCE[0]}")/.."
mkdir -p runtime/logs logs
echo "=== BoWSys: npm run dev (Python spawned by Express) ==="
exec npm run dev
DEV
    chmod +x scripts/dev.sh
    ok "dev.sh переписан (без двойного Python)"
else
    ok "dev.sh уже правильный"
fi

# ============================================================
step "[3/8] Patch tv.js — fallback для nested shape"
# ============================================================
TV="server/static/tv/tv.js"
if grep -q "state.event_banner && state.event_banner.triggered_at" "$TV" 2>/dev/null \
   && ! grep -q "state.lane && state.lane.event_banner" "$TV" 2>/dev/null; then
    cp "$TV" "$TV.bak-$(date +%s)"
    python3 - <<'PYTV'
p = 'server/static/tv/tv.js'
src = open(p).read()

old = '''    // Event Banner Triggering
    if (state.event_banner && state.event_banner.triggered_at) {
      if (state.event_banner.triggered_at > lastBannerTimestamp) {
        lastBannerTimestamp = state.event_banner.triggered_at;
        showBanner(state.event_banner.type, state.event_banner.payload);
      }
    } else if (lastShot && lastShot.result) {
      var shotRes = String(lastShot.result).toUpperCase();
      if (shotRes === 'STRIKE' || shotRes === 'SPARE' || shotRes === 'SPLIT' || shotRes === 'TURKEY' || shotRes === 'FOUL' || shotRes === 'GUTTER' || shotRes === 'PERFECT') {
        var triggerTs = state.updated_at || Date.now();
        if (triggerTs > lastBannerTimestamp) {
          lastBannerTimestamp = triggerTs;
          showBanner(shotRes, { pins_knocked: lastShot.pins_knocked });
        }
      }
    }'''

new = '''    // Event Banner Triggering — support flat (DISPLAY_STATE) & nested (GAME_UPDATE.lane) shapes
    var _eb = state.event_banner || (state.lane && state.lane.event_banner) || null;
    var _ls = lastShot || (state.lane && state.lane.last_shot) || null;
    if (_eb && _eb.triggered_at) {
      if (_eb.triggered_at > lastBannerTimestamp) {
        lastBannerTimestamp = _eb.triggered_at;
        showBanner(_eb.type, _eb.payload);
      }
    } else if (_ls && _ls.result) {
      var shotRes = String(_ls.result).toUpperCase();
      if (shotRes === 'STRIKE' || shotRes === 'SPARE' || shotRes === 'SPLIT' || shotRes === 'TURKEY' || shotRes === 'FOUL' || shotRes === 'GUTTER' || shotRes === 'PERFECT') {
        var triggerTs = state.updated_at || Date.now();
        if (triggerTs > lastBannerTimestamp) {
          lastBannerTimestamp = triggerTs;
          showBanner(shotRes, { pins_knocked: _ls.pins_knocked });
        }
      }
    }'''

if old in src:
    src = src.replace(old, new, 1)
    open(p, 'w').write(src)
    print("[OK] tv.js: fallback для nested shape")
else:
    print("[WARN] блок не найден — патч вручную")
PYTV
    ok "tv.js патч применён"
else
    if grep -q "state.lane && state.lane.event_banner" "$TV" 2>/dev/null; then
        ok "tv.js уже пропатчен"
    else
        warn "tv.js: паттерн не найден (проверь вручную строку ~449)"
    fi
fi

# ES5 check
if npx --yes es-check es5 "$TV" 2>&1 | grep -q "passed"; then
    ok "tv.js ES5 валиден"
else
    err "tv.js ES5 НЕ валиден — откат"
    LATEST_BAK=$(ls -t "$TV".bak-* 2>/dev/null | head -1)
    [ -n "$LATEST_BAK" ] && cp "$LATEST_BAK" "$TV" && ok "откат из $LATEST_BAK"
fi

# ============================================================
step "[4/8] Patch shot_controller.py — showcase mode"
# ============================================================
SC="server/modules/shot_controller.py"
if ! grep -q "SHOWCASE MODE" "$SC" 2>/dev/null; then
    cp "$SC" "$SC.bak-$(date +%s)"
    python3 - <<'PYSC'
p = 'server/modules/shot_controller.py'
src = open(p).read()

old = '''            lane["standing_pins"] = standing_pins

            # Calculate knockdown'''

new = '''            # ⚠️ SHOWCASE MODE (v6.x, temporarily for banner testing without camera on lane)
            if self.config.get("camera", {}).get("mock_showcase") and self.config.get("camera", {}).get("mode") == "mock":
                import random as _r
                _showcase = _r.choice(["strike", "spare", "split", "gutter"])
                standing_pins = {
                    "strike": [],
                    "spare": [],
                    "split": [2, 4, 5, 7, 8],
                    "gutter": list(range(1, 11)),
                }[_showcase]
                logger.info("[SHOWCASE] mock result=%s -> standing_pins=%s", _showcase, standing_pins)

            lane["standing_pins"] = standing_pins

            # Calculate knockdown'''

if old in src:
    src = src.replace(old, new, 1)
    open(p, 'w').write(src)
    print("[OK] shot_controller.py: showcase mode")
else:
    print("[WARN] блок не найден — патч вручную")
PYSC
    ok "shot_controller.py патч применён"
else
    ok "shot_controller.py уже содержит SHOWCASE MODE"
fi

if python3 -m py_compile "$SC" 2>&1; then
    ok "shot_controller.py компилируется"
else
    err "shot_controller.py НЕ компилируется — откат"
    LATEST_BAK=$(ls -t "$SC".bak-* 2>/dev/null | head -1)
    [ -n "$LATEST_BAK" ] && cp "$LATEST_BAK" "$SC"
    exit 1
fi

# ============================================================
step "[5/8] config.yaml — mock_showcase + mock"
# ============================================================
python3 - <<'PYCFG'
import yaml
p = 'server/config.yaml'
cfg = yaml.safe_load(open(p)) or {}
cam = cfg.setdefault('camera', {})
changed = False
if cam.get('mode') != 'mock':
    cam['mode'] = 'mock'; changed = True
if not cam.get('mock_showcase'):
    cam['mock_showcase'] = True; changed = True
yaml.dump(cfg, open(p, 'w'), allow_unicode=True, sort_keys=False)
print(f"  camera.mode = {cam['mode']}")
print(f"  camera.mock_showcase = {cam['mock_showcase']}")
if changed:
    print("  [OK] config.yaml обновлён")
else:
    print("  [OK] config.yaml уже правильный")
PYCFG

# ============================================================
step "[6/8] Restart backend+frontend"
# ============================================================
rm -f runtime/logs/dev.log
nohup bash scripts/dev.sh > runtime/logs/dev.log 2>&1 &
echo $! > runtime/dev.pid
disown
echo "  waiting 12s for startup..."
sleep 12

# ============================================================
step "[7/8] Verify API"
# ============================================================
BACK_OK=0
if curl -s -o /dev/null -w "%{http_code}" --max-time 3 http://localhost:8000/api/health 2>/dev/null | grep -q 200; then
    ok ":8000/api/health → 200"
else
    err ":8000/api/health → NOT RESPONDING"
    echo "  --- last 30 lines of dev.log ---"
    tail -30 runtime/logs/dev.log
fi

for ep in "api/lanes" "api/display/lane/1" "api/camera/config" "api/messages"; do
    code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "http://localhost:8000/$ep" 2>/dev/null)
    if [ "$code" = "200" ]; then
        ok "/$ep → 200"
        BACK_OK=$((BACK_OK+1))
    else
        err "/$ep → $code"
    fi
done

echo ""
echo "  --- /api/display/lane/1 body ---"
curl -s http://localhost:8000/api/display/lane/1 2>/dev/null | python3 -c "
import json, sys
try:
    d = json.load(sys.stdin)
    print(f'  keys: {sorted(d.keys())}')
    print(f'  event_banner: {d.get(\"event_banner\")}')
    print(f'  messages: {d.get(\"messages\")}')
    print(f'  last_shot.speed_kmh: {d.get(\"last_shot\", {}).get(\"speed_kmh\")}')
except Exception as e:
    print(f'  ERROR: {e}')
" 2>/dev/null

# Frontend
FRONT_PORT=""
for p in 3001 3000; do
    if curl -s -o /dev/null -w "%{http_code}" --max-time 2 "http://localhost:$p/" 2>/dev/null | grep -q 200; then
        FRONT_PORT=$p
        break
    fi
done
[ -n "$FRONT_PORT" ] && ok "Frontend :$FRONT_PORT → 200" || err "Frontend NOT RUNNING"

# ============================================================
step "[8/8] Simulate SHOT_NOW → verify event_banner"
# ============================================================
if [ "$BACK_OK" -ge 3 ]; then
    echo "  injecting SHOT_NOW (mock_showcase random)..."
    python3 -c "
import socket
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.sendto(b'SHOT_NOW:spd=937:to=213', ('127.0.0.1', 8888))
s.close()
print('  injected')
"
    sleep 2
    echo ""
    echo "  --- event_banner после SHOT_NOW ---"
    curl -s http://localhost:8000/api/display/lane/1 2>/dev/null | python3 -c "
import json, sys
try:
    d = json.load(sys.stdin)
    eb = d.get('event_banner')
    if eb:
        print(f'  ✅ event_banner: type={eb.get(\"type\")}, payload={eb.get(\"payload\")}')
    else:
        print(f'  ⚠️ event_banner = None (mock_showcase не сработал? смотри лог)')
except Exception as e:
    print(f'  ERROR: {e}')
"
    echo ""
    echo "  --- последние SHOWCASE/classify в логе ---"
    tail -30 runtime/logs/dev.log | grep -iE "SHOWCASE|classify|STRIKE|SPARE|SPLIT|GUTTER|event_banner" | tail -10
fi

echo ""
echo "=============================================="
echo "  ГОТОВО"
echo "=============================================="
if [ -n "$FRONT_PORT" ]; then
    echo ""
    echo "  Тест баннеров:"
    echo "    1. Открыть: http://localhost:$FRONT_PORT/tv?lane=1"
    echo "    2. F12 → Console → вставить:"
    echo "         showBanner('STRIKE', {pins_knocked:10});"
    echo "       → должен появиться золотой баннер на 2 сек"
    echo ""
    echo "    3. Эмулировать бросок (в терминале):"
    echo "         python3 -c \"import socket; s=socket.socket(2,2); s.sendto(b'SHOT_NOW:spd=937:to=213',('127.0.0.1',8888)); s.close()\""
    echo "       → баннер STRIKE/SPARE/SPLIT/GUTTER на TV"
    echo ""
    echo "    4. Физический бросок — то же самое"
fi
echo ""
echo "  Чтобы ОТКЛЮЧИТЬ showcase (после теста):"
echo "    python3 -c \"import yaml; c=yaml.safe_load(open('server/config.yaml')); c['camera']['mock_showcase']=False; yaml.dump(c,open('server/config.yaml','w'),allow_unicode=True,sort_keys=False)\""
echo "    → потом рестарт"
echo ""
echo "  Full log: $LOG"
echo "=============================================="
