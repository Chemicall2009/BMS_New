#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
[[ -f "$TV" ]] || { echo "no $TV"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/tv-delay-v3-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
echo "Backup → $BACKUP"

TV="$TV" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()

# ── 1. Откат v2 ──
marker = '// ═══ TV: задержка переключения игрока'
idx_marker = '// ─── текущий индекс = отложенный (displayedPlayerIdx) ───'
pos = src.find(marker)
if pos >= 0:
    idx_pos = src.find(idx_marker, pos)
    if idx_pos >= 0:
        end = idx_pos + len(idx_marker)
        while end < len(src) and src[end] in '\r\n':
            end += 1
        src = src[:pos] + src[end:]
        print("  [1a] v2 hook block removed")
    else:
        print("  [1a] WARN: idx_marker not found — continuing anyway")
else:
    print("  [1a] no v2 block found (clean)")

# 1b. Восстановить оригинальный currentPlayerIdx
if 'const currentPlayerIdx = displayedPlayerIdx;' in src:
    src = src.replace(
        'const currentPlayerIdx = displayedPlayerIdx;',
        "const currentPlayerIdx = typeof lane.currentPlayerIndex === 'number' && !isNaN(lane.currentPlayerIndex) ? lane.currentPlayerIndex : 0;",
        1
    )
    print("  [1b] currentPlayerIdx restored")

# ── 2. Найти начало TvPanel ──
comp_m = re.search(
    r'(export\s+(?:default\s+)?(?:const|function)\s+TvPanel\b[^{]*\{)',
    src
)
if not comp_m:
    print("  [FAIL] cannot find TvPanel component start"); sys.exit(2)
comp_body_start = comp_m.end()
print(f"  [2] TvPanel body starts at char {comp_body_start}")

# ── 3. Вставить блок хуков СРАЗУ после `{` ──
hooks_block = '''

  // ═══ TV: задержка переключения игрока до выставления кегль ═══
  // ВАЖНО: хуки на верхнем уровне, ДО первого return (Rules of Hooks).
  const _rawPlayerIdx = typeof (lane as any)?.currentPlayerIndex === 'number' && !isNaN((lane as any).currentPlayerIndex) ? (lane as any).currentPlayerIndex : 0;
  const [displayedPlayerIdx, setDisplayedPlayerIdx] = React.useState<number>(_rawPlayerIdx);
  const _prevPlayerIdxRef = React.useRef<number>(_rawPlayerIdx);
  const _switchTimerRef = React.useRef<any>(null);

  React.useEffect(() => {
    const cur = _rawPlayerIdx;
    const prev = _prevPlayerIdxRef.current;
    if (cur === prev) return;

    const _lane: any = lane as any;
    const _ps2nd = _lane?.pinsetter2nd ?? _lane?.pinsetter_2nd ?? _lane?.pinsetter2ND;

    const doSwitch = () => {
      setDisplayedPlayerIdx(cur);
      _prevPlayerIdxRef.current = cur;
      _switchTimerRef.current = null;
    };

    if (_switchTimerRef.current) clearTimeout(_switchTimerRef.current);

    if (_ps2nd === false) {
      doSwitch();
    } else if (_ps2nd === true) {
      _switchTimerRef.current = setTimeout(doSwitch, 6000);
    } else {
      _switchTimerRef.current = setTimeout(doSwitch, 3500);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [_rawPlayerIdx]);

  React.useEffect(() => {
    const cur = _rawPlayerIdx;
    const prev = _prevPlayerIdxRef.current;
    if (cur === prev) return;
    const _lane: any = lane as any;
    const _ps2nd = _lane?.pinsetter2nd ?? _lane?.pinsetter_2nd ?? _lane?.pinsetter2ND;
    if (_ps2nd === false) {
      if (_switchTimerRef.current) {
        clearTimeout(_switchTimerRef.current);
        _switchTimerRef.current = null;
      }
      setDisplayedPlayerIdx(cur);
      _prevPlayerIdxRef.current = cur;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [(lane as any)?.pinsetter2nd]);

  React.useEffect(() => () => {
    if (_switchTimerRef.current) clearTimeout(_switchTimerRef.current);
  }, []);

'''
src = src[:comp_body_start] + hooks_block + src[comp_body_start:]
print("  [3] hooks inserted at body start")

# ── 4. Заменить currentPlayerIdx ──
pattern = r'const\s+currentPlayerIdx\s*=\s*typeof\s+lane\.currentPlayerIndex[^;]+;'
if re.search(pattern, src):
    src = re.sub(pattern, 'const currentPlayerIdx = displayedPlayerIdx;', src, count=1)
    print("  [4] currentPlayerIdx = displayedPlayerIdx")
else:
    print("  [FAIL] cannot find currentPlayerIdx original line"); sys.exit(4)

p.write_text(src)
print("  [OK] patched v3")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; echo "[FAIL] patch failed"; exit 1; }

echo ""
echo "── Verification ──"
echo -n "  displayedPlayerIdx:  "; grep -c 'displayedPlayerIdx' "$TV" || true
echo -n "  _rawPlayerIdx:       "; grep -c '_rawPlayerIdx' "$TV" || true

echo ""
echo "── Position: hooks must be BEFORE first return in TvPanel ──"
START=$(grep -nE '^export\s+(const|function)\s+TvPanel' "$TV" | head -1 | cut -d: -f1)
echo "TvPanel starts at line: $START"
echo -n "Hook block at line:     "; grep -nE '═══ TV: задержка' "$TV" | head -1 | cut -d: -f1
echo -n "First return in TvPanel (line > $START): "
awk -v s="$START" 'NR > s && /^  return /{print NR; exit}' "$TV"

echo ""
echo "Building..."
if npx vite build 2>&1 | tail -6; then
    echo "[OK] build OK"
else
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    echo "[FAIL] build — rolled back"; exit 1
fi

echo ""
echo "Bumping SW cache..."
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'  {m.group(0)} -> {new}')
"
