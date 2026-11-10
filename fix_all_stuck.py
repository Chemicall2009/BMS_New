#!/usr/bin/env python3
"""v5.9.2-fix: единый фикс всех критичных багов (stuck state, cycle_sent_at, half_cycle→mod_1_2)."""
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


# ═══════════════════════════════════════════════════════════════════════
# 1. shot_controller.py — главные фиксы
# ═══════════════════════════════════════════════════════════════════════
def patch_shot_controller(dry):
    rel = "server/modules/shot_controller.py"
    if not (ROOT / rel).is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = _r(rel)
    applied = 0

    # ─── 1.1 cycle_sent_at → lane.get() ───
    old_1 = '            elapsed_ms = (time.time() - cycle_sent_at) * 1000\n'
    new_1 = '            cycle_sent_at = lane.get("_cycle_sent_at", time.time())\n            elapsed_ms = (time.time() - cycle_sent_at) * 1000\n'
    if old_1 in text and 'cycle_sent_at = lane.get("_cycle_sent_at"' not in text:
        text = text.replace(old_1, new_1, 1)
        print("  v _handle_shot_now: cycle_sent_at = lane.get(...)")
        applied += 1
    else:
        print("  = cycle_sent_at уже с lane.get()" if 'cycle_sent_at = lane.get' in text else "  ! cycle_sent_at anchor не найден")

    # ─── 1.2 _decide_action: half_cycle → mod_1_2 ───
    # Сначала добавим обработку action == "mod_1_2"
    old_2a = '''            elif action == "half_cycle":
                logger.info("Lane %d: MOD_1_2 (1/2 pulse only, no CYC) at T=%.0f ms",
                            lane_id, actual_ms)
                self._send_mod_12(fbox_ip)'''
    # Проверим, что есть альтернативный вариант (старый)
    old_2b = '''            elif action == "half_cycle":
                self._send_mod_12(fbox_ip)'''
    old_2c = '''            elif action == "half_cycle":
                self._send_half_cycle(fbox_ip)'''

    # Заменяем _decide_action return значения
    replace_count = 0
    # ball==1 standing==10 → mod_1_2
    text, c = re.subn(
        r'(if ball == 1:\s*\n\s*if standing == 0:\s*\n\s*return "strike_pulse"\s*\n\s*if standing == 10:\s*\n\s*)return "half_cycle"',
        r'\1return "mod_1_2"',
        text
    )
    replace_count += c
    # ball==1 standing==9 tap → mod_1_2
    text, c = re.subn(
        r'(if standing == 9:\s*\n\s*removed = sorted\(set\(prev_standing\) - set\(standing_pins\)\)\s*\n\s*if removed and set\(removed\)\.issubset\(\{7, 10\}\):\s*\n\s*)return "half_cycle"',
        r'\1return "mod_1_2"',
        text
    )
    replace_count += c
    # ball==2 standing==10 → mod_1_2
    text, c = re.subn(
        r'(if ball == 2:\s*\n\s*if standing == 10:\s*\n\s*)return "half_cycle"',
        r'\1return "mod_1_2"',
        text
    )
    replace_count += c
    # ball==3 standing==10 → mod_1_2
    text, c = re.subn(
        r'(if ball == 3:\s*\n\s*if standing == 0:\s*\n\s*return "strike_pulse"\s*\n\s*if standing == 10:\s*\n\s*)return "half_cycle"',
        r'\1return "mod_1_2"',
        text
    )
    replace_count += c
    # is_foul standing==10 → mod_1_2
    text, c = re.subn(
        r'(if is_foul:\s*\n\s*)return "half_cycle" if standing == 10 else "standard"',
        r'\1return "mod_1_2" if standing == 10 else "standard"',
        text
    )
    replace_count += c

    if replace_count > 0:
        print(f"  v _decide_action: half_cycle → mod_1_2 ({replace_count} случаев)")
        applied += 1
    else:
        print("  = _decide_action уже возвращает mod_1_2")

    # ─── 1.3 Заменить обработку action: mod_1_2 (вместо half_cycle) ───
    # Найдём блок обработки action после "if action in"
    old_action = '        if action in ("strike_pulse", "half_cycle") and fbox_ip:'
    new_action = '        if action in ("strike_pulse", "mod_1_2", "half_cycle") and fbox_ip:'
    if old_action in text and new_action not in text:
        text = text.replace(old_action, new_action, 1)
        print("  v action in: добавлен mod_1_2")
        applied += 1

    # Внутри — заменить elif action == "half_cycle" → добавить mod_1_2
    old_hc = '''            elif action == "half_cycle":
                logger.info("Lane %d: MOD_1_2 (1/2 pulse only, no CYC) at T=%.0f ms",
                            lane_id, actual_ms)
                self._send_mod_12(fbox_ip)'''
    if old_hc not in text:
        # Ищем старый вариант
        old_hc2 = '''            elif action == "half_cycle":
                self._send_half_cycle(fbox_ip)'''
        new_hc2 = '''            elif action == "half_cycle":
                self._send_half_cycle(fbox_ip)  # legacy
            elif action == "mod_1_2":
                logger.info("Lane %d: MOD_1_2 (1/2 pulse only) at T=%.0f ms",
                            lane_id, actual_ms)
                self._send_mod_12(fbox_ip)'''
        if old_hc2 in text:
            text = text.replace(old_hc2, new_hc2, 1)
            print("  v обработчик mod_1_2 добавлен")
            applied += 1

    # ─── 1.4 Disable early guard ───
    old_eg = '''    def _schedule_early_guard(self, lane_id: int, to_pins_ms: int) -> None:
        """Грабли вниз сразу после подлёта шара, не дожидаясь позднего SHOT_NOW."""
        if not self._rake_control_enabled():
            return'''
    new_eg = '''    def _schedule_early_guard(self, lane_id: int, to_pins_ms: int) -> None:
        """v5.9.2: DISABLED. CYCLE отправляется только на SHOT_NOW."""
        return
        # ─── отключено в v5.9.2 (дублировало CYCLE) ───
        if not self._rake_control_enabled():
            return'''
    if old_eg in text:
        text = text.replace(old_eg, new_eg, 1)
        print("  v early guard DISABLED")
        applied += 1

    # ─── 1.5 try/finally в _handle_shot_now ───
    # Найдём "lane[\"_shot_now_processing\"] = True" и обернём остаток в try/finally
    # Проще: найдём начало после "lane[\"_shot_now_processing\"] = True\n\n"
    # и заменим последний return на return + finally
    # Это опасно, делаю аккуратнее:
    old_body = '        lane["_shot_now_processing"] = True\n'
    new_body = '        lane["_shot_now_processing"] = True\n        lane["_shot_now_started_at"] = time.time()\n        try:\n'
    if old_body in text and '_shot_now_started_at' not in text:
        text = text.replace(old_body, new_body, 1)
        # Найдём конец функции _handle_shot_now — по следующему def на уровне класса
        m = re.search(r'\n    async def _handle_shot_now[^\n]*\n', text)
        if m:
            start = m.end()
            nxt = re.search(r'\n    (?:async )?def ', text[start:])
            if nxt:
                end = start + nxt.start()
                body = text[start:end]
                # Отступ 8 пробелов у всех строк тела
                # Нужно добавить try: и сдвинуть всё на 4
                # Простой подход: обернём
                # Найдём все return внутри и сделаем finally
                new_body_full = '        try:\n'
                # Каждая строка тела должна быть с 12 пробелами вместо 8
                lines = body.split('\n')
                for ln in lines:
                    if ln.startswith('        '):
                        new_body_full += '    ' + ln + '\n'
                    elif ln.strip() == '':
                        new_body_full += ln + '\n'
                    else:
                        new_body_full += ln + '\n'
                new_body_full += '        finally:\n'
                new_body_full += '            # v5.9.2: всегда сбрасываем флаги, даже при exception\n'
                new_body_full += '            lane["_shot_now_processing"] = False\n'
                new_body_full += '            lane["_shot_processing"] = False\n'
                new_body_full += '            lane.pop("_shot_now_started_at", None)\n'
                new_body_full += '            if lane.get("shot_state") != ShotStatus.AWAIT_MANUAL:\n'
                new_body_full += '                lane["shot_state"] = ShotStatus.IDLE\n'
                text = text[:start] + new_body_full + text[end:]
                print("  v _handle_shot_now: try/finally")
                applied += 1

    # ─── 1.6 Stuck detection в _handle_bd1_trip ───
    old_bd1 = '''        if lane.get("_shot_processing") or lane.get("shot_state") in (
                ShotStatus.BD1_WAIT, ShotStatus.BD2_WAIT,
                ShotStatus.GUARD_DOWN, ShotStatus.SHOT_READY, ShotStatus.AWAIT_MANUAL):
            logger.warning("Lane %d: BD1 ignored — previous shot still processing (state=%s)",
                           lane_id, lane.get("shot_state"))
            return'''
    new_bd1 = '''        if lane.get("_shot_processing") or lane.get("shot_state") in (
                ShotStatus.BD1_WAIT, ShotStatus.BD2_WAIT,
                ShotStatus.GUARD_DOWN, ShotStatus.SHOT_READY, ShotStatus.AWAIT_MANUAL):
            # v5.9.2: stuck detection — если >20 сек в не-IDLE, force reset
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
    if old_bd1 in text:
        text = text.replace(old_bd1, new_bd1, 1)
        print("  v _handle_bd1_trip: stuck detection (>20s)")
        applied += 1

    # ─── 1.7 Stuck detection в _handle_shot_now ───
    old_sn = '''        if lane.get("_shot_now_processing"):
            logger.warning("Lane %d: duplicate SHOT_NOW ignored", lane_id)
            return'''
    new_sn = '''        if lane.get("_shot_now_processing"):
            # v5.9.2: stuck detection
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
    if old_sn in text:
        text = text.replace(old_sn, new_sn, 1)
        print("  v _handle_shot_now: stuck detection (>15s)")
        applied += 1

    if applied == 0:
        print("  = ничего не изменилось")
        return 0, 1, 0

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        print(f"  x syntax: {e}")
        return 0, 0, 1

    if not dry:
        _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════════
