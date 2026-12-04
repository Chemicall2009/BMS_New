#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

FA="server/api/fastapi_app.py"
[[ -f "$FA" ]] || exit 1

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/preflight-v4-$TS"
mkdir -p "$BACKUP/server/api"
cp "$FA" "$BACKUP/server/api/"
echo "Backup → $BACKUP"

FA="$FA" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["FA"]); src = p.read_text()
orig = src

# ═══════════════════════════════════════════════════════════
# Заменить ВЕСЬ блок PREFLIGHT_V3_GUARD на новую версию
# ═══════════════════════════════════════════════════════════
start_marker = '# === PREFLIGHT_V3_GUARD ==='
end_marker = '# === /PREFLIGHT_V3_GUARD ==='

start = src.find(start_marker)
end = src.find(end_marker)
if start < 0 or end < 0:
    print("  [FAIL] PREFLIGHT_V3_GUARD маркеры не найдены")
    sys.exit(2)

end_full = end + len(end_marker)

new_block = '''# === PREFLIGHT_V4_GUARD (USBC/IBF-совместимая логика) ===
        # Таблица решений:
        #   pinsetter_2nd=False + 10 pins   → SKIP (не CYCLE, иначе сломается флаг)
        #   pinsetter_2nd=False + <10 pins  → CYCLE(700) + sleep(2600) + STRIKE_PULSE(700)
        #   pinsetter_2nd=True  + 10 pins   → HALF_CYCLE(700) — не сметать кегли
        #   pinsetter_2nd=True  + <10 pins  → CYCLE(700) — стандартный
        #   camera offline + False          → SKIP (доверяем флагу)
        #   camera offline + True           → CYCLE
        #   rakeControlEnabled=False        → SKIP (ничего не шлём)
        #   preflightEnabled=False          → SKIP (ничего не шлём)
        try:
            _pf_lane = state_mgr.lanes.get(lane_id) or state_mgr.lanes.get(str(lane_id))
            _pf_2nd = bool((_pf_lane or {}).get("pinsetter_2nd", False))
            _pf_gs = (settings_mgr.get() or {}).get("gameSettings", {}) or {}

            # Проверка preflightEnabled
            if not bool(_pf_gs.get("preflightEnabled", True)):
                logger.info("[Preflight v4] lane=%s: disabled (preflightEnabled=False)", lane_id)
                return {"ok": True, "skipped": True, "reason": "preflight_disabled"}

            # Проверка rakeControlEnabled
            if not bool(_pf_gs.get("rakeControlEnabled", True)):
                logger.info("[Preflight v4] lane=%s: disabled (rakeControlEnabled=False)", lane_id)
                return {"ok": True, "skipped": True, "reason": "rake_control_off"}

            _pf_fbox = registry_mgr.get_fbox_ip_for_lane(lane_id)
            _pf_standing = None
            _pf_camera_ok = False
            if _pf_fbox:
                try:
                    _pf_standing = await camera_client.get_standing_pins(lane_id)
                    _pf_camera_ok = _pf_standing is not None
                except Exception as _pf_ce:
                    logger.warning("[Preflight v4] camera error: %s", _pf_ce)
                    _pf_standing = None

            _pf_cyc = int(_pf_gs.get("pulseCycleMs", 700))
            _pf_half = int(_pf_gs.get("pulseHalfCycleMs", 700))
            _pf_strike = int(_pf_gs.get("pulseStrikeMs", 700))
            _pf_mod_wait = int(_pf_gs.get("strikeModifierWindowMs", 2600))
            _pf_cw = float(_pf_gs.get("preflightCycleWaitSec", 5.0))

            def _pf_save(action: str, before, after, was_2nd: bool):
                _r = {"running": False, "was_2nd": was_2nd, "camera_ok": _pf_camera_ok,
                      "pins_before": before, "pins_after": after, "action": action}
                if isinstance(_pf_lane, dict):
                    _pf_lane["preflight"] = _r
                return {"ok": True, **_r}

            # ─── Case C: 1st + 10 pins → SKIP (не ломаем флаг) ───
            if (not _pf_2nd) and _pf_camera_ok and len(_pf_standing) == 10:
                logger.info("[Preflight v4] lane=%s: 1st+10 → SKIP", lane_id)
                return _pf_save("skip_1st_all_standing", _pf_standing, _pf_standing, False)

            # ─── Case D: camera offline + 1st → SKIP (доверяем флагу) ───
            if (not _pf_2nd) and (not _pf_camera_ok):
                logger.info("[Preflight v4] lane=%s: camera offline + 1st → SKIP", lane_id)
                return _pf_save("skip_camera_offline_1st", None, None, False)

            # ─── Case B: 1st + <10 pins → CYCLE + STRIKE_PULSE ───
            if (not _pf_2nd) and _pf_camera_ok and 0 < len(_pf_standing) < 10:
                logger.info("[Preflight v4] lane=%s: 1st+%d → CYCLE(%d)+sleep(%d)+STRIKE_PULSE(%d)",
                            lane_id, len(_pf_standing), _pf_cyc, _pf_mod_wait, _pf_strike)
                try:
                    await udp_sender.cycle(_pf_fbox, _pf_cyc)
                    await asyncio.sleep(_pf_mod_wait / 1000.0)
                    await udp_sender.strike_pulse(_pf_fbox, _pf_strike)
                    await asyncio.sleep(_pf_cw)
                    if isinstance(_pf_lane, dict):
                        _pf_lane["pinsetter_2nd"] = False
                    return _pf_save("cycle_plus_strike_1st_partial", _pf_standing, None, False)
                except Exception as _pf_e:
                    logger.error("[Preflight v4] CYCLE+STRIKE failed: %s", _pf_e)

            # ─── Case A: 2nd + 10 pins → HALF_CYCLE (не сметать) ───
            if _pf_2nd and _pf_camera_ok and len(_pf_standing) == 10:
                logger.info("[Preflight v4] lane=%s: 2nd+10 → HALF_CYCLE(%d)", lane_id, _pf_half)
                try:
                    await udp_sender.half_cycle(_pf_fbox, _pf_half)
                    await asyncio.sleep(_pf_cw)
                    if isinstance(_pf_lane, dict):
                        _pf_lane["pinsetter_2nd"] = False
                    return _pf_save("half_cycle_2nd_to_1st", _pf_standing, _pf_standing, True)
                except Exception as _pf_e:
                    logger.error("[Preflight v4] HALF_CYCLE failed: %s", _pf_e)

            # ─── Case E: 2nd + <10 pins → CYCLE (стандарт) ───
            if _pf_2nd and _pf_camera_ok and 0 <= len(_pf_standing) < 10:
                logger.info("[Preflight v4] lane=%s: 2nd+%d → CYCLE(%d)", lane_id, len(_pf_standing), _pf_cyc)
                try:
                    await udp_sender.cycle(_pf_fbox, _pf_cyc)
                    await asyncio.sleep(_pf_cw)
                    if isinstance(_pf_lane, dict):
                        _pf_lane["pinsetter_2nd"] = False
                    return _pf_save("cycle_2nd_partial", _pf_standing, None, True)
                except Exception as _pf_e:
                    logger.error("[Preflight v4] CYCLE failed: %s", _pf_e)

            # ─── Case F: camera offline + 2nd → CYCLE ───
            if _pf_2nd and (not _pf_camera_ok):
                logger.info("[Preflight v4] lane=%s: camera offline + 2nd → CYCLE(%d)", lane_id, _pf_cyc)
                try:
                    await udp_sender.cycle(_pf_fbox, _pf_cyc)
                    await asyncio.sleep(_pf_cw)
                    if isinstance(_pf_lane, dict):
                        _pf_lane["pinsetter_2nd"] = False
                    return _pf_save("cycle_camera_offline_2nd", None, None, True)
                except Exception as _pf_e:
                    logger.error("[Preflight v4] CYCLE failed: %s", _pf_e)
        except Exception as _pf_outer:
            logger.warning("[Preflight v4] guard skipped: %s", _pf_outer)
        # === /PREFLIGHT_V4_GUARD ==='''

