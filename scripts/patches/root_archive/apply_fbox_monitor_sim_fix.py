#!/usr/bin/env python3
"""Fix: real relays in FBox Monitor, no confirms, dryRun=false, force_relay."""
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
# 1. FBoxMonitor.tsx — UI changes
# ═══════════════════════════════════════════════════════════════════════
def patch_fbox_monitor_tsx(dry):
    rel = "src/modules/Debug/FBoxMonitor.tsx"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    applied = 0

    # 1.1 dryRun default true → false
    if 'const [dryRun, setDryRun] = useState<boolean>(true);' in text:
        text = text.replace(
            'const [dryRun, setDryRun] = useState<boolean>(true);',
            'const [dryRun, setDryRun] = useState<boolean>(false);', 1)
        print(f"  {'~' if dry else 'v'} dryRun default true → false")
        applied += 1

    # 1.2 add forceRelay state
    if 'forceRelay' not in text:
        text = text.replace(
            'const [dryRun, setDryRun] = useState<boolean>(false);',
            'const [dryRun, setDryRun] = useState<boolean>(false);\n'
            '  const [forceRelay, setForceRelay] = useState<boolean>(true);', 1)
        print(f"  {'~' if dry else 'v'} +forceRelay state")
        applied += 1

    # 1.3 remove confirm from pressRelay
    old = '''  const pressRelay = async (relay: string, state: boolean, duration_ms: number) => {
    if (!confirm(`${relay} → ${state ? "ON" : "OFF"}${state ? ` (${duration_ms}ms)` : ""}. Продолжить?`)) return;
    await callApi(`/api/debug/lanes/${laneId}/relay`, { relay, state, duration_ms });
  };'''
    new = '''  const pressRelay = async (relay: string, state: boolean, duration_ms: number) => {
    await callApi(`/api/debug/lanes/${laneId}/relay`, { relay, state, duration_ms });
  };'''
    if old in text:
        text = text.replace(old, new, 1)
        print(f"  {'~' if dry else 'v'} pressRelay: -confirm")
        applied += 1

    # 1.4 remove confirm from runScenario + add force_relay
    old = '''  const runScenario = async (scenario: DebugScenarioName) => {
    if (!confirm(`Сценарий "${scenario}"${dryRun ? " [DRY-RUN]" : ""}. Продолжить?`)) return;
    await callApi(`/api/debug/lanes/${laneId}/scenario`, { scenario, delay_ms: delayMs, dry_run: dryRun });
  };'''
    new = '''  const runScenario = async (scenario: DebugScenarioName) => {
    await callApi(`/api/debug/lanes/${laneId}/scenario`, { scenario, delay_ms: delayMs, dry_run: dryRun, force_relay: forceRelay });
  };'''
    if old in text:
        text = text.replace(old, new, 1)
        print(f"  {'~' if dry else 'v'} runScenario: -confirm + force_relay")
        applied += 1

    # 1.5 sendEvent: + force_relay
    old = '''  const sendEvent = async (event: string, params: any = {}, simStanding?: number[]) => {
    const body: any = { event, params, dry_run: dryRun };'''
    new = '''  const sendEvent = async (event: string, params: any = {}, simStanding?: number[]) => {
    const body: any = { event, params, dry_run: dryRun, force_relay: forceRelay };'''
    if old in text:
        text = text.replace(old, new, 1)
        print(f"  {'~' if dry else 'v'} sendEvent: + force_relay")
        applied += 1

    # 1.6 add forceRelay checkbox
    old = '''            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={dryRun} onChange={e => setDryRun(e.target.checked)} />
              <span className="font-bold">Dry-run (не записывать в счёт)</span>
            </label>'''
    new = '''            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={dryRun} onChange={e => setDryRun(e.target.checked)} />
              <span className="font-bold">Dry-run (не записывать в счёт)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={forceRelay} onChange={e => setForceRelay(e.target.checked)} />
              <span className="font-bold">Force relay (CYCLE:700 на SHOT_NOW)</span>
            </label>'''
    if old in text:
        text = text.replace(old, new, 1)
        print(f"  {'~' if dry else 'v'} +Force relay checkbox")
        applied += 1

    # 1.7 fix RESET ALL button (broken Promise chain with &&)
    old = '''          <button onClick={() => pressRelay("PWR", false, 0) && pressRelay("CYC", false, 0) && pressRelay("1_2", false, 0)}
                  className="w-full mt-2 py-2 rounded bg-rose-600 text-white text-[10px] font-black uppercase">
            ⚠ RESET ALL
          </button>'''
    new = '''          <button onClick={() => pressRelay("CYC", false, 0)}
                  className="w-full mt-2 py-2 rounded bg-rose-600 text-white text-[10px] font-black uppercase">
            ⚠ RESET ALL
          </button>'''
    if old in text:
        text = text.replace(old, new, 1)
        print(f"  {'~' if dry else 'v'} RESET ALL: fix Promise chain (1× RESET)")
        applied += 1

    if applied == 0:
        return _skip("FBoxMonitor.tsx already patched")
    if not dry:
        _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


