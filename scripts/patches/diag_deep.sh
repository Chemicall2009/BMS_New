#!/usr/bin/env bash
set -uo pipefail

HOST=192.168.2.61

echo "════════ 1. Миграция в state_manager на проде ════════"
ssh bowling@${HOST} "grep -nB2 -A3 '_migrate_players_name' /home/bowling/BoWSys/server/modules/state_manager.py" 2>&1

echo ""
echo "════════ 2. Snapshot — что в нём лежит ════════"
ssh bowling@${HOST} "ls -la /home/bowling/BoWSys/data/lanes_snapshot.json && echo '' && cat /home/bowling/BoWSys/data/lanes_snapshot.json | head -30" 2>&1

echo ""
echo "════════ 3. restore() — вызывается ли миграция? ════════"
ssh bowling@${HOST} "grep -nA 30 'def restore' /home/bowling/BoWSys/server/modules/state_manager.py | head -35" 2>&1

echo ""
echo "════════ 4. _persist / _persist_sync — что в проде ════════"
ssh bowling@${HOST} "grep -nA 10 'def _persist\\b\\|def _persist_sync' /home/bowling/BoWSys/server/modules/state_manager.py | head -30" 2>&1

echo ""
echo "════════ 5. record_roll — есть ли там await/timing ════════"
ssh bowling@${HOST} "grep -nA 40 'def record_roll' /home/bowling/BoWSys/server/modules/state_manager.py | head -50" 2>&1

echo ""
echo "════════ 6. manual_shot endpoint — что вызывает ════════"
ssh bowling@${HOST} "grep -nA 30 'manual_shot' /home/bowling/BoWSys/server/api/fastapi_app.py | head -40" 2>&1

echo ""
echo "════════ 7. _notify / broadcast — может тормозить ════════"
ssh bowling@${HOST} "grep -nA 15 'async def _notify\\|async def broadcast' /home/bowling/BoWSys/server/modules/shot_controller.py /home/bowling/BoWSys/server/api/ws_api.py 2>/dev/null | head -40" 2>&1

echo ""
echo "════════ 8. Свежие логи (последние 30 строк) ════════"
ssh bowling@${HOST} "journalctl -u bowsys -n 30 --no-pager | tail -15" 2>&1
