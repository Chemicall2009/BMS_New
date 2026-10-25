#!/bin/bash
# BoWSys Update from A2 — auto-detect updates/ folder, whitelist, dry-run default
set -e
cd /home/rog/BoWSys

APPLY=0
for arg in "$@"; do
    [ "$arg" = "--apply" ] && APPLY=1
done

G='\033[0;32m'; R='\033[0;31m'; Y='\033[0;33m'; B='\033[0;34m'; N='\033[0m'
ok() { echo -e "${G}  ✅ $*${N}"; }
warn() { echo -e "${Y}  ⚠️  $*${N}"; }
err() { echo -e "${R}  ❌ $*${N}"; }

echo "=============================================="
echo "  UPDATE FROM A2"
echo "  Mode: $([ "$APPLY" = "1" ] && echo APPLY || echo 'DRY-RUN (use --apply)')"
echo "=============================================="

# 1. Определить источник
SOURCE=""
for candidate in "updates" "/home/rog/incoming/bowsys" "/tmp/bowsys-update"; do
    [ -d "$candidate/server" ] && SOURCE="$candidate" && break
done
if [ -z "$SOURCE" ]; then
    err "Не найден каталог с обновлениями"
    echo "  Искал: updates/, /home/rog/incoming/bowsys, /tmp/bowsys-update"
    echo "  → Скопируй файлы от A2 в updates/ и повтори"
    exit 1
fi
echo "  Source: $SOURCE"

# 2. Whitelist — только код проекта
WHITELIST=(
    "server/" "src/" "tools/" "tests/" "docs/"
    "frontend/" "frontdesk/" "display/" "vision/" "scripts/"
    "package.json" "package-lock.json" "requirements.txt"
    "vite.config.ts" "tsconfig.json" "pytest.ini"
    "calibrate.py" "metadata.json" "README.md"
    "MIGRATION_PLAN.md" "index.html"
)

# 3. Blacklist — НЕ трогаем никогда
EXCL=(
    "--exclude=__pycache__/" "--exclude=*.pyc" "--exclude=*.dist-info/"
    "--exclude=.venv/" "--exclude=node_modules/" "--exclude=.git/"
    "--exclude=runtime/" "--exclude=logs/" "--exclude=backup*/"
    "--exclude=*.bak-*" "--exclude=*.bak"
    "--exclude=bowling.db" "--exclude=data/"
    "--exclude=registry/registry.json"
    "--exclude=server/config.yaml"
    "--exclude=server/secrets.h"
    "--exclude=server/config.yaml.bak*"
    "--exclude=.env" "--exclude=.pytest_cache/" "--exclude=updates/"
)

INCLUDES=()
for item in "${WHITELIST[@]}"; do
    [ -e "$SOURCE/$item" ] && INCLUDES+=("$item")
done

if [ ${#INCLUDES[@]} -eq 0 ]; then
    err "В $SOURCE нет ни одного файла из whitelist"
    exit 1
fi

echo "  Files (${#INCLUDES[@]}):"
for i in "${INCLUDES[@]}"; do
    [ -d "$SOURCE/$i" ] && echo "    📁 $i" || echo "    📄 $i"
done
echo ""

# 4. Diff
echo "=== DIFF (что изменится) ==="
RSYNC_ARGS=(-a --delete --itemize-changes "${EXCL[@]}")
[ "$APPLY" = "0" ] && RSYNC_ARGS+=(-n)

rsync "${RSYNC_ARGS[@]}" "${INCLUDES[@]/#/$SOURCE/}" /home/rog/BoWSys/ 2>&1 | \
    grep -E "^[<>ch*.]" | head -100

CHANGES=$(rsync "${RSYNC_ARGS[@]}" "${INCLUDES[@]/#/$SOURCE/}" /home/rog/BoWSys/ 2>&1 | \
    grep -cE "^[<>ch*.]" || echo 0)
echo ""
echo "  Total changes: $CHANGES files"
echo ""

if [ "$APPLY" = "0" ]; then
    echo "=============================================="
    echo "  DRY-RUN. Ничего не изменено."
    echo "  Для применения:"
    echo "    bash tools/control_panel/scripts/01_update.sh --apply"
    echo "=============================================="
    exit 0
fi

# 5. Backup + apply
echo "[APPLY] Backup..."
BK="$HOME/bowsys-backup-$(date +%Y%m%d-%H%M%S).tgz"
tar czf "$BK" \
    --exclude='./node_modules' --exclude='./.venv' --exclude='./.git' \
    --exclude='./runtime' --exclude='./logs' --exclude='./updates' \
    --exclude='./backup*' --exclude='./tools/control_panel' \
    -C /home/rog/BoWSys . 2>/dev/null || true
ok "backup: $(du -h "$BK" | cut -f1) → $BK"

echo ""
echo "[APPLY] Syncing..."
rsync -a --delete --itemize-changes "${EXCL[@]}" \
    "${INCLUDES[@]/#/$SOURCE/}" /home/rog/BoWSys/ 2>&1 | \
    grep -E "^[<>ch*.]" | head -40

ok "sync done"

# 6. Проверка deps в корне (A2-артефакт)
ROOT_DEPS=0
for d in fastapi pydantic starlette uvicorn yaml cv2 numpy pytest; do
    [ -d "$d" ] && ROOT_DEPS=$((ROOT_DEPS+1))
done
[ -d server/lib ] && ROOT_DEPS=$((ROOT_DEPS+1))

if [ "$ROOT_DEPS" -gt 0 ]; then
    warn "Найдено $ROOT_DEPS артефактов deps в корне — автоматически чищу"
    bash tools/control_panel/scripts/21_fix_deps_root.sh
fi

echo ""
echo "[APPLY] Restart..."
bash tools/control_panel/scripts/04_restart.sh

echo ""
ok "UPDATE COMPLETE"
