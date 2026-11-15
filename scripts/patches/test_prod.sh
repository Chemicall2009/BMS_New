#!/usr/bin/env bash
set -uo pipefail

HOST="${HOST:-192.168.2.62}"
PORT="${PORT:-3000}"
BASE="http://${HOST}:${PORT}"

PASS=0
FAIL=0
WARN=0

check() {
    local name="$1"
    local status="$2"
    if [ "$status" = "PASS" ]; then
        echo "  ✅ $name"
        PASS=$((PASS+1))
    elif [ "$status" = "WARN" ]; then
        echo "  ⚠️  $name"
        WARN=$((WARN+1))
    else
        echo "  ❌ $name"
        FAIL=$((FAIL+1))
    fi
}

echo "═══════════════════════════════════════════════════════════"
echo " ТЕСТ ПРОДА: ${BASE}"
echo " $(date)"
echo "═══════════════════════════════════════════════════════════"
echo ""

# ═══════════════════════════════════════════════════════════
# 1. Health / version
# ═══════════════════════════════════════════════════════════
echo "── 1. Health / Version ──"
HEALTH=$(curl -s --max-time 5 "${BASE}/api/health" 2>/dev/null)
if echo "$HEALTH" | grep -q '"status":"ok"'; then
    check "Health OK" PASS
    echo "     $(echo "$HEALTH" | python3 -c "import sys,json; j=json.load(sys.stdin); print(f\"version={j.get('version')} lanes={j.get('lanes_count')} ws={j.get('ws_subscribers')}\")" 2>/dev/null)"
else
    check "Health FAIL: $HEALTH" FAIL
fi

VER=$(curl -s --max-time 5 "${BASE}/api/version" 2>/dev/null | python3 -c "import sys,json; print(json.load(sys.stdin).get('server','?'))" 2>/dev/null || echo "?")
if [ "$VER" = "5.12.1" ]; then
    check "Version: $VER" PASS
else
    check "Version mismatch: $VER" WARN
fi
echo ""

# ═══════════════════════════════════════════════════════════
# 2. Bundle hash
# ═══════════════════════════════════════════════════════════
echo "── 2. Bundle hash ──"
BUNDLE=$(curl -s --max-time 5 "${BASE}/" 2>/dev/null | grep -oE 'index-[A-Za-z0-9_-]+\.js' | head -1)
# Динамически: сравнить с локальным dist/
LOCAL_BUNDLE=$(ls dist/assets/index-*.js 2>/dev/null | head -1 | sed 's|.*/||')
if [ -z "$LOCAL_BUNDLE" ]; then
    check "Bundle = $BUNDLE (локальный dist/ не найден — пропускаю)" WARN
elif [ "$BUNDLE" = "$LOCAL_BUNDLE" ]; then
    check "Bundle = $BUNDLE (совпадает с локальным)" PASS
else
    check "Bundle = $BUNDLE (ожидался $LOCAL_BUNDLE — пересобери)" FAIL
fi

# Проверка build-marker в bundle (через curl)
if [ -n "$BUNDLE" ]; then
    MARKER=$(curl -s --max-time 10 "${BASE}/assets/${BUNDLE}" 2>/dev/null | grep -oE 'BUILD-MARKER-v[0-9]{8}-[0-9]{6}' | head -1)
    if [ -n "$MARKER" ]; then
        check "Build-marker: $MARKER" PASS
    else
        check "Build-marker НЕ найден в bundle" WARN
    fi
fi
echo ""

# ═══════════════════════════════════════════════════════════
# 3. Все ключевые endpoints
# ═══════════════════════════════════════════════════════════
echo "── 3. Endpoints ──"
ENDPOINTS=(
    "/api/health"
    "/api/version"
    "/api/lanes"
    "/api/lanes/1"
    "/api/camera/1/calibration"
    "/api/camera/1/reference_status"
    "/api/camera/presets"
    "/api/firmware/status"
    "/api/settings"
    "/api/tariffs"
    "/api/registry"
    "/api/stats"
    "/api/android-tv/list"
    "/api/backups"
)
for ep in "${ENDPOINTS[@]}"; do
    CODE=$(curl -s -o /dev/null -w "%{http_code}" -m 5 "${BASE}${ep}" 2>/dev/null || echo "000")
    if [ "$CODE" = "200" ]; then
        check "$ep → $CODE" PASS
    else
        check "$ep → $CODE" FAIL
    fi
