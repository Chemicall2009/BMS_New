#!/bin/bash
set -e
cd /home/rog/BoWSys
source .venv/bin/activate 2>/dev/null
TS=$(date +%s)

echo "=== APPLY Network Plan to Configs ==="
echo ""

# Backup
for f in server/config.yaml registry/lanes.json display/display.ino; do
    [ -f "$f" ] && cp "$f" "$f.bak-$TS"
done
echo "  ✅ Backup (.bak-$TS)"
echo ""

python3 - <<'PY'
import yaml, json, re, os

net = yaml.safe_load(open('tools/control_panel/network.yaml')) or {}

# 1. config.yaml — обновить camera.lanes
cfg_path = 'server/config.yaml'
cfg = yaml.safe_load(open(cfg_path)) or {}
camera = cfg.setdefault('camera', {})
lanes = camera.setdefault('lanes', {})

for lane_id in net.get('lanes', {}):
    nl = net['lanes'][lane_id]
    cl = lanes.setdefault(lane_id, {})
    cam_ip = nl.get('camera_ip', '')
    if cam_ip:
        cl['url'] = f'http://{cam_ip}/axis-cgi/jpg/image.cgi'
    # Креды
    if not cl.get('username'):
        cl['username'] = 'bow'
    if not cl.get('password'):
        cl['password'] = '2404'
    if not cl.get('auth_type'):
        cl['auth_type'] = 'digest'
    cl['enabled'] = True

yaml.dump(cfg, open(cfg_path, 'w'), allow_unicode=True, sort_keys=False)
print(f"  ✅ config.yaml: camera.lanes обновлён")

# 2. registry/lanes.json
reg_path = 'registry/lanes.json'
reg = json.load(open(reg_path)) if os.path.exists(reg_path) else {'lanes': {}}
if 'lanes' not in reg:
    reg['lanes'] = {}

for lane_id in net.get('lanes', {}):
    nl = net['lanes'][lane_id]
    rl = reg['lanes'].setdefault(lane_id, {})
    if nl.get('fbox_ip'):    rl['fbox_ip'] = nl['fbox_ip']
    if nl.get('camera_ip'):  rl['camera_ip'] = nl['camera_ip']
    if nl.get('display_ip'): rl['display_ip'] = nl['display_ip']
    rl['display_url'] = f"http://bowsys.lan:3000/tv?lane={lane_id}"
    if 'theme' not in rl:
        rl['theme'] = 'modern-dark'

# server ip
server_ip = net.get('server', {}).get('ip', '192.168.2.20')
reg.setdefault('server', {})['ip'] = server_ip

json.dump(reg, open(reg_path, 'w'), indent=2, ensure_ascii=False)
print(f"  ✅ registry/lanes.json: обновлён")

# 3. display.ino — SERVER_IP
ino_path = 'display/display.ino'
if os.path.exists(ino_path):
    src = open(ino_path).read()
    # const char* SERVER_IP = "...";
    src = re.sub(
        r'(const char\*\s+SERVER_IP\s*=\s*")[^"]*(")',
        rf'\g<1>{server_ip}\g<2>',
        src
    )
    open(ino_path, 'w').write(src)
    print(f"  ✅ display.ino: SERVER_IP → {server_ip}")

print()
print("  Итоговые назначения:")
for lane_id in sorted(net.get('lanes', {}).keys()):
    nl = net['lanes'][lane_id]
    print(f"    Lane {lane_id}: fbox={nl.get('fbox_ip')}, camera={nl.get('camera_ip')}, display={nl.get('display_ip')}")
print(f"    Server: {server_ip}")
PY

echo ""
echo "  ⚠️ ВАЖНО: если server IP изменился —"
echo "    SSH к этой машине перейдёт на новый IP"
echo "    FrontDesk/TV должны подключаться к новому IP"
echo ""
echo "  → Нажми «🔁 Рестарт» для применения"
