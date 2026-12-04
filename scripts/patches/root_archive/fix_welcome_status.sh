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
  esac
done
cd "$ROOT"
[ -f "$FASTAPI" ] || { echo "❌"; exit 1; }
[ -f "$TVPANEL" ] || { echo "❌"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/welcome-status-$TS"
mkdir -p "$BK"
cp "$FASTAPI" "$BK/fastapi_app.py.bak"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 $BK/"
echo ""

# ── 1. Backend: очищать welcome_event в stop_game ────────────────────
echo "═══ 1. Backend: очистка welcome_event в stop_game ═══"
python3 <<'PY'
import pathlib, sys
p = pathlib.Path("server/api/fastapi_app.py")
src = p.read_text()

if 'WELCOME_EVENT_CLEAR_V1' in src:
    print("  ℹ️  уже есть")
    sys.exit(0)

# Ищем `@app.post("/api/lanes/{lane_id}/stop")` и внутри очищаем
anchor = '@app.post("/api/lanes/{lane_id}/stop")'
idx = src.find(anchor)
if idx < 0:
    print("  ❌ не нашёл stop_game")
    sys.exit(1)

# Найдём начало тела функции (следующая строка после `):`)
body_start = src.find('):', idx)
if body_start < 0:
    print("  ❌ не нашёл тело stop_game")
    sys.exit(1)
body_start += 2

# Найдём первое `return` — вставим перед ним
# Проще: вставим сразу после `):`
insert_pos = body_start
insert = '''
        # WELCOME_EVENT_CLEAR_V1: очистить welcome_event, чтобы polling не показал его после stop
        try:
            _lane_stop = state_mgr.lanes.get(lane_id) or state_mgr.lanes.get(str(lane_id))
            if _lane_stop and isinstance(_lane_stop, dict):
                _lane_stop.pop("welcome_event", None)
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
  cp "$BK/fastapi_app.py.bak" "$FASTAPI"
  exit 1
fi
echo "  ✅ OK"
echo ""

# ── 2. Frontend: polling с проверкой status + сброс при новом startedAt ─
echo "═══ 2. Frontend: polling с проверкой status ═══"
python3 <<'PY'
import pathlib, re, sys
p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()

if 'WELCOME_STATUS_CHECK_V1' in src:
    print("  ℹ️  уже есть")
    sys.exit(0)

# Меняем polling блок: добавляем проверку status и age
old = '''const fetchWelcome = async () => {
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
    };'''

new = '''const fetchWelcome = async () => {
      try {
        const r = await fetch(`/api/lanes/${_lid}`);
        const j = await r.json();
        const l = j?.lane;
        // WELCOME_STATUS_CHECK_V1: показываем только в активной игре
        if (l?.status !== "busy" && l?.status !== "time_expired") return;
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
    };'''

if old in src:
    src = src.replace(old, new, 1)
    print("  ✅ проверка status добавлена")
else:
    print("  ⚠️  не нашёл старый polling блок")
    sys.exit(1)

# Добавить lane?.status в зависимости useEffect
old_deps = '}, [lane?.id, lane?.startedAt, (settings as any)?.tvSettings?.welcomeScreenEnabled]);'
new_deps = '}, [lane?.id, lane?.startedAt, lane?.status, (settings as any)?.tvSettings?.welcomeScreenEnabled]);'
if old_deps in src:
    src = src.replace(old_deps, new_deps, 1)
    print("  ✅ lane?.status в deps")

p.write_text(src)
PY

if [ $? -ne 0 ]; then
  echo "  ❌ — откат"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo ""

# ── 3. Build ──────────────────────────────────────────────────────────
echo "═══ 3. vite build ═══"
if ! npx vite build; then
  echo "  ❌ Build failed — откат"
  cp "$BK/fastapi_app.py.bak" "$FASTAPI"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo "  ✅ Build OK"

JS=$(ls -t dist/assets/index-*.js | head -1)
if grep -q 'WELCOME_STATUS_CHECK_V1' "$JS" || grep -q 'status !== "busy"' "$JS"; then
  echo "  ✅ status-check в bundle"
fi
echo ""

# ── 4. Deploy ─────────────────────────────────────────────────────────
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
ЧТО ИСПРАВЛЕНО:
════════════════════════════════════════════════════════════════════
Причина: welcome_event оставался в lane после "Стоп" → polling
находил его (age < 60с) и показывал welcome на свободной дорожке.

Фикс:
1. stop_game → очищает lane["welcome_event"]
2. polling проверяет lane.status: busy или time_expired
   (на free/finished/settlement — не показывает)
3. lane?.status добавлен в deps useEffect

ПРОВЕРКА:
1. F12 → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → карточка → ПУСК → welcome через 1.5-3 сек
5. /admin → карточка → СТОП → welcome НЕ появляется (если появился —
   подожди 1.5 сек, polling не должен его подхватить, т.к. status=free)

ОТКАТ:
  cp _patch_backups/welcome-status-*/*.bak ./
  npx vite build && PROD_HOST=192.168.2.61 ./scripts/deploy.sh
EOF
