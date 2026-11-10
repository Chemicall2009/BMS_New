#!/usr/bin/env python3
"""BoWSys v5.5.0 fix v4 — main.py: FBoxWSManager + registry wire (multi-line ShotController)."""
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


def patch_main_py_v4(dry):
    rel = "server/main.py"
    if not (ROOT / rel).is_file():
        return _fail("main.py not found")
    text = _r(rel)
    applied = 0

    # ── 1. registry_mgr ↔ ws_hub (после ws_hub = WebSocketHub()) ──
    if "registry_mgr.set_ws_broadcast" not in text:
        anchor = "    ws_hub = WebSocketHub()\n"
        if anchor not in text:
            return _fail("ws_hub = WebSocketHub() anchor not found")
        wire = (
            "    ws_hub = WebSocketHub()\n"
            "    # BoWSys 5.5.0: wire WS broadcast to registry (INPUT_STATE_CHANGED from HB)\n"
            "    try:\n"
            "        if hasattr(registry_mgr, 'set_ws_broadcast'):\n"
            "            registry_mgr.set_ws_broadcast(ws_hub.broadcast)\n"
            "            logger.info('[BOOT] registry_mgr wired to ws_hub.broadcast')\n"
            "    except Exception as _e:\n"
            "        logger.warning('[BOOT] registry WS wire failed: %s', _e)\n"
        )
        text = text.replace(anchor, wire, 1)
        print(f"  {'~' if dry else 'v'} main.py: registry_mgr ↔ ws_hub")
        applied += 1

    # ── 2. FBoxWSManager init после shot_controller = ShotController(...) ──
    if "FBoxWSManager" not in text:
        m = re.search(r'(?P<indent>[ \t]*)shot_controller\s*=\s*ShotController\s*\(', text)
        if not m:
            return _fail("shot_controller = ShotController( not found")
        # Балансируем скобки от открывающей
        paren_idx = text.find("(", m.end() - 1)
        depth = 0
        close_idx = None
        for i in range(paren_idx, len(text)):
            c = text[i]
            if c == "(":
                depth += 1
            elif c == ")":
                depth -= 1
                if depth == 0:
                    close_idx = i + 1
                    break
        if close_idx is None:
            return _fail("closing paren of ShotController not found")
        # Конец строки
        nl = text.find("\n", close_idx)
        insert_at = nl if nl != -1 else len(text)
        indent = m.group("indent")
        inject = (
            "\n"
            f"{indent}# BoWSys 5.5.0: FBox WebSocket manager (live telemetry)\n"
            f"{indent}try:\n"
            f"{indent}    from .modules.fbox_ws_client import set_manager as _fbox_set_mgr, FBoxWSManager as _FBoxWSManager\n"
            f"{indent}    _fbox_ws_mgr = _FBoxWSManager(on_event=None)\n"
            f"{indent}    _fbox_set_mgr(_fbox_ws_mgr)\n"
            f"{indent}    logger.info('[BOOT] FBoxWSManager initialized')\n"
            f"{indent}except Exception as _e:\n"
            f"{indent}    logger.warning('[BOOT] FBoxWSManager init failed: %s', _e)\n"
        )
        text = text[:insert_at] + inject + text[insert_at:]
        print(f"  {'~' if dry else 'v'} main.py: FBoxWSManager init")
        applied += 1

    if applied == 0:
        return _skip("main.py already patched")
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry:
        _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


def cmd_apply(dry):
    print("BoWSys v5.5.0 fix v4 — main.py (multi-line ShotController)")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    print("\n> main.py: FBoxWSManager + registry wire")
    a, s, e = patch_main_py_v4(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a:
        import subprocess
        r = subprocess.run([sys.executable, "-c",
                            "import ast; ast.parse(open('server/main.py').read())"],
                           cwd=str(ROOT), capture_output=True, text=True)
        print(f"  {'v' if r.returncode == 0 else 'x'} main.py: syntax")
        if r.returncode != 0: print(f"    {r.stderr[:300]}")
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
