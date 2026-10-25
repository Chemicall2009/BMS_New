#!/bin/bash
set -e
cd /home/rog/BoWSys
source .venv/bin/activate 2>/dev/null

G='\033[0;32m'; R='\033[0;31m'; Y='\033[0;33m'; N='\033[0m'
ok() { echo -e "${G}  ✅ $*${N}"; }
warn() { echo -e "${Y}  ⚠️  $*${N}"; }
err() { echo -e "${R}  ❌ $*${N}"; }

echo "=== FIX DEPS ROOT ==="
echo "(A2 ставит pip install в корень вместо .venv)"

# KILL
pkill -9 -f "python3 -m server.main" 2>/dev/null || true
pkill -9 -f "tsx server/index.ts" 2>/dev/null || true
sudo fuser -k 8888/udp 8000/tcp 8001/tcp 3000/tcp 3001/tcp 2>/dev/null || true
sleep 2

# Список Python-пакетов, которые A2 мог установить в корень
DEPS=(
    "fastapi" "pydantic" "pydantic_core" "starlette" "uvicorn"
    "anyio" "click" "h11" "httptools" "idna" "sniffio"
    "annotated_types" "typing_extensions" "typing_inspection"
    "websockets" "yaml" "_yaml" "pyyaml"
    "pytest" "_pytest" "iniconfig" "pluggy" "pygments"
    "opentelemetry" "opentelemetry_api"
    "python_dotenv" "dotenv"
    "watchfiles" "uvloop"
    "exceptiongroup" "backports" "backports_asyncio_runner"
    "annotated_doc"
    "cv2" "numpy" "PIL" "Pillow"
)
PROJECT_DIRS=("server" "src" "tools" "data" "registry" "docs" "tests" "display" "frontdesk" "vision" "fbox32" "scripts" "node_modules" ".venv" ".git" "runtime" "logs" "updates" "backup" "backup-" "bowsys")

REMOVED=0
for dep in "${DEPS[@]}"; do
    # Пропустить, если это проектный каталог
    SKIP=0
    for pd in "${PROJECT_DIRS[@]}"; do
        [[ "$dep" == "$pd"* ]] && SKIP=1 && break
    done
    [ "$SKIP" = "1" ] && continue
    
    if [ -d "$dep" ]; then
        echo "  [RM] $dep/ ($(du -sh "$dep" 2>/dev/null | cut -f1))"
        rm -rf "$dep"
        REMOVED=$((REMOVED+1))
    fi
done

# *.dist-info / *.egg-info
for di in *.dist-info *.egg-info; do
    [ -d "$di" ] && rm -rf "$di" && REMOVED=$((REMOVED+1))
done

# server/lib
if [ -d server/lib ]; then
    BK="server/lib.bak-$(date +%s)"
    mv server/lib "$BK"
    ok "server/lib → $BK"
fi

# pycache в корне
find . -maxdepth 1 -name "__pycache__" -type d -exec rm -rf {} + 2>/dev/null || true
find . -maxdepth 1 -name "*.pyc" -delete 2>/dev/null || true

if [ "$REMOVED" -gt 0 ]; then
    ok "удалено $REMOVED пакетов из корня"
else
    ok "корень чистый"
fi

# PYTHONPATH из index.ts
if grep -q 'PYTHONPATH.*__dirname.*"lib"' server/index.ts 2>/dev/null; then
    cp server/index.ts "server/index.ts.bak-$(date +%s)"
    python3 - <<'PY'
import re
p = 'server/index.ts'
src = open(p).read()
src = re.sub(r'PYTHONPATH:\s*path\.join\(__dirname,\s*"lib"\),?\s*', '', src)
src = re.sub(r'PYTHONPATH:\s*path\.join\(__dirname,\s*"lib"\)\s*,?\s*', '', src)
open(p, 'w').write(src)
print("  ✅ PYTHONPATH убран")
PY
fi

# Проверить .venv
echo ""
echo "  Проверка .venv:"
python3 -c "import fastapi, pydantic, yaml, httpx, cv2, numpy; print('  ✅ все deps в .venv')" 2>&1 || \
    warn "некоторые deps отсутствуют в .venv — pip install -r requirements.txt"

# Проверить импорт
echo ""
echo "  Быстрая проверка импортов:"
python3 -c "import yaml; print(f'  yaml {yaml.__version__} ({yaml.__file__})')" 2>&1
python3 -c "import fastapi; print(f'  fastapi {fastapi.__version__} ({fastapi.__file__})')" 2>&1

echo ""
echo "→ Нажми «Рестарт»"
