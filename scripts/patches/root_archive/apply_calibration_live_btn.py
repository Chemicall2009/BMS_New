#!/usr/bin/env python3
"""Кнопка Live в CameraCalibrationModal."""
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


def fix_modal(dry):
    rel = "src/modules/Equipment/CameraCalibrationModal.tsx"
    if not (ROOT / rel).is_file():
        print(f"  x {rel} not found"); return 0, 0, 1
    text = _r(rel)

    if "camera-live?lane=" in text:
        print(f"  = already patched"); return 0, 1, 0

    applied = 0
    anchor_used = None

    # ── Anchor 1: перед кнопкой onClose ──
    m = re.search(r'(\n[ \t]*)(<button[^>]*onClick=\{onClose\})', text)
    if m:
        insert_pos = m.start()
        btn = (
            '\n{/* v5.5.2: Live view button */}\n'
            '            <button onClick={() => window.open(`/admin/camera-live?lane=${laneId}`, "_blank")}\n'
            '                    title="Live view — настройка оптики/зума"\n'
            '                    className="px-3 py-1.5 mr-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-1.5 border border-rose-500/30">\n'
            '              📺 Live\n'
            '            </button>'
        )
        text = text[:insert_pos] + btn + text[insert_pos:]
        anchor_used = "before onClose"
        applied = 1

    # ── Anchor 2: перед MaterialIcon close ──
    if not applied:
        m2 = re.search(r'(\n[ \t]*)(<button[^>]*>\s*<MaterialIcon\s+name="close")', text)
        if m2:
            insert_pos = m2.start()
            btn = (
                '\n            <button onClick={() => window.open(`/admin/camera-live?lane=${laneId}`, "_blank")}\n'
                '                    title="Live view"\n'
                '                    className="px-3 py-1.5 mr-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-1.5">\n'
                '              📺 Live\n'
                '            </button>'
            )
            text = text[:insert_pos] + btn + text[insert_pos:]
            anchor_used = "before MaterialIcon close"
            applied = 1

    # ── Anchor 3: перед onClick={() => onClose()} ──
    if not applied:
        m3 = re.search(r'(\n[ \t]*)(<button[^>]*onClick=\{\(\)\s*=>\s*onClose)', text)
        if m3:
            insert_pos = m3.start()
            btn = (
                '\n            <button onClick={() => window.open(`/admin/camera-live?lane=${laneId}`, "_blank")}\n'
                '                    title="Live view"\n'
                '                    className="px-3 py-1.5 mr-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold">\n'
                '              📺 Live\n'
                '            </button>'
            )
            text = text[:insert_pos] + btn + text[insert_pos:]
            anchor_used = "before onClick onClose"
            applied = 1

    # ── Anchor 4: после <h3>Калибровка...  (fallback, не идеально) ──
    if not applied:
        m4 = re.search(r'(<h3[^>]*>\s*Калибровка камеры[^<]*</h3>)', text)
        if m4:
            insert_pos = m4.end()
            btn = (
                ' <button onClick={() => window.open(`/admin/camera-live?lane=${laneId}`, "_blank")}\n'
                '                    title="Live view"\n'
                '                    className="ml-3 px-3 py-1 rounded-lg bg-rose-500/30 hover:bg-rose-500/50 text-rose-200 text-xs font-bold">\n'
                '              📺 Live\n'
                '            </button>'
            )
            text = text[:insert_pos] + btn + text[insert_pos:]
            anchor_used = "after h3 title (fallback)"
            applied = 1

    if not applied:
        print(f"  x anchor not found — пришли: sed -n '336,400p' {rel}")
        return 0, 0, 1

    if not dry:
        _backup(rel); _w(rel, text)
    print(f"  v Live button inserted ({anchor_used})")
    return 1, 0, 0


def cmd_apply(dry):
    print("Live button in CameraCalibrationModal")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = fix_modal(dry)
    print("\n" + "=" * 72)
    print(f"Itogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
        print("  Сбросить SW: DevTools → Unregister + Clear site data + Ctrl+Shift+R")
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
