#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

SM="server/modules/state_manager.py"
TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/safe-migrate-$TS"
mkdir -p "$BACKUP/server/modules"
cp "$SM" "$BACKUP/server/modules/"
echo "Backup → $BACKUP"

# ── Проверка: файл чистый ──
if grep -q '_migrate_players_name' "$SM"; then
    echo "❌ файл уже содержит миграцию — сначала восстанови из бэкапа"
    exit 1
fi

SM="$SM" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["SM"]); src = p.read_text()
orig = src

# ═══════════════════════════════════════════════════════════
# 1. Добавить метод в КОНЕЦ класса StateManager
# ═══════════════════════════════════════════════════════════

# Найти начало класса
class_m = re.search(r'^class StateManager\b[^:]*:\s*$', src, re.MULTILINE)
if not class_m:
    print("  [FAIL] class StateManager not found")
    sys.exit(2)
print(f"  class StateManager at line {src[:class_m.start()].count(chr(10)) + 1}")

# Найти КОНЕЦ класса: следующий top-level def/class
rest = src[class_m.end():]
next_top_m = re.search(r'^(?:def |class |[A-Z_][A-Z_0-9]*\s*=)', rest, re.MULTILINE)
if next_top_m:
    class_end = class_m.end() + next_top_m.start()
else:
    class_end = len(src)
print(f"  class ends at line {src[:class_end].count(chr(10)) + 1}")

# Обрезать trailing whitespace в конце класса
class_body = src[class_m.end():class_end].rstrip()
if not class_body:
    print("  [FAIL] empty class body")
    sys.exit(2)

# Метод миграции
migrate_method = '''

    def _migrate_players_name(self):
        """One-time migration: name = dict -> name = str. Safe, no I/O side effects at init."""
        fixed = 0
        try:
            lanes = getattr(self, "lanes", None) or {}
            for lane_id, lane in lanes.items():
                if not isinstance(lane, dict):
                    continue
                for p in lane.get("players", []) or []:
                    if not isinstance(p, dict):
                        continue
                    n = p.get("name")
                    if isinstance(n, dict):
                        p["name"] = str(n.get("name") or "Игрок")
                        fixed += 1
                    elif n is not None and not isinstance(n, str):
                        p["name"] = str(n)
                        fixed += 1
        except Exception:
            pass
        if fixed > 0:
            import logging as _log
            _log.getLogger(__name__).info("[migrate] fixed %d players name", fixed)
        return fixed
'''

src = src[:class_m.end()] + class_body + migrate_method + '\n\n' + src[class_end:]
print("  [1] _migrate_players_name added at END of class")

p.write_text(src)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; exit 1; }

python3 -m py_compile "$SM" && echo "  ✅ syntax OK" || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 2. Вызвать миграцию в restore() — БЕЗОПАСНО через .getattr
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 2. Call _migrate_players_name в restore() ──"

SM="$SM" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["SM"]); src = p.read_text()

if 'self._migrate_players_name()' in src:
    print("  [skip] call already exists")
    sys.exit(0)

# Найти restore() в классе
m = re.search(
    r'(def restore\(self[^)]*\):\s*\n)((?:[ \t]+[^\n]*\n|\s*\n)+?)(?=\n    def |\n\nclass |\Z)',
    src
)
if not m:
    print("  [FAIL] restore() not found")
    sys.exit(2)

# Найти конец тела метода (последняя непустая строка)
body_lines = m.group(2).split('\n')
# Убрать пустые с конца
while body_lines and not body_lines[-1].strip():
    body_lines.pop()

if not body_lines:
    print("  [FAIL] empty restore body")
    sys.exit(2)

# Вставить вызов после последней строки тела
insert_after = m.start(2) + len('\n'.join(body_lines)) + 1  # +1 для \n

# Определить indent — взять из последней строки тела
last_line = body_lines[-1]
indent = ''
for ch in last_line:
    if ch in ' \t':
        indent += ch
    else:
        break
if not indent:
    indent = '        '  # default 8 spaces

call = f'\n{indent}self._migrate_players_name()\n'
src = src[:insert_after] + call + src[insert_after:]
p.write_text(src)
print(f"  [2] call added after last line of restore() (indent={len(indent)})")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; exit 1; }

python3 -m py_compile "$SM" && echo "  ✅ final syntax OK" || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 3. Verification
# ═══════════════════════════════════════════════════════════
echo ""
echo "── Verification ──"
echo -n "  _migrate_players_name (метод): "; grep -c 'def _migrate_players_name' "$SM" || true
echo -n "  вызов self._migrate:           "; grep -c 'self\._migrate_players_name()' "$SM" || true

echo ""
echo "── Показать контекст вызова ──"
grep -nB3 -A2 'self\._migrate_players_name()' "$SM" | head -20

echo ""
echo "── Проверка: вне класса? ──"
python3 <<'PY'
import ast, pathlib
src = pathlib.Path("server/modules/state_manager.py").read_text()
tree = ast.parse(src)

# Найти класс StateManager
for node in ast.walk(tree):
    if isinstance(node, ast.ClassDef) and node.name == "StateManager":
        methods = [n.name for n in node.body if isinstance(n, ast.FunctionDef)]
        print(f"  Класс StateManager (line {node.lineno}-{node.end_lineno})")
        print(f"  Методов: {len(methods)}")
        if "_migrate_players_name" in methods:
            print(f"  ✅ _migrate_players_name В КЛАССЕ")
        else:
            print(f"  ❌ _migrate_players_name НЕ В КЛАССЕ")
        if "restore" in methods:
            print(f"  ✅ restore() В КЛАССЕ")
        break
else:
    print("  ❌ class StateManager не найден!")
PY

echo ""
echo "════════ ЛОКАЛЬНО ГОТОВО ════════"
echo ""
echo "Деплой:"
echo "  PROD_HOST=192.168.2.61 ./scripts/deploy.sh"
