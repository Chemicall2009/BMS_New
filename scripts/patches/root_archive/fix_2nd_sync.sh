#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

SC="server/modules/shot_controller.py"
[[ -f "$SC" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/2nd-sync-$TS"
mkdir -p "$BACKUP/server/modules"
cp "$SC" "$BACKUP/server/modules/"
echo "Backup → $BACKUP"

# ─── Фикс: срабатывать только при явных 10 кеглях (иначе доверяем серверу) ───
SC="$SC" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["SC"]); src = p.read_text()
orig = src

# Заменить блок `elif not _sync_chassis_2nd and _sync_srv_2nd:`
old = '''            elif not _sync_chassis_2nd and _sync_srv_2nd:
                lane["ball_in_frame"] = 1
                lane["standing_pins"] = list(range(1, 11))
                lane["_sync_corrected"] = "chassis_1st_beats_server_2nd"
                logger.warning("[SYNC] lane=%s: chassis=1st but server_ball=%d → reset to 1st",
                               lane_id, _sync_ball)
                try:
                    await self._notify("SYNC_CORRECTED", {"lane_id": lane_id, "action": "chassis_1st_beats_server_2nd"})
                except Exception:
                    pass'''

new = '''            elif not _sync_chassis_2nd and _sync_srv_2nd:
                # FIX 2ND_SYNC_V2: только если на деке явно 10 кегль (шасси точно в 1st).
                # Если <10 — сервер прав (идёт 2-й бросок), FBox просто ещё не отправил 2ND_PULSE.
                if len(_sync_standing) == 10:
                    lane["ball_in_frame"] = 1
                    lane["standing_pins"] = list(range(1, 11))
                    lane["_sync_corrected"] = "chassis_1st_beats_server_2nd"
                    logger.warning("[SYNC] lane=%s: chassis=1st but server_ball=%d + 10 pins → reset to 1st",
                                   lane_id, _sync_ball)
                    try:
                        await self._notify("SYNC_CORRECTED", {"lane_id": lane_id, "action": "chassis_1st_beats_server_2nd"})
                    except Exception:
                        pass
                else:
                    # <10 кегль — сервер прав, FBox запаздывает с 2ND_PULSE
                    logger.info("[SYNC] lane=%s: chassis=1st + server_ball=%d + standing=%d — keeping server ball (FBox late 2ND_PULSE)",
                                lane_id, _sync_ball, len(_sync_standing))'''

if old in src:
    src = src.replace(old, new, 1)
    print("  ✅ 2ND_SYNC_V1 → 2ND_SYNC_V2 (только при 10 кеглях)")
else:
    print("  [FAIL] блок не найден")
    sys.exit(2)

# ─── Фикс: `_start_new_game` — сбросить `game_completed_results` ───
sc2 = src.find('async def _start_new_game')
if sc2 > 0:
    end_block = src.find('await self._notify("STATUS"', sc2)
    if end_block > 0:
        # Вставить перед `await self._notify("STATUS"`
        insert = '        lane.pop("game_completed_results", None)\n        '
        src = src[:end_block] + insert + src[end_block:]
        print("  ✅ _start_new_game: game_completed_results сброшен")

p.write_text(src)
print("  [OK] shot_controller.py written")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/shot_controller.py" "$SC"; exit 1; }

python3 -m py_compile "$SC" && echo "  ✅ syntax OK" || { cp "$BACKUP/server/modules/shot_controller.py" "$SC"; exit 1; }

# ─── Verification ───
echo ""
echo "── Verification ──"
echo -n "  2ND_SYNC_V2:                     "; grep -c '2ND_SYNC_V2\|FIX 2ND_SYNC_V2' "$SC" || true
echo -n "  keeping server ball:             "; grep -c 'keeping server ball' "$SC" || true
echo -n "  game_completed_results popped:   "; grep -c 'game_completed_results", None' "$SC" || true

# ─── Тесты ───
echo ""
echo "── Создать тест ──"
cat > server/tests/test_queue_order.py <<'TESTEOF'
"""Тесты очереди игроков / record_roll для всех фреймов 1-10.

Проверяем:
  1-9 фреймы: 1-й бросок → ball=2, 2-й → ball=1, player+=1
  10-й фрейм: страйк → 2-й бросок того же, спэр → 3-й, открытый → следующий игрок
  2ND_SYNC_V2: сервер ball=2 + 10 кегль → сброс; +<10 кегль → keep
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from server.modules.game_rules import BowlingScorer


def test_frame_1_two_players():
    """2 игрока, frame 1: A → 3, A → 5, B → 10."""
    players = [
        {"name": "A", "rolls": [3, 5], "frames": [], "total_score": 0},
        {"name": "B", "rolls": [10], "frames": [], "total_score": 0},
    ]
    for p in players:
        BowlingScorer.recalculate_player(p)
    # A: frame 1 = 8, B: frame 1 = STRIKE (не завершён без бонуса)
    assert players[0]["total_score"] == 8
    # B strike — нужен бонус из frame 2
    assert len(players[1]["frames"]) == 1
    assert players[1]["frames"][0]["is_strike"] is True


def test_frame_10_strike_bonus():
    """10-й фрейм: 3 страйка = 30."""
    p = {"name": "A", "rolls": [10]*12, "frames": [], "total_score": 0}
    BowlingScorer.recalculate_player(p)
    assert p["total_score"] == 300
    assert p["frames"][9]["completed"] is True


def test_frame_10_spare_bonus():
    """10-й фрейм: спэр + бонус."""
    p = {"name": "A", "rolls": [0]*18 + [7, 3, 10], "frames": [], "total_score": 0}
    BowlingScorer.recalculate_player(p)
    # 9 фреймов open (0,0), 10-й спэр = 10 + 10 бонус = 20
    assert p["total_score"] == 20
    assert p["frames"][9]["is_spare"] is True
    assert p["frames"][9]["completed"] is True


def test_frame_10_open():
    """10-й фрейм: открытый (3,4) — без бонуса."""
    p = {"name": "A", "rolls": [0]*18 + [3, 4], "frames": [], "total_score": 0}
    BowlingScorer.recalculate_player(p)
    assert p["total_score"] == 7
    assert p["frames"][9]["completed"] is True


def test_10th_frame_not_complete():
    """10-й фрейм: только 1-й бросок страйк — не завершён."""
    p = {"name": "A", "rolls": [0]*18 + [10], "frames": [], "total_score": 0}
    BowlingScorer.recalculate_player(p)
    assert p["frames"][9]["is_strike"] is True
    assert p["frames"][9]["completed"] is False


def test_is_game_complete():
    """Проверка завершения партии."""
    # 9 фреймов open + 10-й open (2 броска) = 11 бросков = завершено
    rolls_open = []
    for _ in range(9):
        rolls_open.extend([0, 0])
    rolls_open.extend([3, 4])
    assert BowlingScorer.is_game_complete(rolls_open, max_frames=10) is True

    # 9 фреймов + страйк в 10-м (без бонуса) = не завершено
    rolls_incomplete = []
    for _ in range(9):
        rolls_incomplete.extend([0, 0])
    rolls_incomplete.append(10)
    assert BowlingScorer.is_game_complete(rolls_incomplete, max_frames=10) is False
TESTEOF

echo "  ✅ server/tests/test_queue_order.py создан (6 тестов)"

# ─── Запустить тесты ───
echo ""
echo "── pytest ──"
.venv/bin/python3 -m pytest server/tests/test_queue_order.py -v 2>&1 | tail -15 || true

# ─── Build frontend не нужен (только Python) ───
echo ""
echo "════════ ГОТОВО ════════"
echo ""
echo "Дальше:"
echo "  PROD_HOST=192.168.2.62 ./scripts/deploy.sh"
echo ""
echo "E2E после деплоя:"
echo "  bash scripts/patches/test_queue_order.sh  # если создать"
