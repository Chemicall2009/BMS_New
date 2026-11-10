#!/usr/bin/env python3
"""v5.9.4: fix BOOT sync — ждать первого HB (не 3 сек)."""
from __future__ import annotations
import re, shutil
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

def fix(dry):
    rel = "server/main.py"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")

    # Найти старую sync_config_on_boot
    old = re.search(
        r'    async def sync_config_on_boot\(\):\n'
        r'        await asyncio\.sleep\(3\)\n'
        r'        try:\n'
        r'            _gs = settings_mgr\.get\(\)\.get\("gameSettings", \{\}\) or \{\}\n'
        r'            _timers = "SET_TIMERS:bd2=%d:safety=%d:post=%d:foul=%d:guard=%d" % \(\n'
        r'                int\(_gs\.get\("sensorFaultWaitMs", 4600\)\),\n'
        r'                int\(_gs\.get\("safetyToPinsMs", 3500\)\),\n'
        r'                int\(_gs\.get\("postImpactMs", 2600\)\),\n'
        r'                int\(_gs\.get\("foulLockMs", 800\)\),\n'
        r'                int\(_gs\.get\("safeGuardMs", 2500\)\),\n'
        r'            \)\n'
        r'            _idle = int\(_gs\.get\("pwrIdleTimeoutSec", 70\)\)\n'
        r'            _pol = _gs\.get\("sensorPolarity"\) or \{\}\n'
        r'            for _key, _dev in list\(registry_mgr\.devices\.items\(\)\):\n'
        r'                _ip = _dev\.get\("ip"\)\n'
        r'                if not _ip or _dev\.get\("status"\) != "ok":\n'
        r'                    continue\n'
        r'                try:\n'
        r'                    udp_sender\.set_idle_timeout\(_ip, _idle\)\n'
        r'                    udp_sender\.send_command\(_ip, _timers\)\n'
        r'                    if _pol:\n'
        r'                        udp_sender\.set_polarity\(_ip,\n'
        r'                            bd1=_pol\.get\("bd1"\), bd2=_pol\.get\("bd2"\),\n'
        r'                            fol=_pol\.get\("fol"\), nd2=_pol\.get\("2nd"\)\)\n'
        r'                    logger\.info\("\[BOOT\] synced config → %s \(idle=%ds\)", _ip, _idle\)\n'
        r'                except Exception as _e:\n'
        r'                    logger\.warning\("\[BOOT\] sync %s failed: %s", _ip, _e\)\n'
        r'        except Exception as e:\n'
        r'            logger\.warning\("\[BOOT\] sync_config_on_boot failed: %s", e\)\n'
        r'\n'
        r'    asyncio\.create_task\(sync_config_on_boot\(\)\)\n',
        text
    )

    if not old:
        print("  ! старый sync_config_on_boot не найден")
        return 0, 0, 1

    new = '''    async def sync_config_on_boot():
        """v5.9.4: ждёт первый HB от FBox (до 60 сек), потом синкает."""
        _synced_ips = set()
        _max_wait = 60  # секунд
        _start = asyncio.get_event_loop().time()

        def _should_stop():
            return (asyncio.get_event_loop().time() - _start) > _max_wait

        while not _should_stop():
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
                    _status = _dev.get("status")
                    _last_seen = float(_dev.get("last_seen") or 0)
                    _age = (datetime.now().timestamp() - _last_seen) if _last_seen else 999

                    # Синкаем если: ok status + HB свежий (<60s) + ещё не синкали
                    if not _ip or _status != "ok" or _age > 60:
                        continue
                    if _ip in _synced_ips:
                        continue
                    try:
                        udp_sender.set_idle_timeout(_ip, _idle)
                        udp_sender.send_command(_ip, _timers)
                        if _pol:
                            udp_sender.set_polarity(_ip,
                                bd1=_pol.get("bd1"), bd2=_pol.get("bd2"),
                                fol=_pol.get("fol"), nd2=_pol.get("2nd"))
                        _synced_ips.add(_ip)
                        logger.info("[BOOT] synced config → %s (idle=%ds, age=%.0fs)", _ip, _idle, _age)
                    except Exception as _e:
                        logger.warning("[BOOT] sync %s failed: %s", _ip, _e)

                # Если хоть один синк прошёл или все ip уже синкнуты — выходим
                if _synced_ips:
                    logger.info("[BOOT] sync complete: %d device(s)", len(_synced_ips))
                    return

                await asyncio.sleep(2)
            except Exception as e:
                logger.warning("[BOOT] sync loop error: %s", e)
                await asyncio.sleep(2)

        if not _synced_ips:
            logger.warning("[BOOT] sync timeout: no FBox HB within %ds", _max_wait)

    asyncio.create_task(sync_config_on_boot())
'''

    text = text[:old.start()] + new + text[old.end():]

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        print(f"  x syntax: {e}"); return 0, 0, 1

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    print("  v main.py: BOOT sync → ждёт первый HB (до 60s)")
    return 1, 0, 0

def main(dry):
    print("v5.9.4: fix BOOT sync")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = fix(dry)
    print(f"\nItogo: v {a} primeneno . x {e} oshibok")
    if not dry and a:
        print("\nДальше:")
        print("  sudo systemctl restart bowsys")
        print("  sleep 5")
        print("  grep '\\[BOOT\\] sync' runtime/logs/server.log | tail -3")
    return 0 if e == 0 else 1

if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
