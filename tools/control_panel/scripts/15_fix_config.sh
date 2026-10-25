#!/bin/bash
set -e
cd /home/rog/BoWSys
source .venv/bin/activate 2>/dev/null
TS=$(date +%s)

G='\033[0;32m'; R='\033[0;31m'; Y='\033[0;33m'; N='\033[0m'
ok() { echo -e "${G}  ✅ $*${N}"; }
warn() { echo -e "${Y}  ⚠️  $*${N}"; }

echo "=== FIX CONFIG (config.yaml + main.py yaml + showcase=off) ==="

# Backup
for f in server/main.py server/api/fastapi_app.py server/config.yaml; do
    [ -f "$f" ] && cp "$f" "$f.bak-$TS"
done

# 1. Восстановить config.yaml
if [ ! -f server/config.yaml ]; then
    if [ -f server/config.json ]; then
        warn "config.yaml отсутствует — конвертирую из config.json"
        python3 -c "import json, yaml; yaml.dump(json.load(open('server/config.json')), open('server/config.yaml','w'), allow_unicode=True, sort_keys=False)"
        mv server/config.json "server/config.json.bak-$TS"
        ok "config.yaml создан из config.json"
    else
        BK=$(ls -t server/config.yaml.bak-* 2>/dev/null | head -1)
        [ -n "$BK" ] && cp "$BK" server/config.yaml && ok "восстановлен из $BK" || { echo "FATAL"; exit 1; }
    fi
else
    ok "config.yaml существует"
fi

# Удалить config.json (A2-артефакт)
if [ -f server/config.json ]; then
    mv server/config.json "server/config.json.bak-$TS"
    ok "config.json → .bak"
fi

# 2. main.py: json → yaml
python3 - <<'PY'
p = 'server/main.py'
src = open(p).read()
orig = src

if 'import yaml' not in src:
    if 'import json\n' in src:
        src = src.replace('import json\n', 'import json\nimport yaml\n', 1)
    else:
        lines = src.split('\n')
        for i, l in enumerate(lines):
            if l.startswith('import ') or l.startswith('from '):
                lines.insert(i, 'import yaml')
                break
        src = '\n'.join(lines)

src = src.replace('config_path: str = "server/config.json"', 'config_path: str = "server/config.yaml"')
src = src.replace("config_path: str = 'server/config.json'", "config_path: str = 'server/config.yaml'")
src = src.replace('return json.load(f) or {}', 'return yaml.safe_load(f) or {}')
src = src.replace('return json.load(f)', 'return yaml.safe_load(f)')

if src != orig:
    open(p, 'w').write(src)
    print("  ✅ main.py: json → yaml")
else:
    print("  ⚪ main.py: уже с yaml")
PY

# 3. fastapi_app.py
python3 - <<'PY'
p = 'server/api/fastapi_app.py'
src = open(p).read()
orig = src
if 'import yaml' not in src and 'import json\n' in src:
    src = src.replace('import json\n', 'import json\nimport yaml\n', 1)
src = src.replace('json.load(open("server/config.json"))', 'yaml.safe_load(open("server/config.yaml"))')
src = src.replace("json.load(open('server/config.json'))", "yaml.safe_load(open('server/config.yaml'))")
if src != orig:
    open(p, 'w').write(src)
    print("  ✅ fastapi_app.py: json → yaml")
PY

# 4. Критичные поля + showcase=off
python3 - <<'PY'
import yaml
c = yaml.safe_load(open('server/config.yaml')) or {}

c.setdefault('server', {})['port'] = 8000
c['server']['host'] = '0.0.0.0'
c.setdefault('udp', {})['events_port'] = 8888
c['udp']['commands_port'] = 8890

cam = c.setdefault('camera', {})
cam['mode'] = cam.get('mode') if cam.get('mode') in ('mock', 'classic') else 'mock'
cam['username'] = 'bow'
cam['password'] = '2404'
cam['auth_type'] = 'digest'
cam['enabled'] = True
cam['mock_showcase'] = False   # ← выключен всегда (иначе ломает scoring)

lanes = cam.setdefault('lanes', {})
l1 = lanes.setdefault('1', {})
l1['url'] = l1.get('url') or 'http://192.168.2.133/axis-cgi/jpg/image.cgi'
l1['username'] = 'bow'
l1['password'] = '2404'
l1['auth_type'] = 'digest'
l1['verify_ssl'] = False
l1['enabled'] = True

yaml.dump(c, open('server/config.yaml', 'w'), allow_unicode=True, sort_keys=False)
print(f"  server.port={c['server']['port']}")
print(f"  camera.mode={cam['mode']}, showcase={cam['mock_showcase']}")
print(f"  camera.username={cam['username']}, lanes[1].url={l1['url']}")
PY

python3 -m py_compile server/main.py && ok "main.py compiles"
python3 -m py_compile server/api/fastapi_app.py && ok "fastapi_app.py compiles"

echo ""
echo "→ Нажми «Рестарт»"
