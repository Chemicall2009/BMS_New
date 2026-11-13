#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

CC="server/modules/camera_client.py"
[[ -f "$CC" ]] || { echo "no $CC"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/cam-debug-$TS"
mkdir -p "$BACKUP/server/modules"
cp "$CC" "$BACKUP/server/modules/"
echo "Backup → $BACKUP"

# ── 1. Показать структуру camera_client.py ──
echo ""
echo "════════ СТРУКТУРА camera_client.py ════════"
grep -nE '^\s*def ' "$CC" | head -30

echo ""
echo "════════ Где detect / reference / threshold ════════"
grep -nE 'def (detect_pins_detailed|get_standing_pins|_detect_pins|_detect_pins_via_reference)' "$CC"

echo ""
echo "════════ Reference / margin / threshold ════════"
grep -nE '(ms_margin|ms_min_score|standing_threshold|fallen_threshold|reference|ref_full|ref_empty)' "$CC" | head -25

CC="$CC" python3 <<'PY'
import os, pathlib, re
p = pathlib.Path(os.environ["CC"]); src = p.read_text()
orig = src

# ── 2. Добавить импорт os/time/uuid в начале ──
if 'import uuid' not in src and 'from uuid' not in src:
    # Найти первый import
    m = re.search(r'^import ', src, re.MULTILINE)
    if m:
        src = src[:m.start()] + 'import os, time, uuid\n' + src[m.start():]
    else:
        src = 'import os, time, uuid\n' + src
    print("  [1] import os,time,uuid added")

# ── 3. Найти _detect_pins или detect_pins_detailed ──
target_m = re.search(
    r'(\n\s+def (?:detect_pins_detailed|_detect_pins)\s*\([^)]*\)[^:]*:\s*\n)',
    src
)
if not target_m:
    print("  [FAIL] detect_pins_detailed/_detect_pins не найден"); sys.exit(2)

# Добавить внутрь функции — сразу после docstring/первой строки
# Параметры: source (test/game/preflight) — если не передан, "unknown"

# Вставляем helper ДО функции
helper = '''
    # ═══ CAMERA DEBUG HOOK (v5.12.x) ═══
    # Сохраняет кадр + лог detection для анализа
    _debug_source = kwargs.get("_source", "unknown") if 'kwargs' in locals() else "unknown"
    _debug_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "data", "debug_camera")
    os.makedirs(_debug_dir, exist_ok=True)
    _debug_ts = int(time.time() * 1000)
    _debug_payload = {"ts": _debug_ts, "source": _debug_source, "lane": lane_id, "mode": "?"}

    try:
        pass  # placeholder, реальная логика ниже в патче
    except Exception:
        pass
    # ═══ END CAMERA DEBUG HOOK ═══
'''

# Вставляем helper сразу после `:` функции
src = src[:target_m.end()] + helper + src[target_m.end():]
print("  [2] debug hook inserted")

# ── 4. Найти возврат в detect_pins_detailed и логировать перед ним ──
# Ищем `return {...}` или `return (` в функции
# Найдём `result = {...}` и `return result` — упрощённо

p.write_text(src)
print("  [OK] camera_client.py patched (базовая диагностика)")
print("  ⚠️  Будет дополнено после того, как увижу структуру")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/camera_client.py" "$CC"; exit 1; }

# Проверка синтаксиса
python3 -m py_compile "$CC" && echo "  ✅ syntax OK" || { echo "❌ syntax error"; cp "$BACKUP/server/modules/camera_client.py" "$CC"; exit 1; }

echo ""
echo "════════ ЧТО ДАЛЬШЕ ════════"
echo "Скрипт добавил только диагностику-заготовку. Пришли вывод:"
echo "  1) Секция 'СТРУКТУРА camera_client.py' (имена методов)"
echo "  2) Секция 'Reference / margin / threshold' (какие пороги используются)"
echo ""
echo "По ним я допишу точный патч — логирование всех параметров + сохранение кадров."
echo ""
echo "Откат: cp $BACKUP/server/modules/camera_client.py $CC"
