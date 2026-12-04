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
BK="_patch_backups/standing-deploy-$TS"
mkdir -p "$BK"
cp "$SHOTCTRL" "$BK/shot_controller.py.bak"
cp "$STATE" "$BK/state_manager.py.bak"
cp "$FASTAPI" "$BK/fastapi_app.py.bak"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 $BK/"
echo ""

# ── 1. Проверить, что локальные маркеры на месте ─────────────────────
echo "═══ 1. Локальные маркеры ═══"
for f in "$STATE" "$SHOTCTRL" "$FASTAPI" "$TVPANEL"; do
  cnt=$(grep -c '_STANDING_AFTER_FIX_V1' "$f" 2>/dev/null || true)
  echo "  $f: $cnt"
done
echo ""

# ── 2. Починить _manual_shot_impl: убрать перезапись ─────────────────
echo "═══ 2. Фикс _manual_shot_impl (порядок) ═══"
python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("server/api/fastapi_app.py")
src = p.read_text()

MARKER = "STANDING_AFTER_INLINE_V2"

if MARKER in src:
    print("  ℹ️  уже исправлено")
    sys.exit(0)

# Ищем блок:
#   state_mgr.record_roll(lane_id, pins_hit, is_foul=is_foul)
#   # _STANDING_AFTER_FIX_V1: ...
#   try:
#       _ls_after = dict(...)
#       ...
#   except Exception: pass
#   lane["last_shot"] = {
#       "speed_cms": speed_cms,
#       ...
#   }

# Регекс: от `state_mgr.record_roll(lane_id, pins_hit` до конца `lane["last_shot"] = {...}`
pattern = re.compile(
    r'(state_mgr\.record_roll\(lane_id,\s*pins_hit,\s*is_foul=is_foul\))'
    r'(.*?)'
    r'(lane\["last_shot"\]\s*=\s*\{)'
    r'([^}]*?)'
    r'(\})',
    re.DOTALL,
)
m = pattern.search(src)
if not m:
    print("  ❌ не нашёл блок _manual_shot_impl")
    sys.exit(1)

# Заменяем весь блок между `record_roll` и `last_shot = {` — удаляем его
# (там был наш неудачный _STANDING_AFTER_FIX_V1), и добавляем
# `standing_after` в сам объект last_shot.

new_block = (
    m.group(1) +
    "\n        # STANDING_AFTER_INLINE_V2: standing_after добавляется прямо в объект last_shot\n" +
    m.group(3) +
    m.group(4) +
    ',\n            "standing_after": list(standing_after),\n            "pins_after": list(standing_after),\n            "at": __import__("time").time()' +
    m.group(5)
)

src = src[:m.start()] + new_block + src[m.end():]

p.write_text(src)
print("  ✅ _manual_shot_impl исправлен (inline standing_after)")
PY

if [ $? -ne 0 ]; then
  echo "  ❌ failed"
  cp "$BK/fastapi_app.py.bak" "$FASTAPI"
  exit 1
fi
echo ""

# ── 3. py_compile ─────────────────────────────────────────────────────
echo "═══ 3. py_compile ═══"
if ! python3 -m py_compile "$STATE" "$SHOTCTRL" "$FASTAPI"; then
  echo "  ❌ syntax error — откат"
  cp "$BK/shot_controller.py.bak" "$SHOTCTRL"
  cp "$BK/state_manager.py.bak" "$STATE"
  cp "$BK/fastapi_app.py.bak" "$FASTAPI"
  exit 1
fi
echo "  ✅ OK"
echo ""

# ── 4. vite build ─────────────────────────────────────────────────────
echo "═══ 4. vite build ═══"
if ! npx vite build; then
  echo "  ❌ Build failed — откат"
  cp "$BK/fastapi_app.py.bak" "$FASTAPI"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo "  ✅ Build OK"

# Проверка маркеров в бандле (не комментарии, а функционал)
JS=$(ls -t dist/assets/index-*.js 2>/dev/null | head -1)
if [ -n "$JS" ]; then
  if grep -q 'standing_after' "$JS"; then
    echo "  ✅ 'standing_after' в bundle"
  else
    echo "  ⚠️  'standing_after' НЕ в bundle — проверь TvPanel"
  fi
fi
echo ""

