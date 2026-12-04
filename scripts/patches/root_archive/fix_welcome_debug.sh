#!/usr/bin/env bash
set -uo pipefail
ROOT=/home/rog/BoWSys
TVPANEL=src/modules/TvPanel/TvPanel.tsx
HOST=192.168.2.61
DEPLOY=0
for a in "$@"; do
  case "$a" in
    --deploy) DEPLOY=1 ;;
    -h|--help) echo "Usage: fix_welcome_debug.sh [--deploy]"; exit 0 ;;
  esac
done
cd "$ROOT"
[ -f "$TVPANEL" ] || { echo "❌"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/welcome-debug-$TS"
mkdir -p "$BK"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 $BK/"

python3 <<'PY'
import pathlib, sys
p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()

# 1. Заменяем блок NEW_GAME_START на расширенный с логами
old_block = '''// WELCOME_SCREEN_V1
          if (d?.type === "NEW_GAME_START" && d?.data && Number(d.data.lane_id) === Number(lane?.id)) {
            const _enabled = (settings as any)?.tvSettings?.welcomeScreenEnabled !== false;
            if (_enabled) {
              setWelcomeData(d.data);
              console.log("[TV] NEW_GAME_START — welcome overlay shown");
            }
            return;
          }'''

new_block = '''// WELCOME_SCREEN_V1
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

if old_block in src:
    src = src.replace(old_block, new_block, 1)
    print("  ✅ блок заменён на расширенную версию")
elif '[TV-DEBUG]' in src:
    print("  ℹ️  уже пропатчено")
    sys.exit(0)
else:
    print("  ❌ не нашёл старый блок")
    sys.exit(1)

p.write_text(src)
PY

if [ $? -ne 0 ]; then
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi

echo ""
echo "═══ vite build ═══"
if ! npx vite build; then
  echo "  ❌ build failed — откат"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo "  ✅ Build OK"

JS=$(ls -t dist/assets/index-*.js | head -1)
if grep -q 'TV-DEBUG' "$JS"; then
  echo "  ✅ TV-DEBUG в бандле"
fi

if [ "$DEPLOY" = "1" ]; then
  echo ""
  echo "═══ Deploy ═══"
  PROD_HOST="$HOST" ./scripts/deploy.sh || exit 1
  ssh bowling@$HOST 'sudo systemctl restart bowsys' || true
  sleep 2
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ЧТО СДЕЛАНО:
════════════════════════════════════════════════════════════════════
1. Расширенные логи в WS handler (dLane, tLane, enabled, match)
2. Мягкая проверка: показывает welcome даже если lane?.id undefined

ПРОВЕРКА:
1. F12 на TV → Application → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. /admin → карточка → ПУСК
5. Смотри Console TV. Должно быть:

   [TV-DEBUG] NEW_GAME_START recv: dLane= 1 type= number tLane= 1 type= number enabled= true match= true
   [TV] NEW_GAME_START — welcome overlay SHOWN

ИЛИ (если match=false):
   [TV-DEBUG] NEW_GAME_START recv: dLane= 1 type= number tLane= undefined type= undefined enabled= true match= false
   [TV-DEBUG] NEW_GAME_START — SKIPPED

Пришли вывод console — по нему точно скажу, где проблема.
════════════════════════════════════════════════════════════════════
EOF
