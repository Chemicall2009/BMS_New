#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)

# ═══════════════════════════════════════════════════════════════════════════
# 1. GIT COMMIT
# ═══════════════════════════════════════════════════════════════════════════
log "Staging git changes..."
git add -A

if git diff-index --quiet HEAD --; then
    log "[skip] Nothing to commit, working tree clean."
else
    log "Committing to git..."
    git commit -m "feat: stable state - Russian memes, 6-7 easter egg, 6 idle concepts, post-game themes, themed overlays" || fail "git commit failed"
    log "[OK] Changes committed."
fi

# ═══════════════════════════════════════════════════════════════════════════
# 2. FILE BACKUP (TAR.GZ)
# ═══════════════════════════════════════════════════════════════════════════
BACKUP_DIR="$ROOT/backups"
mkdir -p "$BACKUP_DIR"

ARCHIVE_NAME="BoWSys-stable-$TS.tar.gz"
ARCHIVE_PATH="$BACKUP_DIR/$ARCHIVE_NAME"

log "Creating full backup archive: $ARCHIVE_PATH"
log "(This may take a few seconds, packing src, server, data, dist, etc.)"

# Исключаем тяжелые и ненужные папки для бэкапа
tar -czf "$ARCHIVE_PATH" \
    --exclude='node_modules' \
    --exclude='.venv' \
    --exclude='.git' \
    --exclude='_patch_backups' \
    --exclude='backups' \
    --exclude='*.map' \
    -C "$ROOT/.." "$(basename "$ROOT")"

if [ $? -eq 0 ]; then
    SIZE=$(du -h "$ARCHIVE_PATH" | cut -f1)
    log "[OK] Backup created successfully ($SIZE)"
else
    fail "Failed to create backup archive"
fi

# ═══════════════════════════════════════════════════════════════════════════
# 3. SUMMARY
# ═══════════════════════════════════════════════════════════════════════════
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo " DONE. Рабочее состояние зафиксировано."
echo ""
echo " 📦 Архив с бэкапом: $ARCHIVE_PATH"
echo " 📝 Последний коммит: $(git log -1 --pretty=format:'%h - %s (%cr)')"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo " Рекомендуется скачать этот архив (например, через scp или FileZilla)"
echo " на локальный компьютер или внешний диск, чтобы иметь резервную копию."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
