#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
[[ -f "$TV" ]] || { echo "no $TV"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/tv-delay2-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
echo "Backup → $BACKUP"

TV="$TV" python3 <<'PY'
import os, pathlib, sys, re
p = pathlib.Path(os.environ["TV"]); src = p.read_text()
orig = src

if 'displayedPlayerIdx' in src:
    print("  [skip] already patched"); sys.exit(0)

# ── 1. Найти оригинальную строку currentPlayerIdx ──
pattern = r'const\s+currentPlayerIdx\s*=\s*typeof\s+lane\.currentPlayerIndex[^;]+;'
m = re.search(pattern, src)
if not m:
    print("  [FAIL] cannot find `const currentPlayerIdx = typeof lane.currentPlayerIndex...`")
    sys.exit(2)

print(f"  [1] found at position {m.start()}")

# ── 2. Новый блок ──
new_block = '''  // ═══ TV: задержка переключения игрока до выставления новых кегль ═══
  // Когда currentPlayerIndex меняется, но пинсеттер ещё выставляет кегли,
  // держим подсветку/имя на предыдущем игроке (показываем его результат).
  // Триггер "готово": pinsetter2nd === false. Fallback: таймаут 3.5 сек.
  const _rawPlayerIdx = typeof lane?.currentPlayerIndex === 'number' && !isNaN(lane.currentPlayerIndex) ? lane.currentPlayerIndex : 0;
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
      // Кегли уже выставлены — переключаем сразу
      doSwitch();
    } else if (_ps2nd === true) {
      // Идёт выставление — ждём до 6 сек (пинсеттер обычно 3-5)
      _switchTimerRef.current = setTimeout(doSwitch, 6000);
    } else {
      // Сигнала нет — фиксированная задержка 3.5 сек
      _switchTimerRef.current = setTimeout(doSwitch, 3500);
    }
  }, [_rawPlayerIdx]);

  // Если pinsetter2nd стал false пока ждём — переключаем немедленно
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
  }, [(lane as any)?.pinsetter2nd]);

  // Cleanup
  React.useEffect(() => () => {
    if (_switchTimerRef.current) clearTimeout(_switchTimerRef.current);
  }, []);

  // ─── текущий индекс = отложенный (displayedPlayerIdx) ───
  const currentPlayerIdx = displayedPlayerIdx;
'''

src = src[:m.start()] + new_block + src[m.end():]
p.write_text(src)
print("  [2] currentPlayerIdx replaced with delayed version")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; echo "[FAIL] patch failed"; exit 1; }

echo ""
echo "── Verification ──"
echo -n "  displayedPlayerIdx:  "; grep -c 'displayedPlayerIdx' "$TV" || true
echo -n "  _switchTimerRef:     "; grep -c '_switchTimerRef' "$TV" || true
echo -n "  _rawPlayerIdx:       "; grep -c '_rawPlayerIdx' "$TV" || true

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
