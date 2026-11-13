#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

EP="src/modules/Equipment/EquipmentPanel.tsx"
[[ -f "$EP" ]] || { echo "no $EP"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/fab-$TS"
mkdir -p "$BACKUP/src/modules/Equipment"
cp "$EP" "$BACKUP/src/modules/Equipment/"
echo "Backup → $BACKUP"

EP="$EP" python3 <<'PY'
import os, pathlib, sys, re
p = pathlib.Path(os.environ["EP"]); src = p.read_text()

if 'fixed bottom-6 right-6' in src or 'Мастер калибровки' in src:
    print("  [skip] FAB уже есть"); sys.exit(0)

# 1. Найти начало EquipmentPanel
m = re.search(r'export\s+const\s+EquipmentPanel[^{]*\{', src)
if not m: print("  [FAIL] EquipmentPanel not found"); sys.exit(2)

# 2. Найти начало return (
ret_m = re.search(r'return\s*\(', src[m.end():])
if not ret_m: print("  [FAIL] return ( not found"); sys.exit(3)
ret_pos = m.end() + ret_m.end()

# 3. Найти ПЕРВЫЙ return (не последний — но чтобы не залезть в другой компонент,
#    ограничим область поиска от ret_pos до следующего `export const` или конца)
next_export = src.find('\nexport const', ret_pos)
limit = next_export if next_export > 0 else len(src)

# 4. Найти последний </div> в этой области
last_div = src.rfind('</div>', ret_pos, limit)
if last_div <= 0: print("  [FAIL] last </div> not found"); sys.exit(4)

fab = '''
      {!wizardOpen && (
        <button
          onClick={() => { setWizardLane(1); setWizardOpen(true); }}
          className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-2xl shadow-emerald-600/40 hover:scale-105 transition"
          title="Пошаговый мастер: камера → кегли → эталоны → тест → грабли → FBox"
        >
          🎯 Мастер калибровки
        </button>
      )}
'''

src = src[:last_div] + fab + src[last_div:]
p.write_text(src)
print("  [OK] FAB добавлен")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Equipment/EquipmentPanel.tsx" "$EP"; exit 1; }

echo ""
echo "── Verification ──"
echo -n "  import:          "; grep -c 'import { CalibrationWizard }' "$EP" || true
echo -n "  wizardOpen:      "; grep -c 'wizardOpen' "$EP" || true
echo -n "  <CalibrationWizard: "; grep -c '<CalibrationWizard' "$EP" || true
echo -n "  FAB button:      "; grep -c 'fixed bottom-6 right-6' "$EP" || true

echo ""
echo "Bumping SW cache..."
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'  {m.group(0)} -> {new}')
"

echo ""
echo "Building..."
if npx vite build 2>&1 | tail -6; then
    echo "[OK] build OK"
else
    cp "$BACKUP/src/modules/Equipment/EquipmentPanel.tsx" "$EP"
    echo "[FAIL] build — rolled back"; exit 1
fi
