#!/bin/bash
cd /home/rog/BoWSys
echo "[STOP] Killing processes..."
pkill -9 -f "python3 -m server.main" 2>/dev/null && echo "  ✅ python" || echo "  ⚪ python not running"
pkill -9 -f "tsx server/index.ts"     2>/dev/null && echo "  ✅ tsx"    || echo "  ⚪ tsx not running"
pkill -9 -f "node.*vite"              2>/dev/null && echo "  ✅ vite"   || true
pkill -9 -f "npm run dev"             2>/dev/null && echo "  ✅ npm"    || true
sudo fuser -k 8888/udp 8000/tcp 3000/tcp 3001/tcp 2>/dev/null || true
sleep 2
ss -tlnp 2>/dev/null | grep -E ':8000|:3000|:3001' || echo "  [OK] TCP ports free"
sudo ss -ulnp 2>/dev/null | grep :8888 || echo "  [OK] :8888 free"
echo "[STOP] Done"
