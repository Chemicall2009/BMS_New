#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

MAIN="server/main.py"

# ── 0. Откат из бэкапа ──
LAST=$(ls -dt _patch_backups/settings-mgr-*/ 2>/dev/null | head -1)
[[ -d "$LAST" ]] || { echo "no settings-mgr backup"; exit 1; }
echo "Rollback from: $LAST"
cp "$LAST/server/main.py" "$MAIN"

python3 -m py_compile "$MAIN" && echo "✅ Restored, syntax OK" || { echo "❌ backup broken"; exit 1; }

# ── 1. Проверка: settings_mgr точно не создаётся? ──
echo ""
echo "── Где settings_mgr создаётся ──"
grep -nE 'settings_mgr\s*=' "$MAIN" || echo "  (не найдено — подтверждено)"

echo ""
echo "── Как create_app вызывается ──"
grep -nA 3 '= create_app(' "$MAIN" | head -20

echo ""
echo "── "Initialize subsystems" и что там ──"
grep -n 'Initialize subsystems\|settings_manager\|SettingsManager' "$MAIN" | head -10

echo ""
echo "── Начало run_server (первые 30 строк тела) ──"
LINE=$(grep -n '^async def run_server' "$MAIN" | head -1 | cut -d: -f1)
[[ -n "$LINE" ]] && sed -n "${LINE},$((LINE+40))p" "$MAIN"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/settings-mgr-v2-$TS"
mkdir -p "$BACKUP/server"
cp "$MAIN" "$BACKUP/server/"
echo ""
echo "Backup → $BACKUP"

# ── 2. Патч: вставка после docstring (если есть) или в начало тела ──
echo ""
echo "── ПАТЧ ──"

MAIN="$MAIN" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["MAIN"]); src = p.read_text()
orig = src

# 1. Найти async def run_server
m = re.search(r'(^async\s+def\s+run_server\s*\([^)]*\)[^:]*:\s*\n)', src, re.MULTILINE)
if not m:
    print("  [FAIL] run_server() не найден")
    sys.exit(2)

body_start = m.end()

# 2. Проверить — есть ли уже settings_mgr = в run_server
# Ограничим область до следующего top-level def
next_top = re.search(r'\n(?:def |async def |class |if __name__)', src[body_start:])
limit = body_start + (next_top.start() if next_top else len(src))
body = src[body_start:limit]

if re.search(r'^\s+settings_mgr\s*=', body, re.MULTILINE):
    print("  [skip] settings_mgr уже создаётся в run_server()")
    sys.exit(0)

# 3. Пропустить docstring, если есть
# Docstring: пробелы + """...""" или '''...''' (многострочный или однострочный)
doc_m = re.match(r'(\s*)("""[\s\S]*?"""|\'\'\'[\s\S]*?\'\'\')\s*\n', body)
if doc_m:
    insert_pos = body_start + doc_m.end()
    print(f"  [1] docstring найден, вставляю ПОСЛЕ него")
else:
    insert_pos = body_start
    print(f"  [1] docstring нет, вставляю в начало тела")

# 4. Определить indent — берём из первой непустой строки после insert_pos
after_insert = src[insert_pos:].split('\n')
indent = '    '
for line in after_insert:
    if line.strip():
        indent = line[:len(line) - len(line.lstrip())]
        if not indent:
            indent = '    '
        break

# 5. Вставить
insert = f'{indent}settings_mgr = SettingsManager("data/settings.json")\n'
src = src[:insert_pos] + insert + src[insert_pos:]
print(f"  [2] settings_mgr = SettingsManager() вставлен (indent={len(indent)})")

# 6. Проверить — нужен ли импорт SettingsManager
if 'from .modules.settings_manager import' in src and 'SettingsManager' in src.split('from .modules.settings_manager import')[1].split('\n')[0]:
    print("  [3] import SettingsManager уже есть")
