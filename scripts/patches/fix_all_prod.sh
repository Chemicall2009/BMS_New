#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

SM="server/modules/state_manager.py"
FA="server/api/fastapi_app.py"
MAIN="server/main.py"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/prod-final-$TS"
mkdir -p "$BACKUP/server/modules" "$BACKUP/server/api" "$BACKUP/server"
cp "$SM" "$BACKUP/server/modules/"
cp "$FA" "$BACKUP/server/api/"
[[ -f "$MAIN" ]] && cp "$MAIN" "$BACKUP/server/"
echo "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════
# 1. _persist_sync: убрать lastGame рекурсию + двойную сериализацию
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 1. _persist_sync: без рекурсии lastGame ──"

SM="$SM" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["SM"]); src = p.read_text()
orig = src

# Найти _persist_sync
m = re.search(
    r'(\s+def _persist_sync\(self\):\s*\n)((?:[ \t]+[^\n]*\n|\s*\n)+?)(?=\n\s{0,4}def |\n\s{0,4}class |\Z)',
    src, re.DOTALL
)
if not m:
    print("  [FAIL] _persist_sync не найден")
    sys.exit(2)

indent = m.group(1).split('def')[0]
new_body = (
    f'{indent}def _persist_sync(self):\n'
    f'{indent}    """Синхронная запись БЕЗ рекурсии lastGame и без двойной сериализации."""\n'
    f'{indent}    try:\n'
    f'{indent}        from .persistence import atomic_write_json\n'
    f'{indent}        def _strip_last_game(lane):\n'
    f'{indent}            """Убрать lastGame.lastGame и глубже (предотвращает рост snapshot)."""\n'
    f'{indent}            if not isinstance(lane, dict):\n'
    f'{indent}                return lane\n'
    f'{indent}            lg = lane.get("lastGame")\n'
    f'{indent}            if isinstance(lg, dict):\n'
    f'{indent}                lg = dict(lg)\n'
    f'{indent}                lg.pop("lastGame", None)\n'
    f'{indent}                lg.pop("last_game", None)\n'
    f'{indent}                lane = dict(lane)\n'
    f'{indent}                lane["lastGame"] = lg\n'
    f'{indent}            return lane\n'
    f'{indent}        data = {{"version": 1, "saved_at": time.time(), "lanes": {{}}}}\n'
    f'{indent}        for lid, lane in self.lanes.items():\n'
    f'{indent}            data["lanes"][str(lid)] = _strip_last_game(lane)\n'
    f'{indent}        atomic_write_json(self.snapshot_path, data, fsync=False)\n'
    f'{indent}    except Exception as e:\n'
    f'{indent}        logger.warning("state snapshot save failed: %s", e)\n'
)

src = src[:m.start()] + new_body + src[m.end():]
print("  [OK] _persist_sync переписан (без lastGame рекурсии, без json.loads(dumps))")
p.write_text(src)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; exit 1; }
python3 -m py_compile "$SM" && echo "  ✅ syntax OK" || exit 1

# ═══════════════════════════════════════════════════════════
# 2. _migrate_players_name — вызвать в restore()
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 2. _migrate_players_name вызов ──"

SM="$SM" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["SM"]); src = p.read_text()
orig = src

# Проверить, что метод существует в классе
import ast
tree = ast.parse(src)
has_method = False
for node in ast.walk(tree):
    if isinstance(node, ast.ClassDef) and node.name == "StateManager":
        if any(isinstance(n, ast.FunctionDef) and n.name == "_migrate_players_name" for n in node.body):
            has_method = True
            break

if not has_method:
    print("  [WARN] метод _migrate_players_name не в классе — добавляю в конец класса")
    # Найти конец класса StateManager
    class_m = re.search(r'^class StateManager\b[^:]*:\s*$', src, re.MULTILINE)
    if not class_m:
        print("  [FAIL] class not found")
        sys.exit(2)
    rest = src[class_m.end():]
    next_top = re.search(r'^(?:def |class |[A-Z_])', rest, re.MULTILINE)
    class_end = class_m.end() + (next_top.start() if next_top else len(rest))
    class_body = src[class_m.end():class_end].rstrip()
    migrate_method = '''

    def _migrate_players_name(self):
        """name=dict -> name=str. Вызывается из restore()."""
        fixed = 0
        for lane_id, lane in (self.lanes or {}).items():
            if not isinstance(lane, dict): continue
            for p in lane.get("players", []) or []:
                if not isinstance(p, dict): continue
                n = p.get("name")
                if isinstance(n, dict):
                    p["name"] = str(n.get("name") or "Игрок")
                    fixed += 1
                elif n is not None and not isinstance(n, str):
                    p["name"] = str(n)
                    fixed += 1
        if fixed > 0:
            logger.info("[migrate] fixed %d players name", fixed)
        return fixed
'''
    src = src[:class_m.end()] + class_body + migrate_method + '\n\n' + src[class_end:]
    print("  [1] метод добавлен в класс")