done
echo ""

# ═══════════════════════════════════════════════════════════
# 4. Проверка .trim() корня — все имена строки?
# ═══════════════════════════════════════════════════════════
echo "── 4. Players name (защита от .trim на числе) ──"
NAMES=$(curl -s --max-time 5 "${BASE}/api/lanes" 2>/dev/null | python3 -c "
import sys, json
try:
    data = json.load(sys.stdin)
    lanes = data.get('lanes', data) if isinstance(data, dict) else data
    if isinstance(lanes, dict): lanes = list(lanes.values())
    bad = []
    total = 0
    for lane in lanes:
        for p in lane.get('players', []):
            total += 1
            n = p.get('name')
            if not isinstance(n, str):
                bad.append(f\"lane{lane.get('id')}: {repr(n)} ({type(n).__name__})\")
    if bad:
        print('BAD:' + '|'.join(bad))
    else:
        print(f'OK:{total}')
except Exception as e:
    print(f'ERR:{e}')
" 2>/dev/null)

case "$NAMES" in
    OK:*)
        check "Все ${NAMES#OK:} игроков имеют string name" PASS
        ;;
    BAD:*)
        check "Есть числовые name: ${NAMES#BAD:}" WARN
        ;;
    *)
        check "Не удалось проверить: $NAMES" WARN
        ;;
esac
echo ""

# ═══════════════════════════════════════════════════════════
# 5. fsync=False — быстрая запись?
# ═══════════════════════════════════════════════════════════
echo "── 5. Тайминг manual_shot (fsync=False должен быть < 50ms) ──"
# Проверим что lane 1 в игре (или стартуем временно)
L1_STATUS=$(curl -s -m 5 "${BASE}/api/lanes/1" 2>/dev/null | python3 -c "import sys,json; d=json.load(sys.stdin); l=d.get('lane',d); print(l.get('status','?'))" 2>/dev/null)
echo "  Lane 1 status: $L1_STATUS"

TIMES=()
for i in 1 2 3 4 5; do
    t0=$(date +%s%N)
    curl -s -X POST "${BASE}/api/lanes/1/manual_shot" \
        -H 'Content-Type: application/json' \
        -d '{"pins_hit": 8, "speed_cms": 800}' > /dev/null 2>&1
    t1=$(date +%s%N)
    ms=$(( (t1 - t0) / 1000000 ))
    TIMES+=($ms)
    sleep 1
done

MAX_TIME=0
TOTAL=0
for t in "${TIMES[@]}"; do
    [ $t -gt $MAX_TIME ] && MAX_TIME=$t
    TOTAL=$((TOTAL + t))
done
AVG=$((TOTAL / 5))
echo "  Времена: ${TIMES[*]} ms"
echo "  Avg: ${AVG} ms, Max: ${MAX_TIME} ms"

if [ $MAX_TIME -lt 50 ]; then
    check "manual_shot max < 50ms (fsync=False работает)" PASS
elif [ $MAX_TIME -lt 200 ]; then
    check "manual_shot max $MAX_TIME ms — терпимо" WARN
else
    check "manual_shot max $MAX_TIME ms — БЛОКИРОВКА" FAIL
fi
echo ""

