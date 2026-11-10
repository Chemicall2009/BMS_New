#!/usr/bin/env python3
"""v5.9.2-fix-v2: единый фикс (без try/finally — используем stuck detection)."""
from __future__ import annotations
import re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _r(rel): return (ROOT / rel).read_text(encoding="utf-8")
def _w(rel, t): (ROOT / rel).write_text(t, encoding="utf-8")


def patch_shot_controller(dry):
    rel = "server/modules/shot_controller.py"
    if not (ROOT / rel).is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = _r(rel)
    applied = 0

    # 1.1 cycle_sent_at fix
    old_1 = '            elapsed_ms = (time.time() - cycle_sent_at) * 1000\n'
    new_1 = '            cycle_sent_at = lane.get("_cycle_sent_at", time.time())\n            elapsed_ms = (time.time() - cycle_sent_at) * 1000\n'
    if old_1 in text and 'cycle_sent_at = lane.get("_cycle_sent_at"' not in text:
        text = text.replace(old_1, new_1, 1)
        print("  v 1.1 _handle_shot_now: cycle_sent_at = lane.get(...)")
        applied += 1
    else:
        print("  = 1.1 cycle_sent_at уже с lane.get()" if 'cycle_sent_at = lane.get' in text else "  ! 1.1 anchor не найден")

    # 1.2 _decide_action: half_cycle → mod_1_2 (5 regex)
    rc = 0
    text, c = re.subn(
        r'(if ball == 1:\s*\n\s*if standing == 0:\s*\n\s*return "strike_pulse"\s*\n\s*if standing == 10:\s*\n\s*)return "half_cycle"',
        r'\1return "mod_1_2"', text)
    rc += c
    text, c = re.subn(
        r'(if standing == 9:\s*\n\s*removed = sorted\(set\(prev_standing\) - set\(standing_pins\)\)\s*\n\s*if removed and set\(removed\)\.issubset\(\{7, 10\}\):\s*\n\s*)return "half_cycle"',
        r'\1return "mod_1_2"', text)
    rc += c
    text, c = re.subn(
        r'(if ball == 2:\s*\n\s*if standing == 10:\s*\n\s*)return "half_cycle"',
        r'\1return "mod_1_2"', text)
    rc += c
    text, c = re.subn(
        r'(if ball == 3:\s*\n\s*if standing == 0:\s*\n\s*return "strike_pulse"\s*\n\s*if standing == 10:\s*\n\s*)return "half_cycle"',
        r'\1return "mod_1_2"', text)
    rc += c
    text, c = re.subn(
        r'(if is_foul:\s*\n\s*)return "half_cycle" if standing == 10 else "standard"',
        r'\1return "mod_1_2" if standing == 10 else "standard"', text)
    rc += c
    if rc:
        print(f"  v 1.2 _decide_action: half_cycle → mod_1_2 ({rc} случаев)")
        applied += 1
    else:
        print("  = 1.2 _decide_action уже mod_1_2")

    # 1.3 action in: добавить mod_1_2
    old_3 = '        if action in ("strike_pulse", "half_cycle") and fbox_ip:'
    new_3 = '        if action in ("strike_pulse", "mod_1_2", "half_cycle") and fbox_ip:'
    if old_3 in text:
        text = text.replace(old_3, new_3, 1)
        print("  v 1.3 action in: добавлен mod_1_2")
        applied += 1
    else:
        print("  = 1.3 action in уже с mod_1_2" if '"strike_pulse", "mod_1_2", "half_cycle"' in text else "  ! 1.3 anchor не найден")

    # 1.3b обработчик mod_1_2 в if/elif
    old_3b = '''            elif action == "half_cycle":
                self._send_half_cycle(fbox_ip)'''
    new_3b = '''            elif action == "half_cycle":
                self._send_half_cycle(fbox_ip)  # legacy
            elif action == "mod_1_2":
                logger.info("Lane %d: MOD_1_2 (1/2 pulse only) at T=%.0f ms", lane_id, actual_ms)
                self._send_mod_12(fbox_ip)'''
    if old_3b in text and 'elif action == "mod_1_2"' not in text:
        text = text.replace(old_3b, new_3b, 1)
        print("  v 1.3b обработчик elif action == mod_1_2")
        applied += 1
    else:
        print("  = 1.3b mod_1_2 handler уже есть" if 'elif action == "mod_1_2"' in text else "  ! 1.3b anchor не найден")

    # 1.4 Disable early guard
    old_4 = '''    def _schedule_early_guard(self, lane_id: int, to_pins_ms: int) -> None:
        """Грабли вниз сразу после подлёта шара, не дожидаясь позднего SHOT_NOW."""
        if not self._rake_control_enabled():
            return'''
    new_4 = '''    def _schedule_early_guard(self, lane_id: int, to_pins_ms: int) -> None:
        """v5.9.2: DISABLED. CYCLE отправляется только на SHOT_NOW."""
        return
        # ─── отключено в v5.9.2 (дублировало CYCLE) ───
        if not self._rake_control_enabled():
            return'''
    if old_4 in text:
        text = text.replace(old_4, new_4, 1)
        print("  v 1.4 early guard DISABLED")
        applied += 1
    else:
        print("  = 1.4 early guard уже отключён" if 'v5.9.2: DISABLED. CYCLE отправляется только на SHOT_NOW' in text else "  ! 1.4 anchor не найден")

    # 1.5 _shot_now_started_at — просто добавить timestamp (без try)
    old_5 = '        lane["_shot_now_processing"] = True\n'
    new_5 = '        lane["_shot_now_processing"] = True\n        lane["_shot_now_started_at"] = time.time()\n'
    if old_5 in text and '_shot_now_started_at' not in text:
        text = text.replace(old_5, new_5, 1)
        print("  v 1.5 _handle_shot_now: +_shot_now_started_at")
        applied += 1
    else:
        print("  = 1.5 _shot_now_started_at уже есть" if '_shot_now_started_at' in text else "  ! 1.5 anchor не найден")

    # 1.6 stuck detection BD1
    old_6 = '''        if lane.get("_shot_processing") or lane.get("shot_state") in (
                ShotStatus.BD1_WAIT, ShotStatus.BD2_WAIT,
                ShotStatus.GUARD_DOWN, ShotStatus.SHOT_READY, ShotStatus.AWAIT_MANUAL):
            logger.warning("Lane %d: BD1 ignored — previous shot still processing (state=%s)",
                           lane_id, lane.get("shot_state"))
            return'''
    new_6 = '''        if lane.get("_shot_processing") or lane.get("shot_state") in (
                ShotStatus.BD1_WAIT, ShotStatus.BD2_WAIT,
                ShotStatus.GUARD_DOWN, ShotStatus.SHOT_READY, ShotStatus.AWAIT_MANUAL):
            _now_ts = time.time()
            _started = lane.get("_shot_now_started_at") or lane.get("_last_bd1_at") or 0
            if _started and (_now_ts - _started) > 20:
                logger.warning("Lane %d: state STUCK for %.0fs — FORCE RESET",
                               lane_id, _now_ts - _started)
                lane["_shot_processing"] = False
                lane["_shot_now_processing"] = False
                lane["shot_state"] = ShotStatus.IDLE
                lane.pop("_shot_now_started_at", None)
            else:
                logger.warning("Lane %d: BD1 ignored — previous shot still processing (state=%s)",
                               lane_id, lane.get("shot_state"))
                return'''
    if old_6 in text and 'state STUCK for' not in text:
        text = text.replace(old_6, new_6, 1)
        print("  v 1.6 _handle_bd1_trip: stuck detection (>20s)")
        applied += 1
    else:
        print("  = 1.6 stuck BD1 уже есть" if 'state STUCK for' in text else "  ! 1.6 anchor не найден")

    # 1.7 stuck detection SHOT_NOW
    old_7 = '''        if lane.get("_shot_now_processing"):
            logger.warning("Lane %d: duplicate SHOT_NOW ignored", lane_id)
            return'''
    new_7 = '''        if lane.get("_shot_now_processing"):
            _started = lane.get("_shot_now_started_at") or 0
            if _started and (time.time() - _started) > 15:
                logger.warning("Lane %d: SHOT_NOW STUCK for %.0fs — force reset",
                               lane_id, time.time() - _started)
                lane["_shot_now_processing"] = False
                lane["_shot_processing"] = False
                lane["shot_state"] = ShotStatus.IDLE
                lane.pop("_shot_now_started_at", None)
            else:
                logger.warning("Lane %d: duplicate SHOT_NOW ignored", lane_id)
                return'''
    if old_7 in text and 'SHOT_NOW STUCK for' not in text:
        text = text.replace(old_7, new_7, 1)
        print("  v 1.7 _handle_shot_now: stuck detection (>15s)")
        applied += 1
    else:
        print("  = 1.7 stuck SHOT_NOW уже есть" if 'SHOT_NOW STUCK for' in text else "  ! 1.7 anchor не найден")

    if applied == 0:
        print("  = ничего не изменено")
        return 0, 1, 0

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        print(f"  x syntax: {e}")
        return 0, 0, 1

    if not dry:
        _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


