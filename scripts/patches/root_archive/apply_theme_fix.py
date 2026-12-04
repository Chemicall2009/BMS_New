#!/usr/bin/env python3
"""BoWSys - fix: theme on TV panel not updating after lane card selection."""
from __future__ import annotations
import argparse, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS
REL = "server/api/fastapi_app.py"

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _ok(m, dry): print(f"  {'~' if dry else 'v'} {m}"); return 1, 0, 0
def _skip(m): print(f"  = {m}"); return 0, 1, 0
def _fail(m): print(f"  x {m}"); return 0, 0, 1


def patch_set_theme(dry):
    text = (ROOT / REL).read_text(encoding="utf-8")
    if "BoWSys: sync theme to lane state" in text:
        return _skip("set_display_lane_theme already patched")
    
    # Ищем конкретную строку возврата в set_display_lane_theme
    old = '        await ws_hub.broadcast_to_lane(lane_id, "THEME_CHANGE", {"lane_id": lane_id, "theme": theme})\n        return {"success": True, "lane_id": lane_id, "theme": theme}'
    
    new = (
        '        # BoWSys: sync theme to lane state (so WS/TV pick it up immediately)\n'
        '        if lane_id in state_mgr.lanes:\n'
        '            state_mgr.lanes[lane_id]["theme"] = theme\n'
        '\n'
        '        await ws_hub.broadcast_to_lane(lane_id, "THEME_CHANGE", {"lane_id": lane_id, "theme": theme})\n'
        '        # BoWSys: broadcast full lane with new theme so all clients update\n'
        '        _lane = state_mgr.lanes.get(lane_id)\n'
        '        if _lane is not None:\n'
        '            try:\n'
        '                await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": _lane_camel(_lane)})\n'
        '            except Exception as _e:\n'
        '                logger.warning("theme: GAME_UPDATE broadcast failed: %s", _e)\n'
        '        return {"success": True, "lane_id": lane_id, "theme": theme}'
    )
    
    if old not in text:
        return _fail("set_theme anchor not found (maybe already patched, or different formatting)")
    text = text.replace(old, new, 1)
    if not dry:
        _backup(REL)
        (ROOT / REL).write_text(text, encoding="utf-8")
    return _ok("set_display_lane_theme: sync to state + broadcast GAME_UPDATE", dry)


def patch_lane_camel(dry):
    text = (ROOT / REL).read_text(encoding="utf-8")
    if "BoWSys: inject theme from registry" in text:
        return _skip("_lane_camel already patched")
    
    # Ищем _lane_camel по точному паттерну
    old = '''        pins = lane.get("pins")
        if isinstance(pins, dict) and isinstance(pins.get("standing"), list):
            out["standingPins"] = pins["standing"]
            out["lastKnocked"] = pins.get("last_knocked") or []
        return out'''
    
    new = '''        pins = lane.get("pins")
        if isinstance(pins, dict) and isinstance(pins.get("standing"), list):
            out["standingPins"] = pins["standing"]
            out["lastKnocked"] = pins.get("last_knocked") or []
        # BoWSys: inject theme from registry if not in lane
        if "theme" not in out:
            _lid = out.get("id")
            if _lid is None:
                # identity search
                for _k, _v in state_mgr.lanes.items():
                    if _v is lane:
                        _lid = _k
                        break
            if _lid is not None:
                try:
                    _th = (registry_mgr.static_lanes or {}).get(str(_lid), {}).get("theme")
                    if _th is not None:
                        out["theme"] = _th
                except Exception:
                    pass
        return out'''
    
    if old not in text:
        return _fail("_lane_camel anchor not found")
    # Первое вхождение — это _lane_camel (единственное в fastapi_app.py)
    count = text.count(old)
    if count == 0:
        return _fail("_lane_camel block: 0 matches")
    # Заменяем только первое вхождение
    text = text.replace(old, new, 1)
    if not dry:
        _backup(REL)
        (ROOT / REL).write_text(text, encoding="utf-8")
    return _ok(f"_lane_camel: inject theme (found {count} match, replaced 1)", dry)


