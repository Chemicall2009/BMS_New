#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

SC="server/modules/shot_controller.py"

# ─── Откат из бэкапа 2nd-sync-* ───
LATEST=$(ls -dt _patch_backups/2nd-sync-*/ 2>/dev/null | head -1)
[[ -d "$LATEST" ]] || { echo "❌ no backup"; exit 1; }
cp "$LATEST/server/modules/shot_controller.py" "$SC"
echo "✓ Restored from $LATEST"

python3 -m py_compile "$SC" && echo "✓ syntax OK (backup)" || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/2nd-sync-v2-$TS"
mkdir -p "$BACKUP/server/modules"
cp "$SC" "$BACKUP/server/modules/"
echo "Backup → $BACKUP"

# ─── ТОЛЬКО фикс 2ND_SYNC_V2 (без _start_new_game) ───
SC="$SC" python3 <<'PY'
import os, pathlib, sys
p = pathlib.Path(os.environ["SC"]); src = p.read_text()
orig = src

old = '''            elif not _sync_chassis_2nd and _sync_srv_2nd:
                lane["ball_in_frame"] = 1
                lane["standing_pins"] = list(range(1, 11))
                lane["_sync_corrected"] = "chassis_1st_beats_server_2nd"
                logger.warning("[SYNC] lane=%s: chassis=1st but server_ball=%d → reset to 1st",
                               lane_id, _sync_ball)
                try:
                    await self._notify("SYNC_CORRECTED", {"lane_id": lane_id, "action": "chassis_1st_beats_server_2nd"})
                except Exception:
                    pass'''

new = '''            elif not _sync_chassis_2nd and _sync_srv_2nd:
                # 2ND_SYNC_V2: только если на деке 10 кегль (шасси точно в 1st).
                # Если <10 — сервер прав (2-й бросок), FBox просто ещё не отправил 2ND_PULSE.
                if len(_sync_standing) == 10:
                    lane["ball_in_frame"] = 1
                    lane["standing_pins"] = list(range(1, 11))
                    lane["_sync_corrected"] = "chassis_1st_beats_server_2nd"
                    logger.warning("[SYNC] lane=%s: chassis=1st but server_ball=%d + 10 pins → reset to 1st",
                                   lane_id, _sync_ball)
                    try:
                        await self._notify("SYNC_CORRECTED", {"lane_id": lane_id, "action": "chassis_1st_beats_server_2nd"})
                    except Exception:
                        pass
                else:
                    logger.info("[SYNC] lane=%s: chassis=1st + server_ball=%d + standing=%d — keeping server ball (FBox late 2ND_PULSE)",
                                lane_id, _sync_ball, len(_sync_standing))'''

if old in src:
    src = src.replace(old, new, 1)
    print("  ✅ 2ND_SYNC_V1 → 2ND_SYNC_V2")
else:
    print("  [FAIL] блок не найден")
    sys.exit(2)

p.write_text(src)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/modules/shot_controller.py" "$SC"; exit 1; }

python3 -m py_compile "$SC" && echo "  ✅ syntax OK" || { cp "$BACKUP/server/modules/shot_controller.py" "$SC"; exit 1; }

# ─── Verification ───
echo ""
echo "── Verification ──"
echo -n "  2ND_SYNC_V2 marker:           "; grep -c '2ND_SYNC_V2' "$SC" || true
echo -n "  keeping server ball:          "; grep -c 'keeping server ball' "$SC" || true
echo -n "  if len(_sync_standing) == 10: "; grep -c 'if len(_sync_standing) == 10' "$SC" || true

# ─── Отдельно: поправить _start_new_game (без IndentationError) ───
echo ""
echo "── _start_new_game: game_completed_results ──"
SC="$SC" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["SC"]); src = p.read_text()

# Проверить, есть ли уже pop
if 'game_completed_results", None' in src:
    print("  [skip] уже есть")
    sys.exit(0)

# Найти `async def _start_new_game` и её тело
m = re.search(r'(async\s+def\s+_start_new_game\([^)]*\)[^:]*:\s*\n)', src)
if not m:
    print("  [WARN] _start_new_game не найден")
    sys.exit(0)

# Найти следующие 15 строк тела — искать `lane["intermission_started_at"] = None` или `for p in lane`
body_start = m.end()
# Найти конец функции — следующий `    async def ` или `    def ` на indent 4
next_def = re.search(r'\n    (?:async\s+)?def ', src[body_start:])
func_end = body_start + (next_def.start() if next_def else len(src))

# Вставить `lane.pop("game_completed_results", None)` после последней строки сброса
body = src[body_start:func_end]
# Найти `lane["standing_pins"] = list(range(1, 11))` в body
anchor = re.search(r'(\n        lane\["standing_pins"\]\s*=\s*list\(range\(1,\s*11\)\)\n)', body)
if anchor:
    insert = anchor.group(1) + '        lane.pop("game_completed_results", None)\n'
    new_body = body[:anchor.start()] + insert + body[anchor.end():]
    src = src[:body_start] + new_body + src[func_end:]
    p.write_text(src)
    print("  ✅ game_completed_results popped после standing_pins")
else:
    print("  [WARN] standing_pins anchor не найден — пропускаю")
PY

python3 -m py_compile "$SC" && echo "  ✅ syntax OK (after fix)" || { cp "$BACKUP/server/modules/shot_controller.py" "$SC"; exit 1; }

echo ""
echo "── Final verification ──"
echo -n "  2ND_SYNC_V2:                    "; grep -c '2ND_SYNC_V2' "$SC" || true
echo -n "  game_completed_results popped:  "; grep -c 'game_completed_results", None' "$SC" || true

echo ""
echo "════════ ГОТОВО ════════"
echo ""
echo "Дальше:"
echo "  PROD_HOST=192.168.2.62 ./scripts/deploy.sh"
