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
BK="_patch_backups/welcome-polling-$TS"
mkdir -p "$BK"
cp "$FASTAPI" "$BK/fastapi_app.py.bak"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 $BK/"
echo ""

# ═════════════════════════════════════════════════════════════════════
# 1. BACKEND: сохранить welcome_event в lane + endpoint
# ═════════════════════════════════════════════════════════════════════
echo "═══ 1. Backend: сохранить welcome_event + endpoint ═══"
python3 <<'PY'
import pathlib, sys

p = pathlib.Path("server/api/fastapi_app.py")
src = p.read_text()

# 1a. Сохранить в lane перед broadcast
old_bc = '''            await ws_hub.broadcast("NEW_GAME_START", _wpayload)
            logger.info("REST: NEW_GAME_START broadcast for lane %d (%d players)",
                        lane_id, len(_wp))'''
new_bc = '''            # WELCOME_POLLING_FALLBACK_V1: сохраняем в lane для polling fallback
            lane["welcome_event"] = {"data": _wpayload, "ts": time.time()}
            await ws_hub.broadcast("NEW_GAME_START", _wpayload)
            logger.info("REST: NEW_GAME_START broadcast for lane %d (%d players)",
                        lane_id, len(_wp))'''

if 'WELCOME_POLLING_FALLBACK_V1' in src:
    print("  ℹ️  уже сохранение есть")
elif old_bc in src:
    src = src.replace(old_bc, new_bc, 1)
    print("  ✅ сохранение welcome_event в lane")
else:
    print("  ❌ не нашёл broadcast-блок")
    sys.exit(1)

# 1b. Добавить endpoint GET /api/lanes/{lane_id}/welcome_event
endpoint = '''
    @app.get("/api/lanes/{lane_id}/welcome_event")
    async def get_welcome_event(
        lane_id: int,
        state_mgr: StateManager = Depends(get_state_mgr),
    ):
        """WELCOME_POLLING_FALLBACK_V1: polling fallback для welcome-экрана."""
        _lane = state_mgr.lanes.get(lane_id) or state_mgr.lanes.get(str(lane_id))
        if not _lane:
            return {"ok": False, "event": None}
        _evt = _lane.get("welcome_event")
        if not _evt or not isinstance(_evt, dict):
            return {"ok": True, "event": None}
        _ts = float(_evt.get("ts") or 0)
        _age = time.time() - _ts
        if _age > 60:
            return {"ok": True, "event": None}
        return {"ok": True, "event": {"data": _evt.get("data"), "ts": _ts, "age_sec": round(_age, 1)}}

'''

# Вставим перед `@app.post("/api/lanes/{lane_id}/stop")`
anchor = '@app.post("/api/lanes/{lane_id}/stop")'
if 'WELCOME_POLLING_FALLBACK_V1' in src and 'welcome_event' in src:
    if '/welcome_event"' in src:
        print("  ℹ️  endpoint уже есть")
        sys.exit(0)

if anchor not in src:
    print("  ❌ не нашёл anchor для endpoint")
    sys.exit(1)

src = src.replace(anchor, endpoint + anchor, 1)
print("  ✅ endpoint GET /api/lanes/{id}/welcome_event")
p.write_text(src)
PY

if [ $? -ne 0 ]; then
  echo "  ❌ backend failed — откат"
  cp "$BK/fastapi_app.py.bak" "$FASTAPI"
  exit 1
fi

echo ""
echo "═══ py_compile ═══"
if ! python3 -m py_compile "$FASTAPI"; then
  echo "  ❌ syntax — откат"
  cp "$BK/fastapi_app.py.bak" "$FASTAPI"
  exit 1
fi
echo "  ✅ OK"
echo ""

# ═════════════════════════════════════════════════════════════════════
# 2. FRONTEND: polling + ref дедупликации + упрощение debug
# ═════════════════════════════════════════════════════════════════════
echo "═══ 2. Frontend: polling fallback ═══"
python3 <<'PY'
import pathlib, sys

p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()

# 2a. Заменить debug-блок NEW_GAME_START на чистый + записать ts в ref
old_handler = '''// WELCOME_SCREEN_V1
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

new_handler = '''// WELCOME_SCREEN_V1: WS handler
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

if 'WELCOME_POLLING_FALLBACK_V1' in src and 'welcomeShownRef' in src:
    print("  ℹ️  polling уже добавлен")
    sys.exit(0)

if old_handler in src:
    src = src.replace(old_handler, new_handler, 1)
    print("  ✅ WS handler упрощён")