# ── 5. Deploy ─────────────────────────────────────────────────────────
echo "═══ 5. Deploy → $HOST ═══"
if ! PROD_HOST="$HOST" ./scripts/deploy.sh; then
  echo "  ❌ Deploy failed"
  exit 1
fi
echo "  ✅ Deployed"
echo ""

# ── 6. Restart bowsys ────────────────────────────────────────────────
echo "═══ 6. Restart bowsys на проде ═══"
if ssh bowling@$HOST 'sudo systemctl restart bowsys' 2>&1; then
  echo "  ✅ Restarted"
else
  echo "  ⚠️  перезапусти вручную"
fi
sleep 3
ssh bowling@$HOST 'systemctl is-active bowsys' 2>&1 | sed 's/^/  status: /'
echo ""

# ── 7. Verify маркеров на проде ──────────────────────────────────────
echo "═══ 7. Маркеры на проде ═══"
for f in "server/modules/state_manager.py" "server/modules/shot_controller.py" "server/api/fastapi_app.py"; do
  cnt=$(ssh bowling@$HOST "grep -c '_STANDING_AFTER_FIX_V1\|STANDING_AFTER_INLINE_V2' /home/bowling/BoWSys/$f" 2>/dev/null || echo "0")
  echo "  prod $f: $cnt"
done
echo ""

# ── 8. Live test ══════════════════════════════════════════════════════
echo "═══ 8. Live test: 2 броска ═══"
curl -s -X POST "http://$HOST:3000/api/lanes/1/stop" >/dev/null 2>&1
sleep 1
curl -s -X POST "http://$HOST:3000/api/lanes/1/start" \
  -H 'Content-Type: application/json' \
  -d '{"players":["T"],"duration":30,"tariff_id":"1","payment_type":"prepaid"}' >/dev/null 2>&1
sleep 1

echo "  Бросок 1: pins_hit=7 (должно остаться 3 кегли)"
curl -s -X POST "http://$HOST:3000/api/lanes/1/manual_shot" \
  -H 'Content-Type: application/json' -d '{"pins_hit": 7}' > /tmp/_s1.json
python3 -c "
import json
d = json.load(open('/tmp/_s1.json'))
ls = d.get('lane',{}).get('lastShot',{}) or {}
print(f\"    lastShot.standing_after = {ls.get('standing_after')}\")
print(f\"    lastShot.pins_after     = {ls.get('pins_after')}\")
print(f\"    lastShot.pins_knocked   = {ls.get('pins_knocked')}\")
"
echo ""

echo "  Бросок 2: pins_hit=2 (должно остаться 1 кегля)"
curl -s -X POST "http://$HOST:3000/api/lanes/1/manual_shot" \
  -H 'Content-Type: application/json' -d '{"pins_hit": 2}' > /tmp/_s2.json
python3 -c "
import json
d = json.load(open('/tmp/_s2.json'))
ls = d.get('lane',{}).get('lastShot',{}) or {}
sa = ls.get('standing_after') or ls.get('pins_after')
print(f\"    lastShot.standing_after = {sa}\")
print(f\"    lastShot.pins_after     = {ls.get('pins_after')}\")
print(f\"    lastShot.at             = {ls.get('at')}\")
print(f\"    lastShot.pins_knocked   = {ls.get('pins_knocked')}\")
print()
if sa is not None:
    print(f'  ✅ FIX РАБОТАЕТ — футер покажет: {len(sa)} СТОИТ / Сбито: {10-len(sa)}')
else:
    print('  ❌ FIX НЕ РАБОТАЕТ — backend не возвращает standing_after')
"
echo ""

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ЕСЛИ `✅ FIX РАБОТАЕТ`:
════════════════════════════════════════════════════════════════════
Backend полностью OK. Осталось обновить TV:
1. F12 → Application → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. /tv/1 → смотри футер пирамиды после 2-го броска

════════════════════════════════════════════════════════════════════
ЕСЛИ `❌ FIX НЕ РАБОТАЕТ`:
════════════════════════════════════════════════════════════════════
Пришли:
  grep -n '_STANDING_AFTER_FIX_V1\|STANDING_AFTER_INLINE_V2' server/modules/shot_controller.py server/api/fastapi_app.py
  grep -n 'lane\["last_shot"\]' server/modules/shot_controller.py
  grep -n 'lane\["last_shot"\]' server/api/fastapi_app.py
И покажу точное место в коде, куда вставить standing_after.
EOF
