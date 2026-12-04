#!/usr/bin/env bash
# fix_first_throw_v2.sh
#   Фиксит 1st-ball preflight CYCLE:
#     1. Case G (1st + 0 pins) → SKIP (было CYCLE)
#     2. Case B (1st + <10 pins) → SKIP по умолчанию (opt-in через preflightCycleOnPartial1st)
#     3. POWER_ON: лог + опциональный skip если pinsetter уже ON
#
#   Идемпотентен. Backup в _patch_backups/first-throw-v2-<ts>/
set -uo pipefail

ROOT=/home/rog/BoWSys
FASTAPI=server/api/fastapi_app.py
DEPLOY=0
BUILD=1
for a in "$@"; do
  case "$a" in
    --deploy)     DEPLOY=1 ;;
    --no-deploy)  DEPLOY=0 ;;
    --no-build)   BUILD=0 ;;
    --build)      BUILD=1 ;;
    -h|--help)    sed -n '2,12p' "$0"; exit 0 ;;
    *) echo "Unknown arg: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[[ -f "$FASTAPI" ]] || { echo "❌ $FASTAPI not found"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/first-throw-v2-$TS"
mkdir -p "$BK"
cp "$FASTAPI" "$BK/fastapi_app.py.bak"
echo "📦 Backup → $BK/"

# ── 1. Case G: 1st + 0 pins → SKIP ────────────────────────────────────
echo ""
echo "═══ 1. Case G: 1st + 0 pins → SKIP ═══"
python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("server/api/fastapi_app.py")
src = p.read_text()

MARKER = "PREFLIGHT_G_SKIP_V1"
if MARKER in src:
    print("   ℹ️  Case G уже пропатчен")
    sys.exit(0)

# Полная замена Case G (включая try/except)
old_case_g = re.compile(
    r'[ \t]*# ─── Case G:[^\n]*\n'
    r'[ \t]*if \(not _pf_2nd\) and _pf_camera_ok and len\(_pf_standing\) == 0:\n'
    r'[ \t]*logger\.warning\([^\n]*\n'
    r'[ \t]*try:\n'
    r'[ \t]*await udp_sender\.cycle\([^\n]*\n'
    r'[ \t]*await asyncio\.sleep\([^\n]*\n'
    r'[ \t]*if isinstance\(_pf_lane, dict\):\n'
    r'[ \t]*_pf_lane\["pinsetter_2nd"\] = False\n'
    r'[ \t]*return _pf_save\([^\n]*\n'
    r'[ \t]*except Exception as _pf_e:\n'
    r'[ \t]*logger\.error\([^\n]*\n'
)
new_case_g = (
    '            # ─── Case G (FIXED): 1st + 0 pins → SKIP (не CYCLE — глюк камеры) ───\n'
    '            # PREFLIGHT_G_SKIP_V1\n'
    '            if (not _pf_2nd) and _pf_camera_ok and len(_pf_standing) == 0:\n'
    '                logger.warning("[Preflight v4] lane=%s: 1st+0 pins (camera glitch) → SKIP, 2ND stays LOW", lane_id)\n'
    '                return _pf_save("skip_1st_zero_pins_camera_glitch", _pf_standing, _pf_standing, False)\n'
)

new_src, n = old_case_g.subn(new_case_g, src)
if n == 1:
    src = new_src
    print("   ✅ Case G → SKIP (CYCLE полностью удалён)")
else:
    print(f"   ❌ Case G pattern matched {n} times, expected 1 — пришли контекст")
    sys.exit(1)

p.write_text(src)
PY

# ── 2. Case B: 1st + <10 pins → SKIP по умолчанию ────────────────────
echo ""
echo "═══ 2. Case B: 1st + <10 pins → SKIP ═══"
python3 <<'PY'
import pathlib, sys

p = pathlib.Path("server/api/fastapi_app.py")
src = p.read_text()

