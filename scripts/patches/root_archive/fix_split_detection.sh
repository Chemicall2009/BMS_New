#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

SC="server/modules/shot_controller.py"
[[ -f "$SC" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/split-fix-$TS"
mkdir -p "$BACKUP/server/modules" "$BACKUP/server/tests"
cp "$SC" "$BACKUP/server/modules/"
echo "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════
# 1. Заменить _is_split на граф-версию
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 1. _is_split через граф соседства ──"

SC="$SC" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["SC"]); src = p.read_text()
orig = src

# Найти старую _is_split (line 79-87)
pattern = re.compile(
    r'def _is_split\(standing\):\s*\n'
    r'    s = set\(standing\)\s*\n'
    r'    if 1 in s: return False[^\n]*\n'
    r'    if len\(s\) < 2: return False[^\n]*\n'
    r'    # Стандартные комбинации[^\n]*\n'
    r'    splits = \[[^\]]+\]\s*\n'
    r'    for sp in splits:\s*\n'
    r'        if sp\.issubset\(s\): return True\s*\n'
    r'    return False\s*\n'
)

new_func = '''def _is_split(standing) -> bool:
    """USBC/IBF split detection по графу соседства (расстояние 12 дюймов).

    3 условия одновременно:
      1. Кегля 1 сбита (иначе — washout, не сплит)
      2. Минимум 2 стоящих кегли (одиночная — не сплит)
      3. Между стоящими кеглями нет связного пути по графу соседства
         (кластеров >= 2)

    Граф — треугольник 4-4-2:
      ряд 1: 1
      ряд 2: 2 3
      ряд 3: 4 5 6
      ряд 4: 7 8 9 10
    Соседи — расстояние ровно 1 шаг (12 дюймов) по горизонтали/диагонали/вертикали.
    """
    s = set(standing)
    # Правило 1: головная кегля (1) должна быть сбита
    if 1 in s:
        return False
    # Правило 2: минимум 2 кегли
    if len(s) < 2:
        return False

    # Правило 3: граф соседства (12 дюймов)
    NEIGHBORS = {
        1: {2, 3},
        2: {1, 3, 4, 5},
        3: {1, 2, 5, 6},
        4: {2, 5, 7, 8},
        5: {2, 3, 4, 6, 8, 9},
        6: {3, 5, 9, 10},
        7: {4, 8},
        8: {4, 5, 7, 9},
        9: {5, 6, 8, 10},
        10: {6, 9},
    }

    # Найти компоненты связности через DFS
    visited = set()
    components = 0
    for pin in s:
        if pin in visited:
            continue
        components += 1
        if components >= 2:
            return True  # >= 2 кластеров = split
        stack = [pin]
        while stack:
            p = stack.pop()
            if p in visited:
                continue
            visited.add(p)
            for nb in NEIGHBORS.get(p, set()):
                if nb in s and nb not in visited:
                    stack.append(nb)
    return False
'''

if not pattern.search(src):
    print("  [FAIL] не нашёл старую _is_split")
    sys.exit(2)

src = pattern.sub(new_func, src, count=1)
print("  ✅ _is_split → граф-версия")

p.write_text(src)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/shot_controller.py" "$SC"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 2. Заменить эвристику в _decide_action (line 412)
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 2. _decide_action: эвристика → _is_split ──"

SC="$SC" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["SC"]); src = p.read_text()
orig = src

# line 412: if ball_in_frame == 1 and 1 not in standing_pins and len(standing_pins) >= 2:
old = 'if ball_in_frame == 1 and 1 not in standing_pins and len(standing_pins) >= 2:'
new = 'if ball_in_frame == 1 and _is_split(standing_pins):'

if old in src:
    src = src.replace(old, new, 1)
    print("  ✅ line 412: _is_split вместо эвристики")
else:
    print("  [WARN] line 412 не найден (уже заменён?)")

p.write_text(src)
PY

# ═══════════════════════════════════════════════════════════
# 3. Заменить was_split (line 850)
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 3. was_split → _is_split(prev_standing) ──"

SC="$SC" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["SC"]); src = p.read_text()
orig = src

# line 850: was_split = (ball_in_frame_before == 2 and 1 not in prev_standing and len(prev_standing) >= 2)
old = 'was_split = (ball_in_frame_before == 2 and 1 not in prev_standing and len(prev_standing) >= 2)'
new = 'was_split = (ball_in_frame_before == 2 and _is_split(prev_standing))'

if old in src:
    src = src.replace(old, new, 1)
    print("  ✅ line 850: _is_split(prev_standing)")
else:
    print("  [WARN] line 850 не найден (уже заменён?)")

p.write_text(src)
PY

# ═══════════════════════════════════════════════════════════
# 4. Проверить, что других эвристик нет
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 4. Остались ли эвристики? ──"
grep -nE '1 not in.*standing.*len.*standing.*>= 2|len\(standing.*\) >= 2.*1 not in' "$SC" || echo "  ✅ эвристик нет"

