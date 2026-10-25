#!/bin/bash
cd /home/rog/BoWSys

G='\033[0;32m'; B='\033[0;34m'; N='\033[0m'
ok() { echo -e "${G}  ✅ $*${N}"; }

echo "=== SAVE STATE (before A2 update) ==="
echo ""

TS=$(date +%Y%m%d-%H%M%S)
BK="$HOME/bowsys-manual-$TS.tgz"

tar czf "$BK" \
    --exclude='./node_modules' --exclude='./.venv' --exclude='./.git' \
    --exclude='./runtime' --exclude='./logs' --exclude='./updates' \
    --exclude='./backup*' --exclude='./tools/control_panel' \
    -C /home/rog/BoWSys .

ok "snapshot: $(du -h "$BK" | cut -f1) → $BK"
echo ""
echo "  При следующей поломке: «⏮️ Rollback» → выбрать этот backup"
