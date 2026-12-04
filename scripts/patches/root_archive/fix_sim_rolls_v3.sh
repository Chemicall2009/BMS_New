#!/usr/bin/env bash
# fix_sim_rolls_v3.sh
#   Правильная версия: использует m.group(0) (вся строка С отступом),
#   удаляет v1-блок (если остался), вставляет v2-блок с верным indent,
#   проверяет py_compile перед записью.
#
#   Идемпотентен. Бэкап в _patch_backups/sim-clamp-v3-<ts>/
set -uo pipefail

ROOT=/home/rog/BoWSys
FILE=server/api/fastapi_app.py
RESTART=0
DEPLOY=0
for a in "$@"; do
  case "$a" in
    --restart)    RESTART=1 ;;
    --deploy)     DEPLOY=1; RESTART=1 ;;
    --no-restart) RESTART=0 ;;
    -h|--help)    sed -n '2,10p' "$0"; exit 0 ;;
    *) echo "Unknown arg: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[[ -f "$FILE" ]] || { echo "❌ $FILE not found" >&2; exit 1; }

# ── 0. Если файл сломан — сначала восстановить ────────────────────────
if ! python3 -m py_compile "$FILE" 2>/dev/null; then
    echo "⚠️  $FILE не компилируется — ищу бэкап для восстановления..."
    CLEAN=""
    for f in _patch_backups/sim-clamp-*/fastapi_app.py.bak; do
        [[ -f "$f" ]] || continue
        if python3 -m py_compile "$f" 2>/dev/null && \
           ! grep -q '_lane_clamp\|FIX-SIM-CLAMP' "$f"; then
            CLEAN="$f"
        fi
    done
    if [[ -z "$CLEAN" ]]; then
        # fallback: v1-патченный бэкап (v1-блок удалим ниже)
        for f in _patch_backups/sim-clamp-v2-*/fastapi_app.py.bak; do
            [[ -f "$f" ]] || continue
            if python3 -m py_compile "$f" 2>/dev/null; then
                CLEAN="$f"
            fi
        done
    fi
    if [[ -z "$CLEAN" ]]; then
        echo "❌ Нет бэкапа для восстановления. Восстанови вручную:"
        echo "   cp _patch_backups/sim-clamp-*/fastapi_app.py.bak $FILE"
        exit 1
    fi
    cp "$CLEAN" "$FILE"
    echo "✅ Восстановлено из $CLEAN"
    python3 -m py_compile "$FILE" || { echo "❌ всё ещё битый"; exit 1; }
fi

# ── 1. Быстрая проверка: уже пропатчен? ───────────────────────────────
if grep -q 'FIX-SIM-CLAMP-V2' "$FILE" && python3 -m py_compile "$FILE" 2>/dev/null; then
    echo "ℹ️  FIX-SIM-CLAMP-V2 уже стоит и компилируется — ничего не делаю"
    exit 0
fi

# ── 2. Бэкап ─────────────────────────────────────────────────────────
TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/sim-clamp-v3-$TS"
mkdir -p "$BK"
cp "$FILE" "$BK/fastapi_app.py.bak"
echo "📦 Backup → $BK/"

# ── 3. Патч ──────────────────────────────────────────────────────────
python3 - "$FILE" <<'PY'
import pathlib, re, sys

p = pathlib.Path(sys.argv[1])
src = p.read_text()
orig = src

# ── 3a. Удалить v1-блок если есть ──────────────────────────────────
v1_re = re.compile(
    r'\n[ \t]*#[^\n]*CLAMP[^\n]*\n'
    r'[ \t]*try:\n'
    r'[ \t]*_lane_clamp[^\n]*\n'
    r'(?:[ \t]*_[a-z][^\n]*\n|'
    r'[ \t]*pins_hit[^\n]*\n)+'
    r'[ \t]*except Exception as _e:\n'
    r'[ \t]*logger\.warning\(f"clamp failed[^\n]*\n',
    re.MULTILINE,
)
src, n_v1 = v1_re.subn('', src)
if n_v1:
    print(f"   ✅ Удалён v1-блок ({n_v1} шт.)")