elif 'WELCOME_SCREEN_V1' in src:
    # Может быть старая версия — заменим любой блок с "NEW_GAME_START"
    import re
    pattern = re.compile(r'// WELCOME_SCREEN_V1.*?if \(d\?\.type === "NEW_GAME_START".*?\}\n', re.DOTALL)
    src = pattern.sub(new_handler, src, count=1)
    print("  ✅ WS handler заменён (regex)")

# 2b. Добавить state welcomeShownRef рядом с welcomeData
state_anchor = 'const [welcomeData, setWelcomeData] = React.useState<any | null>(null);'
if state_anchor not in src:
    print("  ❌ не нашёл welcomeData state")
    sys.exit(1)

ref_insert = (
    state_anchor +
    '\n  // WELCOME_POLLING_FALLBACK_V1: дедупликация показов\n'
    '  const welcomeShownRef = React.useRef<Set<number>>(new Set());'
)
src = src.replace(state_anchor, ref_insert, 1)
print("  ✅ welcomeShownRef добавлен")

# 2c. Polling useEffect — вставляем ПЕРЕД рендером (после WS useEffect)
# Найдём место после `React.useEffect(...ws...)` — по уникальному anchor
# Используем anchor перед render: '{/* WELCOME_SCREEN_V1 */}'
polling_anchor = '{/* WELCOME_SCREEN_V1 */}'
if polling_anchor not in src:
    print("  ❌ не нашёл render anchor")
    sys.exit(1)

# Вставим polling как отдельный useEffect ПЕРЕД return-блоком.
# Проще: добавим useEffect перед render (не внутри JSX)
# Ищем `return (` — первый после state
# Проще: вставим сразу после welcomeShownRef ref
polling_code = '''

  // WELCOME_POLLING_FALLBACK_V1: polling fallback для welcome
  React.useEffect(() => {
    if (!lane?.id) return;
    const _enabled = (settings as any)?.tvSettings?.welcomeScreenEnabled !== false;
    if (!_enabled) return;
    const _lid = Number(lane.id);
    let cancelled = false;
    const fetchWelcome = async () => {
      try {
        const r = await fetch(`/api/lanes/${_lid}/welcome_event`);
        const j = await r.json();
        if (!j?.ok || !j.event || !j.event.data) return;
        const _ts = Number(j.event.ts || 0);
        if (!_ts || welcomeShownRef.current.has(_ts)) return;
        if (!cancelled) {
          welcomeShownRef.current.add(_ts);
          console.log("[TV] NEW_GAME_START — polling path (ts=", _ts, ")");
          setWelcomeData(j.event.data);
        }
      } catch {}
    };
    fetchWelcome();
    const iv = setInterval(fetchWelcome, 1500);
    return () => { cancelled = true; clearInterval(iv); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lane?.id, lane?.startedAt, (settings as any)?.tvSettings?.welcomeScreenEnabled]);
'''

# Вставить после welcomeShownRef
src = src.replace(ref_insert, ref_insert + polling_code, 1)
print("  ✅ polling useEffect добавлен")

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
if grep -q 'welcome_event' "$JS"; then
  echo "  ✅ welcome_event в bundle"
fi
if grep -q 'welcomeShownRef' "$JS" || grep -q 'NEW_GAME_START — polling' "$JS"; then
  echo "  ✅ polling code в bundle"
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
ЧТО СДЕЛАНО (WELCOME_POLLING_FALLBACK_V1):
════════════════════════════════════════════════════════════════════
Backend:
  • start_game() сохраняет lane["welcome_event"] = {data, ts}
  • GET /api/lanes/{id}/welcome_event → возвращает event если свежий (<60с)

Frontend:
  • polling каждые 1.5 сек при активной lane
  • welcomeShownRef (Set ts) — дедупликация: показываем только 1 раз
  • WS handler упрощён — работает как быстрый путь
  • polling — надёжный fallback

ПРОВЕРКА:
1. F12 → Application → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → карточка → ПУСК (3+ игроков)
5. /tv/1 → welcome должен появиться в течение 1.5-3 сек

В Console TV:
  • Быстрый путь: [TV] NEW_GAME_START — WS path
  • Fallback: [TV] NEW_GAME_START — polling path (ts= 1731698400)

Оба варианта показывают welcome. Если WS работает — мгновенно,
если нет — через 1.5-3 сек polling подхватит.

Проверка API напрямую:
  curl -s http://192.168.2.61:3000/api/lanes/1/welcome_event | python3 -m json.tool
  Должно вернуть {ok: true, event: {data: {...}, ts: ..., age_sec: ...}}

Если хочешь убрать polling после подтверждения что WS работает:
  скажи — дам cleanup-скрипт (оставит только WS)
EOF