python3 -m py_compile "$SC" && echo "  ✅ syntax OK" || { cp "$BACKUP/server/modules/shot_controller.py" "$SC"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 5. Создать тесты (pytest)
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 5. Тесты _is_split ──"

mkdir -p server/tests
touch server/tests/__init__.py 2>/dev/null

cat > server/tests/test_split.py <<'TESTEOF'
"""USBC/IBF split detection — unit tests.

Каждый тест — отдельный кейс из правил USBC/IBF.
Запуск: python3 -m pytest server/tests/test_split.py -v
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from server.modules.shot_controller import _is_split


# ─── Rule 1: головная кегля (1) должна быть сбита ───
def test_washout_1_7_10_not_split():
    """[1,7,10] — washout, 1 стоит → НЕ сплит."""
    assert _is_split([1, 7, 10]) is False

def test_head_pin_present_not_split():
    """[1,2] — 1 стоит → НЕ сплит."""
    assert _is_split([1, 2]) is False

def test_head_pin_alone_not_split():
    """[1] — одна кегля → НЕ сплит."""
    assert _is_split([1]) is False

# ─── Rule 2: минимум 2 кегли ───
def test_single_pin_not_split():
    """[7] — одиночная кегля → НЕ сплит."""
    assert _is_split([7]) is False

def test_single_pin_10_not_split():
    """[10] — одиночная кегля → НЕ сплит."""
    assert _is_split([10]) is False

def test_empty_not_split():
    """[] — страйк → НЕ сплит."""
    assert _is_split([]) is False

# ─── Rule 3: несвязность по графу ───
def test_baby_split_2_7():
    """[2,7] — baby split (USBC пример) → СПЛИТ."""
    assert _is_split([2, 7]) is True

def test_baby_split_3_10():
    """[3,10] — baby split → СПЛИТ."""
    assert _is_split([3, 10]) is True

def test_split_7_10():
    """[7,10] — классический сплит → СПЛИТ."""
    assert _is_split([7, 10]) is True

def test_split_4_6():
    """[4,6] — сплит (4-6 не соседи) → СПЛИТ."""
    assert _is_split([4, 6]) is True

def test_split_5_7():
    """[5,7] — сплит → СПЛИТ."""
    assert _is_split([5, 7]) is True

def test_split_5_10():
    """[5,10] — сплит → СПЛИТ."""
    assert _is_split([5, 10]) is True

def test_split_8_10():
    """[8,10] — сплит → СПЛИТ."""
    assert _is_split([8, 10]) is True

def test_split_7_9():
    """[7,9] — сплит → СПЛИТ."""
    assert _is_split([7, 9]) is True

def test_split_2_10():
    """[2,10] — сплит → СПЛИТ."""
    assert _is_split([2, 10]) is True

def test_split_3_7():
    """[3,7] — сплит → СПЛИТ."""
    assert _is_split([3, 7]) is True

def test_split_2_8():
    """[2,8] — сплит (4,5 сбиты) → СПЛИТ."""
    assert _is_split([2, 8]) is True

def test_split_3_9():
    """[3,9] — сплит (5,6 сбиты) → СПЛИТ."""
    assert _is_split([3, 9]) is True

# ─── Ложные срабатывания старой реализации ───
def test_4_7_not_split():
    """[4,7] — 4 и 7 соседи напрямую → НЕ сплит."""
    assert _is_split([4, 7]) is False

def test_6_10_not_split():
    """[6,10] — 6 и 10 соседи напрямую → НЕ сплит."""
    assert _is_split([6, 10]) is False

# ─── Соседи — не сплит ───
def test_2_3_not_split():
    """[2,3] — соседи → НЕ сплит."""
    assert _is_split([2, 3]) is False

def test_4_5_not_split():
    """[4,5] — соседи → НЕ сплит."""
    assert _is_split([4, 5]) is False

def test_8_9_not_split():
    """[8,9] — соседи → НЕ сплит."""
    assert _is_split([8, 9]) is False

def test_2_4_not_split():
    """[2,4] — соседи → НЕ сплит."""
    assert _is_split([2, 4]) is False

def test_5_8_not_split():
    """[5,8] — соседи → НЕ сплит."""
    assert _is_split([5, 8]) is False

# ─── USBC пример: 3-5-6 (не сплит, все касаются) ───
def test_3_5_6_not_split():
    """[3,5,6] — все соседи (USBC пример) → НЕ сплит."""
    assert _is_split([3, 5, 6]) is False

def test_4_7_8_not_split():
    """[4,7,8] — 4-7-8 связный кластер → НЕ сплит."""
    assert _is_split([4, 7, 8]) is False

# ─── Многосложные сплиты ───
def test_split_2_9_10():
    """[2,9,10] — 9-10 соседи, но 2 отдельно → СПЛИТ."""
    assert _is_split([2, 9, 10]) is True

def test_split_3_7_10():
    """[3,7,10] — 7 и 10 не соседи; 3 отдельно → СПЛИТ."""
    assert _is_split([3, 7, 10]) is True

# ─── Все 10 ───
def test_all_10_not_split():
    """[1..10] — всё стоит → НЕ сплит (1 стоит)."""
    assert _is_split(list(range(1, 11))) is False

# ─── 9 кегль (сбит только 1) ───
def test_9_pins_1_down_not_split():
    """[2..10] — 9 кегль, все соседи → НЕ сплит."""
    assert _is_split(list(range(2, 11))) is False
TESTEOF

echo "  ✅ server/tests/test_split.py создан (30 тестов)"

# ═══════════════════════════════════════════════════════════
# 6. Запустить тесты
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 6. Запуск тестов ──"
if python3 -m pytest server/tests/test_split.py -v 2>&1 | tail -40; then
    echo ""
    echo "  ✅ Все тесты прошли"
else
    echo ""
    echo "  ⚠️  Тесты упали — см. вывод выше"
fi

echo ""
echo "════════ ГОТОВО ════════"
echo ""
echo "Изменения:"
echo "  1. _is_split → граф соседства (USBC/IBF)"
echo "  2. _decide_action line 412 → _is_split"
echo "  3. was_split line 850 → _is_split(prev_standing)"
echo "  4. 30 тестов в server/tests/test_split.py"
echo ""
echo "Дальше:"
echo "  PROD_HOST=192.168.2.61 ./scripts/deploy.sh"
