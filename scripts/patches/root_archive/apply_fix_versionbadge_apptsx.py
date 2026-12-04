#!/usr/bin/env python3
"""BoWSys - вставить VersionBadge в ОСНОВНОЙ return App.tsx (не в TV)."""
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

def _ok(m, dry): print(f"  {'~' if dry else 'v'} {m}"); return 1, 0, 0
def _skip(m): print(f"  = {m}"); return 0, 1, 0
def _fail(m): print(f"  x {m}"); return 0, 0, 1

def patch_import(dry):
    rel = "src/App.tsx"
    text = (ROOT / rel).read_text(encoding="utf-8")
    if "VersionBadge" in text.split("export")[0]:
        return _skip("App.tsx: import already")
    # Вставить после import из ./types
    anchor = 'import { Lane, Tariff, SystemSettings, Stats } from "./types";\n'
    if anchor not in text:
        return _fail("types import anchor not found")
    text = text.replace(anchor, anchor + 'import { VersionBadge } from "./modules/Admin/VersionBadge";\n', 1)
    if not dry: _backup(rel); (ROOT/rel).write_text(text, encoding="utf-8")
    return _ok("App.tsx: +import VersionBadge", dry)

def patch_render(dry):
    rel = "src/App.tsx"
    text = (ROOT / rel).read_text(encoding="utf-8")
    if "<VersionBadge" in text:
        return _skip("App.tsx: <VersionBadge /> already rendered")
    # Найти ОСНОВНОЙ return: корень основного UI — <div className="flex min-h-screen overflow-hidden bg-slate-50 text-slate-900">
    anchor = '<div className="flex min-h-screen overflow-hidden bg-slate-50 text-slate-900">'
    if anchor not in text:
        return _fail("основной return (<div className=\"flex min-h-screen...\">) не найден")
    # Вставить <VersionBadge /> сразу после этого div (тогда он не попадает в TV return)
    insert = anchor + '\n      <VersionBadge />'
    text = text.replace(anchor, insert, 1)
    if not dry: _backup(rel); (ROOT/rel).write_text(text, encoding="utf-8")
    return _ok("App.tsx: +<VersionBadge /> (только в основном UI)", dry)

def verify():
    text = (ROOT / "src/App.tsx").read_text(encoding="utf-8")
    print(f"\n> Проверка:")
    print(f"  import: {'OK' if 'import { VersionBadge }' in text else 'MISSING'}")
    print(f"  render: {'OK' if '<VersionBadge />' in text else 'MISSING'}")
    # что не попали в TV return: <VersionBadge /> должен быть ДО закрытия основного return
    tv_early = text.find("if (activeTab === \"tv\")")
    main_return = text.find('min-h-screen overflow-hidden bg-slate-50')
    vb_pos = text.find("<VersionBadge />")
    print(f"  позиция: TV-return={tv_early}, main-return={main_return}, VersionBadge={vb_pos}")
    if vb_pos > main_return > tv_early:
        print(f"  ✓ VersionBadge в основном UI (не в TV)")
    else:
        print(f"  ! VersionBadge позиция подозрительна")

def cmd_apply(dry):
    print("BoWSys - VersionBadge в основной return App.tsx")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    print("\n> App.tsx: import")
    patch_import(dry)
    print("\n> App.tsx: render")
    patch_render(dry)
    if not dry:
        verify()
        print("\n" + "=" * 72)
        print("Dal'she: npx vite build")
        print("Проверка: /admin — плашка в правом нижнем углу, /tv/1 — плашки нет")
    return 0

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
