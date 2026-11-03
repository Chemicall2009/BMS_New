#!/usr/bin/env python3
"""fix_B1_overlay.py — GAME_OVER → STATUS (backend) + refetch (frontend)."""
import argparse, re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "b1_overlay_backups"
BDIR.mkdir(parents=True, exist_ok=True)

SHOT = ROOT / "server/modules/shot_controller.py"
APP  = ROOT / "src/App.tsx"

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b
def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)

# ─── FIX 1: backend — STATUS после GAME_OVER ─────────────────────────────
BACKEND_BLOCK = '''
                    # v9: broadcast STATUS with updated lane (game_over, results, ranking)
                    # Без этого TvPanel не узнаёт о завершении партии
                    await self._notify("STATUS", {
                        "lane_id": lane_id,
                        "lane": self._lane_to_camel(lane),
                    })
'''

def fix_backend(dry):
    h("FIX 1: backend — STATUS после GAME_OVER")
    c = SHOT.read_text()
    if "v9: broadcast STATUS with updated lane" in c:
        print("  · already present"); return True

    # Anchor: logger.info("Lane %d: GAME_OVER ...")
    # Вставить ПОСЛЕ этой строки, но ПЕРЕД except
    m = re.search(
        r'(logger\.info\("Lane %d: GAME_OVER[^\n]*\n)',
        c
    )
    if not m:
        print("  ✗ GAME_OVER logger.info not found")
        return False

    print(f"  anchor found at char {m.end()}")
    if dry:
        print("  → dry-run: insert 5 lines (STATUS broadcast)")
        return True

    b = backup(SHOT)
    c2 = c[:m.end()] + BACKEND_BLOCK + c[m.end():]
    SHOT.write_text(c2)
    print(f"  ✓ inserted (backup: {b.name})")

    # py_compile
    r = subprocess.run([sys.executable, "-m", "py_compile", str(SHOT)],
                       capture_output=True, text=True)
    if r.returncode != 0:
        print(f"  ✗ SYNTAX ERROR: {r.stderr[:300]}")
        shutil.copy2(b, SHOT)
        print("  rolled back")
        return False
    print("  ✓ py_compile OK")
    return True

# ─── FIX 2: frontend — GAME_OVER refetch ─────────────────────────────────
FRONTEND_OLD = '''          if (type === "GAME_OVER") {
            setLogs(prev => [...prev, `[GAME_OVER] Дорожка ${data?.lane_id}: победитель ${data?.winner}`].slice(-200));
            return;
          }'''

FRONTEND_NEW = '''          if (type === "GAME_OVER") {
            setLogs(prev => [...prev, `[GAME_OVER] Дорожка ${data?.lane_id}: победитель ${data?.winner}`].slice(-200));
            // v9: force-refetch lane — GAME_OVER не несёт полный lane объект
            const _lid = Number(data?.lane_id);
            if (!isNaN(_lid)) {
              fetch(`/api/lanes/${_lid}`)
                .then(r => r.ok ? r.json() : null)
                .then(j => { if (j?.lane) setLanes(prev => ({ ...prev, [_lid]: { ...j.lane, id: _lid } })); })
                .catch(() => {});
            }
            return;
          }'''

def fix_frontend(dry):
    h("FIX 2: frontend — GAME_OVER refetch")
    c = APP.read_text()
    if "v9: force-refetch lane — GAME_OVER" in c:
        print("  · already present"); return True

    if FRONTEND_OLD not in c:
        print("  ✗ GAME_OVER handler not found in exact form")
        # Diagnostic
        for i, ln in enumerate(c.splitlines(), 1):
            if 'type === "GAME_OVER"' in ln:
                print(f"    L{i}: {ln.strip()[:100]}")
        return False

    if dry:
        print("  → dry-run: add refetch in GAME_OVER handler")
        return True

    b = backup(APP)
    APP.write_text(c.replace(FRONTEND_OLD, FRONTEND_NEW, 1))
    print(f"  ✓ patched (backup: {b.name})")
    return True

def build_restart(dry):
    if dry: return True
    h("BUILD + RESTART")

    # py_compile backend
    r = subprocess.run([sys.executable, "-m", "py_compile", str(SHOT)],
                       capture_output=True, text=True)
    if r.returncode != 0:
        print(f"  ✗ backend py_compile: {r.stderr[:200]}"); return False
    print("  ✓ backend py_compile")

    # vite build
    r = subprocess.run(["npm", "run", "build"], cwd=ROOT,
                       capture_output=True, text=True, timeout=300)
    if r.returncode != 0:
        print("  ✗ BUILD FAILED")
        for ln in (r.stdout + r.stderr).splitlines():
            if "error" in ln.lower() or "Transform" in ln:
                print(f"    {ln.strip()[:160]}")
        return False
    for ln in (r.stdout + r.stderr).splitlines():
        if "index-" in ln and ".js" in ln: print(f"  {ln.strip()}")
    print("  ✓ build OK")

    r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"],
                       capture_output=True, text=True)
    if r.returncode != 0: print("  ⚠ restart manually")
    else:
        import time; time.sleep(2); print("  ✓ restarted")
    return True

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    dry = not args.apply
    h(f"FIX B1 OVERLAY ({'DRY-RUN' if dry else 'APPLY'})")
    results = [
        ("backend STATUS",  fix_backend(dry)),
        ("frontend refetch", fix_frontend(dry)),
    ]
    h("SUMMARY")
    for n, r in results:
        print(f"  {'✓' if r else '✗'} {n}")
    if all(r for _, r in results):
        build_restart(dry)
    else:
        print("\n  ⚠ some failed — build not run")
        return 1
    h("ГОТОВО")
    if not dry:
        print("  → Ctrl+Shift+R на TV")
        print("  → Сыграй партию до конца → overlay ПАРТИЯ ЗАВЕРШЕНА")
        print("  → DevTools WS: после GAME_OVER должен быть STATUS с gameOver=true")
    return 0

if __name__ == "__main__":
    sys.exit(main())
