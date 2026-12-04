#!/usr/bin/env python3
"""v5.9.3: /api/debug/lanes/{id}/reset_game — полный сброс игры для тестов."""
from pathlib import Path
import re, shutil
from datetime import datetime

ROOT = Path("/home/rog/BoWSys")
TS = datetime.now().strftime("%Y%m%d-%H%M%S")

def backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = Path(f"_patch_backups/{TS}") / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def patch(dry):
    rel = "server/api/fastapi_app.py"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "/reset_game" in text:
        print("  = /reset_game уже есть")
        return 0, 1, 0

    m = re.search(r'(@app\.post\("/api/debug/lanes/\{lane_id\}/reset_state"\)[\s\S]*?)\n    (@app\.|\Z)', text)
    if not m:
        print("  ! /reset_state не найден")
        return 0, 0, 1

    block_end = m.end(1)
    new_ep = '''

    @app.post("/api/debug/lanes/{lane_id}/reset_game")
    async def debug_reset_game(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        """v5.9.3: ПОЛНЫЙ сброс игры — фрейм 1, бросок 1, пустые rolls."""
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        for k in ("_dry_run", "_sim_override", "_shot_processing", "_shot_now_processing",
                  "_shot_now_started_at", "_guard_early_sent", "_guard_sent_at",
                  "_suspected_reverse", "sensor_fault", "foul_pending", "foul",
                  "event_banner", "_cycle_sent_at", "_last_snapshot_at"):
            lane.pop(k, None)
        lane["shot_state"] = "IDLE"
        lane["current_frame"] = 1
        lane["ball_in_frame"] = 1
        lane["current_player_idx"] = 0
        lane["standing_pins"] = list(range(1, 11))
        lane["foul"] = False
        lane["game_over"] = False
        lane["game_results"] = None
        lane["pinsetter_2nd"] = False
        for pl in lane.get("players", []):
            pl["rolls"] = []
            pl["frames"] = []
            pl["total_score"] = 0
            pl.pop("foul_rolls", None)
        await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": _lane_camel({**lane, "id": lane_id})})
        logger.info("[DEBUG] lane %d RESET GAME (full)", lane_id)
        return {"ok": True, "lane_id": lane_id, "full_reset": True}
'''

    text = text[:block_end] + new_ep + text[block_end:]

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        print(f"  x syntax: {e}"); return 0, 0, 1

    if not dry:
        backup(rel); p.write_text(text, encoding="utf-8")
    print("  v +/api/debug/lanes/{lane_id}/reset_game")
    return 1, 0, 0

if __name__ == "__main__":
    import sys
    dry = "--dry-run" in sys.argv
    print("v5.9.3: +reset_game endpoint")
    a, s, e = patch(dry)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
