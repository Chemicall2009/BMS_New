#!/bin/bash
set -e
cd /home/rog/BoWSys
source .venv/bin/activate 2>/dev/null
TS=$(date +%s)

echo "=== FIX SCORING ==="
echo ""

# Backup
cp server/modules/state_manager.py "server/modules/state_manager.py.bak-$TS"
cp server/api/fastapi_app.py "server/api/fastapi_app.py.bak-$TS"

echo "[1/2] format_display_state → использовать BowlingScorer"
python3 - <<'PY'
import re
p = 'server/api/fastapi_app.py'
src = open(p).read()

# Найти функцию format_display_state и заменить логику подсчёта
# Ищем блок: for f in p_frames: ... total_score += f_sum ... formatted_frames.append

old = """        formatted_frames = []
        total_score = 0
        has_strike = False
        has_spare = False
        strike_count = 0

        for f in p_frames:
            if isinstance(f, list):
                f_sum = sum([v for v in f if isinstance(v, (int, float))])
                total_score += f_sum
                is_st = len(f) == 1 and f_sum == 10
                is_sp = len(f) == 2 and f_sum == 10
                if is_st:
                    has_strike = True
                    strike_count += 1
                if is_sp:
                    has_spare = True
                formatted_frames.append({
                    "rolls": f,
                    "score": total_score,
                    "is_strike": is_st,"""

new = """        # Use BowlingScorer for correct cumulative scoring
        from server.modules.game_rules import BowlingScorer
        _scorer = BowlingScorer()
        _rolls_flat = []
        for _f in p_frames:
            if isinstance(_f, list):
                _rolls_flat.extend(_f)
        _frames_calc = _scorer.calculate_frame_scores(_rolls_flat)
        _total = _scorer.calculate_total_score(_rolls_flat)

        formatted_frames = []
        total_score = _total
        has_strike = False
        has_spare = False
        strike_count = 0

        for _fc in _frames_calc:
            if _fc.get("is_strike"):
                has_strike = True
                strike_count += 1
            if _fc.get("is_spare"):
                has_spare = True
            formatted_frames.append({
                "frame": _fc.get("frame"),
                "rolls": _fc.get("rolls", []),
                "score": _fc.get("cumulative_score") if _fc.get("completed") else None,
                "frame_score": _fc.get("frame_score") if _fc.get("completed") else None,
                "is_strike": _fc.get("is_strike", False),
                "is_spare": _fc.get("is_spare", False),
                "completed": _fc.get("completed", False),
            })

        _old_loop = False
        for f in []:  # disabled old loop"""

if old in src:
    src = src.replace(old, new, 1)
    open(p, 'w').write(src)
    print("  ✅ format_display_state: BowlingScorer")
else:
    # Пробуем альтернативный паттерн
    old2 = """        formatted_frames = []
        total_score = 0"""
    if old2 in src:
        print("  ⚠️ паттерн найден частично — проверь вручную")
        # Fallback: добавить использование scorer после цикла
    else:
        print("  ⚠️ паттерн не найден — возможно уже исправлено")
PY

echo ""
echo "[2/2] state_manager.record_roll — ball_in_frame логика"
python3 - <<'PY'
p = 'server/modules/state_manager.py'
src = open(p).read()

# Ищем дефектную запись: без переключения ball_in_frame
if 'ball_in_frame' in src and 'record_roll' in src:
    # Просто проверим, есть ли переключение
    import re
    m = re.search(r'def record_roll[^:]*:.*?(?=\n    def |\nclass |\Z)', src, re.DOTALL)
    if m:
        body = m.group(0)
        if 'ball_in_frame = 2' in body or 'ball_in_frame = 1' in body:
            print("  ✅ record_roll содержит переключение ball_in_frame")
        else:
            print("  ⚠️ record_roll: ball_in_frame не переключается — нужен ручной патч")
            print("     См. bot-инструкцию: правильная логика в мастере-промте")
    else:
        print("  ⚠️ record_roll не найден")
else:
    print("  ⚠️ record_roll или ball_in_frame не найдены")
PY

echo ""
echo "Компиляция:"
python3 -m py_compile server/api/fastapi_app.py && echo "  ✅ fastapi_app.py"

echo ""
echo "→ Нажми «Рестарт» + проверь скоринг:"
echo "   curl http://localhost:8000/api/lanes/1 | python3 -m json.tool | grep -A2 frames"
