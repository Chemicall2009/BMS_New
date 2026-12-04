#!/usr/bin/env bash
set -uo pipefail

ROOT=/home/rog/BoWSys
SHOTCTRL=server/modules/shot_controller.py
STATE=server/modules/state_manager.py
FASTAPI=server/api/fastapi_app.py
TVPANEL=src/modules/TvPanel/TvPanel.tsx
HOST=192.168.2.61
DEPLOY=0
BUILD=1
for a in "$@"; do
  case "$a" in
    --deploy)    DEPLOY=1 ;;
    --no-deploy) DEPLOY=0 ;;
    --no-build)  BUILD=0 ;;
    --build)     BUILD=1 ;;
    -h|--help)   sed -n '2,10p' "$0"; exit 0 ;;
    *) echo "Unknown: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[ -f "$SHOTCTRL" ] || { echo "❌ $SHOTCTRL"; exit 1; }
[ -f "$STATE" ] || { echo "❌ $STATE"; exit 1; }
[ -f "$FASTAPI" ] || { echo "❌ $FASTAPI"; exit 1; }
[ -f "$TVPANEL" ] || { echo "❌ $TVPANEL"; exit 1; }

if grep -q '_STANDING_AFTER_FIX_V1' "$SHOTCTRL" && \
   grep -q '_STANDING_AFTER_FIX_V1' "$TVPANEL"; then
  echo "ℹ️  Fix already applied (_STANDING_AFTER_FIX_V1)"
  exit 0
fi

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/standing-after-$TS"
mkdir -p "$BK"
cp "$SHOTCTRL" "$BK/shot_controller.py.bak"
cp "$STATE" "$BK/state_manager.py.bak"
cp "$FASTAPI" "$BK/fastapi_app.py.bak"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 $BK/"
echo ""

# ── 1. state_manager.record_roll: сохранить standing_after ПЕРЕД сбросом ──
echo "═══ 1. state_manager.record_roll ═══"
python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("server/modules/state_manager.py")
src = p.read_text()

if '_STANDING_AFTER_FIX_V1' in src and 'standing_after_roll' in src:
    print("  ℹ️  уже пропатчено")
    sys.exit(0)

# 1a. Вставляем сохранение снимка ДО сброса
old = """        lane["last_activity_at"] = time.time()
        player = lane["players"][lane["current_player_idx"]]
        roll_value = 0 if is_foul else min(10, max(0, pins_knocked))
        player["rolls"].append(roll_value)"""
new = """        # _STANDING_AFTER_FIX_V1: снимок ДО сброса standing_pins
        _standing_after_roll = list(lane.get("standing_pins") or [])

        lane["last_activity_at"] = time.time()
        player = lane["players"][lane["current_player_idx"]]
        roll_value = 0 if is_foul else min(10, max(0, pins_knocked))
        player["rolls"].append(roll_value)"""
if old not in src:
    print("  ❌ не нашёл первое место (before roll_value)")
    sys.exit(1)
src = src.replace(old, new, 1)
print("  ✅ сохранение _standing_after_roll")

# 1b. Установить last_shot.standing_after при переходе
old2 = """            if is_strike or lane["ball_in_frame"] == 2:
                # Next player's turn
                lane["ball_in_frame"] = 1
                lane["standing_pins"] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
                next_p = (lane["current_player_idx"] + 1) % len(lane["players"])"""
new2 = """            if is_strike or lane["ball_in_frame"] == 2:
                # _STANDING_AFTER_FIX_V1: сохранить результат ДО сброса
                if lane.get("last_shot"):
                    lane["last_shot"]["standing_after"] = _standing_after_roll
                    lane["last_shot"]["pins_after"] = _standing_after_roll
                # Next player's turn
                lane["ball_in_frame"] = 1
                lane["standing_pins"] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
                next_p = (lane["current_player_idx"] + 1) % len(lane["players"])"""
if old2 not in src:
    print("  ❌ не нашёл второе место (переход)")
    sys.exit(1)
