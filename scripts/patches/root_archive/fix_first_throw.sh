#!/usr/bin/env bash
# fix_first_throw.sh
#   Пинсеттер делает цикл при старте игры даже в случае "1st ball + 10 pins"
#   → флаг 2ND флипается в HIGH → первый бросок обрабатывается как 2-й.
#
#   Скрипт:
#     1. Показывает текущий _run_preflight / start_game / _start_new_game
#     2. Показывает все CYCLE / POWER_ON вызовы
#     3. --fix : добавляет SKIP в preflight (камера-first, без CYCLE)
#     4. --no-power-on : дополнительно не отправлять POWER_ON если pinsetter уже ON
#
#   Идемпотентен. Backup в _patch_backups/first-throw-fix-<ts>/
set -uo pipefail

ROOT=/home/rog/BoWSys
FASTAPI=server/api/fastapi_app.py
SHOTCTRL=server/modules/shot_controller.py
FBOX=fbox32/Fbox7/Fbox7.ino
HOST=${HOST:-192.168.2.62}
DEPLOY=0
BUILD=1
FIX=0
FIX_POWER=0
for a in "$@"; do
  case "$a" in
    --fix)             FIX=1 ;;
    --no-power-on)     FIX_POWER=1; FIX=1 ;;
    --deploy)          DEPLOY=1 ;;
    --no-deploy)       DEPLOY=0 ;;
    --no-build)        BUILD=0 ;;
    --build)           BUILD=1 ;;
    -h|--help)         sed -n '2,15p' "$0"; exit 0 ;;
    *) echo "Unknown arg: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"

# ═══════════════════════════════════════════════════════════════
# 1. ДИАГНОСТИКА
# ═══════════════════════════════════════════════════════════════

echo "═══ 1. _run_preflight body ═══"
awk '
  /async def _run_preflight|def _run_preflight/ { in_fn=1; print NR": "$0; next }
  in_fn && /^async def |^def |^@app\./ && !/_run_preflight/ { in_fn=0; exit }
  in_fn { print NR": "$0 }
' "$FASTAPI" | head -120 | sed 's/^/   /'
echo ""

echo "═══ 2. start_game endpoint ═══"
awk '
  /async def start_game|@app\.post.*\/lanes\/\{lane_id\}\/start/ { in_fn=1; print NR": "$0; next }
  in_fn && /^async def |^@app\./ && !/start_game/ { in_fn=0; exit }
  in_fn { print NR": "$0 }
' "$FASTAPI" | head -80 | sed 's/^/   /'
echo ""

echo "═══ 3. _start_new_game в shot_controller ═══"
awk '
  /async def _start_new_game|def _start_new_game/ { in_fn=1; print NR": "$0; next }
  in_fn && /^async def |^def / && !/_start_new_game/ { in_fn=0; exit }
  in_fn { print NR": "$0 }
' "$SHOTCTRL" | head -60 | sed 's/^/   /'
echo ""

echo "═══ 4. Все CYCLE / HALF_CYCLE / STRIKE_PULSE / MOD_1_2 ═══"
grep -rn -E '\.cycle\(|\.half_cycle\(|\.strike_pulse\(|\.mod_1_2\(' server/ --include='*.py' | grep -v '__pycache__' | sed 's/^/   /'
echo ""

echo "═══ 5. Все POWER_ON вызовы ═══"
grep -rn -E 'power_on|POWER_ON' server/ --include='*.py' | grep -v '__pycache__' | sed 's/^/   /'
echo ""

echo "═══ 6. FBox firmware: handleServerCommand POWER_ON / CYCLE ═══"
grep -n -A15 'handleServerCommand' "$FBOX" 2>/dev/null | head -50 | sed 's/^/   /'
echo ""

