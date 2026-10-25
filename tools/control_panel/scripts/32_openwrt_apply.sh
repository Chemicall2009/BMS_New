#!/bin/bash
cd /home/rog/BoWSys
source .venv/bin/activate 2>/dev/null
NET="tools/control_panel/network.yaml"

if ! command -v sshpass &>/dev/null; then
    echo "  ❌ sshpass не установлен"
    echo "  → sudo pacman -S sshpass"
    exit 1
fi

echo "=== APPLY OpenWRT static DHCP ==="
echo ""

# Читаем конфиг
eval $(python3 - <<'PY'
import yaml
c = yaml.safe_load(open('tools/control_panel/network.yaml')) or {}
o = c.get('openwrt', {})
print(f'OWRT_HOST="{o.get("host","192.168.2.1")}"')
print(f'OWRT_USER="{o.get("user","root")}"')
print(f'OWRT_PASS="{o.get("password","")}"')
PY
)

echo "  Host: $OWRT_HOST"
echo "  User: $OWRT_USER"
echo ""

# Собираем блок static leases
LEASES=$(python3 - <<'PY'
import yaml
c = yaml.safe_load(open('tools/control_panel/network.yaml')) or {}
lanes = c.get('lanes', {})
devices = c.get('devices', {})

out = []
for lane_id in sorted(lanes.keys()):
    l = lanes[lane_id]
    for kind in ('fbox', 'camera', 'display'):
        key = f'{kind}_lane{lane_id}'
        dev = devices.get(key, {})
        mac = dev.get('mac', '').strip()
        if not mac:
            continue
        ip = l.get(f'{kind}_ip', '')
        if not ip:
            continue
        name = f'{kind}-lane{lane_id}'
        out.append(f"""config host
    option name '{name}'
    option mac '{mac}'
    option ip '{ip}'""")

print('\n'.join(out))
PY
)

if [ -z "$LEASES" ]; then
    echo "  ⚠️ Нет MAC-адресов в network.yaml → devices"
    echo "  → Сначала 🔍 Scan LAN → заполни mac: в network.yaml"
    exit 1
fi

echo "  Статические DHCP-резервации:"
echo "$LEASES" | grep -E "option (name|ip)" | sed 's/^/    /'
echo ""

# Backup remote config
echo "  → Backup /etc/config/dhcp..."
sshpass -p "$OWRT_PASS" ssh -o StrictHostKeyChecking=no -o ConnectTimeout=5 \
    "$OWRT_USER@$OWRT_HOST" "cp /etc/config/dhcp /etc/config/dhcp.bak-\$(date +%s)" \
    || { echo "  ❌ SSH не работает. Проверь host/user/pass в network.yaml"; exit 1; }
echo "  ✅ Backup создан"
echo ""

# Замена блока BoWSys-lanes
echo "  → Замена блока BoWSys-lanes в /etc/config/dhcp..."
sshpass -p "$OWRT_PASS" ssh -o StrictHostKeyChecking=no "$OWRT_USER@$OWRT_HOST" << EOF
# Удалить старый блок
sed -i '/# BoWSys-lanes-start/,/# BoWSys-lanes-end/d' /etc/config/dhcp

# Добавить новый
cat >> /etc/config/dhcp << 'DHCPEOF'

# BoWSys-lanes-start
$LEASES
# BoWSys-lanes-end
DHCPEOF

# Проверка и reload
uci commit dhcp
/etc/init.d/dnsmasq restart
echo '  ✅ DHCP reloaded'
EOF

if [ $? -eq 0 ]; then
    echo ""
    echo "  ✅ OpenWRT обновлён"
    echo ""
    echo "  Дальше:"
    echo "    1. Устройства получат новые IP при следующем DHCP renew (reboot или ~30 мин)"
    echo "    2. Для быстрого применения — перезагрузи FBox/Camera/Display"
    echo "    3. Затем нажми «🌍 Apply to Configs» → обновить config.yaml"
else
    echo "  ❌ Ошибка при применении на OpenWRT"
fi
