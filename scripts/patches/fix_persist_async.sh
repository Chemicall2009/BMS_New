#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

SM="server/modules/state_manager.py"
[[ -f "$SM" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/persist-async-$TS"
mkdir -p "$BACKUP/server/modules"
cp "$SM" "$BACKUP/server/modules/"
echo "Backup → $BACKUP"

# ── Диагностика: где _persist / atomic_write ──
echo ""
echo "── Где _persist и atomic_write ──"
grep -nE '_persist|atomic_write' "$SM" | head -15

SM="$SM" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["SM"]); src = p.read_text()
orig = src

if '_persist_pending' in src:
    print("  [skip] already patched")
    sys.exit(0)

# ─── 1. Найти метод `_persist` ───
m = re.search(
    r'(\n(\s+)def _persist\(self[^)]*\):\s*\n)((?:[ \t]+.*\n|\s*\n)+?)(?=\n\s{0,4}(?:def |class |\S))',
    src
)
if not m:
    # Альтернатива: до конца файла
    m = re.search(r'(\n(\s+)def _persist\(self[^)]*\):\s*\n)(.+?)(?=\n\s{0,4}def |\n\s{0,4}class |\Z)', src, re.DOTALL)
if not m:
    print("  [FAIL] _persist method not found")
    sys.exit(2)

indent = m.group(2)
persist_body = m.group(3)
print(f"  [1] найдена _persist, тело {len(persist_body)} символов")

# Посмотрим что внутри — сохраняем оригинал для сравнения
if 'atomic_write' not in persist_body and 'json.dump' not in persist_body and 'json.dumps' not in persist_body and 'write_text' not in persist_body:
    print("  [WARN] _persist не пишет на диск напрямую — возможно, вызывает helper")

# ─── 2. Переписать _persist в throttled версию ───
# Логика: 
# - Немедленно ставим "dirty = True"
# - Если уже идёт запись — вернуть
# - Иначе создать задачу, которая через 500ms запишет
# - Всё делается через _persist_sync (sync, но вызванный из asyncio task через to_thread)

# Сначала — найти тело _persist целиком для замены
old_method_full = src[m.start():m.end()]

new_method = f'''
{indent}# ─── Throttled async persist (v5.12.x): не блокирует event loop ───
{indent}_persist_pending = False
{indent}_persist_task = None

{indent}def _persist(self, *args, **kwargs):
{indent}    """Schedule async persist — с throttle 500ms. Синхронный, но не блокирует."""
{indent}    self._persist_pending = True
{indent}    if self._persist_task is not None and not self._persist_task.done():
{indent}        return  # уже запланирован
{indent}    try:
{indent}        import asyncio as _aio
{indent}        loop = _aio.get_event_loop()
{indent}        self._persist_task = loop.create_task(self._persist_worker())
{indent}    except RuntimeError:
{indent}        # Нет event loop — пишем синхронно (например, при shutdown)
{indent}        self._persist_sync()

{indent}async def _persist_worker(self):
{indent}    """Пишет snapshot через 500ms после последнего изменения (throttle)."""
{indent}    import asyncio as _aio
{indent}    await _aio.sleep(0.5)
{indent}    if not self._persist_pending:
{indent}        return
{indent}    self._persist_pending = False
{indent}    try:
{indent}        await _aio.to_thread(self._persist_sync)
{indent}    except Exception as _e:
{indent}        import logging as _log
{indent}        _log.getLogger(__name__).warning("persist failed: %s", _e)

{indent}def _persist_sync(self):
{indent}    """Синхронная запись — вызывается из _persist_worker через to_thread."""
'''

# Теперь взять старое тело _persist и вставить в _persist_sync
# Первая строка старого тела (с docstring если есть) — пропускаем, остальное — код
body_lines = persist_body.split('\n')
# Убрать пустые в начале
while body_lines and not body_lines[0].strip():
    body_lines.pop(0)
# Если первая строка — docstring, пропускаем её (опционально)
if body_lines and ('"""' in body_lines[0] or "'''" in body_lines[0]):
    # Пропускаем до закрытия docstring
    in_doc = True
    while body_lines and in_doc:
        line = body_lines.pop(0)
        if line.count('"""') >= 2 or line.count("'''") >= 2:
            break
        if line.rstrip().endswith('"""') or line.rstrip().endswith("'''"):
            in_doc = False

# Переиндентировать: старое тело было с {indent}+4, станет {indent}+4 в _persist_sync
sync_body = '\n'.join(body_lines)

new_method += sync_body + '\n'

src = src[:m.start()] + new_method + src[m.end():]
print("  [2] _persist переписан в throttled + _persist_sync")

if src != orig:
    p.write_text(src)
    print("  [OK] state_manager.py written")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; exit 1; }

# ── Синтаксис ──
python3 -m py_compile "$SM" && echo "  ✅ syntax OK" || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; echo "❌ syntax"; exit 1; }

# ── Проверка ──
echo ""
echo "── Verification ──"
echo -n "  _persist_pending:   "; grep -c '_persist_pending' "$SM" || true
echo -n "  _persist_worker:    "; grep -c '_persist_worker' "$SM" || true
echo -n "  _persist_sync:      "; grep -c '_persist_sync' "$SM" || true
echo -n "  to_thread persist:  "; grep -c 'to_thread.*_persist' "$SM" || true

# ── Restart ──
echo ""
echo "── ПЕРЕЗАПУСК ──"
if systemctl is-active --quiet bowsys 2>/dev/null; then
    sudo systemctl restart bowsys && echo "  ✅ bowsys перезапущен"
    sleep 2
    systemctl status bowsys --no-pager -l | head -3
fi

echo ""
echo "════════ ГОТОВО ════════"
echo "Persist теперь:"
echo "  • Не пишет на диск синхронно из async"
echo "  • Делает 1 запись раз в 500ms (throttle)"
echo "  • В to_thread (не блокирует event loop)"
echo ""
echo "Проверка:"
echo "  HOST=192.168.2.61 DURATION=30 ./test_remote_19261.sh"
