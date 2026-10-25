#!/bin/bash
set -e
cd /home/rog/BoWSys
source .venv/bin/activate 2>/dev/null
TS=$(date +%s)

echo "=== CAMERA AUTH FIX ==="
cp server/config.yaml "server/config.yaml.bak-$TS"

python3 - <<'PY'
import yaml
p = 'server/config.yaml'
c = yaml.safe_load(open(p)) or {}
cam = c.setdefault('camera', {})

# Креды в корне
cam['username'] = 'bow'
cam['password'] = '2404'
cam['auth_type'] = 'digest'
cam['enabled'] = True
if cam.get('mode') not in ('mock', 'classic'):
    cam['mode'] = 'mock'

# Креды в lane1 (главное!)
lanes = cam.setdefault('lanes', {})
lane1 = lanes.setdefault('1', {})
lane1['url'] = lane1.get('url') or 'http://192.168.2.133/axis-cgi/jpg/image.cgi'
lane1['username'] = 'bow'
lane1['password'] = '2404'
lane1['auth_type'] = 'digest'
lane1['verify_ssl'] = False
lane1['enabled'] = True

yaml.dump(c, open(p, 'w'), allow_unicode=True, sort_keys=False)
print(f"  camera.mode={cam['mode']}")
print(f"  camera.username={cam['username']}")
print(f"  camera.lanes[1].url={lane1['url']}")
print(f"  camera.lanes[1].username={lane1['username']}")
print("  ✅ креды восстановлены в корне + lanes[1]")
PY

echo ""
echo "Тест камеры напрямую:"
curl -s -o /tmp/cam_auth_test.jpg -w "  HTTP %{http_code}, %{size_download}b\n" \
    --digest -u bow:2404 --max-time 5 \
    http://192.168.2.133/axis-cgi/jpg/image.cgi 2>/dev/null || echo "  (камера недоступна)"

file /tmp/cam_auth_test.jpg 2>/dev/null | head -1

echo ""
echo "→ Нажми «Рестарт»"
