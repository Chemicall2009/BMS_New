#!/bin/bash
cd /home/rog/BoWSys
source .venv/bin/activate 2>/dev/null

bash tools/control_panel/scripts/03_stop.sh >/dev/null 2>&1
mkdir -p runtime/logs logs

echo "[START] Launching dev.sh..."
nohup bash scripts/dev.sh > runtime/logs/dev.log 2>&1 &
echo $! > runtime/gui.pid
disown
sleep 8

CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 http://localhost:8000/api/health 2>/dev/null)
if [ "$CODE" = "200" ]; then
    echo "  ✅ Backend :8000 UP"
else
    echo "  ❌ Backend NOT responding ($CODE)"
    echo "  → tail -20 runtime/logs/dev.log:"
    tail -20 runtime/logs/dev.log
fi

FRONT=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 http://localhost:3001/ 2>/dev/null)
[ "$FRONT" = "200" ] && echo "  ✅ Front :3001 UP" || echo "  ⚠️ Front :3001 → $FRONT"
