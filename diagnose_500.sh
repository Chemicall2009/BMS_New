#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log() { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }

echo "═══════════ 1. СТАТУС СЕРВИСА ═══════════"
systemctl status bowsys --no-pager -n 0 2>&1 | head -10

echo ""
echo "═══════════ 2. ПОСЛЕДНИЕ 60 СТРОК JOURNAL ═══════════"
journalctl -u bowsys -n 60 --no-pager 2>&1 | tail -60

echo ""
echo "═══════════ 3. ИМПОРТ main.py ═══════════"
.venv/bin/python3 -c "import server.main" 2>&1 | head -40 || echo "  FAIL: import failed"

echo ""
echo "═══════════ 4. ИМПОРТ fastapi_app ═══════════"
.venv/bin/python3 -c "from server.api.fastapi_app import create_app; print('OK')" 2>&1 | head -40

echo ""
echo "═══════════ 5. ЧТО ЛЕЖИТ ВОКРУГ _run_preflight (1550-1620) ═══════════"
sed -n '1550,1620p' server/api/fastapi_app.py | nl -ba -v1550

echo ""
echo "═══════════ 6. Все переменные, использованные в _run_preflight ═══════════"
awk '/async def _run_preflight/,/^async def [a-z]/' server/api/fastapi_app.py | grep -oE '\b(state_mgr|settings_mgr|camera_client|udp_sender|registry_mgr|logger|asyncio|ws_hub)\b' | sort -u

echo ""
echo "═══════════ 7. Все переменные, объявленные в create_app (def get_*) ═══════════"
grep -nE '^\s*(state_mgr|settings_mgr|settings_manager|camera_client|udp_sender|registry_mgr|ws_hub)\s*[:=]' server/api/fastapi_app.py | head -20

echo ""
echo "═══════════ 8. CURL /api/health ═══════════"
curl -s -o /dev/null -w "HTTP %{http_code}\n" http://127.0.0.1:3000/api/health
curl -s http://127.0.0.1:3000/api/health | head -c 300
echo ""

echo ""
echo "═══════════ 9. CURL /admin ═══════════"
curl -s -o /dev/null -w "HTTP %{http_code}\n" http://127.0.0.1:3000/admin
curl -s http://127.0.0.1:3000/admin | head -c 500
echo ""

echo ""
echo "═══════════ 10. dist/index.html существует? ═══════════"
ls -la dist/index.html 2>&1
echo ""
head -5 dist/index.html 2>&1
