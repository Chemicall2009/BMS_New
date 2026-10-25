#!/bin/bash
cd /home/rog/BoWSys
source .venv/bin/activate 2>/dev/null

echo "=== VERIFY Network Plan ==="
echo ""

python3 - <<'PY' > /tmp/_ips.txt
import yaml
c = yaml.safe_load(open('tools/control_panel/network.yaml')) or {}
print(c.get('server', {}).get('ip', ''))
print(c.get('openwrt', {}).get('host', ''))
for lane_id in sorted(c.get('lanes', {}).keys()):
    nl = c['lanes'][lane_id]
    for k in ('fbox_ip', 'camera_ip', 'display_ip'):
        if nl.get(k):
            print(nl[k])
PY

echo "  Ping всех запланированных IP:"
echo ""

OK=0; FAIL=0
while IFS= read -r ip; do
    [ -z "$ip" ] && continue
    if ping -c1 -W1 "$ip" &>/dev/null; then
        echo "    ✅ $ip"
        OK=$((OK+1))
    else
        echo "    ❌ $ip (offline/не настроен)"
        FAIL=$((FAIL+1))
    fi
done < /tmp/_ips.txt

echo ""
echo "  Итого: $OK online, $FAIL offline"
echo ""
echo "  Если много offline — проверь:"
echo "    1. Устройства в той же подсети (ip route)"
echo "    2. OpenWRT применил DHCP (📡 Apply OpenWRT)"
echo "    3. Устройства перезагружены (получат новый IP)"
echo "    4. Firewall (ufw/iptables) не блокирует ICMP"
