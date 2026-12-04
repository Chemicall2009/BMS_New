#!/usr/bin/env bash
set -uo pipefail
ROOT=/home/rog/BoWSys
TVPANEL=src/modules/TvPanel/TvPanel.tsx
ADPLAYER=src/modules/TvPanel/AdPlayer.tsx
HOST=192.168.2.61
DEPLOY=0
for a in "$@"; do
  case "$a" in --deploy) DEPLOY=1;; -h|--help) echo "Usage: $0 [--deploy]"; exit 0;; esac
done
cd "$ROOT"
[ -f "$TVPANEL" ] || { echo "❌"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/cleanup-welcome-logs-$TS"
mkdir -p "$BK"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
[ -f "$ADPLAYER" ] && cp "$ADPLAYER" "$BK/AdPlayer.tsx.bak"
echo "📦 $BK/"
echo ""

python3 <<'PY'
import pathlib, re, sys

# ═══════════════════════════════════════════════════════════════
# 1. TvPanel.tsx — убираем весь мусор
# ═══════════════════════════════════════════════════════════════
p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()
orig = src
changes = []

# 1a. Удалить {console.log("[WELCOME-RENDER] rendering...")} из JSX
render_log_patterns = [
    r'\s*\{console\.log\("\[WELCOME-RENDER\] rendering, data=", welcomeData\)\}\s*',
    r'\s*\{console\.log\(\'\[WELCOME-RENDER\] rendering, data=\', welcomeData\)\}\s*',
]
for pat in render_log_patterns:
    src, n = re.subn(pat, '', src)
    if n:
        changes.append(f"Removed {n} WELCOME-RENDER logs from JSX")

# 1b. Удалить [WELCOME-POLL] tick (бесполезный)
src, n = re.subn(r'\s*console\.log\("\[WELCOME-POLL\] tick"\);\s*', '', src)
if n:
    changes.append(f"Removed {n} WELCOME-POLL tick logs")

# 1c. Заменить [WELCOME-POLL] status=... на лог только при смене
old_poll_status = 'console.log("[WELCOME-POLL] status=", l?.status, "order=", l?.orderId || l?.order_id, "has_event=", !!(l?.welcomeEvent || l?.welcome_event));'
new_poll_status = '''// Тихо проверяем — лог только при смене статуса
        if (window.__lastWelcomeStatus !== l?.status) {
          window.__lastWelcomeStatus = l?.status;
          console.log("[WELCOME-POLL] status →", l?.status);
        }'''
if old_poll_status in src:
    src = src.replace(old_poll_status, new_poll_status, 1)
    changes.append("Poll status log: only on change")

# 1d. Удалить [WELCOME-COMPONENT] MOUNTED/UNMOUNTED
src, n = re.subn(
    r'\s*React\.useEffect\(\(\) => \{\s*\n\s*console\.log\("\[WELCOME-COMPONENT\] MOUNTED"[^;]*;\s*\n\s*return \(\) => console\.log\("\[WELCOME-COMPONENT\] UNMOUNTED"\);\s*\n\s*\}, \[\]\);\s*',
    '', src
)
if n:
    changes.append(f"Removed WELCOME-COMPONENT MOUNTED/UNMOUNTED")

# 1e. Удалить [TV] WS message spam (оставить только "интересные" типы)
old_ws_log = 'console.log("[TV] WS message:", d.type, d?.data?.kind);'
new_ws_log = '''// Логируем только значимые события, не SERVER_LOG/STATS_UPDATE/REGISTRY_UPDATE
          if (!["SERVER_LOG", "STATS_UPDATE", "REGISTRY_UPDATE", "LANE_WAKE"].includes(String(d?.type))) {
            console.log("[TV] WS:", d.type, d?.data?.kind || "");
          }'''
if old_ws_log in src:
    src = src.replace(old_ws_log, new_ws_log, 1)
    changes.append("WS log: filtered out SERVER_LOG/STATS_UPDATE/REGISTRY_UPDATE")

# 1f. Удалить [WELCOME-COMPONENT] MOUNTED (дубль, если остался)
src, n = re.subn(r'\s*console\.log\("\[WELCOME-COMPONENT\][^"]*"[^;]*;\s*', '', src)
if n:
    changes.append(f"Removed {n} more WELCOME-COMPONENT logs")

# 1g. WS handler welcome — лог [TV] NEW_GAME_START — WS path оставить (1 раз)
# Это уже OK, оставляем.

if src != orig:
    p.write_text(src)
    print(f"  TvPanel: ✅ {len(src.splitlines())} строк")
    for c in changes:
        print(f"    • {c}")
else:
    print("  TvPanel: ℹ️  без изменений")
PY

echo ""

# ═══════════════════════════════════════════════════════════════
# 2. AdPlayer.tsx — [AdPlayer] loaded только 1 раз
# ═══════════════════════════════════════════════════════════════
if [ -f "$ADPLAYER" ]; then
  echo "═══ AdPlayer.tsx ═══"
  python3 <<'PY'
import pathlib
p = pathlib.Path("src/modules/TvPanel/AdPlayer.tsx")
src = p.read_text()
orig = src

# Заменить на однократный лог
old = 'console.log(\'[AdPlayer] loaded\', arr.length, \'ads, enabled:\', j.settings?.enabled, \'interval:\', j.settings?.idleIntervalSec);'
old2 = 'console.log("[AdPlayer] loaded", arr.length, "ads, enabled:", j.settings?.enabled, "interval:", j.settings?.idleIntervalSec);'
new = 'if (!(window as any).__adPlayerLogged) { (window as any).__adPlayerLogged = true; console.log("[AdPlayer] loaded", arr.length, "ads"); }'

for o in [old, old2]:
    if o in src:
        src = src.replace(o, new, 1)
        print("  ✅ [AdPlayer] loaded → 1 раз")
        break
else:
    print("  ⚠️  [AdPlayer] loaded не найден")

# Ещё лог showing ad — сделать 1 раз в 30 сек
if 'console.log(\'[AdPlayer] showing ad:' in src:
    src = src.replace(
        "console.log('[AdPlayer] showing ad:', ad.ad_type, '| elapsed:', Math.floor(Date.now()/1000 - lastSwitch), 's | mode:', mode)",
        "if (!(window as any).__adShowLogged || Date.now() - ((window as any).__adShowLogged||0) > 30000) { (window as any).__adShowLogged = Date.now(); console.log('[AdPlayer] showing:', ad.ad_type, 'mode:', mode); }",
        1,
    )
    print("  ✅ showing ad → throttle 30s")

if src != orig:
    p.write_text(src)
    print("  ✓ записано")
PY
  echo ""
fi

# ═══════════════════════════════════════════════════════════════
# 3. Build
# ═══════════════════════════════════════════════════════════════
echo "═══ vite build ═══"
if ! npx vite build; then
  echo "  ❌ build failed — откат"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  [ -f "$BK/AdPlayer.tsx.bak" ] && cp "$BK/AdPlayer.tsx.bak" "$ADPLAYER"
  exit 1
fi
echo "  ✅ Build OK"

JS=$(ls -t dist/assets/index-*.js | head -1)
echo "  bundle: $(basename $JS)"

# Проверка: не должно быть [WELCOME-RENDER] в бандле
if grep -q 'WELCOME-RENDER' "$JS" 2>/dev/null; then
  echo "  ⚠️  WELCOME-RENDER ещё в bundle"
else
  echo "  ✅ WELCOME-RENDER удалён из bundle"
fi
if grep -q 'WELCOME-POLL.*tick' "$JS" 2>/dev/null; then
  echo "  ⚠️  WELCOME-POLL tick ещё в bundle"
else
  echo "  ✅ WELCOME-POLL tick удалён"
fi
echo ""

# ═══════════════════════════════════════════════════════════════
# 4. Deploy
# ═══════════════════════════════════════════════════════════════
if [ "$DEPLOY" = "1" ]; then
  echo "═══ Deploy → $HOST ═══"
  PROD_HOST="$HOST" ./scripts/deploy.sh || exit 1
  echo "  ✅ Deployed"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ЧТО УБРАНО:
════════════════════════════════════════════════════════════════════
❌ [WELCOME-RENDER] rendering          — был в JSX, на каждый render
❌ [WELCOME-POLL] tick                 — каждые 1.5 сек (бесполезно)
❌ [WELCOME-POLL] status=...           — теперь ТОЛЬКО при смене статуса
❌ [WELCOME-COMPONENT] MOUNTED/UNMOUNTED
❌ [AdPlayer] loaded 10 ads            — теперь 1 раз за сессию
❌ [AdPlayer] showing ad: ...          — throttle 30 сек
❌ [TV] WS message: SERVER_LOG/...     — фильтр: не логируем SERVER_LOG,
                                         STATS_UPDATE, REGISTRY_UPDATE, LANE_WAKE

════════════════════════════════════════════════════════════════════
ЧТО ОСТАЛОСЬ (полезное):
════════════════════════════════════════════════════════════════════
✅ [TV] WS: NEW_GAME_START              — 1 раз на старт игры
✅ [TV] NEW_GAME_START — WS path        — 1 раз (или polling)
✅ [WELCOME-POLL] status → busy         — только при смене
✅ [WELCOME] closed by user/timer       — 1 раз при закрытии
✅ [AdPlayer] loaded 10 ads             — 1 раз
✅ [TvPanel] theme changed: ocean       — 1 раз при смене темы

════════════════════════════════════════════════════════════════════
ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. F12 → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. START игры

Ожидаемо в Console TV (за 12 сек):
  [TV] WS: NEW_GAME_START
  [TV] NEW_GAME_START — WS path
  [WELCOME-POLL] status → busy
  [WELCOME] closed by user/timer

Вместо 50+ строк спама — ~5-6 полезных.

Если что-то важное убрали — вернём выборочно.
EOF