# 2. main.py — sync SET_TIMERS/SET_IDLE_TIMEOUT/SET_POLARITY при старте
# ═══════════════════════════════════════════════════════════════════════
def patch_main(dry):
    rel = "server/main.py"
    if not (ROOT / rel).is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = _r(rel)

    if "sync_config_on_boot" in text:
        print("  = sync уже есть")
        return 0, 1, 0

    # Найти место после shot_controller создан, до uvicorn.Server
    anchor = '    app = create_app(\n'
    if anchor not in text:
        print("  ! anchor not found")
        return 0, 0, 1

    inject = '''    # v5.9.2: синхронизация таймеров с FBox при старте сервера
    async def sync_config_on_boot():
        await asyncio.sleep(3)  # дать FBox reconnect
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


# ═══════════════════════════════════════════════════════════════════════
# 3. Всё применить через curl/PowerShell (настройки + reset_state)
# ═══════════════════════════════════════════════════════════════════════
def print_next_steps():
    print("\n" + "=" * 72)
    print("ДАЛЬШЕ — на боевом сервере (PowerShell):")
    print("=" * 72)
    print()
    print("# 1. Исправить настройки через API")
    print('$body = @{ gameSettings = @{ strikeModifierWindowMs = 2600; pwrIdleTimeoutSec = 70 } } | ConvertTo-Json -Depth 3')
    print('Invoke-RestMethod -Method Put -Uri "http://192.168.2.20:3000/api/settings" -ContentType "application/json" -Body $body')
    print()
    print("# 2. Reset всех залипших состояний")
    print('1..4 | ForEach-Object { Invoke-RestMethod -Method Post -Uri "http://192.168.2.20:3000/api/debug/lanes/$_/reset_state" -ContentType "application/json" -Body "{}" }')
    print()
    print("# 3. Перезапустить сервер (через SSH или /admin/system)")
    print("# ssh bowling@192.168.2.20 'sudo systemctl restart bowsys'")
    print("# ИЛИ: http://192.168.2.20:3000/admin/system → Перезапустить BoWSys")
    print()
    print("# 4. Проверить:")
    print('curl.exe -s http://192.168.2.20:3000/api/settings | Select-String "strikeModifierWindowMs|pwrIdleTimeoutSec"')


def main(dry):
    print("v5.9.2-fix: единый фикс (cycle_sent_at, half_cycle→mod_1_2, stuck state)")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("shot_controller.py: все критичные баги",   patch_shot_controller),
        ("main.py: +sync_config_on_boot",            patch_main),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta > 0:
        print("\nЛокально: npx vite build не нужен (backend only)")
        print("Для применения на prod: deploy.sh")
        print_next_steps()
    return 0 if te == 0 else 1


if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
