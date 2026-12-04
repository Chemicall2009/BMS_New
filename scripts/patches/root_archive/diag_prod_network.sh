#!/usr/bin/env bash
set -uo pipefail
HOST=192.168.2.61

echo "═══ 1. Интерфейсы PROD ═══"
ssh bowling@$HOST 'ip -br a' 2>&1 | sed 's/^/   /'
echo ""

echo "═══ 2. Маршруты ═══"
ssh bowling@$HOST 'ip route' 2>&1 | sed 's/^/   /'
echo ""

echo "═══ 3. ARP-таблица (полная) ═══"
ssh bowling@$HOST 'ip neigh show' 2>&1 | sed 's/^/   /'
echo ""

echo "═══ 4. Gateway (.1) — PROD в сети? ═══"
ssh bowling@$HOST 'ping -c 3 -W 2 192.168.2.1 2>&1 | tail -4' 2>&1 | sed 's/^/   /'
echo ""

echo "═══ 5. PROD сам себя пингует (.61) ═══"
ssh bowling@$HOST 'ping -c 2 -W 2 192.168.2.61 2>&1 | tail -3' 2>&1 | sed 's/^/   /'
echo ""

echo "═══ 6. Кто вообще живой в LAN (nmap / ping sweep) ═══"
ssh bowling@$HOST 'for ip in $(seq 1 254); do ping -c 1 -W 1 192.168.2.$ip >/dev/null 2>&1 & done; wait; ip neigh show | grep -v FAILED | grep REACHABLE' 2>&1 | sed 's/^/   /'
echo ""

echo "═══ 7. Switch/роутер: MAC FBox в таблице? ═══"
ssh bowling@$HOST 'arp -an | grep -iE "8440e3|d8:cb:b0" ' 2>&1 | sed 's/^/   /' || echo "   (не в ARP)"
echo ""

echo "═══ 8. FBox .51 точный ping с PROD ═══"
ssh bowling@$HOST 'ping -c 5 -W 2 192.168.2.51 2>&1' 2>&1 | sed 's/^/   /'
echo ""

echo "═══ 9. UDP 8890 с PROD (PING FBox) ═══"
ssh bowling@$HOST 'python3 - <<PY
import socket
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.settimeout(3.0)
s.bind(("", 0))
try:
    s.sendto(b"PING", ("192.168.2.51", 8890))
    print("sent PING")
    d, a = s.recvfrom(1024)
    print(f"reply from {a}: {d!r}")
except socket.timeout:
    print("timeout — FBox не отвечает")
finally:
    s.close()
PY' 2>&1 | sed 's/^/   /'
echo ""

echo "═══ 10. Журнал PROD: когда последний раз видели FBox? ═══"
ssh bowling@$HOST 'journalctl -u bowsys --since "6 hours ago" --no-pager 2>/dev/null | grep -E "HB:lane1|REGISTRY.*fbox_lane1|fbox.*offline|UDPListener.*error" | tail -10' 2>&1 | sed 's/^/   /'
