#!/usr/bin/env bash
# Запуск BoWSys на этом ПК (systemd, иначе — dev-процесс в фоне)
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$(pwd)"

if curl -fsS -m 2 http://127.0.0.1:3000/api/health >/dev/null 2>&1; then
  echo "BoWSys уже запущен: http://127.0.0.1:3000"
  exit 0
fi

if systemctl list-unit-files 2>/dev/null | grep -q '^bowsys.service'; then
  systemctl start bowsys.service
  echo "Запущен systemd-сервис bowsys"
else
  mkdir -p runtime/logs
  nohup "$ROOT/.venv/bin/python3" -m server.main > runtime/logs/dev-start.log 2>&1 &
  echo $! > runtime/bowsys.pid
  echo "Запущен dev-процесс PID $(cat runtime/bowsys.pid) (лог runtime/logs/dev-start.log)"
fi

sleep 3
curl -fsS -m 5 http://127.0.0.1:3000/api/health && echo || { echo "Не поднялся, смотрите лог"; exit 1; }
