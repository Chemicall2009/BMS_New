#!/usr/bin/env bash
# setup-power-sudoers.sh — разрешает BoWSys перезагрузку/выключение (для System Panel)
# Запуск: sudo ./scripts/setup-power-sudoers.sh [user]
set -euo pipefail
USER="${1:-bowling}"
FILE="/etc/sudoers.d/bowsys-power"

if [ "$EUID" -ne 0 ]; then echo "Run as root: sudo $0 [user]"; exit 1; fi

cat > "$FILE" <<EOF
# BoWSys — power control из админки (v5.9.2)
$USER ALL=(ALL) NOPASSWD: /usr/bin/systemctl restart bowsys.service
$USER ALL=(ALL) NOPASSWD: /usr/bin/systemctl reboot
$USER ALL=(ALL) NOPASSWD: /usr/bin/systemctl poweroff
EOF
chmod 0440 "$FILE"
echo "✓ $FILE создан"
echo "  Проверка: sudo -u $USER sudo -n systemctl show --property=Version bowsys.service"
