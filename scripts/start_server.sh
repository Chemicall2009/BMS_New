#!/bin/bash
# BoWSys Server Startup Script
set -e

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )/.." && pwd )"
cd "$DIR"

echo "=== Starting BoWSys Central Server ==="
python3 -m server.main
