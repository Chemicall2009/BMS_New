#!/bin/bash
cd /home/rog/BoWSys

G='\033[0;32m'; R='\033[0;31m'; Y='\033[0;33m'; B='\033[0;34m'; N='\033[0m'
ok() { echo -e "${G}  ✅ $*${N}"; }
warn() { echo -e "${Y}  ⚠️  $*${N}"; }

echo "=== ROLLBACK from backups ==="
echo ""

# Собрать список последних backup-*.tgz из $HOME
mapfile -t BACKUPS < <(ls -t "$HOME"/bowsys-*.tgz 2>/dev/null | head -10)

if [ ${#BACKUPS[@]} -eq 0 ]; then
    warn "Нет backup-*.tgz в $HOME"
    exit 1
fi

echo "  Доступные backup (последние 10):"
for i in "${!BACKUPS[@]}"; do
    echo "    $((i+1)). $(basename "${BACKUPS[$i]}") ($(du -h "${BACKUPS[$i]}" | cut -f1), $(stat -c%y "${BACKUPS[$i]}" | cut -d' ' -f1-2))"
done
echo ""

if [ ! -t 0 ]; then
    echo "  Non-interactive mode — открываю в терминале"
    exit 0
fi

read -p "  Выбери номер для отката (или Enter для отмены): " N
[ -z "$N" ] && { echo "  Отменено"; exit 0; }
N=$((N-1))

if [ "$N" -lt 0 ] || [ "$N" -ge ${#BACKUPS[@]} ]; then
    warn "Неверный номер"
    exit 1
fi

BK="${BACKUPS[$N]}"
echo ""
warn "Откатываю к: $(basename "$BK")"
read -p "  Подтверди (yes/no): " CONFIRM
[ "$CONFIRM" != "yes" ] && { echo "  Отменено"; exit 0; }

# KILL сначала
pkill -9 -f "python3 -m server.main" 2>/dev/null || true
pkill -9 -f "tsx server/index.ts" 2>/dev/null || true
sudo fuser -k 8888/udp 8000/tcp 3000/tcp 3001/tcp 2>/dev/null || true
sleep 2

# Распаковка
echo ""
echo "  Backup текущего..."
CUR_BK="$HOME/bowsys-rollback-$(date +%Y%m%d-%H%M%S).tgz"
tar czf "$CUR_BK" --exclude='./node_modules' --exclude='./.venv' \
    --exclude='./.git' --exclude='./runtime' --exclude='./logs' \
    --exclude='./updates' --exclude='./tools/control_panel' \
    -C /home/rog/BoWSys . 2>/dev/null || true
ok "current → $CUR_BK"

echo ""
echo "  Restore из $(basename "$BK")..."
tar xzf "$BK" -C /home/rog/BoWSys/ --exclude='./tools/control_panel'
ok "restored"

bash tools/control_panel/scripts/04_restart.sh