MARKER = "PREFLIGHT_B_SKIP_V1"
if MARKER in src:
    print("   ℹ️  Case B уже пропатчен")
    sys.exit(0)

old_b = 'if (not _pf_2nd) and _pf_camera_ok and 0 < len(_pf_standing) < 10:'
new_b = (
    '# PREFLIGHT_B_SKIP_V1: default SKIP for 1st ball partial pins\n'
    '            if (not _pf_2nd) and _pf_camera_ok and 0 < len(_pf_standing) < 10:\n'
    '                if not bool(_pf_gs.get("preflightCycleOnPartial1st", False)):\n'
    '                    logger.info("[Preflight v4] lane=%s: 1st+%d pins → SKIP (trust 10, no cycle)", lane_id, len(_pf_standing))\n'
    '                    return _pf_save("skip_1st_partial_trust_10", _pf_standing, None, False)\n'
    '                # else: opt-in CYCLE+STRIKE (legacy)'
)
if old_b in src:
    src = src.replace(old_b, new_b, 1)
    p.write_text(src)
    print("   ✅ Case B: SKIP по умолчанию (opt-in через preflightCycleOnPartial1st)")
else:
    print("   ⚠️  Case B pattern not found — пришли контекст строк 2069-2082")
    sys.exit(1)
PY

# ── 3. POWER_ON logging ────────────────────────────────────────────────
echo ""
echo "═══ 3. POWER_ON logging ═══"
python3 <<'PY'
import pathlib, sys

p = pathlib.Path("server/api/fastapi_app.py")
src = p.read_text()

MARKER = "POWER_ON_LOG_V1"
if MARKER in src:
    print("   ℹ️  POWER_ON уже логируется")
    sys.exit(0)

old = (
    '        fbox_ip = registry_mgr.get_fbox_ip_for_lane(lane_id)\n'
    '        if fbox_ip:\n'
    '            udp_sender.power_on(fbox_ip)'
)
new = (
    '        fbox_ip = registry_mgr.get_fbox_ip_for_lane(lane_id)\n'
    '        # POWER_ON_LOG_V1\n'
    '        if fbox_ip:\n'
    '            _pwr_on = False\n'
    '            try:\n'
    '                _dev = registry_mgr.get_device(f"fbox_lane{lane_id}") or {}\n'
    '                _pwr_on = bool((_dev.get("relays") or {}).get("pwr"))\n'
    '            except Exception:\n'
    '                pass\n'
    '            _pwr_skip = bool((settings_mgr.get().get("gameSettings") or {}).get("skipPowerOnIfAlreadyOn", True))\n'
    '            if _pwr_on and _pwr_skip:\n'
    '                logger.info("[start_game] lane=%d: pinsetter already ON — skip POWER_ON", lane_id)\n'
    '            else:\n'
    '                logger.info("[start_game] lane=%d: sending POWER_ON to %s (pwr_on=%s)", lane_id, fbox_ip, _pwr_on)\n'
    '                udp_sender.power_on(fbox_ip)'
)
if old in src:
    src = src.replace(old, new, 1)
    p.write_text(src)
    print("   ✅ POWER_ON: лог + опциональный skip (skipPowerOnIfAlreadyOn, default true)")
else:
    print("   ⚠️  POWER_ON pattern not found — пропускаю")
PY

# ── py_compile ────────────────────────────────────────────────────────
echo ""
echo "═══ py_compile ═══"
if ! python3 -m py_compile "$FASTAPI"; then
    echo "   ❌ syntax error — откат"
    cp "$BK/fastapi_app.py.bak" "$FASTAPI"
    exit 1
fi
echo "   ✅ OK"

echo ""
echo "═══ Diff ═══"
diff -u "$BK/fastapi_app.py.bak" "$FASTAPI" | grep -E '^[+-].*(PREFLIGHT_|POWER_ON_LOG|Case G|Case B|skip_|_pwr_)' | sed 's/^/   /' || true

