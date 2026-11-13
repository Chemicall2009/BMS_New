#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

FA="server/api/fastapi_app.py"

# ── Откат ──
LAST=$(ls -dt _patch_backups/profiling-v2-*/ 2>/dev/null | head -1)
if [[ -d "$LAST" ]]; then
    cp "$LAST/server/api/fastapi_app.py" "$FA"
    echo "✓ Rollback from $LAST"
fi

python3 -m py_compile "$FA" && echo "✅ syntax OK" || { echo "❌ still broken"; exit 1; }

# ── Диагностика: реальные отступы ──
echo ""
echo "════════ Реальные отступы в create_app ════════"
echo "── line 1276 (monitor-v2 anchor) ──"
sed -n '1276,1282p' "$FA" | cat -A | head -8

echo ""
echo "── line 1340-1355 (контекст до/после вставки) ──"
sed -n '1340,1355p' "$FA" | cat -A

echo ""
echo "════════ Где заканчивается create_app ════════"
echo "── последние 30 строк create_app (перед _make_sys_router или app.mount) ──"
grep -nE '(app\.mount|return app|^def |^    return app)' "$FA" | head -20

echo ""
echo "════════ Точный отступ monitor-v2 ════════"
python3 <<'PY'
import re, pathlib
src = pathlib.Path("server/api/fastapi_app.py").read_text()
m = re.search(r'^(\s*)@app\.get\("/api/system/monitor-v2"\)', src, re.MULTILINE)
if m:
    print(f"  @app.get monitor-v2 indent: {len(m.group(1))} пробелов")
else:
    print("  ❌ monitor-v2 не найден")

# Проверим уровень create_app
m2 = re.search(r'^def create_app\(', src, re.MULTILINE)
if m2:
    print(f"  def create_app на line {src[:m2.start()].count(chr(10))+1}")

# Где начинаются @app.post после monitor-v2
for m3 in re.finditer(r'^(\s*)@app\.(get|post)\("(/api/system/[^"]+)"\)', src, re.MULTILINE):
    if m3.group(3).startswith('/api/system'):
        indent = len(m3.group(1))
        line = src[:m3.start()].count('\n') + 1
        print(f"  line {line}: {' '*indent}@app.{m3.group(2)}(\"{m3.group(3)}\")")
PY
