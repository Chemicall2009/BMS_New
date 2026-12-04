#!/usr/bin/env bash
set -uo pipefail

ROOT=/home/rog/BoWSys
SHOTCTRL=server/modules/shot_controller.py
STATE=server/modules/state_manager.py
FASTAPI=server/api/fastapi_app.py
TVPANEL=src/modules/TvPanel/TvPanel.tsx
HOST=192.168.2.61

cd "$ROOT"
for f in "$SHOTCTRL" "$STATE" "$FASTAPI" "$TVPANEL"; do
  [ -f "$f" ] || { echo "❌ $f"; exit 1; }
done

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/standing-v2-$TS"
mkdir -p "$BK"
cp "$SHOTCTRL" "$BK/shot_controller.py.bak"
cp "$STATE" "$BK/state_manager.py.bak"
cp "$FASTAPI" "$BK/fastapi_app.py.bak"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 $BK/"
echo ""

echo "═══ 1. py_compile — исходное состояние ═══"
if python3 -m py_compile "$STATE" "$SHOTCTRL" "$FASTAPI" 2>&1; then
  echo "  ✅ OK (исходные файлы валидны)"
else
  echo "  ❌ Уже сломано до скрипта — восстанови бэкап:"
  echo "     cp $BK/*.bak ./"
  exit 1
fi
echo ""

# ── 2. Фикс fastapi_app._manual_shot_impl ────────────────────────────
echo "═══ 2. Фикс _manual_shot_impl (безопасный) ═══"
python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("server/api/fastapi_app.py")
src = p.read_text()

MARKER = "STANDING_AFTER_INLINE_V3"
if MARKER in src:
    print("  ℹ️  уже исправлено (STANDING_AFTER_INLINE_V3)")
    sys.exit(0)

# 2a. Удаляем старый неудачный блок _STANDING_AFTER_FIX_V1 (до перезаписи)
old_block = '''        # _STANDING_AFTER_FIX_V1: сохранить результат для футера пирамиды
        try:
            _ls_after = dict(lane.get("last_shot") or {})
            _ls_after["standing_after"] = list(standing_after)
            _ls_after["pins_after"] = list(standing_after)
            _ls_after["at"] = __import__("time").time()
            lane["last_shot"] = _ls_after
        except Exception:
            pass
'''
if old_block in src:
    src = src.replace(old_block, '')
    print("  ✅ старый блок _STANDING_AFTER_FIX_V1 удалён")

# 2b. Найти _manual_shot_impl
impl_start = src.find('async def _manual_shot_impl')
if impl_start < 0:
    print("  ❌ не нашёл _manual_shot_impl")
    sys.exit(1)

# Конец функции — следующая async def на том же уровне
next_impl = re.search(r'\n\s+async def [a-z_]+\(', src[impl_start + 10:])
if next_impl:
    impl_end = impl_start + 10 + next_impl.start()
else:
    impl_end = len(src)

impl_body = src[impl_start:impl_end]

# 2c. Найти `lane["last_shot"] = { ... }` и добавить standing_after
pattern = re.compile(
    r'(lane\["last_shot"\]\s*=\s*\{)(.*?)(\n\s*\})',
    re.DOTALL,
)

def replace_fn(m):
    open_part = m.group(1)
    body = m.group(2).rstrip()
    close = m.group(3)
    # Добавить запятую ТОЛЬКО если её ещё нет
    if not body.endswith(','):
        body += ','
    new_body = (
        f'{body}\n'
        f'            # {MARKER}\n'
        f'            "standing_after": list(standing_after),\n'
        f'            "pins_after": list(standing_after),\n'
        f'            "at": __import__("time").time()'
    )
    return f'{open_part}{new_body}{close}'

new_body, n = pattern.subn(replace_fn, impl_body, count=1)

if n == 0:
    print("  ❌ не нашёл lane[\"last_shot\"] = {...} в _manual_shot_impl")
    sys.exit(1)

src = src[:impl_start] + new_body + src[impl_end:]
p.write_text(src)
print(f"  ✅ standing_after добавлен inline в last_shot ({MARKER})")
PY

if [ $? -ne 0 ]; then
  echo "  ❌ failed — откат"
  cp "$BK/fastapi_app.py.bak" "$FASTAPI"
  exit 1
fi
echo ""

# ── 3. py_compile ПОСЛЕ фикса ────────────────────────────────────────
echo "═══ 3. py_compile после фикса ═══"
if ! python3 -m py_compile "$STATE" "$SHOTCTRL" "$FASTAPI"; then
  echo "  ❌ syntax error после патча — откат"
  cp "$BK/fastapi_app.py.bak" "$FASTAPI"
  echo "  ↩️  откачено"
  exit 1
fi
echo "  ✅ OK"
echo ""

