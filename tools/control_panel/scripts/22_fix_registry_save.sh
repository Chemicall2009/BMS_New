#!/bin/bash
set -e
cd /home/rog/BoWSys
source .venv/bin/activate 2>/dev/null

G='\033[0;32m'; R='\033[0;31m'; Y='\033[0;33m'; N='\033[0m'
ok() { echo -e "${G}  ✅ $*${N}"; }
warn() { echo -e "${Y}  ⚠️  $*${N}"; }

echo "=== FIX REGISTRY SAVE ==="
echo "(process_heartbeat не вызывает save_registry → registry.json не обновляется)"

RM="server/modules/registry_manager.py"
TS=$(date +%s)
cp "$RM" "$RM.bak-$TS"

python3 - <<'PY'
import re
p = 'server/modules/registry_manager.py'
src = open(p).read()

# Найти process_heartbeat
m = re.search(
    r'(def process_heartbeat\([^)]*\):.*?)(?=\n    def |\nclass |\Z)',
    src, re.DOTALL
)
if not m:
    print("  ❌ process_heartbeat не найден")
    exit(1)

body = m.group(1)
if 'self.save_registry()' in body:
    print("  ⚪ save_registry() уже есть")
    exit(0)

# Вставить перед последним return или в конец тела
lines = body.rstrip().split('\n')
indent = '        '
has_return = False
for l in lines[-3:]:
    if l.strip().startswith('return'):
        has_return = True
        break

if has_return:
    for i in range(len(lines)-1, -1, -1):
        if lines[i].strip().startswith('return'):
            lines.insert(i, f'{indent}self.save_registry()')
            break
else:
    lines.append(f'{indent}self.save_registry()')

body = '\n'.join(lines) + '\n\n'
src = src[:m.start()] + body + src[m.end():]
open(p, 'w').write(src)
print("  ✅ save_registry() добавлен")
PY

python3 -m py_compile "$RM" && ok "compiles" || exit 1

# Очистить registry.json (HB создаст заново)
if [ -f registry/registry.json ]; then
    mv registry/registry.json "registry/registry.json.bak-$TS"
fi
echo '{"updated": 0, "devices": {}}' > registry/registry.json
ok "registry.json очищен (HB заполнит)"

echo ""
echo "→ Нажми «Рестарт», подожди 40 сек (HB), проверь:"
echo "    cat registry/registry.json"