# ── 3b. Удалить v2-блок если есть (для повторного применения) ────────
v2_re = re.compile(
    r'\n[ \t]*#[^\n]*FIX-SIM-CLAMP-V2[^\n]*\n'
    r'[ \t]*try:\n'
    r'[ \t]*_avail[^\n]*\n'
    r'[ \t]*pins_hit[^\n]*\n'
    r'[ \t]*except Exception as _e:\n'
    r'[ \t]*logger\.warning\(f"sim clamp failed[^\n]*\n',
    re.MULTILINE,
)
src, n_v2 = v2_re.subn('', src)
if n_v2:
    print(f"   🔄 Удалён старый v2-блок ({n_v2} шт.) — перевставлю заново")

# ── 3c. Найти строку `pins_hit = int(payload.get(...))` ──────────────
# ВАЖНО: m.group(0) — вся строка с отступом; m.group(1) — только indent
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
full_line = m.group(0)     # ← ключевое: С отступом

clamp = (
    f'{full_line}\n'
    f'{indent}# FIX-SIM-CLAMP-V2: clamp pins_hit до расчёта standing_after\n'
    f'{indent}try:\n'
    f'{indent}    _avail = len(lane.get("standing_pins") or list(range(1, 11)))\n'
    f'{indent}    pins_hit = max(0, min(int(pins_hit), _avail))\n'
    f'{indent}except Exception as _e:\n'
    f'{indent}    logger.warning(f"sim clamp failed: {{_e}}")\n'
)
src = src[:m.start()] + clamp + src[m.end():]
print(f"   ✅ Вставлен FIX-SIM-CLAMP-V2 (indent={len(indent)} пробелов)")

if src == orig:
    print("   (без изменений)")
    sys.exit(0)

p.write_text(src)
PY

# ── 4. Проверка синтаксиса ДО применения ─────────────────────────────
echo ""
echo "🔎 Syntax check:"
if python3 -m py_compile "$FILE"; then
    echo "   ✅ OK"
else
    echo "   ❌ FAILED — откат из $BK"
    cp "$BK/fastapi_app.py.bak" "$FILE"
    echo "   ↩️  откат выполнен"
    exit 1
fi

# ── 5. Diff ──────────────────────────────────────────────────────────
echo ""
echo "🔎 Diff:"
diff -u "$BK/fastapi_app.py.bak" "$FILE" | sed 's/^/   /' || true

# ── 6. Финальный код вокруг патча ────────────────────────────────────
echo ""
echo "🔎 Итоговый код:"
grep -n -A7 'FIX-SIM-CLAMP-V2' "$FILE" | sed 's/^/   /'

# ── 7. Restart ───────────────────────────────────────────────────────
if [[ "$RESTART" == "1" ]]; then
    echo ""
    echo "🔄 Restart bowsys..."
    if systemctl restart bowsys 2>/dev/null; then
        echo "   ✓ restart OK"
    elif sudo -n systemctl restart bowsys 2>/dev/null; then
        echo "   ✓ restart OK (sudo)"
    else
        echo "   ⚠️  Сделай вручную: sudo systemctl restart bowsys"
    fi
    sleep 2
    systemctl is-active bowsys 2>/dev/null | sed 's/^/   active: /'
fi

# ── 8. Deploy ────────────────────────────────────────────────────────
if [[ "$DEPLOY" == "1" ]]; then
    echo ""
    echo "🚀 Deploy в 192.168.2.62..."
    rsync -avz server/api/fastapi_app.py \
        bowling@192.168.2.62:/home/bowling/BoWSys/server/api/ 2>&1 | tail -2
    ssh bowling@192.168.2.62 'sudo systemctl restart bowsys' 2>&1 || \
        echo "   ⚠️  перезапусти на .62 вручную: sudo systemctl restart bowsys"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. sudo systemctl restart bowsys   (если --restart не сработал)
2. /admin → Стоп → ПУСК → 30-50 бросков
3. Фреймы:
   ✓ X только в 1-й ячейке
   ✓ Сумма 2 бросков ≤ 10
   ✓ "/" = спэр (R1+R2=10)
   ✗ Не должно быть "2 X", "8 X", "2 9"
════════════════════════════════════════════════════════════════════
EOF
