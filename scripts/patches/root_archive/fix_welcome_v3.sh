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
BK="_patch_backups/welcome-v3-$TS"
mkdir -p "$BK"
cp "$FASTAPI" "$BK/fastapi_app.py.bak"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 $BK/"
echo ""

# ═════════════════════════════════════════════════════════════════════
# 1. BACKEND: только сохранение welcome_event в lane (без endpoint)
# ═════════════════════════════════════════════════════════════════════
echo "═══ 1. Backend: welcome_event в lane ═══"
python3 <<'PY'
import pathlib, sys

p = pathlib.Path("server/api/fastapi_app.py")
src = p.read_text()

if 'WELCOME_POLLING_FALLBACK_V1' in src:
    print("  ℹ️  уже есть")
    sys.exit(0)

# Ищем существующий broadcast-блок
old_bc = '''            await ws_hub.broadcast("NEW_GAME_START", _wpayload)
            logger.info("REST: NEW_GAME_START broadcast for lane %d (%d players)",
                        lane_id, len(_wp))'''
new_bc = '''            # WELCOME_POLLING_FALLBACK_V1
            lane["welcome_event"] = {"data": _wpayload, "ts": time.time()}
            await ws_hub.broadcast("NEW_GAME_START", _wpayload)
            logger.info("REST: NEW_GAME_START broadcast for lane %d (%d players)",
                        lane_id, len(_wp))'''

if old_bc in src:
    src = src.replace(old_bc, new_bc, 1)
    p.write_text(src)
    print("  ✅ welcome_event сохраняется в lane")
else:
    print("  ❌ не нашёл broadcast-блок")
    sys.exit(1)
PY

if [ $? -ne 0 ]; then
  echo "  ❌ — откат"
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
# 2. FRONTEND: polling существующего /api/lanes/{id} + дедупликация
# ═════════════════════════════════════════════════════════════════════
echo "═══ 2. Frontend: polling ═══"
python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()

if 'WELCOME_POLLING_FALLBACK_V1' in src and 'welcomeShownRef' in src:
    print("  ℹ️  polling уже добавлен")
    sys.exit(0)

# 2a. Заменить/упростить WS handler (если есть debug-версия)
old_debug = '''// WELCOME_SCREEN_V1
          if (d?.type === "NEW_GAME_START") {
            const _dLane = d?.data?.lane_id;
            const _tLane = lane?.id;
            const _enabled = (settings as any)?.tvSettings?.welcomeScreenEnabled !== false;
            console.log("[TV-DEBUG] NEW_GAME_START recv: dLane=", _dLane, "type=", typeof _dLane,
                        "tLane=", _tLane, "type=", typeof _tLane, "enabled=", _enabled,
                        "match=", Number(_dLane) === Number(_tLane));
            // Более мягкая проверка: показываем если lane_id совпадает ИЛИ tLane undefined
            const _match = (_dLane == null) || (_tLane == null) || (Number(_dLane) === Number(_tLane));
            if (d?.data && _enabled && _match) {
              setWelcomeData(d.data);
              console.log("[TV] NEW_GAME_START — welcome overlay SHOWN");
              return;
            } else {
              console.log("[TV-DEBUG] NEW_GAME_START — SKIPPED (match=", _match, "enabled=", _enabled, ")");
            }
          }'''

new_ws = '''// WELCOME_SCREEN_V1: WS handler (fast path)
          if (d?.type === "NEW_GAME_START" && d?.data) {
            const _dLane = d.data.lane_id;
            const _tLane = lane?.id;
            const _enabled = (settings as any)?.tvSettings?.welcomeScreenEnabled !== false;
            const _match = (_dLane == null) || (_tLane == null) || (Number(_dLane) === Number(_tLane));
            if (_enabled && _match) {
              console.log("[TV] NEW_GAME_START — WS path");
              setWelcomeData(d.data);
              return;
            }
          }'''

if old_debug in src:
    src = src.replace(old_debug, new_ws, 1)
    print("  ✅ WS handler: debug → clean")
elif 'NEW_GAME_START' in src and 'WS path' not in src:
    # Fallback regex
    pattern = re.compile(r'// WELCOME_SCREEN_V1.*?if \(d\?\.type === "NEW_GAME_START".*?\n          \}\n', re.DOTALL)
    new_src, n = pattern.subn(new_ws, src, count=1)
    if n > 0:
        src = new_src
        print("  ✅ WS handler заменён (regex)")
    else:
        print("  ⚠️  не нашёл старый handler, оставляю как есть")

