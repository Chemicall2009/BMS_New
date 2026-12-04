#!/usr/bin/env bash
set -uo pipefail
ROOT=/home/rog/BoWSys
TVPANEL=src/modules/TvPanel/TvPanel.tsx
HOST=192.168.2.61
DEPLOY=0
for a in "$@"; do
  case "$a" in --deploy) DEPLOY=1;; -h|--help) echo "Usage: $0 [--deploy]"; exit 0;; esac
done
cd "$ROOT"
[ -f "$TVPANEL" ] || { echo "❌"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/welcome-main-$TS"
mkdir -p "$BK"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 $BK/"
echo ""

echo "═══ 0. Что видим в файле ═══"
echo "  welcome renders: $(grep -c 'WELCOME_SCREEN_V1' "$TVPANEL")"
echo "  orderRating renders: $(grep -c '{orderRating && <OrderRatingOverlay' "$TVPANEL")"
echo "  force-clear effect: $(grep -c 'WELCOME_FORCE_CLEAR_V1' "$TVPANEL")"
echo ""

python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()
orig = src
changes = []

# ═══════════════════════════════════════════════════════════════
# 1. Находим ВСЕ orderRating renders
# ═══════════════════════════════════════════════════════════════
order_anchor = '{orderRating && <OrderRatingOverlay'
positions = [m.start() for m in re.finditer(re.escape(order_anchor), src)]
print(f"  orderRating renders: {len(positions)}")
if len(positions) < 2:
    print("  ❌ нужно 2+ вхождения — не могу разделить IDLE/MAIN")
    sys.exit(1)

# ═══════════════════════════════════════════════════════════════
# 2. Проверяем, где welcome вставлен
# ═══════════════════════════════════════════════════════════════
welcome_anchor = '{/* WELCOME_SCREEN_V1 */}'
welcome_positions = [m.start() for m in re.finditer(re.escape(welcome_anchor), src)]
print(f"  welcome renders: {len(welcome_positions)}")
for wp in welcome_positions:
    # Determine closest preceding orderRating to know which branch
    before = [op for op in positions if op < wp]
    after = [op for op in positions if op > wp]
    branch = "IDLE" if len(before) == 0 else "MAIN" if len(before) == 1 else "?"
    print(f"    welcome at {wp} → {branch}")

# ═══════════════════════════════════════════════════════════════
# 3. Добавляем welcome в MAIN branch (перед ПОСЛЕДНИМ orderRating)
# ═══════════════════════════════════════════════════════════════
last_order_pos = positions[-1]

# Проверяем, что ПЕРЕД последним orderRating welcome нет
has_welcome_before_last = any(wp for wp in welcome_positions if abs(wp - last_order_pos) < 500 and wp < last_order_pos)
if has_welcome_before_last:
    print("  ℹ️  welcome уже перед MAIN orderRating")
else:
    welcome_block = (
        '{/* WELCOME_SCREEN_V1 (MAIN) */}\n'
        '      {welcomeData && lane?.status === "busy" && (settings as any)?.tvSettings?.welcomeScreenEnabled !== false && (\n'
        '        <NewGameWelcomeOverlay\n'
        '          data={welcomeData}\n'
        '          themeId={activeThemeId}\n'
        '          durationSec={Number((settings as any)?.tvSettings?.welcomeScreenDurationSec ?? 12)}\n'
        '          onClose={() => setWelcomeData(null)}\n'
        '        />\n'
        '      )}\n'
        '      '
    )
    src = src[:last_order_pos] + welcome_block + src[last_order_pos:]
    changes.append("Welcome added to MAIN render")

# ═══════════════════════════════════════════════════════════════
# 4. Убираем welcome из IDLE-ветки (или добавляем status check, чтобы не показывался)
# ═══════════════════════════════════════════════════════════════
# Заменяем в IDLE (первое вхождение) `{welcomeData && ...` на `{false && ...`
idle_welcome_re = re.compile(
    r'\{/\* WELCOME_SCREEN_V1 \*/\}\s*\n\s*\{welcomeData &&\s*[^\n]*?welcomeScreenEnabled !== false &&',
    re.MULTILINE,
)
# Простое решение: заменить в IDLE рендер на статус-проверку busy
if 'lane?.status === "busy"' not in src[:last_order_pos]:
    # Всё ещё welcome без status check где-то выше MAIN
    src = src.replace(
        '{welcomeData && (settings as any)?.tvSettings?.welcomeScreenEnabled !== false && (',
        '{welcomeData && lane?.status === "busy" && (settings as any)?.tvSettings?.welcomeScreenEnabled !== false && ('
    )
    changes.append("Status check on old welcome (IDLE)")

# ═══════════════════════════════════════════════════════════════
# 5. Force-clear effect: сброс welcomeData на non-busy
# ═══════════════════════════════════════════════════════════════
if 'WELCOME_FORCE_CLEAR_V1' not in src:
    state_anchor = 'const [welcomeData, setWelcomeData] = React.useState<any | null>(null);'
    if state_anchor not in src:
        print("  ❌ welcomeData state не найден")
        sys.exit(1)
    effect = state_anchor + '''

  // WELCOME_FORCE_CLEAR_V1
  React.useEffect(() => {
    if (!welcomeData) return;
    const _st = String(lane?.status || "");
    if (_st !== "busy" && _st !== "time_expired") {
      console.log("[WELCOME] force-clear (status=", _st, ")");
      setWelcomeData(null);
    }
  }, [lane?.status, welcomeData]);'''
    src = src.replace(state_anchor, effect, 1)
    changes.append("Force-clear effect")

# ═══════════════════════════════════════════════════════════════
# 6. WS path: добавляем в welcomeShownRef для дедупликации с polling
# ═══════════════════════════════════════════════════════════════
ws_old = '''if (d?.type === "NEW_GAME_START" && d?.data) {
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
ws_new = '''if (d?.type === "NEW_GAME_START" && d?.data) {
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
# Не трогаем WS handler — работает и так

p.write_text(src)
print(f"  ✅ Изменения ({len(src.splitlines())} строк):")
for c in changes:
    print(f"    • {c}")
PY

echo ""
echo "═══ vite build ═══"
if ! npx vite build; then
  echo "  ❌ build failed — откат"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo "  ✅ Build OK"

JS=$(ls -t dist/assets/index-*.js | head -1)
echo "  bundle: $(basename $JS)"
for m in 'MAIN' 'force-clear' 'status=== "busy"'; do
    if grep -q "$m" "$JS" 2>/dev/null; then
        echo "  ✅ '$m' в bundle"
    fi
done
echo ""

if [ "$DEPLOY" = "1" ]; then
  echo "═══ Deploy → $HOST ═══"
  PROD_HOST="$HOST" ./scripts/deploy.sh || exit 1
  echo "  ✅ Deployed"
  ssh bowling@$HOST 'sudo systemctl restart bowsys' 2>&1 || true
  sleep 2
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ФИКС: welcome теперь в MAIN render (а не только в IDLE)
════════════════════════════════════════════════════════════════════
ПРОБЛЕМА (диагностирована из лога):
  TvPanel имеет 2 ветки render:
    • if (status === "free") → IDLE (IdleShow + AdPlayer)
    • else → MAIN (scoreboard + footer)

  Welcome был только в IDLE → на START (busy) не виден,
  на STOP (free) → IDLE рендерится → welcome появляется.

ФИКС:
  1. Welcome добавлен в MAIN render (status="busy") — теперь виден на START
  2. Status check в обоих ветках — на non-busy не показывает
  3. Force-clear effect — сбрасывает welcomeData при смене на non-busy
  4. Console логи: [WELCOME] force-clear (status= ...)

════════════════════════════════════════════════════════════════════
ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. F12 → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R

4. START:
   curl -s -X POST http://192.168.2.61:3000/api/lanes/1/stop
   sleep 1
   curl -s -X POST http://192.168.2.61:3000/api/lanes/1/start -H 'Content-Type: application/json' -d '{"players":["A","B"],"duration":30,"tariff_id":"1","payment_type":"prepaid"}'

5. → welcome overlay ДОЛЖЕН появиться на TV в течение 1-2 сек

6. STOP:
   curl -s -X POST http://192.168.2.61:3000/api/lanes/1/stop

7. → Console TV: [WELCOME] force-clear (status= free )
   → overlay ИСЧЕЗАЕТ

Если что-то не так — пришли:
  A) Console TV (все [TV] и [WELCOME-*] строки)
  B) проверку бандла:
     curl -s "http://192.168.2.61:3000$JS" | grep -c 'MAIN.*welcome\|WELCOME_SCREEN_V1 (MAIN)'
EOF