# ── 4. Diff (визуальная проверка) ────────────────────────────────────
echo "═══ 4. Diff fastapi_app.py (только наш патч) ═══"
diff -u "$BK/fastapi_app.py.bak" "$FASTAPI" | grep -E '^[+-].*(STANDING_AFTER|standing_after|pins_after|last_shot)' | head -20 | sed 's/^/  /'
echo ""

# ── 5. vite build ────────────────────────────────────────────────────
echo "═══ 5. vite build ═══"
if ! npx vite build; then
  echo "  ❌ Build failed — откат"
  cp "$BK/fastapi_app.py.bak" "$FASTAPI"
  exit 1
fi
echo "  ✅ Build OK"

JS=$(ls -t dist/assets/index-*.js 2>/dev/null | head -1)
if [ -n "$JS" ] && grep -q 'standing_after' "$JS"; then
  echo "  ✅ 'standing_after' в bundle"
fi
echo ""

# ── 6. Deploy ────────────────────────────────────────────────────────
echo "═══ 6. Deploy → $HOST ═══"
if ! PROD_HOST="$HOST" ./scripts/deploy.sh; then
  echo "  ❌ Deploy failed"
  exit 1
fi
echo "  ✅ Deployed"
echo ""

# ── 7. Restart ───────────────────────────────────────────────────────
echo "═══ 7. Restart bowsys ═══"
ssh bowling@$HOST 'sudo systemctl restart bowsys' 2>&1 || echo "  ⚠️ вручную"
sleep 3
ssh bowling@$HOST 'systemctl is-active bowsys' 2>&1 | sed 's/^/  status: /'
echo ""

# ── 8. Verify маркеров на проде ──────────────────────────────────────
echo "═══ 8. Маркеры на проде ═══"
for f in "server/modules/state_manager.py" "server/modules/shot_controller.py" "server/api/fastapi_app.py"; do
  cnt=$(ssh bowling@$HOST "grep -c '_STANDING_AFTER_FIX_V1\|STANDING_AFTER_INLINE_V3' /home/bowling/BoWSys/$f" 2>/dev/null || echo "0")
  echo "  $f: $cnt"
done
echo ""

# ── 9. Live test ─────────────────────────────────────────────────────
echo "═══ 9. Live test: 2 броска ═══"
curl -s -X POST "http://$HOST:3000/api/lanes/1/stop" >/dev/null 2>&1
sleep 1
curl -s -X POST "http://$HOST:3000/api/lanes/1/start" \
  -H 'Content-Type: application/json' \
  -d '{"players":["T"],"duration":30,"tariff_id":"1","payment_type":"prepaid"}' >/dev/null 2>&1
sleep 1

echo "  Бросок 1: pins_hit=7"
curl -s -X POST "http://$HOST:3000/api/lanes/1/manual_shot" \
  -H 'Content-Type: application/json' -d '{"pins_hit": 7}' > /tmp/_s1.json
python3 -c "
import json
ls = json.load(open('/tmp/_s1.json')).get('lane',{}).get('lastShot',{}) or {}
print(f\"    standing_after = {ls.get('standing_after')}\")
print(f\"    pins_after     = {ls.get('pins_after')}\")
print(f\"    pins_knocked   = {ls.get('pins_knocked')}\")
"

echo ""
echo "  Бросок 2: pins_hit=2"
curl -s -X POST "http://$HOST:3000/api/lanes/1/manual_shot" \
  -H 'Content-Type: application/json' -d '{"pins_hit": 2}' > /tmp/_s2.json
python3 -c "
import json
ls = json.load(open('/tmp/_s2.json')).get('lane',{}).get('lastShot',{}) or {}
sa = ls.get('standing_after') or ls.get('pins_after')
print(f\"    standing_after = {sa}\")
print(f\"    pins_after     = {ls.get('pins_after')}\")
print(f\"    at             = {ls.get('at')}\")
print()
if isinstance(sa, list):
    print(f'  ✅ FIX РАБОТАЕТ — футер покажет: {len(sa)} СТОИТ / Сбито: {10-len(sa)}')
else:
    print('  ❌ FIX НЕ РАБОТАЕТ')
"
echo ""

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ЕСЛИ `✅ FIX РАБОТАЕТ`:
════════════════════════════════════════════════════════════════════
Backend ОК. Обнови TV:
  1. F12 → Application → Service Workers → Unregister
  2. Application → Storage → Clear site data
  3. Ctrl+Shift+R
  4. /tv/1 → 2 броска → футер должен показать правильный остаток

════════════════════════════════════════════════════════════════════
ЕСЛИ `❌ FIX НЕ РАБОТАЕТ`:
════════════════════════════════════════════════════════════════════
Пришли:
  grep -n 'STANDING_AFTER' server/api/fastapi_app.py | head
  grep -n 'lane\["last_shot"\]' server/api/fastapi_app.py
  journalctl -u bowsys -n 30 | grep -iE "error|exception|last_shot"
EOF
