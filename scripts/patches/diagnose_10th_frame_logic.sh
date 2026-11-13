#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"
API="http://127.0.0.1:3000"

echo "═══════════ 1. ПОЛНЫЙ calculate_frame_scores ═══════════"
awk '/def calculate_frame_scores/,/def [a-z_]+\(.*\) -> (int|bool|List)/' server/modules/game_rules.py | head -200

echo ""
echo "═══════════ 2. ЛОГИКА 10-го ФРЕЙМА В record_roll ═══════════"
awk '/# Last frame logic/,/def stop_game|def _persist/' server/modules/state_manager.py | head -30

echo ""
echo "═══════════ 3. ПРЯМОЙ ТЕСТ calculate_frame_scores ═══════════"
python3 <<'PY'
import sys
sys.path.insert(0, "server")
from modules.game_rules import BowlingScorer

test_cases = [
    ("9 страйков + 10-й: [10,10,10]", [10]*12),   # 9 фреймов страйк + 3 страйка в 10-м = 12 бросков
    ("9 страйков + 10-й: [10,10,9]", [10]*11 + [9]),
    ("9 страйков + 10-й: [10,5,5]", [10]*10 + [5,5]),
    ("9 страйков + 10-й: [8,2,10]", [10]*9 + [8,2,10]),
    ("9 страйков + 10-й: [7,2]", [10]*9 + [7,2]),
    ("gutter в 10-м: [0,0]", [10]*9 + [0,0]),
]

for label, rolls in test_cases:
    frames = BowlingScorer.calculate_frame_scores(rolls, max_frames=10)
    last = frames[-1] if frames else {}
    print(f"  {label}")
    print(f"    len(frames)={len(frames)}")
    print(f"    10-й фрейм: rolls={last.get('rolls')} completed={last.get('completed')} is_strike={last.get('is_strike')} is_spare={last.get('is_spare')}")
    print(f"    is_game_complete={BowlingScorer.is_game_complete(rolls)}")
    print(f"    total={BowlingScorer.calculate_total_score(rolls)}")
    print()
PY

echo ""
echo "═══════════ 4. ТЕКУЩЕЕ СОСТОЯНИЕ ДОРОЖКИ 1 ═══════════"
curl -s "$API/api/lanes/1" | python3 -c "
import sys, json
l = json.load(sys.stdin).get('lane', {})
def g(*keys):
    for k in keys:
        v = l.get(k)
        if v is not None: return v
    return None
print(f'  frame={g(\"currentFrame\",\"current_frame\")} ball={g(\"ballInFrame\",\"ball_in_frame\")}')
print(f'  game_over={g(\"gameOver\",\"game_over\")}')
print(f'  gcr={len(g(\"game_completed_results\") or [])}')
print(f'  order_history={len(g(\"order_history\") or [])}')
for i, p in enumerate((l.get('players') or [])):
    rolls = p.get('rolls') or []
    frames = p.get('frames') or []
    last = frames[-1] if frames else {}
    print(f'  p{i}: name={p.get(\"name\")} rolls={rolls}')
    print(f'       frames_len={len(frames)} last_frame_completed={last.get(\"completed\")}')
    print(f'       last_frame={last}')
"
