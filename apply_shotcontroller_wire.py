#!/usr/bin/env python3
"""Fix: пробросить shot_controller в create_app + заменить shot_ctrl на state-доступ."""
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


def patch_fastapi(dry):
    rel = "server/api/fastapi_app.py"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    applied = 0

    # ── 1. Добавить параметр shot_controller в create_app ──
    if "shot_controller:" in text and "def create_app(" in text:
        # проверим, что он именно в сигнатуре create_app
        m_sig = re.search(r'def create_app\([\s\S]*?\n\)\s*->\s*FastAPI:', text)
        if m_sig and "shot_controller:" in m_sig.group(0):
            print(f"  = create_app already has shot_controller param")
        else:
            # добавим перед "config: Optional"
            old = "    config: Optional[Dict[str, Any]] = None,"
            if old in text:
                text = text.replace(old, "    shot_controller: Optional[Any] = None,\n" + old, 1)
                print(f"  {'~' if dry else 'v'} create_app: +shot_controller param")
                applied += 1
            else:
                print(f"  ! create_app: 'config: Optional' anchor not found")
    else:
        old = "    config: Optional[Dict[str, Any]] = None,"
        if old in text:
            text = text.replace(old, "    shot_controller: Optional[Any] = None,\n" + old, 1)
            print(f"  {'~' if dry else 'v'} create_app: +shot_controller param")
            applied += 1

    # ── 2. app.state.shot_controller = shot_controller (после app.state.camera_client) ──
    if "app.state.shot_controller" not in text:
        anchor = '    app.state.camera_client = camera_client or CameraClient('
        pos = text.find(anchor)
        if pos != -1:
            # Найдём конец строки
            nl = text.find('\n', pos)
            text = text[:nl+1] + '    app.state.shot_controller = shot_controller\n' + text[nl+1:]
            print(f"  {'~' if dry else 'v'} +app.state.shot_controller")
            applied += 1
        else:
            print(f"  ! app.state.camera_client anchor not found")

    # ── 3. Dependency-функция get_shot_controller ──
    if "def get_shot_controller" not in text:
        anchor = "    return request.app.state.camera_client"
        pos = text.find(anchor)
        if pos != -1:
            nl = text.find('\n', pos)
            dep = (
                "\n    def get_shot_controller(request: Request):\n"
                "        return getattr(request.app.state, 'shot_controller', None)\n"
            )
            text = text[:nl+1] + dep + text[nl+1:]
            print(f"  {'~' if dry else 'v'} +get_shot_controller dependency")
            applied += 1

    # ── 4. Заменить shot_ctrl.handle_event → локальный shot_ctrl из state ──
    # В endpoint'ах /inject и /scenario есть вызовы. Заменим на inline-получение.
    if "shot_ctrl.handle_event" in text:
        # В каждом endpoint заменим "await shot_ctrl.handle_event(evt, lane_id)"
        # на "await _sc.handle_event(evt, lane_id)" + добавим "sc = getattr(app.state, 'shot_controller', None)" в начале
        # Проще: inline через request.app.state
        # Но endpoint'ы не всегда принимают Request. Посмотрим.

        # Заменим "await shot_ctrl.handle_event(" на "await (getattr(app.state, 'shot_controller', None)).handle_event("
        # — но это уродливо. Лучше: в каждом handler добавим "sc = getattr(app.state, 'shot_controller', None)" и заменим.
        # Если handler не принимает Request — просто используем app (closure).

        # Ищем все "await shot_ctrl.handle_event(evt, lane_id)"
        count = text.count("await shot_ctrl.handle_event(evt, lane_id)")
        if count > 0:
            # Вставим sc-переменную в начало каждого endpoint с этим вызовом.
            # Проще — заменим на "await _sc.handle_event(evt, lane_id)" и добавим _sc в самом вызове
            text = text.replace(
                "await shot_ctrl.handle_event(evt, lane_id)",
                "await _require_shot_controller().handle_event(evt, lane_id)"
            )
            # Добавим helper _require_shot_controller (module-level внутри create_app)
            if "_require_shot_controller" in text and "def _require_shot_controller" not in text:
                anchor = "    def get_shot_controller(request: Request):"
                pos = text.find(anchor)
                if pos != -1:
                    helper = (
                        "    def _require_shot_controller():\n"
                        "        sc = getattr(app.state, 'shot_controller', None)\n"
                        "        if sc is None:\n"
                        "            raise HTTPException(500, 'shot_controller not initialized on app.state')\n"
                        "        return sc\n"
                        "\n"
                    )
                    text = text[:pos] + helper + text[pos:]
            print(f"  {'~' if dry else 'v'} replaced {count} shot_ctrl.handle_event → _require_shot_controller()")
            applied += 1

    if applied == 0:
        return _skip("fastapi already patched")
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


def patch_main(dry):
    rel = "server/main.py"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    if "shot_controller=shot_controller" in text:
        return _skip("main.py already passes shot_controller")

    # Найти вызов create_app(...)
    m = re.search(r'create_app\(\s*\n([\s\S]*?)\n\s*\)', text)
    if not m:
        return _fail("create_app call not found in main.py")
    body = m.group(0)
    if "shot_controller=" in body:
        return _skip("create_app already has shot_controller=")
    # Вставим параметр
    # Найдём "state_mgr=state_mgr," и вставим после него
    anchor = "state_mgr=state_mgr,"
    if anchor not in body:
        return _fail("state_mgr=state_mgr, anchor not found in create_app call")
    body_new = body.replace(anchor, anchor + "\n        shot_controller=shot_controller,", 1)
    text = text[:m.start()] + body_new + text[m.end():]

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("main.py: +shot_controller to create_app call", dry)


def cmd_apply(dry):
    print("Fix shot_controller wire (create_app param + main.py pass + state access)")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("fastapi: +param +state +helper +replace", patch_fastapi),
        ("main.py: pass shot_controller",            patch_main),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {s} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        import subprocess
        for f in ["server/api/fastapi_app.py", "server/main.py"]:
            if (ROOT / f).is_file():
                r = subprocess.run([sys.executable, "-c", f"import ast; ast.parse(open('{f}').read())"],
                                  cwd=str(ROOT), capture_output=True, text=True)
                print(f"  {'v' if r.returncode == 0 else 'x'} {f}: syntax")
                if r.returncode != 0: print(f"    {r.stderr[:300]}")
        print("\nДальше:")
        print("  sudo systemctl restart bowsys")
        print("  sleep 3")
        print("  curl -s -X POST http://127.0.0.1:3000/api/debug/lanes/1/inject -H 'Content-Type: application/json' -d '{\"event\":\"FOL_DETECTED\",\"params\":{\"_sim\":1},\"dry_run\":true}'")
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
