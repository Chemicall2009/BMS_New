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
