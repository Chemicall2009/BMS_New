#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

F="src/components/TimeSyncBadge.tsx"
[[ -f "$F" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/time-badge-$TS"
mkdir -p "$BACKUP/src/components"
cp "$F" "$BACKUP/src/components/"
echo "Backup → $BACKUP"

F="$F" python3 <<'PY'
import os, pathlib
p = pathlib.Path(os.environ["F"]); src = p.read_text()
orig = src

if 'DRIFT_THRESHOLD_MIN' in src:
    print("  [skip] уже пропатчен")
    exit(0)

# 1. Константа — после MAX_SANE_DIFF_S
anchor_const = 'const MAX_SANE_DIFF_S = 24 * 60 * 60;        // >24ч — подозрительно, НЕ синкаем'
if anchor_const in src:
    src = src.replace(
        anchor_const,
        anchor_const + '\nconst DRIFT_THRESHOLD_MIN = 10;             // badge виден только при |drift| > 10 мин',
        1
    )
    print("  [1] константа добавлена")
else:
    print("  [FAIL] anchor const not found")
    exit(2)

# 2. Early return после вычисления absDiff
anchor_ret = '''  if (!clock) return null;

  const diff = localEpoch - clock.epoch;
  const absDiff = Math.abs(diff);
'''
new_ret = '''  if (!clock) return null;

  const diff = localEpoch - clock.epoch;
  const absDiff = Math.abs(diff);

  // Показывать badge только если расхождение с сервером > 10 минут.
  // Автосинк и кнопка «Синхр.» работают в фоне — при успехе badge исчезнет.
  if (absDiff <= DRIFT_THRESHOLD_MIN * 60) return null;
'''
if anchor_ret in src:
    src = src.replace(anchor_ret, new_ret, 1)
    print("  [2] early return добавлен")
else:
    print("  [FAIL] anchor return not found")
    exit(3)

if src != orig:
    p.write_text(src)
    print("  [OK] TimeSyncBadge.tsx written")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/components/TimeSyncBadge.tsx" "$F"; exit 1; }

echo ""
echo "── Verification ──"
grep -nE 'DRIFT_THRESHOLD_MIN|absDiff <= DRIFT' "$F" | head -5

echo ""
echo "── BUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"; echo "[OK] build OK"; rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -40 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/components/TimeSyncBadge.tsx" "$F"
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
echo "Badge скрыт, когда drift ≤ 10 минут."
echo "Появится только при расхождении > 10 мин (и сразу автосинк)."
