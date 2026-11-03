#!/usr/bin/env python3
import re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

API = Path("server/api/fastapi_app.py")
BDIR = Path("runtime/restore_backups")
BDIR.mkdir(parents=True, exist_ok=True)

c = API.read_text()
orig = c
changes = []

# 1. Mount /api/system
if "system_api" not in c:
    anchor = '    app.state.state_mgr = state_mgr'
    if anchor in c:
        MOUNT = '''    try:
        from server.api.system_api import make_router as _make_sys_router
        app.include_router(_make_sys_router())
        print("[BOOT] /api/system router mounted", flush=True)
        logger.info("[BOOT] /api/system router mounted")
    except Exception as _e:
        print(f"[BOOT] /api/system router FAILED: {_e}", flush=True)
        logger.warning("[BOOT] /api/system router failed: %s", _e)

'''
        c = c.replace(anchor, MOUNT + anchor, 1)
        changes.append("system_api")

# 2. tv_message_bus WS wire
if "set_ws_broadcast" not in c:
    anchor = '    app.state.ws_hub = ws_hub'
    if anchor in c:
        WIRE = '''    try:
        from server.modules.tv_message_bus import set_ws_broadcast as _set_tvbus_ws
        async def _tvbus_broadcast_wrapper(evt, data):
            try:
                await ws_hub.broadcast(evt, data)
            except Exception:
                pass
        _set_tvbus_ws(lambda evt, data: __import__("asyncio").create_task(_tvbus_broadcast_wrapper(evt, data)))
        print("[BOOT] tv_message_bus WS-instant wired", flush=True)
        logger.info("[BOOT] tv_message_bus WS-instant wired")
    except Exception as _e:
        print(f"[BOOT] tv_message_bus WS-instant FAILED: {_e}", flush=True)
        logger.warning("[BOOT] tv_message_bus WS-instant failed: %s", _e)

'''
        c = c.replace(anchor, anchor + "\n" + WIRE, 1)
        changes.append("tvbus_wire")

# 3. _lane_camel game_results mapping
if '"game_over": "gameOver"' in c and '"game_results": "gameResults"' not in c:
    m = re.search(r'^([ \t]*)"game_over":\s*"gameOver",?', c, re.MULTILINE)
    if m:
        indent = m.group(1)
        old = m.group(0).rstrip(",")
        new = (f'{old},\n'
               f'{indent}"game_results": "gameResults",\n'
               f'{indent}"tournament_ranking": "tournamentRanking",')
        c = c.replace(m.group(0), new, 1)
        changes.append("_lane_camel game_results")

# 4. _lane_payload helper (used by stop_game)
if "_lane_payload(" in c and "def _lane_payload" not in c:
    anchor = '    def _lane_camel(lane):'
    if anchor in c:
        HELPER = '''    def _lane_payload(lane_id, lane):
        return {"lane_id": lane_id, "lane": _lane_camel(lane)}

'''
        c = c.replace(anchor, HELPER + anchor, 1)
        changes.append("_lane_payload")

# 5. reopen_lane
if "reopen_lane" not in c:
    anchor = '    @app.post("/api/lanes/{lane_id}/manual_shot")'
    if anchor in c:
        REOPEN = '''    @app.post("/api/lanes/{lane_id}/reopen")
    async def reopen_lane(
        lane_id: int,
        state_mgr: StateManager = Depends(get_state_mgr),
        registry_mgr: RegistryManager = Depends(get_registry_mgr),
        udp_sender: UDPSender = Depends(get_udp_sender),
        ws_hub: WebSocketHub = Depends(get_ws_hub),
    ):
        if lane_id not in state_mgr.lanes:
            raise HTTPException(status_code=404, detail=f"Lane {lane_id} not found")
        lane = state_mgr.lanes[lane_id]
        lg = lane.get("last_game")
        if not lg or not isinstance(lg, dict):
            raise HTTPException(status_code=400, detail="No previous game")
        if not isinstance(lg.get("players"), list) or not lg["players"]:
            raise HTTPException(status_code=400, detail="No players in previous")
        import copy as _copy, time as _t
        for f in ["mode","players","current_player_idx","current_frame","ball_in_frame",
                  "time_left_min","duration_min","game_count_left","game_count_played",
                  "owed_minutes","tariff","payment_type","is_paid","standing_pins",
                  "shot_state","pins","last_shot","event_banner","game_results","tournament_ranking"]:
            if f in lg: lane[f] = _copy.deepcopy(lg[f])
        lane["status"] = "busy"
        lane["game_over"] = False
        lane["intermission_started_at"] = 0
        lane["_last_time_tick"] = _t.time()
        lane["_start_time"] = _t.time()
        lane.pop("expired_at", None)
        fbox_ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if fbox_ip: udp_sender.power_on(fbox_ip)
        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane})
        return {"success": True, "lane_id": lane_id, "lane": lane}

'''
        c = c.replace(anchor, REOPEN + anchor, 1)
        changes.append("reopen_lane")

# 6. test_banner (для тестов Shatter)
if "test_banner" not in c:
    anchor = '    @app.post("/api/lanes/{lane_id}/manual_shot")'
    if anchor in c:
        TB = '''    @app.post("/api/lanes/{lane_id}/test_banner")
    async def test_banner(
        lane_id: int,
        payload: Dict[str, Any] = Body(default={}),
        state_mgr: StateManager = Depends(get_state_mgr),
        ws_hub: WebSocketHub = Depends(get_ws_hub),
    ):
        import time as _t
        lane = state_mgr.lanes.get(lane_id)
        if not lane: raise HTTPException(404, "Lane not found")
        btype = str(payload.get("type", "TURKEY")).upper()
        lane["event_banner"] = {"type": btype, "triggered_at": _t.time(),
                                "payload": {"pins_knocked": 10, "standing": []}}
        await ws_hub.broadcast("STATUS", {"lane_id": lane_id, "lane": lane})
        return {"success": True, "banner": btype}

'''
        c = c.replace(anchor, TB + anchor, 1)
        changes.append("test_banner")

if c == orig:
    print("· no changes — nothing to restore")
    sys.exit(0)

b = BDIR / f"fastapi_app.py.bak.{datetime.now().strftime('%Y%m%d-%H%M%S')}"
shutil.copy2(API, b)
API.write_text(c)
print(f"✓ restored: {', '.join(changes)}")
print(f"  backup: {b.name}")

r = subprocess.run([sys.executable, "-m", "py_compile", str(API)],
                   capture_output=True, text=True)
if r.returncode != 0:
    print(f"✗ SYNTAX ERROR: {r.stderr[:400]}")
    shutil.copy2(b, API)
    print("  rolled back")
    sys.exit(1)
print("✓ py_compile OK")
