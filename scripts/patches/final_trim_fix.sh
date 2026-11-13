#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

AP="src/modules/Admin/AdminPanel.tsx"
APP="src/App.tsx"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/final-trim-$TS"
mkdir -p "$BACKUP/src/modules/Admin" "$BACKUP/src"
cp "$AP" "$BACKUP/src/modules/Admin/"
cp "$APP" "$BACKUP/src/"
echo "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════
# 1. FIX AdminPanel:1554
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 1. AdminPanel:1554 ──"

AP="$AP" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["AP"]); src = p.read_text()
orig = src
fixes = 0

# Главный виновник
old = '{(p.name || "?").trim().slice(0, 2)}'
new = '{String(p.name ?? "?").trim().slice(0, 2)}'
if old in src:
    src = src.replace(old, new, 1)
    fixes += 1
    print(f"  [1] AdminPanel:1554 String(...).trim()")
else:
    if new in src:
        print(f"  [1] уже исправлено")
    else:
        print(f"  [FAIL] строка не найдена")

# Универсальная защита: все (X || Y).trim() в JSX
import re
pattern = r'\(\{?\s*([^(){}]*?)\s*\|\|\s*("(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\')\s*\)\.trim\(\)'
def wrap(m):
    global fixes
    inner = m.group(1).strip()
    fallback = m.group(2)
    fixes += 1
    return f'String({inner} ?? {fallback}).trim()'
src, n = re.subn(pattern, wrap, src)
if n > 0:
    print(f"  [2] универсальный wrap: {n}")

if src != orig:
    p.write_text(src)
    print(f"  [OK] {fixes} замен")
PY

# ═══════════════════════════════════════════════════════════
# 2. Build-marker в App.tsx (для проверки, что bundle реально новый)
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 2. Build-marker ──"
MARKER="BUILD-MARKER-v$(date +%Y%m%d-%H%M%S)"

APP="$APP" MARKER="$MARKER" python3 <<'PY'
import os, pathlib, re
p = pathlib.Path(os.environ["APP"]); src = p.read_text()
marker = os.environ["MARKER"]

# Удалить старые маркеры
src = re.sub(r'/\* __BUILD_MARKER__ \*/[^\n]*\n', '', src)

# Добавить в начало
insert = f'/* __BUILD_MARKER__ */ console.log("[BoWSys] {marker}");\n'
if src.startswith('import'):
    src = insert + src
else:
    src = insert + src

p.write_text(src)
print(f"  [OK] marker: {marker}")
PY

# ═══════════════════════════════════════════════════════════
# 3. Verification — что фикс в source
# ═══════════════════════════════════════════════════════════
echo ""
echo "── Verification ──"
echo -n "  AdminPanel String(p.name:  "; grep -c 'String(p.name' "$AP" || true
echo -n "  AdminPanel остатки (X||Y).trim(): "
if grep -qE '\(\{?[^)]*\|\|[^)]*\)\.trim\(\)' "$AP"; then
    echo "❌ ЕСТЬ"
    grep -nE '\(\{?[^)]*\|\|[^)]*\)\.trim\(\)' "$AP"
else
    echo "0 ✓"
fi

# ═══════════════════════════════════════════════════════════
# 4. CLEAN rebuild — удалить ВСЁ
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 4. CLEAN dist + caches ──"
rm -rf dist/ node_modules/.vite node_modules/.cache .vite .cache 2>/dev/null
echo "  ✓ Removed dist/, node_modules/.vite, node_modules/.cache"

# ═══════════════════════════════════════════════════════════
# 5. Rebuild
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 5. REBUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -8 "$BUILD_LOG"
    NEW_HASH=$(ls -t dist/assets/index-*.js | head -1 | sed 's|.*/index-||;s|\.js||')
    NEW_SIZE=$(wc -c < "dist/assets/index-$NEW_HASH.js")
    echo ""
    echo "  ✓ New hash: $NEW_HASH"
    echo "  ✓ Size:     $NEW_SIZE bytes"
    rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -50 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"
    cp "$BACKUP/src/App.tsx" "$APP"
    exit 1
fi

# ═══════════════════════════════════════════════════════════
# 6. Verify build-marker в bundle
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 6. Проверка маркера в bundle ──"
NEW_JS="dist/assets/index-$NEW_HASH.js"
if grep -q "$MARKER" "$NEW_JS"; then
    echo "  ✅ MARKER НАЙДЕН в bundle — сборка РЕАЛЬНО новая"
else
    echo "  ❌ MARKER НЕ НАЙДЕН — сборка старый bundle (bug!)"
    echo "  Ищем что-то похожее:"
    grep -oE 'BUILD-MARKER[^"]*' "$NEW_JS" | head -3 || true
fi

# ═══════════════════════════════════════════════════════════
# 7. SW bump
# ═══════════════════════════════════════════════════════════
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'\nSW: {m.group(0)} -> {new}')
"

echo ""
echo "════════ ЛОКАЛЬНО ГОТОВО ════════"
echo "  Bundle: $NEW_HASH"
echo "  Size:   $NEW_SIZE"
echo ""
echo "Дальше — деплой:"
echo "  PROD_HOST=192.168.2.61 ./scripts/deploy.sh"
echo ""
echo "После деплоя — проверь:"
echo "  curl -s http://192.168.2.61:3000/ | grep -oE 'index-[A-Za-z0-9_-]+\\.js'"
echo "  Ожидаемо: index-$NEW_HASH.js"
echo ""
echo "На клиенте ОБЯЗАТЕЛЬНО:"
echo "  F12 → Application → Service Workers → Unregister"
echo "  Storage → Clear site data"
echo "  Ctrl+Shift+R"