# ═══════════════════════════════════════════════════════════════════════
# 2. fastapi_app.py — fix /relay (UDP), add force_relay
# ═══════════════════════════════════════════════════════════════════════
def patch_fastapi_relay(dry):
    rel = "server/api/fastapi_app.py"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    applied = 0

    # 2.1 FIX relay endpoint — всё через UDP
    old = '''        ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if relay_name == "LAMP":
            if state:
                udp_sender.strike_pulse(ip, duration_ms)
                return {"ok": True, "sent": f"STRIKE_PULSE:{duration_ms}"}
            else:
                udp_sender.reset(ip)  # снять LAMP (сбросит все реле — предупреждение в UI)
                return {"ok": True, "sent": "RESET"}
        # PWR/CYC/1_2 — через WS RELAY_CTRL
        idx = {"PWR": 1, "CYC": 2, "1_2": 3}[relay_name]
        ok = await ws.send({"RELAY_CTRL": True, "relay": idx, "state": 1 if state else 0,
                            "duration_ms": duration_ms if state else 0})
        logger.info("[DEBUG-ACTION] lane %d relay=%s state=%s dur=%d → ws ok=%s",
                    lane_id, relay_name, state, duration_ms, ok)
        return {"ok": ok, "relay": relay_name, "state": state, "duration_ms": duration_ms}'''
    new = '''        ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
        if not ip:
            raise HTTPException(404, "FBox IP not configured for lane")
        # BoWSys 5.5.0: all relays via UDP (FBox doesn't handle WS RELAY_CTRL)
        sent = None
        ok = False
        if relay_name == "PWR":
            if state:
                ok = udp_sender.power_on(ip); sent = "POWER_ON"
            else:
                ok = udp_sender.power_off(ip); sent = "POWER_OFF"
        elif relay_name == "CYC":
            if state:
                ok = udp_sender.cycle(ip, duration_ms); sent = f"CYCLE:{duration_ms}"
            else:
                ok = udp_sender.reset(ip); sent = "RESET"
        elif relay_name == "1_2":
            if state:
                ok = udp_sender.half_cycle(ip, duration_ms); sent = f"HALF_CYCLE:{duration_ms}"
            else:
                ok = udp_sender.reset(ip); sent = "RESET"
        elif relay_name == "LAMP":
            if state:
                ok = udp_sender.strike_pulse(ip, duration_ms); sent = f"STRIKE_PULSE:{duration_ms}"
            else:
                ok = udp_sender.reset(ip); sent = "RESET"
        logger.info("[DEBUG-ACTION] lane %d relay=%s state=%s dur=%d → %s ok=%s",
                    lane_id, relay_name, state, duration_ms, sent, ok)
        return {"ok": ok, "relay": relay_name, "state": state, "duration_ms": duration_ms, "sent": sent}'''
    if old in text:
        text = text.replace(old, new, 1)
        print(f"  {'~' if dry else 'v'} /relay: all relays via UDP")
        applied += 1
    else:
        print(f"  ! /relay: old block not found — возможно уже пропатчен")

    # 2.2 inject: + force_relay
    old = '''        evt = FBoxEvent(name=evt_name, params=params,
                        lane_id=f"lane{lane_id}", source_ip="sim",
                        raw=f"[SIM] {evt_name}")
        try:
            await shot_ctrl.handle_event(evt, lane_id)
        finally:
            lane.pop("_dry_run", None)
        logger.info("[DEBUG-ACTION] lane %d inject=%s dry=%s standing=%s",
                    lane_id, evt_name, dry_run, sim_standing)'''
    new = '''        evt = FBoxEvent(name=evt_name, params=params,
                        lane_id=f"lane{lane_id}", source_ip="sim",
                        raw=f"[SIM] {evt_name}")
        force_relay = bool(payload.get("force_relay", True))
        try:
            await shot_ctrl.handle_event(evt, lane_id)
            # BoWSys 5.5.0: force CYCLE:700 after SHOT_NOW if requested
            if force_relay and evt_name == "SHOT_NOW":
                _ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
                if _ip:
                    udp_sender.cycle(_ip, 700)
                    logger.info("[SIM] force_relay: CYCLE:700 → %s", _ip)
        finally:
            lane.pop("_dry_run", None)
        logger.info("[DEBUG-ACTION] lane %d inject=%s dry=%s force_relay=%s standing=%s",
                    lane_id, evt_name, dry_run, force_relay, sim_standing)'''
    if old in text:
        text = text.replace(old, new, 1)
        print(f"  {'~' if dry else 'v'} /inject: + force_relay")
        applied += 1

    # 2.3 _run_scenario: + force_relay param + logic
    old = '''    async def _run_scenario(lane_id: int, steps: list, delay_ms: int, dry_run: bool):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            return
        from ..modules.protocol import FBoxEvent
        if dry_run:
            lane["_dry_run"] = True
        try:
            for i, step in enumerate(steps, 1):
                evt_name = step["event"]
                params = dict(step.get("params") or {})
                params["_sim"] = 1
                sim_standing = step.get("sim_standing", "__omit__")
                if sim_standing != "__omit__":
                    lane["_sim_override"] = {"standing": sim_standing}
                evt = FBoxEvent(name=evt_name, params=params,
                                lane_id=f"lane{lane_id}", source_ip="sim", raw=f"[SIM] {evt_name}")
                try:
                    await shot_ctrl.handle_event(evt, lane_id)
                except Exception as e:
                    logger.warning("[SIM] step %d/%d %s failed: %s", i, len(steps), evt_name, e)'''
    new = '''    async def _run_scenario(lane_id: int, steps: list, delay_ms: int, dry_run: bool, force_relay: bool = True):
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            return
        from ..modules.protocol import FBoxEvent
        if dry_run:
            lane["_dry_run"] = True
        try:
            for i, step in enumerate(steps, 1):
                evt_name = step["event"]
                params = dict(step.get("params") or {})
                params["_sim"] = 1
                sim_standing = step.get("sim_standing", "__omit__")
                if sim_standing != "__omit__":
                    lane["_sim_override"] = {"standing": sim_standing}
                evt = FBoxEvent(name=evt_name, params=params,
                                lane_id=f"lane{lane_id}", source_ip="sim", raw=f"[SIM] {evt_name}")
                try:
                    await shot_ctrl.handle_event(evt, lane_id)
                    # BoWSys 5.5.0: force CYCLE:700 after SHOT_NOW
                    if force_relay and evt_name == "SHOT_NOW":
                        _ip = registry_mgr.get_fbox_ip_for_lane(lane_id)
                        if _ip:
                            udp_sender.cycle(_ip, 700)
                            logger.info("[SIM] step %d/%d force_relay: CYCLE:700 → %s", i, len(steps), _ip)
                except Exception as e:
                    logger.warning("[SIM] step %d/%d %s failed: %s", i, len(steps), evt_name, e)'''
    if old in text:
        text = text.replace(old, new, 1)
        print(f"  {'~' if dry else 'v'} _run_scenario: + force_relay param + logic")
        applied += 1

    # 2.4 scenario endpoint: pass force_relay
    old = '''        delay_ms = int(payload.get("delay_ms", 0) or 0)
        dry_run = bool(payload.get("dry_run", False))
        steps = SCENARIOS[name]
        asyncio.create_task(_run_scenario(lane_id, steps, delay_ms, dry_run))
        logger.info("[DEBUG-ACTION] lane %d scenario=%s steps=%d dry=%s",
                    lane_id, name, len(steps), dry_run)'''
    new = '''        delay_ms = int(payload.get("delay_ms", 0) or 0)
        dry_run = bool(payload.get("dry_run", False))
        force_relay = bool(payload.get("force_relay", True))
        steps = SCENARIOS[name]
        asyncio.create_task(_run_scenario(lane_id, steps, delay_ms, dry_run, force_relay))
        logger.info("[DEBUG-ACTION] lane %d scenario=%s steps=%d dry=%s force_relay=%s",
                    lane_id, name, len(steps), dry_run, force_relay)'''
    if old in text:
        text = text.replace(old, new, 1)
        print(f"  {'~' if dry else 'v'} /scenario: pass force_relay")
        applied += 1

    if applied == 0:
        return _skip("fastapi_app.py already patched")
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry:
        _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


def cmd_apply(dry):
    print("FBox Monitor — real relays, no confirms")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("FBoxMonitor.tsx", patch_fbox_monitor_tsx),
        ("fastapi_app.py /relay + force_relay", patch_fastapi_relay),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        import subprocess
        r = subprocess.run([sys.executable, "-c",
                            "import ast; ast.parse(open('server/api/fastapi_app.py').read())"],
                           cwd=str(ROOT), capture_output=True, text=True)
        print(f"  {'v' if r.returncode == 0 else 'x'} fastapi_app.py: syntax")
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
