#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

FA="server/api/fastapi_app.py"
SM="server/modules/state_manager.py"
DS="scripts/deploy.sh"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/prod-fix-$TS"
mkdir -p "$BACKUP/server/api" "$BACKUP/server/modules" "$BACKUP/scripts"
cp "$FA" "$BACKUP/server/api/"
cp "$SM" "$BACKUP/server/modules/"
cp "$DS" "$BACKUP/scripts/"
echo "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════
# 1. FIX: fastapi_app.py — нормализовать players → List[str]
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 1. fastapi_app.py: normalize players ──"

FA="$FA" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["FA"]); src = p.read_text()
orig = src

# Найти блок:
# players = payload.get("players", ["Игрок 1"])
# duration = payload.get("duration", 60)
old_block = '''        players = payload.get("players", ["Игрок 1"])
        duration = payload.get("duration", 60)'''

new_block = '''        # ★ Нормализация players: payload может содержать Dict или str
        raw_players = payload.get("players", ["Игрок 1"])
        if not isinstance(raw_players, list):
            raw_players = [raw_players]
        players = []
        for p in raw_players:
            if isinstance(p, dict):
                players.append(str(p.get("name") or "Игрок"))
            elif p is None:
                players.append("Игрок")
            else:
                players.append(str(p))
        duration = payload.get("duration", 60)'''

if old_block in src:
    src = src.replace(old_block, new_block, 1)
    print("  [OK] players normalization added")
elif 'raw_players = payload.get("players"' in src:
    print("  [skip] already normalized")
else:
    print("  [FAIL] anchor block not found")
    sys.exit(2)

if src != orig:
    p.write_text(src)
PY

python3 -m py_compile "$FA" && echo "  ✅ fastapi_app.py syntax OK" || { cp "$BACKUP/server/api/fastapi_app.py" "$FA"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 2. FIX: state_manager.restore() — миграция старых dict-name
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 2. state_manager: migrate old dict-name players ──"

SM="$SM" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["SM"]); src = p.read_text()
orig = src

if '_migrate_players_name' in src:
    print("  [skip] migration already exists")
    sys.exit(0)

# Найти метод restore или __init__ где загружается snapshot
# Проще — добавить вызов migration после загрузки + сам метод

# Найти первое место где players итерируется при restore
# Сначала — добавить метод в класс
# Найти `def restore(self):` или `def _load_snapshot(self):`
m = re.search(r'(\n\s+def restore\(self[^)]*\):\s*\n)', src)
if not m:
    m = re.search(r'(\n\s+def _load_snapshot\(self[^)]*\):\s*\n)', src)
if not m:
    m = re.search(r'(\n\s+def __init__\(self[^)]*\):\s*\n)', src)

if not m:
    print("  [FAIL] cannot find restore/load method")
    sys.exit(2)

indent = m.group(0).split('def')[0]  # whitespace before def
# Метод для вставки перед restore
migrate_method = f'''
{indent}def _migrate_players_name(self):
{indent}    """Одноразовая миграция: name = dict → name = str."""
{indent}    fixed = 0
{indent}    for lane_id, lane in (self.lanes or {{}}).items():
{indent}        if not isinstance(lane, dict):
{indent}            continue
{indent}        for p in lane.get("players", []) or []:
{indent}            if not isinstance(p, dict):
{indent}                continue
{indent}            n = p.get("name")
{indent}            if isinstance(n, dict):
{indent}                p["name"] = str(n.get("name") or "Игрок")
{indent}                fixed += 1
{indent}            elif n is not None and not isinstance(n, str):
{indent}                p["name"] = str(n)
{indent}                fixed += 1
{indent}    if fixed > 0:
{indent}        import logging as _log
{indent}        _log.getLogger(__name__).info("[migrate] fixed %d players name", fixed)
{indent}        try:
{indent}            self._persist()
{indent}        except Exception:
{indent}            pass
{indent}    return fixed

'''

src = src[:m.start()] + migrate_method + src[m.start():]
print("  [1] _migrate_players_name() method added")