echo "═══ 7. Settings (live) ═══"
curl -s "http://$HOST:3000/api/settings" | python3 -c "
import sys, json
try:
    d = json.load(sys.stdin); gs = d.get('gameSettings', {})
    print(f\"  preflightEnabled:        {gs.get('preflightEnabled')}\")
    print(f\"  rakeControlEnabled:      {gs.get('rakeControlEnabled')}\")
    print(f\"  strikeModifierWindowMs:  {gs.get('strikeModifierWindowMs')}\")
    print(f\"  pulseCycleMs:            {gs.get('pulseCycleMs')}\")
    print(f\"  preflightCycleWaitSec:   {gs.get('preflightCycleWaitSec')}\")
except Exception as e:
    print(f'  (error: {e})')
" 2>&1 | sed 's/^/   /'
echo ""

echo "═══ 8. FBox log: последние UDP→ команды (5 мин) ═══"
ssh bowling@$HOST 'journalctl -u bowsys --since "5 minutes ago" --no-pager 2>/dev/null | grep -iE "UDP→.*(CYCLE|POWER|MOD_1_2|STRIKE|HALF)" | tail -20' 2>&1 | sed 's/^/   /'
echo ""

echo "═══ 9. Lane state (live) ═══"
curl -s "http://$HOST:3000/api/lanes/1" | python3 -c "
import sys, json
try:
    l = json.load(sys.stdin)['lane']
    print(f\"  status:        {l.get('status')}\")
    print(f\"  currentFrame:  {l.get('currentFrame')}\")
    print(f\"  ballInFrame:   {l.get('ballInFrame')}\")
    print(f\"  pinsetter2nd:  {l.get('pinsetter2nd')}\")
    print(f\"  standingPins:  {l.get('standingPins')}\")
    pf = l.get('preflight')
    if pf: print(f\"  preflight:     {pf}\")
except Exception as e:
    print(f'  (error: {e})')
" 2>&1 | sed 's/^/   /'
echo ""

# ═══════════════════════════════════════════════════════════════
# 2. ФИКС
# ═══════════════════════════════════════════════════════════════

if [[ "$FIX" != "1" ]]; then
    cat <<'EOF'
════════════════════════════════════════════════════════════════════
ЭТАЛОННЫЙ ТЕСТ (чтобы понять, где CYCLE):
════════════════════════════════════════════════════════════════════
1. Стоп текущей игры:
     curl -X POST http://192.168.2.62:3000/api/lanes/1/stop

2. Временно выключи preflight:
     curl -X PUT http://192.168.2.62:3000/api/settings \
       -H 'Content-Type: application/json' \
       -d '{"gameSettings":{"preflightEnabled":false}}'

3. Запусти игру:
     curl -X POST http://192.168.2.62:3000/api/lanes/1/start \
       -H 'Content-Type: application/json' \
       -d '{"players":["T"],"duration":30,"tariff_id":"1","payment_type":"prepaid"}'

4. Смотри логи FBox:
     ssh bowling@192.168.2.62 'journalctl -u bowsys -n 50 | grep "UDP→"'

ИНТЕРПРЕТАЦИЯ:
  • CYCLE есть при preflightEnabled=false → проблема НЕ в preflight (POWER_ON или другой путь)
  • CYCLE нет при preflightEnabled=false → проблема в preflight (не skip-ит)

Пришли вывод секций 1-9 + результат теста.
Дам точечный фикс. Или запусти ./fix_first_throw.sh --fix
для добавления SKIP в preflight (безопасный, камера-first).
EOF
    exit 0
fi

# ═══════════════════════════════════════════════════════════════
# 3. ПРИМЕНИТЬ ФИКС
# ═══════════════════════════════════════════════════════════════

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/first-throw-fix-$TS"
mkdir -p "$BK"
cp "$FASTAPI" "$BK/fastapi_app.py.bak"
[[ -f "$SHOTCTRL" ]] && cp "$SHOTCTRL" "$BK/shot_controller.py.bak"
echo "📦 Backup → $BK/"
echo ""

# ── Патч 1: SKIP в _run_preflight ─────────────────────────────────
echo "═══ Патч 1: SKIP в _run_preflight ═══"
python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("server/api/fastapi_app.py")
src = p.read_text()
orig = src

MARKER = "PREFLIGHT_SKIP_FIRST_V1"
if MARKER in src:
    print("   ℹ️  уже пропатчен (PREFLIGHT_SKIP_FIRST_V1 есть)")
    sys.exit(0)

# Найти начало _run_preflight, найти первые строки, вставить SKIP после initial checks
m = re.search(r'(async def _run_preflight[^\n]*\n(?:[ \t]*#.*\n|[ \t]*"""[^"]*"""\n)*)', src)
if not m:
    # Просто после def
    m = re.search(r'(async def _run_preflight[^\n]*\n)', src)
if not m:
    print("   ❌ не нашёл `async def _run_preflight`")
    sys.exit(1)

start = m.end()

# Найти первую строку после def — там обычно проверки статуса
# Ищем строку с `if lane` или `lane = state_mgr.lanes`
# Вставим наш блок после первых 3-5 строк (после базовых проверок)
# Но чтобы не сломать — вставим в самое начало функции, сразу после docstring

# Возьмём тело до первой CYCLE-команды или до `wait_for(camera`
body_start = start
# Найдём первое вхождение `.cycle(` или `udp_sender` или `camera_client.get_standing_pins`
first_cycle = src.find(".cycle(", start)
first_camera = src.find("camera_client.get_standing_pins", start)
first_action = min(
    x for x in [first_cycle, first_camera] if x > 0
) if (first_cycle > 0 or first_camera > 0) else None

if first_action is None:
    print("   ❌ не нашёл ни .cycle(, ни camera_client.get_standing_pins в _run_preflight")
    sys.exit(1)

# Определяем отступ по первой строке тела
# Найти первую непустую, не-комментарий строку
indent_match = re.search(r'\n([ \t]+)\S', src[start:first_action])
if not indent_match:
    print("   ❌ не смог определить отступ")
    sys.exit(1)
indent = indent_match.group(1)

# Вставляем блок СРАЗУ в начало функции, после docstring
# Найдём конец docstring если есть
insert_pos = start
docstring_match = re.search(r'\n[ \t]*"""(.*?)"""\n', src[start:start+500], re.DOTALL)
if docstring_match:
    insert_pos = start + docstring_match.end()
else:
    # если нет docstring — вставляем прямо после первой строки с def
    pass

skip_block = f'''
{indent}# {MARKER}: SKIP cycle if 1st ball + 10 pins (prevents 2ND flag flip)
{indent}try:
{indent}    _pf_ps2 = bool(lane.get("pinsetter_2nd", False))
{indent}except Exception:
{indent}    _pf_ps2 = False
{indent}if not _pf_ps2:
{indent}    # 1st ball — try camera first, don't send any cycle
{indent}    _pf_pins = None
{indent}    try:
{indent}        _pf_pins = await asyncio.wait_for(camera_client.get_standing_pins(lane_id), timeout=3.0)
{indent}    except Exception:
{indent}        _pf_pins = None
{indent}    _pf_skip = None
{indent}    if _pf_pins is None:
{indent}        _pf_skip = "skip_camera_offline_1st"
{indent}    elif len(_pf_pins) == 10:
{indent}        _pf_skip = "skip_1st_all_standing"
{indent}    if _pf_skip:
{indent}        lane["preflight"] = {{
{indent}            "running": False,
{indent}            "was_2nd": _pf_ps2,
{indent}            "camera_ok": _pf_pins is not None,
{indent}            "pins_before": list(_pf_pins) if _pf_pins else [],
{indent}            "pins_after": list(_pf_pins) if _pf_pins else [],
{indent}            "action": _pf_skip,
{indent}            "at": time.time(),
{indent}        }}
{indent}        logger.info("[preflight] %s — no CYCLE (2ND stays LOW)", _pf_skip)
{indent}        try:
{indent}            await _notify("STATUS", {{"lane_id": lane_id, "lane": lane_to_camel(lane)}})
{indent}        except Exception:
{indent}            pass
{indent}        return

'''

src = src[:insert_pos] + skip_block + src[insert_pos:]

p.write_text(src)
print(f"   ✅ вставлен PREFLIGHT_SKIP_FIRST_V1 (indent={len(indent)})")
PY

# ── Патч 2: не отправлять POWER_ON если уже ON (опционально) ────────
if [[ "$FIX_POWER" == "1" ]]; then
    echo ""
    echo "═══ Патч 2: не отправлять POWER_ON если уже ON ═══"
    python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("server/api/fastapi_app.py")
src = p.read_text()

MARKER = "POWER_ON_GUARD_V1"
if MARKER in src:
    print("   ℹ️  уже пропатчен")
    sys.exit(0)

# Ищем `udp_sender.power_on(fbox_ip)` в start_game
# Нужен контекст: `fbox_ip = ...` и `udp_sender.power_on(...)`
m = re.search(
    r'(\n[ \t]*)(udp_sender\.power_on\(fbox_ip\))',
    src,
)
if not m:
    print("   ⚠️  не нашёл `udp_sender.power_on(fbox_ip)` — пропускаю")
    sys.exit(0)

indent = m.group(1)
orig = m.group(0)
new = (
    f'{indent}# {MARKER}: skip POWER_ON if pinsetter already ON\n'
    f'{indent}try:\n'
    f'{indent}    _dev = registry_mgr.get_device(f"fbox_lane{{lane_id}}") or {{}}\n'
    f'{indent}    _pwr_on = bool((_dev.get("relays") or {{}}).get("pwr"))\n'
    f'{indent}except Exception:\n'
    f'{indent}    _pwr_on = False\n'
    f'{indent}if not _pwr_on:\n'
    f'{indent}    udp_sender.power_on(fbox_ip)\n'
    f'{indent}else:\n'
    f'{indent}    logger.info("start_game: pinsetter already ON — skip POWER_ON")\n'
)
src = src.replace(orig, new, 1)
p.write_text(src)
print("   ✅ вставлен POWER_ON_GUARD_V1")
PY
fi

# ── py_compile ──────────────────────────────────────────────────────
echo ""
echo "═══ py_compile ═══"
if ! python3 -m py_compile "$FASTAPI"; then
    echo "   ❌ syntax error — откат"
    cp "$BK/fastapi_app.py.bak" "$FASTAPI"
    exit 1
fi
echo "   ✅ OK"

echo ""
echo "═══ Diff (только наши маркеры) ═══"
diff -u "$BK/fastapi_app.py.bak" "$FASTAPI" | grep -E '^[+-].*(PREFLIGHT_SKIP|POWER_ON_GUARD|_pf_skip|_pwr_on|_pf_ps2)' | sed 's/^/   /' || true

# ── Build + Deploy ──────────────────────────────────────────────────
if [[ "$BUILD" == "1" ]]; then
    echo ""
    echo "═══ vite build ═══"
    if ! npx vite build; then
        echo "❌ build failed — откат"
        cp "$BK/fastapi_app.py.bak" "$FASTAPI"
        exit 1
    fi
    echo "   ✅ Build OK"
fi

if [[ "$DEPLOY" == "1" ]]; then
    if [[ "$BUILD" != "1" ]]; then
        echo "⚠️  --deploy без --build — отказ"
        exit 1
    fi
    echo ""
    echo "═══ Deploy ═══"
    if ! PROD_HOST=192.168.2.62 ./scripts/deploy.sh; then
        echo "❌ deploy failed"
        exit 1
    fi
    echo "   ✅ Deployed"

    echo ""
    echo "═══ Проверка на проде ═══"
    ssh bowling@192.168.2.62 'grep -q "PREFLIGHT_SKIP_FIRST_V1" /home/bowling/BoWSys/server/api/fastapi_app.py && echo "   ✅ патч на проде" || echo "   ❌ патч НЕ на проде"' 2>&1
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ПОСЛЕ ДЕПЛОЯ — перезапусти бэкенд:
════════════════════════════════════════════════════════════════════
   ssh bowling@192.168.2.62 'sudo systemctl restart bowsys'

════════════════════════════════════════════════════════════════════
ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. Выключи preflight (для чистого теста):
     curl -X PUT http://192.168.2.62:3000/api/settings \
       -H 'Content-Type: application/json' \
       -d '{"gameSettings":{"preflightEnabled":false}}'

2. Стоп → ПУСК игры

3. Смотри: пинсеттер крутит?
   • НЕ крутит → проблема была в preflight (SKIP теперь работает)
     Включи preflight обратно и проверь ещё раз
   • ВСЁ РАВНО крутит → проблема в POWER_ON (hardware)

4. Если проблема в POWER_ON — запусти:
     ./fix_first_throw.sh --fix --no-power-on --deploy

════════════════════════════════════════════════════════════════════
ЛОГИ (после ПУСК с preflightEnabled=true):
════════════════════════════════════════════════════════════════════
   ssh bowling@192.168.2.62 'journalctl -u bowsys -n 30 | grep -E "preflight|PREFLIGHT|POWER_ON"'

Ожидаемо:
   [preflight] skip_1st_all_standing — no CYCLE (2ND stays LOW)
   или
   [preflight] skip_camera_offline_1st — no CYCLE (2ND stays LOW)
EOF
