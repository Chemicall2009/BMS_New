#!/usr/bin/env bash
# fix_sim_rolls_v2.sh
#   Правильный фикс: clamp pins_hit СРАЗУ после чтения из payload,
#   ДО расчёта standing_after и вызова record_roll.
#
#   Удаляет битый v1-патч (идентифицируется по _lane_clamp) и
#   вставляет корректный v2-патч (маркер FIX-SIM-CLAMP-V2).
set -uo pipefail

ROOT=/home/rog/BoWSys
FILE=server/api/fastapi_app.py
RESTART=0
DEPLOY=0
for a in "$@"; do
  case "$a" in
    --restart)      RESTART=1 ;;
    --deploy)       DEPLOY=1; RESTART=1 ;;
    --no-restart)   RESTART=0 ;;
    -h|--help)      sed -n '2,10p' "$0"; exit 0 ;;
    *) echo "Unknown arg: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[[ -f "$FILE" ]] || { echo "❌ $FILE not found" >&2; exit 1; }

# ── 1. Backup + показать текущее состояние ────────────────────────────
TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/sim-clamp-v2-$TS"
mkdir -p "$BK"
cp "$FILE" "$BK/fastapi_app.py.bak"
echo "📦 Backup → $BK/"

echo ""
echo "🔎 Текущее состояние (v1-патч, строка ~2500):"
grep -n 'CLAMP\|_lane_clamp\|FIX-SIM' "$FILE" | head -10 | sed 's/^/   /'
echo ""

# ── 2. Удалить битый v1 + вставить правильный v2 ─────────────────────
python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("server/api/fastapi_app.py")
src = p.read_text()
orig = src

# 2a. Удалить v1-блок (по маркеру `_lane_clamp`)
v1 = re.compile(
    r'\n[ \t]*#[^\n]*CLAMP:[^\n]*\n'
    r'[ \t]*try:\n'
    r'[ \t]*_lane_clamp[^\n]*\n'
    r'([ \t]*_standing[^\n]*\n)+'
    r'[ \t]*pins_hit[^\n]*\n'
    r'[ \t]*except Exception as _e:\n'
    r'[ \t]*logger\.warning[^\n]*\n',
    re.MULTILINE,
)
src, n_v1 = v1.subn('', src)
if n_v1:
    print(f"   ✅ Удалён битый v1-блок ({n_v1} шт.)")
else:
    print("   ℹ️  v1-блок не найден (уже удалён?)")

# 2b. Вставить v2-фикс после `pins_hit = int(payload.get(...))`
MARKER = "FIX-SIM-CLAMP-V2"
if MARKER in src:
    print(f"   ℹ️  {MARKER} уже есть — не дублируем")
else:
    pat = re.compile(
        r'^([ \t]*)(pins_hit[ \t]*=[ \t]*int\(payload\.get\([^\n]*?\)\))[ \t]*$',
        re.MULTILINE,
    )
    m = pat.search(src)
    if not m:
        print("   ❌ не нашёл `pins_hit = int(payload.get(...))`")
        print("      пришли: grep -n 'pins_hit = int' server/api/fastapi_app.py")
        sys.exit(1)

    indent = m.group(1)
    line = m.group(2)

    clamp = (
        f'{line}\n'
        f'{indent}# {MARKER}: clamp pins_hit до расчёта standing_after\n'
        f'{indent}try:\n'
        f'{indent}    _avail = len(lane.get("standing_pins") or list(range(1, 11)))\n'
        f'{indent}    pins_hit = max(0, min(int(pins_hit), _avail))\n'
        f'{indent}except Exception as _e:\n'
        f'{indent}    logger.warning(f"sim clamp failed: {{_e}}")\n'
    )
    src = src[:m.start()] + clamp + src[m.end():]
    print(f"   ✅ Вставлен {MARKER}")

if src != orig:
    p.write_text(src)
    print("   ✓ Файл записан")
else:
    print("   (без изменений)")
PY

# ── 3. Diff ──────────────────────────────────────────────────────────
echo ""
echo "🔎 Diff:"
diff -u "$BK/fastapi_app.py.bak" "$FILE" | sed 's/^/   /' || true

# ── 4. Синтаксис ──────────────────────────────────────────────────────
echo ""
echo "🔎 Syntax:"
if python3 -m py_compile "$FILE"; then
    echo "   ✓ OK"
else
    echo "   ❌ FAILED — откати: cp $BK/fastapi_app.py.bak $FILE"
    exit 1
fi

# ── 5. Показать финальный код ─────────────────────────────────────────
echo ""
echo "🔎 Финальный код вокруг clamp:"
grep -n -A3 -B3 'FIX-SIM-CLAMP-V2' "$FILE" | sed 's/^/   /'

# ── 6. Restart ────────────────────────────────────────────────────────
if [[ "$RESTART" == "1" ]]; then
    echo ""
    echo "🔄 Restarting bowsys..."
    if systemctl restart bowsys 2>/dev/null; then
        echo "   ✓ restart OK"
    elif sudo -n systemctl restart bowsys 2>/dev/null; then
        echo "   ✓ restart OK (sudo)"
    else
        echo "   ⚠️  Не смог перезапустить. Сделай вручную:"
        echo "       sudo systemctl restart bowsys"
    fi
    sleep 2
    systemctl is-active bowsys 2>/dev/null | sed 's/^/   active: /'
fi

# ── 7. Deploy в прод ──────────────────────────────────────────────────
if [[ "$DEPLOY" == "1" ]]; then
    echo ""
    echo "🚀 Deploy в 192.168.2.62..."
    rsync -avz server/api/fastapi_app.py \
        bowling@192.168.2.62:/home/bowling/BoWSys/server/api/ 2>&1 | tail -3
    echo ""
    echo "🔄 Restart прод:"
    ssh bowling@192.168.2.62 'sudo systemctl restart bowsys' 2>&1 || \
        echo "   ⚠️  перезапусти вручную на .62: sudo systemctl restart bowsys"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. Перезапусти сервис (если --restart не сработал):
     sudo systemctl restart bowsys

2. /admin → дорожка → Стоп → ПУСК → симуляция 30-50 бросков

3. Проверь фреймы:
   ✓ X только в ПЕРВОЙ ячейке фрейма (2-я пустая)
   ✓ Сумма бросков в фрейме ≤ 10
   ✓ "/" во 2-й ячейке = R1 + R2 = 10 (спэр)
   ✗ Никогда: "2 X", "8 X", "2 9" — было бы 12, 18, 11

4. Если всё ещё не так — пришли:
   awk '/_manual_shot_impl|def manual_shot/,/^@|^def [a-z_]+\(/' \
       server/api/fastapi_app.py | head -60
════════════════════════════════════════════════════════════════════
EOF
