#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

MAIN="server/main.py"
[[ -f "$MAIN" ]] || exit 1

echo "════════ ДИАГНОСТИКА ════════"
echo ""
echo "── Как create_app вызывается ──"
grep -n 'create_app' "$MAIN"
echo ""
echo "── Где settings_mgr присваивается/импортируется ──"
grep -nE 'settings_mgr\s*=|from .* import.*settings_mgr|SettingsManager' "$MAIN"
echo ""
echo "── Начало run_server (128-175) ──"
sed -n '128,175p' "$MAIN"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/settings-mgr-$TS"
mkdir -p "$BACKUP/server"
cp "$MAIN" "$BACKUP/server/"
echo ""
echo "Backup → $BACKUP"

# ─── Патч: создать settings_mgr в run_server() и передать в create_app ───
echo ""
echo "── ПАТЧ ──"

MAIN="$MAIN" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["MAIN"]); src = p.read_text()
orig = src

# 1. Найти начало run_server() — после def
m = re.search(r'(\nasync\s+def\s+run_server\([^)]*\)[^:]*:\s*\n)', src)
if not m:
    print("  [FAIL] run_server() не найден")
    sys.exit(2)

# 2. Проверить — уже есть settings_mgr = ... ?
after = src[m.end():m.end()+2000]
if re.search(r'\n\s+settings_mgr\s*=', after):
    print("  [skip] settings_mgr уже создаётся в run_server()")
    sys.exit(0)

# 3. Проверить импорт SettingsManager
has_import = 'from .modules.settings_manager import SettingsManager' in src
if not has_import:
    # Ищем существующий импорт settings_manager
    im = re.search(r'from\s+\.modules\.settings_manager\s+import\s+([^\n]+)', src)
    if im:
        print(f"  [info] SettingsManager уже импортирован: {im.group(1)}")
        has_import = 'SettingsManager' in im.group(1)
    else:
        # Добавить импорт
        # Найти любой другой `from .modules`
        anchor = re.search(r'(from\s+\.modules\.[^\n]+\n)', src)
        if anchor:
            src = src[:anchor.end()] + 'from .modules.settings_manager import SettingsManager\n' + src[anchor.end():]
            print("  [1] import SettingsManager добавлен")
            has_import = True
        else:
            print("  [FAIL] не могу добавить import")
            sys.exit(3)

# 4. Найти, как передаётся settings_mgr в create_app
create_call = re.search(r'create_app\(([^)]+)\)', src[m.end():])
if create_call:
    args = create_call.group(1)
    # Проверить, есть ли settings_mgr в аргументах
    has_sm_arg = 'settings_mgr' in args
    print(f"  [info] create_app args содержат settings_mgr: {has_sm_arg}")
else:
    has_sm_arg = False

# 5. Вставить `settings_mgr = SettingsManager(...)` в начало run_server (после docstring/первых строк)
# Найти первую "настоящую" строку кода (не комментарий, не docstring, не пустую)
lines = src[m.end():].split('\n')
insert_idx = 0
indent = None
for i, line in enumerate(lines):
    stripped = line.strip()
    if not stripped:
        continue
    if stripped.startswith('#'):
        continue
    if stripped.startswith('"""') or stripped.startswith("'''"):
        # docstring — пропускаем до конца
        if stripped.count('"""') >= 2 or stripped.count("'''") >= 2:
            continue
        else:
            # многострочный docstring
            continue
    # Первая настоящая строка
    indent = line[:len(line) - len(line.lstrip())]
    insert_idx = i
    break

if indent is None:
    indent = '    '

insert_line = f'{indent}settings_mgr = SettingsManager("data/settings.json")\n'
lines.insert(insert_idx, insert_line.rstrip('\n'))

# Собрать обратно
new_body = '\n'.join(lines)
src = src[:m.end()] + new_body

print(f"  [2] settings_mgr = SettingsManager(...) добавлен в run_server()")

# 6. Если в create_app не передаётся — добавить
if not has_sm_arg:
    # Простое решение: найти `app = create_app(` и добавить `settings_mgr=settings_mgr`
    # (если аргумент уже есть — не трогать)
    # Найти конец args
    cm = re.search(r'(app\s*=\s*create_app\([^)]+)(\))', src)
    if cm:
        # Проверить, заканчивается ли args на `,`
        args_so_far = cm.group(1).rstrip()
        if not args_so_far.endswith(','):
            args_so_far += ','
        src = src[:cm.start(1)] + args_so_far + ' settings_mgr=settings_mgr' + src[cm.end(1):]
        print("  [3] settings_mgr=settings_mgr добавлен в create_app()")
    else:
        print("  [WARN] create_app call не найден — проверь вручную")

if src != orig:
    p.write_text(src)
    print("  [OK] main.py written")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/main.py" "$MAIN"; echo "[FAIL]"; exit 1; }

python3 -m py_compile "$MAIN" && echo "  ✅ syntax OK" || { cp "$BACKUP/server/main.py" "$MAIN"; exit 1; }

# ─── Проверка ───
echo ""
echo "── Verification ──"
echo -n "  settings_mgr = SettingsManager в run_server: "; grep -c 'settings_mgr = SettingsManager' "$MAIN" || true
echo -n "  settings_mgr=settings_mgr в create_app:     "; grep -c 'settings_mgr=settings_mgr' "$MAIN" || true

echo ""
echo "── Проверить, что settings_mgr определён до sync_config_on_boot ──"
grep -nE 'settings_mgr = SettingsManager|async def sync_config_on_boot|async def run_server' "$MAIN" | head -5

# ─── Build (не нужен — только Python) ───
echo ""
echo "════════ ЛОКАЛЬНО ГОТОВО ════════"
echo ""
echo "Деплой:"
echo "  PROD_HOST=192.168.2.61 ./scripts/deploy.sh"
echo ""
echo "Проверка после деплоя:"
echo "  ssh bowling@192.168.2.61 'journalctl -u bowsys -n 50 | grep -iE \"sync loop|settings_mgr|NameError\"'"
echo "  (должно быть пусто)"