def patch_main(dry):
    rel = "server/main.py"
    if not (ROOT / rel).is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = _r(rel)
    if "sync_config_on_boot" in text:
        print("  = sync уже есть")
        return 0, 1, 0
    anchor = '    app = create_app(\n'
    if anchor not in text:
        print("  ! anchor not found")
        return 0, 0, 1

    inject = '''    # v5.9.2: синхронизация таймеров с FBox при старте сервера
    async def sync_config_on_boot():
        await asyncio.sleep(3)
        try:
            _gs = settings_mgr.get().get("gameSettings", {}) or {}
            _timers = "SET_TIMERS:bd2=%d:safety=%d:post=%d:foul=%d:guard=%d" % (
                int(_gs.get("sensorFaultWaitMs", 4600)),
                int(_gs.get("safetyToPinsMs", 3500)),
                int(_gs.get("postImpactMs", 2600)),
                int(_gs.get("foulLockMs", 800)),
                int(_gs.get("safeGuardMs", 2500)),
            )
            _idle = int(_gs.get("pwrIdleTimeoutSec", 70))
            _pol = _gs.get("sensorPolarity") or {}
            for _key, _dev in list(registry_mgr.devices.items()):
                _ip = _dev.get("ip")
                if not _ip or _dev.get("status") != "ok":
                    continue
                try:
                    udp_sender.set_idle_timeout(_ip, _idle)
                    udp_sender.send_command(_ip, _timers)
                    if _pol:
                        udp_sender.set_polarity(_ip,
                            bd1=_pol.get("bd1"), bd2=_pol.get("bd2"),
                            fol=_pol.get("fol"), nd2=_pol.get("2nd"))
                    logger.info("[BOOT] synced config → %s (idle=%ds)", _ip, _idle)
                except Exception as _e:
                    logger.warning("[BOOT] sync %s failed: %s", _ip, _e)
        except Exception as e:
            logger.warning("[BOOT] sync_config_on_boot failed: %s", e)

    asyncio.create_task(sync_config_on_boot())

''' + anchor
    text = text.replace(anchor, inject, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        print(f"  x syntax: {e}"); return 0, 0, 1
    if not dry:
        _backup(rel); _w(rel, text)
    print("  v main.py: +sync_config_on_boot")
    return 1, 0, 0


def main(dry):
    print("v5.9.2-fix-v2: единый фикс (без try/finally)")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("shot_controller.py: все критичные баги",  patch_shot_controller),
        ("main.py: +sync_config_on_boot",           patch_main),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print("\nДальше:")
        print("  ./scripts/deploy.sh    ← выгрузить на prod")
        print("  # После deploy — PowerShell на Windows:")
        print('  $body = @{ gameSettings = @{ strikeModifierWindowMs = 2600; pwrIdleTimeoutSec = 70 } } | ConvertTo-Json -Depth 3')
        print('  Invoke-RestMethod -Method Put -Uri "http://192.168.2.20:3000/api/settings" -ContentType "application/json" -Body $body')
        print("  # Reset залипших:")
        print('  1..4 | ForEach-Object { Invoke-RestMethod -Method Post -Uri "http://192.168.2.20:3000/api/debug/lanes/$_/reset_state" -ContentType "application/json" -Body "{}" }')
    return 0 if te == 0 else 1


if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
