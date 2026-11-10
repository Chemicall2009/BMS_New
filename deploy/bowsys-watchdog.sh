#!/usr/bin/env bash
# Watchdog: проверяет /api/health и перезапускает bowsys после 3 подряд неудач.
set -u
URL="http://127.0.0.1:3000/api/health"
STATE="/run/bowsys-watchdog.fails"
MAX_FAILS=3

if curl -fsS -m 8 "$URL" >/dev/null 2>&1; then
  echo 0 > "$STATE" 2>/dev/null || true
  exit 0
fi

fails=$(cat "$STATE" 2>/dev/null || echo 0)
fails=$((fails + 1))
echo "$fails" > "$STATE" 2>/dev/null || true
logger -t bowsys-watchdog "health failed ($fails/$MAX_FAILS)"

if [ "$fails" -ge "$MAX_FAILS" ]; then
  logger -t bowsys-watchdog "restarting bowsys.service"
  systemctl restart bowsys.service
  echo 0 > "$STATE" 2>/dev/null || true
fi