# 2b. State welcomeData + welcomeShownRef
state_anchor = 'const [welcomeData, setWelcomeData] = React.useState<any | null>(null);'
if state_anchor not in src:
    print("  ❌ не нашёл welcomeData state")
    sys.exit(1)

if 'welcomeShownRef' not in src:
    src = src.replace(
        state_anchor,
        state_anchor + '\n  // WELCOME_POLLING_FALLBACK_V1\n  const welcomeShownRef = React.useRef<Set<number>>(new Set());',
        1
    )
    print("  ✅ welcomeShownRef добавлен")

# 2c. Polling useEffect — вставляем после ref, но ДО основного return
polling_code = '''

  // WELCOME_POLLING_FALLBACK_V1: polling fallback для welcome
  // Polling /api/lanes/{id} (существующий endpoint) каждые 1.5с
  React.useEffect(() => {
    if (!lane?.id) return;
    const _enabled = (settings as any)?.tvSettings?.welcomeScreenEnabled !== false;
    if (!_enabled) return;
    const _lid = Number(lane.id);
    let cancelled = false;
    const fetchWelcome = async () => {
      try {
        const r = await fetch(`/api/lanes/${_lid}`);
        const j = await r.json();
        const l = j?.lane;
        const evt = l?.welcomeEvent || l?.welcome_event;
        if (!evt || !evt.data) return;
        const _ts = Number(evt.ts || 0);
        const _age = Date.now() / 1000 - _ts;
        if (!_ts || _age > 60 || welcomeShownRef.current.has(_ts)) return;
        if (!cancelled) {
          welcomeShownRef.current.add(_ts);
          console.log("[TV] NEW_GAME_START — polling path (ts=", _ts, "age=", Math.round(_age), "s)");
          setWelcomeData(evt.data);
        }
      } catch {}
    };
    fetchWelcome();
    const iv = setInterval(fetchWelcome, 1500);
    return () => { cancelled = true; clearInterval(iv); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lane?.id, lane?.startedAt, (settings as any)?.tvSettings?.welcomeScreenEnabled]);
'''

# Вставляем polling ПОСЛЕ state (перед первым большим useEffect или перед return)
# Ищем `if (!lane?.id) return;` внутри существующего WS useEffect и вставляем перед ним
ws_use_anchor = '// BoWSys self-contained WS: FOUL + TV_MESSAGE'
if ws_use_anchor in src:
    src = src.replace(ws_use_anchor, polling_code + '\n  ' + ws_use_anchor, 1)
    print("  ✅ polling useEffect вставлен перед WS useEffect")
else:
    # Fallback: перед return
    return_anchor = 'return ('
    idx = src.find(return_anchor)
    if idx > 0:
        src = src[:idx] + polling_code + '\n  ' + src[idx:]
        print("  ✅ polling useEffect вставлен перед return")

p.write_text(src)
PY

if [ $? -ne 0 ]; then
  echo "  ❌ frontend failed — откат"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo ""

# ═════════════════════════════════════════════════════════════════════
# 3. Build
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
if grep -q 'welcome_event\|welcomeEvent' "$JS"; then
  echo "  ✅ welcomeEvent в bundle"
fi
if grep -q 'polling path' "$JS"; then
  echo "  ✅ polling в bundle"
fi
echo ""

# ═════════════════════════════════════════════════════════════════════
# 4. Deploy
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
WELCOME v3 — что сделано:
════════════════════════════════════════════════════════════════════
Backend:
  • start_game() сохраняет lane["welcome_event"] = {data, ts}
  • Никаких новых endpoints — используется существующий GET /api/lanes/{id}
  • welcome_event автоматически попадает в ответ (через lane_to_camel → welcomeEvent)

Frontend:
  • polling /api/lanes/{id} каждые 1.5с
  • welcomeShownRef (Set<ts>) — дедупликация
  • WS handler как fast path
  • polling как надёжный fallback

ПРОВЕРКА:
1. F12 → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → карточка → ПУСК
5. /tv/1 — welcome в течение 1.5-3 сек

Console TV:
  • WS:       [TV] NEW_GAME_START — WS path
  • Polling:  [TV] NEW_GAME_START — polling path (ts= ...)

API проверка:
  curl -s http://192.168.2.61:3000/api/lanes/1 | python3 -c "import sys,json; l=json.load(sys.stdin)['lane']; print('welcomeEvent:', l.get('welcomeEvent'))"

Если welcomeEvent = null — значит start_game не сохранил. Проверь:
  ssh bowling@192.168.2.61 'grep -n welcome_event /home/bowling/BoWSys/server/api/fastapi_app.py'
EOF
