#!/usr/bin/env python3
"""BoWSys — preflight fix: полный цикл + ожидание + 2nd ball reset."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS


def _backup(rel: str) -> None:
    src, dst = ROOT / rel, BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


def _find_app() -> Path | None:
    p = ROOT / "server" / "api" / "fastapi_app.py"
    return p if p.is_file() else None


# Старый _run_preflight (найдём по маркеру)
OLD_MARKER = 'async def _run_preflight(lane_id: int) -> Dict[str, Any]:'

NEW_PREFLIGHT = '''async def _run_preflight(lane_id: int) -> Dict[str, Any]:
    """Pered startom NOVOJ igry: polnyj CYCLE -> zhdem zavershenie -> proverka 10 kegel'.
    
    Garantii:
      1. Tol'ko novaya igra (frame=1, ball=1) - inache skip.
      2. Vsegda polnyj CYCLE (ne HALF) - garantirovanno sbrosit 2nd ball.
      3. Zhdem polnogo cikla pensettera (~5s) pered snimkom.
      4. Esli kamer nedostupna - vsyo rawno delaem CYCLE (safety).
      5. Esli posle CYCLE ne 10 kegel' - povtornyj CYCLE odin raz.
      6. Sbrasyvaem pinsetter_2nd=False posle uspeshnogo CYCLE.
    """
    lane = state_mgr.lanes.get(lane_id)
    if not lane:
        return {"ok": False, "error": "lane not found"}
    if lane.get("status") != "busy" or int(lane.get("current_frame", 1) or 1) != 1 or int(lane.get("ball_in_frame", 1) or 1) != 1:
        return {"ok": True, "skipped": True, "reason": "not_new_game",
                "frame": lane.get("current_frame"), "ball": lane.get("ball_in_frame")}
    gs = settings_mgr.get().get("gameSettings") or {}
    if not bool(gs.get("rakeControlEnabled", True)):
        return {"ok": True, "skipped": True, "reason": "rake_control_off"}
    ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
    if not ip:
        return {"ok": False, "error": "fbox not found"}

    pulse_cycle = pulse_ms(settings_mgr, "cycle")
    # Polnyj cikl pensettera: rake down + sweep + set + return ~ 5-8s
    full_cycle_s = float(gs.get("preflightCycleWaitSec", 5.0) or 5.0)

    was_2nd = bool(lane.get("pinsetter_2nd"))

    lane["preflight"] = {"running": True, "started_at": time.time(), "was_2nd": was_2nd}
    await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": lane_to_camel(lane)})

    try:
        # 1. Vsegda polnyj CYCLE - garantirovanno sbrosit 2nd ball + rerack 10 kegel'
        logger.info("Lane %d: preflight CYCLE (was_2nd=%s)", lane_id, was_2nd)
        udp_sender.cycle(ip, pulse_cycle)
        # 2. Zhdem zaversheniya polnogo cikla (fix #1: bylo 1.3s, stalo 5s)
        await asyncio.sleep(full_cycle_s)

        # 3. Snimok kamer (s fallback, esli kamer net)
        standing = None
        if camera_client is not None:
            try:
                standing = await asyncio.wait_for(camera_client.get_standing_pins(lane_id), timeout=6.0)
            except Exception as e:
                logger.warning("preflight lane %d camera error: %s", lane_id, e)

        all_stand = bool(standing is not None and sorted(set(int(x) for x in standing)) == list(range(1, 11)))

        if standing is None:
            # Kamer nedostupna - doveryaem ciklu, schitaem chto rerack uspeshen
            action = "cycle_only_camera_unavailable"
            logger.warning("Lane %d: preflight camera unavailable - trusting CYCLE result", lane_id)
        elif all_stand:
            # Vse 10 stoyat - ideal'no
            action = "all_standing"
            logger.info("Lane %d: preflight all 10 pins standing", lane_id)
        else:
            # Ne vse kegli - povtornyj CYCLE (odin raz)
            logger.warning("Lane %d: preflight %d pins after cycle, retrying CYCLE", lane_id, len(standing))
            udp_sender.cycle(ip, pulse_cycle)
            await asyncio.sleep(full_cycle_s)
            action = "retry_cycle_%d_pins" % len(standing)
            try:
                if camera_client is not None:
                    standing2 = await asyncio.wait_for(camera_client.get_standing_pins(lane_id), timeout=6.0)
                    if standing2:
                        standing = standing2
                        all_stand = sorted(set(int(x) for x in standing2)) == list(range(1, 11))
            except Exception:
                pass

        # 4. Sbrasyvaem flag 2nd ball na servere (FBox podtverdit v sleduyushchem HB: 2nd=0)
        lane["pinsetter_2nd"] = False
        lane["preflight"] = {
            "running": False,
            "all_standing": all_stand,
            "standing": standing,
            "action": action,
            "was_2nd": was_2nd,
            "at": time.time(),
        }
        logger.info("Lane %d: preflight done - standing=%s was_2nd=%s action=%s",
                    lane_id, standing, was_2nd, action)
        await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": lane_to_camel(lane)})
        return {"ok": True, "all_standing": all_stand, "standing": standing,
                "action": action, "was_2nd": was_2nd}
    except Exception as e:
        lane["preflight"] = {"running": False, "error": str(e), "at": time.time()}
        logger.warning("Lane %d: preflight failed: %s", lane_id, e)
        return {"ok": False, "error": str(e)}
'''


def cmd_apply(dry: bool) -> int:
    print("BoWSys - preflight fix")
    print(f"Rezhim: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Bekap: {BACKUP_DIR}")
    print("-" * 72)

    fp = _find_app()
    if not fp:
        print("  x fastapi_app.py ne najden")
        return 1
    rel = str(fp.relative_to(ROOT))
    text = fp.read_text(encoding="utf-8")

    # Najti staruyu _run_preflight: ot marker do "return {"ok": False, "error": str(e)}"
    m = re.search(
        re.escape(OLD_MARKER) + r'.*?return \{"ok": False, "error": str\(e\)\}\n',
        text,
        re.DOTALL,
    )
    if not m:
        print(f"  x {rel}: staraya _run_preflight ne najdena")
        print("    Ishi: 'async def _run_preflight(lane_id: int)'")
        return 1

    old_body = m.group(0)
    if "preflightCycleWaitSec" in old_body:
        print("  = fiks uzhe primenen")
        return 0

    new_text = text[:m.start()] + NEW_PREFLIGHT + text[m.end():]

    if not dry:
        _backup(rel)
        fp.write_text(new_text, encoding="utf-8")
        # Proverka sintaksisa
        import subprocess
        r = subprocess.run(
            [sys.executable, "-c", "import ast; ast.parse(open('%s').read())" % rel],
            cwd=str(ROOT), capture_output=True, text=True)
        if r.returncode != 0:
            print(f"  x SINTERROR: {r.stderr[:500]}")
            # Otkat
            shutil.copy2(BACKUP_DIR / rel, ROOT / rel)
            print("  otkat vypolnen")
            return 1

    print(f"  {'~' if dry else 'v'} {rel}: _run_preflight perepisan")
    print()
    print("Chto izmeneno:")
    print("  1. Vsegda polnyj CYCLE (ne HALF) - garantirovannoe sbros 2nd ball")
    print("  2. Zhdem 5s (nastraivaemoe: gameSettings.preflightCycleWaitSec) vmesto 1.3s")
    print("  3. Esli kamera nedostupna - CYCLE vsyo ravno posylan")
    print("  4. Esli posle CYCLE ne 10 kegel' - povtornyj CYCLE odin raz")
    print("  5. was_2nd fiksiruetsya v preflight state dlya diagnostiki")

    print("\n" + "=" * 72)
    if not dry:
        print("\nDal'she:")
        print("  1. systemctl restart bowsys")
        print("  2. POST /api/lanes/1/start - proverit preflight v logah:")
        print("     tail -f runtime/logs/server.log | grep -i preflight")
        print("  3. Na kajdom starte doljno byt':")
        print("     'Lane 1: preflight CYCLE (was_2nd=...)'")
        print("     'Lane 1: preflight done - standing=[1,...,10] ... action=all_standing'")
    return 0


def cmd_revert() -> int:
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov")
        return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands:
        print("x Net bekapov")
        return 1
    latest = cands[-1]
    print(f"Otkat iz: {latest}")
    for fp in latest.rglob("*"):
        if not fp.is_file():
            continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  <- {rel}")
    return 0


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