# Вызвать в restore()
if 'self._migrate_players_name()' not in src:
    # Найти restore()
    m = re.search(
        r'(\s+def restore\(self[^)]*\):\s*\n)((?:[ \t]+[^\n]*\n|\s*\n)+?)(?=\n\s{0,4}def |\Z)',
        src, re.DOTALL
    )
    if m:
        indent = m.group(1).split('def')[0]
        # Вставить в конец тела метода
        body = m.group(2).rstrip()
        new_body = body + f'\n{indent}    try:\n{indent}        self._migrate_players_name()\n{indent}    except Exception as _e:\n{indent}        logger.warning("[migrate] failed: %s", _e)\n'
        src = src[:m.start(2)] + new_body + src[m.end(2):]
        print("  [2] вызов добавлен в restore()")
    else:
        print("  [WARN] restore() не найден — миграция будет вызвана только вручную")
else:
    print("  [2] вызов уже есть")

if src != orig:
    p.write_text(src)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; exit 1; }
python3 -m py_compile "$SM" && echo "  ✅ syntax OK" || exit 1

# ═══════════════════════════════════════════════════════════
# 3. settings_mgr в sync loop (main.py)
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 3. settings_mgr в sync loop ──"

if [[ -f "$MAIN" ]]; then
    MAIN="$MAIN" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["MAIN"]); src = p.read_text()
orig = src

# Найти все использования settings_mgr вне create_app
# Проще: найти "sync loop" и проверить, есть ли там settings_mgr
idx = src.find('sync loop')
if idx < 0:
    print("  [WARN] 'sync loop' не найден в main.py")
    sys.exit(0)

# Найти блок ~200 строк вокруг
start = max(0, src.rfind('def ', 0, idx))
end = src.find('\ndef ', idx)

if end < 0:
    end = len(src)

block = src[start:end]
if 'settings_mgr' in block:
    print(f"  [INFO] settings_mgr используется в sync loop (line {src[:idx].count(chr(10))+1})")
    # Заменить settings_mgr на локальный settings_mgr или дефолт
    # Обычно это `settings_mgr.get()` — заменить на `_settings_mgr_local()` или дефолт
    # Проще: обернуть в try/except или задать _DEFAULT
    # Заменить: `settings_mgr.get()` → `(state_mgr.settings if hasattr(state_mgr, 'settings') else {})`
    print("  ⚠️  ручной фикс нужен — см. объяснение ниже")
else:
    print("  [OK] settings_mgr не используется в sync loop")
PY
else
    echo "  [SKIP] main.py не найден локально"
fi

# ═══════════════════════════════════════════════════════════
# 4. Build
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 4. Build ──"
rm -rf dist/ node_modules/.vite .vite 2>/dev/null
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    NEW_HASH=$(ls -t dist/assets/index-*.js | head -1 | sed 's|.*/index-||;s|\.js||')
    echo "  ✓ New hash: $NEW_HASH"
    rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -30 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    exit 1
fi

python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'SW: {m.group(0)} -> {new}')
"

echo ""
echo "════════ ЛОКАЛЬНО ГОТОВО ════════"
echo ""
echo "Деплой:"
echo "  PROD_HOST=192.168.2.61 ./scripts/deploy.sh"
echo ""
echo "После деплоя — сброс snapshot (dict-имена удалятся):"
echo "  ssh bowling@192.168.2.61 'cp ~/BoWSys/data/lanes_snapshot.json ~/BoWSys/data/lanes_snapshot.json.bak-\$(date +%s) && echo \"{}\" > ~/BoWSys/data/lanes_snapshot.json && sudo systemctl restart bowsys'"