elif 'SettingsManager' not in src.split('from .modules.settings_manager import')[0].split('\n')[-1] if 'from .modules.settings_manager import' in src else True:
    # Проверить, есть ли импорт вообще
    m_imp = re.search(r'^from\s+\.modules\.settings_manager\s+import\s+([^\n]+)', src, re.MULTILINE)
    if m_imp:
        imported = m_imp.group(1)
        if 'SettingsManager' not in imported:
            new_imp = f'from .modules.settings_manager import {imported.strip()}, SettingsManager\n'
            src = src[:m_imp.start()] + new_imp + src[m_imp.end()+1:]
            print("  [3] SettingsManager добавлен в существующий import")
    else:
        # Нет импорта — добавить после последнего from .modules
        anchors = list(re.finditer(r'^from\s+\.modules\.[^\n]+\n', src, re.MULTILINE))
        if anchors:
            last = anchors[-1]
            src = src[:last.end()] + 'from .modules.settings_manager import SettingsManager\n' + src[last.end():]
            print("  [3] import SettingsManager добавлен")
        else:
            print("  [FAIL] нет anchor для import")
            sys.exit(3)

# 7. Проверить — есть ли settings_mgr в create_app args
create_m = re.search(r'(app\s*=\s*create_app\s*\()([\s\S]*?)(\))', src)
if create_m:
    args = create_m.group(2)
    if 'settings_mgr' not in args:
        # Проверить, что create_app принимает settings_mgr как параметр
        cap_m = re.search(r'def\s+create_app\s*\(([\s\S]*?)\)\s*[:\-]', src)
        accepts = False
        if cap_m:
            accepts = 'settings_mgr' in cap_m.group(1)
        
        if accepts:
            # Добавить аргумент
            sep = '\n        ' if '\n' in args else ', '
            new_args = args.rstrip()
            if new_args.endswith(','):
                new_args += sep + 'settings_mgr=settings_mgr'
            else:
                new_args += ',' + sep + 'settings_mgr=settings_mgr'
            if not new_args.endswith('\n'):
                new_args += '\n    '
            src = src[:create_m.start(2)] + new_args + src[create_m.end(2):]
            print("  [4] settings_mgr=settings_mgr добавлен в create_app()")
        else:
            print("  [4] create_app НЕ принимает settings_mgr — создаём отдельный экземпляр для create_app")
            # Просто добавить в kwargs create_app, если он использует **kwargs
            # Или пропустить — create_app сам создаст
    else:
        print("  [4] create_app уже получает settings_mgr")

if src != orig:
    p.write_text(src)
    print("  [OK] main.py written")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/main.py" "$MAIN"; echo "[FAIL]"; exit 1; }

python3 -m py_compile "$MAIN" && echo "  ✅ syntax OK" || { 
    echo "  ❌ syntax broken, откат:"
    python3 -c "import ast; ast.parse(open('$MAIN').read())" 2>&1 | head -5
    cp "$BACKUP/server/main.py" "$MAIN"
    exit 1
}

# ── 3. Проверка ──
echo ""
echo "── Verification ──"
echo -n "  settings_mgr = SettingsManager: "; grep -c 'settings_mgr = SettingsManager' "$MAIN" || true
echo -n "  import SettingsManager:         "; grep -c 'import.*SettingsManager' "$MAIN" || true

echo ""
echo "── Показать контекст ──"
LINE=$(grep -n 'settings_mgr = SettingsManager' "$MAIN" | head -1 | cut -d: -f1)
[[ -n "$LINE" ]] && sed -n "$((LINE-5)),$((LINE+3))p" "$MAIN"

echo ""
echo "════════ ЛОКАЛЬНО ГОТОВО ════════"
echo ""
echo "Деплой:"
echo "  PROD_HOST=192.168.2.61 ./scripts/deploy.sh"
echo ""
echo "Проверка после деплоя:"
echo "  ssh bowling@192.168.2.61 'journalctl -u bowsys -n 30 | grep -iE \"sync|NameError\"'"