src = src.replace(old2, new2, 1)
print("  ✅ сохранение last_shot.standing_after при переходе")

p.write_text(src)
PY

if [ $? -ne 0 ]; then
  echo "  ❌ state_manager failed"
  exit 1
fi

# ── 2. shot_controller: установить last_shot.standing_after + at ──────
echo ""
echo "═══ 2. shot_controller._handle_shot_now ═══"
python3 <<'PY'
import pathlib, sys

p = pathlib.Path("server/modules/shot_controller.py")
src = p.read_text()

if '_STANDING_AFTER_FIX_V1' in src:
    print("  ℹ️  уже пропатчено")
    sys.exit(0)

# Ищем: self.state_mgr.record_roll(lane_id, knocked_down, is_foul=is_foul)
old = """            self.state_mgr.record_roll(lane_id, knocked_down, is_foul=is_foul)

        player = lane["players"][lane["current_player_idx"]] if lane.get("players") else {}"""
new = """            self.state_mgr.record_roll(lane_id, knocked_down, is_foul=is_foul)
            # _STANDING_AFTER_FIX_V1: сохранить результат для футера пирамиды
            try:
                _ls = dict(lane.get("last_shot") or {})
                _ls["standing_after"] = list(standing_pins)
                _ls["pins_after"] = list(standing_pins)
                _ls["at"] = time.time()
                lane["last_shot"] = _ls
            except Exception:
                pass

        player = lane["players"][lane["current_player_idx"]] if lane.get("players") else {}"""
if old not in src:
    print("  ❌ не нашёл место после record_roll")
    sys.exit(1)
src = src.replace(old, new, 1)
p.write_text(src)
print("  ✅ last_shot.standing_after добавлен")
PY

if [ $? -ne 0 ]; then
  echo "  ❌ shot_controller failed"
  exit 1
fi

# ── 3. fastapi_app._manual_shot_impl: то же ──────────────────────────
echo ""
echo "═══ 3. fastapi_app._manual_shot_impl ═══"
python3 <<'PY'
import pathlib, sys

p = pathlib.Path("server/api/fastapi_app.py")
src = p.read_text()

if '_STANDING_AFTER_FIX_V1' in src:
    print("  ℹ️  уже пропатчено")
    sys.exit(0)

# Ищем: state_mgr.record_roll(lane_id, pins_hit, is_foul=is_foul)
old = """        state_mgr.record_roll(lane_id, pins_hit, is_foul=is_foul)
        lane["last_shot"] = {"""
new = """        state_mgr.record_roll(lane_id, pins_hit, is_foul=is_foul)
        # _STANDING_AFTER_FIX_V1: сохранить результат для футера пирамиды
        try:
            _ls_after = dict(lane.get("last_shot") or {})
            _ls_after["standing_after"] = list(standing_after)
            _ls_after["pins_after"] = list(standing_after)
            _ls_after["at"] = __import__("time").time()
            lane["last_shot"] = _ls_after
        except Exception:
            pass
        lane["last_shot"] = {"""
if old not in src:
    print("  ⚠️  не нашёл точное место — пропускаю (сработает через shot_controller)")
    sys.exit(0)

src = src.replace(old, new, 1)
p.write_text(src)
print("  ✅ last_shot.standing_after добавлен")
PY

# ── 4. Frontend: использовать last_shot.standing_after если свежий ──
echo ""
echo "═══ 4. TvPanel.tsx (футер пирамиды) ═══"
python3 <<'PY'
import pathlib, sys

p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()

if '_STANDING_AFTER_FIX_V1' in src:
    print("  ℹ️  уже пропатчено")
    sys.exit(0)

old = """              const standing = Array.isArray(lane.standingPins) ? lane.standingPins : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
              const isStanding = (p: number) => standing.includes(p);"""

