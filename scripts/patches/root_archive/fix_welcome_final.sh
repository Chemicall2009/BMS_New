#!/usr/bin/env bash
set -uo pipefail
ROOT=/home/rog/BoWSys
FASTAPI=server/api/fastapi_app.py
TVPANEL=src/modules/TvPanel/TvPanel.tsx
HOST=192.168.2.61
DEPLOY=0
for a in "$@"; do
  case "$a" in
    --deploy) DEPLOY=1 ;;
    -h|--help) echo "Usage: $0 [--deploy]"; exit 0 ;;
    *) echo "Unknown: $a"; exit 2 ;;
  esac
done
cd "$ROOT"
[ -f "$FASTAPI" ] || { echo "❌ $FASTAPI"; exit 1; }
[ -f "$TVPANEL" ] || { echo "❌ $TVPANEL"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/welcome-final-$TS"
mkdir -p "$BK"
cp "$FASTAPI" "$BK/fastapi_app.py.bak"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 $BK/"
echo ""

# ═════════════════════════════════════════════════════════════════════
# 1. Диагностика текущего состояния
# ═════════════════════════════════════════════════════════════════════
echo "═══ 0. Текущее состояние кода ═══"
echo "  stop_game (WELCOME_EVENT_CLEAR_V1):"
grep -c 'WELCOME_EVENT_CLEAR_V1' "$FASTAPI" 2>/dev/null || echo 0
echo "  polling (WELCOME_STATUS_CHECK_V1):"
grep -c 'WELCOME_STATUS_CHECK_V1' "$TVPANEL" 2>/dev/null || echo 0
echo "  polling (WELCOME_POLLING_FALLBACK_V1):"
grep -c 'WELCOME_POLLING_FALLBACK_V1' "$TVPANEL" 2>/dev/null || echo 0
echo ""

# ═════════════════════════════════════════════════════════════════════
# 2. Backend: очистка welcome_event в stop_game
# ═════════════════════════════════════════════════════════════════════
echo "═══ 1. Backend: stop_game очищает welcome_event ═══"
python3 <<'PY'
import pathlib, sys
p = pathlib.Path("server/api/fastapi_app.py")
src = p.read_text()

if 'WELCOME_EVENT_CLEAR_V2' in src:
    print("  ℹ️  уже есть")
    sys.exit(0)

# Найти stop_game endpoint
anchor = '@app.post("/api/lanes/{lane_id}/stop")'
idx = src.find(anchor)
if idx < 0:
    print("  ❌ не нашёл stop_game")
    sys.exit(1)

# Найти начало тела (после `):` на той же или следующей строке)
body_idx = src.find('):', idx)
if body_idx < 0:
    print("  ❌ не нашёл тело stop_game")
    sys.exit(1)
body_start = body_idx + 2

# Найдём следующий async def или @app. — это конец функции
next_def = src.find('\n@app.', body_start)
if next_def < 0:
    next_def = src.find('\n    async def', body_start)
if next_def < 0:
    next_def = len(src)

# Внутри функции find `lane = state_mgr.lanes...` или `if lane_id not in state_mgr.lanes`
# Вставим очистку в самом конце функции (перед return)
func_body = src[body_start:next_def]

# Ищем последний `return` в функции
last_return = func_body.rfind('return')
if last_return < 0:
    # Нет return — вставим перед концом
    insert_pos = next_def
else:
    insert_pos = body_start + last_return

insert = '''        # WELCOME_EVENT_CLEAR_V2: очистить welcome_event при stop
        try:
            _lstop = state_mgr.lanes.get(lane_id) or state_mgr.lanes.get(str(lane_id))
            if isinstance(_lstop, dict):
                _lstop.pop("welcome_event", None)
        except Exception:
            pass

'''

src = src[:insert_pos] + insert + src[insert_pos:]
p.write_text(src)
print("  ✅ очистка welcome_event в stop_game")
PY

if [ $? -ne 0 ]; then
  cp "$BK/fastapi_app.py.bak" "$FASTAPI"
  exit 1
fi

echo ""
echo "═══ py_compile ═══"
if ! python3 -m py_compile "$FASTAPI"; then
  echo "  ❌ — откат"
  cp "$BK/fastapi_app.py.bak" "$FASTAPI"
  exit 1
fi
echo "  ✅ OK"
echo ""

# ═════════════════════════════════════════════════════════════════════
# 3. Frontend: заменяем polling на order_id tracking
# ═════════════════════════════════════════════════════════════════════
echo "═══ 2. Frontend: order_id-based welcome ═══"
python3 <<'PY'
import pathlib, re, sys
p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()

# 3a. Удаляем старый polling useEffect (весь блок от "// WELCOME_POLLING_FALLBACK_V1" до его закрытия)
# Используем regex на весь блок
old_polling_re = re.compile(
    r'\n\s*// WELCOME_POLLING_FALLBACK_V1[^\n]*\n'
    r'\s*//[^\n]*\n'
    r'\s*React\.useEffect\(\(\) => \{\n'
    r'.*?'
    r'\}, \[lane\?\.id, lane\?\.startedAt, lane\?\.status, \(settings as any\)\?\.tvSettings\?\.welcomeScreenEnabled\]\);',
    re.DOTALL,
)

match = old_polling_re.search(src)
if match:
    src = src[:match.start()] + src[match.end():]
    print("  ✅ старый polling удалён")
else:
    print("  ℹ️  старого polling не нашёл (продолжаю)")

# 3b. Удаляем старый welcomeShownRef если есть
src = re.sub(
    r'\n\s*// WELCOME_POLLING_FALLBACK_V1[^\n]*\n'
    r'\s*const welcomeShownRef = React\.useRef<Set<number>>\(new Set\(\)\);',
    '',
    src
)

# 3c. Вставляем НОВЫЙ polling с order_id tracking
state_anchor = 'const [welcomeData, setWelcomeData] = React.useState<any | null>(null);'
if state_anchor not in src:
    print("  ❌ не нашёл welcomeData state")
    sys.exit(1)

new_polling = state_anchor + '''

  // WELCOME_ORDER_ID_TRACKING_V2: показываем welcome только 1 раз на заказ
  const welcomeShownForOrderRef = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (!lane?.id) return;
    const _enabled = (settings as any)?.tvSettings?.welcomeScreenEnabled !== false;
    if (!_enabled) return;
    const _lid = Number(lane.id);
    let cancelled = false;
    const checkWelcome = async () => {
      try {
        const r = await fetch(`/api/lanes/${_lid}`);
        const j = await r.json();
        const l = j?.lane;
        if (!l) return;
        // Только для активной игры
        if (l.status !== "busy" && l.status !== "time_expired") return;
        const wd = l.welcomeEvent || l.welcome_event;
        if (!wd || !wd.data) return;
        const _oid = String(l.orderId || l.order_id || "");
        if (!_oid) return;
        // Уже показывали для этого заказа?
        if (welcomeShownForOrderRef.current === _oid) return;
        // Слишком старый event? (> 60 сек — это точно старый)
        const _ts = Number(wd.ts || 0);
        const _age = Date.now() / 1000 - _ts;
        if (_age > 60) return;
        if (!cancelled) {
          welcomeShownForOrderRef.current = _oid;
          console.log("[TV] WELCOME shown for order", _oid, "age=", Math.round(_age), "s");
          setWelcomeData(wd.data);
        }
      } catch (e) {
        console.warn("[TV] welcome poll error:", e);
      }
    };
    checkWelcome();
    const iv = setInterval(checkWelcome, 1000);
    return () => { cancelled = true; clearInterval(iv); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lane?.id, (settings as any)?.tvSettings?.welcomeScreenEnabled]);'''

src = src.replace(state_anchor, new_polling, 1)
print("  ✅ новый order_id-based polling вставлен")

# 3d. Обновить WS handler — тоже дедуплицировать по order_id
# Ищем текущий WS handler
ws_old_re = re.compile(
    r'// WELCOME_SCREEN_V1:?[^\n]*\n'
    r'\s*if \(d\?\.type === "NEW_GAME_START".*?\n\s*\}\n',
    re.DOTALL,
)

ws_new = '''// WELCOME_SCREEN_V1: WS fast path
          if (d?.type === "NEW_GAME_START" && d?.data) {
            const _dLane = d.data.lane_id;
            const _tLane = lane?.id;
            const _enabled = (settings as any)?.tvSettings?.welcomeScreenEnabled !== false;
            const _match = (_dLane == null) || (_tLane == null) || (Number(_dLane) === Number(_tLane));
            const _oid = String(d.data.order_id || "");
            if (_enabled && _match && _oid && welcomeShownForOrderRef.current !== _oid) {
              welcomeShownForOrderRef.current = _oid;
              console.log("[TV] WELCOME shown (WS path) order=", _oid);
              setWelcomeData(d.data);
              return;
            }
          }
'''

if ws_old_re.search(src):
    src = ws_old_re.sub(ws_new, src, count=1)
    print("  ✅ WS handler обновлён (order_id дедуп)")
else:
    print("  ⚠️  старый WS handler не найден, оставляю как есть")

p.write_text(src)
print(f"  ✓ файл {len(src.splitlines())} строк")
PY

if [ $? -ne 0 ]; then
  echo "  ❌ — откат"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo ""

# ═════════════════════════════════════════════════════════════════════
# 4. Build
# ═════════════════════════════════════════════════════════════════════
echo "═══ 3. vite build ═══"
if ! npx vite build; then
  echo "  ❌ Build failed — откат"
  cp "$BK/fastapi_app.py.bak" "$FASTAPI"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo "  ✅ Build OK"

JS=$(ls -t dist/assets/index-*.js | head -1)
echo "  asset: $(basename $JS)"
if grep -q 'WELCOME shown for order\|welcomeShownForOrderRef\|welcome shown (WS path)' "$JS"; then
  echo "  ✅ order_id tracking в bundle"
fi
echo ""

# ═════════════════════════════════════════════════════════════════════
# 5. Deploy
# ═════════════════════════════════════════════════════════════════════
if [ "$DEPLOY" = "1" ]; then
  echo "═══ 4. Deploy → $HOST ═══"
  if ! PROD_HOST="$HOST" ./scripts/deploy.sh; then
    echo "  ❌ Deploy failed"
    exit 1
  fi
  echo "  ✅ Deployed"

  echo ""
  echo "═══ 5. Restart ═══"
  ssh bowling@$HOST 'sudo systemctl restart bowsys' 2>&1 || echo "  ⚠️ вручную"
  sleep 3
  ssh bowling@$HOST 'systemctl is-active bowsys' 2>&1 | sed 's/^/  /'
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
WELCOME FINAL — принципиальное изменение архитектуры
════════════════════════════════════════════════════════════════════

БЫЛО (проблема):
  • welcomeShownRef (Set<ts>) — дедуп по времени (ненадёжно)
  • stop_game мог не очищать welcome_event → polling показывал на STOP
  • Нет привязки к order_id → race conditions

СТАЛО (детерминированно):
  • welcomeShownForOrderRef — дедуп по order_id (уникален на каждый заказ)
  • stop_game очищает welcome_event (двойная защита)
  • polling проверяет: status === "busy" AND order_id не показывался AND age < 60s
  • WS handler тоже дедуплицирует по order_id

ЛОГИКА:
  • START → new order_id → welcomeShownForOrderRef !== order_id → ПОКАЗЫВАЕТ
  • STOP → status "free" → polling: `status !== "busy"` → НЕ ПОКАЗЫВАЕТ
  • После STOP → START снова → new order_id → показывает снова
  • Reload TV при активной игре → age проверка (>60s → не показываем)

════════════════════════════════════════════════════════════════════
ПРОВЕРКА (СТРОГО ПО ШАГАМ):
════════════════════════════════════════════════════════════════════

1. F12 на TV → Application → Service Workers → Unregister
2. F12 → Application → Storage → Clear site data
3. Ctrl+Shift+R (жёсткая перезагрузка)

4. curl -s -X POST http://192.168.2.61:3000/api/lanes/1/stop

5. curl -s -X POST http://192.168.2.61:3000/api/lanes/1/start \
     -H 'Content-Type: application/json' \
     -d '{"players":["TestA","TestB"],"duration":30,"tariff_id":"1","payment_type":"prepaid"}'

6. Смотри TV /tv/1 — welcome должен появиться через 1-2 сек (polling 1 сек)

7. Console TV (F12):
   [TV] WELCOME shown for order lane1-1794772969292 age= 0 s
   ИЛИ
   [TV] WELCOME shown (WS path) order= lane1-1794772969292

8. Затем:
   curl -s -X POST http://192.168.2.61:3000/api/lanes/1/stop

9. Welcome НЕ должен появляться (status="free")

════════════════════════════════════════════════════════════════════
Если welcome всё ещё не показывается на START:
════════════════════════════════════════════════════════════════════
Пришли Console TV после шага 5 — одно из:

  A) "[TV] WELCOME shown for order ..." → работает, но overlay невидим → CSS проблема

  B) "[TV] welcome poll error: ..." → ошибка fetch

  C) Ничего → polling не запускается → проверь:
     - bundle содержит "WELCOME shown for order"?
     - JS=$(curl -s http://192.168.2.61:3000/tv/1 | grep -oE '/assets/index-[A-Za-z0-9_-]+\.js' | head -1)
       curl -s "http://192.168.2.61:3000$JS" | grep -c 'WELCOME shown for order'

  D) API не возвращает welcome_event → проверь:
     curl -s http://192.168.2.61:3000/api/lanes/1 | python3 -c "import sys,json; l=json.load(sys.stdin)['lane']; print('order_id:', l.get('order_id'), 'welcome_event:', bool(l.get('welcome_event')))"
EOF
