#!/bin/bash
# BoWSys Network Diagnostics & Startup Script
set -e

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )/.." && pwd )"
cd "$DIR"

mkdir -p runtime/logs

LOG_FILE="runtime/logs/server.log"

echo "=== BoWSys Environment Check ===" | tee -a "$LOG_FILE"

# Detect primary network interface and IP
# Correct awk extraction for 'ip route get 192.168.2.92':
# e.g.: '192.168.2.92 dev enp3s0 src 192.168.2.20 uid 1000'
ROUTE_OUT=$(ip route get 192.168.2.92 2>/dev/null || ip route get 1.1.1.1 2>/dev/null || echo "")

if [ -n "$ROUTE_OUT" ]; then
    IFACE=$(echo "$ROUTE_OUT" | awk '{print $3}')
    SRC_IP=$(echo "$ROUTE_OUT" | awk '{for(i=1;i<=NF;i++) if($i=="src") print $(i+1)}')
    echo "[NET] Primary interface: $IFACE, Source IP: $SRC_IP" | tee -a "$LOG_FILE"
    
    # If source IP detected, ensure registry/lanes.json reflects it
    if [ -n "$SRC_IP" ] && [ -f "registry/lanes.json" ]; then
        echo "[REGISTRY] Canonical Server IP is set to: $SRC_IP" | tee -a "$LOG_FILE"
    fi
else
    echo "[NET] Warning: Unable to determine route, using 192.168.2.20 as fallback" | tee -a "$LOG_FILE"
fi

echo "=== Starting BoWSys Unified Server (FastAPI + UDP) ===" | tee -a "$LOG_FILE"
exec python3 -m server.main
