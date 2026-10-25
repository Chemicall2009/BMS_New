#!/bin/bash
cd /home/rog/BoWSys
for L in runtime/logs/dev.log logs/dev.log runtime/logs/server.log; do
    if [ -f "$L" ]; then
        echo "=== $L (last 60 lines) ==="
        tail -60 "$L"
        echo ""
        echo "Follow live: tail -f $L"
        exit 0
    fi
done
echo "no log found"
