#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

SM="server/modules/state_manager.py"
MAIN="server/main.py"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/save-snapshot-$TS"
mkdir -p "$BACKUP/server/modules" "$BACKUP/server"
cp "$SM" "$BACKUP/server/modules/"
cp "$MAIN" "$BACKUP/server/"
echo "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════
# 1. Добавить save_snapshot() alias в StateManager
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 1. save_snapshot() в StateManager ──"

# Где используется save_snapshot
echo "Где вызывается:"
grep -n 'save_snapshot' "$MAIN" "$SM" server/ -r --include='*.py' 2>/dev/null | head -10

echo ""
echo "── ПАТЧ ──"

SM="$SM" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["SM"]); src = p.read_text()
orig = src

# Проверить, есть ли уже save_snapshot
if re.search(r'\n\s+def save_snapshot\s*\(', src):
    print("  [skip] save_snapshot уже есть")
    sys.exit(0)

# Найти метод _persist_sync (после него вставить save_snapshot)
m = re.search(r'(\n(\s+)def _persist_sync\(self[^)]*\):\s*\n)', src)
if m:
    indent = m.group(2)
    insert_pos = m.end()
    # Найти конец метода _persist_sync (до след. def на том же уровне)
    rest = src[insert_pos:]
    next_method = re.search(rf'\n{indent}def ', rest)
    if next_method:
        method_end = insert_pos + next_method.start()
    else:
        method_end = len(src)
    
    alias = f'''
{indent}def save_snapshot(self):
{indent}    """Публичный API — форсирует СИНХРОННУЮ запись snapshot (без throttle).
{indent}    Используется periodic_maintenance и при shutdown."""
{indent}    try:
{indent}        self._persist_sync()
{indent}        return True
{indent}    except Exception as e:
{indent}        import logging as _log
{indent}        _log.getLogger(__name__).warning("save_snapshot failed: %s", e)
{indent}        return False
'''
    src = src[:method_end] + alias + src[method_end:]
    print(f"  [OK] save_snapshot() добавлен после _persist_sync")
else:
    # Fallback: добавить в конец класса
    class_m = re.search(r'^class StateManager\b[^:]*:\s*$', src, re.MULTILINE)
    if class_m:
        rest = src[class_m.end():]
        next_top = re.search(r'^(?:def |class |[A-Z_])', rest, re.MULTILINE)
        class_end = class_m.end() + (next_top.start() if next_top else len(rest))
        class_body = src[class_m.end():class_end].rstrip()
        alias = '''

    def save_snapshot(self):
        """Публичный API — форсирует синхронную запись snapshot."""
        try:
            self._persist_sync()
            return True
        except Exception as e:
            import logging as _log
            _log.getLogger(__name__).warning("save_snapshot failed: %s", e)
            return False
'''
        src = src[:class_m.end()] + class_body + alias + '\n\n' + src[class_end:]
        print("  [OK] save_snapshot() добавлен в конец класса")
    else:
        print("  [FAIL] class StateManager не найден")
        sys.exit(2)

if src != orig:
    p.write_text(src)
    print("  [OK] state_manager.py written")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; exit 1; }

python3 -m py_compile "$SM" && echo "  ✅ syntax OK" || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 2. Проверка других отсутствующих методов из periodic_maintenance
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 2. Что ещё вызывает periodic_maintenance ──"
grep -nA 30 'async def periodic_maintenance' "$MAIN" | head -40

# ═══════════════════════════════════════════════════════════
# 3. Git cleanup — убрать D-файлы
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 3. Git cleanup ──"

# Проверить статус
echo "До:"; git status --short | wc -l

# Добавить всё (D-файлы в .sh, M .gitignore)
git add -A

echo "После git add -A:"
git status --short | wc -l
echo ""
echo "Топ-10 в staged:"
git status --short | head -10

# ═══════════════════════════════════════════════════════════
# 4. Build
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 4. Build ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    NEW_HASH=$(ls -t dist/assets/index-*.js | head -1 | sed 's|.*/index-||;s|\.js||')
    echo "  ✓ New hash: $NEW_HASH"
    rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -20 "$BUILD_LOG"; rm -f "$BUILD_LOG"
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
echo "════════ ГОТОВО ════════"
echo ""
echo "Деплой:"
echo "  PROD_HOST=192.168.2.61 ./scripts/deploy.sh"
echo ""
echo "Коммит:"
echo "  git commit -m 'fix: save_snapshot alias для periodic_maintenance'"
