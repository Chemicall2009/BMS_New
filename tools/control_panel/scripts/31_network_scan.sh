#!/bin/bash
cd /home/rog/BoWSys

echo "=== SCAN LAN 192.168.2.0/24 ==="
echo ""

IFACE=$(ip route | awk '/default/ {print $5; exit}')
SUBNET=$(ip -4 addr show "$IFACE" 2>/dev/null | awk '/inet /{print $2}' | head -1)
echo "  Interface: $IFACE"
echo "  Subnet:    $SUBNET"
echo ""

if command -v arp-scan &>/dev/null; then
    echo "  → arp-scan..."
    sudo arp-scan --interface="$IFACE" --localnet 2>/dev/null | grep -E "^192\.168\.2\."
elif command -v nmap &>/dev/null; then
    echo "  → nmap -sn..."
    sudo nmap -sn 192.168.2.0/24 -oG - 2>/dev/null | grep -E "Host: 192\.168\.2\."
else
    echo "  → ping sweep + ip neigh (нет arp-scan/nmap)"
    for i in $(seq 1 254); do ping -c1 -W1 "192.168.2.$i" &>/dev/null & done
    wait
    echo ""
    echo "  --- ip neigh ---"
    ip neigh | grep "192.168.2." | grep -v FAILED | sort -t. -k4 -n
fi

echo ""
echo "=== INFO ==="
echo "  Установить arp-scan: sudo pacman -S arp-scan"
echo "  Установить nmap:     sudo pacman -S nmap"
echo ""
echo "  → MAC-адреса из вывода — впиши в network.yaml → devices:"
