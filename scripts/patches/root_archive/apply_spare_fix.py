#!/usr/bin/env python3
"""Fix: spare (ball=2, standing=[]) → NO STRIKE_PULSE."""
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


def patch_helper(dry):
    rel = "server/api/fastapi_app.py"
    text = _r(rel)

    # ── 1. Переписать _direct_modifier_for: + ball param, spare fix ──
    old = '''    def _direct_modifier_for(sim_standing, is_foul=False):
        """Какое реле (модификатор) дёргать после CYCLE — для direct-диагностики.

        Возвращает "STRIKE_PULSE" | "MOD_1_2" | None (standard).
        """
        if sim_standing is None:
            return None
        try:
            n = len(sim_standing)
        except Exception:
            return None
        if n == 0:
            return "STRIKE_PULSE"
        if is_foul:
            return "MOD_1_2" if n == 10 else None
        if n == 10:
            return "MOD_1_2"  # гуттер
        if n == 9:
            knocked = set(range(1, 11)) - set(int(x) for x in sim_standing)
            if knocked == {7} or knocked == {10}:
                return "MOD_1_2"  # tap 7 / tap 10
        return None  # open/spare — стандартный цикл, без модификатора
'''
    new = '''    def _direct_modifier_for(ball, sim_standing, is_foul=False):
        """Какое реле (модификатор) дёргать после CYCLE — для direct-диагностики.

        Возвращает "STRIKE_PULSE" | "MOD_1_2" | None (standard).

        ball — номер броска в фрейме ДО record_roll (1/2/3).
        Логика синхронизирована с shot_controller._decide_action:
          ball=1, standing=0 → STRIKE_PULSE
          ball=2, standing=0 → None (спэр — пинспоттер сам выставит кегли)
          ball=3, standing=0 → STRIKE_PULSE (3-й страйк в 10-й рамке)
          ball=N, standing=10 (гуттер) → MOD_1_2
          ball=1, standing=9 (сбита только 7 или 10) → MOD_1_2
          foul=True, standing=10 → MOD_1_2
          foul=True, standing<10 → None
          остальное → None
        """
        if sim_standing is None:
            return None
        try:
            n = len(sim_standing)
        except Exception:
            return None

        # Фол — приоритетное правило
        if is_foul:
            return "MOD_1_2" if n == 10 else None  # только гуттер → модификатор

        # Гуттер → 1/2 (шасси выставит новые кегли для 2-го броска)
        if n == 10:
            return "MOD_1_2"

        # Все сбиты
        if n == 0:
            if ball == 2:
                return None  # спэр — стандартный цикл, без страйк-пульса
            return "STRIKE_PULSE"  # ball=1 (страйк) или ball=3 (3-й страйк)

        # Сбита ровно одна 7 или 10 (стандартный "tap")
        if n == 9:
            try:
                knocked = set(range(1, 11)) - set(int(x) for x in sim_standing)
            except Exception:
                return None
            if knocked == {7} or knocked == {10}:
                return "MOD_1_2"

        return None  # open/split — стандартный цикл
'''
    if new in text:
        return _skip("_direct_modifier_for already patched")
    if old not in text:
        return _fail("_direct_modifier_for block not found (structure changed?)")
    text = text.replace(old, new, 1)

    # ── 2. /inject: захватить ball до await + передать в helper ──
    old_inj = '''        force_relay = bool(payload.get("force_relay", True))
        try:
            await shot_ctrl.handle_event(evt, lane_id)
            # BoWSys 5.5.0: full direct sequence (CYCLE + 2600ms + modifier)
            if force_relay and evt_name == "SHOT_NOW":
                _ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
                if _ip:
                    udp_sender.cycle(_ip, 700)
                    logger.info("[SIM] direct: CYCLE:700 → %s", _ip)
                    _action = _direct_modifier_for(sim_standing, is_foul=bool(lane.get("foul")))
'''
    new_inj = '''        force_relay = bool(payload.get("force_relay", True))
        # Запомним номер броска ДО record_roll (иначе после await будет уже следующий)
        _ball_before = int(lane.get("ball_in_frame", 1))
        try:
            await shot_ctrl.handle_event(evt, lane_id)
            # BoWSys 5.5.0: full direct sequence (CYCLE + 2600ms + modifier)
            if force_relay and evt_name == "SHOT_NOW":
                _ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
                if _ip:
                    udp_sender.cycle(_ip, 700)
                    logger.info("[SIM] direct: CYCLE:700 → %s (ball=%d)", _ip, _ball_before)
                    _action = _direct_modifier_for(_ball_before, sim_standing, is_foul=bool(lane.get("foul")))
'''
    if old_inj in text:
        text = text.replace(old_inj, new_inj, 1)
        print(f"  {'~' if dry else 'v'} /inject: capture ball_before")
    else:
        print(f"  ! /inject: block not matched (check manually)")

    # ── 3. _run_scenario: то же ──
    old_scen = '''                try:
                    await shot_ctrl.handle_event(evt, lane_id)
                    # BoWSys 5.5.0: full direct sequence (CYCLE + 2600ms + modifier)
                    if force_relay and evt_name == "SHOT_NOW":
                        _ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
                        if _ip:
                            udp_sender.cycle(_ip, 700)
                            logger.info("[SIM] step %d/%d direct: CYCLE:700 → %s", i, len(steps), _ip)
                            _stnd = step.get("sim_standing")
                            _action = _direct_modifier_for(_stnd, is_foul=bool(lane.get("foul")))
'''
    new_scen = '''                _ball_before = int(lane.get("ball_in_frame", 1))
                try:
                    await shot_ctrl.handle_event(evt, lane_id)
                    # BoWSys 5.5.0: full direct sequence (CYCLE + 2600ms + modifier)
                    if force_relay and evt_name == "SHOT_NOW":
                        _ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
                        if _ip:
                            udp_sender.cycle(_ip, 700)
                            logger.info("[SIM] step %d/%d direct: CYCLE:700 → %s (ball=%d)", i, len(steps), _ip, _ball_before)
                            _stnd = step.get("sim_standing")
                            _action = _direct_modifier_for(_ball_before, _stnd, is_foul=bool(lane.get("foul")))
'''
    if old_scen in text:
        text = text.replace(old_scen, new_scen, 1)
        print(f"  {'~' if dry else 'v'} _run_scenario: capture ball_before")
    else:
        print(f"  ! _run_scenario: block not matched (check manually)")

    # ── 4. Проверим что spare-сценарий в SCENARIOS существует и корректен ──
    if '"spare": [' not in text:
        print(f"  ! SCENARIOS['spare'] not found — проверь вручную")

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry:
        _backup(rel); _w(rel, text)
    return 1, 0, 0


def cmd_apply(dry):
    print("Fix: spare (ball=2, standing=[]) — NO STRIKE_PULSE")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = patch_helper(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a:
        import subprocess
        r = subprocess.run([sys.executable, "-c",
                            "import ast; ast.parse(open('server/api/fastapi_app.py').read())"],
                           cwd=str(ROOT), capture_output=True, text=True)
        print(f"  {'v' if r.returncode == 0 else 'x'} fastapi_app.py: syntax")
    return 1 if e else 0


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
