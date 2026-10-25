#!/bin/bash
PORT=""
for p in 3001 3000; do
    C=$(curl -s -o /dev/null -w "%{http_code}" --max-time 1 "http://localhost:$p/" 2>/dev/null)
    [ "$C" = "200" ] && PORT=$p && break
done
[ -z "$PORT" ] && { echo "[ERROR] Frontend not running"; exit 1; }
echo "[OPEN] http://localhost:$PORT/"
xdg-open "http://localhost:$PORT/" 2>/dev/null &