# Найти где вызывается restore() в __init__
# После self.lanes = ... и restore()
# Проще — найти последнюю строку __init__ и добавить вызов
m_init = re.search(r'(\n\s+def __init__\(self[^)]*\):\s*\n(?:[^\n]*\n)+?)(\s+)(def [a-z_]+\(self)', src)
if m_init:
    # Найти последнюю строку перед следующим def
    init_body = m_init.group(1)
    init_end = m_init.start(1) + len(init_body)
    # Вставить вызов в конец init_body
    src = src[:init_end] + m_init.group(2) + 'self._migrate_players_name()\n' + src[init_end:]
    print("  [2] migration call added to __init__")
else:
    # Альтернатива: вставить вызов вручную — найдём restore()
    print("  [WARN] not auto-injected, migration method exists but not called")

if src != orig:
    p.write_text(src)
PY

python3 -m py_compile "$SM" && echo "  ✅ state_manager.py syntax OK" || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 3. FIX: deploy.sh — удалять старые bundle на проде
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 3. deploy.sh: cleanup old bundles ──"

DS="$DS" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["DS"]); src = p.read_text()
orig = src

if 'rm -rf "$PROD_DIR/dist/assets"' in src:
    print("  [skip] cleanup already exists")
    sys.exit(0)

# Найти блок rsync и вставить перед ним: cleanup dist/assets на проде
anchor = '# ── 4. RSYNC — код перезаписывается, данные сохраняются ────────────'
if anchor in src:
    cleanup = '''# ── 3.5. Очистка старых bundle на prod (без --delete) ──────────────
echo "==> Очистка старых bundle на prod"
"${SSH[@]}" "
  rm -rf '$PROD_DIR/dist/assets' 2>/dev/null || true
  mkdir -p '$PROD_DIR/dist/assets'
  echo '   ✓ Старые assets удалены'
"

'''
    src = src.replace(anchor, cleanup + anchor, 1)
    print("  [OK] cleanup added before rsync")
else:
    print("  [WARN] rsync anchor not found")
    sys.exit(0)

if src != orig:
    p.write_text(src)
PY

echo ""
echo "── Verify ──"
echo -n "  fastapi players normalized: "; grep -c 'raw_players' "$FA" || true
echo -n "  state_manager migration:    "; grep -c '_migrate_players_name' "$SM" || true
echo -n "  deploy cleanup:             "; grep -c 'rm -rf.*dist/assets' "$DS" || true

# ═══════════════════════════════════════════════════════════
# 4. Build
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 4. Build ──"
rm -rf dist/ node_modules/.vite .vite 2>/dev/null
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    NEW_HASH=$(ls -t dist/assets/index-*.js | head -1 | sed 's|.*/index-||;s|\.js||')
    echo "  ✓ New hash: $NEW_HASH"
    tail -3 "$BUILD_LOG"
    rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -50 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/server/api/fastapi_app.py" "$FA"
    cp "$BACKUP/server/modules/state_manager.py" "$SM"
    cp "$BACKUP/scripts/deploy.sh" "$DS"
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

# ═══════════════════════════════════════════════════════════
# 5. Diagnostic of manual_shot (на проде)
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 5. Диагностика manual_shot на проде ──"
ssh bowling@192.168.2.61 "
  echo '── _persist_sync (первые 30 строк) ──'
  grep -nA 30 'def _persist_sync' /home/bowling/BoWSys/server/modules/state_manager.py | head -35
  echo ''
  echo '── _persist_worker ──'
  grep -nA 15 'def _persist_worker' /home/bowling/BoWSys/server/modules/state_manager.py | head -20
  echo ''
  echo '── record_roll (первые 30 строк) ──'
  grep -nA 30 'def record_roll' /home/bowling/BoWSys/server/modules/state_manager.py | head -35
" 2>&1 | head -100

echo ""
echo "════════ ГОТОВО ════════"
echo "Дальше:"
echo "  PROD_HOST=192.168.2.61 ./scripts/deploy.sh"
echo ""
echo "После деплоя — очистить старый snapshot:"
echo "  ssh bowling@192.168.2.61 'rm /home/bowling/BoWSys/data/lanes_snapshot.json'"
echo "  (или перезапустить игры на всех дорожках)"
