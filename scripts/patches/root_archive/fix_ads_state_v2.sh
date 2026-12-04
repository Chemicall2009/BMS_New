#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

AP="src/modules/Admin/AdminPanel.tsx"
[[ -f "$AP" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/ads-state-v2-$TS"
mkdir -p "$BACKUP/src/modules/Admin"
cp "$AP" "$BACKUP/src/modules/Admin/"
echo "Backup → $BACKUP"

AP="$AP" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["AP"]); src = p.read_text()

# Уже есть?
if 'const [adsModalOpen' in src:
    print("  [skip] state уже есть")
    sys.exit(0)

# Точный anchor — первая useState в AdminPanel
anchor = 'const [adminSubTab, setAdminSubTab] = useState<AdminSection>(subTab ?? "lanes");'
if anchor not in src:
    print("  [FAIL] anchor не найден")
    # Показать все useState для диагностики
    print("  Все useState:")
    for i, line in enumerate(src.split('\n'), 1):
        if 'useState' in line and 'const [' in line:
            print(f"    {i}: {line.strip()[:80]}")
    sys.exit(2)

# Вставить после
insert = anchor + '\n  const [adsModalOpen, setAdsModalOpen] = useState(false);'
src = src.replace(anchor, insert, 1)
p.write_text(src)
print("  ✅ state добавлен после adminSubTab")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"; exit 1; }

echo ""
echo "── Verification ──"
echo -n "  useState для ads:  "; grep -c 'const \[adsModalOpen' "$AP"
echo -n "  usages (set):      "; grep -c 'setAdsModalOpen' "$AP"
echo -n "  render:            "; grep -c '<AdsPasteModal' "$AP"
echo -n "  button text:       "; grep -c 'Управление рекламой' "$AP"

echo ""
echo "── Контекст ──"
grep -nB1 -A1 'const \[adsModalOpen' "$AP"

# Build
echo ""
echo "── BUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"
    NEW_HASH=$(ls -t dist/assets/index-*.js | head -1 | sed 's|.*/index-||;s|\.js||')
    echo "  ✓ New hash: $NEW_HASH"
    rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -40 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"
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

echo ""
echo "════════ ГОТОВО ════════"
echo ""
echo "Дальше:"
echo "  PROD_HOST=192.168.2.62 ./scripts/deploy.sh"