def patch_get_lanes(dry):
    text = (ROOT / REL).read_text(encoding="utf-8")
    if 'for k, l in state_mgr.lanes.items():\n            _l = {**l' in text:
        return _skip("GET /api/lanes already patched")
    
    old = '''    @app.get("/api/lanes")
    async def get_lanes(state_mgr: StateManager = Depends(get_state_mgr)):
        return {"lanes": [
            {**lane_to_camel(l), "id": int(k)}
            for k, l in state_mgr.lanes.items()
        ]}'''
    
    new = '''    @app.get("/api/lanes")
    async def get_lanes(state_mgr: StateManager = Depends(get_state_mgr)):
        # BoWSys: use _lane_camel so theme from registry is injected
        _out = []
        for k, l in state_mgr.lanes.items():
            _l = {**l, "id": int(k)}
            _lc = _lane_camel(_l)
            _lc["id"] = int(k)
            _out.append(_lc)
        return {"lanes": _out}'''
    
    if old not in text:
        return _fail("get_lanes anchor not found")
    text = text.replace(old, new, 1)
    if not dry:
        _backup(REL)
        (ROOT / REL).write_text(text, encoding="utf-8")
    return _ok("GET /api/lanes: use _lane_camel", dry)


def patch_init_state(dry):
    text = (ROOT / REL).read_text(encoding="utf-8")
    if "INIT_STATE: use _lane_camel for theme" in text:
        return _skip("INIT_STATE already patched")
    
    old = '''            _lanes_camel = [
                {**lane_to_camel(l), "id": int(l["id"]) if "id" in l else int(k)}
                for k, l in ((int(kk), vv) for kk, vv in state_mgr.lanes.items())
            ]'''
    
    new = '''            # INIT_STATE: use _lane_camel for theme injection
            _lanes_camel = []
            for kk, vv in state_mgr.lanes.items():
                _lid = int(kk)
                _l = {**vv, "id": _lid}
                _lc = _lane_camel(_l)
                _lc["id"] = _lid
                _lanes_camel.append(_lc)'''
    
    if old not in text:
        # Попробуем другую форму
        if "_lanes_camel = [" in text and "_lane_camel" not in text.split("_lanes_camel")[1][:500] if "_lanes_camel" in text else False:
            return _fail("INIT_STATE different format — нужен точный якорь")
        return _fail("INIT_STATE anchor not found")
    text = text.replace(old, new, 1)
    if not dry:
        _backup(REL)
        (ROOT / REL).write_text(text, encoding="utf-8")
    return _ok("INIT_STATE: use _lane_camel", dry)


def cmd_apply(dry):
    print("BoWSys - fix theme on TV after lane card selection")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("set_display_lane_theme: sync + broadcast", patch_set_theme),
        ("_lane_camel: inject theme from registry",  patch_lane_camel),
        ("GET /api/lanes: use _lane_camel",          patch_get_lanes),
        ("INIT_STATE: use _lane_camel",              patch_init_state),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    
    if not dry and ta:
        import subprocess
        r = subprocess.run([sys.executable, "-c", f"import ast; ast.parse(open('{REL}').read())"],
                          cwd=str(ROOT), capture_output=True, text=True)
        if r.returncode == 0:
            print(f"  v {REL}: syntax OK")
        else:
            print(f"  x {REL}: syntax ERR: {r.stderr[:300]}")
            print(f"  ! ОТКАТ: python3 {Path(__file__).name} --revert")
            return 1
        print(f"\nBackup: {BACKUP_DIR}")
        print(f"Otkat:  python3 {Path(__file__).name} --revert")
        print("\nDal'she:")
        print("  1. systemctl restart bowsys")
        print("  2. sleep 2 && curl -s http://127.0.0.1:3000/api/health")
        print("  3. /admin → выбери тему для дорожки 1")
        print("  4. /tv/1 → Ctrl+Shift+R")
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
