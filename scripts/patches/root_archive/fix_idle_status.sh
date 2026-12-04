#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
[[ -f "$TV" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/idle-status-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
echo "Backup → $BACKUP"

# ─── 1. Расширить условие: free ИЛИ busy без активного броска ───
TV="$TV" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()

old = 'const shouldShow = enabled && idleSec >= delaySec && chars && chars.length > 0 && lane && lane.status === "free";'
new = '''// Показываем и на free, и на busy (если нет активного броска)
  const statusOk = lane && (lane.status === "free" || lane.status === "busy" || lane.status === "time_expired");
  const noActiveShot = !lane?._shot_processing && !lane?._shot_now_processing;
  const shouldShow = enabled && idleSec >= delaySec && chars && chars.length > 0 && statusOk && noActiveShot;'''

if old in src:
    src = src.replace(old, new, 1)
    p.write_text(src)
    print("  ✅ условие расширено (free + busy + time_expired)")
else:
    # Fallback: поиск через regex
    m = re.search(r'const shouldShow = enabled[^;]+;', src)
    if m:
        src = src[:m.start()] + new + src[m.end():]
        p.write_text(src)
        print("  ✅ условие заменено через regex")
    else:
        print("  [FAIL] shouldShow не найден")
        sys.exit(2)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; exit 1; }

# ─── 2. Fallback для last_event_time (если 0 — считаем, что idle уже давно) ───
TV="$TV" python3 <<'PY'
import os, pathlib, re
p = pathlib.Path(os.environ["TV"]); src = p.read_text()

old = '''  const lastAction = Number(lane?.last_event_time || lane?.last_activity_at || 0);
  const idleSec = lastAction > 0 ? Math.floor(now - lastAction) : 0;'''

new = '''  const _lastRaw = Number(lane?.last_event_time || lane?.last_activity_at || 0);
  // Если last_event_time = 0 (не было событий) — считаем, что idle уже давно
  const lastAction = _lastRaw > 0 ? _lastRaw : (now - delaySec - 1);
  const idleSec = Math.max(0, Math.floor(now - lastAction));'''

if old in src:
    src = src.replace(old, new, 1)
    p.write_text(src)
    print("  ✅ fallback для last_event_time")
else:
    print("  [skip] fallback уже есть или другой формат")
PY

# ─── 3. Verification + Build ───
echo ""
echo "── Verification ──"
grep -nA2 'const shouldShow' "$TV" | head -5
grep -nA3 'const _lastRaw' "$TV" | head -5

echo ""
echo "── BUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"
    NEW_HASH=$(ls -t dist/assets/index-*.js | head -1 | sed 's|.*/index-||;s|\.js||')
    echo "  ✓ New hash: $NEW_HASH"
    rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -30 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    exit 1
fi

python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'SW: {m.group(0)} -> {new}')
"

echo ""
echo "════════ ГОТОВО ════════"
echo ""
echo "Дальше:"
echo "  PROD_HOST=192.168.2.61 ./scripts/deploy.sh"
