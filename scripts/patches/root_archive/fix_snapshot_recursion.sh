#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

SM="server/modules/state_manager.py"

# ─── Откат из бэкапа v5 ───
LATEST=$(ls -dt _patch_backups/preflight-v5-*/ 2>/dev/null | head -1)
[[ -d "$LATEST" ]] || { echo "no backup"; exit 1; }
cp "$LATEST/server/modules/state_manager.py" "$SM"
echo "✓ Restored state_manager.py from $LATEST"

python3 -m py_compile "$SM" && echo "✓ syntax OK" || { echo "❌ backup broken"; exit 1; }

# ─── Диагностика: где _strip_last_game ───
echo ""
echo "── Контекст _persist_sync (line 55-80) ──"
grep -n '_persist_sync\|_strip_last_game' "$SM" | head -5
LINE=$(grep -n 'def _persist_sync' "$SM" | head -1 | cut -d: -f1)
[[ -n "$LINE" ]] && sed -n "${LINE},$((LINE+25))p" "$SM"
