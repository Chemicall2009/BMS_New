#!/usr/bin/env bash
# setup-time-sudoers.sh — одноразовая настройка для auto time-sync из админки.
# Запуск на prod под root: sudo ./scripts/setup-time-sudoers.sh [user]
set -euo pipefail

USER="${1:-bowling}"
FILE="/etc/sudoers.d/bowsys-time"

if [ "$EUID" -ne 0 ]; then
  echo "Run as root: sudo $0 [user]"
  exit 1
fi

if ! command -v timedatectl >/dev/null 2>&1; then
  echo "!! timedatectl не найден — система без systemd-timedated?"
  exit 1
fi

cat > "$FILE" <<EOF
# BoWSys — auto time-sync из админ-панели (v5.9.1)
# Разрешает $USER выполнять timedatectl без пароля
$USER ALL=(ALL) NOPASSWD: /usr/bin/timedatectl
EOF
chmod 0440 "$FILE"

echo "✓ Создано: $FILE"
echo "  Проверка: sudo -u $USER sudo -n timedatectl show --property=Timezone --value"
echo "  Ожидаемо: строка с таймзоной (Europe/Moscow, UTC, etc.)"
