#!/bin/bash
# Single entry point. Python spawned by server/index.ts.
set -e
cd "$(dirname "${BASH_SOURCE[0]}")/.."
mkdir -p runtime/logs logs
echo "=== BoWSys: npm run dev (Python spawned by Express) ==="
exec npm run dev
