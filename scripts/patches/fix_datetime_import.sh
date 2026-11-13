#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

MAIN="server/main.py"
[[ -f "$MAIN" ]] || exit 1

# ── 0. Что уже импортировано ──
echo "── Импорты datetime/time ──"
grep -nE '^(from|import)\s+(datetime|time)' "$MAIN" | head -10
echo ""
echo "── Где используется datetime ──"
grep -n 'datetime' "$MAIN"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/datetime-fix-$TS"
mkdir -p "$BACKUP/server"
cp "$MAIN" "$BACKUP/server/"
echo ""
echo "Backup → $BACKUP"

# ── 1. Добавить импорт если нет ──
MAIN="$MAIN" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["MAIN"]); src = p.read_text()
orig = src

# Проверить: уже есть `from datetime import datetime`?
if re.search(r'^from\s+datetime\s+import\s+[^\n]*\bdatetime\b', src, re.MULTILINE):
    print("  [skip] from datetime import datetime уже есть")
    sys.exit(0)

# Проверить: `import datetime`
m_imp = re.search(r'^import\s+datetime\s*$', src, re.MULTILINE)
if m_imp:
    # Есть `import datetime` — но используется `datetime.now()`, значит `datetime.datetime.now()`
    # Проще: добавить `from datetime import datetime`
    src = src[:m_imp.end()] + '\nfrom datetime import datetime' + src[m_imp.end():]
    print("  [1] добавлено from datetime import datetime (рядом с import datetime)")
else:
    # Найти блок стандартных импортов (первый блок import/from в начале файла)
    # Найти последний `import ...` в первых 30 строках
    lines = src.split('\n')
    last_import_idx = -1
    for i, line in enumerate(lines[:50]):
        if line.strip().startswith('import ') or line.strip().startswith('from '):
            last_import_idx = i
    if last_import_idx < 0:
        print("  [FAIL] не могу найти блок импортов")
        sys.exit(2)
    lines.insert(last_import_idx + 1, 'from datetime import datetime')
    src = '\n'.join(lines)
    print(f"  [1] from datetime import datetime добавлен после строки {last_import_idx + 1}")

if src != orig:
    p.write_text(src)
    print("  [OK] main.py written")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/main.py" "$MAIN"; exit 1; }

python3 -m py_compile "$MAIN" && echo "  ✅ syntax OK" || { 
    python3 -c "import ast; ast.parse(open('$MAIN').read())" 2>&1 | head -3
    cp "$BACKUP/server/main.py" "$MAIN"
    exit 1
}

# ── 2. Проверка ──
echo ""
echo "── Verification ──"
echo -n "  from datetime import datetime: "; grep -c 'from datetime import datetime' "$MAIN" || true
echo -n "  datetime.now() используется:   "; grep -c 'datetime.now()' "$MAIN" || true

# ── 3. Импорт успешен, deploy ──
echo ""
echo "════════ ГОТОВО ════════"
echo ""
echo "Деплой:"
echo "  PROD_HOST=192.168.2.61 ./scripts/deploy.sh"
echo ""
echo "Проверка после деплоя:"
echo "  ssh bowling@192.168.2.61 'journalctl -u bowsys -n 30 | grep -iE \"NameError|sync loop error\"'"
echo "  ssh bowling@192.168.2.61 'journalctl -u bowsys -n 50 | grep -E \"sync complete|synced config\"'"
