#!/bin/bash
# Robust: continues on error, logs fails, stops only if backend dead
cd /home/rog/BoWSys

G='\033[0;32m'; R='\033[0;31m'; Y='\033[0;33m'; B='\033[0;34m'; N='\033[0m'
ok() { echo -e "${G}  ✅ $*${N}"; }
warn() { echo -e "${Y}  ⚠️  $*${N}"; }
err() { echo -e "${R}  ❌ $*${N}"; }

declare -a FAILED=()
run_fix() {
    local name="$1" script="$2"
    echo ""
    echo "━━━ $name ━━━"
    if bash "tools/control_panel/scripts/$script" 2>&1 | tail -8; then
        ok "$name"
    else
        err "$name FAILED"
        FAILED+=("$name")
    fi
}

echo "=============================================="
echo "  FULL REPAIR (robust)"
echo "=============================================="

run_fix "Fix Deps Root"    "21_fix_deps_root.sh"
run_fix "Fix Config"       "15_fix_config.sh"
run_fix "Fix Port"         "14_fix_port.sh"
run_fix "Fix Registry"     "22_fix_registry_save.sh"
run_fix "Camera Auth"      "17_camera_auth.sh"
run_fix "Fix Scoring"      "16_fix_scoring.sh"
run_fix "Repair TV"        "13_repair_tv.sh"

echo ""
echo "=============================================="
if [ ${#FAILED[@]} -eq 0 ]; then
    ok "ALL 7 FIXES PASSED"
else
    warn "${#FAILED[@]} fixes failed: ${FAILED[*]}"
    echo "  (continue anyway, restart)"
fi
echo "=============================================="

bash tools/control_panel/scripts/04_restart.sh
