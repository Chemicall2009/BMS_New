#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

EQ="src/modules/Equipment"
WIZ="$EQ/CalibrationWizard.tsx"
EP="$EQ/EquipmentPanel.tsx"

[[ -f "$WIZ" ]] || fail "$WIZ not found — запусти исходный скрипт"
[[ -f "$EP" ]] || fail "$EP not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/fix-wiz-$TS"
mkdir -p "$BACKUP/src/modules/Equipment"
cp "$EP" "$BACKUP/src/modules/Equipment/"
log "Backup → $BACKUP"

EP="$EP" python3 <<'PY'
import os, pathlib, sys, re
p = pathlib.Path(os.environ["EP"]); src = p.read_text()
orig = src

# 1. Import (если не добавлен)
if 'import { CalibrationWizard }' not in src:
    anchor = 'import { CameraCalibrationModal } from "./CameraCalibrationModal";'
    if anchor in src:
        src = src.replace(anchor, anchor + '\nimport { CalibrationWizard } from "./CalibrationWizard";', 1)
        print("  [1] import added after CameraCalibrationModal")
    else:
        m = re.search(r'^import\s+', src, re.MULTILINE)
        src = src[:m.start()] + 'import { CalibrationWizard } from "./CalibrationWizard";\n' + src[m.start():]
        print("  [1] import prepended")
else:
    print("  [1] skip (import present)")

# 2. State — после activeSubTab (надёжный якорь)
if 'wizardOpen' not in src:
    m = re.search(r'(const\s+\[activeSubTab[^;]+;)', src)
    if not m:
        print("  [2] FAIL: activeSubTab regex"); sys.exit(2)
    insert = (
        '\n  const [wizardOpen, setWizardOpen] = React.useState(false);'
        '\n  const [wizardLane, setWizardLane] = React.useState<number>(1);\n'
    )
    src = src[:m.end()] + insert + src[m.end():]
    print("  [2] state added after activeSubTab")
else:
    print("  [2] skip (state present)")

# 3. Кнопка — внутрь overview content (первый <div> после `activeSubTab === "overview" && (`)
if 'Мастер калибровки' not in src:
    m = re.search(
        r'(\{activeSubTab\s*===\s*["\']overview["\']\s*&&\s*\(\s*<div[^>]*>)',
        src
    )
    if m:
        insert_pos = m.end()
        btn = (
            '\n          <div className="mb-4">'
            '\n            <button'
            '\n              onClick={() => { setWizardLane(1); setWizardOpen(true); }}'
            '\n              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-emerald-600/20"'
            '\n              title="Пошаговый мастер: камера → кегли → эталоны → тест → грабли → FBox"'
            '\n            >'
            '\n              🎯 Мастер калибровки'
            '\n            </button>'
            '\n          </div>'
        )
        src = src[:insert_pos] + btn + src[insert_pos:]
        print("  [3] button added inside overview content")
    else:
        print("  [3] WARN: не нашёл `{activeSubTab === \"overview\" && (<div...>` — кнопку добавь вручную")
else:
    print("  [3] skip (button present)")

# 4. Render — перед последним </div>, закрывающим root return
if 'wizardOpen &&' not in src:
    # Найти return EquipmentPanel и последний </div> после него
    ret_m = re.search(r'(export\s+const\s+EquipmentPanel[^{]*\{.*?return\s*\()', src, re.DOTALL)
    if ret_m:
        last_div = src.rfind('</div>', ret_m.end())
        if last_div > 0:
            insert = (
                '\n\n      {wizardOpen && ('
                '\n        <CalibrationWizard'
                '\n          onClose={() => setWizardOpen(false)}'
                '\n          initialLane={wizardLane}'
                '\n        />'
                '\n      )}'
            )
            src = src[:last_div] + insert + src[last_div:]
            print("  [4] render added before last </div> of EquipmentPanel return")
        else:
            print("  [4] WARN: не нашёл </div> после return — добавь render вручную")
    else:
        print("  [4] WARN: не нашёл return EquipmentPanel")
else:
    print("  [4] skip (render present)")

if src != orig:
    p.write_text(src)
else:
    print("  [skip] no changes")

PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Equipment/EquipmentPanel.tsx" "$EP"; fail "Python patch failed"; }

echo ""
echo "── Verification ──"
echo -n "  CalibrationWizard import:   "; grep -c 'import { CalibrationWizard }' "$EP" || true
echo -n "  wizardOpen state:           "; grep -c 'wizardOpen' "$EP" || true
echo -n "  Button «Мастер калибровки»: "; grep -c 'Мастер калибровки' "$EP" || true
echo -n "  <CalibrationWizard render:  "; grep -c '<CalibrationWizard' "$EP" || true

echo ""
log "Building..."
if npx vite build 2>&1 | tail -8; then
    log "[OK] build OK"
else
    log "[FAIL] build — rolling back"
    cp "$BACKUP/src/modules/Equipment/EquipmentPanel.tsx" "$EP"
    fail "Build failed"
fi
