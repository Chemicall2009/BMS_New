#!/usr/bin/env python3
"""MOD_1_2: relay 1_2 button (только реле 14) + полная боевая последовательность в /inject и /scenario."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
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
def _ok(m, dry): print(f"  {'~' if dry else 'v'} {m}"); return 1, 0, 0
def _skip(m): print(f"  = {m}"); return 0, 1, 0
def _fail(m): print(f"  x {m}"); return 0, 0, 1


# ═══════════════════════════════════════════════════════════════════════
# 1. udp_sender.py — добавить mod_1_2()
# ═══════════════════════════════════════════════════════════════════════
def patch_udp_sender(dry):
    rel = "server/modules/udp_sender.py"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    if "def mod_1_2" in text:
        return _skip("udp_sender already has mod_1_2()")

    anchor = "    def strike_pulse(self, ip: str, duration_ms: Optional[int] = None) -> bool:"
    if anchor not in text:
        return _fail("strike_pulse anchor not found in udp_sender.py")

    mod_method = (
        '    def mod_1_2(self, ip: str, duration_ms: Optional[int] = None) -> bool:\n'
        '        """Импульс 1/2 (реле 14) БЕЗ CYC — модификатор для уже отправленного CYCLE.\n'
        '\n'
        '        Соответствует окну 2500-3000 мс после CYCLE. В отличие от HALF_CYCLE,\n'
        '        не дёргает реле CYC повторно. FW >= 6.3.0.\n'
        '        """\n'
        '        try:\n'
        '            d = int(duration_ms) if duration_ms else 0\n'
        '        except Exception:\n'
        '            d = 0\n'
        '        cmd = f"MOD_1_2:{d}" if d > 0 else "MOD_1_2"\n'
        '        return self.send_raw(ip, cmd)\n'
        '\n'
    )
    text = text.replace(anchor, mod_method + anchor, 1)
    if not dry:
        _backup(rel); _w(rel, text)
    return _ok("udp_sender.py: +mod_1_2()", dry)


# ═══════════════════════════════════════════════════════════════════════
# 2. fastapi_app.py — /relay 1_2 → MOD_1_2
# ═══════════════════════════════════════════════════════════════════════
def patch_relay_1_2(dry):
    rel = "server/api/fastapi_app.py"
    text = _r(rel)

    old = (
        '        elif relay_name == "1_2":\n'
        '            if state:\n'
        '                ok = udp_sender.half_cycle(ip, duration_ms); sent = f"HALF_CYCLE:{duration_ms}"\n'
        '            else:\n'
        '                ok = udp_sender.reset(ip); sent = "RESET"\n'
    )
    new = (
        '        elif relay_name == "1_2":\n'
        '            if state:\n'
        '                # BoWSys 5.5.0: MOD_1_2 = только реле 14 (без CYC), как в боевом режиме\n'
        '                ok = udp_sender.mod_1_2(ip, duration_ms); sent = f"MOD_1_2:{duration_ms}"\n'
        '            else:\n'
        '                ok = udp_sender.reset(ip); sent = "RESET"\n'
    )
    if new in text:
        return _skip("/relay 1_2 already uses MOD_1_2")
    if old not in text:
        # Maybe already patched with half_cycle - try alternative form
        alt = re.search(r'(elif relay_name == "1_2":\s*\n\s*if state:\s*\n\s*ok = udp_sender\.)half_cycle', text)
        if not alt:
            return _fail("/relay 1_2 block not found (structure changed?)")
        text = text[:alt.start()] + alt.group(1) + "mod_1_2" + text[alt.end():]
    else:
        text = text.replace(old, new, 1)
    if not dry:
        _backup(rel); _w(rel, text)
    return _ok("/relay: 1_2 → MOD_1_2:700 (только реле 14)", dry)


