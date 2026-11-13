#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
[[ -f "$TV" ]] || { echo "no $TV"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/tv-delay-hooks-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
echo "Backup → $BACKUP"

TV="$TV" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()
orig = src

# ── 1. Откатить предыдущий патч ──
# 1a. Убрать блок "// ═══ TV: задержка ..." до "const currentPlayerIdx = displayedPlayerIdx;"
patched_marker = '// ═══ TV: задержка переключения игрока'
patched_end = 'const currentPlayerIdx = displayedPlayerIdx;'
if patched_marker in src:
    start = src.find(patched_marker)
    # найти конец (после const currentPlayerIdx = displayedPlayerIdx;)
    end_m = re.search(re.escape(patched_end), src[start:])
    if end_m:
        end = start + end_m.end()
        # Восстанавливаем оригинальную строку
        orig_line = ("  const currentPlayerIdx = typeof lane.currentPlayerIndex === 'number' "
                     "&& !isNaN(lane.currentPlayerIndex) ? lane.currentPlayerIndex : 0;")
        src = src[:start] + orig_line + src[end:]
        print("  [1] rolled back previous patch")
    else:
        print("  [1] WARN: marker found but end not found — trying simple strip")
else:
    print("  [1] no previous patch found — clean")

# ── 2. Найти начало компонента TvPanel ──
# Возможные варианты: `export const TvPanel = (` / `function TvPanel(` / `export default function TvPanel`
comp_m = re.search(
    r'(export\s+(?:default\s+)?(?:const|function)\s+TvPanel\b[^{]*\{)',
    src
)
if not comp_m:
    print("  [FAIL] cannot find TvPanel component start"); sys.exit(2)
comp_body_start = comp_m.end()
print(f"  [2] TvPanel body starts at {comp_body_start}")

# ── 3. В этом блоке найти первый early return ──
# Ограничим область до первой `return (` или `return <`
area_end = src.find('\n  return', comp_body_start)
if area_end < 0:
    print("  [FAIL] no return found"); sys.exit(3)

# ── 4. Найти последний useState/useRef ВНУТРИ этого блока ──
hooks_area = src[comp_body_start:area_end]
# Ищем последнюю строку с useState или useRef (включая React.useState)
last_hook_end = -1
for m in re.finditer(
    r'(\b(?:React\.)?use(?:State|Ref|Effect|Memo|Callback|LayoutEffect|Reducer|Context)\s*[\(<][^\n]*?(?:\n[^;]*?)?;)',
    hooks_area
):
    last_hook_end = m.end()
if last_hook_end < 0:
    print("  [FAIL] no hook found in TvPanel header"); sys.exit(4)

insert_pos = comp_body_start + last_hook_end
print(f"  [4] will insert hooks at {insert_pos} (after last existing hook)")

# ── 5. Блок хуков ──
hooks_block = '''

  // ═══ TV: задержка переключения игрока до выставления кегль ═══
  // ВАЖНО: хуки должны быть ДО первого return (Rules of Hooks).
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

src = src[:insert_pos] + hooks_block + src[insert_pos:]

# ── 6. Заменить оригинальную строку currentPlayerIdx ──
pattern = r'const\s+currentPlayerIdx\s*=\s*typeof\s+lane\.currentPlayerIndex[^;]+;'
if re.search(pattern, src):
    src = re.sub(pattern, 'const currentPlayerIdx = displayedPlayerIdx;', src, count=1)
    print("  [6] currentPlayerIdx = displayedPlayerIdx")
else:
    print("  [FAIL] cannot find currentPlayerIdx original line"); sys.exit(6)

p.write_text(src)
print("  [OK] patched")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; echo "[FAIL] patch failed"; exit 1; }

echo ""
echo "── Verification ──"
echo -n "  displayedPlayerIdx (state):     "; grep -c 'displayedPlayerIdx' "$TV" || true
echo -n "  _rawPlayerIdx (replaces orig):  "; grep -c '_rawPlayerIdx' "$TV" || true
echo -n "  '═ TV: задержка' (в начале):    "; grep -c '═══ TV: задержка' "$TV" || true
echo -n "  'const currentPlayerIdx':       "; grep -cE 'const currentPlayerIdx = displayedPlayerIdx' "$TV" || true
echo ""
echo "── Позиции (должны быть ДО первого return) ──"
awk '/═══ TV: задержка/{print "hook block at line " NR} /^  return /{print "first return at line " NR; exit}' "$TV" | head -5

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
