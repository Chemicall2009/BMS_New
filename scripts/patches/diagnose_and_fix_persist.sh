#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

SM="server/modules/state_manager.py"
PE="server/modules/persistence.py"

echo "════════ ДИАГНОСТИКА ════════"
echo ""
echo "── 1. _persist_sync в state_manager.py ──"
grep -nA 20 'def _persist_sync' "$SM" | head -25

echo ""
echo "── 2. atomic_write / fsync в persistence.py ──"
grep -nB2 -A 15 'def atomic_write_json\|fsync' "$PE" | head -40

echo ""
echo "── 3. Что в _persist (throttle версия) ──"
grep -nA 25 'def _persist\b' "$SM" | head -30

echo ""
echo "── 4. Где вызывается atomic_write_json ──"
grep -n 'atomic_write_json' "$SM" "$PE" 2>/dev/null

echo ""
echo "════════ ФИКС ════════"
echo ""

# ═══════════════════════════════════════════════════════════
# 1. fsync=False в state_manager._persist_sync
# ═══════════════════════════════════════════════════════════
if grep -q 'atomic_write_json' "$SM"; then
    cp "$SM" "_patch_backups/persist-fsync-$(date +%Y%m%d-%H%M%S)_state_manager.py.bak"
    
    SM="$SM" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["SM"]); src = p.read_text()
orig = src

# Найти все вызовы atomic_write_json и убрать fsync=True
# Вариант 1: atomic_write_json(path, data, fsync=True)
n1 = 0
def repl1(m):
    global n1; n1 += 1
    return m.group(1) + 'atomic_write_json(' + m.group(2) + ', fsync=False)'
src = re.sub(r'(\s+)atomic_write_json\(([^)]+?),\s*fsync=True\)', repl1, src)

# Вариант 2: atomic_write_json(path, data) без fsync (по умолчанию?)
n2 = 0
if 'atomic_write_json' in src and 'fsync=True' not in src:
    print("  [info] fsync=True не найден — возможно, default")
    # Проверим persistence.py — какой default

# Заменить throttle 0.5 на 1.5
src, n3 = re.subn(r'await\s+_aio\.sleep\(0\.5\)', 'await _aio.sleep(1.5)', src)
if n3 > 0:
    print(f"  [3] throttle 0.5 → 1.5 сек ({n3})")

# Добавить timing logging в _persist_sync
if 'persist] took' not in src and '_persist_sync' in src:
    # Найти `def _persist_sync(self):` и добавить logging
    m = re.search(r'(def _persist_sync\(self\):\s*\n)', src)
    if m:
        insert = '''        import time as _t
        _t0 = _t.perf_counter()
        try:
'''
        # Найти конец метода (по отступу)
        method_start = m.end()
        lines = src[method_start:].split('\n')
        # Найти первый return на том же уровне
        indent = '        '  # 8 пробелов (внутри класса + метода)
        method_lines = []
        for i, line in enumerate(lines):
            if line.strip() and not line.startswith(' ' * (len(indent) + 1)):
                break
            method_lines.append(line)
        
        # Оборачиваем всё тело в try/finally
        body = '\n'.join(method_lines)
        # Простейший вариант: добавить в конец logging
        if body.strip():
            # Разбить по строкам, добавить logging в конце
            new_body = insert + body + '\n' + indent + 'finally:\n' + indent + '    _elapsed = (_t.perf_counter() - _t0) * 1000\n' + indent + '    if _elapsed > 100:\n' + indent + '        import logging as _log\n' + indent + '        _log.getLogger(__name__).warning("[persist] took %.1f ms", _elapsed)\n'
            src = src[:method_start] + new_body + '\n' + '\n'.join(lines[len(method_lines):])
            print("  [4] timing logging в _persist_sync")
    
if src != orig:
    p.write_text(src)
    print("  [OK] state_manager.py written")
PY
else
    echo "  ⚠️ atomic_write_json не найден в state_manager.py — возможно, другое имя"
fi

# ═══════════════════════════════════════════════════════════
# 2. Проверить fsync в persistence.py — если default=True, поменять
# ═══════════════════════════════════════════════════════════
echo ""
echo "── persistence.py: fsync по умолчанию ──"
grep -n 'fsync' "$PE" | head -5

if grep -q 'fsync=True' "$PE"; then
    cp "$PE" "_patch_backups/persist-fsync-$(date +%Y%m%d-%H%M%S)_persistence.py.bak"
    PE="$PE" python3 <<'PY'
import os, pathlib, re
p = pathlib.Path(os.environ["PE"]); src = p.read_text()
# atomic_write_json(path, data, fsync=False) — заменить default
src, n = re.subn(r'(def\s+atomic_write_json\s*\([^)]*fsync\s*=\s*)True', r'\1False', src)
if n:
    p.write_text(src)
    print(f"  [OK] persistence.py: fsync default → False ({n})")
else:
    print("  [skip] fsync=True default не найден")
PY
fi

# ═══════════════════════════════════════════════════════════
# 3. Синтаксис + restart
# ═══════════════════════════════════════════════════════════
echo ""
python3 -m py_compile "$SM" && echo "  ✅ state_manager syntax OK" || { echo "❌"; exit 1; }
python3 -m py_compile "$PE" && echo "  ✅ persistence syntax OK" || { echo "❌"; exit 1; }

echo ""
echo "── RESTART ──"
if systemctl is-active --quiet bowsys 2>/dev/null; then
    sudo systemctl restart bowsys && echo "  ✅ bowsys перезапущен"
    sleep 2
fi

echo ""
echo "════════ ЧТО ИЗМЕНИЛОСЬ ════════"
echo "  • fsync=False (быстрая запись без sync на диск)"
echo "  • throttle 500ms → 1500ms (в 3× меньше записей)"
echo "  • timing logging в _persist_sync (warning если > 100ms)"
echo ""
echo "Проверь после рестарта:"
echo "  journalctl -u bowsys -n 50 | grep persist"
echo ""
echo "Должно быть пусто (или раз в минуту 1 warning если реально > 100ms)."
