#!/bin/bash
cd /home/rog/BoWSys
echo "[CAMERA] fetching snapshot..."
curl -s --max-time 8 "http://localhost:8000/api/camera/1/snapshot" | python3 -c "
import json, sys, base64
try:
    d = json.load(sys.stdin)
    img = d.get('image')
    if not img:
        print('  ❌ no image'); sys.exit(1)
    b64 = img.split(',', 1)[-1] if ',' in img else img
    raw = base64.b64decode(b64)
    open('/tmp/camera_lane1.jpg', 'wb').write(raw)
    print(f\"  ✅ saved /tmp/camera_lane1.jpg ({len(raw)} bytes)\")
    print(f\"  is_live={d.get('is_live')}, source={d.get('source')}\")
except Exception as e:
    print(f'  ERROR: {e}'); sys.exit(1)
"
[ -f /tmp/camera_lane1.jpg ] && xdg-open /tmp/camera_lane1.jpg 2>/dev/null &