# ═══════════════════════════════════════════════════════════
# 6. Event loop lag
# ═══════════════════════════════════════════════════════════
echo "── 6. Event loop lag (snapshot) ──"
LAG=$(curl -s -X POST "${BASE}/api/system/profile" \
    -H 'Content-Type: application/json' \
    -d '{"mode":"snapshot"}' 2>/dev/null | python3 -c "
import sys, json
try:
    j = json.load(sys.stdin)
    print(j.get('app', {}).get('event_loop_lag_ms', '?'))
except: print('?')
" 2>/dev/null)

if [ "$LAG" != "?" ]; then
    LAG_INT=${LAG%.*}
    if [ "${LAG_INT:-999}" -lt 20 ]; then
        check "Event loop lag ${LAG}ms — отлично" PASS
    elif [ "${LAG_INT:-999}" -lt 50 ]; then
        check "Event loop lag ${LAG}ms — норма" PASS
    else
        check "Event loop lag ${LAG}ms — высоко" WARN
    fi
else
    check "Event loop lag недоступен" WARN
fi
echo ""

# ═══════════════════════════════════════════════════════════
# 7. Android TV — реестр и discovery
# ═══════════════════════════════════════════════════════════
echo "── 7. Android TV ──"
ATV=$(curl -s -m 5 "${BASE}/api/android-tv/list" 2>/dev/null | python3 -c "
import sys, json
try:
    j = json.load(sys.stdin)
    devs = j.get('devices', [])
    online = sum(1 for d in devs if d.get('online'))
    print(f'{len(devs)}:{online}')
except: print('?')
" 2>/dev/null)
if [ "$ATV" != "?" ]; then
    TOTAL_ATV=${ATV%:*}
    ONLINE_ATV=${ATV#*:}
    check "Android TV: всего $TOTAL_ATV, online $ONLINE_ATV" PASS
else
    check "Android TV API не отвечает" WARN
fi
echo ""

# ═══════════════════════════════════════════════════════════
# 8. Профилирование — доступно?
# ═══════════════════════════════════════════════════════════
echo "── 8. Profiling endpoint ──"
PROF_CODE=$(curl -s -o /dev/null -w "%{http_code}" -m 10 -X POST "${BASE}/api/system/profile" \
    -H 'Content-Type: application/json' \
    -d '{"mode":"snapshot"}' 2>/dev/null)
if [ "$PROF_CODE" = "200" ]; then
    check "/api/system/profile → 200" PASS
else
    check "/api/system/profile → $PROF_CODE" FAIL
fi
echo ""

# ═══════════════════════════════════════════════════════════
# 9. WebSocket (проверка через /api/health ws_subscribers)
# ═══════════════════════════════════════════════════════════
echo "── 9. WebSocket ──"
WS_SUBS=$(echo "$HEALTH" | python3 -c "import sys,json; print(json.load(sys.stdin).get('ws_subscribers', 0))" 2>/dev/null)
echo "  ws_subscribers: $WS_SUBS"
if [ "${WS_SUBS:-0}" -gt 0 ]; then
    check "WS активен ($WS_SUBS подключений)" PASS
else
    check "WS: 0 подписчиков (нет открытых TV/админок)" WARN
fi
echo ""

# ═══════════════════════════════════════════════════════════
# 10. Проверка HTML — нет битых ссылок
# ═══════════════════════════════════════════════════════════
echo "── 10. HTML — все ресурсы существуют ──"
HTML=$(curl -s -m 5 "${BASE}/" 2>/dev/null)
BROKEN=0
for asset in $(echo "$HTML" | grep -oE '(href|src)="[^"]+\.(js|css)"' | sed -E 's/(href|src)="//;s/"//'); do
    if [[ "$asset" == http* ]]; then continue; fi
    CODE=$(curl -s -o /dev/null -w "%{http_code}" -m 5 "${BASE}${asset}" 2>/dev/null || echo "000")
    if [ "$CODE" != "200" ]; then
        echo "     ❌ $asset → $CODE"
        BROKEN=$((BROKEN + 1))
    fi
done
if [ $BROKEN -eq 0 ]; then
    check "Все JS/CSS ресурсы доступны" PASS
else
    check "$BROKEN битых ресурсов" FAIL
fi
echo ""

# ═══════════════════════════════════════════════════════════
# ИТОГ
# ═══════════════════════════════════════════════════════════
echo "═══════════════════════════════════════════════════════════"
echo " ИТОГ:"
echo "   ✅ PASS: $PASS"
echo "   ⚠️  WARN: $WARN"
echo "   ❌ FAIL: $FAIL"
echo "═══════════════════════════════════════════════════════════"

if [ $FAIL -gt 0 ]; then
    echo ""
    echo " Есть FAIL — требуют внимания."
    exit 1
elif [ $WARN -gt 0 ]; then
    echo ""
    echo " Всё работает, есть WARN (не критично)."
    exit 0
else
    echo ""
    echo " 🎉 Всё идеально."
    exit 0
fi
