#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

TV="src/modules/TvPanel/TvPanel.tsx"
SM="server/modules/state_manager.py"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/trim-v2-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel" "$BACKUP/server/modules"
cp "$TV" "$BACKUP/src/modules/TvPanel/"
cp "$SM" "$BACKUP/server/modules/"
echo "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════
# 1. TvPanel: 2 строки с .trim()
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 1. TvPanel fix ──"

TV="$TV" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["TV"]); src = p.read_text()
orig = src
fixes = 0

# Главный виновник — line 3856
old1 = '{(currentPlayer?.name || "?").trim().slice(0, 2)}'
new1 = '{String(currentPlayer?.name ?? "?").trim().slice(0, 2)}'
if old1 in src:
    src = src.replace(old1, new1, 1)
    fixes += 1
    print(f"  [1] line 3856: String(...).trim()")

# Рядом — line 3861 (не крашится, но тоже некрасиво показывает число)
old2 = '{currentPlayer?.name || "—"}'
new2 = '{currentPlayer?.name != null ? String(currentPlayer.name) : "—"}'
if old2 in src:
    src = src.replace(old2, new2, 1)
    fixes += 1
    print(f"  [2] line 3861: String(...) явно")

# Опционально — ещё одно место где name может быть числом
old3 = 'key={player.name}'
new3 = 'key={String(player.name ?? "")}'
if old3 in src:
    src = src.replace(old3, new3, 1)
    fixes += 1
    print(f"  [3] key={player.name} → String()")

if fixes == 0:
    print("  [skip] ничего не найдено (уже исправлено?)")
else:
    p.write_text(src)
    print(f"  [OK] {fixes} замен")
PY

# ═══════════════════════════════════════════════════════════
# 2. state_manager: name → str
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 2. state_manager: str(name) ──"

SM="$SM" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["SM"]); src = p.read_text()
orig = src

# Найти `"name": name,` внутри start_game (или в players append)
# Заменить на `"name": str(name) if name is not None else "Игрок",`
pattern = r'("name"\s*:\s*)name(\s*,)'
new_src, n = re.subn(
    pattern,
    r'\1str(name) if name is not None else "Игрок"\2',
    src
)
if n > 0:
    src = new_src
    print(f"  [OK] name → str(name): {n} мест")

if src != orig:
    p.write_text(src)
    print("  [OK] state_manager.py written")
else:
    print("  [skip] уже применено или не найдено")
PY

# ═══════════════════════════════════════════════════════════
# 3. Синтаксис
# ═══════════════════════════════════════════════════════════
echo ""
python3 -m py_compile "$SM" && echo "  ✅ state_manager syntax OK" || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 4. Проверка
# ═══════════════════════════════════════════════════════════
echo ""
echo "── Verification ──"
echo -n "  String(currentPlayer?.name:  "; grep -c 'String(currentPlayer?.name' "$TV" || true
echo -n "  String(player.name ?? :      "; grep -c 'String(player.name' "$TV" || true
echo -n "  str(name) if name:           "; grep -c 'str(name) if name' "$SM" || true
echo -n "  Осталось (X || Y).trim():    "; grep -cE '\([^)]*\|\|[^)]*\)\.trim' "$TV" || echo "0 ✓"

# ═══════════════════════════════════════════════════════════
# 5. Build
# ═══════════════════════════════════════════════════════════
echo ""
echo "── BUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"; echo "[OK] build OK"; rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -40 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    cp "$BACKUP/server/modules/state_manager.py" "$SM"
    exit 1
fi

# New hash
NEW_HASH=$(ls dist/assets/index-*.js | head -1 | sed 's|.*/index-||;s|\.js||')
echo "   New bundle hash: $NEW_HASH"

# ═══════════════════════════════════════════════════════════
# 6. SW bump
# ═══════════════════════════════════════════════════════════
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'SW: {m.group(0)} -> {new}')
"

# ═══════════════════════════════════════════════════════════
# 7. Restart local (если тут же)
# ═══════════════════════════════════════════════════════════
if systemctl is-active --quiet bowsys 2>/dev/null; then
    sudo systemctl restart bowsys && echo "  ✅ local bowsys перезапущен"
fi

echo ""
echo "════════ ЛОКАЛЬНО ГОТОВО ════════"
echo ""
echo "Дальше — деплой на 192.168.2.61:"
echo ""
echo "  PROD_HOST=192.168.2.61 ./scripts/deploy.sh"
echo ""
echo "После деплоя на TV-клиенте (192.168.2.61 → /tv/1):"
echo "  1. F12 → Application → Service Workers → Unregister"
echo "  2. Storage → Clear site data"
echo "  3. Ctrl+Shift+R"
echo "  4. Console — не должно быть 'trim is not a function'"
echo ""
echo "Проверь с сервера что bundle действительно новый:"
echo "  curl -s http://192.168.2.61:3000/ | grep -oE 'index-[A-Za-z0-9_-]+\\.js'"
echo "  (должен быть хэш $NEW_HASH)"
