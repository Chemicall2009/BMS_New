#!/usr/bin/env python3
"""BoWSys - создать VersionBadge.tsx + version.ts + проверить App.tsx."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS
SERVER_VERSION = "5.2.0"
FBOX_MIN_VERSION = "6.3.0"

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _ok(m, dry): print(f"  {'~' if dry else 'v'} {m}"); return 1, 0, 0
def _skip(m): print(f"  = {m}"); return 0, 1, 0
def _fail(m): print(f"  x {m}"); return 0, 0, 1

VERSION_TS = f'''// BoWSys версии — синхронизировать с server/api/fastapi_app.py
export const APP_VERSION = "{SERVER_VERSION}";
export const FBOX_MIN_VERSION = "{FBOX_MIN_VERSION}";
'''

BADGE_TSX = '''import React, { useState, useEffect } from "react";
import { APP_VERSION, FBOX_MIN_VERSION } from "../../version";

export function VersionBadge() {
  const [path, setPath] = useState<string>(() =>
    typeof window !== "undefined" ? window.location.pathname : ""
  );
  const [srv, setSrv] = useState<any>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    const tick = () => {
      if (window.location.pathname !== path) setPath(window.location.pathname);
    };
    const t = setInterval(tick, 500);
    window.addEventListener("popstate", tick);
    return () => { clearInterval(t); window.removeEventListener("popstate", tick); };
  }, [path]);

  useEffect(() => {
    if (!path.startsWith("/admin")) return;
    fetch("/api/version")
      .then(r => r.json())
      .then(d => setSrv(d))
      .catch(() => setErr(true));
  }, [path]);

  if (!path.startsWith("/admin")) return null;

  const serverV = srv?.server || (err ? "offline" : "…");
  const mismatched = srv?.server && srv.server !== APP_VERSION;

  return (
    <div className="fixed bottom-2 right-2 z-40 select-none">
      <div
        className={
          "px-2.5 py-1 rounded-full text-[10px] font-mono flex items-center gap-2 shadow-lg backdrop-blur-sm border " +
          (mismatched
            ? "bg-rose-900/85 border-rose-400/60 text-rose-100"
            : "bg-slate-900/85 border-white/15 text-slate-200")
        }
        title={
          mismatched
            ? `Расхождение: сервер v${srv.server}, админка v${APP_VERSION}. Пересоберите фронт.`
            : `Сервер: v${serverV} · Админка: v${APP_VERSION} · FBox min: v${FBOX_MIN_VERSION}`
        }
      >
        <span className={"inline-block size-1.5 rounded-full " + (err ? "bg-rose-500" : srv ? "bg-emerald-400" : "bg-amber-400 animate-pulse")} />
        <span>server <b className="text-emerald-300">v{serverV}</b></span>
        <span className="opacity-40">·</span>
        <span>admin <b className="text-sky-300">v{APP_VERSION}</b></span>
        {mismatched && <span className="text-rose-300 font-black">MISMATCH</span>}
      </div>
    </div>
  );
}
'''

def ensure_file(rel, content, dry):
    p = ROOT / rel
    if p.is_file() and p.read_text(encoding="utf-8").strip() == content.strip():
        return _skip(f"{rel}: уже создан")
    if p.is_file():
        print(f"  ! {rel} существует, перезаписываю")
    if not dry:
        _backup(rel)
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(content, encoding="utf-8")
    return _ok(f"{rel}: создан", dry)


def verify_app_tsx():
    """Проверить что App.tsx содержит и импорт, и рендер."""
    p = ROOT / "src/App.tsx"
    if not p.is_file():
        print("  ~ src/App.tsx не найден — пропускаю проверку")
        return
    text = p.read_text(encoding="utf-8")
    has_import = 'import { VersionBadge }' in text or "VersionBadge" in text.split("export")[0]
    has_render = "<VersionBadge" in text
    if has_import and has_render:
        print("  = App.tsx: import + render OK")
    else:
        print(f"  ! App.tsx: import={has_import}, render={has_render}")
        print("    Возможно, надо исправить вручную. Проверь:")
        print("      grep -n 'VersionBadge' src/App.tsx")


def cmd_apply(dry):
    print("BoWSys - создать VersionBadge + version.ts")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    print("\n> src/version.ts")
    ensure_file("src/version.ts", VERSION_TS, dry)
    print("\n> src/modules/Admin/VersionBadge.tsx")
    ensure_file("src/modules/Admin/VersionBadge.tsx", BADGE_TSX, dry)
    print("\n> Проверка App.tsx")
    verify_app_tsx()

    if not dry:
        print("\n" + "=" * 72)
        print(f"Backup: {BACKUP_DIR}")
        print("\nDal'she:")
        print("  1. npx vite build")
        print("  2. /admin — плашка в правом нижнем углу")
        print("  3. /tv/1 — плашки нет (фильтр по /admin)")
    return 0

def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov"); return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands: print("x Net bekapov"); return 1
    latest = cands[-1]
    print(f"Otkat iz: {latest}")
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
