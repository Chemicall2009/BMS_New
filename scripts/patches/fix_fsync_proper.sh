#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

PE="server/modules/persistence.py"
SM="server/modules/state_manager.py"
[[ -f "$PE" ]] && [[ -f "$SM" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/fsync-proper-$TS"
mkdir -p "$BACKUP/server/modules"
cp "$PE" "$BACKUP/server/modules/"
cp "$SM" "$BACKUP/server/modules/"
echo "Backup → $BACKUP"

echo ""
echo "── ДО ──"
grep -n 'def atomic_write_json' "$PE"
grep -n 'atomic_write_json' "$SM"

# ─── 1. fsync default: True → False в persistence.py ───
echo ""
echo "── ПАТЧ persistence.py ──"
PE="$PE" python3 <<'PY'
import os, pathlib, re
p = pathlib.Path(os.environ["PE"]); src = p.read_text()
orig = src

# Основной паттерн с типом
src = re.sub(
    r'(def\s+atomic_write_json\s*\([^)]*fsync\s*:\s*bool\s*=\s*)True',
    r'\1False',
    src
)

# На случай если без типа
src = re.sub(
    r'(def\s+atomic_write_json\s*\([^)]*fsync\s*=\s*)True',
    r'\1False',
    src
)

if src != orig:
    p.write_text(src)
    print("  [OK] fsync: bool = True → False")
else:
    print("  [WARN] не удалось заменить — проверь вручную")
PY

# ─── 2. В state_manager передавать fsync=False явно ───
echo ""
echo "── ПАТЧ state_manager.py ──"
SM="$SM" python3 <<'PY'
import os, pathlib, re
p = pathlib.Path(os.environ["SM"]); src = p.read_text()
orig = src

# Найти atomic_write_json(...) без fsync= и добавить fsync=False
# Паттерн: atomic_write_json(path, data)  →  atomic_write_json(path, data, fsync=False)
n = 0
def add_fsync(m):
    global n
    args = m.group(1)
    if 'fsync' not in args:
        n += 1
        return f'atomic_write_json({args}, fsync=False)'
    return m.group(0)

# Найти все вызовы atomic_write_json(...) без закрывающих скобок перед )
src = re.sub(r'atomic_write_json\(([^()]+?)\)', add_fsync, src)

if n > 0:
    p.write_text(src)
    print(f"  [OK] добавлено fsync=False в {n} вызовов")
elif 'fsync=False' in src:
    print("  [skip] уже есть fsync=False")
else:
    print("  [WARN] вызовы atomic_write_json не найдены")
PY

# ─── 3. Проверка ───
echo ""
echo "── Verification ──"
echo -n "  persistence fsync default: "; grep -E 'def atomic_write_json' "$PE" | head -1
echo -n "  state_manager fsync=False: "; grep -c 'fsync=False' "$SM" || true
echo -n "  throttle 1.5s:             "; grep -c 'sleep(1.5)' "$SM" || true

# ─── 4. Syntax check ───
echo ""
python3 -m py_compile "$PE" && echo "  ✅ persistence.py syntax OK" || { cp "$BACKUP/server/modules/persistence.py" "$PE"; exit 1; }
python3 -m py_compile "$SM" && echo "  ✅ state_manager.py syntax OK" || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; exit 1; }

# ─── 5. Restart ───
echo ""
echo "── RESTART ──"
if systemctl is-active --quiet bowsys 2>/dev/null; then
    sudo systemctl restart bowsys && echo "  ✅ bowsys перезапущен"
    sleep 2
    systemctl status bowsys --no-pager -l | head -3
fi

echo ""
echo "════════ ГОТОВО ════════"
echo ""
echo "Быстрый тест (без отдельного файла):"
echo '  for i in 1 2 3 4 5; do'
echo '    t0=$(date +%s%N)'
echo '    curl -s -X POST http://192.168.2.61:3000/api/lanes/1/manual_shot \'
echo '      -H "Content-Type: application/json" -d "{\"pins_hit\":8,\"speed_cms\":800}" >/dev/null'
echo '    t1=$(date +%s%N)'
echo '    echo "shot $i: $(( (t1-t0)/1000000 )) ms"'
echo '    sleep 2'
echo '  done'
echo ""
echo "Логи:"
echo "  journalctl -u bowsys -n 100 | grep -i persist"
