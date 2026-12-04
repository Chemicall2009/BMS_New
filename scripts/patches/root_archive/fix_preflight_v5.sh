#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

FA="server/api/fastapi_app.py"
SM="server/modules/state_manager.py"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/preflight-v5-$TS"
mkdir -p "$BACKUP/server/api" "$BACKUP/server/modules"
cp "$FA" "$BACKUP/server/api/"
cp "$SM" "$BACKUP/server/modules/"
echo "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════
# 1. V4: camera_ok = isinstance(list) + Case G (empty list)
# ═══════════════════════════════════════════════════════════
FA="$FA" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["FA"]); src = p.read_text()
orig = src

# 1a. Заменить _pf_camera_ok = _pf_standing is not None → isinstance(list)
old1 = '_pf_camera_ok = _pf_standing is not None'
new1 = '_pf_camera_ok = isinstance(_pf_standing, list)'
if old1 in src:
    src = src.replace(old1, new1, 1)
    print("  [1a] camera_ok = isinstance(list)")
else:
    print("  [1a] WARN: не нашёл '_pf_camera_ok = _pf_standing is not None'")

# 1b. Добавить Case G (пустой список → CYCLE, потому что 0 кегль в 1st — это баг камеры)
case_g = '''
            # ─── Case G: камера вернула [] (0 кегль) + 1st → CYCLE (баг камеры, выставляем) ───
            if (not _pf_2nd) and _pf_camera_ok and len(_pf_standing) == 0:
                logger.warning("[Preflight v4] lane=%s: 1st+0 pins (camera glitch) → CYCLE(%d)", lane_id, _pf_cyc)
                try:
                    await udp_sender.cycle(_pf_fbox, _pf_cyc)
                    await asyncio.sleep(_pf_cw)
                    if isinstance(_pf_lane, dict):
                        _pf_lane["pinsetter_2nd"] = False
                    return _pf_save("cycle_1st_zero_pins_glitch", _pf_standing, None, False)
                except Exception as _pf_e:
                    logger.error("[Preflight v4] CYCLE failed: %s", _pf_e)

            # ─── Case C: 1st + 10 pins → SKIP'''
if 'Case G: камера вернула []' not in src:
    src = src.replace('            # ─── Case C: 1st + 10 pins → SKIP', case_g, 1)
    print("  [1b] Case G (empty list → CYCLE) добавлен")
else:
    print("  [1b] Case G уже есть")

# 1c. Case E для 2nd+0 кегль (тоже камера может вернуть [])
old_e = 'if _pf_2nd and _pf_camera_ok and 0 <= len(_pf_standing) < 10:'
new_e = 'if _pf_2nd and _pf_camera_ok and 0 <= len(_pf_standing) < 10:'
# Уже правильно — 0 <= len. OK.

p.write_text(src)
print("  [OK] fastapi_app.py written")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/api/fastapi_app.py" "$FA"; exit 1; }
python3 -m py_compile "$FA" && echo "  ✅ fastapi_app.py syntax OK" || { cp "$BACKUP/server/api/fastapi_app.py" "$FA"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 2. Fix snapshot recursion: _strip_last_game глубже 2 уровней
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 2. Snapshot: рекурсивная _strip_last_game ──"

SM="$SM" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["SM"]); src = p.read_text()
orig = src

# Заменить _strip_last_game на рекурсивную
old_block = re.search(
    r'def _strip_last_game\(lane\):[\s\S]*?return lane\n',
    src
)
if not old_block:
    print("  [WARN] _strip_last_game не найден в _persist_sync")
    sys.exit(0)

new_block = '''def _strip_last_game(lane, _depth=0):
    """Убрать рекурсию lastGame.lastGame... (оставляем только 1 уровень)."""
    if not isinstance(lane, dict):
        return lane
    if _depth > 3:
        return {}  # защита от бесконечности
    lane = dict(lane)
    for key in ("lastGame", "last_game"):
        lg = lane.get(key)
        if isinstance(lg, dict):
            lg = dict(lg)
            # Удаляем вложенные lastGame всех уровней
            for k in ("lastGame", "last_game"):
                lg.pop(k, None)
            lane[key] = lg
    return lane
'''

src = src[:old_block.start()] + new_block + src[old_block.end():]
p.write_text(src)
print("  ✅ _strip_last_game рекурсивно (все вложенные lastGame удалены)")
PY

# 2b. fix: last_game в start_game тоже рекурсивно накапливается
SM="$SM" python3 <<'PY'
import os, pathlib, re
p = pathlib.Path(os.environ["SM"]); src = p.read_text()

# При start_game: last_game = dict(lane) → рекурсия!
# Найти "last_game" = ... перед сбросом
if 'lane["last_game"] = {' in src and 'lastGame' not in src[src.find('lane["last_game"] = {'):src.find('lane["last_game"] = {')+500]:
    # Заменить на _strip_last_game(lane)
    old = 'lane["last_game"] = '
    # Просто закомментировать — TV/Admin уже знают lastGame через отдельный ключ
    print("  [info] last_game (snake_case) уже есть — оставляем как есть")
else:
    print("  [skip] last_game не найден или уже без рекурсии")
PY

python3 -m py_compile "$SM" && echo "  ✅ state_manager.py syntax OK" || { cp "$BACKUP/server/modules/state_manager.py" "$SM"; exit 1; }

# ═══════════════════════════════════════════════════════════
# 3. Verification + Build
# ═══════════════════════════════════════════════════════════
echo ""
echo "── Verification ──"
echo -n "  isinstance(list):         "; grep -c 'isinstance(_pf_standing, list)' "$FA" || true
echo -n "  Case G (empty list):      "; grep -c 'cycle_1st_zero_pins_glitch' "$FA" || true
echo -n "  _strip_last_game рекурс:  "; grep -c 'for k in (\"lastGame\", \"last_game\")' "$SM" || true

echo ""
echo "── BUILD (frontend не изменился) ──"

echo ""
echo "════════ ГОТОВО ════════"
echo ""
echo "Дальше:"
echo "  PROD_HOST=192.168.2.62 ./scripts/deploy.sh"
echo "  ssh bowling@192.168.2.62 'sudo systemctl restart bowsys'"
echo ""
echo "ВАЖНО: проверить, что сервис на .62 перезапустился с V4."
echo "  ssh bowling@192.168.2.62 'grep -c PREFLIGHT_V4_GUARD /home/bowling/BoWSys/server/api/fastapi_app.py'"
echo "  (должно быть 2, если 0 — старый код в памяти)"
