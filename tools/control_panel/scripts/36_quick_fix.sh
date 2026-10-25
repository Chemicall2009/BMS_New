#!/bin/bash
# Quick fix: deps_root + config + port + registry + restart
# This fixes 80% of A2 breakages in ~60 sec
set -e
cd /home/rog/BoWSys

G='\033[0;32m'; R='\033[0;31m'; Y='\033[0;33m'; B='\033[0;34m'; N='\033[0m'
ok() { echo -e "${G}  ✅ $*${N}"; }
warn() { echo -e "${Y}  ⚠️  $*${N}"; }

echo "=============================================="
echo "  QUICK FIX (80% A2 breakages, ~60 sec)"
echo "=============================================="

echo ""
echo "[1/5] Fix deps in root..."
bash tools/control_panel/scripts/21_fix_deps_root.sh 2>&1 | tail -5

echo ""
echo "[2/5] Fix config (yaml + main.py)..."
bash tools/control_panel/scripts/15_fix_config.sh 2>&1 | tail -5

echo ""
echo "[3/5] Fix port (8000)..."
bash tools/control_panel/scripts/14_fix_port.sh 2>&1 | tail -5

echo ""
echo "[4/5] Fix registry save..."
bash tools/control_panel/scripts/22_fix_registry_save.sh 2>&1 | tail -5

echo ""
echo "[5/5] Restart..."
bash tools/control_panel/scripts/04_restart.sh

echo ""
echo "=============================================="
ok "QUICK FIX DONE"
echo "=============================================="
echo "  → Нажми «🔬 Full Diagnose» для проверки"
