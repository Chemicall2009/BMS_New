#!/usr/bin/env bash
# Установка BoWSys на боевой ПК (Ubuntu).
# Запускать из /home/bowling/BoWSys:  sudo ./deploy/install.sh
set -euo pipefail
APP_DIR="${APP_DIR:-/home/bowling/BoWSys}"
USER_NAME="${USER_NAME:-bowling}"

echo "==> venv + зависимости"
cd "$APP_DIR"
if [ ! -d .venv ]; then
  python3 -m venv .venv
fi
.venv/bin/pip install --upgrade pip wheel >/dev/null
.venv/bin/pip install -r requirements.txt

echo "==> права"
chown -R "$USER_NAME:$USER_NAME" "$APP_DIR"

echo "==> systemd units"
install -m 644 deploy/bowsys.service /etc/systemd/system/bowsys.service
install -m 755 deploy/bowsys-watchdog.sh /usr/local/sbin/bowsys-watchdog
install -m 644 deploy/bowsys-watchdog.service /etc/systemd/system/bowsys-watchdog.service
install -m 644 deploy/bowsys-watchdog.timer /etc/systemd/system/bowsys-watchdog.timer
systemctl daemon-reload

echo "==> включение автозапуска"
systemctl enable --now bowsys.service
systemctl enable --now bowsys-watchdog.timer

sleep 3
echo "==> статус"
systemctl --no-pager --full status bowsys.service | head -20 || true
curl -fsS -m 5 http://127.0.0.1:3000/api/health && echo || echo "health check failed"
