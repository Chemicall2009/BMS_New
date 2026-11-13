#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
SM="server/modules/state_manager.py"
[[ -f "$TV" ]] && [[ -f "$SM" ]] || { echo "files missing"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/trim-deploy-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/server/modules"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
cp "$SM" "$BACKUP/server/modules/"
echo "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════
# 0. ДИАГНОСТИКА: применён ли фикс вообще?
# ═══════════════════════════════════════════════════════════
echo ""
echo "════════ ДИАГНОСТИКА ════════"

echo "── .trim() в TvPanel ──"
grep -nE '\.trim\(\)' "$TV" || echo "  (нет .trim)"

echo ""
echo "── Строка 3856 (или где currentPlayer.name) ──"
grep -nE 'currentPlayer\?\.name' "$TV" | head -5

echo ""
echo "── Проверка: есть ли String() вокруг .trim() ──"
if grep -qE 'String\(currentPlayer\?\.name' "$TV"; then
    echo "  ✅ УЖЕ ИСПРАВЛЕНО — фикс уже был применён"
    ALREADY_FIXED=1
else
    echo "  ❌ НЕ ИСПРАВЛЕНО — фикс НЕ был применён ранее"
    ALREADY_FIXED=0
fi

echo ""
echo "── state_manager: name → str? ──"
if grep -qE 'str\(name\) if name' "$SM"; then
    echo "  ✅ УЖЕ ИСПРАВЛЕНО"
    SM_FIXED=1
else
    echo "  ❌ НЕ ИСПРАВЛЕНО"
    SM_FIXED=0
fi

# ═══════════════════════════════════════════════════════════
# 1. Применяем фикс (если нужно)
# ═══════════════════════════════════════════════════════════
echo ""
echo "════════ ПАТЧ ════════"

TV="$TV" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()
orig = src
fixes = 0

# 1. Главный виновник
old1 = '{(currentPlayer?.name || "?").trim().slice(0, 2)}'
new1 = '{String(currentPlayer?.name ?? "?").trim().slice(0, 2)}'
if old1 in src:
    src = src.replace(old1, new1, 1)
    fixes += 1
    print(f"  [1] String(...).trim()")
else:
    if new1 in src:
        print(f"  [1] уже исправлено")

# 2. Рядом
old2 = '{currentPlayer?.name || "—"}'
new2 = '{currentPlayer?.name != null ? String(currentPlayer.name) : "—"}'
if old2 in src:
    src = src.replace(old2, new2, 1)
    fixes += 1
    print(f"  [2] String(...) явно")
else:
    if new2 in src:
        print(f"  [2] уже исправлено")

# 3. key={player.name}
old3 = 'key={player.name}'
new3 = 'key={String(player.name ?? "")}'
if old3 in src:
    src = src.replace(old3, new3, 1)
    fixes += 1
    print(f"  [3] key={player.name}")
else:
    if new3 in src:
        print(f"  [3] уже исправлено")

# 4. Дополнительно: ВСЕ остатки (X || Y).trim()
import re
pattern = r'\(([^()]*\|\|[^()]*)\)\.trim\(\)'
def wrap(m):
    global fixes
    inner = m.group(1)
    if 'String(' in inner:
        return m.group(0)
    fixes += 1
    return f'String({inner}).trim()'
src, n = re.subn(pattern, wrap, src)
if n > 0:
    print(f"  [4] универсальный wrap: {n}")

if src != orig:
    p.write_text(src)
    print(f"  [OK] TvPanel: {fixes} замен")
else:
    print("  [skip] TvPanel без изменений")
PY

SM="$SM" python3 <<'PY'
import os, pathlib, re
p = pathlib.Path(os.environ["SM"]); src = p.read_text()
orig = src

# name → str(name) в start_game
pattern = r'("name"\s*:\s*)name(\s*,)'
new_src, n = re.subn(pattern, r'\1str(name) if name is not None else "Игрок"\2', src)

if n > 0:
    p.write_text(new_src)
    print(f"  [OK] state_manager: name → str(name), {n} мест")
else:
    if 'str(name) if name' in src:
        print("  [skip] state_manager уже исправлен")
    else:
        print("  [WARN] не нашли pattern — проверь вручную")
PY

# ═══════════════════════════════════════════════════════════
# 2. Верификация
# ═══════════════════════════════════════════════════════════
echo ""
echo "════════ ВЕРИФИКАЦИЯ ════════"
echo -n "  String(currentPlayer?.name:  "; grep -c 'String(currentPlayer?.name' "$TV" || true
echo -n "  key={String(player.name:     "; grep -c 'key={String(player.name' "$TV" || true
echo -n "  str(name) if name:           "; grep -c 'str(name) if name' "$SM" || true
echo -n "  Остатки (X || Y).trim():     "
if grep -qE '\([^)]*\|\|[^)]*\)\.trim\(\)' "$TV"; then
    echo "❌ ЕСТЬ"
    grep -nE '\([^)]*\|\|[^)]*\)\.trim\(\)' "$TV"
else
    echo "0 ✓"
fi

# ═══════════════════════════════════════════════════════════
# 3. Синтаксис Python
# ═══════════════════════════════════════════════════════════
python3 -m py_compile "$SM" && echo "  ✅ state_manager.py syntax OK" || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 4. Force rebuild — touch файла + build
# ═══════════════════════════════════════════════════════════
echo ""
echo "════════ REBUILD ════════"
touch "$TV"  # гарантированно обновит mtime → новый hash

BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"
    NEW_HASH=$(ls -t dist/assets/index-*.js | head -1 | sed 's|.*/index-||;s|\.js||')
    echo "[OK] build OK — new hash: $NEW_HASH"
    rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -40 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/server/modules/state_manager.py" "$SM"
    exit 1
fi

# SW bump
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
echo "  Bundle: $NEW_HASH (это ДОЛЖНО быть новым — не DJgnl5XT)"
echo ""
echo "Дальше — деплой:"
echo "  PROD_HOST=192.168.2.61 ./scripts/deploy.sh"
echo ""
echo "После деплоя — ПРОВЕРЬ:"
echo "  curl -s http://192.168.2.61:3000/ | grep -oE 'index-[A-Za-z0-9_-]+\\.js'"
echo "  (должен быть $NEW_HASH, а не DJgnl5XT)"
