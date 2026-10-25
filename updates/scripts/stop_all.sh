#!/bin/bash
# BoWSys Stop All Processes Script
echo "=== Stopping all BoWSys services ==="

# Stop python server
pkill -f "python3 -m server.main" || true
pkill -f "server.main" || true
pkill -f "uvicorn" || true

# Stop dev server if running outside systemd
pkill -f "tsx server/index.ts" || true

echo "All services stopped."