src = src[:start] + new_block + src[end_full:]
p.write_text(src)
print("  ✅ PREFLIGHT_V3_GUARD → PREFLIGHT_V4_GUARD (все 7 case)")
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/server/api/fastapi_app.py" "$FA"; exit 1; }

python3 -m py_compile "$FA" && echo "  ✅ syntax OK" || { cp "$BACKUP/server/api/fastapi_app.py" "$FA"; exit 1; }

# ═══════════════════════════════════════════════════════════
# Проверка
# ═══════════════════════════════════════════════════════════
echo ""
echo "── Verification ──"
echo -n "  PREFLIGHT_V4_GUARD:       "; grep -c 'PREFLIGHT_V4_GUARD' "$FA" || true
echo -n "  Case C (1st+10 SKIP):     "; grep -c 'skip_1st_all_standing' "$FA" || true
echo -n "  Case D (camera offline):  "; grep -c 'skip_camera_offline_1st' "$FA" || true
echo -n "  Case B (STRIKE_PULSE):    "; grep -c 'cycle_plus_strike_1st_partial' "$FA" || true
echo -n "  Case A (HALF_CYCLE):      "; grep -c 'half_cycle_2nd_to_1st' "$FA" || true
echo -n "  Case E (2nd+<10 CYCLE):   "; grep -c 'cycle_2nd_partial' "$FA" || true
echo -n "  Case F (camera + 2nd):    "; grep -c 'cycle_camera_offline_2nd' "$FA" || true
echo -n "  preflightEnabled check:   "; grep -c 'preflight_disabled' "$FA" || true

# ═══════════════════════════════════════════════════════════
# Build не нужен (только Python), но rebuild для консистентности
# ═══════════════════════════════════════════════════════════
echo ""
echo "── BUILD (frontend не изменился, пропускаю) ──"

echo ""
echo "════════ ГОТОВО ════════"
echo ""
echo "Дальше:"
echo "  PROD_HOST=192.168.2.61 ./scripts/deploy.sh"
echo ""
echo "Проверка после деплоя:"
echo "  bash scripts/patches/test_prod_19261.sh"
