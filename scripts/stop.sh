#!/usr/bin/env bash
# Остановка BoWSys на этом ПК
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$(pwd)"

if systemctl list-unit-files 2>/dev/null | grep -q '^bowsys.service' && systemctl is-active --quiet bowsys.service; then
  systemctl stop bowsys.service
  echo "Остановлен systemd-сервис bowsys"
  exit 0
fi

if [ -f runtime/bowsys.pid ]; then
  PID=$(cat runtime/bowsys.pid)
  kill "$PID" 2>/dev/null || true
  rm -f runtime/bowsys.pid
  echo "Остановлен dev-процесс PID $PID"
else
  echo "Процесс не найден (ни systemd, ни PID-файла)"
fi