# ── Build ─────────────────────────────────────────────────────────────
if [[ "$BUILD" == "1" ]]; then
    echo ""
    echo "═══ vite build ═══"
    if ! npx vite build; then
        echo "   ❌ build failed — откат"
        cp "$BK/fastapi_app.py.bak" "$FASTAPI"
        exit 1
    fi
    echo "   ✅ Build OK"
fi

# ── Deploy с проверкой сети ───────────────────────────────────────────
if [[ "$DEPLOY" == "1" ]]; then
    if [[ "$BUILD" != "1" ]]; then
        echo "⚠️  --deploy без --build — отказ"
        exit 1
    fi
    echo ""
    echo "═══ Проверка сети до прода ═══"
    if ! ping -c 1 -W 2 192.168.2.61 >/dev/null 2>&1; then
        echo "   ❌ 192.168.2.61 не пингуется — deploy пропущен"
        echo ""
        echo "   Проверь: питание сервера, сетевой кабель, IP"
        echo "   Потом: PROD_HOST=192.168.2.61 ./scripts/deploy.sh"
        exit 1
    fi
    echo "   ✅ Прод доступен"
    echo ""
    echo "═══ Deploy ═══"
    if ! PROD_HOST=192.168.2.61 ./scripts/deploy.sh; then
        echo "   ❌ deploy failed"
        exit 1
    fi
    echo "   ✅ Deployed"

    echo ""
    echo "═══ Restart + проверка ═══"
    ssh bowling@192.168.2.61 'sudo systemctl restart bowsys' 2>&1 || \
        echo "   ⚠️  перезапусти вручную"
    sleep 2
    ssh bowling@192.168.2.61 'journalctl -u bowsys -n 10 --no-pager | grep -E "Starting|BOOT"' 2>&1 | sed 's/^/   /'
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ЧТО ИЗМЕНИЛОСЬ:
════════════════════════════════════════════════════════════════════
Case G (было): 1st + камера = [] (0 pins) → CYCLE → 2ND HIGH ✗
Case G (стало): 1st + камера = [] → SKIP + warning, 2ND LOW ✓

Case B (было): 1st + 1-9 pins → CYCLE + STRIKE ✗
Case B (стало): 1st + 1-9 pins → SKIP (opt-in через preflightCycleOnPartial1st)

POWER_ON: лог + skip если pinsetter уже ON (skipPowerOnIfAlreadyOn=true)

════════════════════════════════════════════════════════════════════
ТЕСТ (после деплоя):
════════════════════════════════════════════════════════════════════
1. Стоп → ПУСК игры
2. Логи:
   ssh bowling@192.168.2.61 'journalctl -u bowsys -n 50 | grep -E "start_game|Preflight"'

Ожидаемо:
   [start_game] lane=1: pinsetter already ON — skip POWER_ON
   или
   [start_game] lane=1: sending POWER_ON to ... (pwr_on=False)

   [Preflight v4] lane=1: 1st+10 → SKIP                               ← хорошо
   [Preflight v4] lane=1: 1st+0 pins (camera glitch) → SKIP           ← Case G fixed
   [Preflight v4] lane=1: 1st+8 pins → SKIP (trust 10, no cycle)      ← Case B fixed

3. Пинсеттер НЕ должен крутиться при старте.

4. Если ВСЁ РАВНО крутит — это POWER_ON на железе (не preflight).
   Тогда в FBox firmware POWER_ON должен быть без cycle.
   Или в settings.json добавь: "skipPowerOnIfAlreadyOn": true (уже default).

════════════════════════════════════════════════════════════════════
⚠️  192.168.2.61 недоступен (No route to host)
Fix не доставлен на прод. Восстанови сеть, потом:
   PROD_HOST=192.168.2.61 ./scripts/deploy.sh
════════════════════════════════════════════════════════════════════
EOF
