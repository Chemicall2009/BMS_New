#!/usr/bin/env python3
"""backend_v4_patch.py — mount /api/system router (polling-based, no WS dependency)."""
import argparse, json, re, shutil, sys
from datetime import datetime
from pathlib import Path

def ts(): return datetime.now().strftime("%Y%m%d-%H%M%S")
def read(p): return p.read_text(encoding="utf-8")
def write(p, c): p.write_text(c, encoding="utf-8")
def backup(p, bdir):
    bdir.mkdir(parents=True, exist_ok=True)
    b = bdir / (p.name + ".bak." + ts()); shutil.copy2(p, b); return b

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default="/home/rog/BoWSys")
    ap.add_argument("--apply", action="store_true")
    a = ap.parse_args()
    root = Path(a.root).resolve()
    dry = not a.apply
    bdir = root / "runtime" / "backend_v4_backups"

    print("═" * 72)
    print(f"  {'DRY-RUN' if dry else 'APPLY'}  mount /api/system")
    print("═" * 72)

    p = root / "server/api/fastapi_app.py"
    if not p.exists(): print("✗ not found"); return 1
    c = read(p)
    if "system_api" in c:
        print("  ✓ already mounted"); return 0

    m = re.search(r'^(app\s*=\s*FastAPI\(.*?\)\s*$)', c, re.MULTILINE | re.DOTALL)
    if not m:
        print("  ✗ app = FastAPI(...) not found"); return 1

    insert = '''
# ==== v4: mount /api/system router (monitor + power + time + tv messages) ====
try:
    from server.api.system_api import make_router as _make_sys_router
    app.include_router(_make_sys_router())
    logger.info("[BOOT] /api/system router mounted")
except Exception as _e:
    logger.warning("[BOOT] /api/system router failed: %s", _e)
# ============================================================================

'''
    if dry:
        print("  → dry-run: insert 7 lines after 'app = FastAPI(...)'")
        return 0

    new_c = c[:m.end()] + insert + c[m.end():]
    b = backup(p, bdir); write(p, new_c)
    print(f"  ✓ mounted (backup: {b.name})")
    print(f"\n  NEXT: sudo systemctl restart bowsys.service")
    return 0

if __name__ == "__main__":
    sys.exit(main())
