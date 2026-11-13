#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
[[ -f "$TV" ]] || { echo "no $TV"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/tv-delay-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
echo "Backup → $BACKUP"

TV="$TV" python3 <<'PY'
import os, pathlib, sys, re
p = pathlib.Path(os.environ["TV"]); src = p.read_text()
orig = src

if 'displayedPlayerIdx' in src:
    print("  [skip] already patched"); sys.exit(0)

# ── 1. Найти, как вычисляется "текущий игрок" ──
# Варианты:
#   const currentPlayerIdx = lane.currentPlayerIndex ?? 0;
#   const currentPlayerIdx = lane?.currentPlayerIndex || 0;
#   const activePlayerIdx  = lane.currentPlayerIndex ?? 0;
#   const activeIdx        = lane?.currentPlayerIndex || 0;
patterns = [
    r'const\s+(\w+)\s*=\s*lane\??\.\s*currentPlayerIndex\s*\?\?\s*0\s*;',
    r'const\s+(\w+)\s*=\s*lane\??\.\s*currentPlayerIndex\s*\|\|\s*0\s*;',
    r'const\s+(\w+)\s*=\s*lane\??\.\s*currentPlayerIndex\s*;',
]
var_name = None
for pat in patterns:
    m = re.search(pat, src)
    if m:
        var_name = m.group(1)
        print(f"  [1] found player-idx var: `{var_name}`")
        break

if not var_name:
    print("  [FAIL] cannot find `const X = lane.currentPlayerIndex...`")
    print("  → открыть TvPanel.tsx, найти где вычисляется текущий игрок, сообщить строку")
    sys.exit(2)

# ── 2. Найти, где объявлены другие useState, чтобы вставить state после них ──
# Ищем первый useState или useRef в компоненте TvPanel
hook_anchor = re.search(r'((?:React\.)?useState|(?:React\.)?useRef)\b', src)
if not hook_anchor:
    print("  [FAIL] no useState/useRef found"); sys.exit(3)

# Вставляем state+effect ПЕРЕД первой найденной переменной-игрока
insert_pos = src.find(f'const {var_name}')
if insert_pos < 0:
    insert_pos = src.find(f'let {var_name}')
if insert_pos < 0:
    print(f"  [FAIL] cannot locate `const {var_name}` for insertion"); sys.exit(4)

delay_code = f'''  // ═══ TV player-switch delay (v5.12.x) ═══
  // Не переключаем подсветку на следующего игрока, пока пинсеттер не выставит новые кегли.
  // Триггер "пины готовы" = lane.pinsetter2nd упал в false. Safety timeout — 8 с.
  const _actualPlayerIdx = lane?.currentPlayerIndex ?? 0;
  const [displayedPlayerIdx, setDisplayedPlayerIdx] = React.useState<number>(_actualPlayerIdx);
  const _prevPlayerIdxRef = React.useRef<number>(_actualPlayerIdx);
  const _switchTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {{
    const cur = lane?.currentPlayerIndex ?? 0;
    const prev = _prevPlayerIdxRef.current;
    if (cur === prev) return;

    const pinsReady = !lane?.pinsetter2nd;
    if (pinsReady) {{
      // Кегли уже выставлены — переключаем мгновенно
      setDisplayedPlayerIdx(cur);
      _prevPlayerIdxRef.current = cur;
      return;
    }}

    // Ждём pinsetter2nd → false (или 8 с)
    if (_switchTimerRef.current) clearTimeout(_switchTimerRef.current);
    _switchTimerRef.current = setTimeout(() => {{
      setDisplayedPlayerIdx(cur);
      _prevPlayerIdxRef.current = cur;
      _switchTimerRef.current = null;
    }}, 8000);
  }}, [lane?.currentPlayerIndex, lane?.pinsetter2nd]);

  React.useEffect(() => {{
    if (!lane) return;
    const cur = lane.currentPlayerIndex ?? 0;
    const prev = _prevPlayerIdxRef.current;
    if (cur === prev) return;
    if (lane.pinsetter2nd) return; // ещё 2-й бросок — ждём

    if (_switchTimerRef.current) {{
      clearTimeout(_switchTimerRef.current);
      _switchTimerRef.current = null;
    }}
    setDisplayedPlayerIdx(cur);
    _prevPlayerIdxRef.current = cur;
  }}, [lane?.pinsetter2nd]);

  React.useEffect(() => () => {{
    if (_switchTimerRef.current) clearTimeout(_switchTimerRef.current);
  }}, []);

  // ─── подменяем вычисление: теперь `{var_name}` = отложенный индекс ───
'''

# Собираем: [предыдущий код] + [delay_code] + [замена const var_name = ...]
# Заменим оригинальную строку на `const var_name = displayedPlayerIdx;`
orig_line_m = re.search(
    rf'const\s+{re.escape(var_name)}\s*=\s*lane\??\.\s*currentPlayerIndex[^;]*;',
    src
)
if not orig_line_m:
    print("  [FAIL] cannot locate original assignment line"); sys.exit(5)

new_line = f'const {var_name} = displayedPlayerIdx;'
new_src = (
    src[:insert_pos]
    + delay_code
    + '  '
    + new_line
    + src[orig_line_m.end():]
)
src = new_src
print(f"  [2] inserted state + effects, replaced `const {var_name} = lane.currentPlayerIndex...` with `{var_name} = displayedPlayerIdx`")

# ── 3. Найти подсказку: "сейчас играет" / "next player" — оставляем на var_name ──
# Ничего не меняем — var_name теперь указывает на displayedPlayerIdx

if src != orig:
    p.write_text(src)
    print("  [OK] TvPanel patched")
else:
    print("  [skip] no changes")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; echo "[FAIL] patch failed"; exit 1; }

echo ""
echo "── Verification ──"
grep -nE '(displayedPlayerIdx|_prevPlayerIdxRef|_switchTimerRef)' "$TV" | head -12

echo ""
echo "Building..."
if npx vite build 2>&1 | tail -6; then
    echo "[OK] build OK"
else
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    echo "[FAIL] build — rolled back"; exit 1
fi
