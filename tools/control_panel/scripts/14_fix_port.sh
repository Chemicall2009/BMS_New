#!/bin/bash
set -e
cd /home/rog/BoWSys
source .venv/bin/activate 2>/dev/null
TS=$(date +%s)

echo "=== FIX PORT: возвращаем Python на :8000 ==="

# 1. Backup
for f in server/index.ts server/main.py server/config.yaml; do
    [ -f "$f" ] && cp "$f" "$f.bak-$TS"
done

# 2. config.yaml → server.port=8000
python3 -c "
import yaml
p='server/config.yaml'
c = yaml.safe_load(open(p)) or {}
c.setdefault('server', {})
c['server']['port'] = 8000
c['server']['host'] = '0.0.0.0'
yaml.dump(c, open(p, 'w'), allow_unicode=True, sort_keys=False)
print('  ✅ config.yaml: server.port = 8000')
"

# 3. index.ts: PYTHON_PORT = 8000
if grep -qE 'PYTHON_PORT.*8001|PYTHON_PORT = 8001' server/index.ts; then
    sed -i 's/PYTHON_PORT = 8001/PYTHON_PORT = 8000/' server/index.ts
    sed -i 's/PYTHON_PORT: "8001"/PYTHON_PORT: "8000"/' server/index.ts
    echo "  ✅ index.ts: PYTHON_PORT → 8000"
else
    echo "  ⚪ index.ts: PYTHON_PORT уже не 8001"
fi

# 4. PYTHON_PORT env в spawn
sed -i 's/PYTHON_PORT: "8001"/PYTHON_PORT: "8000"/' server/index.ts 2>/dev/null || true

echo ""
echo "Проверка:"
grep -nE "PYTHON_PORT|8001" server/index.ts | grep -v "bak" | head -5 || echo "  ✅ нет 8001"

echo ""
echo "→ Нажми «Рестарт» для применения"