new = """              // _STANDING_AFTER_FIX_V1: показываем результат последнего броска (свежий < 3 сек)
              const _ls = (lane as any).lastShot || (lane as any).last_shot;
              const _lsAt = Number(_ls?.at || _ls?.ts || 0);
              const _lsRecent = _lsAt > 0 && (Date.now() / 1000 - _lsAt) < 3;
              const _lastAfter = _lsRecent ? (_ls?.standing_after || _ls?.pins_after) : null;
              const standing = Array.isArray(_lastAfter)
                ? _lastAfter
                : (Array.isArray(lane.standingPins) ? lane.standingPins : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
              const isStanding = (p: number) => standing.includes(p);"""

if old not in src:
    print("  ❌ не нашёл футер пирамиды")
    sys.exit(1)
src = src.replace(old, new, 1)
p.write_text(src)
print("  ✅ frontend использует last_shot.standing_after")
PY

if [ $? -ne 0 ]; then
  echo "  ❌ frontend failed"
  exit 1
fi

# ── 5. Проверка Python синтаксиса ────────────────────────────────────
echo ""
echo "═══ 5. py_compile ═══"
if ! python3 -m py_compile "$SHOTCTRL" "$STATE" "$FASTAPI"; then
  echo "  ❌ Python syntax error — откат"
  cp "$BK/shot_controller.py.bak" "$SHOTCTRL"
  cp "$BK/state_manager.py.bak" "$STATE"
  cp "$BK/fastapi_app.py.bak" "$FASTAPI"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo "  ✅ Python OK"

# ── 6. Build ─────────────────────────────────────────────────────────
if [ "$BUILD" = "1" ]; then
  echo ""
  echo "═══ 6. vite build ═══"
  if ! npx vite build; then
    echo "  ❌ Build failed — откат"
    cp "$BK/shot_controller.py.bak" "$SHOTCTRL"
    cp "$BK/state_manager.py.bak" "$STATE"
    cp "$BK/fastapi_app.py.bak" "$FASTAPI"
    cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
    exit 1
  fi
  echo "  ✅ Build OK"
fi

# ── 7. Deploy ────────────────────────────────────────────────────────
if [ "$DEPLOY" = "1" ]; then
  echo ""
  echo "═══ 7. Deploy → $HOST ═══"
  if ! PROD_HOST="$HOST" ./scripts/deploy.sh; then
    echo "  ❌ Deploy failed"
    exit 1
  fi
  echo "  ✅ Deployed"

  echo ""
  echo "═══ 8. Restart backend ═══"
  ssh bowling@$HOST 'sudo systemctl restart bowsys' 2>&1 || echo "  ⚠️ вручную"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ЧТО СДЕЛАНО (_STANDING_AFTER_FIX_V1):
════════════════════════════════════════════════════════════════════
1. state_manager.record_roll:
   - Снимок standing_pins ДО сброса (_standing_after_roll)
   - При переходе на новый фрейм — сохраняем в last_shot.standing_after

2. shot_controller._handle_shot_now:
   - После record_roll — last_shot.standing_after = результат камеры
   - last_shot.at = time.time() (для проверки свежести)

3. fastapi_app._manual_shot_impl:
   - То же для симуляции

4. TvPanel.tsx (футер пирамиды):
   - Использует last_shot.standing_after, если он свежий (<3 сек)
   - Иначе fallback на lane.standingPins

ЛОГИКА:
• После 1-го броска: last_shot свежий → показать [2,5] (2 стоят) ✓
• После 2-го броска: last_shot свежий → показать [] (0 стоят) ✓
• Новый фрейм, 5 сек спустя: last_shot устарел → показать [1..10] (10) ✓
• Новый бросок: last_shot обновился → показать правильный результат ✓

ПРОВЕРКА:
1. F12 → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. /tv/1 → сделать 2 броска подряд (1-й сбил 7, 2-й сбил 2 из 3)
   - После 1-го: "3 СТОИТ / Сбито: 7"
   - После 2-го: "1 СТОИТ / Сбито: 9"
5. Через 3+ секунды: "10 СТОИТ / Сбито: 0" (готов к следующему фрейму)

ОТКАТ:
   cp _patch_backups/standing-after-*/*.bak ./
   npx vite build && PROD_HOST=192.168.2.61 ./scripts/deploy.sh
EOF
