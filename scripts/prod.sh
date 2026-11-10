#!/usr/bin/env bash
# Управление боевым сервером BoWSys
# Использование: ./scripts/prod.sh start|stop|restart|status|logs|health
set -euo pipefail
PROD_HOST="${PROD_HOST:-192.168.2.62}"
PROD_USER="${PROD_USER:-bowling}"
PROD_PASS="${PROD_PASS:-2404}"
SSH_OPTS=(-o StrictHostKeyChecking=no -o ConnectTimeout=8)
if command -v sshpass >/dev/null && [ -n "$PROD_PASS" ]; then
  SSH=(sshpass -p "$PROD_PASS" ssh "${SSH_OPTS[@]}" "$PROD_USER@$PROD_HOST")
else
  SSH=(ssh "${SSH_OPTS[@]}" "$PROD_USER@$PROD_HOST")
fi

case "${1:-status}" in
  start|stop|restart)
    "${SSH[@]}" "echo '$PROD_PASS' | sudo -S systemctl $1 bowsys.service && systemctl is-active bowsys.service"
    ;;
  status)
    "${SSH[@]}" 'systemctl --no-pager --full status bowsys.service | head -20'
    ;;
  logs)
    "${SSH[@]}" 'journalctl -u bowsys.service -n 80 --no-pager -f'
    ;;
  health)
    curl -fsS -m 5 "http://$PROD_HOST:3000/api/health" && echo
    ;;
  *)
    echo "Использование: $0 start|stop|restart|status|logs|health"; exit 1
    ;;
esac
