#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

SM="server/modules/state_manager.py"

# ─── 1. Откат из бэкапа ───
LATEST=$(ls -dt _patch_backups/preflight-v5-*/ 2>/dev/null | head -1)
[[ -d "$LATEST" ]] || { echo "❌ no backup"; exit 1; }
cp "$LATEST/server/modules/state_manager.py" "$SM"
echo "✓ Restored from $LATEST"
python3 -m py_compile "$SM" && echo "✓ syntax OK (backup)" || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/persist-sync-v2-$TS"
mkdir -p "$BACKUP/server/modules"
cp "$SM" "$BACKUP/server/modules/"
echo "Backup → $BACKUP"

# ─── 2. Заменить всю _persist_sync по точному indent=4 ───
SM="$SM" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["SM"]); src = p.read_text()
lines = src.split('\n')

# Найти `    def _persist_sync(self):` с РОВНО 4 пробелами
start = None
for i, line in enumerate(lines):
    if line == '    def _persist_sync(self):':
        start = i
        break
if start is None:
    print("  [FAIL] `    def _persist_sync(self):` не найден (indent != 4?)")
    # fallback: показать что есть
    for i, line in enumerate(lines):
        if 'def _persist_sync' in line:
            print(f"    line {i+1}: {repr(line)}")
    sys.exit(2)
print(f"  [1] _persist_sync на строке {start + 1} (indent=4)")

# Найти следующий `    def ` / `    async def ` / `class ` на indent 4
end = None
for i in range(start + 1, len(lines)):
    line = lines[i]
    if (line.startswith('    def ') or 
        line.startswith('    async def ') or 
        (line.startswith('class ') and not line.startswith('    '))):
        end = i
        break
if end is None:
    print("  [WARN] следующий def не найден — заменяю до конца файла")
    end = len(lines)
print(f"  [2] следующий def на строке {end + 1} → заменяем {end - start} строк")

# Новый _persist_sync (indent=4 для def, indent=8 для body)
new_method = '''    def _persist_sync(self):
        """Синхронная запись БЕЗ рекурсии lastGame (все вложенные уровни)."""
        try:
            from .persistence import atomic_write_json

            def _strip_last_game(lane, _depth=0):
                """Убрать рекурсию lastGame.lastGame... (все вложенные уровни)."""
                if not isinstance(lane, dict):
                    return lane
                if _depth > 5:
                    return {}
                lane = dict(lane)
                for key in ("lastGame", "last_game"):
                    lg = lane.get(key)
                    if isinstance(lg, dict):
                        lg = dict(lg)
                        for inner_key in ("lastGame", "last_game"):
                            lg.pop(inner_key, None)
                        lane[key] = lg
                return lane

            data = {"version": 1, "saved_at": time.time(), "lanes": {}}
            for lid, lane in self.lanes.items():
                data["lanes"][str(lid)] = _strip_last_game(lane)
            atomic_write_json(self.snapshot_path, data, fsync=False)
        except Exception as e:
            logger.warning("state snapshot save failed: %s", e)'''

lines[start:end] = new_method.split('\n')
src = '\n'.join(lines)
p.write_text(src)
print(f"  [3] заменено {end - start} строк на {len(new_method.split(chr(10)))}")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; exit 1; }

python3 -m py_compile "$SM" && echo "✓ syntax OK" || { 
    cp "$BACKUP/server/modules/state_manager.py" "$SM"
    echo "❌ syntax broken, rolled back"; exit 1 
}

# ─── 3. Verification ───
echo ""
echo "── Verification ──"
echo -n "  def _persist_sync (должно 1):     "; grep -c 'def _persist_sync' "$SM" || true
echo -n "  def _strip_last_game (должно 1):  "; grep -c 'def _strip_last_game' "$SM" || true
echo -n "  _depth=0 (recursive):             "; grep -c '_depth=0' "$SM" || true
echo -n "  _strip_last_game used:            "; grep -c '_strip_last_game(lane)' "$SM" || true

echo ""
echo "── Показать метод ──"
START=$(grep -n 'def _persist_sync' "$SM" | head -1 | cut -d: -f1)
if [ -n "$START" ]; then
    sed -n "${START},$((START+30))p" "$SM"
fi

echo ""
echo "════════ ГОТОВО ════════"
echo ""
echo "Дальше:"
echo "  PROD_HOST=192.168.2.62 ./scripts/deploy.sh"
