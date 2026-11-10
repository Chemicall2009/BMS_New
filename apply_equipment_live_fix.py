#!/usr/bin/env python3
"""Fix: EquipmentPanel — убрать битую кнопку Live, вставить корректно."""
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


def fix_equipment(dry):
    rel = "src/modules/Equipment/EquipmentPanel.tsx"
    if not (ROOT / rel).is_file():
        return _fail(f"{rel} not found")
    text = _r(rel)
    applied = 0

    # 1. Удалить битую кнопку (multi-line, в неправильном месте)
    bad_pattern = re.compile(
        r'<button\s+onClick=\{\(\)\s*=>\s*window\.open\(`/admin/camera-live\?lane=\$\{cam\.laneId\s*\|\|\s*cam\.lane_id\s*\|\|\s*1\}`,\s*"_blank"\)\}[\s\S]{0,400}?</button>',
        re.DOTALL
    )
    m = bad_pattern.search(text)
    if m:
        text = text[:m.start()] + text[m.end():]
        print(f"  v removed broken button ({len(m.group(0))} chars)")
        applied += 1
    else:
        print(f"  = broken button not found")

    # 2. Вставить корректно ПЕРЕД badge внутри header flex div
    old_badge = '{renderStatusBadge(cam.status)}'
    if old_badge in text and 'camera-live?lane=${cam.laneId' not in text:
        btn = (
            '<button onClick={() => window.open(`/admin/camera-live?lane=${cam.laneId || cam.lane_id || 1}`, "_blank")}\n'
            '                  title="Live view — настройка оптики/зума"\n'
            '                  className="px-2 py-1 mr-2 rounded text-[10px] font-bold bg-rose-100 text-rose-700 hover:bg-rose-200 flex items-center gap-1">\n'
            '            <MaterialIcon name="videocam" className="text-sm" /> Live\n'
            '          </button>\n          '
        )
        text = text.replace(old_badge, btn + old_badge, 1)
        print(f"  v inserted button before badge")
        applied += 1
    elif 'camera-live?lane=${cam.laneId' in text:
        print(f"  = camera-live button already present (skip)")
    else:
        print(f"  ! {old_badge} not found — verify manually")
        return _fail("anchor {renderStatusBadge(cam.status)} not found")

    if applied == 0:
        return _skip("nothing changed")
    if not dry: _backup(rel); _w(rel, text)
    return (1 if applied else 0), 0, 0


def cmd_apply(dry):
    print("Fix EquipmentPanel Live button")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = fix_equipment(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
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
