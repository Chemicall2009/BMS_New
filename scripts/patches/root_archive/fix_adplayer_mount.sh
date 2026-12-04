#!/usr/bin/env bash
# fix_adplayer_mount.sh
# AdPlayer не монтируется при status=free: TvPanel делает early return
# с IdleShow/SleepShow до основного return (где живёт <AdPlayer/>).
# Скрипт вставляет <AdPlayer/> в эту early-return ветку.
# Идемпотентен. Бэкап в _patch_backups/adplayer-mount-<ts>/
set -euo pipefail

ROOT=/home/rog/BoWSys
FILE=src/modules/TvPanel/TvPanel.tsx
DEPLOY=0
BUILD=1
for a in "$@"; do
  case "$a" in
    --deploy)    DEPLOY=1 ;;
    --no-deploy) DEPLOY=0 ;;
    --no-build)  BUILD=0 ;;
    --build)     BUILD=1 ;;
    -h|--help)   sed -n '2,10p' "$0"; exit 0 ;;
    *) echo "Unknown arg: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[[ -f "$FILE" ]] || { echo "❌ $FILE not found" >&2; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/adplayer-mount-$TS"
mkdir -p "$BK"
cp "$FILE" "$BK/TvPanel.tsx.bak"
echo "📦 Backup → $BK/TvPanel.tsx.bak"

python3 <<'PY'
import pathlib, sys
p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()

count_existing = src.count('<AdPlayer')
if count_existing >= 2:
    print(f"ℹ️  Уже пропатчено: {count_existing} <AdPlayer> в файле")
    sys.exit(0)

lines = src.split('\n')
idx = None
for i, line in enumerate(lines):
    if 'tvMode === "sleep" ? <SleepShow' in line:
        idx = i
        break

if idx is None:
    print("❌ Не нашёл строку с `tvMode === \"sleep\" ? <SleepShow`")
    print("   grep -n 'SleepShow' src/modules/TvPanel/TvPanel.tsx")
    sys.exit(1)

if idx + 1 < len(lines) and '<AdPlayer' in lines[idx + 1]:
    print("ℹ️  AdPlayer уже вставлен после тернарника")
    sys.exit(0)

ad_jsx = '      <AdPlayer lane={lane} settings={settings} activeThemeId={activeThemeId} tvMode={tvMode} />'
lines.insert(idx + 1, ad_jsx)
new_src = '\n'.join(lines)

if new_src.count('<AdPlayer') < 2:
    print("❌ AdPlayer не появился")
    sys.exit(1)

p.write_text(new_src)
print(f"✅ Вставлен <AdPlayer/> после тернарника (line {idx+2})")
PY

echo ""
echo "🔎 Diff:"
diff -u "$BK/TvPanel.tsx.bak" "$FILE" | sed 's/^/   /' || true

echo ""
echo "🔎 <AdPlayer> в файле: $(grep -c '<AdPlayer' "$FILE")  (ожидаем 2)"

if [[ "$BUILD" == "1" ]]; then
    echo ""
    echo "🏗️  vite build ..."
    npx vite build
    echo "✅ Build OK"
fi

if [[ "$DEPLOY" == "1" ]]; then
    echo ""
    echo "🚀 Deploy → 192.168.2.62 ..."
    PROD_HOST=192.168.2.62 ./scripts/deploy.sh
    echo "✅ Deployed"
fi