# ═══════════════════════════════════════════════════════════════════════
# 3. fastapi_app.py — helper + /inject + /scenario
# ═══════════════════════════════════════════════════════════════════════
def patch_sequence_logic(dry):
    rel = "server/api/fastapi_app.py"
    text = _r(rel)
    applied = 0

    # 3.1 helper _direct_modifier_for
    if "_direct_modifier_for" not in text:
        anchor = "    # ═══════ end FBox Monitor API ═══════"
        helper = (
            '    def _direct_modifier_for(sim_standing, is_foul=False):\n'
            '        """Какое реле (модификатор) дёргать после CYCLE — для direct-диагностики.\n'
            '\n'
            '        Возвращает "STRIKE_PULSE" | "MOD_1_2" | None (standard).\n'
            '        """\n'
            '        if sim_standing is None:\n'
            '            return None\n'
            '        try:\n'
            '            n = len(sim_standing)\n'
            '        except Exception:\n'
            '            return None\n'
            '        if n == 0:\n'
            '            return "STRIKE_PULSE"\n'
            '        if is_foul:\n'
            '            return "MOD_1_2" if n == 10 else None\n'
            '        if n == 10:\n'
            '            return "MOD_1_2"  # гуттер\n'
            '        if n == 9:\n'
            '            knocked = set(range(1, 11)) - set(int(x) for x in sim_standing)\n'
            '            if knocked == {7} or knocked == {10}:\n'
            '                return "MOD_1_2"  # tap 7 / tap 10\n'
            '        return None  # open/spare — стандартный цикл, без модификатора\n'
            '\n'
        )
        if anchor in text:
            text = text.replace(anchor, helper + anchor, 1)
            print(f"  {'~' if dry else 'v'} +helper _direct_modifier_for")
            applied += 1

    # 3.2 /inject — full direct sequence
    old_inj = (
        '        force_relay = bool(payload.get("force_relay", True))\n'
        '        try:\n'
        '            await shot_ctrl.handle_event(evt, lane_id)\n'
        '            # BoWSys 5.5.0: force CYCLE:700 after SHOT_NOW if requested\n'
        '            if force_relay and evt_name == "SHOT_NOW":\n'
        '                _ip = registry_mgr.get_fbox_ip_for_lane(lane_id)\n'
        '                if _ip:\n'
        '                    udp_sender.cycle(_ip, 700)\n'
        '                    logger.info("[SIM] force_relay: CYCLE:700 → %s", _ip)\n'
    )
    new_inj = (
        '        force_relay = bool(payload.get("force_relay", True))\n'
        '        try:\n'
        '            await shot_ctrl.handle_event(evt, lane_id)\n'
        '            # BoWSys 5.5.0: full direct sequence (CYCLE + 2600ms + modifier)\n'
        '            if force_relay and evt_name == "SHOT_NOW":\n'
        '                _ip = registry_mgr.get_fbox_ip_for_lane(lane_id)\n'
        '                if _ip:\n'
        '                    udp_sender.cycle(_ip, 700)\n'
        '                    logger.info("[SIM] direct: CYCLE:700 → %s", _ip)\n'
        '                    _action = _direct_modifier_for(sim_standing, is_foul=bool(lane.get("foul")))\n'
        '                    if _action:\n'
        '                        async def _delayed_mod(ip=_ip, a=_action):\n'
        '                            await asyncio.sleep(2.6)\n'
        '                            if a == "STRIKE_PULSE":\n'
        '                                udp_sender.strike_pulse(ip, 700)\n'
        '                                logger.info("[SIM] direct: STRIKE_PULSE:700 (after 2600ms)")\n'
        '                            elif a == "MOD_1_2":\n'
        '                                udp_sender.mod_1_2(ip, 700)\n'
        '                                logger.info("[SIM] direct: MOD_1_2:700 (after 2600ms)")\n'
        '                        asyncio.create_task(_delayed_mod())\n'
    )
    if old_inj in text and new_inj not in text:
        text = text.replace(old_inj, new_inj, 1)
        print(f"  {'~' if dry else 'v'} /inject: full direct sequence")
        applied += 1
    elif old_inj not in text:
        print(f"  ! /inject: old block not found (maybe already patched)")

    # 3.3 _run_scenario — full direct sequence
    old_scen = (
        '                    # BoWSys 5.5.0: force CYCLE:700 after SHOT_NOW\n'
        '                    if force_relay and evt_name == "SHOT_NOW":\n'
        '                        _ip = registry_mgr.get_fbox_ip_for_lane(lane_id)\n'
        '                        if _ip:\n'
        '                            udp_sender.cycle(_ip, 700)\n'
        '                            logger.info("[SIM] step %d/%d force_relay: CYCLE:700 → %s", i, len(steps), _ip)\n'
    )
    new_scen = (
        '                    # BoWSys 5.5.0: full direct sequence (CYCLE + 2600ms + modifier)\n'
        '                    if force_relay and evt_name == "SHOT_NOW":\n'
        '                        _ip = registry_mgr.get_fbox_ip_for_lane(lane_id)\n'
        '                        if _ip:\n'
        '                            udp_sender.cycle(_ip, 700)\n'
        '                            logger.info("[SIM] step %d/%d direct: CYCLE:700 → %s", i, len(steps), _ip)\n'
        '                            _stnd = step.get("sim_standing")\n'
        '                            _action = _direct_modifier_for(_stnd, is_foul=bool(lane.get("foul")))\n'
        '                            if _action:\n'
        '                                async def _delayed_mod(ip=_ip, a=_action, s=i):\n'
        '                                    await asyncio.sleep(2.6)\n'
        '                                    if a == "STRIKE_PULSE":\n'
        '                                        udp_sender.strike_pulse(ip, 700)\n'
        '                                        logger.info("[SIM] step %d/%d direct: STRIKE_PULSE:700", s, len(steps))\n'
        '                                    elif a == "MOD_1_2":\n'
        '                                        udp_sender.mod_1_2(ip, 700)\n'
        '                                        logger.info("[SIM] step %d/%d direct: MOD_1_2:700", s, len(steps))\n'
        '                                asyncio.create_task(_delayed_mod())\n'
    )
    if old_scen in text and new_scen not in text:
        text = text.replace(old_scen, new_scen, 1)
        print(f"  {'~' if dry else 'v'} _run_scenario: full direct sequence")
        applied += 1
    elif old_scen not in text:
        print(f"  ! _run_scenario: old block not found (maybe already patched)")

    if applied == 0:
        return _skip("sequence logic already patched")
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry:
        _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════════
