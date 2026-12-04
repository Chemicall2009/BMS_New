#!/usr/bin/env bash
set -uo pipefail
FBOX=192.168.2.51
HOST=192.168.2.61

echo "═══ 1. Ping FBox $FBOX ═══"
ping -c 3 -W 2 "$FBOX" 2>&1 | tail -4
echo ""

echo "═══ 2. UDP 8890 до FBox (PING/PONG) ═══"
python3 - <<PY
import socket, time
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.settimeout(3.0)
s.bind(("", 0))
try:
    s.sendto(b"PING", ("$FBOX", 8890))
    print(f"   sent PING → $FBOX:8890")
    data, addr = s.recvfrom(1024)
    print(f"   ✅ ответ от {addr}: {data!r}")
except socket.timeout:
    print(f"   ❌ timeout — FBox не отвечает на UDP")
except Exception as e:
    print(f"   ❌ {type(e).__name__}: {e}")
finally:
    s.close()
PY
echo ""

echo "═══ 3. Registry: FBox devices ═══"
ssh bowling@$HOST 'cat /home/bowling/BoWSys/registry/registry.json' 2>/dev/null | python3 -m json.tool 2>/dev/null || echo "   (не удалось)"
echo ""

echo "═══ 4. Все FBox IP из registry ═══"
ssh bowling@$HOST 'python3 -c "import json; d=json.load(open(\"/home/bowling/BoWSys/registry/registry.json\")); [print(k, v.get(\"ip\"), v.get(\"status\"), v.get(\"last_seen\")) for k,v in d.items()]"' 2>&1 | sed 's/^/   /'
echo ""

echo "═══ 5. FBox HB за последний час ═══"
ssh bowling@$HOST 'journalctl -u bowsys --since "1 hour ago" --no-pager 2>/dev/null | grep -E "HB:|heartbeat|2nd=" | tail -10' 2>&1 | sed 's/^/   /'
echo ""

echo "═══ 6. UDP send/receive в логах ═══"
ssh bowling@$HOST 'journalctl -u bowsys --since "10 minutes ago" --no-pager 2>/dev/null | grep -E "UDP→|UDPListener" | tail -15' 2>&1 | sed 's/^/   /'
echo ""

echo "═══ 7. arp — FBox в таблице? ═══"
ssh bowling@$HOST 'ip neigh show 2>/dev/null | grep -E "192.168.2.51|192.168.2.9[0-9]"' 2>&1 | sed 's/^/   /'
echo ""

echo "═══ 8. LAN scan (какие FBox вообще онлайн) ═══"
ssh bowling@$HOST 'for ip in 51 52 53 54 95 96 97 98; do ping -c 1 -W 1 192.168.2.$ip >/dev/null 2>&1 && echo "   192.168.2.$ip — UP"; done' 2>&1
echo ""

echo "═══ 9. Settings: preflight / skipPowerOn ═══"
ssh bowling@$HOST 'curl -s http://127.0.0.1:3000/api/settings' 2>/dev/null | python3 -c "
import sys, json
gs = json.load(sys.stdin).get('gameSettings', {})
for k in ['preflightEnabled','rakeControlEnabled','skipPowerOnIfAlreadyOn','pulseCycleMs','pulseHalfCycleMs']:
    print(f'   {k}: {gs.get(k)}')
" 2>/dev/null || echo "   (не удалось)"
