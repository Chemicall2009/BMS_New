#!/bin/bash
set -e
cd /home/rog/BoWSys
source .venv/bin/activate 2>/dev/null
TS=$(date +%s)

echo "=== UPDATE ESP WiFi credentials ==="
echo ""

eval $(python3 - <<'PY'
import yaml
c = yaml.safe_load(open('tools/control_panel/network.yaml')) or {}
w = c.get('wifi', {})
print(f'WIFI_SSID="{w.get("ssid","")}"')
print(f'WIFI_PASS="{w.get("password","")}"')
PY
)

echo "  SSID: $WIFI_SSID"
echo "  PASS: ${WIFI_PASS:0:2}***"
echo ""

# 1. fbox32/secrets.h
SECRETS="fbox32/secrets.h"
if [ -f "$SECRETS" ]; then
    cp "$SECRETS" "$SECRETS.bak-$TS"
    python3 - <<PY
import re
p = "$SECRETS"
src = open(p).read()
src = re.sub(r'#define\s+WIFI_SSID\s+.*', f'#define WIFI_SSID "{"""$WIFI_SSID"""}"', src)
src = re.sub(r'#define\s+WIFI_PASS\s+.*', f'#define WIFI_PASS "{"""$WIFI_PASS"""}"', src)
open(p, 'w').write(src)
print("  ✅ fbox32/secrets.h обновлён")
PY
else
    echo "  ⚪ fbox32/secrets.h не найден"
fi

# 2. display/display.ino
DISP="display/display.ino"
if [ -f "$DISP" ]; then
    cp "$DISP" "$DISP.bak-$TS"
    python3 - <<PY
import re
p = "$DISP"
src = open(p).read()
src = re.sub(r'const char\*\s+WIFI_SSID\s*=\s*"[^"]*"',
             f'const char* WIFI_SSID = "{"""$WIFI_SSID"""}"', src)
src = re.sub(r'const char\*\s+WIFI_PASS\s*=\s*"[^"]*"',
             f'const char* WIFI_PASS = "{"""$WIFI_PASS"""}"', src)
open(p, 'w').write(src)
print("  ✅ display/display.ino обновлён")
PY
else
    echo "  ⚪ display/display.ino не найден"
fi

echo ""
echo "  ⚠️ Прошивки требуют перепрошивки:"
echo "    - FBox32: через Arduino IDE или OTA"
echo "    - Display: через Arduino IDE"
echo ""
echo "  Сервер (CachyOS) — WiFi через NetworkManager:"
nmcli -t -f NAME,TYPE,DEVICE connection show --active 2>/dev/null | grep -i wifi | head -3 || echo "    (nmcli недоступен)"