# 4. FBoxMonitor.tsx — label checkbox
# ═══════════════════════════════════════════════════════════════════════
def patch_monitor_label(dry):
    rel = "src/modules/Debug/FBoxMonitor.tsx"
    text = _r(rel)
    if "Direct mode" in text:
        return _skip("FBoxMonitor already has Direct mode label")
    old = '<span className="font-bold">Force relay (CYCLE:700 на SHOT_NOW)</span>'
    new = '<span className="font-bold">Direct mode (CYCLE → 2600ms → modifier)</span>'
    if old not in text:
        return _skip("label not found (skip)")
    text = text.replace(old, new, 1)
    if not dry:
        _backup(rel); _w(rel, text)
    return _ok("FBoxMonitor.tsx: label → Direct mode", dry)


def cmd_apply(dry):
    print("MOD_1_2 + полная боевая последовательность")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)

    # Проверим firmware
    ino_path = ROOT / "fbox32/Fbox7/Fbox7.ino"
    if ino_path.is_file():
        ino_text = ino_path.read_text(encoding="utf-8", errors="ignore")
        if re.search(r'strcmp\s*\(\s*\w+\s*,\s*"MOD_1_2"', ino_text) or 'MOD_1_2' in ino_text:
            print("  v Fbox7.ino: MOD_1_2 упоминается (проверь, что это handler)")
        else:
            print("  ! Fbox7.ino: MOD_1_2 НЕ найден — прошивка не поймёт команду!")
            print("    Нужно добавить handler: grep STRIKE_PULSE fbox32/Fbox7/Fbox7.ino")
    print()

    ta = ts = te = 0
    for title, fn in [
        ("udp_sender.py +mod_1_2()",              patch_udp_sender),
        ("fastapi /relay 1_2 → MOD_1_2",          patch_relay_1_2),
        ("fastapi /inject + /scenario sequence",  patch_sequence_logic),
        ("FBoxMonitor.tsx label",                 patch_monitor_label),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        import subprocess
        for f in ["server/modules/udp_sender.py", "server/api/fastapi_app.py"]:
            if (ROOT / f).is_file():
                r = subprocess.run([sys.executable, "-c", f"import ast; ast.parse(open('{f}').read())"],
                                  cwd=str(ROOT), capture_output=True, text=True)
                print(f"  {'v' if r.returncode == 0 else 'x'} {f}: syntax")
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  Сбросить SW в браузере (DevTools → Unregister + Clear site data)")
    return 1 if te else 0


def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov"); return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands: print("x Net bekapov"); return 1
    latest = cands[-1]
    for fp in latest.rglob("*"):
        if not fp.is_file(): continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  <- {rel}")
    return 0


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
