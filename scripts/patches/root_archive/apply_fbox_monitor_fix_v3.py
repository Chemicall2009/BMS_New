#!/usr/bin/env python3
"""BoWSys v5.5.0 fix v3 — udp_listener: broadcast перед return (без ломки try/except)."""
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


def patch_udp_listener_v3(dry):
    """Безопасная вставка: broadcast INPUT_STATE_CHANGED перед 'return' в HB-секции."""
    rel = "server/modules/udp_listener.py"
    text = _r(rel)

    if "INPUT_STATE_CHANGED" in text:
        return _skip("udp_listener already has INPUT_STATE_CHANGED")

    # Проверим, что мой предыдущий (сломанный) патч НЕ применён
    if "BoWSys 5.5.0: process_heartbeat + input state broadcast" in text:
        return _fail("обнаружен сломанный патч v2 — откати: ./apply_fbox_monitor_fix.py --revert")

    # Точный anchor: конец HB-секции
    old_tail = (
        '        except Exception as e:\n'
        '            logger.error("Error processing Heartbeat from %s: %s", source_ip, e, exc_info=True)\n'
        '        return\n'
    )

    new_tail = (
        '        except Exception as e:\n'
        '            logger.error("Error processing Heartbeat from %s: %s", source_ip, e, exc_info=True)\n'
        '\n'
        '        # BoWSys 5.5.0: broadcast INPUT_STATE_CHANGED to debug WS (FBox Monitor)\n'
        '        try:\n'
        '            _prev = getattr(registry_mgr, "_prev_inputs", {}) or {}\n'
        '            _ln = str(lane_str)\n'
        '            if _prev.get(_ln) != inputs:\n'
        '                _prev[_ln] = dict(inputs)\n'
        '                registry_mgr._prev_inputs = _prev\n'
        '                _cb = getattr(registry_mgr, "_ws_broadcast", None)\n'
        '                if _cb:\n'
        '                    loop.create_task(_cb("INPUT_STATE_CHANGED", {\n'
        '                        "lane": _ln, "inputs": inputs, "source": "HB",\n'
        '                    }))\n'
        '        except Exception as _eb:\n'
        '            logger.debug("INPUT_STATE_CHANGED broadcast failed: %s", _eb)\n'
        '        return\n'
    )

    if old_tail not in text:
        return _fail("HB tail anchor not found (файл уже другой?)")

    text = text.replace(old_tail, new_tail, 1)

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")

    if not dry: _backup(rel); _w(rel, text)
    return _ok("udp_listener.py: INPUT_STATE_CHANGED перед return", dry)


def cmd_apply(dry):
    print("BoWSys v5.5.0 fix v3 — udp_listener safety patch")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    print("\n> udp_listener.py: INPUT_STATE_CHANGED")
    a, s, e = patch_udp_listener_v3(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a:
        import subprocess
        r = subprocess.run([sys.executable, "-c",
                            "import ast; ast.parse(open('server/modules/udp_listener.py').read())"],
                           cwd=str(ROOT), capture_output=True, text=True)
        print(f"  {'v' if r.returncode == 0 else 'x'} udp_listener.py: syntax")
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
