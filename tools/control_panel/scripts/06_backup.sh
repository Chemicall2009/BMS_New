#!/bin/bash
cd /home/rog/BoWSys
TS=$(date +%Y%m%d-%H%M%S)
BK="$HOME/bowsys-manual-backup-$TS.tgz"

echo "[BACKUP] Creating $BK ..."
tar czf "$BK" \
    --exclude='./node_modules' --exclude='./.venv' --exclude='./.git' \
    --exclude='./runtime' --exclude='./logs' --exclude='./backup*' \
    -C /home/rog/BoWSys .
echo "  ✅ $(du -h "$BK" | cut -f1) → $BK"

if [ -d /mnt/bowsys-backup ]; then
    mkdir -p /mnt/bowsys-backup/manual
    rsync -a server/config.yaml registry/ data/*.json /mnt/bowsys-backup/manual/ 2>/dev/null
    echo "  ✅ copied → /mnt/bowsys-backup/manual/"
else
    echo "  ⚪ /mnt/bowsys-backup not mounted (no USB-SSD)"
fi
