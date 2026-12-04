#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

AP="src/modules/Admin/AdminPanel.tsx"
[[ -f "$AP" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/ads-state-$TS"
mkdir -p "$BACKUP/src/modules/Admin"
cp "$AP" "$BACKUP/src/modules/Admin/"
echo "Backup → $BACKUP"

echo "── Диагностика ДО ──"
echo -n "  adsModalOpen usages:  "; grep -c 'adsModalOpen' "$AP"
echo -n "  useState для ads:     "; grep -c 'const \[adsModalOpen' "$AP"
echo ""

AP="$AP" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["AP"]); src = p.read_text()

# Уже есть?
if re.search(r'const\s+\[adsModalOpen', src):
    print("  [skip] state уже объявлен")
    sys.exit(0)

# Найти компонент AdminPanel
m_panel = re.search(r'(export\s+const\s+AdminPanel\s*=\s*\([^)]*\)\s*(?::\s*[^=]+)?=>\s*\{)', src)
if not m_panel:
    print("  [FAIL] AdminPanel не найден"); sys.exit(2)
panel_start = m_panel.end()

# Найти первый существующий useState ВНУТРИ AdminPanel (от panel_start до следующего top-level def)
next_top = re.search(r'\n(?:export\s+|function\s+|const\s+\w+\s*=\s*\()', src[panel_start:])
if next_top:
    panel_end = panel_start + next_top.start()
else:
    panel_end = len(src)

panel_body = src[panel_start:panel_end]

# Ищем useState
m_use = re.search(r'(const\s+\[\w+,\s*\w+\]\s*=\s*(?:React\.)?useState[^;]+;)', panel_body)
if m_use:
    insert_pos = panel_start + m_use.end()
    insert = '\n  const [adsModalOpen, setAdsModalOpen] = React.useState(false);'
    src = src[:insert_pos] + insert + src[insert_pos:]
    print(f"  ✅ state добавлен после первого useState в AdminPanel (позиция {insert_pos})")
else:
    # Fallback: вставить сразу после { panel body
    insert = '\n  const [adsModalOpen, setAdsModalOpen] = React.useState(false);\n'
    src = src[:panel_start] + insert + src[panel_start:]
    print(f"  ✅ state добавлен в начало AdminPanel")

p.write_text(src)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"; exit 1; }

echo ""
echo "── Диагностика ПОСЛЕ ──"
echo -n "  adsModalOpen usages:  "; grep -c 'adsModalOpen' "$AP"
echo -n "  useState для ads:     "; grep -c 'const \[adsModalOpen' "$AP"
echo ""
echo "── Где объявлен ──"
grep -n 'const \[adsModalOpen' "$AP"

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
