#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
[[ -f "$TV" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/trim-2lines-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
echo "Backup → $BACKUP"

TV="$TV" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()
orig = src

fixes = 0

# 1. Главный виновник — trim на не-строке
old1 = '{(currentPlayer?.name || "?").trim().slice(0, 2)}'
new1 = '{String(currentPlayer?.name ?? "?").trim().slice(0, 2)}'
if old1 in src:
    src = src.replace(old1, new1, 1)
    fixes += 1
    print(f"  [1] line 3856: String(...).trim()")

# 2. Рядом — тоже покажет число как есть (не падает, но некрасиво)
old2 = '{currentPlayer?.name || "—"}'
new2 = '{currentPlayer?.name != null ? String(currentPlayer.name) : "—"}'
if old2 in src:
    src = src.replace(old2, new2, 1)
    fixes += 1
    print(f"  [2] line 3861: String(...) явно")

if fixes == 0:
    print("  [skip] уже исправлено или строки нет")
    sys.exit(0)

p.write_text(src)
print(f"  [OK] {fixes} замен")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"; exit 1; }

echo ""
echo "── Проверка ──"
echo -n "  String(currentPlayer?.name:   "; grep -c 'String(currentPlayer?.name' "$TV" || true
echo -n "  currentPlayer?.name != null:  "; grep -c 'currentPlayer?.name != null' "$TV" || true

echo ""
echo "── BUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"; echo "[OK] build OK"; rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -40 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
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

if systemctl is-active --quiet bowsys 2>/dev/null; then
    sudo systemctl restart bowsys && echo "  ✅ bowsys перезапущен"
fi

echo ""
echo "════════ ГОТОВО ════════"
echo "Причина: currentPlayer.name = число (не строка)"
echo "Фикс: String(...) защищает от TypeError"
