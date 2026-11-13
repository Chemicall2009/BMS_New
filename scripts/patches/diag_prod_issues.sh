#!/usr/bin/env bash
set -uo pipefail

echo "════════ 1. ЛОКАЛЬНО: что передаётся в start_game ════════"
cd /home/rog/BoWSys

echo "── fastapi_app.py /api/lanes/{id}/start ──"
grep -nA 30 'app.post("/api/lanes/{lane_id}/start")\|async def.*lane.*start' server/api/fastapi_app.py | head -40

echo ""
echo "── state_manager.start_game сигнатура ──"
grep -nA 15 'def start_game' server/modules/state_manager.py | head -20

echo ""
echo "════════ 2. ПРОД: fsync в persistence.py ════════"
ssh bowling@192.168.2.61 "grep -n 'fsync' /home/bowling/BoWSys/server/modules/persistence.py" 2>&1 | head -10

echo ""
echo "════════ 3. ПРОД: state_manager — str(name) есть? ════════"
ssh bowling@192.168.2.61 "grep -n 'str(name)\|start_game' /home/bowling/BoWSys/server/modules/state_manager.py | head -10" 2>&1

echo ""
echo "════════ 4. ПРОД: тайминг fsync на файле ════════"
ssh bowling@192.168.2.61 "
  cd /home/bowling/BoWSys
  echo 'persistence.py версия:'
  ls -la server/modules/persistence.py
  echo ''
  echo 'state_manager.py:'
  ls -la server/modules/state_manager.py
  echo ''
  echo 'dist bundle:'
  ls -la dist/assets/index-*.js
" 2>&1
