#!/bin/bash
# BoWSys Development Script: Runs Python FastAPI Backend and Express/Vite Frontend
set -e

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )/.." && pwd )"
cd "$DIR"

mkdir -p runtime/logs

echo "=== Starting BoWSys in Development Mode ==="

# Trap to kill all background jobs on exit
trap 'kill $(jobs -p) 2>/dev/null || true' EXIT

echo "[1/2] Starting Python FastAPI Backend on :8000 and UDP :8888..."
python3 -m server.main &
BACKEND_PID=$!

echo "[2/2] Starting FrontDesk Express & Vite Server on :3000..."
npm run dev &
FRONTEND_PID=$!

wait
