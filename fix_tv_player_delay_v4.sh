#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"

# ── 0. Найти чистый бэкап (до первого патча) ──
# tv-delay2-* — это бэкап ПЕРЕД v2, когда файл был чист (v1 упал без применения)
CLEAN_BACKUP=$(ls -d _patch_backups/tv-delay2-*/ 2>/dev/null | head -1)
[[ -d "$CLEAN_BACKUP" ]] || { echo "no clean backup tv-delay2-* — нужен ручной откат"; exit 1; }
echo "Clean backup: $CLEAN_BACKUP"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/tv-delay-v4-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel"
cp "$TV" "$BACKUP/src/modules/TvPanel/"  # сохранить текущий (сломанный)

# Восстановить чистый
cp "$CLEAN_BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
echo "✓ Restored clean TvPanel.tsx"

# Проверка чистоты
if grep -q 'displayedPlayerIdx\|_rawPlayerIdx' "$TV"; then
    echo "❌ clean backup содержит мусор — нужен ручной откат"; exit 1
fi
echo "✓ Confirmed clean (no previous patches)"

# ── 1. Патч ──
TV="$TV" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()

# Найти `export const TvPanel`
comp_m = re.search(r'export\s+const\s+TvPanel\b', src)
if not comp_m:
    print("  [FAIL] cannot find `export const TvPanel`"); sys.exit(2)

# От позиции TvPanel искать `) => {` (правильный body start, НЕ `{` параметров)
after = src[comp_m.end():]
brace_m = re.search(r'\)\s*(?:=>\s*)?\{', after)
if not brace_m:
    print("  [FAIL] cannot find body start"); sys.exit(3)

body_start = comp_m.end() + brace_m.end()
next_60 = src[body_start:body_start+60]
print(f"  [1] body starts at char {body_start}")
print(f"      next 60 chars: {repr(next_60)}")

# Sanity: следующие символы должны быть новой строкой/пробелом/комментарием,
# а не `lane, settings`, `string`, `:` и т.п. (признаки деструктуризации)
if re.match(r'^\s*[a-zA-Z_$]+\s*[,:]', next_60):
    print("  [FAIL] body_start looks like destructured params, not body"); sys.exit(3)

# Вставить хуки сразу после `{`
hooks_block = '''

  // ═══ TV: задержка переключения игрока до выставления кегль ═══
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
    if (_ps2nd === false) doSwitch();
    else if (_ps2nd === true) _switchTimerRef.current = setTimeout(doSwitch, 6000);
    else _switchTimerRef.current = setTimeout(doSwitch, 3500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [_rawPlayerIdx]);

  React.useEffect(() => {
    const cur = _rawPlayerIdx;
    const prev = _prevPlayerIdxRef.current;
    if (cur === prev) return;
    const _ps2nd = (lane as any)?.pinsetter2nd ?? (lane as any)?.pinsetter_2nd ?? (lane as any)?.pinsetter2ND;
    if (_ps2nd === false) {
      if (_switchTimerRef.current) { clearTimeout(_switchTimerRef.current); _switchTimerRef.current = null; }
      setDisplayedPlayerIdx(cur);
      _prevPlayerIdxRef.current = cur;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [(lane as any)?.pinsetter2nd]);

  React.useEffect(() => () => {
    if (_switchTimerRef.current) clearTimeout(_switchTimerRef.current);
  }, []);
'''
src = src[:body_start] + hooks_block + src[body_start:]
print("  [2] hooks inserted at body start")

# Заменить единственный currentPlayerIdx
pattern = r'const\s+currentPlayerIdx\s*=\s*typeof\s+lane\.currentPlayerIndex[^;]+;'
matches = re.findall(pattern, src)
if len(matches) != 1:
    print(f"  [FAIL] expected 1 currentPlayerIdx, found {len(matches)}"); sys.exit(4)
src = re.sub(pattern, 'const currentPlayerIdx = displayedPlayerIdx;', src, count=1)
print("  [3] currentPlayerIdx = displayedPlayerIdx")

p.write_text(src)
print("  [OK] patched v4")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; echo "[FAIL]"; exit 1; }

echo ""
echo "── Verification ──"
echo -n "  displayedPlayerIdx:  "; grep -c 'displayedPlayerIdx' "$TV" || true
echo -n "  _rawPlayerIdx:       "; grep -c '_rawPlayerIdx' "$TV" || true
echo -n "  currentPlayerIdx=:   "; grep -c 'const currentPlayerIdx = displayedPlayerIdx' "$TV" || true

echo ""
echo "── Position check ──"
START=$(grep -nE '^export\s+const\s+TvPanel' "$TV" | head -1 | cut -d: -f1)
HOOK_LINE=$(grep -nE '═══ TV: задержка' "$TV" | head -1 | cut -d: -f1)
RETURN_LINE=$(awk -v s="$START" 'NR > s && /^  return /{print NR; exit}' "$TV")
echo "  TvPanel starts:  $START"
echo "  hooks at:        $HOOK_LINE"
echo "  first return:    $RETURN_LINE"
if [[ -n "$HOOK_LINE" && -n "$RETURN_LINE" && "$HOOK_LINE" -lt "$RETURN_LINE" ]]; then
    echo "  ✅ hooks before return"
else
    echo "  ❌ hooks AFTER return — fix needed"
fi

echo ""
echo "── Build (full output on fail) ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -6 "$BUILD_LOG"
    echo "[OK] build OK"
    rm -f "$BUILD_LOG"
else
    echo "[FAIL] build output:"
    tail -40 "$BUILD_LOG"
    rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    echo "[FAIL] build — rolled back"
    exit 1
fi

echo ""
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'SW: {m.group(0)} -> {new}')
"
